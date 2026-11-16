using Dsg.Hrms.Domain.Common;

namespace Dsg.Hrms.Domain.Personnel;

/// <summary>
/// Istihdamin bir donemdeki LOGO kaynakli nitelikleri: firma, sube, birim, unvan, statu, SGK
/// meslek (PG-PERS-12, ADR-0021 §1–§2; SYG-PERS-018).
/// </summary>
/// <remarks>
/// <para>
/// Aralik <see cref="ValidFrom"/> dahil, <see cref="ValidTo"/> haric; acik kayitta
/// <see cref="ValidTo"/> bostur. Ayni istihdamda araliklar cakisamaz; bunu veritabani
/// <c>EXCLUDE USING gist</c> kisitiyla zorlar (SYG-PERS-019).
/// </para>
/// <para>
/// Kaynak LOGO'dur. Senkronizasyon kartin bugunku degerini izler ve degisiklikte donem acar
/// (<see cref="AssignmentTimeline"/>). HRMS'in ilk kaydindan onceki donemler, ise giris
/// tarihinden baslayarak LOGO'nun gorevlendirme gecmisinden bir kez aktarilir
/// (<see cref="AssignmentHistory"/>, #425, <c>KR-147</c>); deger uydurulmaz.
/// </para>
/// </remarks>
public sealed class EmploymentAssignment : Entity, IAuditable
{
    private EmploymentAssignment()
    {
    }

    /// <summary>Istihdamin ic kimligi.</summary>
    public long EmploymentId { get; private set; }

    /// <summary>Gecerlilik baslangici (dahil).</summary>
    [AuditVisible("Donemin baslangici; gecmisin denetlenebilmesi icin gorunmelidir")]
    public DateOnly ValidFrom { get; private set; }

    /// <summary>Gecerlilik bitisi (haric); acik kayitta <c>null</c>.</summary>
    [AuditVisible("Donemin bitisi; gecmisin denetlenebilmesi icin gorunmelidir")]
    public DateOnly? ValidTo { get; private set; }

    /// <summary>Firmanin kimligi (degisiklik talebi #284).</summary>
    public long CompanyId { get; private set; }

    /// <summary>Subenin kimligi; LOGO'da tanimsizsa <c>null</c>.</summary>
    public long? BranchId { get; private set; }

    /// <summary>Birimin kimligi; LOGO'da tanimsizsa <c>null</c>.</summary>
    public long? DepartmentId { get; private set; }

    /// <summary>Unvan kodu (LOGO <c>TITLE</c>, 1–4); adi referans veriden gelir (SYG-PERS-038).</summary>
    [AuditVisible("Unvan bir tanim kodudur; kisiyi tek basina tanimlamaz, degisikligi izlenebilmelidir")]
    public string? TitleCode { get; private set; }

    /// <summary>Statu (LOGO <c>SPECODE</c>).</summary>
    [AuditVisible("Statu bir tanim kodudur; kisiyi tek basina tanimlamaz, degisikligi izlenebilmelidir")]
    public string? StatusCode { get; private set; }

    /// <summary>SGK meslek kodu.</summary>
    [AuditVisible("SGK meslek kodu resmi bir tanim kodudur; kisiyi tek basina tanimlamaz")]
    public string? OccupationCode { get; private set; }

    /// <summary>SGK meslek adi.</summary>
    [AuditVisible("SGK meslek adi resmi bir tanimdir; kisiyi tek basina tanimlamaz")]
    public string? OccupationName { get; private set; }

    /// <summary>Donemin kaynagi: senkronizasyon veya LOGO gorevlendirme gecmisi (#425).</summary>
    [AuditVisible("Donemin nereden geldigi; aktarilan gecmisin denetlenebilmesi icin gorunmelidir")]
    public AssignmentSource Source { get; private set; }

    /// <inheritdoc />
    public DateTimeOffset CreatedAt { get; set; }

    /// <inheritdoc />
    public long? CreatedBy { get; set; }

    /// <inheritdoc />
    public DateTimeOffset? UpdatedAt { get; set; }

    /// <inheritdoc />
    public long? UpdatedBy { get; set; }

    /// <summary>Kayit acik mi.</summary>
    public bool IsOpen => ValidTo is null;

    /// <summary>Kaydin degerleri.</summary>
    public AssignmentValues Values =>
        new(CompanyId, BranchId, DepartmentId, TitleCode, StatusCode, OccupationCode, OccupationName);

    /// <summary>Verilen gun kaydin araligina giriyor mu.</summary>
    public bool Covers(DateOnly day) => ValidFrom <= day && (ValidTo is null || day < ValidTo.Value);

    internal static EmploymentAssignment Open(long employmentId, DateOnly from, DateOnly? to, AssignmentValues values)
    {
        var assignment = new EmploymentAssignment { EmploymentId = employmentId, ValidFrom = from, ValidTo = to };
        assignment.Set(values);
        return assignment;
    }

