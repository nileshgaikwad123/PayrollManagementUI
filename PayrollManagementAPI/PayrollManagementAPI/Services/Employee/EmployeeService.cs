using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using PayrollManagementAPI.Data;
using PayrollManagementAPI.DTO.Employee;
using PayrollManagementAPI.DTO.EmployeePFDetails;
using PayrollManagementAPI.DTO.EmployeeTDSDetails;
using PayrollManagementAPI.Model;
using PayrollManagementAPI.Repository;
using PayrollManagementAPI.Services.Gratuity;
using System.Security.Claims;

namespace PayrollManagementAPI.Services.Employee
{
    public class EmployeeService : IEmployeeService
    {
        private readonly IRepositories<PayrollManagementAPI.Model.Employee> _employeeRepository;
        private readonly ApplicationDBContext _context;
        private readonly ILogger<EmployeeService> _logger;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IGratuityService _gratuityService;


        public EmployeeService(
            IRepositories<PayrollManagementAPI.Model.Employee> employeeRepository,
            ApplicationDBContext context,
            ILogger<EmployeeService> logger,
            UserManager<ApplicationUser> userManager,
            IGratuityService gratuityService
            )
        {
            _employeeRepository = employeeRepository;
            _context = context;
            _logger = logger;
            _userManager = userManager;
            _gratuityService = gratuityService;
        }

        public async Task<IEnumerable<EmployeeDetailDto>> GetAllEmployeesAsync(ClaimsPrincipal user)
        {
            _ = int.TryParse(user.FindFirstValue("EmployeeId"), out var currentEmployeeId);
            var currentUserRole = user.FindFirstValue(ClaimTypes.Role);
            _ = int.TryParse(user.FindFirstValue("DepartmentID"), out var currentUserDeptId);

            _logger.LogInformation(
                "Fetching employees for UserID: {UserId}, Role: {UserRole}, DepartmentID: {UserDeptId}",
                currentEmployeeId, currentUserRole, currentUserDeptId);

            var query = _context.Employees
                .Include(e => e.WorkLocation)
                .Include(e => e.Level)
                .Include(e => e.Department)
                .Include(e => e.Designation)
                .Include(e => e.Level)
                .Include(e => e.ReportingToManager)
                .Where(e => e.IsDeleted == false);

            if (currentUserRole == "Admin")
            {
                _logger.LogInformation("User is Admin. Fetching all employees.");
            }
            else if (currentUserRole == "HR")
            {
                _logger.LogInformation("User is HR. Fetching employees for their DepartmentID: {DepartmentId}", currentUserDeptId);
                query = query.Where(e => e.DepartmentID == currentUserDeptId);
            }
            else
            {
                _logger.LogInformation("User is an Employee. Fetching only their own record.");
                query = query.Where(e => e.ID == currentEmployeeId);
            }

            var employees = await query.ToListAsync();

            var employeeDtos = new List<EmployeeDetailDto>();

            foreach (var e in employees)
            {
                string role = "";
                if (!string.IsNullOrEmpty(e.EmailAddress))
                {
                    var appUser = await _userManager.FindByEmailAsync(e.EmailAddress);
                    if (appUser != null)
                    {
                        var roles = await _userManager.GetRolesAsync(appUser);
                        role = roles.FirstOrDefault();
                    }
                }

                employeeDtos.Add(new EmployeeDetailDto
                {
                    ID = e.ID,
                    EmployeeCode = e.EmployeeCode,
                    FirstName = e.FirstName,
                    MiddleName = e.MiddleName,
                    LastName = e.LastName,
                    EmailAddress = e.EmailAddress,
                    MobileNumber = e.MobileNumber,
                    DateOfBirth = e.DateOfBirth,
                    DateOfJoining = e.DateOfJoining,
                    Gender = e.Gender,
                    PresentAddress = e.PresentAddress,
                    WorkLocationID = e.WorkLocationID,
                    DepartmentID = e.DepartmentID,
                    DesignationID = e.DesignationID,
                    IsActive = e.IsActive,
                    IsDeleted = e.IsDeleted,
                    WorkLocationName = e.WorkLocation?.LocationName,
                    DepartmentName = e.Department?.DepartmentName,
                    DesignationName = e.Designation?.DesignationName,
                    LevelID = e.LevelID,
                    LevelName = e.Level?.LevelName,
                    ReportingTo = e.ReportingTo,
                    ReportingToName = e.ReportingToManager != null ? $"{e.ReportingToManager.FirstName} {e.ReportingToManager.MiddleName} {e.ReportingToManager.LastName}" : "N/A",
                    Role = role
                });
            }

            return employeeDtos;
        }

