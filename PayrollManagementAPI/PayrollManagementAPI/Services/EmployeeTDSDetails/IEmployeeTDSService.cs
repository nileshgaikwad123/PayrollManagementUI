using PayrollManagementAPI.DTO.EmployeeTDSDetails;

namespace PayrollManagementAPI.Services.EmployeeTDSDetails
{
    public interface IEmployeeTDSService
    {
        Task<ViewTDSDetailsDto> GetByEmployeeIdAsync(int employeeId);
        Task<ViewTDSDetailsDto> UpsertAsync(UpsertTDSDetailsDto dto);
    }
}
