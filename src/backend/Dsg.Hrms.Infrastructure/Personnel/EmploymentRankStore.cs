using Dsg.Hrms.Application.Personnel.Ranking;
using Dsg.Hrms.Domain.Personnel;
using Dsg.Hrms.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Dsg.Hrms.Infrastructure.Personnel;

/// <summary>Elle sicil sirasi deposu (SYG-PERS-080).</summary>
public sealed class EmploymentRankStore(HrmsDbContext context) : IEmploymentRankStore
{
    /// <inheritdoc />
    public async Task<IReadOnlyList<Employment>> ListEmploymentsAsync(long personId, CancellationToken cancellationToken) =>
        await context.Set<Employment>()
            .AsNoTracking()
            .Where(e => e.PersonId == personId)
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

    /// <inheritdoc />
    public async Task<IReadOnlyList<EmploymentRank>> ListRanksAsync(IReadOnlyCollection<long> employmentIds, CancellationToken cancellationToken) =>
        await context.Set<EmploymentRank>()
            .Where(r => employmentIds.Contains(r.EmploymentId))
            .ToListAsync(cancellationToken)
            .ConfigureAwait(false);

    /// <inheritdoc />
    public void Add(EmploymentRank rank) => context.Add(rank);

    /// <inheritdoc />
    public void Remove(EmploymentRank rank) => context.Remove(rank);

    /// <inheritdoc />
    public Task SaveChangesAsync(CancellationToken cancellationToken) => context.SaveChangesAsync(cancellationToken);
}
