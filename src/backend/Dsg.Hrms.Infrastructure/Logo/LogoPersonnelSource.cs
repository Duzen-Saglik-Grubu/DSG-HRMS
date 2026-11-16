using System.Data.Common;
using System.Security.Cryptography;
using Dsg.Hrms.Application.Personnel.Sync;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;

namespace Dsg.Hrms.Infrastructure.Logo;

/// <summary>
/// <see cref="ILogoPersonnelSource"/> uygulamasi (ADR-0003).
/// </summary>
/// <remarks>
/// Bu sinif YALNIZCA okur. Hicbir metodu LOGO'da veri, nesne veya yetki degistirmez;
/// yetki denetimi bile yazma denemesiyle degil, <c>HAS_PERMS_BY_NAME</c> sorgusuyla
/// yapilir.
/// </remarks>
public sealed partial class LogoPersonnelSource : ILogoPersonnelSource
{
    /// <summary>Tablo duzeyinde denetlenen yazma yetkileri.</summary>
    private static readonly string[] ObjectWritePermissions = ["INSERT", "UPDATE", "DELETE", "ALTER"];

    /// <summary>Veritabani duzeyinde denetlenen yazma yetkileri.</summary>
    private static readonly string[] DatabaseWritePermissions = ["INSERT", "UPDATE", "DELETE", "ALTER", "EXECUTE"];

    private readonly LogoDbContext _context;
    private readonly LogoOptions _options;
    private readonly ILogger<LogoPersonnelSource> _logger;

    /// <summary>Yeni ornek olusturur.</summary>
    public LogoPersonnelSource(LogoDbContext context, LogoOptions options, ILogger<LogoPersonnelSource> logger)
    {
        _context = context;
        _options = options;
        _logger = logger;
    }

    /// <inheritdoc />
    public async Task<LogoAccessCheckResult> VerifyReadOnlyAccessAsync(CancellationToken cancellationToken)
    {
        // Sorgu metni yalnizca bu siniftaki SABITLERDEN uretilir; disaridan girdi almaz.
        var checks = LogoSchema.Tables
            .SelectMany(table => ObjectWritePermissions.Select(permission =>
                $"SELECT '{table}:{permission}' AS Permission, HAS_PERMS_BY_NAME('{table}', 'OBJECT', '{permission}') AS Granted"))
            .Concat(DatabaseWritePermissions.Select(permission =>
                $"SELECT 'DATABASE:{permission}' AS Permission, HAS_PERMS_BY_NAME(DB_NAME(), 'DATABASE', '{permission}') AS Granted"));
        var sql = string.Join(" UNION ALL ", checks);

        var rows = await QueryAsync(() => _context.Database.SqlQueryRaw<PermissionRow>(sql).ToListAsync(cancellationToken))
            .ConfigureAwait(false);

        // HAS_PERMS_BY_NAME, nesne yoksa NULL doner; bu yetki degil sema sorunudur ve
        // sema denetiminde yakalanir.
        var granted = rows.Where(r => r.Granted == 1).Select(r => r.Permission).Order(StringComparer.Ordinal).ToList();
        return new LogoAccessCheckResult(granted.Count == 0, granted);
    }

    /// <inheritdoc />
    public async Task<LogoSchemaCheckResult> VerifySchemaAsync(CancellationToken cancellationToken)
    {
        var tableList = string.Join(", ", LogoSchema.Tables.Select(t => $"'{t}'"));
        var sql =
            "SELECT TABLE_NAME AS TableName, COLUMN_NAME AS ColumnName, DATA_TYPE AS DataType " +
            $"FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME IN ({tableList})";

        var actual = await QueryAsync(() => _context.Database.SqlQueryRaw<ColumnRow>(sql).ToListAsync(cancellationToken))
            .ConfigureAwait(false);

        var byName = actual
            .GroupBy(c => (c.TableName.ToUpperInvariant(), c.ColumnName.ToUpperInvariant()))
            .ToDictionary(g => g.Key, g => g.First().DataType);

        var problems = new List<string>();
        foreach (var expected in LogoSchema.Columns)
        {
            if (!byName.TryGetValue((expected.Table.ToUpperInvariant(), expected.Column.ToUpperInvariant()), out var dataType))
            {
                problems.Add($"{expected.Table}.{expected.Column}: bulunamadi");
            }
            else if (!string.Equals(dataType, expected.DataType, StringComparison.OrdinalIgnoreCase))
            {
                problems.Add($"{expected.Table}.{expected.Column}: tip {dataType}, beklenen {expected.DataType}");
            }
        }

        return new LogoSchemaCheckResult(problems.Count == 0, problems);
    }

