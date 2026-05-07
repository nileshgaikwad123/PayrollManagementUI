using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PayrollManagementAPI.DTO.AccessControl;
using PayrollManagementAPI.Services.AccessControl;

namespace PayrollManagementAPI.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "Admin")]
    public class AccessControlController : ControllerBase
    {
        private readonly IAccessControlService _accessControlService;

        public AccessControlController(IAccessControlService accessControlService)
        {
            _accessControlService = accessControlService;
        }

        [HttpGet("{roleId}")]
        public async Task<IActionResult> GetPermissionsByRole(string roleId)
        {
            var permissions = await _accessControlService.GetPermissionsByRoleAsync(roleId);
            return Ok(permissions);
        }

        [HttpPost("{roleId}")]
        public async Task<IActionResult> UpdatePermissions(string roleId, [FromBody] List<AccessControlDto> permissions)
        {
            if (permissions == null || !permissions.Any())
            {
                return BadRequest("Permissions list cannot be empty.");
            }

            await _accessControlService.UpdatePermissionsAsync(roleId, permissions);
            return Ok(new { message = "Permissions updated successfully." });
        }
    }
}
