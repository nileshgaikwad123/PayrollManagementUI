
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using PayrollManagementAPI.Model;
using System.Reflection.Emit;

namespace PayrollManagementAPI.Data
{
    // CHANGE THIS LINE
    public class ApplicationDBContext : IdentityDbContext<ApplicationUser>
    {
        public ApplicationDBContext(DbContextOptions<ApplicationDBContext> options) : base(options)
        { }

        public DbSet<Employee> Employees { get; set; }
        public DbSet<WorkLocation> WorkLocations { get; set; }
        public DbSet<Department> Departments { get; set; }
        public DbSet<Designation> Designations { get; set; }
        public DbSet<EmployeeBankDetails> EmployeeBankDetails { get; set; }
        public DbSet<EmployeePFDetails> EmployeePFDetails { get; set; }
        public DbSet<EmployeeTDSDetails> EmployeeTDSDetails { get; set; }
        public DbSet<LeaveType> Tb_LeaveTypes { get; set; }
        public DbSet<AssignLeaveType> Tb_AssignLeaveTypes { get; set; }
        public DbSet<LeaveRequest> Tb_LeaveRequests { get; set; }
        public DbSet<EmployeeStatutoryDetails> Tb_EmployeeStatutoryDetails { get; set; }
        public DbSet<EmployeeDocument> Tb_EmployeeDocuments { get; set; }
        public DbSet<ExpenseType> Tb_ExpenseType { get; set; }
        public DbSet<Shift> Tb_Shifts { get; set; }
        public DbSet<SalaryComponent> Tb_SalaryComponents {  get; set; }
        public DbSet<StatutorySetting> Tb_StatutorySettings { get; set; }
        public DbSet<SalaryStructure> Tb_SalaryStructures {  get; set; }    
        public DbSet<AccessControl> Tbl_AccessControls { get; set; }
        public DbSet<LoanApplication> Tbl_LoanApplications { get; set; }
        public DbSet<LoanMaster> Tbl_LoanMasters { get; set; }
        public DbSet<Attendance> Tbl_Attendance { get; set; }
        public DbSet<ProfessionalTaxSlab> Tb_ProfessionalTaxSlabs { get; set; }
        public DbSet<ComplianceFilingStatus> Tb_ComplianceFilingStatuses { get; set; }
        public DbSet<ExpenseClaim> Tbl_ExpenseClaims { get; set; }
        public DbSet<EmployeeSalarySummary> Tb_EmployeeSalarySummaries { get; set; }
        public DbSet<LoanRepayment> Tbl_LoanRepayments { get; set; }
        public DbSet<PayrollRun> Tb_PayrollRuns { get; set; }
        public DbSet<MonthlySalaryRecord> Tb_MonthlySalaryRecords { get; set; }
        public DbSet<MonthlySalaryComponentDetail> Tb_MonthlySalaryComponentDetails { get; set; }
        public DbSet<OutdoorDuty> Tbl_OutdoorDuties { get; set; }
        public DbSet<Advance> Tbl_Advances { get; set; }
        public DbSet<AdvanceRepayment> Tbl_AdvanceRepayments { get; set; }
        public DbSet<LeaveCreditLedger> Tb_LeaveCreditLedgers { get; set; }
        public DbSet<Notifications> Tbl_Notifications { get; set; }

        public DbSet<Payslip> Tbl_Payslips { get; set; }

        public DbSet<Holiday> Tbl_Holidays {  get; set; }

        public DbSet<CompanyProfile> Tbl_CompanyProfiles {  get; set; }

        public DbSet<EmployeeTaxDeclaration> Tbl_EmployeeTaxDeclarations { get; set; }

        public DbSet<EmployeeDeclarationDetail> EmployeeDeclarationDetails { get; set; }

        public DbSet<SalarySettingPercentage> Tbl_SalarySettingPercentages {  get; set; }