        public async Task<EmployeeDetailDto> GetEmployeeByIdAsync(int id)
        {
            _logger.LogInformation("Fetching employee by ID: {EmployeeId}", id);
            var emp = await _context.Employees
                .Include(e => e.WorkLocation)
                .Include(e => e.Department)
                .Include(e => e.Designation)
                .Include(e => e.Level)
                .Include(e => e.ReportingToManager)
                .FirstOrDefaultAsync(e => e.ID == id && e.IsDeleted == false);

            if (emp == null)
            {
                _logger.LogWarning("Employee with ID: {EmployeeId} not found or is inactive.", id);
                return null;
            }

            string role = "";
            var user = await _userManager.FindByEmailAsync(emp.EmailAddress);
            if (user != null)
            {
                var roles = await _userManager.GetRolesAsync(user);
                role = roles.FirstOrDefault();
            }

            return new EmployeeDetailDto
            {
                ID = emp.ID,
                EmployeeCode = emp.EmployeeCode,
                FirstName = emp.FirstName,
                MiddleName = emp.MiddleName,
                LastName = emp.LastName,
                EmailAddress = emp.EmailAddress,
                MobileNumber = emp.MobileNumber,
                DateOfBirth = emp.DateOfBirth,
                DateOfJoining = emp.DateOfJoining,
                Gender = emp.Gender,
                PresentAddress = emp.PresentAddress,
                WorkLocationID = emp.WorkLocationID,
                WorkLocationName = emp.WorkLocation?.LocationName,
                DepartmentID = emp.DepartmentID,
                DepartmentName = emp.Department?.DepartmentName,
                DesignationID = emp.DesignationID,
                DesignationName = emp.Designation?.DesignationName,
                ReportingTo = emp.ReportingTo,
                LevelID = emp.LevelID,
                LevelName = emp.Level?.LevelName,
                ReportingToName = emp.ReportingToManager != null ? $"{emp.ReportingToManager.FirstName} {emp.ReportingToManager.LastName}" : "N/A",
                Role = role,
                IsActive = emp.IsActive,
                IsDeleted = emp.IsDeleted
            };
        }

        public async Task<EmployeeFullDetailDto> GetEmployeeFullDetailsByIdAsync(int id)
        {
            _logger.LogInformation("Fetching full details for EmployeeID: {EmployeeId}", id);

            var employeeDetails = await _context.Employees
                .Where(e => e.ID == id && e.IsDeleted == false)
                .Select(e => new EmployeeFullDetailDto
                {
                    ID = e.ID,
                    EmployeeCode = e.EmployeeCode,
                    FirstName = e.FirstName,
                    MiddleName = e.MiddleName,
                    LastName = e.LastName,
                    EmailAddress = e.EmailAddress,
                    MobileNumber = e.MobileNumber,
                    DateOfBirth = e.DateOfBirth,
                    DateOfJoining = e.DateOfJoining,
                    Gender = e.Gender,
                    IsActive = e.IsActive,
                    WorkLocationName = e.WorkLocation.LocationName,
                    DepartmentName = e.Department.DepartmentName,
                    DesignationName = e.Designation.DesignationName,
                    LevelID = e.LevelID,
                    LevelName = e.Level != null ? e.Level.LevelName : null,
                    ReportingToName = e.ReportingToManager != null ? $"{e.ReportingToManager.FirstName} {e.ReportingToManager.LastName}" : "N/A",

                    // Project related one-to-one entities
                    StatutoryDetails = _context.Tb_EmployeeStatutoryDetails
                        .Where(s => s.EmployeeID == e.ID && !s.IsDeleted)
                        .Select(s => new ViewStatutoryDetailsDto
                        {
                            AadhaarNumber = s.AadhaarNumber,
                            PANNumber = s.PANNumber,
                            UANNo = s.UANNo,
                            PFNo = s.PFNo,
                            ESINo = s.ESINo
                        }).FirstOrDefault(),

                    BankDetails = _context.EmployeeBankDetails
                        .Where(b => b.EmployeeID == e.ID && !b.IsDeleted)
                        .Select(b => new ViewBankDetailsDto
                        {
                            BeneficiaryName = b.BeneficiaryName,
                            BankName = b.BankName,
                            AccountNumber = b.AccountNumber,
                            IFSCCode = b.IFSCCode
                        }).FirstOrDefault(),

                    Documents = _context.Tb_EmployeeDocuments
                        .Where(d => d.EmployeeID == e.ID && !d.IsDeleted)
                        .Select(d => new ViewDocumentDto
                        {
                            Id = d.ID,
                            DocumentName = d.DocumentName,
                            FilePath = d.FilePath,
                            UploadedDate = d.UploadedDate
                        }).ToList(),

                    PFDetails = _context.EmployeePFDetails
                       .Where(p => p.EmployeeID == e.ID && !p.IsDeleted)
                       .Select(p => new ViewPFDetailsDto
                       {
                           PFDeductionPercentage = p.PFDeductionPercentage,
                           IsCappedAt15k = p.IsCappedAt15k
                       }).FirstOrDefault(),

                    TDSDetails = _context.EmployeeTDSDetails
                      .Where(t => t.EmployeeID == e.ID && !t.IsDeleted)
                      .Select(t => new ViewTDSDetailsDto
                      {
                          TDSAmount = t.TDSAmount
                      }).FirstOrDefault()
                })
                       .FirstOrDefaultAsync();

            if (employeeDetails == null)
            {
                _logger.LogWarning("Full details not found for EmployeeID: {EmployeeId}", id);
            }

            return employeeDetails;
        }