    internal static EmploymentAssignment FromHistory(long employmentId, DateOnly from, DateOnly to, AssignmentValues values)
    {
        var assignment = Open(employmentId, from, to, values);
        assignment.Source = AssignmentSource.LogoHistory;
        return assignment;
    }

    internal void Set(AssignmentValues values)
    {
        CompanyId = values.CompanyId;
        BranchId = values.BranchId;
        DepartmentId = values.DepartmentId;
        TitleCode = values.TitleCode;
        StatusCode = values.StatusCode;
        OccupationCode = values.OccupationCode;
        OccupationName = values.OccupationName;
    }

    internal void Close(DateOnly to) => ValidTo = to;
}

/// <summary>Bir donemin nitelikleri. Esitlik karsilastirmasi "degisti mi" sorusunu cevaplar.</summary>
/// <param name="CompanyId">Firma.</param>
/// <param name="BranchId">Sube.</param>
/// <param name="DepartmentId">Birim.</param>
/// <param name="TitleCode">Unvan kodu.</param>
/// <param name="StatusCode">Statu.</param>
/// <param name="OccupationCode">SGK meslek kodu.</param>
/// <param name="OccupationName">SGK meslek adi.</param>
public sealed record AssignmentValues(
    long CompanyId,
    long? BranchId,
    long? DepartmentId,
    string? TitleCode,
    string? StatusCode,
    string? OccupationCode,
    string? OccupationName);

/// <summary>
/// Bir istihdamin tarih aralikli kayitlarina LOGO'nun bugunku degerini uygular (ADR-0021 §2;
/// SYG-PERS-018, 021).
/// </summary>
/// <remarks>
/// <list type="bullet">
/// <item><b>Gun siniri:</b> "bugun" Europe/Istanbul takvim gunudur; cagiran verir.</item>
/// <item><b>Ilk gorulme, aktif istihdam:</b> kayit bugunden baslar. Oncesi LOGO gecmisinden
/// doldurulur (<see cref="AssignmentHistory"/>); bu sinif yalnizca senkronizasyon kayitlarini gorur.</item>
/// <item><b>Ilk gorulme, bitmis istihdam:</b> LOGO karti cikistan sonra donar; karttaki deger cikis
/// gunundeki deger sayilir ve tek gunluk kapali bir kayit acilir (cikis gunu, ertesi gun haric).
/// Kartta istihdamin son bilinen nitelikleri bu yuzden gorunur.</item>
/// <item><b>Deger degisti:</b> acik kayit bugunle kapanir, yeni kayit bugunden acilir.</item>
/// <item><b>Ayni gun ikinci degisiklik:</b> bugun acilmis kayit guncellenir; sifir uzunlukta aralik
/// olusmaz, gunun son degeri gecerlidir.</item>
/// <item><b>Istihdam bitti:</b> acik kayit cikis tarihinin ertesi gunu kapanir. Cikis tarihi kaydin
/// baslangicindan onceyse (LOGO'ya geriye donuk girilmis) kayit basladigi gunun ertesi kapanir;
/// aralik bos olamaz.</item>
/// <item><b>Bitmis istihdamda LOGO degisikligi:</b> son kayit yerinde guncellenir; yeni donem
/// acilmaz.</item>
/// <item><b>Yeniden ise giris:</b> istihdam tekrar aktif olunca bugunden yeni kayit acilir.</item>
/// </list>
/// </remarks>
public static class AssignmentTimeline
{
    /// <summary>Degisiklik uygular; eklenecek yeni kaydi (varsa) ve bir sey degisip degismedigini doner.</summary>
    /// <param name="employment">Istihdam (kimligi ve cikis tarihi).</param>
    /// <param name="existing">Istihdamin mevcut kayitlari.</param>
    /// <param name="values">LOGO'nun bugunku degerleri.</param>
    /// <param name="today">Bugun (Europe/Istanbul).</param>
    public static (EmploymentAssignment? Added, bool Changed) Apply(
        Employment employment,
        IReadOnlyList<EmploymentAssignment> existing,
        AssignmentValues values,
        DateOnly today)
    {
        ArgumentNullException.ThrowIfNull(employment);
        ArgumentNullException.ThrowIfNull(existing);
        ArgumentNullException.ThrowIfNull(values);

        var open = existing.SingleOrDefault(a => a.IsOpen);
        var last = existing.OrderByDescending(a => a.ValidFrom).FirstOrDefault();

        if (employment.IsActive)
        {
            if (open is null)
            {
                // Ilk gorulme veya yeniden ise giris.
                return (EmploymentAssignment.Open(employment.Id, today, null, values), true);
            }

            if (open.Values == values)
            {
                return (null, false);
            }

            if (open.ValidFrom >= today)
            {
                open.Set(values);
                return (null, true);
            }

            open.Close(today);
            return (EmploymentAssignment.Open(employment.Id, today, null, values), true);
        }

        // Istihdam bitti.
        var end = employment.TerminationDate is { } termination ? termination.AddDays(1) : today;
        if (open is not null)
        {
            // Cikis gunundeki son deger kayda gecer, sonra kayit kapanir.
            open.Set(values);
            open.Close(end > open.ValidFrom ? end : open.ValidFrom.AddDays(1));
            return (null, true);
        }

        if (last is null)
        {
            var day = end.AddDays(-1);
            return (EmploymentAssignment.Open(employment.Id, day, end, values), true);
        }

        if (last.Values == values)
        {
            return (null, false);
        }

        last.Set(values);
        return (null, true);
    }
}

