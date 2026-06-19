using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace PayrollManagementAPI.Model
{

    public enum WeekDay
    {
        Sunday = 0,
        Monday = 1,
        Tuesday = 2,
        Wednesday = 3,
        Thursday = 4,
        Friday = 5,
        Saturday = 6
    }

    [Table("tbl_WeeklyOffMaster")]
    public class WeeklyOffMaster
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string Name { get; set; }

        [Required]
        public string Days { get; set; } // "Saturday,Sunday"

        public bool IsActive { get; set; } = true;

        public virtual ICollection<Employee> Employees { get; set; }
    }
}