    /// <inheritdoc />
    public async Task<IReadOnlyList<LogoPersonnelRecord>> GetAllAsync(CancellationToken cancellationToken)
    {
        var (persons, contacts, firms) = await QueryAsync(async () =>
        {
            var p = await _context.Persons.ToListAsync(cancellationToken).ConfigureAwait(false);

            // Siralama onemlidir: bir kartta birden fazla e-posta varsa senkronizasyon
            // ILKINI kullanir. Kaynak sirasi (LREF) her calismada ayni kaydi secer.
            var c = await _context.Contacts
                .Where(x => x.CardRef != null
                            && (x.Type == LogoSchema.EmailType || x.Type == LogoSchema.MobilePhoneType)
                            && x.Value != null && x.Value.Trim() != string.Empty)
                .OrderBy(x => x.CardRef).ThenBy(x => x.LogicalRef)
                .ToListAsync(cancellationToken).ConfigureAwait(false);

            var f = await _context.Firms.Where(x => x.Number != null).ToListAsync(cancellationToken).ConfigureAwait(false);
            return (p, c, f);
        }).ConfigureAwait(false);

        var firmNames = firms
            .GroupBy(f => f.Number!.Value)
            .ToDictionary(g => g.Key, g => g.Select(f => f.Name).FirstOrDefault(n => !string.IsNullOrWhiteSpace(n)));

        var contactsByCard = contacts.ToLookup(c => c.CardRef!.Value);

        var records = new List<LogoPersonnelRecord>(persons.Count);
        var skipped = 0;

        foreach (var person in persons)
        {
            var code = person.Code?.Trim();

            // Sicil ve ise giris tarihi 26.09.2026 itibariyla tum kartlarda doludur.
            // Bos gelirse kart atlanir ve gunluge yazilir; tahminle doldurulmaz.
            if (string.IsNullOrEmpty(code) || person.HireDate is null)
            {
                skipped++;
                continue;
            }

            var cardContacts = contactsByCard[person.LogicalRef];
            var firmNumber = person.FirmNumber ?? 0;

            records.Add(new LogoPersonnelRecord(
                LogoRef: person.LogicalRef,
                RegistryCode: code,
                NationalId: string.IsNullOrWhiteSpace(person.NationalId) ? null : person.NationalId.Trim(),
                FirstName: person.FirstName,
                LastName: person.LastName,
                BirthDate: ToDate(person.BirthDate),
                HireDate: DateOnly.FromDateTime(person.HireDate.Value),
                TerminationDate: ToDate(person.TerminationDate),
                FirmNumber: firmNumber,
                FirmName: firmNames.GetValueOrDefault(firmNumber),
                Emails: [.. cardContacts.Where(c => c.Type == LogoSchema.EmailType).Select(c => c.Value!)],
                MobilePhones: [.. cardContacts.Where(c => c.Type == LogoSchema.MobilePhoneType).Select(c => c.Value!)]));
        }

        if (skipped > 0)
        {
            LogSkippedCards(_logger, skipped);
        }

        return records;
    }

