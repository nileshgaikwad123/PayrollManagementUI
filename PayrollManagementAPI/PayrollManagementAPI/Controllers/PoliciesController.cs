using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PayrollManagementAPI.Data;
using PayrollManagementAPI.Model;
using PayrollManagementAPI.Services.Notification;
using System.Security.Claims;

namespace PayrollManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class PoliciesController : ControllerBase
    {
        private readonly ApplicationDBContext _context;
        private readonly INotificationService _notificationService;
        private readonly IWebHostEnvironment _env;

        public PoliciesController(ApplicationDBContext context, INotificationService notificationService, IWebHostEnvironment env)
        {
            _context = context;
            _notificationService = notificationService;
            _env = env;
        }

        // Endpoint 1: For Admin/HR to upload a new policy PDF
        [HttpPost("upload-orientation")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> UploadOrientationPolicy([FromForm(Name = "file")] IFormFile file) // <-- FIX APPLIED HERE
        {
            // This check will now pass because the 'file' object will be correctly bound.
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

            if (Path.GetExtension(file.FileName).ToLowerInvariant() != ".pdf")
                return BadRequest("Only PDF files are allowed.");

            var uploadsDir = Path.Combine(_env.WebRootPath, "policies");
            if (!Directory.Exists(uploadsDir))
                Directory.CreateDirectory(uploadsDir);

            var storedFileName = $"{Guid.NewGuid()}{Path.GetExtension(file.FileName)}";
            var filePath = Path.Combine(uploadsDir, storedFileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            await _context.Tbl_OrientationPolicies
                .Where(p => p.IsActive)
                .ExecuteUpdateAsync(s => s.SetProperty(p => p.IsActive, false));

            var policy = new OrientationPolicy
            {
                FileName = file.FileName,
                StoredFileName = storedFileName,
                FilePath = Path.Combine("policies", storedFileName),
                IsActive = true,
                UploadedByEmployeeId = null
            };

            await _context.Tbl_OrientationPolicies.AddAsync(policy);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Policy uploaded successfully. It is now the active policy.", fileName = policy.FileName });
        }

        // Endpoint 2: For any employee to view/download the current active policy
        [HttpGet("current-orientation")]
        [Authorize] // Any authenticated user can view the policy
        public async Task<IActionResult> GetCurrentOrientationPolicy()
        {
            var activePolicy = await _context.Tbl_OrientationPolicies
                .FirstOrDefaultAsync(p => p.IsActive);

            if (activePolicy == null)
                return NotFound("No active orientation policy found.");

            var physicalPath = Path.Combine(_env.WebRootPath, activePolicy.FilePath);
            if (!System.IO.File.Exists(physicalPath))
                return NotFound("Policy file not found on server.");

            var memory = new MemoryStream();
            await using (var stream = new FileStream(physicalPath, FileMode.Open))
            {
                await stream.CopyToAsync(memory);
            }
            memory.Position = 0;

            return File(memory, "application/pdf", activePolicy.FileName);
        }

        // Endpoint 3: For an employee to accept the policy
        [HttpPost("accept-orientation")]
        [Authorize]
        public async Task<IActionResult> AcceptOrientationPolicy()
        {
            var employeeId = User.FindFirstValue("EmployeeId");

            if (string.IsNullOrEmpty(employeeId))
                return Unauthorized();

            var employee = await _context.Employees
                .FirstOrDefaultAsync(e => e.ID.ToString() == employeeId);

            if (employee == null)
                return Unauthorized();

            var activePolicy = await _context.Tbl_OrientationPolicies
                .FirstOrDefaultAsync(p => p.IsActive);

            if (activePolicy == null)
                return BadRequest("No active policy to accept.");

            var alreadyAccepted = await _context.Tbl_PolicyAcceptances
                .AnyAsync(pa => pa.EmployeeId == employee.ID && pa.OrientationPolicyId == activePolicy.Id);

            if (alreadyAccepted)
                return BadRequest("Policy has already been accepted.");

            var acceptance = new PolicyAcceptance
            {
                EmployeeId = employee.ID,
                OrientationPolicyId = activePolicy.Id,
                AcceptedAt = DateTime.UtcNow
            };

            await _context.Tbl_PolicyAcceptances.AddAsync(acceptance);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Policy accepted successfully." });
        }

        // Endpoint 4: For Admin/HR to view the acceptance status of all employees
        [HttpGet("acceptance-status")]
        [Authorize(Roles = "Admin,HR")]
        public async Task<IActionResult> GetAcceptanceStatus()
        {
            var activePolicy = await _context.Tbl_OrientationPolicies.FirstOrDefaultAsync(p => p.IsActive);
            if (activePolicy == null)
                // It's better to return an empty list than a 404 if no policy exists
                return Ok(new List<object>());

            var allEmployees = await _context.Employees
                .Select(e => new { e.ID, e.FirstName, e.LastName, e.EmployeeCode })
                .ToListAsync();

            var acceptedEmployeeIds = await _context.Tbl_PolicyAcceptances
                .Where(pa => pa.OrientationPolicyId == activePolicy.Id)
                .ToDictionaryAsync(pa => pa.EmployeeId, pa => pa.AcceptedAt);

            var statusList = allEmployees.Select(e => new
            {
                EmployeeId = e.ID,
                EmployeeCode = e.EmployeeCode,
                FullName = $"{e.FirstName} {e.LastName}",
                HasAccepted = acceptedEmployeeIds.ContainsKey(e.ID),
                AcceptedAt = acceptedEmployeeIds.ContainsKey(e.ID) ? acceptedEmployeeIds[e.ID] : (DateTime?)null
            }).ToList();

            return Ok(statusList);
        }

        // Endpoint 5: For the logged-in employee to check their own status
        [HttpGet("my-policy-status")]
        [Authorize]
        public async Task<IActionResult> GetMyPolicyStatus()
        {
            var employeeId = User.FindFirstValue("EmployeeId");

            if (string.IsNullOrEmpty(employeeId))
                return Unauthorized();

            var employee = await _context.Employees
                .FirstOrDefaultAsync(e => e.ID.ToString() == employeeId);

            if (employee == null)
                return Unauthorized();

            var activePolicy = await _context.Tbl_OrientationPolicies
                .FirstOrDefaultAsync(p => p.IsActive);

            // If no policy exists, inform the frontend
            if (activePolicy == null)
            {
                return Ok(new { policyExists = false, accepted = false });
            }

            var acceptance = await _context.Tbl_PolicyAcceptances
                .FirstOrDefaultAsync(x => x.EmployeeId == employee.ID && x.OrientationPolicyId == activePolicy.Id);

            return Ok(new
            {
                policyExists = true,
                accepted = acceptance != null,
                acceptedDate = acceptance?.AcceptedAt
            });
        }
    }

}

