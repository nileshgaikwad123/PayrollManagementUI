using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace PayrollManagementAPI.Model
{
    public class OrientationPolicy
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string FileName { get; set; } // The original user-friendly file name

        [Required]
        public string StoredFileName { get; set; } // A unique name for the file on the server

        [Required]
        public string FilePath { get; set; } // The relative path where the file is stored

        public DateTime UploadedAt { get; set; } = DateTime.UtcNow;

        public bool IsActive { get; set; } // To mark the currently active policy

        // Foreign key to track who uploaded the policy
        public int? UploadedByEmployeeId { get; set; }
        [ForeignKey("UploadedByEmployeeId")]
        public virtual Employee UploadedBy { get; set; } // Assuming you have an Employee model
    }
}