    /// <inheritdoc />
    /// <remarks>
    /// <para>
    /// Kartin kendi aile satiri yakinlik 0 olan satirdir; kimlik ek bilgisi o satirin
    /// <c>IDREF</c>'iyle baglanir (toplantı kaydı §11.9). Her kartin tek boyle satiri vardir;
    /// birden fazla gelirse en kucuk <c>LREF</c> alinir ve her calismada ayni sonuc cikar.
    /// </para>
    /// <para>
    /// Fotograf (<c>LDATA</c>) ve kan grubu bu sorguda OKUNMAZ: fotograf yalnizca ozeti
    /// degistiginde (<see cref="GetPhotosAsync"/>), kan grubu sifrelemeyle birlikte ayri PR'da gelir.
    /// </para>
    /// </remarks>
    public async Task<LogoPersonnelDetails> GetDetailsAsync(CancellationToken cancellationToken)
    {
        return await QueryAsync(async () =>
        {
            var persons = await _context.Persons
                .Select(p => new
                {
                    p.LogicalRef,
                    p.Sex,
                    p.EducationNumber,
                    p.FirmNumber,
                    p.TitleCode,
                    p.StatusCode,
                    p.OccupationRef,
                    p.BranchNumber,
                    p.DepartmentNumber,
                })
                .ToListAsync(cancellationToken).ConfigureAwait(false);

            var occupations = await _context.TypeDefinitions
                .Where(d => d.Type == LogoSchema.OccupationDefinition && d.Number != null)
                .Select(d => new { Number = d.Number!.Value, d.Name, d.Description })
                .ToListAsync(cancellationToken).ConfigureAwait(false);

            var families = await _context.Families
                .Where(f => f.PersonRef != null && f.Relation == LogoSchema.SelfRelation)
                .OrderBy(f => f.LogicalRef)
                .Select(f => new { PersonRef = f.PersonRef!.Value, f.IdentityRef, f.MaritalStatus })
                .ToListAsync(cancellationToken).ConfigureAwait(false);

            var previousSurnames = await _context.IdentityInfos
                .Where(i => i.PreviousSurname != null && i.PreviousSurname.Trim() != string.Empty)
                .Select(i => new { i.LogicalRef, i.PreviousSurname })
                .ToListAsync(cancellationToken).ConfigureAwait(false);

            // Kan grubu ozel nitelikli veridir: ayar kapaliyken kolon SORGUYA HIC GIRMEZ
            // (SYG-PERS-005, KR-125). Yalnizca gecerli kodlar (1-8) okunur.
            var bloodGroups = _options.SyncSpecialCategoryData
                ? await _context.IdentityInfos
                    .Where(i => i.BloodGroup >= 1 && i.BloodGroup <= 8)
                    .Select(i => new { i.LogicalRef, BloodGroup = i.BloodGroup!.Value })
                    .ToDictionaryAsync(i => i.LogicalRef, i => i.BloodGroup, cancellationToken).ConfigureAwait(false)
                : [];

            var educations = await _context.TypeDefinitions
                .Where(d => d.Type == LogoSchema.EducationDefinition && d.Number != null)
                .Select(d => new { Number = d.Number!.Value, d.Name })
                .ToListAsync(cancellationToken).ConfigureAwait(false);

            var addresses = await _context.Contacts
                .Where(c => c.CardRef != null && c.Type == LogoSchema.AddressType && c.Value != null && c.Value.Trim() != string.Empty)
                .OrderBy(c => c.CardRef).ThenBy(c => c.LogicalRef)
                .Select(c => new { CardRef = c.CardRef!.Value, c.Value, c.Value2 })
                .ToListAsync(cancellationToken).ConfigureAwait(false);

            var divisions = await _context.Divisions
                .Where(d => d.FirmNumber != null && d.Number != null && d.Name != null && d.Name.Trim() != string.Empty)
                .Select(d => new LogoUnitRecord(d.FirmNumber!.Value, d.Number!.Value, d.Name!, d.City))
                .ToListAsync(cancellationToken).ConfigureAwait(false);

            var departments = await _context.Departments
                .Where(d => d.FirmNumber != null && d.Number != null && d.Name != null && d.Name.Trim() != string.Empty)
                .Select(d => new LogoUnitRecord(d.FirmNumber!.Value, d.Number!.Value, d.Name!, null))
                .ToListAsync(cancellationToken).ConfigureAwait(false);

            var familyByCard = families.GroupBy(f => f.PersonRef).ToDictionary(g => g.Key, g => g.First());
            var surnameByInfo = previousSurnames.ToDictionary(i => i.LogicalRef, i => i.PreviousSurname);
            var educationByNumber = educations.GroupBy(e => e.Number).ToDictionary(g => g.Key, g => g.First().Name);
            var addressByCard = addresses.GroupBy(a => a.CardRef).ToDictionary(
                g => g.Key,
                g => string.Join(' ', new[] { g.First().Value, g.First().Value2 }.Where(v => !string.IsNullOrWhiteSpace(v)).Select(v => v!.Trim())));

            var profiles = persons.Select(p =>
            {
                var family = familyByCard.GetValueOrDefault(p.LogicalRef);
                return new LogoProfileRecord(
                    p.LogicalRef,
                    p.Sex,
                    family?.IdentityRef is { } info ? surnameByInfo.GetValueOrDefault(info) : null,
                    family?.MaritalStatus,
                    p.EducationNumber is { } education ? educationByNumber.GetValueOrDefault(education) : null,
                    addressByCard.GetValueOrDefault(p.LogicalRef))
                {
                    BloodGroup = family?.IdentityRef is { } idref && bloodGroups.TryGetValue(idref, out var code) ? code : null,
                };
            }).ToList();

            var occupationByNumber = occupations.GroupBy(o => (int)o.Number).ToDictionary(g => g.Key, g => g.First());
            var assignments = persons.Select(p =>
            {
                var occupation = p.OccupationRef is { } job ? occupationByNumber.GetValueOrDefault(job) : null;
                return new LogoAssignmentRecord(
                    p.LogicalRef,
                    p.FirmNumber ?? 0,
                    p.BranchNumber,
                    p.DepartmentNumber,
                    Trimmed(p.TitleCode),
                    Trimmed(p.StatusCode),
                    Trimmed(occupation?.Name),
                    Trimmed(occupation?.Description));
            }).ToList();

            // Gorevlendirme gecmisi (#425, KR-147): yalnizca tarih, firma, sube, birim ve unvan.
            // Firma 0 satirlar LOGO'nun cikisin ertesi gunu actigi bos satirlardir; okunmaz.
            var history = await _context.Assignments
                .Where(a => a.PersonRef != null && a.BeginDate != null && a.FirmNumber != null && a.FirmNumber != 0)
                .OrderBy(a => a.PersonRef).ThenBy(a => a.BeginDate).ThenBy(a => a.LineNumber).ThenBy(a => a.LogicalRef)
                .Select(a => new { PersonRef = a.PersonRef!.Value, BeginDate = a.BeginDate!.Value, a.EndDate, FirmNumber = a.FirmNumber!.Value, a.BranchNumber, a.DepartmentNumber, a.TitleCode })
                .ToListAsync(cancellationToken).ConfigureAwait(false);

            return new LogoPersonnelDetails(profiles, divisions, departments, assignments)
            {
                History = [.. history.Select(h => new LogoAssignmentHistoryRecord(
                    h.PersonRef,
                    DateOnly.FromDateTime(h.BeginDate),
                    ToDate(h.EndDate),
                    h.FirmNumber,
                    h.BranchNumber,
                    h.DepartmentNumber,
                    Trimmed(h.TitleCode)))],
            };
        }).ConfigureAwait(false);
    }