/// <summary>Bir donemin kaynagi (#425, <c>KR-147</c>).</summary>
public enum AssignmentSource
{
    /// <summary>Senkronizasyon kartin bugunku degerini gorup acti.</summary>
    Synchronization = 0,

    /// <summary>HRMS'in ilk kaydindan onceki donem; LOGO gorevlendirme gecmisinden aktarildi.</summary>
    LogoHistory = 1,
}

/// <summary>
/// LOGO gorevlendirme gecmisinin bir satiri, HRMS kimliklerine cevrilmis (#425).
/// </summary>
/// <param name="From">Baslangic (dahil).</param>
/// <param name="LastDay">Son gun (dahil, LOGO'daki gibi); acik satirda <c>null</c>.</param>
/// <param name="Values">Firma, sube, birim ve unvan; statu ve SGK meslek bos (LOGO gecmisini tutmaz).</param>
public sealed record AssignmentHistoryEntry(DateOnly From, DateOnly? LastDay, AssignmentValues Values);

/// <summary>
/// HRMS'in ilk kaydindan onceki donemleri LOGO gorevlendirme gecmisinden doldurur (#425,
/// <c>KR-147</c>; ADR-0021 §2; SYG-PERS-018).
/// </summary>
/// <remarks>
/// <list type="bullet">
/// <item><b>Aralik:</b> ise giris tarihinden, istihdamin en eski senkronizasyon kaydinin
/// baslangicina kadar. Bu sinirdan sonrasi senkronizasyonundur; aktarilan donem onunla
/// cakismaz.</item>
/// <item><b>Bir kez:</b> istihdamda LOGO gecmisinden gelmis kayit varsa yeniden aktarilmaz.
/// Senkronizasyon kaydi yoksa (kart henuz islenmediyse) bir sey yapilmaz.</item>
/// <item><b>Yalnizca degisiklik:</b> firma, sube, birim ve unvani ayni olan ardisik satirlar tek
/// donem olur. LOGO her bordro islemi icin satir acabilir; tarihce yalnizca degisikligi
/// gosterir.</item>
/// <item><b>Statu ve SGK meslek:</b> LOGO gecmisini tutmaz; aktarilan donemde bostur, tahmin
/// edilmez.</item>
/// <item><b>Ust uste binen satir:</b> sonraki satir oncekinin bittigi gunden baslatilir;
/// bos aralik olusursa atlanir.</item>
/// </list>
/// </remarks>
public static class AssignmentHistory
{
    /// <summary>Eklenecek gecmis donemleri doner; eklenecek bir sey yoksa bos liste.</summary>
    /// <param name="employment">Istihdam (kimligi ve ise giris tarihi).</param>
    /// <param name="existing">Istihdamin butun kayitlari; bu calismada eklenen senkronizasyon kaydi dahil.</param>
    /// <param name="entries">LOGO gecmisinin satirlari; sira onemsizdir.</param>
    public static IReadOnlyList<EmploymentAssignment> Backfill(
        Employment employment,
        IReadOnlyList<EmploymentAssignment> existing,
        IReadOnlyList<AssignmentHistoryEntry> entries)
    {
        ArgumentNullException.ThrowIfNull(employment);
        ArgumentNullException.ThrowIfNull(existing);
        ArgumentNullException.ThrowIfNull(entries);

        if (entries.Count == 0 || existing.Any(a => a.Source == AssignmentSource.LogoHistory))
        {
            return [];
        }

        var live = existing.Where(a => a.Source == AssignmentSource.Synchronization).ToList();
        if (live.Count == 0)
        {
            return [];
        }

        var boundary = live.Min(a => a.ValidFrom);
        var periods = new List<(DateOnly From, DateOnly To, AssignmentValues Values)>();
        var cursor = employment.HireDate;

        foreach (var entry in entries.OrderBy(e => e.From).ThenBy(e => e.LastDay ?? DateOnly.MaxValue))
        {
            var from = entry.From > cursor ? entry.From : cursor;
            var to = entry.LastDay is { } last && last < boundary ? last.AddDays(1) : boundary;
            if (from >= to)
            {
                continue;
            }

            if (periods.Count > 0 && periods[^1].To == from && periods[^1].Values == entry.Values)
            {
                periods[^1] = (periods[^1].From, to, entry.Values);
            }
            else
            {
                periods.Add((from, to, entry.Values));
            }

            cursor = to;
        }

        return [.. periods.Select(p => EmploymentAssignment.FromHistory(employment.Id, p.From, p.To, p.Values))];
    }
}
