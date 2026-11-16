namespace Dsg.Hrms.Application.Personnel.Sync;

/// <summary>
/// LOGO personel verisinin tek erisim noktasi (ADR-0003 §2, SYG-KMLK-002).
/// </summary>
/// <remarks>
/// <para>
/// Yolsuzluk onleyici katmandir: LOGO'nun tablo adlari, kolon kodlari ve alan
/// anlamlari bu arayuzun arkasinda kalir. Uygulamanin geri kalani yalnizca
/// <see cref="LogoPersonnelRecord"/> gorur.
/// </para>
/// <para>
/// Arayuzde <b>yazma metodu yoktur</b> ve olmayacaktir (<c>KR-003</c>).
/// </para>
/// </remarks>
public interface ILogoPersonnelSource
{
    /// <summary>
    /// LOGO oturumunun gercekten salt okunur oldugunu, HICBIR SEY YAZMADAN denetler.
    /// </summary>
    /// <remarks>
    /// Senkronizasyon her calismadan once bunu cagirir ve oturumda yazma yetkisi
    /// gorurse calismayi reddeder. <c>DENY</c> yetkisi bir gun yanlislikla kaldirilirsa
    /// uygulama bunu fark eder; sessizce yazma yetkili bir oturumla calismaz.
    /// </remarks>
    Task<LogoAccessCheckResult> VerifyReadOnlyAccessAsync(CancellationToken cancellationToken);

    /// <summary>Beklenen tablo, kolon ve veri tiplerinin varligini denetler (SYG-KMLK-012).</summary>
    Task<LogoSchemaCheckResult> VerifySchemaAsync(CancellationToken cancellationToken);

    /// <summary>Tum personel kartlarini okur (aktif ve ayrilmis).</summary>
    /// <exception cref="LogoUnavailableException">LOGO'ya erisilemezse.</exception>
    Task<IReadOnlyList<LogoPersonnelRecord>> GetAllAsync(CancellationToken cancellationToken);

    /// <summary>
    /// T1 adiminin verisini okur: kart basina genel bilgiler ve adres, sube ve birim tanimlari
    /// (SYG-PERS-003). Din ve saglik alanlari okunmaz (SYG-PERS-004).
    /// </summary>
    /// <exception cref="LogoUnavailableException">LOGO'ya erisilemezse.</exception>
    Task<LogoPersonnelDetails> GetDetailsAsync(CancellationToken cancellationToken);

    /// <summary>
    /// Fotografi olan kartlarin goruntu ozetleri (SHA-256); goruntunun kendisi okunmaz
    /// (SYG-PERS-014, ADR-0021 §5). Ozet LOGO sunucusunda hesaplanir.
    /// </summary>
    /// <exception cref="LogoUnavailableException">LOGO'ya erisilemezse.</exception>
    Task<IReadOnlyList<LogoPhotoDigest>> GetPhotoDigestsAsync(CancellationToken cancellationToken);

    /// <summary>
    /// Verilen kartlarin fotograflarini okur. Yalnizca ozeti degisen kartlar icin cagrilir; cagiran
    /// buyuk listeyi parcalara boler.
    /// </summary>
    /// <exception cref="LogoUnavailableException">LOGO'ya erisilemezse.</exception>
    Task<IReadOnlyList<LogoPhoto>> GetPhotosAsync(IReadOnlyCollection<int> logoRefs, CancellationToken cancellationToken);
}