        public DbSet<BonusRecord> Tbl_BonusRecords { get; set; }

        public DbSet<Form16Status> Tbl_Form16Status { get; set; }

        public DbSet<TaxSlab> Tbl_TaxSlabs { get; set; }

        public DbSet<EmployeeDeclarationDocument> Tbl_EmployeeDeclarationDocuments {  get; set; }

        public DbSet<LeaveEncashment> Tbl_LeaveEncashments { get; set; }

        public DbSet<Gratuity> Tbl_Gratuitys { get; set; }

        public DbSet<FnFSettlement> Tbl_FnFSettlements { get; set; }

        public DbSet<OrientationPolicy> Tbl_OrientationPolicies { get; set; }
        public DbSet<PolicyAcceptance> Tbl_PolicyAcceptances { get; set; }
        public DbSet<LevelMaster> Tbl_LevelMasters { get; set; }
        public DbSet<WeeklyOffMaster> WeeklyOffMasters { get; set; }
        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            builder.Entity<ApplicationUser>()
                .HasOne(a => a.Employee)
                .WithOne(e => e.ApplicationUser)
                .HasForeignKey<ApplicationUser>(a => a.EmployeeId)
                .IsRequired();


            builder.Entity<EmployeeStatutoryDetails>()
               .HasOne(s => s.Employee)
               .WithMany()
               .HasForeignKey(s => s.EmployeeID)
               .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<Notifications>()
               .HasIndex(n => n.EmployeeId);

            builder.Entity<AssignLeaveType>(entity =>
            {

                entity.Property(e => e.AllocatedDays).HasPrecision(5, 2);

                entity.HasOne(a => a.Employee)
                    .WithMany()
                    .HasForeignKey(a => a.EmployeeID)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            builder.Entity<LeaveRequest>()
                .HasOne(lr => lr.Employee)
                .WithMany()
                .HasForeignKey(lr => lr.EmployeeID)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Attendance>()
                .HasOne(a => a.Employee)
                .WithMany()
                .HasForeignKey(a => a.EmployeeID)
                .OnDelete(DeleteBehavior.Cascade);

            builder.Entity<Attendance>()
                .HasIndex(a => new { a.EmployeeID, a.Date }).IsUnique();


            builder.Entity<Advance>(entity =>
            {
                entity.HasOne(a => a.Employee)
                      .WithMany()
                      .HasForeignKey(a => a.EmployeeID)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(a => a.ProcessedByEmployee)
                      .WithMany()
                      .HasForeignKey(a => a.ProcessedByEmployeeId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            builder.Entity<AdvanceRepayment>(entity =>
            {
                entity.HasOne(ar => ar.Advance)
                      .WithMany()
                      .HasForeignKey(ar => ar.AdvanceID)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(ar => ar.CreatedByEmployee)
                      .WithMany()
                      .HasForeignKey(ar => ar.CreatedByEmployeeId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            builder.Entity<LeaveCreditLedger>(entity =>
            {
                entity.HasOne(l => l.Employee)
                      .WithMany()
                      .HasForeignKey(l => l.EmployeeID)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(l => l.LeaveType)
                      .WithMany()
                      .HasForeignKey(l => l.LeaveTypeID)
                      .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(l => l.LeaveRequest)
                      .WithMany()
                      .HasForeignKey(l => l.LeaveRequestID)
                      .OnDelete(DeleteBehavior.SetNull); 

                entity.HasOne(l => l.Attendance)
                      .WithMany()
                      .HasForeignKey(l => l.AttendanceID)
                      .OnDelete(DeleteBehavior.SetNull);
            });

            builder.Entity<PolicyAcceptance>()
            .HasOne(p => p.Employee)
            .WithMany()
            .HasForeignKey(p => p.EmployeeId)
            .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<Employee>()
        .HasIndex(e => e.EmployeeCode)
        .IsUnique()
        .HasFilter("[IsDeleted] = 0");



        }
    }

}