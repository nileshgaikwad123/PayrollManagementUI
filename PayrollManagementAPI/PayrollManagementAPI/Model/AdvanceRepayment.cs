using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Microsoft.EntityFrameworkCore;

namespace PayrollManagementAPI.Model
{
    [Table("tbl_AdvanceRepayment")]
    public class AdvanceRepayment
    {
        [Key]
        public int ID { get; set; }

        [Required]
        public int AdvanceID { get; set; }
        [ForeignKey("AdvanceID")]
        public Advance Advance { get; set; }

        [Required]
        [Precision(18, 2)]
        public decimal RepaymentAmount { get; set; }

        [Required]
        public DateTime RepaymentDate { get; set; }

        [MaxLength(500)]
        public string Notes { get; set; }

        [Required]
        public int CreatedByEmployeeId { get; set; }
        [ForeignKey("CreatedByEmployeeId")]
        public Employee CreatedByEmployee { get; set; }
    }
}