/// <summary>
/// LOGO'daki bir personel karti. Degerler kaynaktaki gibidir; normallestirme ve
/// dogrulama senkronizasyonda yapilir.
/// </summary>
/// <param name="LogoRef">Kart referansi.</param>
/// <param name="RegistryCode">Sicil kodu (bosluklari atilmis).</param>
/// <param name="NationalId">TCKN; yoksa <c>null</c>.</param>
/// <param name="FirstName">Ad.</param>
/// <param name="LastName">Soyad.</param>
/// <param name="BirthDate">Dogum tarihi; yoksa <c>null</c>.</param>
/// <param name="HireDate">Ise giris tarihi.</param>
/// <param name="TerminationDate">Isten cikis tarihi; aktifse <c>null</c>.</param>
/// <param name="FirmNumber">Firma numarasi.</param>
/// <param name="FirmName">Firma adi; firma listesinde yoksa <c>null</c>.</param>
/// <param name="Emails">Karttaki e-posta kayitlari, kaynak sirasiyla.</param>
/// <param name="MobilePhones">Karttaki cep telefonu kayitlari, kaynak sirasiyla.</param>
public sealed record LogoPersonnelRecord(
    int LogoRef,
    string RegistryCode,
    string? NationalId,
    string? FirstName,
    string? LastName,
    DateOnly? BirthDate,
    DateOnly HireDate,
    DateOnly? TerminationDate,
    short FirmNumber,
    string? FirmName,
    IReadOnlyList<string> Emails,
    IReadOnlyList<string> MobilePhones);

/// <summary>
/// T1 adiminin LOGO verisi (SYG-PERS-003): kart basina genel bilgiler ve adres, sube ve birim
/// tanimlari.
/// </summary>
/// <param name="Profiles">Kart basina genel bilgiler.</param>
/// <param name="Branches">Sube tanimlari.</param>
/// <param name="Departments">Birim tanimlari.</param>
/// <param name="Assignments">Kart basina tarih aralikli tutulan nitelikler (SYG-PERS-018).</param>
public sealed record LogoPersonnelDetails(
    IReadOnlyList<LogoProfileRecord> Profiles,
    IReadOnlyList<LogoUnitRecord> Branches,
    IReadOnlyList<LogoUnitRecord> Departments,
    IReadOnlyList<LogoAssignmentRecord> Assignments)
{
    /// <summary>
    /// Kartlarin gorevlendirme gecmisi (#425, <c>KR-147</c>): firma, sube, birim ve unvan
    /// donemleri. Ucret ve diger alanlar okunmaz.
    /// </summary>
    public IReadOnlyList<LogoAssignmentHistoryRecord> History { get; init; } = [];
}

/// <summary>Bir kartin gorevlendirme gecmisinden bir satir; ham LOGO degerleriyle (#425).</summary>
/// <param name="LogoRef">Kartin <c>LREF</c>'i.</param>
/// <param name="From">Baslangic.</param>
/// <param name="LastDay">Son gun (dahil); acik satirda <c>null</c>.</param>
/// <param name="FirmNumber">Firma numarasi; 0 gelen satir (LOGO'nun cikis sonrasi satiri) okunmaz.</param>
/// <param name="BranchNumber">Sube numarasi.</param>
/// <param name="DepartmentNumber">Birim numarasi.</param>
/// <param name="TitleCode">Unvan kodu; 2020 oncesi satirlarda bos.</param>
public sealed record LogoAssignmentHistoryRecord(
    int LogoRef,
    DateOnly From,
    DateOnly? LastDay,
    short FirmNumber,
    short? BranchNumber,
    short? DepartmentNumber,
    string? TitleCode);

/// <summary>Bir kartin bugunku istihdam nitelikleri; ham LOGO degerleriyle.</summary>
/// <param name="LogoRef">Kartin <c>LREF</c>'i.</param>
/// <param name="FirmNumber">Firma numarasi.</param>
/// <param name="BranchNumber">Sube numarasi.</param>
/// <param name="DepartmentNumber">Birim numarasi.</param>
/// <param name="TitleCode">Unvan kodu.</param>
/// <param name="StatusCode">Statu.</param>
/// <param name="OccupationCode">SGK meslek kodu.</param>
/// <param name="OccupationName">SGK meslek adi.</param>
public sealed record LogoAssignmentRecord(
    int LogoRef,
    short FirmNumber,
    short? BranchNumber,
    short? DepartmentNumber,
    string? TitleCode,
    string? StatusCode,
    string? OccupationCode,
    string? OccupationName);

