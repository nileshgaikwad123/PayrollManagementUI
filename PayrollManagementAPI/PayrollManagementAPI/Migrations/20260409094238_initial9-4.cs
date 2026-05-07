using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PayrollManagementAPI.Migrations
{
    /// <inheritdoc />
    public partial class initial94 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "UserId",
                table: "tbl_Employee",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "Tbl_OrientationPolicies",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FileName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    StoredFileName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    FilePath = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    UploadedAt = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    UploadedByEmployeeId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tbl_OrientationPolicies", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Tbl_OrientationPolicies_tbl_Employee_UploadedByEmployeeId",
                        column: x => x.UploadedByEmployeeId,
                        principalTable: "tbl_Employee",
                        principalColumn: "ID");
                });

            migrationBuilder.CreateTable(
                name: "Tbl_PolicyAcceptances",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmployeeId = table.Column<int>(type: "int", nullable: false),
                    OrientationPolicyId = table.Column<int>(type: "int", nullable: false),
                    AcceptedAt = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Tbl_PolicyAcceptances", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Tbl_PolicyAcceptances_Tbl_OrientationPolicies_OrientationPolicyId",
                        column: x => x.OrientationPolicyId,
                        principalTable: "Tbl_OrientationPolicies",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_Tbl_PolicyAcceptances_tbl_Employee_EmployeeId",
                        column: x => x.EmployeeId,
                        principalTable: "tbl_Employee",
                        principalColumn: "ID",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Tbl_OrientationPolicies_UploadedByEmployeeId",
                table: "Tbl_OrientationPolicies",
                column: "UploadedByEmployeeId");

            migrationBuilder.CreateIndex(
                name: "IX_Tbl_PolicyAcceptances_EmployeeId",
                table: "Tbl_PolicyAcceptances",
                column: "EmployeeId");

            migrationBuilder.CreateIndex(
                name: "IX_Tbl_PolicyAcceptances_OrientationPolicyId",
                table: "Tbl_PolicyAcceptances",
                column: "OrientationPolicyId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Tbl_PolicyAcceptances");

            migrationBuilder.DropTable(
                name: "Tbl_OrientationPolicies");

            migrationBuilder.DropColumn(
                name: "UserId",
                table: "tbl_Employee");
        }
    }
}
