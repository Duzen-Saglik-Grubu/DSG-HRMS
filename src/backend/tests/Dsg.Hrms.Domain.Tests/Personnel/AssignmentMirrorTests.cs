using Dsg.Hrms.Domain.Common;
using Dsg.Hrms.Domain.Organization;
using Dsg.Hrms.Domain.Personnel;

namespace Dsg.Hrms.Domain.Tests.Personnel;

/// <summary>
/// Donemlerin LOGO gorevlendirme gecmisiyle esitlenmesi (#432, KR-148; SYG-PERS-018, 021).
/// Veriler SENTETIKTIR.
/// </summary>
public sealed class AssignmentMirrorTests
{
    private static readonly DateOnly Hire = new(2015, 3, 1);
    private static readonly DateOnly Today = new(2026, 11, 17);
    private static readonly AssignmentValues Merkez = new(1, 10, 20, "1", null, null, null);
    private static readonly AssignmentValues Sube2 = Merkez with { BranchId = 11 };
    private static readonly AssignmentValues NoTitle = Sube2 with { TitleCode = null };
    private static readonly CurrentAttributes Card = new("A", "2511.01", "Programci");

    [Fact]
    public void Periods_run_from_the_hire_date_to_today_and_only_the_current_one_has_status()
    {
        var changes = Reconcile(Active(), [], [
            Entry(Hire, new DateOnly(2019, 12, 31), NoTitle),
            Entry(new DateOnly(2020, 1, 1), new DateOnly(2023, 5, 31), Sube2),
            Entry(new DateOnly(2023, 6, 1), null, Merkez),
        ]);

        changes.Removed.ShouldBeEmpty();
        changes.Added.Select(a => (a.ValidFrom, a.ValidTo, a.BranchId, a.TitleCode, a.StatusCode)).ShouldBe([
            (Hire, new DateOnly(2020, 1, 1), 11L, null, null),
            (new DateOnly(2020, 1, 1), new DateOnly(2023, 6, 1), 11L, "1", null),
            (new DateOnly(2023, 6, 1), null, 10L, "1", "A"),
        ]);
        changes.Added[^1].OccupationName.ShouldBe("Programci");
        changes.Added.ShouldAllBe(a => a.EmploymentId == 7);
    }

    [Fact]
    public void Rows_without_a_change_become_one_period()
    {
        // LOGO her bordro islemi icin satir acabilir; tarihce yalnizca degisikligi gosterir.
        var changes = Reconcile(Active(), [], [
            Entry(Hire, new DateOnly(2016, 12, 31), Sube2),
            Entry(new DateOnly(2017, 1, 1), new DateOnly(2018, 12, 31), Sube2),
            Entry(new DateOnly(2019, 1, 1), new DateOnly(2021, 12, 31), Sube2),
            Entry(new DateOnly(2022, 1, 1), null, Merkez),
        ]);

        changes.Added.Select(a => (a.ValidFrom, a.ValidTo)).ShouldBe([
            (Hire, new DateOnly(2022, 1, 1)),
            (new DateOnly(2022, 1, 1), (DateOnly?)null),
        ]);
    }

    [Fact]
    public void Second_run_with_the_same_logo_rows_changes_nothing()
    {
        var entries = new[] { Entry(Hire, new DateOnly(2021, 12, 31), Sube2), Entry(new DateOnly(2022, 1, 1), null, Merkez) };
        var first = Reconcile(Active(), [], entries).Added;

        var second = Reconcile(Active(), first, entries);

        second.Any.ShouldBeFalse();
    }

