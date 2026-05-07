using PayrollManagementAPI.DTO.AccessControl;

namespace PayrollManagementAPI.Services.AccessControl
{
    public interface IAccessControlService
    {
        Task<List<AccessControlDto>> GetPermissionsByRoleAsync(string roleId);
        Task UpdatePermissionsAsync(string roleId, List<AccessControlDto> permissions);
    }
}
