import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import {
  X,
  Loader2,
  User,
  FileText,
  Landmark,
  FileUp,
  Download,
  Paperclip,
} from "lucide-react";
import {
  getEmployeeFullDetails,
  type EmployeeFullDetail,
  type ViewDocument,
} from "./Services/EmployeeService";
import { downloadDocument } from "./Services/EmployeeDocumentService";

interface ViewEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  employeeId: number | null;
}

const DetailItem: React.FC<{ label: string; value?: string | null }> = ({
  label,
  value,
}) => (
  <div>
    <p className="text-xs font-medium text-gray-500">{label}</p>
    <p className="text-sm text-gray-800">{value || "N/A"}</p>
  </div>
);

const ViewEmployeeModal: React.FC<ViewEmployeeModalProps> = ({
  isOpen,
  onClose,
  employeeId,
}) => {
  const [employee, setEmployee] = useState<EmployeeFullDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (isOpen && employeeId) {
      const fetchData = async () => {
        setIsLoading(true);
        try {
          const data = await getEmployeeFullDetails(employeeId);
          setEmployee(data);
        } catch {
          toast.error("Failed to load employee details.");
          onClose();
        } finally {
          setIsLoading(false);
        }
      };
      fetchData();
    }
  }, [isOpen, employeeId, onClose]);

  const handleDownloadDocument = async (doc: ViewDocument) => {
    try {
      const blob = await downloadDocument(doc.id);
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      const extension = doc.filePath.split(".").pop();
      const downloadFileName = extension
        ? `${doc.documentName}.${extension}`
        : doc.documentName;
      link.setAttribute("download", downloadFileName);
      document.body.appendChild(link);
      link.click();
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Failed to download document.";
      toast.error(msg);
    }
  };

   const formatFullName = (
    firstName: string,
    middleName: string | undefined | null,
    lastName: string
  ) => {
    return [firstName, middleName, lastName]
      .filter((part) => part && part !== "null" && part.trim() !== "")
      .join(" ");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-transparent backdrop-brightness-70 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center border-b p-4">
          <h2 className="text-xl font-semibold text-gray-800">
            Employee Details
          </h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100"
          >
            <X size={24} />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-6">
          {isLoading ? (
            <div className="flex justify-center items-center h-96">
              <Loader2 className="animate-spin" size={32} />
            </div>
          ) : employee ? (
            <>
              {/* Personal Details Section */}
              <div className="border rounded-lg p-4">
                <h3 className="flex items-center gap-2 font-semibold text-gray-700 mb-4">
                  <User size={18} /> Personal Information
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="col-span-full flex items-center gap-4">
                    <div className="text-lg font-bold">
                      {formatFullName(
                        employee.firstName,
                        employee.middleName,
                        employee.lastName
                      )}
                    </div>
                    <span
                      className={`px-2 py-1 text-xs font-semibold rounded-full ${
                        employee.isActive
                          ? "bg-green-100 text-green-800"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {employee.isActive ? "Active" : "Inactive"}
                    </span>
                  </div>
                  <DetailItem
                    label="Employee Code"
                    value={employee.employeeCode}
                  />
                  <DetailItem
                    label="Email Address"
                    value={employee.emailAddress}
                  />
                  <DetailItem
                    label="Mobile Number"
                    value={employee.mobileNumber}
                  />
                  <DetailItem
                    label="Date of Birth"
                    value={
                      employee.dateOfBirth
                        ? new Date(employee.dateOfBirth).toLocaleDateString()
                        : "N/A"
                    }
                  />
                  <DetailItem
                    label="Date of Joining"
                    value={
                      employee.dateOfJoining
                        ? new Date(employee.dateOfJoining).toLocaleDateString()
                        : "N/A"
                    }
                  />
                  <DetailItem label="Gender" value={employee.gender} />
                  <DetailItem
                    label="Work Location"
                    value={employee.workLocationName}
                  />
                  <DetailItem
                    label="Department"
                    value={employee.departmentName}
                  />
                  <DetailItem
                    label="Designation"
                    value={employee.designationName}
                  />
                  <DetailItem
                    label="Reporting To"
                    value={employee.reportingToName}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Statutory Details Section */}
                <div className="border rounded-lg p-4">
                  <h3 className="flex items-center gap-2 font-semibold text-gray-700 mb-4">
                    <FileText size={18} /> Statutory Details
                  </h3>
                  {employee.statutoryDetails ? (
                    <div className="space-y-3">
                      <DetailItem
                        label="Aadhaar Number"
                        value={employee.statutoryDetails.aadhaarNumber}
                      />
                      <DetailItem
                        label="PAN Number"
                        value={employee.statutoryDetails.panNumber}
                      />
                      <DetailItem
                        label="UAN Number"
                        value={employee.statutoryDetails.uanNo}
                      />
                      <DetailItem
                        label="PF Number"
                        value={employee.statutoryDetails.pfNo}
                      />
                      <DetailItem
                        label="ESI Number"
                        value={employee.statutoryDetails.esiNo}
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Not provided.</p>
                  )}
                </div>

                {/* Bank Details Section */}
                <div className="border rounded-lg p-4">
                  <h3 className="flex items-center gap-2 font-semibold text-gray-700 mb-4">
                    <Landmark size={18} /> Bank Details
                  </h3>
                  {employee.bankDetails ? (
                    <div className="space-y-3">
                      <DetailItem
                        label="Beneficiary Name"
                        value={employee.bankDetails.beneficiaryName}
                      />
                      <DetailItem
                        label="Bank Name"
                        value={employee.bankDetails.bankName}
                      />
                      <DetailItem
                        label="Account Number"
                        value={employee.bankDetails.accountNumber}
                      />
                      <DetailItem
                        label="IFSC Code"
                        value={employee.bankDetails.ifscCode}
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Not provided.</p>
                  )}
                </div>
              </div>

              {/* Documents Section */}
              <div className="border rounded-lg p-4">
                <h3 className="flex items-center gap-2 font-semibold text-gray-700 mb-4">
                  <FileUp size={18} /> Documents
                </h3>
                {employee.documents.length > 0 ? (
                  <ul className="space-y-2">
                    {employee.documents.map((doc) => (
                      <li
                        key={doc.id}
                        className="flex justify-between items-center p-2 border rounded-md bg-gray-50"
                      >
                        <div className="flex items-center gap-3">
                          <Paperclip className="h-5 w-5 text-gray-500" />
                          <p className="font-medium text-gray-800">
                            {doc.documentName}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDownloadDocument(doc)}
                          className="p-2 text-gray-500 hover:text-blue-600"
                          title="Download"
                        >
                          <Download size={18} />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-500">
                    No documents uploaded.
                  </p>
                )}
              </div>
                
              {/* PF Calculation Details Section */}
               <div className="border rounded-lg p-4">
                  <h3 className="flex items-center gap-2 font-semibold text-gray-700 mb-4">
                    <Landmark size={18} /> PF Calculation Details
                  </h3>
                  {employee.pfDetails ? (
                    <div className="grid grid-cols-2 gap-4">
                      <DetailItem
                        label="Deduction Percentage"
                        value={`${employee.pfDetails.pfDeductionPercentage}%`}
                      />
                      <DetailItem
                        label="Capped at ₹15,000"
                        value={employee.pfDetails.isCappedAt15k ? "Yes" : "No"}
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Not provided.</p>
                  )}
                </div>

                {/* <div className="bg-white border rounded-lg p-4 shadow-sm">
                  <h3 className="flex items-center gap-2 font-semibold text-gray-700 mb-4 border-b pb-2">
                    <IndianRupee size={18} className="text-red-600" /> TDS Details
                  </h3>
                  {employee.tdsDetails ? (
                    <div className="grid grid-cols-1 gap-4">
                      <DetailItem
                        label="Monthly TDS Deduction"
                        value={`₹ ${employee.tdsDetails.tdsAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`}
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">No TDS deduction configured.</p>
                  )}
                </div> */}
            </>
          ) : (
            <p className="text-center text-gray-500 py-10">
              Employee details could not be loaded.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ViewEmployeeModal;
