using Dsg.Hrms.Domain.Common;
using Dsg.Hrms.Domain.Organization;
using Dsg.Hrms.Domain.Personnel;

namespace Dsg.Hrms.Domain.Tests.Personnel;

/// <summary>
/// Cok sicilli kiside elle sicil sirasi (degisiklik talebi #424, <c>KR-146</c>; SYG-PERS-017, 080).
/// Veriler SENTETIKTIR.
/// </summary>
public sealed class EmploymentRankingTests
{
    private static readonly DateOnly Today = new(2026, 11, 16);
    private static readonly Company Company = Company.FromLogo(1, "Duzen Laboratuvarlar");
    private static readonly Person Owner = Person.Create(TestNationalIds.Sequential(1), new PersonDetails("Ayse", "Yilmaz", new DateOnly(1990, 1, 1), null, false, null));

    private readonly Employment _oldest = Employ(1, "00001", new DateOnly(2015, 1, 1));
    private readonly Employment _middle = Employ(2, "00002", new DateOnly(2019, 1, 1));
    private readonly Employment _newest = Employ(3, "00003", new DateOnly(2023, 1, 1));
    private readonly Employment _ended = Employ(4, "00004", new DateOnly(2010, 1, 1), terminated: new DateOnly(2014, 12, 31));

    [Fact]
    public void Without_a_manual_order_the_oldest_active_employment_is_primary()
    {
        // KR-130 degismez: sira verilmemis kiside ise giris tarihi en eski aktif sicil esastir.
        Employment.Primary([_newest, _oldest, _middle, _ended], new Dictionary<long, int>()).ShouldBe(_oldest);
    }

    [Fact]
    public void Manual_order_decides_the_primary_and_the_tab_order()
    {
        var ranks = new Dictionary<long, int> { [3] = 1, [1] = 2, [2] = 3 };

        Employment.Primary([_oldest, _middle, _newest, _ended], ranks).ShouldBe(_newest);
        Order(ranks).ShouldBe(["00003", "00001", "00002", "00004"]);
    }

    [Fact]
    public void Active_employment_without_a_rank_follows_the_ranked_ones()
    {
        // Sonradan gelen aktif sicil sirasi verilmis sicillerin ardindan gelir.
        var ranks = new Dictionary<long, int> { [3] = 1, [2] = 2 };

        Order(ranks).ShouldBe(["00003", "00002", "00001", "00004"]);
    }

    [Fact]
    public void Rank_of_a_terminated_employment_is_ignored()
    {
        // Sicil pasiflesince siradan duser; ayrilan sicil hicbir zaman esas sicil olamaz.
        var ranks = new Dictionary<long, int> { [4] = 1, [2] = 2 };

        Employment.Primary([_oldest, _middle, _ended], ranks).ShouldBe(_middle);
        Order(ranks).ShouldBe(["00002", "00001", "00003", "00004"]);
    }

    [Fact]
    public void Arrange_numbers_the_active_employments_in_the_given_order()
    {
        var (added, removed) = EmploymentRanking.Arrange([_oldest, _middle, _newest, _ended], [], ["00002", "00003", "00001"]);

        removed.ShouldBeEmpty();
        added.Select(r => (r.EmploymentId, r.Position)).ShouldBe([(2L, 1), (3L, 2), (1L, 3)]);
    }

    [Fact]
    public void Arrange_moves_existing_rows_and_drops_rows_of_terminated_employments()
    {
        var (first, _) = EmploymentRanking.Arrange([_oldest, _middle, _newest], [], ["00003", "00002", "00001"]);
        var stale = first.Single(r => r.EmploymentId == 1);

        // 00001 sonradan ayrildi; yeni sira yalnizca aktifleri icerir.
        var ended = Employ(1, "00001", new DateOnly(2015, 1, 1), terminated: Today.AddDays(-1));
        var (added, removed) = EmploymentRanking.Arrange([ended, _middle, _newest], first, ["00002", "00003"]);

        added.ShouldBeEmpty();
        removed.ShouldBe([stale]);
        first.Single(r => r.EmploymentId == 2).Position.ShouldBe(1);
        first.Single(r => r.EmploymentId == 3).Position.ShouldBe(2);
    }

    [Theory]
    [InlineData("00001,00002")]
    [InlineData("00001,00002,00002")]
    [InlineData("00001,00002,00004")]
    [InlineData("00001,00002,00003,00009")]
    public void Order_must_contain_every_active_employment_exactly_once(string order)
    {
        // Eksik, yinelenen, ayrilan veya baska kisiye ait sicil sirayi gecersiz kilar.
        Should.Throw<EmploymentRankRuleException>(() => EmploymentRanking.Arrange([_oldest, _middle, _newest, _ended], [], order.Split(',')));
    }

    [Fact]
    public void Person_with_a_single_active_employment_cannot_be_ordered()
    {
        Should.Throw<EmploymentRankRuleException>(() => EmploymentRanking.Arrange([_oldest, _ended], [], ["00001"]));
    }

    private string[] Order(Dictionary<long, int> ranks) =>
        [.. Employment.InPrimaryOrder(
                [_oldest, _middle, _newest, _ended],
                e => (e.IsActive, e.HireDate, e.TerminationDate, e.RegistryCode),
                e => ranks.TryGetValue(e.Id, out var rank) ? rank : null)
            .Select(e => e.RegistryCode)];

    private static Employment Employ(long id, string code, DateOnly hire, DateOnly? terminated = null)
    {
        var employment = Employment.Create(Owner, Company, code, new EmploymentDetails(hire, terminated, (int)id), Today);
        typeof(Entity).GetProperty(nameof(Entity.Id))!.SetValue(employment, id);
        return employment;
    }
}
