using System.ComponentModel;
using System.ComponentModel.DataAnnotations;

namespace PayrollManagementAPI.DTO
{

    public class RegisterEmployeeDto
    {
        [Required] public string EmployeeCode { get; set; }
        public string FirstName { get; set; }
        public string? MiddleName { get; set; }
        public string LastName { get; set; }
        public DateTime DateOfBirth { get; set; }
        public string Gender { get; set; }
        public string MobileNumber { get; set; }
        public string? PresentAddress { get; set; }
        public DateTime DateOfJoining { get; set; }
        public int WorkLocationID { get; set; }
        public int DepartmentID { get; set; }
        public int DesignationID { get; set; }
        public int? LevelID { get; set; }
        public int? ReportingTo { get; set; }
        [Required]
        public string AadhaarNumber { get; set; }
        [Required]
        public string PANNumber { get; set; }
        public string? UANNo { get; set; }
        public string? PFNo { get; set; }
        public string? ESINo { get; set; }

        // Login credentials
        [Required, EmailAddress] public string Email { get; set; }
        [Required] 
        public string Password { get; set; }
        public string? Role { get; set; }
        [DefaultValue(false)]
        public bool IsDeleted { get; set; }
        public bool IsActive { get; set; }
    }
}
