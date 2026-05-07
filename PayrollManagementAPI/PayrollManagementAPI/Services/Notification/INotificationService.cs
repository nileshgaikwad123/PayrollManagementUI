
using PayrollManagementAPI.Model;

namespace PayrollManagementAPI.Services.Notification
{
    public interface INotificationService
    {
        Task CreateNotificationAsync(int employeeId, string message);
        Task<List<Notifications>> GetNotificationsForUserAsync(int employeeId);
        Task MarkAllAsReadAsync(int employeeId);
        Task<bool> MarkAsReadAsync(int notificationId, int employeeId);
    }
}