/// <summary>Bir kartin T1 genel bilgileri; ham LOGO kodlariyla.</summary>
/// <param name="LogoRef">Kartin <c>LREF</c>'i.</param>
/// <param name="Sex">Cinsiyet kodu (1 erkek, 2 kadin).</param>
/// <param name="PreviousSurname">Onceki soyadi.</param>
/// <param name="MaritalStatus">Medeni hal kodu (1 evli); aile satiri yoksa <c>null</c>.</param>
/// <param name="EducationName">Egitim tanim adi.</param>
/// <param name="Address">Adres (iletisim turu 1; iki satir birlestirilmis).</param>
public sealed record LogoProfileRecord(
    int LogoRef,
    short? Sex,
    string? PreviousSurname,
    short? MaritalStatus,
    string? EducationName,
    string? Address)
{
    /// <summary>
    /// Kan grubu kodu (<c>LH_001_PERIDINF.BLOODGROUP</c>; 0 belirtilmemis, 1–8, <c>KR-129</c>).
    /// Ozel nitelikli senkronizasyon kapaliyken (<c>Logo:SyncSpecialCategoryData</c>) LOGO'dan
    /// okunmaz ve hep <c>null</c>'dir (SYG-PERS-005).
    /// </summary>
    public short? BloodGroup { get; init; }
}

/// <summary>Bir kartin fotograf ozeti.</summary>
/// <param name="LogoRef">Kartin <c>LREF</c>'i.</param>
/// <param name="Hash">Goruntunun SHA-256 ozeti (64 onaltilik karakter, buyuk harf).</param>
public sealed record LogoPhotoDigest(int LogoRef, string Hash);

/// <summary>Bir kartin fotografi.</summary>
/// <param name="LogoRef">Kartin <c>LREF</c>'i.</param>
/// <param name="Hash">Okunan goruntunun SHA-256 ozeti; ozet sorgusundan sonra degistiyse yeni ozet.</param>
/// <param name="Data">Orijinal goruntu (JPEG veya PNG).</param>
#pragma warning disable CA1819 // Goruntu baytlari kopyalanmadan kucultmeye aktarilir.
public sealed record LogoPhoto(int LogoRef, string Hash, byte[] Data);
#pragma warning restore CA1819

/// <summary>Firmaya bagli bir tanim (sube veya birim).</summary>
/// <param name="FirmNumber">Firma numarasi.</param>
/// <param name="Number">Firma icinde numara.</param>
/// <param name="Name">Ad.</param>
/// <param name="City">Sehir (yalnizca subede).</param>
public sealed record LogoUnitRecord(short FirmNumber, short Number, string Name, string? City);

/// <summary>Salt okunur erisim denetiminin sonucu.</summary>
/// <param name="IsReadOnly">Oturumda hicbir yazma yetkisi yoksa <c>true</c>.</param>
/// <param name="GrantedWritePermissions">Tespit edilen yazma yetkileri (ornek: <c>LH_001_PERSON:UPDATE</c>).</param>
public sealed record LogoAccessCheckResult(bool IsReadOnly, IReadOnlyList<string> GrantedWritePermissions);

/// <summary>Sema denetiminin sonucu.</summary>
/// <param name="IsCompatible">Beklenen tum tablo ve kolonlar uygun tipte mevcutsa <c>true</c>.</param>
/// <param name="Problems">Tespit edilen sapmalar (ornek: <c>LH_001_PERSON.TTFNO: bulunamadi</c>).</param>
public sealed record LogoSchemaCheckResult(bool IsCompatible, IReadOnlyList<string> Problems);

/// <summary>LOGO veritabanina erisilemediginde firlatilir.</summary>
public sealed class LogoUnavailableException : Exception
{
    /// <summary>Yeni ornek olusturur.</summary>
    public LogoUnavailableException()
        : base("LOGO veritabanina erisilemedi.")
    {
    }

    /// <summary>Yeni ornek olusturur.</summary>
    public LogoUnavailableException(string message)
        : base(message)
    {
    }

    /// <summary>Yeni ornek olusturur.</summary>
    public LogoUnavailableException(string message, Exception innerException)
        : base(message, innerException)
    {
    }
}