    /// <inheritdoc />
    /// <remarks>
    /// <para>
    /// Ozet sunucuda hesaplanir; goruntu agdan tasinmaz. <c>LDATA</c> eski <c>image</c> turunde
    /// oldugu icin <c>CAST</c> gerekir (ADR-0021 §5). 01.11.2026'da 990 fotografin ozeti yaklasik
    /// 1,6 saniyede alindi; UAT olcumu ADR'ye yazilir.
    /// </para>
    /// <para>
    /// Sorgu metni sabittir; disaridan girdi almaz. Bos goruntu (0 bayt) fotograf sayilmaz.
    /// </para>
    /// </remarks>
    public async Task<IReadOnlyList<LogoPhotoDigest>> GetPhotoDigestsAsync(CancellationToken cancellationToken)
    {
        const string sql =
            "SELECT PERREF AS LogoRef, CONVERT(char(64), HASHBYTES('SHA2_256', CAST(LDATA AS varbinary(max))), 2) AS Hash " +
            $"FROM {LogoSchema.FamilyTable} " +
            "WHERE RELATION = 0 AND PERREF IS NOT NULL AND LDATA IS NOT NULL AND DATALENGTH(LDATA) > 0 " +
            "ORDER BY PERREF, LREF";

        var rows = await QueryAsync(() => _context.Database.SqlQueryRaw<DigestRow>(sql).ToListAsync(cancellationToken))
            .ConfigureAwait(false);

        // Her kartin tek "kendisi" satiri vardir (toplantı kaydı §11.9); birden fazla gelirse en
        // kucuk LREF alinir ve her calismada ayni sonuc cikar.
        return [.. rows.GroupBy(r => r.LogoRef).Select(g => new LogoPhotoDigest(g.Key, g.First().Hash))];
    }

