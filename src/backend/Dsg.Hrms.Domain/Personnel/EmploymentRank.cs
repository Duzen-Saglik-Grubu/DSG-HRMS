using Dsg.Hrms.Domain.Common;

namespace Dsg.Hrms.Domain.Personnel;

/// <summary>
/// Cok sicilli kiside aktif sicilin elle verilen sirasi (degisiklik talebi #424, <c>KR-146</c>;
/// SYG-PERS-080). HRMS'te IK veya Sistem Yoneticisi girer; LOGO'da yoktur ve senkronizasyon bu
/// tabloya yazmaz (SYG-PERS-006).
/// </summary>
/// <remarks>
/// <para>
/// Sira yalnizca <b>aktif</b> siciller arasinda anlamlidir: pasiflesen sicilin satiri kalsa da
/// siralamada yok sayilir; sonradan gelen aktif sicil sirasi verilmis sicillerin ardindan gelir.
/// Kisinin hicbir satiri yoksa varsayilan kural gecerlidir (<c>KR-130</c>).
/// </para>
/// <para>
/// Varsayilana donus satirlari siler. Kayit yumusak silinmez: sira bir tercih, gecmisi denetim
/// izinde tutulur (ADR-0009).
/// </para>
/// </remarks>
public sealed class EmploymentRank : Entity, IAuditable
{
    private EmploymentRank()
    {
    }

    /// <summary>Istihdamin ic kimligi; istihdam basina tek satir.</summary>
    public long EmploymentId { get; private set; }

    /// <summary>Sira; 1 esas sicildir.</summary>
    [AuditVisible("Sicil sirasi kisiyi tanimlamaz; esas sicil degisikliginin denetlenebilmesi icin gorunmelidir")]
    public int Position { get; private set; }

    /// <inheritdoc />
    public DateTimeOffset CreatedAt { get; set; }

    /// <inheritdoc />
    public long? CreatedBy { get; set; }

    /// <inheritdoc />
    public DateTimeOffset? UpdatedAt { get; set; }

    /// <inheritdoc />
    public long? UpdatedBy { get; set; }

    internal static EmploymentRank Create(long employmentId, int position) =>
        new() { EmploymentId = employmentId, Position = position };

    internal void MoveTo(int position) => Position = position;
}

/// <summary>Elle sira istegi kurala aykiri (<c>422</c>).</summary>
public sealed class EmploymentRankRuleException(string message) : Exception(message);

/// <summary>
/// Elle sicil sirasinin kurallari (#424, SYG-PERS-080).
/// </summary>
public static class EmploymentRanking
{
    /// <summary>
    /// Kisinin aktif sicillerini verilen siraya koyar. Sira, kisinin aktif sicillerinin tamamini
    /// tam bir kez icermelidir; en az iki aktif sicil gerekir.
    /// </summary>
    /// <param name="employments">Kisinin istihdamlari.</param>
    /// <param name="existing">Kisinin mevcut sira satirlari (izlenen).</param>
    /// <param name="order">Sicil kodlari, esas sicil once.</param>
    /// <returns>Eklenecek ve silinecek satirlar; mevcut satirlarin sirasi yerinde guncellenir.</returns>
    public static (IReadOnlyList<EmploymentRank> Added, IReadOnlyList<EmploymentRank> Removed) Arrange(
        IReadOnlyCollection<Employment> employments,
        IReadOnlyCollection<EmploymentRank> existing,
        IReadOnlyList<string> order)
    {
        ArgumentNullException.ThrowIfNull(employments);
        ArgumentNullException.ThrowIfNull(existing);
        ArgumentNullException.ThrowIfNull(order);

        var active = employments.Where(e => e.IsActive).ToDictionary(e => e.RegistryCode, StringComparer.Ordinal);
        if (active.Count < 2)
        {
            throw new EmploymentRankRuleException("Sıra yalnızca birden fazla aktif sicili olan kişide değiştirilebilir.");
        }

        if (order.Count != active.Count
            || order.Distinct(StringComparer.Ordinal).Count() != order.Count
            || !order.All(active.ContainsKey))
        {
            throw new EmploymentRankRuleException("Sıra, kişinin aktif sicillerinin tamamını birer kez içermelidir.");
        }

        var byEmployment = existing.ToDictionary(r => r.EmploymentId);
        var added = new List<EmploymentRank>();
        for (var i = 0; i < order.Count; i++)
        {
            var employment = active[order[i]];
            if (byEmployment.Remove(employment.Id, out var rank))
            {
                if (rank.Position != i + 1)
                {
                    rank.MoveTo(i + 1);
                }
            }
            else
            {
                added.Add(EmploymentRank.Create(employment.Id, i + 1));
            }
        }

        // Kalanlar pasif sicillerin eski satirlaridir; yeni sirada yerleri yoktur.
        return (added, [.. byEmployment.Values]);
    }
}
