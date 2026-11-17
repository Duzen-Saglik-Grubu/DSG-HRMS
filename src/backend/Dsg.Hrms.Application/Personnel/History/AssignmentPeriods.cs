using Dsg.Hrms.Application.Personnel.Access;

namespace Dsg.Hrms.Application.Personnel.History;

/// <summary>
/// Tarihcede yalnizca degisiklik gorunsun diye ardisik donemleri birlestirir (#425, #432).
/// </summary>
/// <remarks>
/// <para>
/// Tarihce firma, sube, birim ve unvani gosterir. Bu dordu ayni olan ve biri digerinin bittigi gun
/// baslayan iki donem tek donem olarak gorunur. Donemler LOGO'dan yazilirken zaten birlesir
/// (<c>AssignmentMirror</c>, #432); burada ayrica, kimligi farkli ama ekranda ayni gorunen ardisik
/// donemler (orn. ayni adli iki sube kaydi) ve esitleme oncesi kalmis eski kayitlar birlesir.
/// </para>
/// <para>
/// Birlesen donemin statu ve SGK meslek bilgisi en yeni parcadandir; tarihce bunlari gostermez.
/// Kayitlar veritabaninda oldugu gibi kalir; birlestirme yalnizca okumadadir.
/// </para>
/// </remarks>
public static class AssignmentPeriods
{
    /// <summary>Donemleri eskiden yeniye birlestirir.</summary>
    public static IReadOnlyList<AssignmentRecord> Collapse(IEnumerable<AssignmentRecord> records)
    {
        ArgumentNullException.ThrowIfNull(records);

        var result = new List<AssignmentRecord>();
        foreach (var record in records.OrderBy(r => r.ValidFrom))
        {
            if (result.Count > 0 && result[^1].ValidTo == record.ValidFrom && SameShown(result[^1], record))
            {
                result[^1] = record with { ValidFrom = result[^1].ValidFrom };
            }
            else
            {
                result.Add(record);
            }
        }

        return result;
    }

    private static bool SameShown(AssignmentRecord a, AssignmentRecord b) =>
        a.CompanyName == b.CompanyName &&
        a.BranchName == b.BranchName &&
        a.DepartmentName == b.DepartmentName &&
        a.TitleCode == b.TitleCode &&
        a.TitleName == b.TitleName &&
        a.TitleNotInLogo == b.TitleNotInLogo;
}
