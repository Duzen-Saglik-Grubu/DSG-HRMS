using System.Globalization;
using Dsg.Hrms.Application.Personnel.Sync;
using Dsg.Hrms.Domain.Identity;
using Dsg.Hrms.Domain.Organization;
using Dsg.Hrms.Domain.Personnel;
using Dsg.Hrms.Domain.Personnel.Sync;
using Dsg.Hrms.Infrastructure.Data;
using Dsg.Hrms.Infrastructure.Personnel.Protection;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace Dsg.Hrms.Infrastructure.Personnel;

/// <summary>
/// <see cref="IPersonnelSyncStore"/> uygulamasi (PostgreSQL).
/// </summary>
/// <remarks>
/// <para>
/// <b>Es zamanli calisma kilidi (SYG-KMLK-004):</b> <c>pg_try_advisory_xact_lock</c>.
/// Kilit veritabani isleminin omrune baglidir: islem bittiginde — uygulama cokse
/// bile — kendiliginden birakilir. Uygulamanin birden fazla ornegi calissa da ayni
/// anda tek senkronizasyon yapilir.
/// </para>
/// <para>
/// <b>Yeniden deneme bu oturumda kapalidir.</b> HRMS baglami gecici hatalarda yeniden
/// deneme ile yapilandirilmistir; bu strateji, birden fazla cagriya yayilan
/// kullanici islemleriyle birlikte kullanilamaz. Gecici bir hata calismayi
/// basarisiz kilar ve bir sonraki periyotta (15 dk) yeniden denenir; yari
/// uygulanmis bir fark riski yerine bu tercih edildi.
/// </para>
/// <para>
/// <b>Kan grubu (ADR-0020 §1):</b> sifreleme ve cozme burada, depo katmanindadir. Uygulama
/// katmani yalnizca duz kodu gorur (<see cref="PersonnelDetailsSnapshot.BloodGroups"/>,
/// <see cref="DetailsOutcome.BloodGroups"/>).
/// </para>
/// </remarks>
public sealed class PersonnelSyncStore : IPersonnelSyncStore, IAsyncDisposable
{
    /// <summary>
    /// Danisma kilidinin anahtari. Uygulama genelinde bu amaca ayrilmistir; baska bir
    /// kilit ayni degeri KULLANMAMALIDIR.
    /// </summary>
    public const long LockKey = 0x4852_4D53_5359_4E43; // "HRMSSYNC"

    private readonly DbContextOptions<HrmsDbContext> _options;
    private readonly IDbContextFactory<HrmsDbContext> _factory;
    private readonly PersonalDataProtector _protector;
    private HrmsDbContext? _runContext;

    /// <summary>Yeni ornek olusturur.</summary>
    public PersonnelSyncStore(DbContextOptions<HrmsDbContext> options, IDbContextFactory<HrmsDbContext> factory, PersonalDataProtector protector)
    {
        _options = options;
        _factory = factory;
        _protector = protector;
    }

