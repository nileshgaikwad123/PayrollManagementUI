using PayrollManagementAPI.DTO.EmployeePFDetails;

namespace PayrollManagementAPI.Services.EmployeePFDetails
{
    public interface IEmployeePFDetailsService
    {
        Task<ViewPFDetailsDto> GetByEmployeeIdAsync(int employeeId);
        Task<ViewPFDetailsDto> UpsertAsync(UpsertPFDetailsDto dto);
    }
}
