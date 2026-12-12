using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Dsg.Hrms.Api.Health;

/// <summary>
/// Calisan bildirim izin listesinin kipi, alici sayisi ve ozeti (#477). Durum her zaman
/// <c>Healthy</c>'dir; amac karsilastirma icin veri yayimlamaktir.
/// </summary>
/// <remarks>
/// <para>
/// 07.12.2026'da ortam dosyasi guncellendi ama kapsayici <c>docker restart</c> ile yeniden
/// baslatildi; uygulama eski listeyle calisti ve bildirim ucu <c>Healthy</c> dedi (#423, #477).
/// Uygulama beklenen listeyi bilemez: beklenen deger de ayni ortam dosyasindan gelir.
/// Bu yuzden karsilastirmayi <c>verify-uat.sh</c> yapar: dosyadaki listenin ozetini, uygulamanin
/// GERCEKTEN okudugu listenin buradaki ozetiyle.
/// </para>
/// <para>
/// Adres ve telefon hicbir kosulda yazilmaz; yalnizca sayi ve ozet. Degerler kayitta
/// (<see cref="HealthCheckRegistration"/>) gonderim ayarlarindan uretilir; Api katmani
/// Infrastructure'a yalnizca orada dokunur (ADR-0002).
/// </para>
/// </remarks>
public sealed class AllowListHealthCheck : IHealthCheck
{
    /// <summary>Kontrolun adi; saglik yaniti yalnizca bu kontrolun verisini yazar.</summary>
    public const string Name = "allow-list";

    private readonly IReadOnlyDictionary<string, object> _data;

    /// <summary>Yeni ornek olusturur.</summary>
    /// <param name="mode">Gonderim kipi.</param>
    /// <param name="count">Izin listesindeki alici sayisi; liste kullanilmiyorsa 0.</param>
    /// <param name="digest">Listenin ozeti; liste kullanilmiyorsa <c>null</c>.</param>
    public AllowListHealthCheck(string mode, int count, string? digest)
    {
        var data = new Dictionary<string, object> { ["mode"] = mode, ["count"] = count };
        if (digest is not null)
        {
            data["digest"] = digest;
        }

        _data = data;
    }

    /// <inheritdoc />
    public Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken cancellationToken = default) =>
        Task.FromResult(HealthCheckResult.Healthy(data: _data));
}
