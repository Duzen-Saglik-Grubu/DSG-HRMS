using Dsg.Hrms.Application.Personnel.Access;
using Dsg.Hrms.Application.Personnel.History;

namespace Dsg.Hrms.Application.Tests.Personnel.History;

/// <summary>
/// Tarihcede yalnizca firma, sube, birim veya unvan degisikligi ayri donem olarak gorunur (#425,
/// KR-147). Veriler SENTETIKTIR.
/// </summary>
public sealed class AssignmentPeriodsTests
{
    private static readonly DateOnly D1 = new(2015, 1, 1);
    private static readonly DateOnly D2 = new(2020, 1, 1);
    private static readonly DateOnly D3 = new(2026, 11, 1);
    private static readonly DateOnly D4 = new(2026, 11, 10);

    [Fact]
    public void Adjacent_periods_with_the_same_shown_values_become_one()
    {
        // LOGO gecmisinin son donemi HRMS'in ilk donemiyle ayni; statu degisikligi tarihcede gorunmez.
        var periods = AssignmentPeriods.Collapse([
            Period(D3, D4, "Merkez", "1") with { StatusCode = "A" },
            Period(D1, D2, "Sube", "1"),
            Period(D2, D3, "Merkez", "1"),
            Period(D4, null, "Merkez", "1") with { StatusCode = "B" },
        ]);

        periods.Select(p => (p.ValidFrom, p.ValidTo, p.BranchName, p.StatusCode)).ShouldBe([
            (D1, D2, "Sube", null),
            (D2, null, "Merkez", "B"),
        ]);
    }

    [Fact]
    public void A_change_or_a_gap_keeps_periods_apart()
    {
        var periods = AssignmentPeriods.Collapse([
            Period(D1, D2, "Merkez", "1"),
            Period(D2, D3, "Merkez", "2"),
            Period(D4, null, "Merkez", "2"),
        ]);

        periods.Count.ShouldBe(3);
    }

    [Fact]
    public void A_title_missing_in_logo_is_not_merged_with_an_undefined_title()
    {
        // 2020 oncesi LOGO'da unvan yok ("LOGO'da kayit yok"); HRMS doneminde bos unvan baska anlam tasir.
        var periods = AssignmentPeriods.Collapse([
            Period(D1, D3, "Merkez", null) with { TitleNotInLogo = true },
            Period(D3, null, "Merkez", null),
        ]);

        periods.Select(p => p.TitleNotInLogo).ShouldBe([true, false]);
    }

    private static AssignmentRecord Period(DateOnly from, DateOnly? to, string branch, string? title) =>
        new(from, to, "Duzen Laboratuvarlar", branch, "Izmir", "Bilgi Islem", title, title is null ? null : "Uzman", null, null, null);
}
