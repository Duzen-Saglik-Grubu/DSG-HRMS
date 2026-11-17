using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Dsg.Hrms.Infrastructure.Data.Migrations
{
    /// <inheritdoc />
    public partial class T1AssignmentMirror : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "ck_employment_assignment_source",
                schema: "personnel",
                table: "employment_assignment");

            migrationBuilder.DropColumn(
                name: "source",
                schema: "personnel",
                table: "employment_assignment");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "source",
                schema: "personnel",
                table: "employment_assignment",
                type: "character varying(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "Synchronization");

            migrationBuilder.AddCheckConstraint(
                name: "ck_employment_assignment_source",
                schema: "personnel",
                table: "employment_assignment",
                sql: "source = 'Synchronization' OR (source = 'LogoHistory' AND valid_to IS NOT NULL)");
        }
    }
}
