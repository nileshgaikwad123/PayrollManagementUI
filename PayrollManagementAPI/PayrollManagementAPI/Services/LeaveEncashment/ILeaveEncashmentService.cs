namespace PayrollManagementAPI.Services.LeaveEncashment
{
    public interface ILeaveEncashmentService
    {
        Task<IEnumerable<LeaveEncashmentViewModel>> GetLeaveEncashmentsAsync(int financialYear);
        Task<Model.LeaveEncashment> ProcessLeaveEncashmentForEmployeeAsync(int employeeId, int financialYear);

        Task<object> ProcessLeaveEncashmentForYearAsync(int financialYear);

        Task<LeaveEncashmentViewModel> GetMyLeaveEncashmentAsync(int employeeId, int financialYear);

    }
}