        public async Task<EmployeeDetailDto> UpdateEmployeeAsync(int id, UpdateEmployeeDto updateDto)
        {
            _logger.LogInformation("Attempting to update employee with ID: {EmployeeId}", id);
            var employeeToUpdate = await _context.Employees
                .FirstOrDefaultAsync(e => e.ID == id && e.IsDeleted == false);

            if (employeeToUpdate == null)
            {
                return null;
            }

            employeeToUpdate.EmployeeCode = updateDto.EmployeeCode;
            employeeToUpdate.FirstName = updateDto.FirstName;
            employeeToUpdate.MiddleName = updateDto.MiddleName;
            employeeToUpdate.LastName = updateDto.LastName;
            if (updateDto.DateOfBirth.HasValue)
            {
                employeeToUpdate.DateOfBirth = DateTime.SpecifyKind(updateDto.DateOfBirth.Value, DateTimeKind.Unspecified);
            }
            else
            {
                employeeToUpdate.DateOfBirth = null;
            }
            employeeToUpdate.Gender = updateDto.Gender;
            employeeToUpdate.MobileNumber = updateDto.MobileNumber;
            employeeToUpdate.PresentAddress = updateDto.PresentAddress;
            employeeToUpdate.WorkLocationID = updateDto.WorkLocationID;
            employeeToUpdate.DepartmentID = updateDto.DepartmentID;
            employeeToUpdate.DesignationID = updateDto.DesignationID;
            employeeToUpdate.LevelID = updateDto.LevelID;
            employeeToUpdate.ReportingTo = updateDto.ReportingTo;
            if (updateDto.DateOfLeaving.HasValue)
            {
                employeeToUpdate.DateOfLeaving = DateTime.SpecifyKind(updateDto.DateOfLeaving.Value, DateTimeKind.Unspecified);
            }
            else
            {
                if (updateDto.IsActive) employeeToUpdate.DateOfLeaving = null;
            }
            employeeToUpdate.IsActive = updateDto.IsActive;

            if (!string.IsNullOrEmpty(updateDto.Role))
            {
                var user = await _userManager.FindByEmailAsync(employeeToUpdate.EmailAddress);

                if (user != null)
                {
                    var currentRoles = await _userManager.GetRolesAsync(user);
                    var currentRole = currentRoles.FirstOrDefault();

                    if (currentRole != updateDto.Role)
                    {
                        if (!string.IsNullOrEmpty(currentRole))
                        {
                            await _userManager.RemoveFromRoleAsync(user, currentRole);
                        }

                        await _userManager.AddToRoleAsync(user, updateDto.Role);
                        _logger.LogInformation("Updated Role for user {Email} from {Old} to {New}", employeeToUpdate.EmailAddress, currentRole, updateDto.Role);
                    }
                }
            }


            await _employeeRepository.Update(employeeToUpdate);
            await _gratuityService.UpdateGratuityForSingleEmployee(id);
            return await GetEmployeeByIdAsync(id);
        }

