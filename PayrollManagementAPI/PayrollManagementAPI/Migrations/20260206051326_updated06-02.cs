using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PayrollManagementAPI.Migrations
{
    /// <inheritdoc />
    public partial class updated0602 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "tbl_FnFSettlements",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmployeeID = table.Column<int>(type: "int", nullable: false),
                    ResignationDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    LastWorkingDay = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ExitMonth = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    TotalDaysInMonth = table.Column<int>(type: "int", nullable: false),
                    PaidDays = table.Column<int>(type: "int", nullable: false),
                    MonthlyGrossSalary = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    SalaryPayable = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    EncashableLeaveBalance = table.Column<int>(type: "int", nullable: false),
                    LeaveEncashmentRate = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    LeaveEncashmentAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    BonusAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    BonusRemarks = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    GratuityAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    NoticePeriodAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    NoticePeriodRemarks = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    OtherDeductions = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    DeductionRemarks = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    NetPayableAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    SettlementDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tbl_FnFSettlements", x => x.Id);
                    table.ForeignKey(
                        name: "FK_tbl_FnFSettlements_tbl_Employee_EmployeeID",
                        column: x => x.EmployeeID,
                        principalTable: "tbl_Employee",
                        principalColumn: "ID",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "tbl_Gratuity",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EmployeeID = table.Column<int>(type: "int", nullable: false),
                    YearsOfService = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    LastDrawnBasicSalary = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    GratuityAmount = table.Column<decimal>(type: "decimal(18,2)", nullable: false),
                    CalculationDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Status = table.Column<string>(type: "nvarchar(50)", maxLength: 50, nullable: false),
                    IsDeleted = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_tbl_Gratuity", x => x.Id);
                    table.ForeignKey(
                        name: "FK_tbl_Gratuity_tbl_Employee_EmployeeID",
                        column: x => x.EmployeeID,
                        principalTable: "tbl_Employee",
                        principalColumn: "ID",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_tbl_FnFSettlements_EmployeeID",
                table: "tbl_FnFSettlements",
                column: "EmployeeID");

            migrationBuilder.CreateIndex(
                name: "IX_tbl_Gratuity_EmployeeID",
                table: "tbl_Gratuity",
                column: "EmployeeID");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "tbl_FnFSettlements");

            migrationBuilder.DropTable(
                name: "tbl_Gratuity");
        }
    }
}
