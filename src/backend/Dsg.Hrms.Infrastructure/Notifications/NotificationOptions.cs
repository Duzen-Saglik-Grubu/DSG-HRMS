using System.ComponentModel.DataAnnotations;
using System.Globalization;
using System.Security.Cryptography;
using System.Text;

namespace Dsg.Hrms.Infrastructure.Notifications;

/// <summary>
/// Ileti gonderim ayarlari (ADR-0012 §7, #85).
/// </summary>
/// <remarks>
/// <para>
/// Saglayici erisim bilgileri burada DEGIL, parametre deposundadir (<c>PRM-ENT-01…06</c>).
/// Bu sinif yalnizca gonderimin <b>kime</b> yapilabilecegini belirler.
/// </para>
/// <para>
/// Varsayilan <see cref="DeliveryMode.LogOnly"/>: yanlis yapilandirilmis bir ortam
/// gercek personele ileti gondermez. Uretim <c>Send</c> kipini acikca secer.
/// </para>
/// </remarks>
public sealed class NotificationOptions : IValidatableObject
{
    /// <summary>Yapilandirma bolumunun adi.</summary>
    public const string SectionName = "Notifications";

    /// <summary>Gonderim kipi.</summary>
    public DeliveryMode DeliveryMode { get; init; } = DeliveryMode.LogOnly;

    /// <summary>
    /// <see cref="DeliveryMode.AllowList"/> kipinde ileti gonderilebilecek e-posta adresleri
    /// ve <c>5XXXXXXXXX</c> bicimli telefonlar; virgulle ayrilir. Buyuk/kucuk harf duyarsiz.
    /// </summary>
    /// <remarks>
    /// Tek bir metin olarak alinir: ortam degiskeninde (<c>Notifications__AllowedRecipients</c>)
    /// liste vermenin en sade yolu budur.
    /// </remarks>
    public string? AllowedRecipients { get; init; }

    /// <summary>Izin listesinin ogeleri.</summary>
    public IReadOnlyList<string> AllowedRecipientList =>
        (AllowedRecipients ?? string.Empty).Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);

    /// <summary>
    /// Izin listesinin ozeti (#477); liste bossa <c>null</c>. Saglik ucu bunu yayimlar,
    /// <c>verify-uat.sh</c> ortam dosyasindaki listenin ozetiyle karsilastirir.
    /// </summary>
    public string? AllowListDigest => ComputeDigest(AllowedRecipientList);

    /// <summary>
    /// Alici listesinin ozeti: SHA-256'nin ilk 12 onaltilik hanesi; liste bossa <c>null</c>.
    /// </summary>
    /// <remarks>
    /// <para>
    /// Normallestirme <c>verify-uat.sh</c>'deki kabuk komutuyla birebir aynidir: tirnak, CR ve
    /// bosluk ayiklanir, kucuk harfe cevrilir, tekillestirilir, sirali (ordinal, <c>LC_ALL=C sort -u</c>)
    /// ogelerin her biri satir sonuyla yazilir. Ortam dosyasindaki deger tek tirnak icindedir;
    /// Compose tirnagi atar. Ham deger ozetlenseydi iki taraf hic eslesmezdi.
    /// </para>
    /// <para>
    /// Adres ve telefon yazilmaz: 12 hane listenin tamamini bilmeden tahmin edilemez,
    /// ama iki listenin ayni olup olmadigini guvenle soyler.
    /// </para>
    /// </remarks>
    public static string? ComputeDigest(IEnumerable<string> recipients)
    {
        ArgumentNullException.ThrowIfNull(recipients);

        var normalized = recipients
            .Select(r => new string(r.Where(c => c is not ('"' or '\'' or '\r' or ' ')).ToArray())
                .ToLower(CultureInfo.InvariantCulture))
            .Where(r => r.Length > 0)
            .Distinct(StringComparer.Ordinal)
            .Order(StringComparer.Ordinal)
            .ToList();

        if (normalized.Count == 0)
        {
            return null;
        }

        var text = string.Concat(normalized.Select(r => r + "\n"));
        return Convert.ToHexStringLower(SHA256.HashData(Encoding.UTF8.GetBytes(text)))[..12];
    }

    /// <summary>Kuyruk kapasitesi. Dolunca yeni ileti reddedilir.</summary>
    [Range(10, 100_000, ErrorMessage = "Bildirim kuyrugu kapasitesi 10-100000 araliginda olmalidir.")]
    public int QueueCapacity { get; init; } = 1000;

    /// <summary>Alicinin gonderim kipine gore gonderilip gonderilemeyecegi.</summary>
    public bool Permits(string recipient) => DeliveryMode switch
    {
        DeliveryMode.Send => true,
        DeliveryMode.AllowList => AllowedRecipientList.Contains(recipient.Trim(), StringComparer.OrdinalIgnoreCase),
        _ => false,
    };

    /// <inheritdoc />
    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (DeliveryMode == DeliveryMode.AllowList && AllowedRecipientList.Count == 0)
        {
            yield return new ValidationResult(
                "Notifications:DeliveryMode AllowList iken Notifications:AllowedRecipients bos olamaz.",
                [nameof(AllowedRecipients)]);
        }
    }
}

/// <summary>Gonderim kipi.</summary>
public enum DeliveryMode
{
    /// <summary>Hicbir ileti gonderilmez; gonderim kaydi <c>Suppressed</c> olarak yazilir. Icerik YAZILMAZ.</summary>
    LogOnly = 0,

    /// <summary>Yalnizca <see cref="NotificationOptions.AllowedRecipients"/> listesindekilere gonderilir (UAT, gelistirme).</summary>
    AllowList = 1,

    /// <summary>Tum alicilara gonderilir (uretim).</summary>
    Send = 2,
}
