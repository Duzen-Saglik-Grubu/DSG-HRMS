using Dsg.Hrms.Domain.Common;
using Dsg.Hrms.Domain.Organization;
using Dsg.Hrms.Domain.Personnel;

namespace Dsg.Hrms.Domain.Tests.Personnel;

/// <summary>
/// HRMS oncesi donemlerin LOGO gorevlendirme gecmisinden doldurulmasi (#425, KR-147; SYG-PERS-018).
/// Veriler SENTETIKTIR.
/// </summary>
public sealed class AssignmentHistoryTests
{
    private static readonly DateOnly Hire = new(2015, 3, 1);
    private static readonly DateOnly GoLive = new(2026, 11, 1);
    private static readonly AssignmentValues Live = new(1, 10, 20, "1", "A", "2511.01", "Programci");
    private static readonly AssignmentValues Merkez = new(1, 10, 20, "1", null, null, null);
    private static readonly AssignmentValues Sube2 = Merkez with { BranchId = 11 };
    private static readonly AssignmentValues NoTitle = Sube2 with { TitleCode = null };

    [Fact]
    public void Periods_before_the_first_record_come_from_logo_from_the_hire_date()
    {
        var live = LiveFrom(GoLive);

        var added = AssignmentHistory.Backfill(Active(), [live], [
            Entry(Hire, new DateOnly(2019, 12, 31), NoTitle),
            Entry(new DateOnly(2020, 1, 1), new DateOnly(2023, 5, 31), Sube2),
            Entry(new DateOnly(2023, 6, 1), null, Merkez),
        ]);

        added.Select(a => (a.ValidFrom, a.ValidTo, a.BranchId, a.TitleCode)).ShouldBe([
            (Hire, new DateOnly(2020, 1, 1), 11L, null),
            (new DateOnly(2020, 1, 1), new DateOnly(2023, 6, 1), 11L, "1"),
            (new DateOnly(2023, 6, 1), GoLive, 10L, "1"),
        ]);
        added.ShouldAllBe(a => a.Source == AssignmentSource.LogoHistory && a.EmploymentId == 7);
    }

    [Fact]
    public void Rows_without_a_change_become_one_period()
    {
        // LOGO her bordro islemi icin satir acabilir; tarihce yalnizca degisikligi gosterir.
        var added = AssignmentHistory.Backfill(Active(), [LiveFrom(GoLive)], [
            Entry(Hire, new DateOnly(2016, 12, 31), Sube2),
            Entry(new DateOnly(2017, 1, 1), new DateOnly(2018, 12, 31), Sube2),
            Entry(new DateOnly(2019, 1, 1), new DateOnly(2021, 12, 31), Sube2),
            Entry(new DateOnly(2022, 1, 1), null, Merkez),
        ]);

        added.Select(a => (a.ValidFrom, a.ValidTo)).ShouldBe([
            (Hire, new DateOnly(2022, 1, 1)),
            (new DateOnly(2022, 1, 1), GoLive),
        ]);
    }

    [Fact]
    public void Status_and_occupation_are_not_guessed()
    {
        // LOGO statu ve SGK meslek gecmisini tutmaz; aktarilan donemde bostur.
        var added = AssignmentHistory.Backfill(Active(), [LiveFrom(GoLive)], [Entry(Hire, null, Merkez)]);

        added.ShouldHaveSingleItem().Values.ShouldBe(Merkez);
        added[0].StatusCode.ShouldBeNull();
        added[0].OccupationCode.ShouldBeNull();
    }

    [Fact]
    public void A_row_starting_before_the_hire_date_starts_on_the_hire_date()
    {
        var added = AssignmentHistory.Backfill(Active(), [LiveFrom(GoLive)], [Entry(Hire.AddDays(-10), null, Merkez)]);

        added.ShouldHaveSingleItem().ValidFrom.ShouldBe(Hire);
    }