    [Fact]
    public void A_retroactive_correction_in_logo_replaces_only_the_changed_periods()
    {
        // IK gecmisteki subeyi LOGO'da duzeltti; duzeltme bir sonraki senkronizasyonda gelir.
        var first = Reconcile(Active(), [], [
            Entry(Hire, new DateOnly(2018, 12, 31), Sube2),
            Entry(new DateOnly(2019, 1, 1), new DateOnly(2021, 12, 31), NoTitle with { BranchId = 12 }),
            Entry(new DateOnly(2022, 1, 1), null, Merkez),
        ]).Added;

        var changes = Reconcile(Active(), first, [
            Entry(Hire, new DateOnly(2018, 12, 31), Sube2),
            Entry(new DateOnly(2019, 1, 1), new DateOnly(2021, 12, 31), NoTitle with { BranchId = 13 }),
            Entry(new DateOnly(2022, 1, 1), null, Merkez),
        ]);

        changes.Removed.ShouldHaveSingleItem().BranchId.ShouldBe(12);
        changes.Added.ShouldHaveSingleItem().BranchId.ShouldBe(13);
        changes.Updated.ShouldBe(0);
    }

    [Fact]
    public void A_corrected_change_date_replaces_both_neighbours()
    {
        var first = Reconcile(Active(), [], [Entry(Hire, new DateOnly(2021, 12, 31), Sube2), Entry(new DateOnly(2022, 1, 1), null, Merkez)]).Added;

        var changes = Reconcile(Active(), first, [Entry(Hire, new DateOnly(2021, 6, 30), Sube2), Entry(new DateOnly(2021, 7, 1), null, Merkez)]);

        changes.Removed.Count.ShouldBe(2);
        changes.Added.Select(a => (a.ValidFrom, a.ValidTo)).ShouldBe([
            (Hire, new DateOnly(2021, 7, 1)),
            (new DateOnly(2021, 7, 1), (DateOnly?)null),
        ]);
    }

    [Fact]
    public void A_period_deleted_in_logo_is_removed_and_its_neighbours_merge()
    {
        var first = Reconcile(Active(), [], [
            Entry(Hire, new DateOnly(2018, 12, 31), Merkez),
            Entry(new DateOnly(2019, 1, 1), new DateOnly(2019, 12, 31), Sube2),
            Entry(new DateOnly(2020, 1, 1), null, Merkez),
        ]).Added;

        var changes = Reconcile(Active(), first, [Entry(Hire, new DateOnly(2018, 12, 31), Merkez), Entry(new DateOnly(2019, 1, 1), null, Merkez)]);

        changes.Removed.Count.ShouldBe(3);
        changes.Added.ShouldHaveSingleItem().ValidFrom.ShouldBe(Hire);
        changes.Added[0].ValidTo.ShouldBeNull();
    }

    [Fact]
    public void A_status_change_updates_the_current_period_in_place()
    {
        var entries = new[] { Entry(Hire, null, Merkez) };
        var first = Reconcile(Active(), [], entries).Added;

        var changes = AssignmentMirror.Reconcile(Active(), first, entries, Card with { StatusCode = "B" }, Today);

        changes.Added.ShouldBeEmpty();
        changes.Removed.ShouldBeEmpty();
        changes.Updated.ShouldBe(1);
        first[0].StatusCode.ShouldBe("B");
    }

    [Fact]
    public void Without_a_card_the_stored_status_is_kept()
    {
        var entries = new[] { Entry(Hire, null, Merkez) };
        var first = Reconcile(Active(), [], entries).Added;

        AssignmentMirror.Reconcile(Active(), first, entries, current: null, Today).Any.ShouldBeFalse();
        first[0].StatusCode.ShouldBe("A");
    }

    [Fact]
    public void Status_moves_to_the_new_current_period_and_leaves_the_old_one()
    {
        var first = Reconcile(Active(), [], [Entry(Hire, null, Merkez)]).Added;

        var changes = Reconcile(Active(), first, [Entry(Hire, Today.AddDays(-1), Merkez), Entry(Today, null, Sube2)]);

        changes.Added.Select(a => (a.ValidFrom, a.StatusCode)).ShouldBe([(Hire, (string?)null), (Today, "A")]);
        changes.Removed.ShouldHaveSingleItem();
    }

