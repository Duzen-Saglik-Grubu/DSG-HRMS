using Dsg.Hrms.Application.Common.Exceptions;
using Dsg.Hrms.Application.Personnel.Access;
using Dsg.Hrms.Application.Personnel.Cards;
using Dsg.Hrms.Domain.Personnel;

namespace Dsg.Hrms.Application.Personnel.Ranking;

/// <summary>Elle sicil sirasinin veritabani tarafi.</summary>
public interface IEmploymentRankStore
{
    /// <summary>Kisinin istihdamlari.</summary>
    Task<IReadOnlyList<Employment>> ListEmploymentsAsync(long personId, CancellationToken cancellationToken);

    /// <summary>Verilen istihdamlarin sira satirlari (izlenen).</summary>
    Task<IReadOnlyList<EmploymentRank>> ListRanksAsync(IReadOnlyCollection<long> employmentIds, CancellationToken cancellationToken);

    /// <summary>Yeni satiri ekler.</summary>
    void Add(EmploymentRank rank);

    /// <summary>Satiri siler.</summary>
    void Remove(EmploymentRank rank);

    /// <summary>Kaydeder.</summary>
    Task SaveChangesAsync(CancellationToken cancellationToken);
}

/// <summary>
/// Cok sicilli kiside aktif sicil sirasi (degisiklik talebi #424, <c>KR-146</c>; SYG-PERS-080).
/// IK ve Sistem Yoneticisi (<c>personnel.person.update</c>) sirayi degistirir veya varsayilana
/// dondurur; degisiklik denetim izine yazilir. Ilk siradaki sicil esas sicildir: liste karti, kisi
/// kartinin ilk sekmesi, disa aktarma ve kisinin LOGO'dan gelen genel bilgileri bu sicilden alinir.
/// </summary>
/// <remarks>
/// Kisi once kapsamli sorgudan okunur: kapsam disi veya olmayan kisi icin kart ile ayni
/// <c>404</c> doner (SYG-PERS-051).
/// </remarks>
public sealed class EmploymentOrderService
{
    private readonly ICurrentUserScope _scope;
    private readonly IPersonnelQuery _query;
    private readonly IEmploymentRankStore _store;

    /// <summary>Yeni ornek olusturur.</summary>
    public EmploymentOrderService(ICurrentUserScope scope, IPersonnelQuery query, IEmploymentRankStore store)
    {
        _scope = scope;
        _query = query;
        _store = store;
    }

    /// <summary>Aktif sicilleri verilen siraya koyar; ilk sicil esas sicil olur.</summary>
    /// <param name="personId">Kisinin dis kimligi.</param>
    /// <param name="registryCodes">Kisinin aktif sicillerinin tamami, esas sicil once.</param>
    /// <param name="cancellationToken">Iptal.</param>
    public async Task ArrangeAsync(Guid personId, IReadOnlyList<string> registryCodes, CancellationToken cancellationToken)
    {
        ArgumentNullException.ThrowIfNull(registryCodes);

        var employments = await EmploymentsAsync(personId, cancellationToken).ConfigureAwait(false);
        var existing = await _store.ListRanksAsync([.. employments.Select(e => e.Id)], cancellationToken).ConfigureAwait(false);

        IReadOnlyList<EmploymentRank> added, removed;
        try
        {
            (added, removed) = EmploymentRanking.Arrange(employments, existing, registryCodes);
        }
        catch (EmploymentRankRuleException ex)
        {
            throw new BusinessRuleException(ex.Message);
        }

        foreach (var rank in removed)
        {
            _store.Remove(rank);
        }

        foreach (var rank in added)
        {
            _store.Add(rank);
        }

        await _store.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    /// <summary>Elle sirayi kaldirir; varsayilan kural (<c>KR-130</c>) gecerli olur.</summary>
    /// <param name="personId">Kisinin dis kimligi.</param>
    /// <param name="cancellationToken">Iptal.</param>
    public async Task ResetAsync(Guid personId, CancellationToken cancellationToken)
    {
        var employments = await EmploymentsAsync(personId, cancellationToken).ConfigureAwait(false);
        var existing = await _store.ListRanksAsync([.. employments.Select(e => e.Id)], cancellationToken).ConfigureAwait(false);
        if (existing.Count == 0)
        {
            return;
        }

        foreach (var rank in existing)
        {
            _store.Remove(rank);
        }

        await _store.SaveChangesAsync(cancellationToken).ConfigureAwait(false);
    }

    private async Task<IReadOnlyList<Employment>> EmploymentsAsync(Guid personId, CancellationToken cancellationToken)
    {
        var viewer = await _scope.GetAsync(cancellationToken).ConfigureAwait(false);
        var person = await _query.FindAsync(personId, viewer, cancellationToken).ConfigureAwait(false)
            ?? throw new NotFoundException(PersonCardService.NotFoundMessage);

        return await _store.ListEmploymentsAsync(person.Id, cancellationToken).ConfigureAwait(false);
    }
}
