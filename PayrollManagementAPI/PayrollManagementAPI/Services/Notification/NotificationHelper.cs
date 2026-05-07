using Microsoft.AspNetCore.SignalR;
using PayrollManagementAPI.Data;
using PayrollManagementAPI.Hubs;

namespace PayrollManagementAPI.Services.Notification
{
    public interface INotificationHelper
    {
        Task SendManagerNotificationAsync(int employeeId, string actionMessage);
    }

    public class NotificationHelper : INotificationHelper
    {
        private readonly ApplicationDBContext _context;
        private readonly INotificationService _notificationService;
        private readonly IUserConnectionService _userConnectionService;
        private readonly IHubContext<NotificationHub> _hubContext;

        public NotificationHelper(
            ApplicationDBContext context,
            INotificationService notificationService,
            IUserConnectionService userConnectionService,
            IHubContext<NotificationHub> hubContext)
        {
            _context = context;
            _notificationService = notificationService;
            _userConnectionService = userConnectionService;
            _hubContext = hubContext;
        }

        public async Task SendManagerNotificationAsync(int employeeId, string actionMessage)
        {
            var employee = await _context.Employees.FindAsync(employeeId);
            if (employee == null || !employee.ReportingTo.HasValue)
            {
                return;
            }

            var managerId = employee.ReportingTo.Value;
            var message = $"'{employee.FirstName} {employee.LastName}' has updated their {actionMessage}.";

            await _notificationService.CreateNotificationAsync(managerId, message);

            var managerConnectionId = _userConnectionService.GetUserConnection(managerId);
            if (!string.IsNullOrEmpty(managerConnectionId))
            {
                await _hubContext.Clients.Client(managerConnectionId).SendAsync("ReceiveNotification", message);
            }
        }
    }
}
