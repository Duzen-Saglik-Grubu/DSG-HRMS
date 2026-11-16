using Dsg.Hrms.Domain.Common;
using Dsg.Hrms.Domain.Organization;

namespace Dsg.Hrms.Domain.Personnel;

/// <summary>
/// Istihdam donemi (ADR-0005 §1). Bir LOGO sicil kaydina karsilik gelir.
/// </summary>
/// <remarks>
/// <para>
/// Bir kisinin birden fazla es zamanli aktif istihdami olabilir; model bunu
/// kisitlamaz (SYG-KMLK-001). 22.09.2026 olcumunde 12 kisinin es zamanli birden fazla
/// aktif sicili vardir.
/// </para>
/// <para>
/// Sube, birim ve gorev gibi zamanla degisen nitelikler bu varlikta TUTULMAZ;
/// T1 kapsaminda tarih aralikli tablolarda tutulacaktir (ADR-0005 §3).
/// </para>
/// </remarks>
public sealed class Employment : Entity, IAuditable
{
    private Employment()
    {
    }

    /// <summary>Kisinin kimligi.</summary>
    public long PersonId { get; private set; }

    /// <summary>Kisi.</summary>
    public Person Person { get; private set; } = null!;

    /// <summary>LOGO sicil kodu. Veritabani genelinde tekildir.</summary>
    [AuditVisible("Kurum ici tanimlayici; kaydi LOGO'da bulmak icin gerekir")]
    public string RegistryCode { get; private set; } = string.Empty;

    /// <summary>Firmanin kimligi.</summary>
    public long CompanyId { get; private set; }

    /// <summary>Firma.</summary>
    public Company Company { get; private set; } = null!;

    /// <summary>Ise giris tarihi.</summary>
    [AuditVisible("Istihdam donemi; kidem ve aktiflik kararinin denetimi icin gerekir")]
    public DateOnly HireDate { get; private set; }

    /// <summary>Isten cikis tarihi (son calisma gunu). Aktif istihdamda <c>null</c>.</summary>
    [AuditVisible("Istihdam donemi; hesabin pasife alinma kararinin denetimi icin gerekir")]
    public DateOnly? TerminationDate { get; private set; }

    /// <summary>
    /// Istihdam aktif mi. <see cref="TerminationDate"/> ve senkronizasyon gunune gore
    /// hesaplanir ve saklanir.
    /// </summary>
    /// <remarks>
    /// Saklanmasinin nedeni sorgu kolayligidir: "aktif personel" en sik sorulan
    /// sorudur ve her sorguda tarih karsilastirmasi yazmak hataya aciktir. Deger her
    /// senkronizasyonda yeniden hesaplandigi icin cikis tarihi gelen istihdam, en
    /// gec bir sonraki calismada pasiflesir.
    /// </remarks>
    public bool IsActive { get; private set; }

    /// <summary>
    /// LOGO kart referansi (<c>LH_001_PERSON.LREF</c>). Yalnizca izleme ve mutabakat
    /// icindir; yabanci anahtar DEGILDIR (ADR-0005 §6).
    /// </summary>
    public int LogoRef { get; private set; }

    /// <inheritdoc />
    public DateTimeOffset CreatedAt { get; set; }

    /// <inheritdoc />
    public long? CreatedBy { get; set; }

    /// <inheritdoc />
    public DateTimeOffset? UpdatedAt { get; set; }

    /// <inheritdoc />
    public long? UpdatedBy { get; set; }

    /// <summary>
    /// Cikis tarihine gore istihdamin verilen gunde aktif olup olmadigi.
    /// </summary>
    /// <remarks>
    /// Cikis tarihi SON CALISMA GUNUDUR: o gun personel hala calisir. Cikis tarihi
    /// bugunse istihdam aktiftir; ertesi gun pasiflesir.
    /// </remarks>
    public static bool IsActiveOn(DateOnly? terminationDate, DateOnly today) =>
        terminationDate is null || terminationDate.Value >= today;

    /// <summary>
    /// Kisinin esas istihdami (ADR-0019 §6, <c>KR-130</c>, <c>KR-146</c>): aktif istihdamlara elle
    /// sira verildiyse ilk siradaki; verilmediyse ise giris tarihi en eski aktif istihdam; aktif
    /// yoksa cikis tarihi en yeni olan. Liste karti ve kisinin LOGO'dan gelen genel bilgileri bu
    /// istihdamin kartindan alinir.
    /// </summary>
    /// <remarks>
    /// Ayni giris tarihli iki aktif istihdamda sicil kodu kucuk olan secilir; secim her
    /// cagrida aynidir.
    /// </remarks>
    /// <param name="employments">Kisinin istihdamlari.</param>
    /// <param name="ranks">Elle sira, istihdamin ic kimligine gore (<see cref="EmploymentRank"/>); yoksa bos.</param>
    /// <returns>Istihdam yoksa <c>null</c>.</returns>
    public static Employment? Primary(IEnumerable<Employment> employments, IReadOnlyDictionary<long, int> ranks) =>
        InPrimaryOrder(employments, e => (e.IsActive, e.HireDate, e.TerminationDate, e.RegistryCode), e => ranks.TryGetValue(e.Id, out var rank) ? rank : null)
            .FirstOrDefault();

