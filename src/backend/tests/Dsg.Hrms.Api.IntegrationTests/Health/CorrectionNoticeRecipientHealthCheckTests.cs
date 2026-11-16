using Dsg.Hrms.Api.Health;
using Dsg.Hrms.Api.IntegrationTests.Settings;
using Dsg.Hrms.Application.Settings;
using Dsg.Hrms.Infrastructure.Notifications;
using Microsoft.Extensions.Diagnostics.HealthChecks;

namespace Dsg.Hrms.Api.IntegrationTests.Health;

/// <summary>
/// IK adresinin calisan uygulamanin gonderim kipine gore denetimi (#423).
/// </summary>
public sealed class CorrectionNoticeRecipientHealthCheckTests
{
    private const string Hr = "ik@duzen.com.tr";

    private static Task<HealthCheckResult> CheckAsync(string? address, NotificationOptions options) =>
        new CorrectionNoticeRecipientHealthCheck(
                new FakeSystemParameters().With(ParameterCatalog.CorrectionNoticeEmail, address),
                options.DeliveryMode != DeliveryMode.LogOnly,
                options.Permits)
            .CheckHealthAsync(new HealthCheckContext());

    private static NotificationOptions AllowList(string recipients) =>
        new() { DeliveryMode = DeliveryMode.AllowList, AllowedRecipients = recipients };

    [Fact]
    public async Task Address_outside_the_running_allow_list_is_degraded()
    {
        // 15.11.2026 UAT: adres ortam dosyasinda vardi, calisan kapsayicinin listesinde yoktu.
        var result = await CheckAsync(Hr, AllowList("bilgi.islem@duzen.com.tr"));

        result.Status.ShouldBe(HealthStatus.Degraded);
        result.Description.ShouldNotBeNull();
        result.Description.ShouldNotContain(Hr);
    }

    [Theory]
    [InlineData("bilgi.islem@duzen.com.tr, IK@duzen.com.tr")]
    [InlineData("ik@duzen.com.tr")]
    public async Task Address_in_the_allow_list_is_healthy(string recipients) =>
        (await CheckAsync(Hr, AllowList(recipients))).Status.ShouldBe(HealthStatus.Healthy);

    [Fact]
    public async Task Send_mode_is_healthy() =>
        (await CheckAsync(Hr, new NotificationOptions { DeliveryMode = DeliveryMode.Send })).Status.ShouldBe(HealthStatus.Healthy);

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    public async Task Empty_parameter_is_healthy_because_it_is_a_deliberate_choice(string? address) =>
        (await CheckAsync(address, AllowList("bilgi.islem@duzen.com.tr"))).Status.ShouldBe(HealthStatus.Healthy);

    [Fact]
    public async Task Log_only_mode_is_healthy_because_nothing_is_sent() =>
        (await CheckAsync(Hr, new NotificationOptions())).Status.ShouldBe(HealthStatus.Healthy);
}
