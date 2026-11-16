using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using Dsg.Hrms.Application.Identity.Authorization;
using Dsg.Hrms.Application.Identity.Passwords;
using Dsg.Hrms.Domain.Audit;
using Dsg.Hrms.Domain.Identity;
using Dsg.Hrms.Domain.Organization;
using Dsg.Hrms.Domain.Personnel;
using Dsg.Hrms.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using static Dsg.Hrms.Api.IntegrationTests.Identity.RegistrationApiFixture;

namespace Dsg.Hrms.Api.IntegrationTests.Personnel;

/// <summary>
/// Cok sicilli kiside elle sicil sirasi uctan uca (degisiklik talebi #424, <c>KR-146</c>;
/// SYG-PERS-017, 022, 080). Veriler SENTETIKTIR.
/// </summary>
/// <remarks>
/// Kisi 1 IK kullanicisidir. Kisi 3'un uc aktif sicili vardir: 00003 (ise giris 01.01.2020, varsayilan
/// esas sicil), 00033 (01.01.2023) ve 00034 (01.01.2024); bir de ayrilan 00035.
/// </remarks>
[Collection(ApiHostGroup.Name)]
public sealed class EmploymentOrderApiTests : IClassFixture<Identity.RegistrationApiFixture>, IAsyncLifetime
{
    private const string Password = "Kediler uyur 7";
    private const string UserEmail = "ahmet.yilmaz@duzen.com.tr";

    private readonly Identity.RegistrationApiFixture _fixture;

    public EmploymentOrderApiTests(Identity.RegistrationApiFixture fixture)
    {
        _fixture = fixture;
    }

    public async Task InitializeAsync()
    {
        await _fixture.ResetAsync();
        await _fixture.WithDbAsync(context => context.Database.ExecuteSqlRawAsync("DELETE FROM personnel.employment_rank"));
        await _fixture.WithDbAsync(async context =>
        {
            if (await context.Set<Employment>().AnyAsync(e => e.RegistryCode == "00033"))
            {
                return 0;
            }

            var person = await context.Set<Person>().SingleAsync(p => p.NationalId == NationalId(3));
            var company = await context.Set<Company>().FirstAsync();
            context.Add(Employment.Create(person, company, "00033", new EmploymentDetails(new DateOnly(2023, 1, 1), null, 33), Today));
            context.Add(Employment.Create(person, company, "00034", new EmploymentDetails(new DateOnly(2024, 1, 1), null, 34), Today));
            context.Add(Employment.Create(person, company, "00035", new EmploymentDetails(new DateOnly(2010, 1, 1), new DateOnly(2012, 1, 1), 35), Today));
            return await context.SaveChangesAsync();
        });
        await CreateAccountAsync(1);
    }

    public Task DisposeAsync() => Task.CompletedTask;

    [Fact]
    public async Task Without_a_manual_order_the_oldest_active_employment_leads()
    {
        // KR-130 degismez.
        var (client, token) = await HrAsync();
        using (client)
        {
            var card = await CardAsync(client, token);

            Codes(card).ShouldBe(["00003", "00033", "00034", "00035"]);
            card.GetProperty("isOrderManual").GetBoolean().ShouldBeFalse();
            (await ListedRegistryCodeAsync(client, token)).ShouldBe("00003");
        }
    }

    [Fact]
    public async Task Manual_order_changes_the_card_the_list_and_is_audited()
    {
        // SYG-PERS-080: ilk siradaki sicil esas sicildir; liste karti ve kartin ilk sekmesi ondan gelir.
        var (client, token) = await HrAsync();
        using (client)
        {
            var inserts = await AuditCountAsync(AuditOperation.Insert);
            (await ArrangeAsync(client, token, "00034", "00003", "00033")).Status.ShouldBe(HttpStatusCode.NoContent);

            var card = await CardAsync(client, token);
            Codes(card).ShouldBe(["00034", "00003", "00033", "00035"]);
            card.GetProperty("isOrderManual").GetBoolean().ShouldBeTrue();
            (await ListedRegistryCodeAsync(client, token)).ShouldBe("00034");

            // Degisiklik denetim izine yazilir (ADR-0009).
            (await AuditCountAsync(AuditOperation.Insert)).ShouldBe(inserts + 3);

            // Yeniden siralama satirlari yerinde gunceller.
            (await ArrangeAsync(client, token, "00033", "00034", "00003")).Status.ShouldBe(HttpStatusCode.NoContent);
            Codes(await CardAsync(client, token)).ShouldBe(["00033", "00034", "00003", "00035"]);
            (await _fixture.WithDbAsync(context => context.Set<EmploymentRank>().CountAsync())).ShouldBe(3);
        }
    }