    [Fact]
    public void A_terminated_employment_ends_the_day_after_termination_and_keeps_the_card_status()
    {
        // Ayrilan sicilin son satiri LOGO'da acik kalmis olsa bile cikisin ertesi gunu biter.
        var termination = new DateOnly(2024, 8, 15);

        var changes = Reconcile(Terminated(termination), [], [
            Entry(Hire, new DateOnly(2020, 12, 31), Sube2),
            Entry(new DateOnly(2021, 1, 1), null, Merkez),
            Entry(new DateOnly(2025, 1, 1), null, Sube2),
        ]);

        changes.Added.Select(a => (a.ValidFrom, a.ValidTo, a.StatusCode)).ShouldBe([
            (Hire, new DateOnly(2021, 1, 1), null),
            (new DateOnly(2021, 1, 1), termination.AddDays(1), "A"),
        ]);
    }

    [Fact]
    public void A_row_starting_before_the_hire_date_starts_on_the_hire_date()
    {
        Reconcile(Active(), [], [Entry(Hire.AddDays(-10), null, Merkez)]).Added.ShouldHaveSingleItem().ValidFrom.ShouldBe(Hire);
    }

    [Fact]
    public void An_overlapping_row_starts_where_the_previous_one_ends_and_a_gap_stays()
    {
        var changes = Reconcile(Active(), [], [
            Entry(Hire, new DateOnly(2018, 12, 31), Merkez),
            Entry(new DateOnly(2018, 6, 1), new DateOnly(2019, 12, 31), Sube2),
            Entry(new DateOnly(2021, 1, 1), null, Merkez),
        ]);

        changes.Added.Select(a => (a.ValidFrom, a.ValidTo)).ShouldBe([
            (Hire, new DateOnly(2019, 1, 1)),
            (new DateOnly(2019, 1, 1), new DateOnly(2020, 1, 1)),
            (new DateOnly(2021, 1, 1), (DateOnly?)null),
        ]);
    }

    [Fact]
    public void An_open_row_followed_by_a_later_row_ends_where_the_later_row_starts()
    {
        var changes = Reconcile(Active(), [], [Entry(Hire, null, Merkez), Entry(new DateOnly(2022, 1, 1), null, Sube2)]);

        changes.Added.Select(a => (a.ValidFrom, a.ValidTo, a.BranchId)).ShouldBe([
            (Hire, new DateOnly(2022, 1, 1), 10L),
            (new DateOnly(2022, 1, 1), (DateOnly?)null, 11L),
        ]);
    }

    [Fact]
    public void Without_logo_rows_existing_periods_are_left_alone()
    {
        // LOGO tarafindaki bir eksiklik tarihceyi silmez.
        var first = Reconcile(Active(), [], [Entry(Hire, null, Merkez)]).Added;

        AssignmentMirror.Reconcile(Active(), first, [], Card, Today).ShouldBe(AssignmentChanges.None);
    }

    private static AssignmentChanges Reconcile(Employment employment, IReadOnlyList<EmploymentAssignment> existing, IReadOnlyList<AssignmentHistoryEntry> entries) =>
        AssignmentMirror.Reconcile(employment, existing, entries, Card, Today);

    private static AssignmentHistoryEntry Entry(DateOnly from, DateOnly? lastDay, AssignmentValues values) => new(from, lastDay, values);

    private static Employment Active() => Employ(null);

    private static Employment Terminated(DateOnly termination) => Employ(termination);

    private static Employment Employ(DateOnly? termination)
    {
        var company = Company.FromLogo(1, "Duzen Laboratuvarlar");
        var person = Person.Create(TestNationalIds.Sequential(1), new PersonDetails("Ayse", "Yilmaz", new DateOnly(1990, 1, 1), null, false, null));
        var employment = Employment.Create(person, company, "00001", new EmploymentDetails(Hire, termination, 1), Today);
        typeof(Entity).GetProperty(nameof(Entity.Id))!.SetValue(employment, 7L);
        return employment;
    }
}
