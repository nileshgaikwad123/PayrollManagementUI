using PayrollManagementAPI.DTO.WeeklyOff;

namespace PayrollManagementAPI.Services.WeeklyOff
{
    public interface IWeeklyOffService
    {
        Task<List<WeeklyOffDto>> GetAllAsync();
        Task<WeeklyOffDto> GetByIdAsync(int id);
        Task<WeeklyOffDto> CreateAsync(WeeklyOffCreateDto dto);
        Task<bool> UpdateAsync(WeeklyOffUpdateDto dto);
        Task<bool> DeleteAsync(int id);

        Task<bool> AssignWeeklyOffToEmployeeAsync(AssignWeeklyOffDto dto);
    }
}
