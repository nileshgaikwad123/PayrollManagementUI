using PayrollManagementAPI.Model;

namespace PayrollManagementAPI.DTO.WeeklyOff
{
    public class WeeklyOffCreateDto
    {
        public string Name { get; set; }
        public List<WeekDay> Days { get; set; }
    }

    public class WeeklyOffUpdateDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public List<WeekDay> Days { get; set; }
        public bool IsActive { get; set; }
    }

    public class WeeklyOffDto
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public List<string> Days { get; set; }
        public bool IsActive { get; set; }
    }

    public class AssignWeeklyOffDto
    {
        public int EmployeeId { get; set; }
        public int WeeklyOffMasterId { get; set; }
    }
}