    [Fact]
    public void Nothing_is_written_on_or_after_the_first_record()
    {
        // HRMS'in ilk kaydindan sonrasi senkronizasyonundur; aktarilan donem onunla cakismaz.
        var added = AssignmentHistory.Backfill(Active(), [LiveFrom(GoLive)], [
            Entry(Hire, new DateOnly(2026, 11, 10), Merkez),
            Entry(new DateOnly(2026, 11, 11), null, Sube2),
        ]);

        added.ShouldHaveSingleItem().ValidTo.ShouldBe(GoLive);
    }

    [Fact]
    public void An_overlapping_row_starts_where_the_previous_one_ends_and_a_gap_stays()
    {
        var added = AssignmentHistory.Backfill(Active(), [LiveFrom(GoLive)], [
            Entry(Hire, new DateOnly(2018, 12, 31), Merkez),
            Entry(new DateOnly(2018, 6, 1), new DateOnly(2019, 12, 31), Sube2),
            Entry(new DateOnly(2021, 1, 1), null, Merkez),
        ]);

        added.Select(a => (a.ValidFrom, a.ValidTo)).ShouldBe([
            (Hire, new DateOnly(2019, 1, 1)),
            (new DateOnly(2019, 1, 1), new DateOnly(2020, 1, 1)),
            (new DateOnly(2021, 1, 1), GoLive),
        ]);
    }

    [Fact]
    public void A_terminated_employment_is_filled_up_to_its_last_day_record()
    {
        // Ayrilan sicilin senkronizasyon kaydi cikis gunudur; oncesi LOGO'dan (aktif ve pasif tum siciller).
        var termination = new DateOnly(2024, 8, 15);
        var employment = Terminated(termination);
        var (lastDay, _) = AssignmentTimeline.Apply(employment, [], Live, GoLive);

        var added = AssignmentHistory.Backfill(employment, [lastDay!], [
            Entry(Hire, new DateOnly(2020, 12, 31), Sube2),
            Entry(new DateOnly(2021, 1, 1), termination, Merkez),
        ]);

        lastDay!.ValidFrom.ShouldBe(termination);
        added.Select(a => (a.ValidFrom, a.ValidTo)).ShouldBe([
            (Hire, new DateOnly(2021, 1, 1)),
            (new DateOnly(2021, 1, 1), termination),
        ]);
    }

    [Fact]
    public void History_is_imported_only_once()
    {
        var live = LiveFrom(GoLive);
        var imported = AssignmentHistory.Backfill(Active(), [live], [Entry(Hire, null, Merkez)]);

        AssignmentHistory.Backfill(Active(), [live, .. imported], [Entry(Hire, null, Sube2)]).ShouldBeEmpty();
    }

    [Fact]
    public void Nothing_is_imported_without_a_synchronized_record_or_when_it_starts_on_the_hire_date()
    {
        AssignmentHistory.Backfill(Active(), [], [Entry(Hire, null, Merkez)]).ShouldBeEmpty();
        AssignmentHistory.Backfill(Active(), [LiveFrom(Hire)], [Entry(Hire, null, Merkez)]).ShouldBeEmpty();
        AssignmentHistory.Backfill(Active(), [LiveFrom(GoLive)], []).ShouldBeEmpty();
    }

    private static AssignmentHistoryEntry Entry(DateOnly from, DateOnly? lastDay, AssignmentValues values) => new(from, lastDay, values);

    private static EmploymentAssignment LiveFrom(DateOnly from)
    {
        var (added, _) = AssignmentTimeline.Apply(Active(), [], Live, from);
        return added!;
    }

    private static Employment Active() => Employ(null);

    private static Employment Terminated(DateOnly termination) => Employ(termination);

    private static Employment Employ(DateOnly? termination)
    {
        var company = Company.FromLogo(1, "Duzen Laboratuvarlar");
        var person = Person.Create(TestNationalIds.Sequential(1), new PersonDetails("Ayse", "Yilmaz", new DateOnly(1990, 1, 1), null, false, null));
        var employment = Employment.Create(person, company, "00001", new EmploymentDetails(Hire, termination, 1), GoLive);
        typeof(Entity).GetProperty(nameof(Entity.Id))!.SetValue(employment, 7L);
        return employment;
    }
}
