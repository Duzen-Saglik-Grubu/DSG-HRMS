using Dsg.Hrms.Application.Settings;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Dsg.Hrms.Api.Health;

/// <summary>
/// "IK'ya bildir" e-postasinin IK adresine (<c>PRM-PRS-02</c>) gidip gidemeyecegini, CALISAN
/// uygulamanin gonderim kipine gore soyler (#423). Hicbir ileti gondermez.
/// </summary>
/// <remarks>
/// <para>
/// UAT'de izin listesi ortam dosyasindadir ve kapsayici olusturulurken okunur. Dosya
/// guncellenip kapsayici yeniden olusturulmazsa dosya dogru gorunur ama ileti
/// <c>Suppressed</c> kaydedilir. Bu denetim dosyaya degil, uygulamanin kendi gordugu listeye bakar.
/// </para>
/// <list type="table">
///   <item><term>Healthy</term><description>Adres bos (e-posta bilerek kapali), kip <c>LogOnly</c> (hicbir ileti gitmez) veya adres gonderilebilir.</description></item>
///   <item><term>Degraded</term><description>Kip <c>AllowList</c> ve adres izin listesinde degil: IK'ya e-posta gitmez.</description></item>
/// </list>
/// <para>Adres hicbir yanita veya aciklamaya yazilmaz.</para>
/// <para>
/// Gonderim kipi Infrastructure'dadir; Api'ye kompozisyon kokunden (<see cref="HealthCheckRegistration"/>)
/// iki deger olarak gelir (ADR-0002, mimari testi Kural 4).
/// </para>
/// </remarks>
public sealed class CorrectionNoticeRecipientHealthCheck : IHealthCheck
{
    private readonly ISystemParameters _parameters;
    private readonly bool _sendsMessages;
    private readonly Func<string, bool> _permits;

    /// <summary>Yeni ornek olusturur.</summary>
    /// <param name="parameters">Sistem parametreleri.</param>
    /// <param name="sendsMessages">Gonderim kipi ileti gonderiyor mu (<c>LogOnly</c> degil).</param>
    /// <param name="permits">Alicinin gonderim kipine gore gonderilip gonderilemeyecegi.</param>
    public CorrectionNoticeRecipientHealthCheck(ISystemParameters parameters, bool sendsMessages, Func<string, bool> permits)
    {
        _parameters = parameters;
        _sendsMessages = sendsMessages;
        _permits = permits;
    }

    /// <inheritdoc />
    public async Task<HealthCheckResult> CheckHealthAsync(HealthCheckContext context, CancellationToken cancellationToken = default)
    {
        var address = await _parameters.GetAsync(ParameterCatalog.CorrectionNoticeEmail, cancellationToken).ConfigureAwait(false);

        if (string.IsNullOrWhiteSpace(address))
        {
            return HealthCheckResult.Healthy("PRM-PRS-02 tanimli degil; IK'ya e-posta bilerek gonderilmez.");
        }

        if (!_sendsMessages)
        {
            return HealthCheckResult.Healthy("Gonderim kipi LogOnly; hicbir ileti gonderilmez.");
        }

        return _permits(address)
            ? HealthCheckResult.Healthy()
            : HealthCheckResult.Degraded(
                "PRM-PRS-02 adresi calisan uygulamanin izin listesinde degil; IK'ya e-posta gitmez. " +
                "Ortam dosyasi degistiyse kapsayici yeniden olusturulmalidir (runbook §10.2).");
    }
}
