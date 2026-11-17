using Dsg.Hrms.Domain.Personnel;

namespace Dsg.Hrms.Api.IntegrationTests.Personnel;

/// <summary>
/// Testlerde donem kurar: senkronizasyon gibi LOGO gecmisinden esitler (#432, KR-148). Veriler
/// SENTETIKTIR.
/// </summary>
internal static class TestAssignments
{
    /// <summary>
    /// Ise giristen (veya <paramref name="from"/> gunu) acik tek donem; statu ve SGK meslek guncel
    /// donemde. Ayrilmis istihdamda donem cikisin ertesi gunu biter.
    /// </summary>
    public static IReadOnlyList<EmploymentAssignment> Single(Employment employment, AssignmentValues values, DateOnly today, DateOnly? from = null) =>
        Mirror(employment, values, today, new AssignmentHistoryEntry(from ?? employment.HireDate, null, values.Organization));

    /// <summary>Verilen LOGO satirlarindan donemler; statu ve SGK meslek guncel donemde.</summary>
    public static IReadOnlyList<EmploymentAssignment> Mirror(Employment employment, AssignmentValues current, DateOnly today, params AssignmentHistoryEntry[] entries) =>
        AssignmentMirror.Reconcile(
            employment,
            [],
            entries,
            new CurrentAttributes(current.StatusCode, current.OccupationCode, current.OccupationName),
            today).Added;
}
