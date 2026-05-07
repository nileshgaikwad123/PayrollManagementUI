using PayrollManagementAPI.DTO;
using PayrollManagementAPI.Model;

namespace PayrollManagementAPI.Services.FullandFinal
{
    public interface IFnFService
    {
        Task<FnFPreviewResponse> CalculatePreview(FnFPreviewRequest req);

        Task<FnFSettlement> Finalize(FnFSettlement settlement);
    }
}
