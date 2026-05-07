namespace PayrollManagementAPI.DTO.Employee
{
    public class EmployeeSelectionDto
    {
        public int Id { get; set; }
        public string FullName { get; set; }

        public string Gender { get; set; }

        public decimal PFDeductionPercentage { get; set; }

        public string State { get; set; }

        public bool IsCappedAt15k { get; set; }

        public decimal TDSAmount { get; set; }

        public string Plant { get; set; }

    }
}
