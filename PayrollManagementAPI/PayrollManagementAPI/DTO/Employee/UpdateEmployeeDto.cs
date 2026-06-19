using System.ComponentModel;
using System.ComponentModel.DataAnnotations;

namespace PayrollManagementAPI.DTO.Employee
{
    public class UpdateEmployeeDto
    {
        public string EmployeeCode { get; set; }
        [Required] public string FirstName { get; set; }
        public string? MiddleName { get; set; }
        [Required] public string LastName { get; set; }
        public DateTime? DateOfBirth { get; set; }
        public string? Gender { get; set; }
        [Required] public string MobileNumber { get; set; }
        public string? PresentAddress { get; set; }
        public int? WorkLocationID { get; set; }
        public int? DepartmentID { get; set; }
        public int? DesignationID { get; set; }

        public int? LevelID { get; set; }
        public int? ReportingTo { get; set; }
        public int? ReportingDate { get; set; }
        public bool IsActive { get; set; }
        public string Role { get; set; }
        [DefaultValue(false)]
        public bool IsDeleted { get; set; }

        public DateTime? DateOfLeaving { get; set; }
    }
}