        public async Task<EmployeeDetailDto> GetEmployeeByCodeAsync(string employeeCode)
        {
            _logger.LogInformation("Fetching employee by Code: {EmployeeCode}", employeeCode);
            if (string.IsNullOrWhiteSpace(employeeCode))
                return null;

            var emp = await _context.Employees
                .Include(e => e.WorkLocation)
                .Include(e => e.Department)
                .Include(e => e.Designation)
                .Include(e => e.Level)
                .Include(e => e.ReportingToManager)
                .FirstOrDefaultAsync(e => e.EmployeeCode == employeeCode && e.IsDeleted == false);

            if (emp == null)
            {
                _logger.LogWarning("Employee with Code: {EmployeeCode} not found or is inactive.", employeeCode);
                return null;
            }

            return new EmployeeDetailDto
            {
                ID = emp.ID,
                EmployeeCode = emp.EmployeeCode,
                FirstName = emp.FirstName,
                MiddleName = emp.MiddleName,
                LastName = emp.LastName,
                EmailAddress = emp.EmailAddress,
                MobileNumber = emp.MobileNumber,
                DateOfBirth = emp.DateOfBirth,
                DateOfJoining = emp.DateOfJoining,
                Gender = emp.Gender,
                WorkLocationID = emp.WorkLocationID,
                WorkLocationName = emp.WorkLocation?.LocationName,
                DepartmentID = emp.DepartmentID,
                DepartmentName = emp.Department?.DepartmentName,
                DesignationID = emp.DesignationID,
                DesignationName = emp.Designation?.DesignationName,
                LevelID = emp.LevelID,
                LevelName = emp.Level?.LevelName,
                ReportingTo = emp.ReportingTo,
                ReportingToName = emp.ReportingToManager != null ? $"{emp.ReportingToManager.FirstName} {emp.ReportingToManager.LastName}" : "N/A",
                IsActive = emp.IsActive,
                IsDeleted = emp.IsDeleted
            };
        }

        public async Task<bool> DeleteEmployeeAsync(int id)
        {
            _logger.LogInformation("Attempting to soft delete employee with ID: {EmployeeId} and all related data.", id);

            await using var transaction = await _context.Database.BeginTransactionAsync();

            try
            {
                var employeeToDelete = await _context.Employees
                    .Include(e => e.ApplicationUser)
                    .FirstOrDefaultAsync(e => e.ID == id);

                if (employeeToDelete == null || employeeToDelete.IsDeleted)
                {
                    _logger.LogWarning("Soft delete failed. Employee with ID: {EmployeeId} not found or already deleted.", id);
                    await transaction.RollbackAsync();
                    return false;
                }

                employeeToDelete.IsActive = false;
                employeeToDelete.IsDeleted = true;
                employeeToDelete.DateOfLeaving = DateTime.UtcNow;

                if (employeeToDelete.ApplicationUser != null)
                {
                    var user = await _userManager.FindByIdAsync(employeeToDelete.ApplicationUser.Id);
                    if (user != null)
                    {
                        await _userManager.SetLockoutEnabledAsync(user, true);
                        await _userManager.SetLockoutEndDateAsync(user, DateTimeOffset.MaxValue);
                        _logger.LogInformation("Locked out ApplicationUser for EmployeeID: {EmployeeId}", id);
                    }
                }

                var bankDetails = await _context.EmployeeBankDetails
                    .Where(b => b.EmployeeID == id && !b.IsDeleted)
                    .ToListAsync();
                foreach (var detail in bankDetails)
                {
                    detail.IsDeleted = true;
                }
                _logger.LogInformation("Marked {Count} bank details as deleted for EmployeeID: {EmployeeId}", bankDetails.Count, id);

                var statutoryDetails = await _context.Tb_EmployeeStatutoryDetails
                    .Where(s => s.EmployeeID == id && !s.IsDeleted)
                    .ToListAsync();
                foreach (var detail in statutoryDetails)
                {
                    detail.IsDeleted = true;
                }
                _logger.LogInformation("Marked {Count} statutory details as deleted for EmployeeID: {EmployeeId}", statutoryDetails.Count, id);

                var documents = await _context.Tb_EmployeeDocuments
                    .Where(d => d.EmployeeID == id && !d.IsDeleted)
                    .ToListAsync();
                foreach (var doc in documents)
                {
                    doc.IsDeleted = true;
                }
                _logger.LogInformation("Marked {Count} documents as deleted for EmployeeID: {EmployeeId}", documents.Count, id);

                await _context.SaveChangesAsync();

                await transaction.CommitAsync();

                _logger.LogInformation("Successfully soft deleted employee with ID: {EmployeeId} and all related data.", id);
                return true;
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "An error occurred during the cascading soft delete for EmployeeID: {EmployeeId}. Rolling back transaction.", id);
                await transaction.RollbackAsync();
                return false;
            }
        }

