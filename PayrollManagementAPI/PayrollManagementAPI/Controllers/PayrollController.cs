using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PayrollManagementAPI.Data;
using PayrollManagementAPI.DTO.Payroll;
using PayrollManagementAPI.Services.PayrollProcessing;

namespace PayrollManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PayrollController : ControllerBase
    {
        private readonly IPayrollProcessingService _payrollService;
        private readonly ApplicationDBContext _context;

        public PayrollController(IPayrollProcessingService payrollService, ApplicationDBContext context)
        {
            _payrollService = payrollService;
            _context = context;
        }

        [HttpPost("process")]
        public async Task<IActionResult> ProcessPayroll([FromQuery] int year, [FromQuery] int month)
        {
            if (year == 0 || month < 1 || month > 12)
            {
                return BadRequest("Invalid year or month provided.");
            }

            try
            {
                await _payrollService.ProcessPayrollAsync(year, month);
                return Ok(new { message = $"Successfully processed payroll for {month}/{year}." });
            }
            catch (InvalidOperationException ex)
            {
                return Conflict(new { message = ex.Message });
            }
            catch (Exception ex)
            {
                // Log the exception ex
                return StatusCode(500, new { message = "An unexpected error occurred during payroll processing." });
            }
        }

        [HttpGet("history")]
        public async Task<IActionResult> GetPayrollHistory()
        {
            try
            {
                var history = await _payrollService.GetPayrollHistoryAsync();
                return Ok(history);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "An internal error occurred while fetching payroll history.");
            }
        }

        [HttpGet("dashboard")]
        public async Task<IActionResult> GetPayrollDashboard([FromQuery] int year, [FromQuery] int month)
        {
            if (year < 2000 || month < 1 || month > 12)
            {
                return BadRequest("Invalid year or month provided.");
            }

            try
            {
                var dashboardData = await _payrollService.GetPayrollDashboardAsync(year, month);
                return Ok(dashboardData);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "An internal error occurred while fetching dashboard data.");
            }
        }

        [HttpGet("history/{runId}/download-register")]
        public async Task<IActionResult> DownloadPayrollRegister(int runId)
        {
            var fileBytes = await _payrollService.GeneratePayrollRegisterExcelAsync(runId);

            if (fileBytes == null || fileBytes.Length == 0)
            {
                return NotFound("Could not find the specified payroll run or it contains no data.");
            }

            var runInfo = await _context.Tb_PayrollRuns.FindAsync(runId);
            var fileName = $"Payroll_Register_{new DateTime(runInfo.Year, runInfo.Month, 1):MMM_yyyy}.xlsx";

            return File(fileBytes, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
        }

        [HttpGet("reports/attendance-exceptions")]
        public async Task<IActionResult> GetAttendanceExceptions([FromQuery] int year, [FromQuery] int month)
        {
            if (year == 0 || month == 0)
            {
                return BadRequest("Year and month are required.");
            }
            var exceptions = await _payrollService.GetAttendanceExceptionsAsync(year, month);
            return Ok(exceptions);
        }

        [HttpGet("reports/pending-leaves")]
        public async Task<IActionResult> GetPendingLeaveRequests([FromQuery] int year, [FromQuery] int month)
        {
            if (year == 0 || month == 0)
            {
                return BadRequest("Year and month are required.");
            }
            var pendingLeaves = await _payrollService.GetPendingLeaveRequestsAsync(year, month);
            return Ok(pendingLeaves);
        }

        [HttpGet("review-salary-structures")]
        public async Task<IActionResult> GetSalaryStructuresForReview()
        {
            try
            {
                var salaryStructures = await _payrollService.GetSalaryStructuresForReviewAsync();
                return Ok(salaryStructures);
            }
            catch (Exception ex)
            {
                return StatusCode(500, "An error occurred while fetching salary structures for review.");
            }
        }
    }
}
