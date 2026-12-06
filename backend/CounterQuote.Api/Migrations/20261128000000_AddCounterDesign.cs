using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace CounterQuote.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddCounterDesign : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<double>(
                name: "Width",
                table: "Jobs",
                type: "REAL",
                nullable: false,
                defaultValue: 72.0);

            migrationBuilder.AddColumn<double>(
                name: "Depth",
                table: "Jobs",
                type: "REAL",
                nullable: false,
                defaultValue: 25.0);

            migrationBuilder.AddColumn<string>(
                name: "Edge",
                table: "Jobs",
                type: "TEXT",
                nullable: false,
                defaultValue: "Eased");

            migrationBuilder.AddColumn<int>(
                name: "Sinks",
                table: "Jobs",
                type: "INTEGER",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<double>(
                name: "Price",
                table: "Jobs",
                type: "REAL",
                nullable: false,
                defaultValue: 0.0);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(name: "Width", table: "Jobs");
            migrationBuilder.DropColumn(name: "Depth", table: "Jobs");
            migrationBuilder.DropColumn(name: "Edge", table: "Jobs");
            migrationBuilder.DropColumn(name: "Sinks", table: "Jobs");
            migrationBuilder.DropColumn(name: "Price", table: "Jobs");
        }
    }
}
