using System.ComponentModel.DataAnnotations;

namespace PayrollManagementAPI.DTO
{
    public class ForgotPasswordDto
    {
        [Required]
        [EmailAddress]
        public string Email { get; set; }
    }
}
