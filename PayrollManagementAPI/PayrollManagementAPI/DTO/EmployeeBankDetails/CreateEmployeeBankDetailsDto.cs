using System.ComponentModel;

namespace PayrollManagementAPI.DTO.EmployeeBankDetails
{
    public class CreateEmployeeBankDetailsDto
    {
        public string BeneficiaryName { get; set; }
        public string BankName { get; set; }
        public string AccountNumber { get; set; }
        public string IFSCCode { get; set; }
        public int EmployeeID { get; set; }
        [DefaultValue(false)]
        public bool IsDeleted { get; set; }

    }
}