    [Fact]
    public async Task Reset_returns_to_the_default_rule()
    {
        var (client, token) = await HrAsync();
        using (client)
        {
            await ArrangeAsync(client, token, "00034", "00003", "00033");
            var deletes = await AuditCountAsync(AuditOperation.Delete);

            (await SendAsync(client, HttpMethod.Delete, Order(await PersonIdAsync(3)), token)).Status.ShouldBe(HttpStatusCode.NoContent);

            var card = await CardAsync(client, token);
            Codes(card).ShouldBe(["00003", "00033", "00034", "00035"]);
            card.GetProperty("isOrderManual").GetBoolean().ShouldBeFalse();
            (await AuditCountAsync(AuditOperation.Delete)).ShouldBe(deletes + 3);
        }
    }

    [Theory]
    [InlineData("00034,00003")]
    [InlineData("00034,00003,00033,00035")]
    [InlineData("00034,00003,00003")]
    [InlineData("00034,00003,00001")]
    public async Task Order_must_list_every_active_employment_of_the_person_once(string order)
    {
        // Eksik, ayrilan, yinelenen veya baska kisinin sicili 422 doner; hicbir satir yazilmaz.
        var (client, token) = await HrAsync();
        using (client)
        {
            (await ArrangeAsync(client, token, order.Split(','))).Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
            (await _fixture.WithDbAsync(context => context.Set<EmploymentRank>().CountAsync())).ShouldBe(0);
        }
    }

    [Fact]
    public async Task Person_with_a_single_active_employment_cannot_be_ordered()
    {
        var (client, token) = await HrAsync();
        using (client)
        {
            var path = Order(await PersonIdAsync(2));
            (await SendAsync(client, HttpMethod.Put, path, token, new { registryCodes = new[] { "00002" } })).Status.ShouldBe(HttpStatusCode.UnprocessableEntity);
        }
    }

    [Fact]
    public async Task Only_the_update_permission_can_order_and_scope_still_applies()
    {
        // Yetki sizintisi: izni olmayan 403; izni olsa da kapsam disindaki kisi kart ile ayni 404 (SYG-PERS-051).
        using var client = _fixture.CreateClient();
        var token = await SignInAsync(client);
        (await ArrangeAsync(client, token, "00034", "00003", "00033")).Status.ShouldBe(HttpStatusCode.Forbidden);
        (await SendAsync(client, HttpMethod.Delete, Order(await PersonIdAsync(3)), token)).Status.ShouldBe(HttpStatusCode.Forbidden);

        await GrantRoleAsync(await CreateRoleAsync(Permissions.PersonUpdate));
        token = await SignInAsync(client);
        (await ArrangeAsync(client, token, "00034", "00003", "00033")).Status.ShouldBe(HttpStatusCode.NotFound);
        (await SendAsync(client, HttpMethod.Delete, Order(await PersonIdAsync(3)), token)).Status.ShouldBe(HttpStatusCode.NotFound);
        (await _fixture.WithDbAsync(context => context.Set<EmploymentRank>().CountAsync())).ShouldBe(0);
    }

    private Task<int> AuditCountAsync(AuditOperation operation) =>
        _fixture.WithDbAsync(context => context.ChangeLog.CountAsync(e => e.EntityName == nameof(EmploymentRank) && e.Operation == operation));

    private static string[] Codes(JsonElement card) =>
        [.. card.GetProperty("employments").EnumerateArray().Select(e => e.GetProperty("registryCode").GetString()!)];

    private async Task<JsonElement> CardAsync(HttpClient client, string token) =>
        (await SendAsync(client, HttpMethod.Get, $"/api/v1/personnel/persons/{await PersonIdAsync(3)}", token)).Body;

