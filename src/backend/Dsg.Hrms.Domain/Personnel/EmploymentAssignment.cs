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
/// Donemler ise giris tarihinden bugune LOGO'nun gorevlendirme gecmisinin yansimasidir
/// (<see cref="AssignmentMirror"/>, #432, <c>KR-148</c>). Her senkronizasyon LOGO'yu yeniden
/// okur; LOGO'da gecmise yonelik yapilan duzeltme HRMS'e gelir. Deger uydurulmaz.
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

    /// <summary>
    /// Unvan kodu (LOGO <c>PERTITLE</c>, 1–4); adi referans veriden gelir (SYG-PERS-038). LOGO'da
    /// kayit yoksa (2020 oncesi) <c>null</c>.
    /// </summary>
    [AuditVisible("Unvan bir tanim kodudur; kisiyi tek basina tanimlamaz, degisikligi izlenebilmelidir")]
    public string? TitleCode { get; private set; }

    /// <summary>Statu (LOGO <c>SPECODE</c>); yalnizca guncel donemde dolu.</summary>
    [AuditVisible("Statu bir tanim kodudur; kisiyi tek basina tanimlamaz, degisikligi izlenebilmelidir")]
    public string? StatusCode { get; private set; }

    /// <summary>SGK meslek kodu; yalnizca guncel donemde dolu.</summary>
    [AuditVisible("SGK meslek kodu resmi bir tanim kodudur; kisiyi tek basina tanimlamaz")]
    public string? OccupationCode { get; private set; }

    /// <summary>SGK meslek adi; yalnizca guncel donemde dolu.</summary>
    [AuditVisible("SGK meslek adi resmi bir tanimdir; kisiyi tek basina tanimlamaz")]
    public string? OccupationName { get; private set; }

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
    string? OccupationName)
{
    /// <summary>Yalnizca firma, sube, birim ve unvan; tarihcenin gosterdigi ve LOGO gecmisinin tuttugu kisim.</summary>
    public AssignmentValues Organization => this with { StatusCode = null, OccupationCode = null, OccupationName = null };
}

/// <summary>
/// LOGO gorevlendirme gecmisinin bir satiri, HRMS kimliklerine cevrilmis (#425, #432).
/// </summary>
/// <param name="From">Baslangic (dahil).</param>
/// <param name="LastDay">Son gun (dahil, LOGO'daki gibi); acik satirda <c>null</c>.</param>
/// <param name="Values">Firma, sube, birim ve unvan; statu ve SGK meslek bos (LOGO gecmisini tutmaz).</param>
public sealed record AssignmentHistoryEntry(DateOnly From, DateOnly? LastDay, AssignmentValues Values);

/// <summary>Kartin bugunku statu ve SGK meslegi; guncel doneme yazilir (#432).</summary>
/// <param name="StatusCode">Statu.</param>
/// <param name="OccupationCode">SGK meslek kodu.</param>
/// <param name="OccupationName">SGK meslek adi.</param>
public sealed record CurrentAttributes(string? StatusCode, string? OccupationCode, string? OccupationName);

/// <summary>Bir istihdamin donemlerinde yapilacak degisiklikler.</summary>
/// <param name="Added">Eklenecek donemler.</param>
/// <param name="Removed">Silinecek donemler (LOGO'da artik bu haliyle yok).</param>
/// <param name="Updated">Yerinde guncellenen donem sayisi (yalnizca statu ve SGK meslek).</param>
public sealed record AssignmentChanges(
    IReadOnlyList<EmploymentAssignment> Added,
    IReadOnlyList<EmploymentAssignment> Removed,
    int Updated)
{
    /// <summary>Degisiklik yok.</summary>
    public static AssignmentChanges None { get; } = new([], [], 0);

    /// <summary>Bir sey degisti mi.</summary>
    public bool Any => Added.Count > 0 || Removed.Count > 0 || Updated > 0;
}

