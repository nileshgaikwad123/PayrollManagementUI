using Microsoft.EntityFrameworkCore;
using PayrollManagementAPI.Data;
using PayrollManagementAPI.DTO.AccessControl;

namespace PayrollManagementAPI.Services.AccessControl
{
    public class AccessControlService : IAccessControlService
    {
        private readonly ApplicationDBContext _context;
        private static readonly List<string> FormNames = new List<string>
        {
            // Main Menu
            "Dashboard",
            "Employee",
            "Attendance",
            "LeaveManagement",
            "LeaveAdmin",
            "OutDoorDuty",
            
            // Master Menu
            "AccessControl",
            "BasicMasters",
            "LeaveMasters",
            "ExpenseType",
            "LoanTypeMaster",
            "SalaryComponent",
            "StatutorySettings",
            "ProfessionalTaxSlabs",
            "Holidays",
            "CompanyProfiles",
            "SalarySettings",
            "TaxSlabs",
            
            // Payroll Menu
            "SalaryStructure",
            "Payroll",
            "LeaveEncashment",
            "Gratuity",
            "TaxCompliance",
            "Payslips",
            "BankTransfers",
            "InvestmentDeclaration",
             "Form16",
            
            // Management Menu
            "LoansAndAdvances",
            "Advances",
            "ExpenseClaims",
            "BonusAndOvertime",
            "FnFManager",
            "Records",
            
            // Reports & Admin Menu
            "Reports",
            "AuditLogs",
            "MultiLocation"
        };

        public AccessControlService(ApplicationDBContext context)
        {
            _context = context;
        }

        public async Task<List<AccessControlDto>> GetPermissionsByRoleAsync(string roleId)
        {
            var existingPermissions = await _context.Tbl_AccessControls
                .Where(p => p.RoleId == roleId)
                .ToListAsync();

            var result = new List<AccessControlDto>();

            foreach (var formName in FormNames)
            {
                var permission = existingPermissions.FirstOrDefault(p => p.FormName == formName);
                if (permission != null)
                {
                    result.Add(new AccessControlDto
                    {
                        Id = permission.Id,
                        RoleId = permission.RoleId,
                        FormName = permission.FormName,
                        CanView = permission.CanView,
                        CanAdd = permission.CanAdd,
                        CanEdit = permission.CanEdit,
                        CanDelete = permission.CanDelete
                    });
                }
                else
                {
                    result.Add(new AccessControlDto
                    {
                        RoleId = roleId,
                        FormName = formName,
                        CanView = false,
                        CanAdd = false,
                        CanEdit = false,
                        CanDelete = false
                    });
                }
            }
            return result;
        }

        public async Task UpdatePermissionsAsync(string roleId, List<AccessControlDto> permissions)
        {
            var existingPermissions = await _context.Tbl_AccessControls
                .Where(p => p.RoleId == roleId)
                .ToListAsync();

            _context.Tbl_AccessControls.RemoveRange(existingPermissions);

            var newPermissions = permissions.Select(p => new Model.AccessControl
            {
                RoleId = roleId,
                FormName = p.FormName,
                CanView = p.CanView,
                CanAdd = p.CanAdd,
                CanEdit = p.CanEdit,
                CanDelete = p.CanDelete
            });

            await _context.Tbl_AccessControls.AddRangeAsync(newPermissions);
            await _context.SaveChangesAsync();
        }
    }
}
