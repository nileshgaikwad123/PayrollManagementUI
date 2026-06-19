using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PayrollManagementAPI.DTO.WeeklyOff;
using PayrollManagementAPI.Services.WeeklyOff;

namespace PayrollManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class WeeklyOffController : ControllerBase
    {
        private readonly IWeeklyOffService _service;

        public WeeklyOffController(IWeeklyOffService service)
        {
            _service = service;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            return Ok(await _service.GetAllAsync());
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(int id)
        {
            var result = await _service.GetByIdAsync(id);
            return result == null ? NotFound() : Ok(result);
        }

        [HttpPost]
        public async Task<IActionResult> Create(WeeklyOffCreateDto dto)
        {
            return Ok(await _service.CreateAsync(dto));
        }

        [HttpPut]
        public async Task<IActionResult> Update(WeeklyOffUpdateDto dto)
        {
            var result = await _service.UpdateAsync(dto);
            return result ? Ok("Updated") : NotFound();
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(int id)
        {
            var result = await _service.DeleteAsync(id);
            return result ? Ok("Deleted") : NotFound();
        }

        [HttpPost("assign")]
        public async Task<IActionResult> AssignWeeklyOff(AssignWeeklyOffDto dto)
        {
            await _service.AssignWeeklyOffToEmployeeAsync(dto);
            return Ok("Weekly Off Assigned Successfully");
        }
    }
}
