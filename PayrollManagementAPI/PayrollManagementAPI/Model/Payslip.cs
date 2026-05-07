using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace PayrollManagementAPI.Model
{
    [Table("tbl_Payslip")]
    public class Payslip
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int PayrollRunID { get; set; }
        [ForeignKey("PayrollRunID")]
        public PayrollRun PayrollRun { get; set; }

        [Required]
        public int EmployeeID { get; set; }
        [ForeignKey("EmployeeID")]
        public Employee Employee { get; set; }

        [Required]
        [StringLength(500)]
        public string PdfFilePath { get; set; }

        public bool EmailSent { get; set; } = false;

        public bool Downloaded { get; set; } = false;

        public DateTime GeneratedOn { get; set; } = DateTime.UtcNow;
    }
}
