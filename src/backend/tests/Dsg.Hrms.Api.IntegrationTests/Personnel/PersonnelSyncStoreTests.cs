using System.Globalization;
using System.Security.Cryptography;
using Dsg.Hrms.Api.IntegrationTests.Settings;
using Dsg.Hrms.Application.Common.Abstractions;
using Dsg.Hrms.Application.Notifications;
using Dsg.Hrms.Application.Personnel.Sync;
using Dsg.Hrms.Application.Settings;
using Dsg.Hrms.Domain.Audit;
using Dsg.Hrms.Domain.Identity;
using Dsg.Hrms.Domain.Notifications;
using Dsg.Hrms.Domain.Personnel;
using Dsg.Hrms.Domain.Personnel.Sync;
using Dsg.Hrms.Infrastructure.Data;
using Dsg.Hrms.Infrastructure.Data.Interceptors;
using Dsg.Hrms.Infrastructure.Logo;
using Dsg.Hrms.Infrastructure.Personnel;
using Dsg.Hrms.Infrastructure.Personnel.Protection;
using Dsg.Hrms.Infrastructure.Settings;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using Npgsql;
using NSubstitute;
using NSubstitute.ExceptionExtensions;
using SkiaSharp;
using Testcontainers.PostgreSql;

namespace Dsg.Hrms.Api.IntegrationTests.Personnel;

/// <summary>
/// Personel senkronizasyonunun <b>gercek PostgreSQL</b> uzerinde dogrulanmasi.
/// </summary>
/// <remarks>
/// <para>
/// Sema, uretimdeki gibi <b>migration'larla</b> kurulur (<c>EnsureCreated</c> degil);
/// boylece migration'in kendisi de sinanir.
/// </para>
/// <para>
/// HRMS baglami uretimdeki gibi <b>yeniden deneme stratejisiyle</b> yapilandirilir.
/// Senkronizasyon oturumu bu stratejiyi kapatir; kapatmasaydi kullanici islemi
/// acilamazdi ve testler bunu yakalardi.
/// </para>
/// <para>
/// Test verisi SENTETIKTIR (KVKK).
/// </para>
/// </remarks>
public sealed class PersonnelSyncStoreTests : IAsyncLifetime
{
    private static readonly DateOnly Today = new(2026, 9, 26);

    private readonly PostgreSqlContainer _container = new PostgreSqlBuilder("postgres:17-alpine")
        .WithDatabase("dsg_hrms_personnel_test")
        .Build();

    private readonly ICurrentUser _currentUser = Substitute.For<ICurrentUser>();
    private readonly IDateTimeProvider _clock = Substitute.For<IDateTimeProvider>();
    private readonly ILogoPersonnelSource _source = Substitute.For<ILogoPersonnelSource>();

