using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PayrollManagementAPI.Model
{
    [Table("tbl_LevelMasters")]
    public class LevelMaster
    {
        [Key]
        public int ID { get; set; }

        public string? LevelName { get; set; }

        public int LevelOrder { get; set; }

        public bool IsActive { get; set; }

        public bool IsDeleted { get; set; }
    }
}
