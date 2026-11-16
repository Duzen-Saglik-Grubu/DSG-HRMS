using Dsg.Hrms.Domain.Personnel;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace Dsg.Hrms.Infrastructure.Data.Configurations;

/// <summary>
/// Elle sicil sirasi (#424, SYG-PERS-080). HRMS'te girilen veridir; LOGO tablolarindan ayridir
/// (SYG-PERS-006). Istihdam basina tek satir.
/// </summary>
public sealed class EmploymentRankConfiguration : IEntityTypeConfiguration<EmploymentRank>
{
    /// <inheritdoc />
    public void Configure(EntityTypeBuilder<EmploymentRank> builder)
    {
        ArgumentNullException.ThrowIfNull(builder);

        builder.ToTable("employment_rank", PersonConfiguration.PersonnelSchema, table =>
            table.HasCheckConstraint("ck_employment_rank_position", "position >= 1"));

        builder.HasKey(rank => rank.Id);
        builder.HasIndex(rank => rank.EmploymentId).IsUnique();

        builder.HasOne<Employment>().WithMany().HasForeignKey(rank => rank.EmploymentId).OnDelete(DeleteBehavior.Restrict);

        builder.MapAuditFields();
    }
}