    private readonly PersonalDataProtector _protector = new(new PersonalDataProtectionOptions
    {
        Keys = new() { ["k1"] = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32)) },
    });

    private DbContextOptions<HrmsDbContext> _options = null!;
    private SystemParameters _parameters = null!;
    private ServiceProvider _provider = null!;

    public async Task InitializeAsync()
    {
        await _container.StartAsync();

        _clock.UtcNow.Returns(new DateTimeOffset(2026, 9, 26, 9, 0, 0, TimeSpan.Zero));
        _clock.Today.Returns(Today);
        _currentUser.UserId.Returns((long?)null); // sistem islemi

        _options = new DbContextOptionsBuilder<HrmsDbContext>()
            .UseNpgsql(_container.GetConnectionString(), npgsql =>
            {
                npgsql.EnableRetryOnFailure(3);
                npgsql.MigrationsHistoryTable("__ef_migrations_history", "public");
            })
            .UseSnakeCaseNamingConvention()
            .AddInterceptors(
                new AuditFieldsInterceptor(_currentUser, _clock),
                new AuditTrailInterceptor(_currentUser, _clock))
            .Options;

        await using var context = new HrmsDbContext(_options);
        await context.Database.MigrateAsync();

        (_parameters, _provider) = ParameterStoreFactory.Create(_options, _clock);

        _source.VerifyReadOnlyAccessAsync(Arg.Any<CancellationToken>()).Returns(new LogoAccessCheckResult(true, []));
        _source.VerifySchemaAsync(Arg.Any<CancellationToken>()).Returns(new LogoSchemaCheckResult(true, []));
        _source.GetDetailsAsync(Arg.Any<CancellationToken>()).Returns(new LogoPersonnelDetails([], [], [], []));
        _source.GetPhotoDigestsAsync(Arg.Any<CancellationToken>()).Returns([]);
    }

    public async Task DisposeAsync()
    {
        _parameters.Dispose();
        await _provider.DisposeAsync();
        await _container.DisposeAsync();
    }

    private PersonnelSyncStore CreateStore() => new(_options, new Factory(_options), _protector);

    private async Task<PersonnelSyncResult> SyncAsync(params LogoPersonnelRecord[] cards)
    {
        _source.GetAllAsync(Arg.Any<CancellationToken>()).Returns(cards);

        await using var store = CreateStore();
        var service = new PersonnelSyncService(
            _source, store, _clock, _parameters, new PersonnelSyncOptions(), new SkiaPhotoThumbnailer(), Alerts(), NullLogger<PersonnelSyncService>.Instance);

        return await service.RunAsync(SyncTrigger.Scheduled, CancellationToken.None);
    }

    private HrmsDbContext Read() => new(_options);

    private PersonnelSyncAlerts Alerts() =>
        new(new PersonnelSyncAlertStore(new Factory(_options)), _parameters, AlertMail(), new PersonnelSyncAlertOptions(null), _clock, NullLogger<PersonnelSyncAlerts>.Instance);

    private readonly List<OutboundMessage> _alertMails = [];

    /// <summary>Uyari e-postalarini <see cref="_alertMails"/> listesine toplayan gonderici.</summary>
    private INotificationDispatch AlertMail()
    {
        var dispatch = Substitute.For<INotificationDispatch>();
        dispatch.TryEnqueue(Arg.Do<OutboundMessage>(_alertMails.Add)).Returns(true);
        return dispatch;
    }

    // ------------------------------------------------------------------ yazma

    [Fact]
    public async Task Sync_persists_persons_employments_companies_and_the_run()
    {
        var result = await SyncAsync(
            // Ayni kisinin iki karti ayni e-postayi tasir; farkli olsaydi motor dogru
            // olarak "kartlar arasinda farkli e-posta" uyarisi uretirdi.
            Card("00001", NationalId(1), logoRef: 1, emails: ["ortak.kisi@duzen.com.tr"]),
            Card("00002", NationalId(1), logoRef: 2, firm: 2, firmName: "Zeytinim", emails: ["ortak.kisi@duzen.com.tr"]),
            Card("00003", NationalId(2), logoRef: 3, terminationDate: Today.AddDays(-10)));

        result.Status.ShouldBe(SyncStatus.Succeeded);

        await using var context = Read();
        var persons = await context.Set<Person>().Include(p => p.Employments).ToListAsync();
        persons.Count.ShouldBe(2);
        persons.Single(p => p.NationalId == NationalId(1)).Employments.Count.ShouldBe(2);
        (await context.Set<Employment>().CountAsync(e => e.IsActive)).ShouldBe(2);
        (await context.Set<Domain.Organization.Company>().CountAsync()).ShouldBe(2);

        var run = await context.Set<PersonnelSyncRun>().SingleAsync();
        run.Status.ShouldBe(SyncStatus.Succeeded);
        run.PersonsCreated.ShouldBe(2);
        run.EmploymentsCreated.ShouldBe(3);
        run.FinishedAt.ShouldNotBeNull();
    }

    [Fact]
    public async Task Details_step_persists_profile_address_and_organization_units_after_the_core_step()
    {
        // SYG-PERS-003, 007, 013: T1 adimi T3 ile ayni calismada, ilk adim kaydedildikten sonra ayri islemde calisir. Genel
        // bilgiler kisinin esas istihdaminin kartindan alinir (KR-126). Veriler SENTETIKTIR.
        _source.GetDetailsAsync(Arg.Any<CancellationToken>()).Returns(new LogoPersonnelDetails(
            [
                new LogoProfileRecord(1, Sex: 2, PreviousSurname: "Demir", MaritalStatus: 1, EducationName: "Lisans", Address: "Ornek Mah. 1. Sok. No: 2"),
                new LogoProfileRecord(3, Sex: 1, PreviousSurname: "Atilmali", MaritalStatus: 2, EducationName: null, Address: null),
            ],
            [new LogoUnitRecord(1, 5, "Merkez Laboratuvar", "Ankara"), new LogoUnitRecord(9, 1, "Firmasi olmayan", null)],
            [new LogoUnitRecord(1, 7, "Bilgi Islem", null)],
            [new LogoAssignmentRecord(1, 1, 5, 7, "1", "A", "2511.01", "Programci")]));

        var result = await SyncAsync(
            Card("00001", NationalId(1), logoRef: 1),
            Card("00003", NationalId(2), logoRef: 3));

        result.Status.ShouldBe(SyncStatus.Succeeded);
        await using var context = Read();
        var woman = await context.Set<Person>().SingleAsync(p => p.NationalId == NationalId(1));
        woman.Gender.ShouldBe(Gender.Female);
        woman.PreviousSurname.ShouldBe("Demir");
        woman.MaritalStatus.ShouldBe(MaritalStatus.Married);
        woman.EducationName.ShouldBe("Lisans");
        (await context.Set<PersonSensitive>().SingleAsync()).PersonId.ShouldBe(woman.Id);

        // Onceki soyadi yalnizca kadin personelde tutulur (PG-PERS-19).
        var man = await context.Set<Person>().SingleAsync(p => p.NationalId == NationalId(2));
        man.Gender.ShouldBe(Gender.Male);
        man.PreviousSurname.ShouldBeNull();
        man.MaritalStatus.ShouldBe(MaritalStatus.NotMarried);

        (await context.Set<Domain.Organization.Branch>().SingleAsync()).City.ShouldBe("Ankara");
        (await context.Set<Domain.Organization.Department>().SingleAsync()).Name.ShouldBe("Bilgi Islem");
    }

    [Fact]
    public async Task Blood_group_is_stored_encrypted_bound_to_its_person_and_cleared_when_not_provided()
    {
        // SYG-PERS-060 (ADR-0020 §1): veritabaninda duz metin yok; ayni deger iki kiside farkli
        // sifreli metin uretir; baska kisinin satirina kopyalanan deger cozulemez.
        // SYG-PERS-005: ozel nitelikli senkronizasyon kapaliyken kod gelmez ve deger temizlenir.
        // SYG-PERS-066: denetim izinde deger yok, yalnizca degistigi var. Veriler SENTETIKTIR.
        LogoPersonnelDetails Details(short? first, short? second) => new(
            [
                new LogoProfileRecord(1, Sex: 2, PreviousSurname: null, MaritalStatus: null, EducationName: null, Address: null) { BloodGroup = first },
                new LogoProfileRecord(3, Sex: 1, PreviousSurname: null, MaritalStatus: null, EducationName: null, Address: null) { BloodGroup = second },
            ],
            [],
            [],
            []);
        LogoPersonnelRecord[] cards = [Card("00001", NationalId(1), logoRef: 1), Card("00003", NationalId(2), logoRef: 3)];

        _source.GetDetailsAsync(Arg.Any<CancellationToken>()).Returns(Details(3, 3));
        await SyncAsync(cards);

        await using (var context = Read())
        {
            var rows = await (
                from s in context.Set<PersonSensitive>()
                join person in context.Set<Person>() on s.PersonId equals person.Id
                orderby person.NationalId
                select new { s.BloodGroup, person.PublicId, s.Id })
                .ToListAsync();

            rows.Count.ShouldBe(2);
            rows.ShouldAllBe(r => r.BloodGroup!.StartsWith("k1:"));
            rows[0].BloodGroup.ShouldNotBe(rows[1].BloodGroup);
            _protector.TryUnprotect(rows[0].BloodGroup!, ProtectedField.BloodGroup(rows[0].PublicId)).ShouldBe("3");
            _protector.TryUnprotect(rows[1].BloodGroup!, ProtectedField.BloodGroup(rows[1].PublicId)).ShouldBe("3");

            // Birinci kisinin degeri ikinci kisinin satirina kopyalanirsa cozulemez.
            _protector.TryUnprotect(rows[0].BloodGroup!, ProtectedField.BloodGroup(rows[1].PublicId)).ShouldBeNull();

            var changes = string.Join('\n', await context.ChangeLog
                .Where(e => e.EntityName == nameof(PersonSensitive))
                .Select(e => e.Changes)
                .ToListAsync());
            changes.ShouldContain("BloodGroup");
            changes.ShouldNotContain(rows[0].BloodGroup!);
            // kisa-alt-dize: degisiklik kaydi alan adi, maske, GUID ve zaman tasir; 'k1:' yalnizca sifreli degerin oneki olarak olusur.
            changes.ShouldNotContain("k1:");
        }

        // Degismeyen deger yeniden sifrelenmez: denetim izine yeni kayit dusmez.
        var before = await CountChangesAsync();
        await SyncAsync(cards);
        (await CountChangesAsync()).ShouldBe(before);

        // Ayar kapali (kod gelmiyor) veya LOGO'da silinmis: deger temizlenir.
        _source.GetDetailsAsync(Arg.Any<CancellationToken>()).Returns(Details(null, 5));
        await SyncAsync(cards);

        await using (var context = Read())
        {
            var values = await context.Set<PersonSensitive>().Join(context.Set<Person>(), s => s.PersonId, p => p.Id, (s, p) => new { p.NationalId, s.BloodGroup, p.PublicId }).ToListAsync();
            values.Single(v => v.NationalId == NationalId(1)).BloodGroup.ShouldBeNull();
            var second = values.Single(v => v.NationalId == NationalId(2));
            _protector.TryUnprotect(second.BloodGroup!, ProtectedField.BloodGroup(second.PublicId)).ShouldBe("5");
        }

        async Task<int> CountChangesAsync()
        {
            await using var context = Read();
            return await context.ChangeLog.CountAsync(e => e.EntityName == nameof(PersonSensitive));
        }
    }

    [Fact]
    public async Task Undecryptable_blood_group_is_rewritten_from_logo_with_the_current_key()
    {
        // ADR-0020 §3: anahtar kaybinda veya bozuk degerde alan LOGO'dan yeniden yazilir.
        _source.GetDetailsAsync(Arg.Any<CancellationToken>()).Returns(new LogoPersonnelDetails(
            [new LogoProfileRecord(1, Sex: 2, PreviousSurname: null, MaritalStatus: null, EducationName: null, Address: null) { BloodGroup = 4 }],
            [],
            [],
            []));
        await SyncAsync(Card("00001", NationalId(1), logoRef: 1));

        await using (var context = Read())
        {
            await context.Database.ExecuteSqlRawAsync("UPDATE personnel.person_sensitive SET blood_group = 'k1:bozuk:deger'");
        }

        await SyncAsync(Card("00001", NationalId(1), logoRef: 1));

        await using var read = Read();
        var row = await read.Set<PersonSensitive>().Join(read.Set<Person>(), s => s.PersonId, p => p.Id, (s, p) => new { s.BloodGroup, p.PublicId }).SingleAsync();
        _protector.TryUnprotect(row.BloodGroup!, ProtectedField.BloodGroup(row.PublicId)).ShouldBe("4");
    }

    [Fact]
    public async Task Assignment_history_mirrors_logo_and_takes_retroactive_corrections()
    {
        // SYG-PERS-018, 021 (#432, KR-148): donemler ise giristen LOGO gorevlendirme gecmisinin
        // yansimasidir. Gecmise yonelik duzeltme (degisiklik tarihi one alindi) iki komsu donemi ayni
        // calismada yeniden yazar; cakisma kisiti (SYG-PERS-019) eski ve yeni hale ayni anda
        // takilmaz. Istihdam bitince son donem cikisin ertesi gunu biter. Veriler SENTETIKTIR.
        var hire = new DateOnly(2020, 1, 1);
        var termination = Today.AddDays(8);
        LogoAssignmentHistoryRecord Row(DateOnly from, DateOnly? lastDay, short branch) => new(1, from, lastDay, 1, branch, 7, "1");
        LogoPersonnelDetails Details(params LogoAssignmentHistoryRecord[] history) => new(
            [],
            [new LogoUnitRecord(1, 5, "Merkez", "Ankara"), new LogoUnitRecord(1, 6, "Cankaya", "Ankara")],
            [new LogoUnitRecord(1, 7, "Bilgi Islem", null)],
            [new LogoAssignmentRecord(1, 1, 6, 7, "1", "A", "2511.01", "Programci")])
        {
            History = history,
        };

        _source.GetDetailsAsync(Arg.Any<CancellationToken>()).Returns(Details(Row(hire, new DateOnly(2023, 5, 31), 5), Row(new DateOnly(2023, 6, 1), null, 6)));
        await SyncAsync(Card("00001", NationalId(1), logoRef: 1));

        // IK degisiklik tarihini LOGO'da 01.03.2023 olarak duzeltti.
        _source.GetDetailsAsync(Arg.Any<CancellationToken>()).Returns(Details(Row(hire, new DateOnly(2023, 2, 28), 5), Row(new DateOnly(2023, 3, 1), null, 6)));
        (await SyncAsync(Card("00001", NationalId(1), logoRef: 1))).Status.ShouldBe(SyncStatus.Succeeded);

        _clock.Today.Returns(termination.AddDays(2));
        _source.GetDetailsAsync(Arg.Any<CancellationToken>()).Returns(Details(Row(hire, new DateOnly(2023, 2, 28), 5), Row(new DateOnly(2023, 3, 1), termination, 6)));
        (await SyncAsync(Card("00001", NationalId(1), logoRef: 1, terminationDate: termination))).Status.ShouldBe(SyncStatus.Succeeded);

        await using var context = Read();
        var branches = await context.Set<Domain.Organization.Branch>().ToDictionaryAsync(b => b.Id, b => b.LogoNumber);
        var history = await context.Set<EmploymentAssignment>().OrderBy(a => a.ValidFrom).ToListAsync();
        history.Select(a => (a.ValidFrom, a.ValidTo, branches[a.BranchId!.Value], a.StatusCode)).ShouldBe([
            (hire, (DateOnly?)new DateOnly(2023, 3, 1), (short)5, (string?)null),
            (new DateOnly(2023, 3, 1), (DateOnly?)termination.AddDays(1), (short)6, "A"),
        ]);
        history.ShouldAllBe(a => a.TitleCode == "1" && a.DepartmentId != null);

        // Duzeltme denetim izinde: eski donemler silindi, yenileri eklendi.
        var operations = await context.ChangeLog.Where(e => e.EntityName == nameof(EmploymentAssignment)).Select(e => e.Operation).ToListAsync();
        operations.Count(o => o == AuditOperation.Delete).ShouldBe(3);
    }

    [Fact]
    public async Task Termination_closes_the_open_duty_entered_in_hrms()
    {
        // SYG-PERS-021: HRMS'te girilen acik gorev de istihdam bitince cikisin ertesi gunu kapanir.
        await SyncAsync(Card("00001", NationalId(1), logoRef: 1));
        await using (var context = Read())
        {
            var employment = await context.Set<Employment>().SingleAsync();
            var definition = await context.Set<Domain.Reference.ReferenceDefinition>().Where(d => d.Type == Domain.Reference.ReferenceType.Title).Select(d => d.Id).FirstAsync();
            var (duty, _) = DutyTimeline.Assign(employment, [], definition, employment.HireDate);
            context.Add(duty!);
            await context.SaveChangesAsync();
        }

        var termination = Today.AddDays(-2);
        await SyncAsync(Card("00001", NationalId(1), logoRef: 1, terminationDate: termination));

        await using var verify = Read();
        (await verify.Set<EmploymentDuty>().SingleAsync()).ValidTo.ShouldBe(termination.AddDays(1));
    }

    [Fact]
    public async Task Details_step_failure_keeps_the_core_changes_and_marks_the_run_partial()
    {
        // SYG-PERS-013 (AN-07): T1 adimindaki hata kisi ve istihdam degisikliklerini geri almaz.
        _source.GetDetailsAsync(Arg.Any<CancellationToken>()).ThrowsAsync(new LogoUnavailableException());

        var result = await SyncAsync(Card("00001", NationalId(1), logoRef: 1));

        result.Status.ShouldBe(SyncStatus.PartiallyCompleted);
        await using var context = Read();
        (await context.Set<Person>().CountAsync()).ShouldBe(1);
        var run = await context.Set<PersonnelSyncRun>().SingleAsync();
        run.Status.ShouldBe(SyncStatus.PartiallyCompleted);
        run.FailureReason.ShouldBe(SyncFailureReason.SourceUnavailable);
        run.PersonsCreated.ShouldBe(1);
    }

    // ------------------------------------------------------------------ fotograf (SYG-PERS-014)

    [Fact]
    public async Task Photo_is_stored_small_and_is_not_read_again_while_its_digest_is_unchanged()
    {
        var original = TestImages.Jpeg(1200, 900);
        var hash = Convert.ToHexString(SHA256.HashData(original));
        LogoHasPhoto(1, original);

        (await SyncAsync(Card("00001", NationalId(1), logoRef: 1))).Status.ShouldBe(SyncStatus.Succeeded);

        await using (var context = Read())
        {
            var photo = await context.Set<PersonPhoto>().SingleAsync();
            photo.SourceHash.ShouldBe(hash);
            photo.Content.Length.ShouldBeLessThan(original.Length);
            using var bitmap = SKBitmap.Decode(photo.Content);
            (bitmap.Width, bitmap.Height).ShouldBe((400, 300));

            // Goruntu denetim izine yazilmaz; yalnizca degistigi ve ozeti gorunur (KR-059).
            var entry = await context.ChangeLog.SingleAsync(e => e.EntityName == nameof(PersonPhoto));
            var changes = entry.Changes.ToString();
            changes.ShouldContain(hash);
            changes.Length.ShouldBeLessThan(1_000);
        }

        _source.ClearReceivedCalls();
        var second = await SyncAsync(Card("00001", NationalId(1), logoRef: 1));

        second.Status.ShouldBe(SyncStatus.Succeeded);
        await _source.DidNotReceive().GetPhotosAsync(Arg.Any<IReadOnlyCollection<int>>(), Arg.Any<CancellationToken>());
        await using var verify = Read();
        (await verify.Set<PersonnelSyncRun>().OrderByDescending(r => r.Id).FirstAsync()).PersonsUpdated.ShouldBe(0);
    }

    [Fact]
    public async Task Changed_photo_is_replaced_and_deleted_photo_is_removed()
    {
        LogoHasPhoto(1, TestImages.Jpeg(300, 300, SKColors.Red));
        await SyncAsync(Card("00001", NationalId(1), logoRef: 1));

        var changed = TestImages.Jpeg(300, 300, SKColors.Green);
        LogoHasPhoto(1, changed);
        await SyncAsync(Card("00001", NationalId(1), logoRef: 1));

        await using (var context = Read())
        {
            (await context.Set<PersonPhoto>().SingleAsync()).SourceHash.ShouldBe(Convert.ToHexString(SHA256.HashData(changed)));
        }

        _source.GetPhotoDigestsAsync(Arg.Any<CancellationToken>()).Returns([]);
        var removed = await SyncAsync(Card("00001", NationalId(1), logoRef: 1));

        removed.Status.ShouldBe(SyncStatus.Succeeded);
        await using var verify = Read();
        (await verify.Set<PersonPhoto>().CountAsync()).ShouldBe(0);
        (await verify.ChangeLog.CountAsync(e => e.EntityName == nameof(PersonPhoto) && e.Operation == AuditOperation.Delete)).ShouldBe(1);
    }

    [Fact]
    public async Task Photo_step_failure_keeps_the_earlier_steps_and_marks_the_run_partial()
    {
        // SYG-PERS-013: fotograflar en son islenir; hatalari kisi ve istihdam degisikliklerini geri almaz.
        _source.GetPhotoDigestsAsync(Arg.Any<CancellationToken>()).ThrowsAsync(new LogoUnavailableException());

        var result = await SyncAsync(Card("00001", NationalId(1), logoRef: 1));

        result.Status.ShouldBe(SyncStatus.PartiallyCompleted);
        await using var context = Read();
        (await context.Set<Person>().CountAsync()).ShouldBe(1);
        (await context.Set<PersonnelSyncRun>().SingleAsync()).FailureReason.ShouldBe(SyncFailureReason.SourceUnavailable);
    }

    /// <summary>LOGO'da kartin fotografi var: ozet ve goruntu ayni baytlardan uretilir.</summary>
    private void LogoHasPhoto(int logoRef, byte[] image)
    {
        var hash = Convert.ToHexString(SHA256.HashData(image));
        _source.GetPhotoDigestsAsync(Arg.Any<CancellationToken>()).Returns([new LogoPhotoDigest(logoRef, hash)]);
        _source.GetPhotosAsync(Arg.Any<IReadOnlyCollection<int>>(), Arg.Any<CancellationToken>())
            .Returns([new LogoPhoto(logoRef, hash, image)]);
    }

    [Fact]
    public async Task Second_identical_sync_adds_nothing_to_the_audit_trail()
    {
        // 15 dakikada bir calisan senkronizasyon, degisiklik yoksa denetim izine
        // TEK SATIR eklememelidir.
        var cards = new[] { Card("00001", NationalId(1)), Card("00002", NationalId(2)) };
        await SyncAsync(cards);

        long auditRowsAfterFirst;
        await using (var context = Read())
        {
            auditRowsAfterFirst = await context.ChangeLog.LongCountAsync();
        }

        var second = await SyncAsync(cards);

        second.Status.ShouldBe(SyncStatus.Succeeded);
        await using (var context = Read())
        {
            (await context.ChangeLog.LongCountAsync()).ShouldBe(auditRowsAfterFirst);
            var lastRun = await context.Set<PersonnelSyncRun>().OrderByDescending(r => r.Id).FirstAsync();
            lastRun.PersonsUpdated.ShouldBe(0);
            lastRun.EmploymentsUpdated.ShouldBe(0);
        }
    }

    [Fact]
    public async Task Warnings_are_persisted_with_the_run()
    {
        await SyncAsync(Card("00001", nationalId: null), Card("00002", NationalId(2)));

        await using var context = Read();
        var run = await context.Set<PersonnelSyncRun>().Include(r => r.Warnings).SingleAsync();
        run.Status.ShouldBe(SyncStatus.CompletedWithWarnings);
        run.Warnings.Single().Code.ShouldBe(SyncWarningCode.MissingNationalId);
        run.Warnings.Single().RegistryCode.ShouldBe("00001");
    }

    [Fact]
    public async Task Personal_data_is_masked_in_the_audit_trail()
    {
        var nationalId = NationalId(1);
        await SyncAsync(Card("00001", nationalId, emails: ["ahmet.yilmaz@duzen.com.tr"], phones: ["05321234567"],
            birthDate: new DateOnly(1985, 4, 12)));

        await using var context = Read();
        var entry = await context.ChangeLog.SingleAsync(e => e.EntityName == nameof(Person));
        var changes = entry.Changes.ToString();

        // Pozitif kontrol: alanlar kayitta VAR ve maskelenmeyen ad acik gorunuyor.
        // Bu olmadan asagidaki "icermiyor" kontrolleri, bos bir kayitta da gecerdi.
        changes.ShouldContain("NationalId");
        changes.ShouldContain("BirthDate");
        changes.ShouldContain("Ahmet");

        changes.ShouldNotContain(nationalId);
        changes.ShouldNotContain("ahmet.yilmaz");
        changes.ShouldNotContain("5321234567");
        changes.ShouldNotContain("1985-04-12");
        entry.Operation.ShouldBe(AuditOperation.Insert);
    }

    // ------------------------------------------------------------------ durum (SYG-KMLK-010)

    [Fact]
    public async Task Status_reports_nothing_before_the_first_run()
    {
        await using var context = Read();
        var status = new PersonnelSyncStatus(context, new LogoOptions { ConnectionString = "Server=logo" });

        status.IsEnabled.ShouldBeTrue();
        (await status.GetLastRunAsync(CancellationToken.None)).ShouldBeNull();
    }

    [Fact]
    public async Task Status_reports_the_latest_run()
    {
        await SyncAsync(Card("00001", NationalId(1)));
        _source.GetAllAsync(Arg.Any<CancellationToken>()).ThrowsAsync(new LogoUnavailableException());
        await using (var store = CreateStore())
        {
            await new PersonnelSyncService(_source, store, _clock, _parameters, new PersonnelSyncOptions(), new SkiaPhotoThumbnailer(), Alerts(), NullLogger<PersonnelSyncService>.Instance)
                .RunAsync(SyncTrigger.Scheduled, CancellationToken.None);
        }

        await using var context = Read();
        var last = await new PersonnelSyncStatus(context, new LogoOptions()).GetLastRunAsync(CancellationToken.None);

        last.ShouldNotBeNull();
        last.Status.ShouldBe(SyncStatus.Failed);
        last.FailureReason.ShouldBe(SyncFailureReason.SourceUnavailable);
        new PersonnelSyncStatus(context, new LogoOptions()).IsEnabled.ShouldBeFalse();
    }

    [Fact]
    public async Task Freshness_is_empty_before_the_first_run()
    {
        await using var context = Read();

        var freshness = await new PersonnelSyncStatus(context, new LogoOptions()).GetFreshnessAsync(CancellationToken.None);

        freshness.ShouldBe(new PersonnelSyncFreshness(null, false));
    }

    [Fact]
    public async Task A_failed_run_keeps_the_last_success_time_and_raises_the_warning()
    {
        // SYG-PERS-010: "Son senkronizasyon" son BASARILI calismanin bitisidir.
        await SyncAsync(Card("00001", NationalId(1)));
        DateTimeOffset? successAt;
        await using (var context = Read())
        {
            var succeeded = await new PersonnelSyncStatus(context, new LogoOptions()).GetFreshnessAsync(CancellationToken.None);
            succeeded.LastSucceededAt.ShouldNotBeNull();
            succeeded.LastRunFailed.ShouldBeFalse();
            successAt = succeeded.LastSucceededAt;
        }

        _source.GetAllAsync(Arg.Any<CancellationToken>()).ThrowsAsync(new LogoUnavailableException());
        await using (var store = CreateStore())
        {
            await new PersonnelSyncService(_source, store, _clock, _parameters, new PersonnelSyncOptions(), new SkiaPhotoThumbnailer(), Alerts(), NullLogger<PersonnelSyncService>.Instance)
                .RunAsync(SyncTrigger.Scheduled, CancellationToken.None);
        }

        await using var after = Read();
        var freshness = await new PersonnelSyncStatus(after, new LogoOptions()).GetFreshnessAsync(CancellationToken.None);
        freshness.LastSucceededAt.ShouldBe(successAt);
        freshness.LastRunFailed.ShouldBeTrue();
    }

    // ------------------------------------------------------------------ kilit

    [Fact]
    public async Task Only_one_session_can_be_open_at_a_time()
    {
        // SYG-KMLK-004: ayni anda iki senkronizasyon calisamaz.
        await using var firstStore = CreateStore();
        await using var secondStore = CreateStore();

        var first = await firstStore.TryOpenSessionAsync(CancellationToken.None);
        first.ShouldNotBeNull();

        (await secondStore.TryOpenSessionAsync(CancellationToken.None)).ShouldBeNull();

        // Kilit islemle birlikte birakilir.
        await first.DisposeAsync();
        await using var third = await secondStore.TryOpenSessionAsync(CancellationToken.None);
        third.ShouldNotBeNull();
    }

    [Fact]
    public async Task Concurrent_sync_is_skipped_while_another_holds_the_lock()
    {
        await using var holder = CreateStore();
        await using var session = await holder.TryOpenSessionAsync(CancellationToken.None);
        session.ShouldNotBeNull();

        var result = await SyncAsync(Card("00001", NationalId(1)));

        result.ShouldBe(PersonnelSyncResult.AlreadyRunning);
        await using var context = Read();
        (await context.Set<PersonnelSyncRun>().CountAsync()).ShouldBe(0);
    }

    // ------------------------------------------------------------------ hata davranisi

    [Fact]
    public async Task Uncommitted_session_leaves_no_data()
    {
        await using (var store = CreateStore())
        {
            var session = await store.TryOpenSessionAsync(CancellationToken.None);
            session.ShouldNotBeNull();
            await session.LoadAsync(CancellationToken.None);
            session.Add([], [Person.Create(NationalId(1), new PersonDetails("A", "B", new DateOnly(1990, 1, 1), null, false, null))], []);
            await session.DisposeAsync(); // onaylanmadan kapatildi
        }

        await using var context = Read();
        (await context.Set<Person>().CountAsync()).ShouldBe(0);
    }

    [Fact]
    public async Task Failed_run_is_recorded_even_though_its_changes_are_rolled_back()
    {
        _source.GetAllAsync(Arg.Any<CancellationToken>()).ThrowsAsync(new LogoUnavailableException());

        await using (var store = CreateStore())
        {
            var service = new PersonnelSyncService(
                _source, store, _clock, _parameters, new PersonnelSyncOptions(), new SkiaPhotoThumbnailer(), Alerts(), NullLogger<PersonnelSyncService>.Instance);
            (await service.RunAsync(SyncTrigger.Scheduled, CancellationToken.None)).Status.ShouldBe(SyncStatus.Failed);
        }

        await using var context = Read();
        var run = await context.Set<PersonnelSyncRun>().SingleAsync();
        run.Status.ShouldBe(SyncStatus.Failed);
        run.FailureReason.ShouldBe(SyncFailureReason.SourceUnavailable);
        (await context.Set<Person>().CountAsync()).ShouldBe(0);
    }

    // ------------------------------------------------------------------ veritabani kisitlari

    [Theory]
    [InlineData("0123456789a")]
    [InlineData("1234567890")]
    public async Task Database_rejects_malformed_national_id(string nationalId)
    {
        // Son savunma hatti: uygulama katmani atlatilsa bile bicimi gecersiz TCKN giremez.
        await using var context = Read();

        var ex = await Should.ThrowAsync<PostgresException>(() => context.Database.ExecuteSqlAsync(
            $"INSERT INTO personnel.person (national_id, first_name, last_name, birth_date, is_email_shared, created_at, public_id) VALUES ({nationalId}, 'A', 'B', DATE '1990-01-01', false, now(), gen_random_uuid())"));

        ex.ConstraintName.ShouldBe("ck_person_national_id_format");
    }

    [Fact]
    public async Task Database_rejects_uppercase_email()
    {
        await using var context = Read();

        var ex = await Should.ThrowAsync<PostgresException>(() => context.Database.ExecuteSqlAsync(
            $"INSERT INTO personnel.person (national_id, first_name, last_name, birth_date, email, is_email_shared, created_at, public_id) VALUES ({NationalId(1)}, 'A', 'B', DATE '1990-01-01', 'A@DUZEN.COM.TR', false, now(), gen_random_uuid())"));

        ex.ConstraintName.ShouldBe("ck_person_email_lowercase");
    }

    // ------------------------------------------------------------------ hesaplar (SYG-KMLK-021, 054, 056, 058)

    private async Task<UserAccount> CreateAccountAsync(string nationalId)
    {
        await using var context = Read();
        var person = await context.Set<Person>().SingleAsync(p => p.NationalId == nationalId);
        var account = UserAccount.Create(person.Id);
        context.Add(account);
        await context.SaveChangesAsync();
        return account;
    }

    // ------------------------------------------------------------------ uyari bildirimi (SYG-PERS-012)

    private async Task<long> AccountWithRoleAsync(string nationalId, string roleCode, bool active = true)
    {
        var account = await CreateAccountAsync(nationalId);

        await using var context = Read();
        var stored = await context.Set<UserAccount>().SingleAsync(a => a.Id == account.Id);
        if (!active)
        {
            stored.DeactivateManually("test");
        }

        var role = await context.Set<Role>().SingleAsync(r => r.Code == roleCode);
        context.Add(UserRole.Assign(account.Id, role.Id));
        await context.SaveChangesAsync();
        return account.Id;
    }

    private async Task<List<(long User, InboxItemKind Kind, Guid Subject)>> InboxAsync()
    {
        await using var context = Read();
        return (await context.Set<InboxItem>().OrderBy(i => i.Id).ToListAsync())
            .Select(i => (i.RecipientUserId, i.Kind, i.SubjectId))
            .ToList();
    }

    [Fact]
    public async Task Failed_run_notifies_active_users_of_the_alert_role_once_per_unread_problem()
    {
        await SyncAsync(
            Card("00001", NationalId(1), emails: ["sistem.yonetici@duzen.com.tr"]),
            Card("00002", NationalId(2), emails: ["ik.uzmani@duzen.com.tr"]),
            Card("00003", NationalId(3), emails: ["eski.yonetici@duzen.com.tr"]));
        var admin = await AccountWithRoleAsync(NationalId(1), Role.SystemAdministratorCode);
        await AccountWithRoleAsync(NationalId(2), Role.HrIdentityOperationsCode);
        await AccountWithRoleAsync(NationalId(3), Role.SystemAdministratorCode, active: false);

        // Sema sapmasi: yalnizca rolde ve aktif olan yonetici bildirim alir.
        _source.VerifySchemaAsync(Arg.Any<CancellationToken>()).Returns(new LogoSchemaCheckResult(false, ["X"]));
        var drift = await SyncAsync(Card("00001", NationalId(1)));
        drift.Status.ShouldBe(SyncStatus.Failed);
        (await InboxAsync()).ShouldBe([(admin, InboxItemKind.SyncSchemaDrift, drift.RunId!.Value)]);

        // E-posta, bildirimi alan yoneticinin LOGO'daki kurumsal adresine gider (KR-134).
        await using (var context = Read())
        {
            var adminPerson = await context.Set<UserAccount>().Where(a => a.Id == admin).Select(a => a.PersonId).SingleAsync();
            var adminEmail = await context.Set<Person>().Where(p => p.Id == adminPerson).Select(p => p.Email).SingleAsync();
            adminEmail.ShouldNotBeNullOrWhiteSpace();
            _alertMails.Select(m => (m.Recipient, m.PersonId, m.Purpose)).ShouldBe([(adminEmail!, adminPerson, NotificationPurpose.SyncAlert)]);
        }

        // Ayni sorun, bildirim okunmadan yeniden: yeni bildirim yazilmaz.
        await SyncAsync(Card("00001", NationalId(1)));
        (await InboxAsync()).Count.ShouldBe(1);
        _alertMails.Count.ShouldBe(1);

        // Baska bir sorun (LOGO'ya erisilemedi) kendi turuyle yazilir.
        _source.VerifySchemaAsync(Arg.Any<CancellationToken>()).Returns(new LogoSchemaCheckResult(true, []));
        _source.GetAllAsync(Arg.Any<CancellationToken>()).ThrowsAsync(new LogoUnavailableException());
        await using (var store = CreateStore())
        {
            await new PersonnelSyncService(_source, store, _clock, _parameters, new PersonnelSyncOptions(), new SkiaPhotoThumbnailer(), Alerts(), NullLogger<PersonnelSyncService>.Instance)
                .RunAsync(SyncTrigger.Manual, CancellationToken.None);
        }

        (await InboxAsync()).Select(i => i.Kind).ShouldBe([InboxItemKind.SyncSchemaDrift, InboxItemKind.SyncFailed]);

        // Okunduktan sonraki yeni sapma yine bildirilir.
        await using (var context = Read())
        {
            foreach (var item in await context.Set<InboxItem>().ToListAsync())
            {
                item.MarkRead(_clock.UtcNow);
            }

            await context.SaveChangesAsync();
        }

        _source.VerifySchemaAsync(Arg.Any<CancellationToken>()).Returns(new LogoSchemaCheckResult(false, ["X"]));
        await SyncAsync(Card("00001", NationalId(1)));
        (await InboxAsync()).Count.ShouldBe(3);
    }

    [Fact]
    public async Task Successful_run_writes_no_alert()
    {
        await SyncAsync(Card("00001", NationalId(1)));
        await AccountWithRoleAsync(NationalId(1), Role.SystemAdministratorCode);

        (await SyncAsync(Card("00001", NationalId(1)))).Status.ShouldBe(SyncStatus.Succeeded);

        (await InboxAsync()).ShouldBeEmpty();
    }

    [Fact]
    public async Task Sync_deactivates_the_account_of_a_departed_person_and_audits_it()
    {
        await SyncAsync(Card("00001", NationalId(1)), Card("00002", NationalId(2)));
        var account = await CreateAccountAsync(NationalId(1));

        await SyncAsync(Card("00001", NationalId(1), terminationDate: Today.AddDays(-1)), Card("00002", NationalId(2)));

        await using var context = Read();
        var stored = await context.Set<UserAccount>().SingleAsync();
        stored.Status.ShouldBe(AccountStatus.Passive);
        stored.StatusReason.ShouldBe(AccountStatusReason.EmploymentEnded);
        stored.SecurityStamp.ShouldNotBe(account.SecurityStamp);

        var run = await context.Set<PersonnelSyncRun>().OrderByDescending(r => r.Id).FirstAsync();
        run.AccountsDeactivated.ShouldBe(1);

        // SYG-KMLK-058: onceki ve sonraki durum denetim izinde; guvenlik damgasi degil.
        var entry = await context.ChangeLog.SingleAsync(e => e.EntityName == nameof(UserAccount) && e.Operation == AuditOperation.Update);
        var changes = entry.Changes;
        changes.ShouldContain("Status");
        changes.ShouldContain("SecurityStamp");
        changes.ShouldNotContain(account.SecurityStamp.ToString());
        changes.ShouldNotContain(stored.SecurityStamp.ToString());
    }

    [Fact]
    public async Task Sync_reactivates_the_same_account_when_the_person_is_rehired()
    {
        await SyncAsync(Card("00001", NationalId(1)));
        await CreateAccountAsync(NationalId(1));
        await SyncAsync(Card("00001", NationalId(1), terminationDate: Today.AddDays(-30)));

        await SyncAsync(Card("00001", NationalId(1), logoRef: 1, terminationDate: Today.AddDays(-30)), Card("00005", NationalId(1), logoRef: 5));

        await using var context = Read();
        var stored = await context.Set<UserAccount>().SingleAsync();
        stored.Status.ShouldBe(AccountStatus.Active);
        stored.StatusReason.ShouldBe(AccountStatusReason.NewEmployment);
        (await context.Set<PersonnelSyncRun>().OrderByDescending(r => r.Id).FirstAsync()).AccountsReactivated.ShouldBe(1);
    }

    [Fact]
    public async Task Auto_deactivation_parameter_is_read_from_the_database()
    {
        // PRM-HSP-02 ekrandan kapatildiginda sonraki calisma hesabi pasiflestirmez.
        await SyncAsync(Card("00001", NationalId(1)));
        await CreateAccountAsync(NationalId(1));
        await using (var context = Read())
        {
            await new SystemParameterEditor(context, _parameters, new AesGcmSecretProtector(new SecretProtectionOptions()))
                .UpdateAsync(ParameterCatalog.AutoDeactivateOnEmploymentEnd.Key, "false", CancellationToken.None);
        }

        await SyncAsync(Card("00001", NationalId(1), terminationDate: Today.AddDays(-1)));

        await using var check = Read();
        (await check.Set<UserAccount>().SingleAsync()).Status.ShouldBe(AccountStatus.Active);
    }

    [Fact]
    public async Task Database_allows_only_one_account_per_person()
    {
        // SYG-KMLK-021: ikinci hesap uygulama atlatilsa bile olusturulamaz.
        await SyncAsync(Card("00001", NationalId(1)));
        await CreateAccountAsync(NationalId(1));

        var ex = await Should.ThrowAsync<DbUpdateException>(() => CreateAccountAsync(NationalId(1)));

        ex.InnerException.ShouldBeOfType<PostgresException>().ConstraintName.ShouldBe("ix_user_account_person_id");
    }

    [Fact]
    public async Task Database_rejects_a_manual_status_change_without_a_reason()
    {
        await SyncAsync(Card("00001", NationalId(1)));
        await CreateAccountAsync(NationalId(1));
        await using var context = Read();

        var ex = await Should.ThrowAsync<PostgresException>(() => context.Database.ExecuteSqlAsync(
            $"UPDATE identity.user_account SET status = 2, status_reason = 3, status_note = '  '"));

        ex.ConstraintName.ShouldBe("ck_user_account_manual_note");
    }

    // ------------------------------------------------------------------ yardimcilar

    private static string NationalId(int index)
    {
        var firstNine = (100000000 + index).ToString(CultureInfo.InvariantCulture);
        var d = firstNine.Select(c => c - '0').ToArray();
        var tenth = ((((d[0] + d[2] + d[4] + d[6] + d[8]) * 7) - (d[1] + d[3] + d[5] + d[7])) % 10 + 10) % 10;
        var eleventh = (d.Sum() + tenth) % 10;
        return $"{firstNine}{tenth}{eleventh}";
    }

    private static LogoPersonnelRecord Card(
        string registryCode,
        string? nationalId,
        int logoRef = 1,
        DateOnly? birthDate = null,
        DateOnly? terminationDate = null,
        short firm = 1,
        string firmName = "Duzen Laboratuvarlar",
        string[]? emails = null,
        string[]? phones = null) =>
        new(logoRef, registryCode, nationalId, "Ahmet", "Yilmaz", birthDate ?? new DateOnly(1985, 4, 12),
            new DateOnly(2020, 1, 1), terminationDate, firm, firmName,
            emails ?? [$"p{registryCode}@duzen.com.tr"], phones ?? ["05321234567"]);

    private sealed class Factory(DbContextOptions<HrmsDbContext> options) : IDbContextFactory<HrmsDbContext>
    {
        public HrmsDbContext CreateDbContext() => new(options);
    }
}
