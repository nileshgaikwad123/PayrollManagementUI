namespace PayrollManagementAPI.DTO
{
    public class FnFPreviewRequest
    {
        public int EmployeeId { get; set; }
        public DateTime LastWorkingDay { get; set; }

        // Optional overrides from UI
        public int LopDays { get; set; }
        public int UnpaidLeaveDays { get; set; }
        public int NoticeShortfallDays { get; set; }
    }
    public class FnFPreviewResponse
    {
        public int EmployeeId { get; set; }
        public string EmployeeName { get; set; }
        public string Designation { get; set; }
        public DateTime DateOfJoining { get; set; }
        public DateTime LastWorkingDay { get; set; }

        public SalaryComponentDTO Salary { get; set; }
        public LeaveComponentDto Leave { get; set; }
        public BonusComponentDto Bonus { get; set; }

        public decimal GratuityAmount { get; set; }
        public decimal NoticePeriodAmount { get; set; }

        public decimal NetPayable { get; set; }
    }

    public class SalaryComponentDTO
    {
        public string ExitMonth { get; set; }
        public int TotalDays { get; set; }
        public decimal PaidDays { get; set; }

        public decimal EarnedGross { get; set; }

        public decimal MonthlyGross {  get; set; }
        public decimal TotalDeductions { get; set; }
        public decimal PayableAmount { get; set; }

        // --- ADD THESE LISTS ---
        public List<ComponentBreakdownDto> EarningBreakdown { get; set; } = new();
        public List<ComponentBreakdownDto> DeductionBreakdown { get; set; } = new();
    }

    public class ComponentBreakdownDto
    {
        public string Name { get; set; }
        public decimal Amount { get; set; }

        public decimal OriginalAmount { get; set; }
    }

    public class LeaveComponentDto
    {
        public int BalanceDays { get; set; }
        public decimal RatePerDay { get; set; }
        public decimal Amount { get; set; }
    }

    public class BonusComponentDto
    {
        public string Description { get; set; }
        public decimal Amount { get; set; }
    }
}