    private async Task<string?> ListedRegistryCodeAsync(HttpClient client, string token)
    {
        var personId = await PersonIdAsync(3);
        var list = (await SendAsync(client, HttpMethod.Get, "/api/v1/personnel/persons?pageSize=100", token)).Body;
        return list.GetProperty("items").EnumerateArray()
            .Single(i => i.GetProperty("personId").GetGuid() == personId)
            .GetProperty("registryCode").GetString();
    }

    private async Task<(HttpStatusCode Status, JsonElement Body)> ArrangeAsync(HttpClient client, string token, params string[] registryCodes) =>
        await SendAsync(client, HttpMethod.Put, Order(await PersonIdAsync(3)), token, new { registryCodes });

    private static string Order(Guid personId) => $"/api/v1/personnel/persons/{personId}/employment-order";

    private async Task<(HttpClient Client, string Token)> HrAsync()
    {
        await GrantRoleAsync(Role.HrIdentityOperationsCode);
        var client = _fixture.CreateClient();
        return (client, await SignInAsync(client));
    }

    private Task<Guid> PersonIdAsync(int index) =>
        _fixture.WithDbAsync(context => context.Set<Person>().Where(p => p.NationalId == NationalId(index)).Select(p => p.PublicId).SingleAsync());

    private Task<string> CreateRoleAsync(params string[] permissions) =>
        _fixture.WithDbAsync(async context =>
        {
            var code = $"test-{Guid.NewGuid():N}";
            await context.Database.ExecuteSqlAsync(
                $"INSERT INTO identity.role (public_id, code, name, is_system, created_at) VALUES ({Guid.CreateVersion7()}, {code}, {"Test rolu"}, false, now())");
            foreach (var permission in permissions)
            {
                await context.Database.ExecuteSqlAsync(
                    $"INSERT INTO identity.role_permission (role_id, permission) SELECT id, {permission} FROM identity.role WHERE code = {code}");
            }

            return code;
        });

    private Task<int> GrantRoleAsync(string roleCode) =>
        _fixture.WithDbAsync(async context =>
        {
            var person = await context.Set<Person>().SingleAsync(p => p.NationalId == NationalId(1));
            var account = await context.Set<UserAccount>().SingleAsync(a => a.PersonId == person.Id);
            var role = await context.Set<Role>().SingleAsync(r => r.Code == roleCode);
            if (!await context.Set<UserRole>().AnyAsync(r => r.UserAccountId == account.Id && r.RoleId == role.Id))
            {
                context.Add(UserRole.Assign(account.Id, role.Id));
            }

            return await context.SaveChangesAsync();
        });

    private async Task CreateAccountAsync(int index) =>
        await _fixture.WithServicesAsync(async services =>
        {
            var context = services.GetRequiredService<HrmsDbContext>();
            var hasher = services.GetRequiredService<IPasswordHasher>();
            var person = await context.Set<Person>().SingleAsync(p => p.NationalId == NationalId(index));
            context.Add(UserAccount.Register(person.Id, hasher.Hash(PasswordPolicy.Normalize(Password)), _fixture.Clock.UtcNow));
            return await context.SaveChangesAsync();
        });

    private static async Task<string> SignInAsync(HttpClient client)
    {
        using var response = await client.PostAsJsonAsync(new Uri("/api/v1/identity/sessions", UriKind.Relative), new { email = UserEmail, password = Password });
        response.StatusCode.ShouldBe(HttpStatusCode.OK);
        var body = JsonDocument.Parse(await response.Content.ReadAsStringAsync()).RootElement;
        return body.GetProperty("session").GetProperty("accessToken").GetString()!;
    }

    private static async Task<(HttpStatusCode Status, JsonElement Body)> SendAsync(HttpClient client, HttpMethod method, string path, string token, object? body = null)
    {
        using var request = new HttpRequestMessage(method, new Uri(path, UriKind.Relative));
        request.Headers.Authorization = new AuthenticationHeaderValue("Bearer", token);
        if (body is not null)
        {
            request.Content = JsonContent.Create(body);
        }

        using var response = await client.SendAsync(request);
        var text = await response.Content.ReadAsStringAsync();
        return (response.StatusCode, string.IsNullOrEmpty(text) ? default : JsonDocument.Parse(text).RootElement.Clone());
    }
}