/// <summary>
/// Bir istihdamin donemlerini LOGO gorevlendirme gecmisiyle esitler (#432, <c>KR-148</c>;
/// ADR-0021 §2; SYG-PERS-018, 021).
/// </summary>
/// <remarks>
/// <list type="bullet">
/// <item><b>Tek kaynak:</b> firma, sube, birim ve unvan donemleri ise giris tarihinden bugune
/// yalnizca LOGO gecmisinden gelir. Her senkronizasyonda yeniden hesaplanir; LOGO'da gecmise
/// yonelik duzeltme bir sonraki calismada yansir.</item>
/// <item><b>Yalnizca degisiklik:</b> firma, sube, birim ve unvani ayni olan ardisik satirlar tek
/// donem olur. LOGO her bordro islemi icin satir acabilir; tarihce yalnizca degisikligi
/// gosterir.</item>
/// <item><b>Esitleme:</b> araligi ve firma, sube, birim, unvani ayni kalan donem yerinde kalir.
/// Farkli olan silinir, yenisi eklenir; boylece ayni gunde araligi degisen iki kayit bir an icin
/// bile cakismaz. Her degisiklik denetim izine duser.</item>
/// <item><b>Statu ve SGK meslek:</b> LOGO gecmisini tutmaz. Kartin bugunku degeri yalnizca guncel
/// doneme (bugunu kapsayan, yoksa acik, yoksa son donem) yazilir; diger donemlerde bostur, tahmin
/// edilmez. Kart degeri gelmezse (<c>null</c>) mevcut deger korunur.</item>
/// <item><b>Ise giris:</b> girisinden once baslayan satir giris gununden baslatilir.</item>
/// <item><b>Cikis:</b> ayrilan sicilde donemler cikis gununun ertesinde biter; acik kalan son
/// satir orada kapanir.</item>
/// <item><b>Ust uste binen satir:</b> sonraki satir oncekinin bittigi gunden baslatilir; bos
/// aralik olusursa atlanir. Bosluk (iki satir arasinda kayit olmayan gunler) korunur.</item>
/// <item><b>Gecmis yoksa:</b> LOGO'da sicilin satiri gelmezse mevcut donemlere dokunulmaz; LOGO
/// tarafindaki bir eksiklik tarihceyi silmez.</item>
/// </list>
/// </remarks>
public static class AssignmentMirror
{
    /// <summary>Yapilacak degisiklikleri hesaplar; yerinde guncellemeyi mevcut kayitlara uygular.</summary>
    /// <param name="employment">Istihdam (kimligi, ise giris ve cikis tarihi).</param>
    /// <param name="existing">Istihdamin mevcut donemleri.</param>
    /// <param name="entries">LOGO gecmisinin satirlari; sira onemsizdir.</param>
    /// <param name="current">Kartin bugunku statu ve SGK meslegi; kart gelmediyse <c>null</c>.</param>
    /// <param name="today">Bugun (Europe/Istanbul).</param>
    public static AssignmentChanges Reconcile(
        Employment employment,
        IReadOnlyList<EmploymentAssignment> existing,
        IReadOnlyList<AssignmentHistoryEntry> entries,
        CurrentAttributes? current,
        DateOnly today)
    {
        ArgumentNullException.ThrowIfNull(employment);
        ArgumentNullException.ThrowIfNull(existing);
        ArgumentNullException.ThrowIfNull(entries);

        var desired = Periods(employment, entries);
        if (desired.Count == 0)
        {
            return AssignmentChanges.None;
        }

        var currentIndex = CurrentIndex(employment, desired, today);
        var remaining = existing.ToList();
        var added = new List<EmploymentAssignment>();
        var updated = 0;

        for (var i = 0; i < desired.Count; i++)
        {
            var (from, to, organization) = desired[i];
            var match = remaining.FirstOrDefault(a => a.ValidFrom == from && a.ValidTo == to && a.Values.Organization == organization);
            var values = organization;
            if (i == currentIndex)
            {
                values = current is null
                    ? match?.Values ?? organization
                    : organization with { StatusCode = current.StatusCode, OccupationCode = current.OccupationCode, OccupationName = current.OccupationName };
            }

            if (match is null)
            {
                added.Add(EmploymentAssignment.Open(employment.Id, from, to, values));
                continue;
            }

            remaining.Remove(match);
            if (match.Values != values)
            {
                match.Set(values);
                updated++;
            }
        }

        return new AssignmentChanges(added, remaining, updated);
    }

    /// <summary>LOGO satirlarindan ise giristen cikisa kadar, degisiklige gore birlesmis donemler.</summary>
    private static List<(DateOnly From, DateOnly? To, AssignmentValues Values)> Periods(
        Employment employment,
        IReadOnlyList<AssignmentHistoryEntry> entries)
    {
        DateOnly? limit = employment.IsActive ? null : employment.TerminationDate?.AddDays(1);
        var periods = new List<(DateOnly From, DateOnly? To, AssignmentValues Values)>();
        var cursor = employment.HireDate;

        foreach (var entry in entries.OrderBy(e => e.From).ThenBy(e => e.LastDay ?? DateOnly.MaxValue))
        {
            var values = entry.Values.Organization;
            var from = entry.From > cursor ? entry.From : cursor;
            DateOnly? to = entry.LastDay?.AddDays(1);
            if (limit is { } end && (to is null || to > end))
            {
                to = end;
            }

            if (to is { } stop && from >= stop)
            {
                continue;
            }

            if (periods.Count > 0 && periods[^1].To is null)
            {
                // Acik satirdan sonra baslayan satir: acik satir onun basladigi gun kapanir.
                if (from <= periods[^1].From)
                {
                    continue;
                }

                periods[^1] = (periods[^1].From, from, periods[^1].Values);
            }

            if (periods.Count > 0 && periods[^1].To == from && periods[^1].Values == values)
            {
                periods[^1] = (periods[^1].From, to, values);
            }
            else
            {
                periods.Add((from, to, values));
            }

            if (to is { } next)
            {
                cursor = next;
            }
        }

        return periods;
    }

    /// <summary>Statu ve SGK meslegin yazilacagi donem: bugunu kapsayan, yoksa acik, yoksa son.</summary>
    private static int CurrentIndex(
        Employment employment,
        List<(DateOnly From, DateOnly? To, AssignmentValues Values)> periods,
        DateOnly today)
    {
        if (employment.IsActive)
        {
            var covering = periods.FindIndex(p => p.From <= today && (p.To is null || today < p.To.Value));
            if (covering >= 0)
            {
                return covering;
            }

            var open = periods.FindIndex(p => p.To is null);
            if (open >= 0)
            {
                return open;
            }
        }

        return periods.Count - 1;
    }
}
