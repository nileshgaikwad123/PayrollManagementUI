using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace PayrollManagementAPI.Model
{
    [Table("tbl_Advance")]
    public class Advance
    {
        [Key]
        public int ID { get; set; }

        [Required]
        public int EmployeeID { get; set; }
        [ForeignKey("EmployeeID")]
        public Employee Employee { get; set; }

        [Required]
        [Precision(18, 2)]
        public decimal Amount { get; set; }

        [Required]
        public DateTime RequestDate { get; set; }

        [MaxLength(500)]
        public string Reason { get; set; }

        [Required]
        [MaxLength(50)]
        public string Status { get; set; } 

        public int? ProcessedByEmployeeId { get; set; }
        [ForeignKey("ProcessedByEmployeeId")]
        public Employee ProcessedByEmployee { get; set; }

        public DateTime? StatusDate { get; set; }

        [DefaultValue(false)]
        public bool IsDeleted { get; set; }
    }
}