        public async Task<IEnumerable<EmployeeSelectionDto>> GetEmployeeSelectionListAsync()
        {
            var employees = await _context.Employees
                .Include(e => e.WorkLocation)
                .Include(e => e.Level)
                .Where(e => e.IsActive && !e.IsDeleted)
                .Select(e => new {
                    Employee = e,
                    PFDetail = _context.EmployeePFDetails
                                       .Where(p => p.EmployeeID == e.ID && !p.IsDeleted)
                                       .FirstOrDefault(),

                    TDSDetail = _context.EmployeeTDSDetails
                                .Where(t => t.EmployeeID == e.ID && !t.IsDeleted)
                                .FirstOrDefault()
                })
                .ToListAsync();

            return employees.Select(e => new EmployeeSelectionDto
            {
                Id = e.Employee.ID,
                FullName = $"{e.Employee.FirstName} {e.Employee.MiddleName} {e.Employee.LastName} ({e.Employee.EmployeeCode})",
                EmpName = $"{e.Employee.FirstName} {e.Employee.MiddleName} {e.Employee.LastName}",
                Gender = e.Employee.Gender,
                PFDeductionPercentage = e.PFDetail?.PFDeductionPercentage ?? 12.0m,
                State = e.Employee.WorkLocation?.State,
                IsCappedAt15k = e.PFDetail?.IsCappedAt15k ?? false,
                TDSAmount = e.TDSDetail?.TDSAmount ?? 0m,

                LevelID = e.Employee.LevelID,
                LevelName = e.Employee.Level != null ? e.Employee.Level.LevelName : null,
                LevelOrder = e.Employee.Level != null ? e.Employee.Level.LevelOrder : null
            })
            .OrderBy(e => e.FullName)
            .ToList();
        }

        public async Task<IEnumerable<EmployeeSelectionDto>> GetEmployeesByRoleAsync(string role)
        {
            var usersInRole = await _userManager.GetUsersInRoleAsync(role);

            var employeeIds = usersInRole
                .Where(u => u.EmployeeId > 0)
                .Select(u => u.EmployeeId)
                .ToList();

            var rawEmployees = await _context.Employees
                .Where(e => employeeIds.Contains(e.ID) && e.IsActive && !e.IsDeleted)
                .Select(e => new
                {
                    e.ID,
                    e.FirstName,
                    e.MiddleName,
                    e.LastName,
                    e.EmployeeCode
                })
                .ToListAsync();

            return rawEmployees
                .Select(e => new EmployeeSelectionDto
                {
                    Id = e.ID,
                    FullName = $"{e.FirstName} {e.MiddleName} {e.LastName} ({e.EmployeeCode})"
                })
                .OrderBy(e => e.FullName)
                .ToList();
        }

        public async Task<IEnumerable<EmployeeSelectionDto>> GetEmployeesByRoleAndDepartmentAsync(string role, int departmentId)
        {
            _logger.LogInformation("Fetching employees with Role '{Role}' in DepartmentID '{DepartmentId}'", role, departmentId);

            var usersInRole = await _userManager.GetUsersInRoleAsync(role);

            if (!usersInRole.Any())
            {
                _logger.LogWarning("No users found with the role '{Role}'", role);
                return new List<EmployeeSelectionDto>();
            }

            var employeeIdsInRole = usersInRole
                .Where(u => u.EmployeeId > 0)
                .Select(u => u.EmployeeId)
                .ToList();

            var employeesFromDb = await _context.Employees
                .Where(e => employeeIdsInRole.Contains(e.ID) &&
                            e.DepartmentID == departmentId &&
                            e.IsActive && !e.IsDeleted)
                .Select(e => new
                {
                    e.ID,
                    e.FirstName,
                    e.MiddleName,
                    e.LastName,
                    e.EmployeeCode
                })
                .ToListAsync();

            var employees = employeesFromDb
                .Select(e => new EmployeeSelectionDto
                {
                    Id = e.ID,
                    FullName = $"{e.FirstName} {e.MiddleName} {e.LastName} ({e.EmployeeCode})"
                })
                .OrderBy(e => e.FullName)
                .ToList();

            _logger.LogInformation("Found {Count} employees matching the criteria.", employees.Count);

            return employees;
        }

        public async Task<bool> SetEmployeeReportingAsync(SetReportingDto dto)
        {
            var employee = await _context.Employees
                .FirstOrDefaultAsync(e => e.ID == dto.EmployeeId && !e.IsDeleted);

            if (employee == null)
                return false;

            employee.ReportingTo = dto.ReportingToId;

            await _context.SaveChangesAsync();

            return true;
        }

    }
}