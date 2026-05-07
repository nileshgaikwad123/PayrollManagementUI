using System.ComponentModel.DataAnnotations.Schema;
using System.ComponentModel.DataAnnotations;

namespace PayrollManagementAPI.Model
{
    public class PolicyAcceptance
    {
        [Key]
        public int Id { get; set; }

        // Foreign key to the employee who accepted
        public int EmployeeId { get; set; }
        [ForeignKey("EmployeeId")]
        public virtual Employee Employee { get; set; }

        // Foreign key to the policy that was accepted
        public int OrientationPolicyId { get; set; }
        [ForeignKey("OrientationPolicyId")]
        public virtual OrientationPolicy OrientationPolicy { get; set; }

        public DateTime AcceptedAt { get; set; } = DateTime.UtcNow;
    }
}
