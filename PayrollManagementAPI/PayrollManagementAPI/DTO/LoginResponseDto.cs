using PayrollManagementAPI.DTO.AccessControl;
using System.ComponentModel;

namespace PayrollManagementAPI.DTO
{
    public class LoginResponseDto
    {
        public string Token { get; set; }
        public DateTime Expiration { get; set; }
        public string Email { get; set; }
        public string Role { get; set; }
        public int? WorkLocationID { get; set; }
        public int? DepartmentID { get; set; }
        public int? DesignationID { get; set; }
        public string EmployeeStatus { get; set; }
        public string FirstName { get; set; }

        public string LastName { get; set; }
        [DefaultValue(false)]
        public bool IsDeleted { get; set; }
        public bool IsActive { get; set; }
       public int  EmployeeId { get; set; }
        public DateTime? DateOfJoining { get; set; }

        public List<AccessControlDto> Permissions { get; set; }
    }
}
