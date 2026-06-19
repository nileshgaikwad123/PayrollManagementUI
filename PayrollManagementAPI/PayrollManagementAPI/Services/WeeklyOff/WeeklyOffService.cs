using Microsoft.EntityFrameworkCore;
using PayrollManagementAPI.Data;
using PayrollManagementAPI.DTO.WeeklyOff;
using PayrollManagementAPI.Model;

namespace PayrollManagementAPI.Services.WeeklyOff
{
    public class WeeklyOffService : IWeeklyOffService
    {
        private readonly ApplicationDBContext _context;

        public WeeklyOffService(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<List<WeeklyOffDto>> GetAllAsync()
        {
            var data = await _context.WeeklyOffMasters.ToListAsync();

            return data.Select(x => new WeeklyOffDto
            {
                Id = x.Id,
                Name = x.Name,
                Days = x.Days.Split(',').ToList(),
                IsActive = x.IsActive
            }).ToList();
        }

        public async Task<WeeklyOffDto> GetByIdAsync(int id)
        {
            var entity = await _context.WeeklyOffMasters.FindAsync(id);
            if (entity == null) return null;

            return new WeeklyOffDto
            {
                Id = entity.Id,
                Name = entity.Name,
                Days = entity.Days.Split(',').ToList(),
                IsActive = entity.IsActive
            };
        }

        public async Task<WeeklyOffDto> CreateAsync(WeeklyOffCreateDto dto)
        {
            var entity = new WeeklyOffMaster
            {
                Name = dto.Name,
                Days = string.Join(",", dto.Days.Select(d => d.ToString()))
            };

            _context.WeeklyOffMasters.Add(entity);
            await _context.SaveChangesAsync();

            return new WeeklyOffDto
            {
                Id = entity.Id,
                Name = entity.Name,
                Days = dto.Days.Select(d => d.ToString()).ToList(),
                IsActive = entity.IsActive
            };
        }

        public async Task<bool> UpdateAsync(WeeklyOffUpdateDto dto)
        {
            var entity = await _context.WeeklyOffMasters.FindAsync(dto.Id);
            if (entity == null) return false;

            entity.Name = dto.Name;
            entity.Days = string.Join(",", dto.Days.Select(d => d.ToString()));
            entity.IsActive = dto.IsActive;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> DeleteAsync(int id)
        {
            var entity = await _context.WeeklyOffMasters.FindAsync(id);
            if (entity == null) return false;

            entity.IsActive = false; // Soft delete
            await _context.SaveChangesAsync();
            return true;
        }

        // 🔥 ADMIN ASSIGN WEEKLY OFF
        public async Task<bool> AssignWeeklyOffToEmployeeAsync(AssignWeeklyOffDto dto)
        {
            var employee = await _context.Employees.FindAsync(dto.EmployeeId);
            if (employee == null)
                throw new Exception("Employee not found");

            var weeklyOff = await _context.WeeklyOffMasters.FindAsync(dto.WeeklyOffMasterId);
            if (weeklyOff == null)
                throw new Exception("WeeklyOff not found");

            employee.WeeklyOffMasterId = dto.WeeklyOffMasterId;

            await _context.SaveChangesAsync();
            return true;
        }
    }
}