    /// <inheritdoc />
    public async Task<IPersonnelSyncSession?> TryOpenSessionAsync(CancellationToken cancellationToken)
    {
        var options = new DbContextOptionsBuilder<HrmsDbContext>(_options)
            .UseNpgsql(npgsql => npgsql.ExecutionStrategy(dependencies => new NonRetryingExecutionStrategy(dependencies)))
            .Options;

        HrmsDbContext? context = null;
        IDbContextTransaction? transaction = null;

        try
        {
#pragma warning disable CA2000 // Sahiplik Session'a devredilir; diger tum yollarda finally kapatir. Cozumleyici async finally'yi izleyemiyor.
            context = new HrmsDbContext(options);
#pragma warning restore CA2000
            transaction = await context.Database.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);

            var acquired = await context.Database
                .SqlQuery<bool>($"SELECT pg_try_advisory_xact_lock({LockKey}) AS \"Value\"")
                .SingleAsync(cancellationToken)
                .ConfigureAwait(false);

            if (!acquired)
            {
                return null;
            }

            // Sahiplik oturuma gecer; asagidaki finally blogu artik kapatmaz.
            var session = new Session(context, transaction, _protector);
            context = null;
            transaction = null;
            return session;
        }
        finally
        {
            if (transaction is not null)
            {
                await transaction.DisposeAsync().ConfigureAwait(false);
            }

            if (context is not null)
            {
                await context.DisposeAsync().ConfigureAwait(false);
            }
        }
    }

    /// <inheritdoc />
    public async Task SaveRunAsync(PersonnelSyncRun run, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(run);

        // Calisma kaydi, oturumdan AYRI ve calisma boyunca ACIK kalan bir baglamla
        // yazilir: ilk cagri ekler, sonraki cagri ayni izlenen nesneyi gunceller.
        if (_runContext is null)
        {
            _runContext = await _factory.CreateDbContextAsync(cancellationToken).ConfigureAwait(false);
            _runContext.Set<PersonnelSyncRun>().Add(run);
        }

        await _runContext.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    /// <inheritdoc />
    public async ValueTask DisposeAsync()
    {
        if (_runContext is not null)
        {
            await _runContext.DisposeAsync().ConfigureAwait(false);
            _runContext = null;
        }
    }

    private sealed class Session(HrmsDbContext context, IDbContextTransaction firstTransaction, PersonalDataProtector protector) : IPersonnelSyncSession
    {
        private IDbContextTransaction _transaction = firstTransaction;

        public async Task<PersonnelSnapshot> LoadAsync(CancellationToken cancellationToken)
        {
            // Siralama onemlidir: firma ve kisiler once izlemeye alinir, istihdamlar
            // yuklendiginde gezinme ozellikleri bunlara baglanir.
            var companies = await context.Set<Company>().ToListAsync(cancellationToken).ConfigureAwait(false);
            var persons = await context.Set<Person>().ToListAsync(cancellationToken).ConfigureAwait(false);
            var employments = await context.Set<Employment>().ToListAsync(cancellationToken).ConfigureAwait(false);
            var accounts = await context.Set<UserAccount>().ToListAsync(cancellationToken).ConfigureAwait(false);

            return new PersonnelSnapshot(companies, persons, employments) { Accounts = accounts, Ranks = await RanksAsync(cancellationToken).ConfigureAwait(false) };
        }

        public void Add(IEnumerable<Company> companies, IEnumerable<Person> persons, IEnumerable<Employment> employments)
        {
            context.Set<Company>().AddRange(companies);
            context.Set<Person>().AddRange(persons);
            context.Set<Employment>().AddRange(employments);
        }

        public async Task CommitAsync(CancellationToken cancellationToken)
        {
            try
            {
                await context.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
                await _transaction.CommitAsync(cancellationToken).ConfigureAwait(false);
            }
            catch (DbUpdateException ex)
            {
                throw new SyncPersistenceException("Senkronizasyon sonucu kaydedilemedi.", ex);
            }
        }

        public async Task<bool> BeginNextStepAsync(CancellationToken cancellationToken)
        {
            // Ilk adimin islemi onaylandi ve kilit birakildi. Yeni islem acilir ve kilit yeniden
            // denenir; ara surede baska bir calisma kilidi aldiysa ikinci adim ona birakilir.
            await _transaction.DisposeAsync().ConfigureAwait(false);
            _transaction = await context.Database.BeginTransactionAsync(cancellationToken).ConfigureAwait(false);

            return await context.Database
                .SqlQuery<bool>($"SELECT pg_try_advisory_xact_lock({LockKey}) AS \"Value\"")
                .SingleAsync(cancellationToken)
                .ConfigureAwait(false);
        }

        public async Task<PersonnelDetailsSnapshot> LoadDetailsAsync(CancellationToken cancellationToken)
        {
            // Kisi, istihdam ve firma ilk adimda izlemeye alinmisti; sorgu ayni nesneleri doner.
            var companies = await context.Set<Company>().ToListAsync(cancellationToken).ConfigureAwait(false);
            var persons = await context.Set<Person>().ToListAsync(cancellationToken).ConfigureAwait(false);
            var employments = await context.Set<Employment>().ToListAsync(cancellationToken).ConfigureAwait(false);
            var sensitive = await context.Set<PersonSensitive>().ToListAsync(cancellationToken).ConfigureAwait(false);
            var branches = await context.Set<Branch>().ToListAsync(cancellationToken).ConfigureAwait(false);
            var departments = await context.Set<Department>().ToListAsync(cancellationToken).ConfigureAwait(false);
            var assignments = await context.Set<EmploymentAssignment>().ToListAsync(cancellationToken).ConfigureAwait(false);
            var duties = await context.Set<EmploymentDuty>().ToListAsync(cancellationToken).ConfigureAwait(false);

            return new PersonnelDetailsSnapshot(companies, persons, employments, sensitive, branches, departments)
            {
                Assignments = assignments,
                Duties = duties,
                BloodGroups = BloodGroups(persons, sensitive),
                Ranks = await RanksAsync(cancellationToken).ConfigureAwait(false),
            };
        }

        public void AddDetails(DetailsOutcome outcome)
        {
            ArgumentNullException.ThrowIfNull(outcome);

            foreach (var change in outcome.BloodGroups)
            {
                change.Row.SetProtectedBloodGroup(change.Code is { } code
                    ? protector.Protect(code.ToString(CultureInfo.InvariantCulture), ProtectedField.BloodGroup(change.PersonPublicId))
                    : null);
            }

            context.Set<PersonSensitive>().AddRange(outcome.NewSensitive);
            context.Set<Branch>().AddRange(outcome.NewBranches);
            context.Set<Department>().AddRange(outcome.NewDepartments);
        }

        /// <summary>
        /// Kan grubu kodlarini cozer. Cozulemeyen deger (anahtar kaybi, baska satirdan kopya)
        /// yok sayilir; LOGO'daki kod guncel anahtarla yeniden yazilir (ADR-0020 §3).
        /// </summary>
        private Dictionary<long, short> BloodGroups(IReadOnlyList<Person> persons, IReadOnlyList<PersonSensitive> sensitive)
        {
            var publicIds = persons.ToDictionary(p => p.Id, p => p.PublicId);
            var codes = new Dictionary<long, short>();

            foreach (var row in sensitive)
            {
                if (row.BloodGroup is { } value
                    && publicIds.TryGetValue(row.PersonId, out var publicId)
                    && protector.TryUnprotect(value, ProtectedField.BloodGroup(publicId)) is { } plain
                    && short.TryParse(plain, NumberStyles.None, CultureInfo.InvariantCulture, out var code))
                {
                    codes[row.PersonId] = code;
                }
            }

            return codes;
        }

        public async Task<PersonnelPhotoSnapshot> LoadPhotosAsync(CancellationToken cancellationToken)
        {
            // Istihdamlar onceki adimlarda izlemeye alinmisti; fotograflar degistirilecegi icin izlenir.
            var personIds = await context.Set<Person>().Select(p => p.Id).ToListAsync(cancellationToken).ConfigureAwait(false);
            var employments = await context.Set<Employment>().ToListAsync(cancellationToken).ConfigureAwait(false);
            var photos = await context.Set<PersonPhoto>().ToListAsync(cancellationToken).ConfigureAwait(false);

            return new PersonnelPhotoSnapshot(personIds, employments, photos) { Ranks = await RanksAsync(cancellationToken).ConfigureAwait(false) };
        }

        public void AddPhotos(IEnumerable<PersonPhoto> photos) => context.Set<PersonPhoto>().AddRange(photos);

        // Elle sicil sirasi (#424). Senkronizasyon bu tabloyu yalnizca okur; yazmaz (SYG-PERS-006).
        private async Task<Dictionary<long, int>> RanksAsync(CancellationToken cancellationToken) =>
            await context.Set<EmploymentRank>()
                .AsNoTracking()
                .ToDictionaryAsync(r => r.EmploymentId, r => r.Position, cancellationToken)
                .ConfigureAwait(false);

        public void RemovePhotos(IEnumerable<PersonPhoto> photos) => context.Set<PersonPhoto>().RemoveRange(photos);

        public void AddAssignments(IEnumerable<EmploymentAssignment> assignments) =>
            context.Set<EmploymentAssignment>().AddRange(assignments);

        public void RemoveAssignments(IEnumerable<EmploymentAssignment> assignments) =>
            context.Set<EmploymentAssignment>().RemoveRange(assignments);

        public async Task SaveAsync(CancellationToken cancellationToken)
        {
            try
            {
                await context.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
            }
            catch (DbUpdateException ex)
            {
                throw new SyncPersistenceException("Senkronizasyon sonucu kaydedilemedi.", ex);
            }
        }

        public async ValueTask DisposeAsync()
        {
            // Onaylanmamis islem burada geri alinir; kilit islemle birlikte birakilir.
            await _transaction.DisposeAsync().ConfigureAwait(false);
            await context.DisposeAsync().ConfigureAwait(false);
        }
    }
}
