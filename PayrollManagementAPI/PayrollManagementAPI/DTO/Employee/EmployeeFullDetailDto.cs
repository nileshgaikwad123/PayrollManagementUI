using PayrollManagementAPI.DTO.EmployeePFDetails;
using PayrollManagementAPI.DTO.EmployeeTDSDetails;

namespace PayrollManagementAPI.DTO.Employee
{
    // A simple DTO for the nested statutory details
    public class ViewStatutoryDetailsDto
    {
        public string AadhaarNumber { get; set; }
        public string PANNumber { get; set; }
        public string UANNo { get; set; }
        public string PFNo { get; set; }
        public string ESINo { get; set; }
    }

    // A simple DTO for the nested bank details
    public class ViewBankDetailsDto
    {
        public string BeneficiaryName { get; set; }
        public string BankName { get; set; }
        public string AccountNumber { get; set; }
        public string IFSCCode { get; set; }
    }

    // A simple DTO for the nested document list
    public class ViewDocumentDto
    {
        public int Id { get; set; }
        public string DocumentName { get; set; }
        public string FilePath { get; set; }
        public DateTime UploadedDate { get; set; }
    }

    // The main DTO that combines everything
    public class EmployeeFullDetailDto
    {
        public int ID { get; set; }
        public string EmployeeCode { get; set; }
        public string FirstName { get; set; }
        public string? MiddleName { get; set; }
        public string LastName { get; set; }
        public string EmailAddress { get; set; }
        public string MobileNumber { get; set; }
        public DateTime? DateOfBirth { get; set; }
        public DateTime? DateOfJoining { get; set; }
        public string Gender { get; set; }
        public string WorkLocationName { get; set; }
        public string DepartmentName { get; set; }
        public string DesignationName { get; set; }

        public int? LevelID { get; set; }
        public string LevelName { get; set; }
        public string ReportingToName { get; set; }
        public bool IsActive { get; set; }

        public ViewStatutoryDetailsDto StatutoryDetails { get; set; }
        public ViewBankDetailsDto BankDetails { get; set; }
        public List<ViewDocumentDto> Documents { get; set; }
        public ViewPFDetailsDto? PFDetails { get; set; }
        public ViewTDSDetailsDto? TDSDetails { get; set; }
    }
}
