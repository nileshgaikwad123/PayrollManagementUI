using PayrollManagementAPI.DTO.EmployeeStatutoryDetails;

namespace PayrollManagementAPI.Services.EmployeeStatutoryDetails
{
    public interface IEmployeeStatutoryDetailsService
    {
        Task<StatutoryDetailsDto> GetByEmployeeIdAsync(int employeeId);
        Task<StatutoryDetailsDto> CreateAsync(CreateStatutoryDetailsDto dto);
        Task<StatutoryDetailsDto> UpdateByEmployeeIdAsync(int employeeId, UpdateStatutoryDetailsDto dto);
        Task<bool> DeleteByEmployeeIdAsync(int employeeId);
    }
}
