using PayrollManagementAPI.DTO;
using PayrollManagementAPI.DTO.Employee;
using PayrollManagementAPI.Model;
using System.Security.Claims;

namespace PayrollManagementAPI.Services.Employee
{
    public interface IEmployeeService
    {
        Task<EmployeeDetailDto> GetEmployeeByIdAsync(int id);
        Task<IEnumerable<EmployeeDetailDto>> GetAllEmployeesAsync(ClaimsPrincipal user);
        Task<EmployeeFullDetailDto> GetEmployeeFullDetailsByIdAsync(int id);
        Task<EmployeeDetailDto> UpdateEmployeeAsync(int id, UpdateEmployeeDto updateDto);
        Task<bool> DeleteEmployeeAsync(int id);
        Task<EmployeeDetailDto> GetEmployeeByCodeAsync(string employeeCode);
        Task<IEnumerable<EmployeeSelectionDto>> GetEmployeeSelectionListAsync();
        Task<IEnumerable<EmployeeSelectionDto>> GetEmployeesByRoleAsync(string role);
        Task<IEnumerable<EmployeeSelectionDto>> GetEmployeesByRoleAndDepartmentAsync(string role, int departmentId);
        Task<bool> SetEmployeeReportingAsync(SetReportingDto dto);
    }
}
