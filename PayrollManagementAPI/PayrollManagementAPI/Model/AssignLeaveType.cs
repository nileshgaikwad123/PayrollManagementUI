using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PayrollManagementAPI.Model
{
    [Table("tbl_AssignLeaveType")]
    public class AssignLeaveType
    {
        [Key]
        public int ID { get; set; }

        public int EmployeeID { get; set; }
        [ForeignKey("EmployeeID")]
        public Employee Employee { get; set; }

        public int LeaveTypeID { get; set; }
        [ForeignKey("LeaveTypeID")]
        public LeaveType LeaveType { get; set; }

        public decimal AllocatedDays { get; set; }
        public int FinancialYear { get; set; }
        [DefaultValue(false)]
        public bool IsDeleted { get; set; }

    }
}
