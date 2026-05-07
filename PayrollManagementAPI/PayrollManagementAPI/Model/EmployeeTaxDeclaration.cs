using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace PayrollManagementAPI.Model
{
    [Table("tbl_EmployeeTaxDeclaration")]
    public class EmployeeTaxDeclaration
    {
        [Key]
        public int ID { get; set; }

        [Required]
        public int EmployeeID { get; set; }

        [ForeignKey("EmployeeID")]
        public virtual Employee Employee { get; set; }

        [Required]
        public string FinancialYear { get; set; } // e.g., "2024-2025"

        [Required]
        public string TaxRegime { get; set; } // "Old" or "New"
        public DateTime DeclarationDate { get; set; }

        public string Status { get; set; } // "Declared", "Approved"

        public virtual ICollection<EmployeeDeclarationDetail> DeclarationDetails { get; set; } 
    }
}
