using AnonymityAPI.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Http.Features;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using PayrollManagementAPI.Data;
using PayrollManagementAPI.Hubs;
using PayrollManagementAPI.Model;
using PayrollManagementAPI.Repository;
using PayrollManagementAPI.Services;
using PayrollManagementAPI.Services.AccessControl;
using PayrollManagementAPI.Services.Advance;
using PayrollManagementAPI.Services.Attendance;
using PayrollManagementAPI.Services.Auth;
using PayrollManagementAPI.Services.Bonus;
using PayrollManagementAPI.Services.CompanyProfile;
using PayrollManagementAPI.Services.ComplianceReports;
using PayrollManagementAPI.Services.Department;
using PayrollManagementAPI.Services.Designation;
using PayrollManagementAPI.Services.Email;
using PayrollManagementAPI.Services.Employee;
using PayrollManagementAPI.Services.EmployeeBankDetails;
using PayrollManagementAPI.Services.EmployeeDocument;
using PayrollManagementAPI.Services.EmployeeDocuments;
using PayrollManagementAPI.Services.EmployeePFDetails;
using PayrollManagementAPI.Services.EmployeeReport;
using PayrollManagementAPI.Services.EmployeeStatutoryDetails;
using PayrollManagementAPI.Services.EmployeeTDSDetails;
using PayrollManagementAPI.Services.ExpenseClaim;
using PayrollManagementAPI.Services.ExpenseType;
using PayrollManagementAPI.Services.Form16;
using PayrollManagementAPI.Services.FullandFinal;
using PayrollManagementAPI.Services.Gratuity;
using PayrollManagementAPI.Services.Holiday;
using PayrollManagementAPI.Services.Leave;
using PayrollManagementAPI.Services.LeaveEncashment;
using PayrollManagementAPI.Services.LeaveManagement;
using PayrollManagementAPI.Services.LeaveType;
using PayrollManagementAPI.Services.Loan;
using PayrollManagementAPI.Services.Level;
using PayrollManagementAPI.Services.LoanApplication;
using PayrollManagementAPI.Services.LoanMaster;
using PayrollManagementAPI.Services.Notification;
using PayrollManagementAPI.Services.OutdoorDuty;
using PayrollManagementAPI.Services.PayrollProcessing;
using PayrollManagementAPI.Services.PaySlip;
using PayrollManagementAPI.Services.ProfessionalTaxSlab;
using PayrollManagementAPI.Services.Role;
using PayrollManagementAPI.Services.SalaryComponent;
using PayrollManagementAPI.Services.SalarySetting;
using PayrollManagementAPI.Services.SalaryStructure;
using PayrollManagementAPI.Services.Shift;
using PayrollManagementAPI.Services.StatutorySetting;
using PayrollManagementAPI.Services.Tax;
using PayrollManagementAPI.Services.TaxAndCompliance;
using PayrollManagementAPI.Services.TaxCalculation;
using PayrollManagementAPI.Services.TaxDeclarationService;
using PayrollManagementAPI.Services.Worklocation;
using PayrollManagementAPI.Services.WorkLocation;
using Swashbuckle.AspNetCore.Filters;
using System.Text;
using System.Text.Json.Serialization;
using PayrollManagementAPI.Services.WeeklyOff;

var builder = WebApplication.CreateBuilder(args);

builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 268435456;
});

//builder.Services.AddControllers();

builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = ReferenceHandler.IgnoreCycles;
    });

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddHttpContextAccessor();

builder.Services.AddDbContext<ApplicationDBContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddIdentity<ApplicationUser, IdentityRole>(options =>
{
    options.User.RequireUniqueEmail = true;
    options.Password.RequiredLength = 6;
    options.Password.RequireDigit = false;
    options.Password.RequireNonAlphanumeric = false;
    options.Password.RequireUppercase = false;
    options.Password.RequireLowercase = false;
})
    .AddEntityFrameworkStores<ApplicationDBContext>()
    .AddDefaultTokenProviders();

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]))
    };

    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];

            var path = context.HttpContext.Request.Path;
            if (!string.IsNullOrEmpty(accessToken) &&
                (path.StartsWithSegments("/notificationHub")))
            {
                context.Token = accessToken;
            }
            return Task.CompletedTask;
        }
    };
});

builder.Services.AddSwaggerGen(options =>
{
    options.AddSecurityDefinition("oauth2", new OpenApiSecurityScheme
    {
        Description = "Standard Authorization header using the Bearer scheme (\"bearer {token}\")",
        In = ParameterLocation.Header,
        Name = "Authorization",
        Type = SecuritySchemeType.ApiKey
    });
    options.OperationFilter<SecurityRequirementsOperationFilter>();
});




builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp", policy =>
    {
        policy.WithOrigins("http://localhost:5173", "https://payroll.ncspms.in", "http://payroll.ncspms.in", "http://biometric.ncspms.in", "https://biometric.ncspms.in")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

//builder.Services.Configure<SmtpSettings>(builder.Configuration.GetSection("SmtpSettings"));
//builder.Services.AddScoped<IEmailService, EmailService>();

builder.Services.Configure<SmtpSettings>(builder.Configuration.GetSection("SmtpSettings"));
builder.Services.AddTransient<IEmailService, EmailService>();


builder.Services.AddScoped(typeof(IRepositories<>), typeof(Repositories<>));
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IRoleService, RoleService>();
builder.Services.AddScoped<IEmployeeService, EmployeeService>();
builder.Services.AddScoped<IWorkLocationService, WorkLocationService>();
builder.Services.AddScoped<IDepartmentService, DepartmentService>();
builder.Services.AddScoped<IDesignationService, DesignationService>();
builder.Services.AddScoped<IEmployeeBankDetailsService, EmployeeBankDetailsService>();
builder.Services.AddScoped<IEmployeePFDetailsService, EmployeePFDetailsService>();
builder.Services.AddScoped<IEmployeeTDSService, EmployeeTDSService>();
builder.Services.AddScoped<ILeaveService, LeaveService>();
builder.Services.AddScoped<ILeaveTypeService, LeaveTypeService>();
builder.Services.AddScoped<ILeaveManagementService, LeaveManagementService>();
builder.Services.AddScoped<IExpenseTypeService, ExpenseTypeService>();
builder.Services.AddScoped<IEmployeeStatutoryDetailsService, EmployeeStatutoryDetailsService>();
builder.Services.AddScoped<IEmployeeDocumentService, EmployeeDocumentService>();
builder.Services.AddScoped<IShiftService, ShiftService>();
builder.Services.AddScoped<ISalaryComponentService, SalaryComponentService>();
builder.Services.AddScoped<IStatutorySettingService, StatutorySettingService>();
builder.Services.AddScoped<ISalaryStructureService, SalaryStructureService>();
builder.Services.AddScoped<IAccessControlService, AccessControlService>();
builder.Services.AddScoped<ILoanApplicationService, LoanApplicationService>();
builder.Services.AddScoped<ILoanMasterService, LoanMasterService>();
builder.Services.AddScoped<IAttendanceService, AttendanceService>();
builder.Services.AddHostedService<AttendanceBackgroundWorker>();
builder.Services.AddScoped<ITaxAndComplianceService, TaxAndComplianceService>();
builder.Services.AddScoped<IProfessionalTaxSlabService, ProfessionalTaxSlabService>();
builder.Services.AddScoped<IExpenseClaimService, ExpenseClaimService>();
builder.Services.AddScoped<IOutdoorDutyService, OutdoorDutyService>();
builder.Services.AddScoped<IPayrollProcessingService, PayrollProcessingService>();
builder.Services.AddScoped<IAdvanceService, AdvanceService>();
builder.Services.AddScoped<IPayslipService, PayslipService>();

builder.Services.AddSignalR();
builder.Services.AddSingleton<IUserConnectionService, UserConnectionService>();
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddHostedService<NotificationCleanupService>();
builder.Services.AddScoped<INotificationHelper, NotificationHelper>();
builder.Services.AddScoped<IHolidayService, HolidayService>();
builder.Services.AddScoped<ICompanyProfileService, CompanyProfileService>();
builder.Services.AddScoped<ITaxDeclarationService, TaxDeclarationService>();
builder.Services.AddScoped<ISalarySettingService, SalarySettingService>();
builder.Services.AddScoped<IComplianceReportService, ComplianceReportService>();
builder.Services.AddScoped<IBonusService, BonusService>();
builder.Services.AddScoped<IEmployeeReportService, EmployeeReportService>();
builder.Services.AddScoped<IForm16Service, Form16Service>();
builder.Services.AddScoped<ITaxCalculationService, TaxCalculationService>();
builder.Services.AddScoped<ILeaveEncashmentService, LeaveEncashmentService>();
builder.Services.AddScoped<IGratuityService, GratuityService>();
builder.Services.AddScoped<IFnFService,FnFService>();
builder.Services.AddScoped<ILevelService, LevelService>();
builder.Services.AddScoped<IWeeklyOffService, WeeklyOffService>();



var app = builder.Build();


using (var scope = app.Services.CreateScope())
{
    var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();
    var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();

    string[] roleNames = { "Admin", "HR", "Employee" };
    foreach (var roleName in roleNames)
    {
        if (!await roleManager.RoleExistsAsync(roleName))
        {
            await roleManager.CreateAsync(new IdentityRole(roleName));
        }
    }
    var adminEmail = "eminenceadmin@gmail.com";
    if (await userManager.FindByEmailAsync(adminEmail) == null)
    {
        var adminEmployee = new PayrollManagementAPI.Model.Employee
        {
            EmployeeCode = "SYS_ADMIN",
            FirstName = "System",
            LastName = "Admin",
            EmailAddress = adminEmail,
            MobileNumber = "0000000000",
            DateOfJoining = DateTime.UtcNow,
            IsActive = true

        };

        var adminUser = new ApplicationUser
        {
            UserName = adminEmail,
            Email = adminEmail,
            EmailConfirmed = true,
            Employee = adminEmployee
        };

        var result = await userManager.CreateAsync(adminUser, "Eminence@123"); 

        if (result.Succeeded)
        {
            await userManager.AddToRoleAsync(adminUser, "Admin");
        }
    }
}

app.UseSwagger();
app.UseSwaggerUI();

app.UseStaticFiles();
//app.UseHttpsRedirection();
app.UseCors("AllowReactApp");

app.UseWhen(context =>
    context.Request.Path.StartsWithSegments("/iclock"),
    appBuilder => { }
);

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

app.MapHub<NotificationHub>("/notificationHub");

app.Run();