    /// <summary>
    /// Istihdamlari esas istihdam onde olacak sekilde siralar (SYG-PERS-017, <c>KR-130</c>,
    /// <c>KR-146</c>): once elle sira verilmis aktifler o sirayla, sonra sirasi olmayan aktifler ise
    /// giris tarihi eskiden yeniye, sonra ayrilanlar cikis tarihi yeniden eskiye. Kisi kartindaki
    /// sekmeler bu siradadir; ilk eleman her zaman <see cref="Primary"/> olur.
    /// </summary>
    /// <remarks>
    /// <para>
    /// Kural tek yerde kalsin diye istihdamin kendisi yerine okuma modelleri de (kisi karti,
    /// senkronizasyondaki LOGO kartlari) <paramref name="key"/> ile ayni siralamayi kullanir.
    /// </para>
    /// <para>
    /// Ayrilan istihdamin sirasi yok sayilir: sicil pasiflesince siradan duser. Sirasi olmayan yeni
    /// aktif sicil, sirasi verilmis sicillerin ardindan gelir.
    /// </para>
    /// </remarks>
    /// <param name="employments">Siralanacaklar.</param>
    /// <param name="key">Varsayilan kuralin alanlari.</param>
    /// <param name="rank">Elle sira (1 esas); verilmediyse veya <c>null</c> donerse varsayilan kural.</param>
    public static IEnumerable<T> InPrimaryOrder<T>(
        IEnumerable<T> employments,
        Func<T, (bool IsActive, DateOnly HireDate, DateOnly? TerminationDate, string RegistryCode)> key,
        Func<T, int?>? rank = null)
    {
        ArgumentNullException.ThrowIfNull(employments);
        ArgumentNullException.ThrowIfNull(key);

        return employments
            .Select(e =>
            {
                var k = key(e);
                return (Item: e, Key: k, Rank: k.IsActive ? rank?.Invoke(e) : null);
            })
            .OrderByDescending(x => x.Key.IsActive)
            .ThenBy(x => x.Rank ?? int.MaxValue)
            .ThenBy(x => x.Key.IsActive ? x.Key.HireDate.DayNumber : -(x.Key.TerminationDate ?? x.Key.HireDate).DayNumber)
            .ThenByDescending(x => x.Key.HireDate)
            .ThenBy(x => x.Key.RegistryCode, StringComparer.Ordinal)
            .Select(x => x.Item);
    }

    /// <summary>Yeni istihdam olusturur.</summary>
    public static Employment Create(
        Person person,
        Company company,
        string registryCode,
        EmploymentDetails details,
        DateOnly today)
    {
        ArgumentNullException.ThrowIfNull(person);
        ArgumentNullException.ThrowIfNull(company);
        ArgumentNullException.ThrowIfNull(details);
        ArgumentException.ThrowIfNullOrWhiteSpace(registryCode);

        var employment = new Employment { RegistryCode = registryCode };
        employment.Apply(person, company, details, today);
        return employment;
    }

    /// <summary>
    /// Istihdam bilgilerini gunceller. Degisiklik olduysa <c>true</c> doner.
    /// </summary>
    /// <remarks>
    /// Kisi degisebilir: LOGO'da bir kartin TCKN'si duzeltildiginde istihdam dogru
    /// kisiye tasinir.
    /// </remarks>
    public bool Apply(Person person, Company company, EmploymentDetails details, DateOnly today)
    {
        ArgumentNullException.ThrowIfNull(person);
        ArgumentNullException.ThrowIfNull(company);
        ArgumentNullException.ThrowIfNull(details);

        var isActive = IsActiveOn(details.TerminationDate, today);

        var changed =
            !ReferenceEquals(Person, person) ||
            !ReferenceEquals(Company, company) ||
            HireDate != details.HireDate ||
            TerminationDate != details.TerminationDate ||
            IsActive != isActive ||
            LogoRef != details.LogoRef;

        if (!changed)
        {
            return false;
        }

        Person = person;
        Company = company;
        HireDate = details.HireDate;
        TerminationDate = details.TerminationDate;
        IsActive = isActive;
        LogoRef = details.LogoRef;
        return true;
    }
}

/// <summary>
/// Istihdamin kaynak sistemden gelen, degisebilen bilgileri.
/// </summary>
/// <param name="HireDate">Ise giris tarihi.</param>
/// <param name="TerminationDate">Isten cikis tarihi; aktifse <c>null</c>.</param>
/// <param name="LogoRef">LOGO kart referansi.</param>
public sealed record EmploymentDetails(DateOnly HireDate, DateOnly? TerminationDate, int LogoRef);
