using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PayrollManagementAPI.Model
{

    [Table("tbl_Employee")]
    public class Employee
    {
        [Key]
        public int ID { get; set; }
        [Required]
        public string EmployeeCode { get; set; }

        public string FirstName { get; set; }

        public string? MiddleName { get; set; }

        public string LastName { get; set; }

        public DateTime? DateOfBirth { get; set; }

        public string? Gender { get; set; }

        public string MobileNumber { get; set; }
        [Required]
        public string EmailAddress { get; set; }
        public string? PresentAddress { get; set; }

        public DateTime? DateOfJoining { get; set; }

        public int? WorkLocationID { get; set; }

        public int? DepartmentID { get; set; }

        public int? DesignationID { get; set; }
        public int? ReportingTo { get; set; }
        public int? LevelID { get; set; }

        public int? WeeklyOffMasterId { get; set; }

        public virtual WorkLocation WorkLocation { get; set; }
        public virtual Department Department { get; set; }
        public virtual Designation Designation { get; set; }

        [ForeignKey("ReportingTo")]
        public virtual Employee ReportingToManager { get; set; }

        [ForeignKey("LevelID")]
        public virtual LevelMaster Level { get; set; }

        [ForeignKey("WeeklyOffMasterId")]
        public virtual WeeklyOffMaster WeeklyOffMaster { get; set; }

        public DateTime? DateOfLeaving { get; set; }

        public bool IsActive { get; set; }

        [DefaultValue(false)]
        public bool IsDeleted { get; set; }

        public virtual ApplicationUser? ApplicationUser { get; set; }

        public virtual ICollection<SalaryStructure> SalaryStructures { get; set; }

    }
}