    /// <inheritdoc />
    /// <remarks>
    /// Ozet, okunan baytlardan yeniden hesaplanir: ozet sorgusuyla bu sorgu arasinda LOGO'da
    /// fotograf degistiyse saklanan ozet saklanan goruntuyle yine ayni kalir.
    /// </remarks>
    public async Task<IReadOnlyList<LogoPhoto>> GetPhotosAsync(IReadOnlyCollection<int> logoRefs, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(logoRefs);
        if (logoRefs.Count == 0)
        {
            return [];
        }

        int[] refs = [.. logoRefs];
        var rows = await QueryAsync(() => _context.Families
                .Where(f => f.Relation == LogoSchema.SelfRelation && f.PersonRef != null && refs.Contains(f.PersonRef.Value) && f.Photo != null)
                .OrderBy(f => f.LogicalRef)
                .Select(f => new { PersonRef = f.PersonRef!.Value, f.Photo })
                .ToListAsync(cancellationToken))
            .ConfigureAwait(false);

        return [.. rows
            .Where(r => r.Photo is { Length: > 0 })
            .GroupBy(r => r.PersonRef)
            .Select(g => new LogoPhoto(g.Key, Convert.ToHexString(SHA256.HashData(g.First().Photo!)), g.First().Photo!))];
    }

    private static string? Trimmed(string? value) => string.IsNullOrWhiteSpace(value) ? null : value.Trim();

    private static DateOnly? ToDate(DateTime? value) => value is null ? null : DateOnly.FromDateTime(value.Value);

    /// <summary>
    /// Baglanti ve sorgu hatalarini <see cref="LogoUnavailableException"/>'a donusturur.
    /// </summary>
    /// <remarks>
    /// Uygulama katmani SQL Server'a ozgu istisna tiplerini bilmez; yalnizca "LOGO'ya
    /// erisilemedi" olgusunu bilir (SYG-KMLK-011).
    /// </remarks>
    private static async Task<T> QueryAsync<T>(Func<Task<T>> query)
    {
        try
        {
            return await query().ConfigureAwait(false);
        }
        catch (DbException ex)
        {
            throw new LogoUnavailableException("LOGO veritabanina erisilemedi.", ex);
        }
        catch (TimeoutException ex)
        {
            throw new LogoUnavailableException("LOGO veritabani zaman asimina ugradi.", ex);
        }
    }

    [LoggerMessage(EventId = 3200, Level = LogLevel.Warning,
        Message = "LOGO'da sicil kodu veya ise giris tarihi bos {Count} kart atlandi.")]
    private static partial void LogSkippedCards(ILogger logger, int count);

    /// <summary>Yetki sorgusunun satiri.</summary>
    private sealed class PermissionRow
    {
        public string Permission { get; init; } = string.Empty;

        public int? Granted { get; init; }
    }

    /// <summary>Fotograf ozeti sorgusunun satiri.</summary>
    private sealed class DigestRow
    {
        public int LogoRef { get; init; }

        public string Hash { get; init; } = string.Empty;
    }

    /// <summary>Sema sorgusunun satiri.</summary>
    private sealed class ColumnRow
    {
        public string TableName { get; init; } = string.Empty;

        public string ColumnName { get; init; } = string.Empty;

        public string DataType { get; init; } = string.Empty;
    }
}
