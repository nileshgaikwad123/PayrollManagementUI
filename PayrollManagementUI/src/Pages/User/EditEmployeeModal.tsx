// src/components/EmployeeMaster/EditEmployeeModal.tsx
import React, { useState, useEffect, useCallback, useRef } from "react";
import { toast } from "sonner";
import {
  User,
  FileText,
  Landmark,
  FileUp,
  X,
  Trash2,
  Download,
  Loader2,
  Paperclip,
  Edit3,
  Check,
  Percent,
  IndianRupee,
} from "lucide-react";

import {
  getDepartments,
  getDesignations,
  getEmployeesByRole,
  getRoles,
  getWorkLocations,
  type EmployeeSelectItem,
  type MasterDataItem,
  type Role,
} from "../../Services/MasterDataService";

import {
  getEmployeeById,
  updateEmployee,
  type UpdateEmployeePayload,
  type EmployeeDetail,
  getEmployeesByRoleAndDepartment,
} from "./Services/EmployeeService";
import {
  getStatutoryDetailsByEmployeeId,
  updateStatutoryDetails,
  type StatutoryDetails,
  type UpdateStatutoryPayload,
} from "./Services/EmployeeStatutoryService";
import {
  getDocumentsByEmployeeId,
  uploadDocument,
  deleteDocument,
  type EmployeeDocument,
  downloadDocument,
  updateDocumentName,
} from "./Services/EmployeeDocumentService";
import {
  getBankDetailsByEmployeeId,
  createBankDetails,
  updateBankDetails,
  type BankDetails,
} from "./Services/EmployeeBankService";
import {
  getPFDetailsByEmployeeId,
  upsertPFDetails,
  type PFDetails,
} from "./Services/EmployeePFService";
import { useUserRole } from "../../hooks/useUserRole";
import { getTDSDetailsByEmployeeId, upsertTDSDetails, type TDSDetails } from "./Services/EmployeeTDSService";

const formatDateForInput = (dateString?: string) => {
  if (!dateString) return "";
  return dateString.substring(0, 10);
};

interface EditEmployeeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  employeeId: number | null;  
}

type Tab = "personal" | "statutory" | "documents" | "bank" | "pfCalculation"  | "tds";

type PersonalDetailsState = Partial<
  Omit<EmployeeDetail, "dateOfBirth"  | "dateOfLeaving"> & { dateOfBirth: string; dateOfLeaving?: string; role?: string }
>;

const EditEmployeeModal: React.FC<EditEmployeeModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  employeeId,
}) => {
   const userRole = useUserRole();
   const canEditEmployeeCode = userRole === 'Admin' || userRole === 'HR';
  const [activeTab, setActiveTab] = useState<Tab>("personal");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [fileInputKey, setFileInputKey] = useState(Date.now());
  const [personalDetails, setPersonalDetails] = useState<PersonalDetailsState>(
    {}
  );
  const [statutoryDetails, setStatutoryDetails] = useState<
    Partial<StatutoryDetails>
  >({});
  const [bankDetails, setBankDetails] = useState<Partial<BankDetails>>({});
  const [documents, setDocuments] = useState<EmployeeDocument[]>([]);
  const [pfDetails, setPfDetails] = useState<Partial<PFDetails>>({});
  const [tdsDetails, setTdsDetails] = useState<Partial<TDSDetails>>({});

  const [newDocumentName, setNewDocumentName] = useState("");
  const [newDocumentFile, setNewDocumentFile] = useState<File | null>(null);

  const [workLocations, setWorkLocations] = useState<MasterDataItem[]>([]);
  const [departments, setDepartments] = useState<MasterDataItem[]>([]);
  const [designations, setDesignations] = useState<MasterDataItem[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);

  const [reportingManagers, setReportingManagers] = useState<
    EmployeeSelectItem[]
  >([]);
  const [reportingToLabel, setReportingToLabel] = useState("Reporting To");

  const [editingDocId, setEditingDocId] = useState<number | null>(null);
  const [editingDocName, setEditingDocName] = useState<string>("");
  const editInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editingDocId !== null && editInputRef.current) {
      editInputRef.current.focus();
    }
  }, [editingDocId]);

  const MAX_FILE_SIZE_MB = 1;
  const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
  const ALLOWED_FILE_TYPES = [".jpg", ".jpeg", ".png", ".pdf"];

  const fetchAllData = useCallback(async () => {
    if (!employeeId) return;
    setIsLoading(true);
    try {
      const [
        personal,
        statutory,
        bank,
        docs,
        pf,
        tds,
        locations,
        depts,
        desigs,
        rolesData,
      ] = await Promise.all([
        getEmployeeById(employeeId),
        getStatutoryDetailsByEmployeeId(employeeId),
        getBankDetailsByEmployeeId(employeeId),
        getDocumentsByEmployeeId(employeeId),
        getPFDetailsByEmployeeId(employeeId),
        getTDSDetailsByEmployeeId(employeeId),
        getWorkLocations(),
        getDepartments(),
        getDesignations(),
        getRoles(),
      ]);

      setPersonalDetails({
        ...personal,
        dateOfBirth: formatDateForInput(personal.dateOfBirth),
         dateOfLeaving: personal.dateOfLeaving ? formatDateForInput(personal.dateOfLeaving) : "",
        role: personal.role || "",
      });
      setStatutoryDetails(statutory || { employeeID: employeeId });
      setBankDetails(bank || { employeeID: employeeId });
      setDocuments(docs);
      setPfDetails(pf || { employeeID: employeeId });
      setTdsDetails(tds || { employeeID: employeeId, tdsAmount: 0 });
      setWorkLocations(locations);
      setDepartments(depts);
      setDesignations(desigs);
      setRoles(rolesData);
    } catch {
      toast.error("Failed to load employee data.");
      onClose();
    } finally {
      setIsLoading(false);
    }
  }, [employeeId, onClose]);

  useEffect(() => {
    if (isOpen && employeeId) {
      fetchAllData();
      setActiveTab("personal");
    }
  }, [isOpen, employeeId, fetchAllData]);

   useEffect(() => {
    const fetchManagers = async () => {
      const { role, departmentID } = personalDetails;

      if (!role || !departmentID) {
        setReportingManagers([]);
        setReportingToLabel("Reporting To");
        return;
      }

      try {
        let managers: EmployeeSelectItem[] = [];

        if (role === "Employee") {
          setReportingToLabel("Reporting To (HR)");
          managers = await getEmployeesByRoleAndDepartment("HR", Number(departmentID));
        
        } else if (role === "HR") {
          setReportingToLabel("Reporting To (Admin)");
          managers = await getEmployeesByRole("Admin");
        
        } else {
          setReportingToLabel("Reporting To");
        }

        setReportingManagers(managers);

      } catch (error) {
        console.error("Failed to fetch reporting managers", error);
        toast.error("Failed to load list of available managers.");
      }
    };

    if (isOpen && !isLoading) {
      fetchManagers();
    }
  }, [isOpen, isLoading, personalDetails.role, personalDetails.departmentID, personalDetails]); 

  if (!isOpen) return null;

  const handlePersonalChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value, type } = e.target;
    const isCheckbox = type === "checkbox";
    const checkedValue = (e.target as HTMLInputElement).checked;

    setPersonalDetails((prev) => {
      const updated = { ...prev, [name]: isCheckbox ? checkedValue : value };

      if (name === "role" && value !== prev.role) {
        // updated.reportingTo = null; // Uncomment if you want to force re-selection
      }
      return updated;
    });
  };

  const handleStatutoryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setStatutoryDetails((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleBankChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBankDetails((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSavePersonal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId) return;
    setIsSaving(true);
    try {
      const payload: UpdateEmployeePayload = {
         employeeCode: personalDetails.employeeCode || "",
        firstName: personalDetails.firstName!,
        middleName: personalDetails.middleName || undefined, 
        lastName: personalDetails.lastName!,
        dateOfBirth: personalDetails.dateOfBirth!,
        gender: personalDetails.gender!,
        mobileNumber: personalDetails.mobileNumber!,
        presentAddress: personalDetails.presentAddress!,
        workLocationID: Number(personalDetails.workLocationID),
        departmentID: Number(personalDetails.departmentID),
        designationID: Number(personalDetails.designationID),
        reportingTo: personalDetails.reportingTo
          ? Number(personalDetails.reportingTo)
          : null,
        isActive: personalDetails.isActive || false,
         dateOfLeaving: personalDetails.dateOfLeaving || null,
        role: personalDetails.role,
      };
      await updateEmployee(employeeId, payload);
      toast.success("Personal details updated successfully.");
      onSuccess();
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to update personal details.";
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveStatutory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId) return;
    setIsSaving(true);
    try {
      const payload: UpdateStatutoryPayload = {
        aadhaarNumber: statutoryDetails.aadhaarNumber!,
        panNumber: statutoryDetails.panNumber!,
        uanNo: statutoryDetails.uanNo,
        pfNo: statutoryDetails.pfNo,
        esiNo: statutoryDetails.esiNo,
      };
      await updateStatutoryDetails(employeeId, payload);
      toast.success("Statutory details updated successfully.");
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to update statutory details.";
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId) return;
    setIsSaving(true);
    try {
      if (bankDetails.id) {
        const updatePayload = {
          beneficiaryName: bankDetails.beneficiaryName,
          bankName: bankDetails.bankName,
          accountNumber: bankDetails.accountNumber,
          ifscCode: bankDetails.ifscCode,
        };

        await updateBankDetails(
          bankDetails.id,
          updatePayload as Omit<BankDetails, "id" | "employeeID">
        );

        toast.success("Bank details updated successfully.");
      } else {
        const createPayload = {
          beneficiaryName: bankDetails.beneficiaryName,
          bankName: bankDetails.bankName,
          accountNumber: bankDetails.accountNumber,
          ifscCode: bankDetails.ifscCode,
          employeeID: employeeId,
        };

        await createBankDetails(createPayload as Omit<BankDetails, "id">);

        const newDetails = await getBankDetailsByEmployeeId(employeeId);
        if (newDetails) {
          setBankDetails(newDetails);
        }

        toast.success("Bank details saved successfully.");
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to save bank details.";
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // const handlePfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  //   setPfDetails((prev) => ({
  //     ...prev,
  //     [e.target.name]: e.target.value,
  //   }));
  // };

  const handlePfChange = (e: React.ChangeEvent<HTMLInputElement>) => {
  const { name, value, type, checked } = e.target;
  setPfDetails((prev) => ({
    ...prev,
    [name]: type === "checkbox" ? checked : value,
  }));
  };

    const handleTdsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTdsDetails((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };


  const handleSavePf = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId || pfDetails.pfDeductionPercentage === undefined) {
      toast.error("PF Deduction percentage is required.");
      return;
    }
    setIsSaving(true);
    try {
      const payload = {
        employeeID: employeeId,
        pfDeductionPercentage: Number(pfDetails.pfDeductionPercentage),
        isCappedAt15k: !!pfDetails.isCappedAt15k,
      };
      await upsertPFDetails(payload);
      toast.success("PF details saved successfully.");
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to save PF details.";
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

   const handleSaveTds = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!employeeId) return;
  setIsSaving(true);
  try {
    await upsertTDSDetails({
      employeeID: employeeId,
      tdsAmount: Number(tdsDetails.tdsAmount || 0),
    });
    toast.success("TDS details saved successfully.");
  } catch (error: unknown) { 
    const errorMessage =
      error instanceof Error ? error.message : "Failed to save TDS details.";
    toast.error(errorMessage);
  } finally {
    setIsSaving(false);
  }
};


  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files ? e.target.files[0] : null;

    if (!file) {
      setNewDocumentFile(null);
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      toast.error(`File is too large. Maximum size is ${MAX_FILE_SIZE_MB} MB.`);
      e.target.value = "";
      setNewDocumentFile(null);
      return;
    }

    setNewDocumentFile(file);
  };

  const handleUploadDocument = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeId || !newDocumentFile || !newDocumentName) {
      toast.warning("Please provide both document name and a file.");
      return;
    }
    setIsSaving(true);
    try {
      const formData = new FormData();
      formData.append("employeeID", String(employeeId));
      formData.append("documentName", newDocumentName);
      formData.append("file", newDocumentFile);

      await uploadDocument(formData);
      toast.success("Document uploaded successfully.");
      setNewDocumentName("");
      setNewDocumentFile(null);
      setFileInputKey(Date.now());
      const docs = await getDocumentsByEmployeeId(employeeId);
      setDocuments(docs);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to upload document.";
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteDocument = async (docId: number) => {
    if (
      !employeeId ||
      !window.confirm("Are you sure you want to delete this document?")
    )
      return;
    try {
      await deleteDocument(docId);
      toast.success("Document deleted successfully.");
      setDocuments((docs) => docs.filter((d) => d.id !== docId));
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to delete document.";
      toast.error(errorMessage);
    }
  };

  const handleDownloadDocument = async (doc: EmployeeDocument) => {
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
      let errorMessage =
        "An unexpected error occurred while downloading the document.";
      if (error instanceof Error) {
        errorMessage = error.message;
      }
      toast.error(errorMessage);
    }
  };

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center h-96">
          <Loader2 className="animate-spin" size={32} />
        </div>
      );
    }
    switch (activeTab) {
      case "personal":
        return (
          <form
            onSubmit={handleSavePersonal}
            className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <InputField
              label="Employee Code (Biometric User ID)"
              placeholder="ex. EMP001, BIO123, etc."
              name="employeeCode"
              value={personalDetails.employeeCode || ""}
              onChange={handlePersonalChange}
               disabled={!canEditEmployeeCode} 
            />
            <InputField
              label="First Name"
              name="firstName"
              value={personalDetails.firstName || ""}
              onChange={handlePersonalChange}
              required
            />
             <InputField
              label="Middle Name"
              name="middleName"
              value={personalDetails.middleName || ""}
              onChange={handlePersonalChange}
            />
            <InputField
              label="Last Name"
              name="lastName"
              value={personalDetails.lastName || ""}
              onChange={handlePersonalChange}
              required
            />
            <InputField
              label="Date of Birth"
              name="dateOfBirth"
              type="date"
              value={personalDetails.dateOfBirth || ""}
              onChange={handlePersonalChange}
            />
            <SelectField
              label="Gender"
              name="gender"
              value={personalDetails.gender || ""}
              onChange={handlePersonalChange}
            >
              <option value="">Select gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </SelectField>
            <InputField
              label="Mobile Number"
              name="mobileNumber"
              value={personalDetails.mobileNumber || ""}
              onChange={handlePersonalChange}
              required
            />
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Present Address
              </label>
              <textarea
                name="presentAddress"
                value={personalDetails.presentAddress || ""}
                onChange={handlePersonalChange}
                rows={2}
                className="w-full p-2 border border-gray-300 rounded-md"
              />
            </div>
            <SelectField
              label="Work Location"
              name="workLocationID"
              value={personalDetails.workLocationID || ""}
              onChange={handlePersonalChange}
              required
            >
              <option value="">Select plant</option>
              {workLocations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </SelectField>
            <SelectField
              label="Department"
              name="departmentID"
              value={personalDetails.departmentID || ""}
              onChange={handlePersonalChange}
              required
            >
              <option value="">Select department</option>
              {departments.map((dept) => (
                <option key={dept.id} value={dept.id}>
                  {dept.name}
                </option>
              ))}
            </SelectField>
            <SelectField
              label="Designation"
              name="designationID"
              value={personalDetails.designationID || ""}
              onChange={handlePersonalChange}
              required
            >
              <option value="">Select designation</option>
              {designations.map((desig) => (
                <option key={desig.id} value={desig.id}>
                  {desig.name}
                </option>
              ))}
            </SelectField>

            <SelectField
              label="Role"
              name="role"
              value={personalDetails.role || ""}
              onChange={handlePersonalChange}
              required
            >
              <option value="">Select role</option>
              {roles.map((role) => (
                <option key={role.id} value={role.name}>
                  {role.name}
                </option>
              ))}
            </SelectField>

            {/* Reporting To Dropdown */}
            <SelectField
              label={reportingToLabel}
              name="reportingTo"
              value={personalDetails.reportingTo || ""}
              onChange={handlePersonalChange}
            >
              <option value="">Select Reporting Manager</option>
              {reportingManagers
                .filter((mgr) => mgr.id !== employeeId)
                .map((mgr) => (
                  <option key={mgr.id} value={mgr.id}>
                    {mgr.fullName}
                  </option>
                ))}
            </SelectField>
            
              <InputField
              label="Date of Leaving"
              name="dateOfLeaving"
              type="date"
              value={personalDetails.dateOfLeaving || ""}
              onChange={handlePersonalChange}
              // Optional: You can make it red to indicate it's for resignation
              className="w-full p-2 border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-red-500"
            />

            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isActive"
                id="isActive"
                checked={personalDetails.isActive || false}
                onChange={handlePersonalChange}
                className="h-4 w-4 rounded"
              />
              <label htmlFor="isActive">Is Active</label>
            </div>
            <SaveChangesButton isSaving={isSaving} />
          </form>
        );
      case "statutory":
        return (
          <form
            onSubmit={handleSaveStatutory}
            className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <InputField
              label="Aadhaar Number"
              name="aadhaarNumber"
              placeholder="Enter aadhar number"
              value={statutoryDetails.aadhaarNumber || ""}
              onChange={handleStatutoryChange}
              required
            />
            <InputField
              label="PAN Number"
              name="panNumber"
              placeholder="ABCDE1234F"
              value={statutoryDetails.panNumber || ""}
              onChange={handleStatutoryChange}
              required
            />
            <InputField
              label="UAN Number"
              name="uanNo"
              placeholder="Enter UAN number"
              value={statutoryDetails.uanNo || ""}
              onChange={handleStatutoryChange}
            />
            <InputField
              label="PF Number"
              name="pfNo"
              placeholder="Enter PF number"
              value={statutoryDetails.pfNo || ""}
              onChange={handleStatutoryChange}
            />
            <InputField
              label="ESI Number"
              name="esiNo"
              placeholder="Enter ESI number"
              value={statutoryDetails.esiNo || ""}
              onChange={handleStatutoryChange}
            />
            <SaveChangesButton isSaving={isSaving} />
          </form>
        );
      case "documents":
        return (
          <div className="p-6">
            <form
              onSubmit={handleUploadDocument}
              className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 border-b pb-6"
            >
              <InputField
                label="New Document Name"
                name="newDocumentName"
                placeholder="Enter document name"
                value={newDocumentName}
                onChange={(e) => setNewDocumentName(e.target.value)}
                required
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  File{" "}
                  <span className="text-red-400">
                    {" "}
                    (Max {MAX_FILE_SIZE_MB} MB){" "}
                  </span>
                </label>
                <div className="flex items-center gap-4">
                  <label
                    htmlFor="file-upload"
                    className="relative cursor-pointer rounded-md bg-white font-semibold text-blue-600 hover:text-blue-500 border border-gray-300 px-4 py-2 text-sm shadow-sm hover:bg-gray-50 transition-colors"
                  >
                    <span>Choose File</span>
                    <input
                      id="file-upload"
                      key={fileInputKey}
                      name="file-upload"
                      type="file"
                      className="sr-only"
                      onChange={handleFileChange}
                      accept={ALLOWED_FILE_TYPES.join(",")}
                      required
                    />
                  </label>

                  <span className="text-sm text-gray-600 truncate">
                    {newDocumentFile ? newDocumentFile.name : "No file chosen"}
                  </span>
                </div>
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="flex items-center gap-2 bg-blue-600 text-white font-semibold px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-blue-400 transition-colors"
                >
                  {isSaving ? (
                    <Loader2 className="animate-spin" size={18} />
                  ) : (
                    <FileUp size={18} />
                  )}{" "}
                  Upload
                </button>
              </div>
            </form>
            <h3 className="font-semibold mb-4">Uploaded Documents</h3>
            <ul className="space-y-2">
              {documents.length > 0 ? (
                documents.map((doc) => (
                  <li
                    key={doc.id}
                    className="flex justify-between items-center p-3 border rounded-md bg-gray-50"
                  >
                    {editingDocId === doc.id ? (
                      <div className="flex items-center gap-2 grow">
                        <Paperclip className="h-5 w-5 text-gray-500 shrink-0" />
                        <input
                          ref={editInputRef}
                          type="text"
                          value={editingDocName}
                          onChange={(e) => setEditingDocName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") handleSaveName(doc.id);
                            if (e.key === "Escape") handleCancelEdit();
                          }}
                          className="w-full p-1 border border-blue-500 rounded-md shadow-sm"
                        />
                        <button
                          onClick={() => handleSaveName(doc.id)}
                          className="p-2 text-green-600 hover:bg-green-100 rounded-full"
                        >
                          <Check size={18} />
                        </button>
                        <button
                          onClick={handleCancelEdit}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-full"
                        >
                          <X size={18} />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-center gap-3">
                          <Paperclip className="h-5 w-5 text-gray-500" />
                          <div>
                            <p className="font-medium text-gray-800">
                              {doc.documentName}
                            </p>
                            <p className="text-xs text-gray-500">
                              Uploaded on:{" "}
                              {new Date(doc.uploadedDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditClick(doc)}
                            className="p-2 text-gray-500 hover:text-green-600"
                            title="Edit Name"
                          >
                            <Edit3 size={18} />
                          </button>
                          <button
                            onClick={() => handleDownloadDocument(doc)}
                            className="p-2 text-gray-500 hover:text-blue-600"
                            title="Download"
                          >
                            <Download size={18} />
                          </button>
                          <button
                            onClick={() => handleDeleteDocument(doc.id)}
                            className="p-2 text-gray-500 hover:text-red-600"
                            title="Delete"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </>
                    )}
                  </li>
                ))
              ) : (
                <p className="text-gray-500">No documents uploaded yet.</p>
              )}
            </ul>
          </div>
        );

      case "bank":
        return (
          <form
            onSubmit={handleSaveBank}
            className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <InputField
              label="Beneficiary Name"
              name="beneficiaryName"
              placeholder="Add Beneficiary Name"
              value={bankDetails.beneficiaryName || ""}
              onChange={handleBankChange}
              required
            />
            <InputField
              label="Bank Name"
              name="bankName"
              placeholder="Add Bank Name"
              value={bankDetails.bankName || ""}
              onChange={handleBankChange}
              required
            />
            <InputField
              label="Account Number"
              name="accountNumber"
              placeholder="Add Account Number"
              value={bankDetails.accountNumber || ""}
              onChange={handleBankChange}
              required
            />
            <InputField
              label="IFSC Code"
              name="ifscCode"
              placeholder="Add IFSC Code"
              value={bankDetails.ifscCode || ""}
              onChange={handleBankChange}
              required
            />
            <SaveChangesButton isSaving={isSaving} />
          </form>
        );

      case "pfCalculation":
        return (
          <form
            onSubmit={handleSavePf}
            className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              label="PF Deduction (%)"
              name="pfDeductionPercentage"
              type="number"
              placeholder="e.g., 12.00"
              value={pfDetails.pfDeductionPercentage || ""}
              onChange={handlePfChange}
              required
              step="0.01"
              min="0"
              max="100"
            />
            </div>

            <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
        <div className="flex items-start gap-3">
          <div className="flex items-center h-5">
            <input
              id="isCappedAt15k"
              name="isCappedAt15k"
              type="checkbox"
              checked={pfDetails.isCappedAt15k || false}
              onChange={handlePfChange}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded cursor-pointer"
            />
          </div>
          <div className="text-sm">
            <label htmlFor="isCappedAt15k" className="font-medium text-gray-700 cursor-pointer">
              Limit PF Deduction to ₹15,000 Wage Ceiling
            </label>
            <p className="text-gray-500">
              If enabled, PF will be calculated on a maximum salary of ₹15,000, 
              even if the Gross/Basic salary is higher.
            </p>
          </div>
        </div>
      </div>

            <SaveChangesButton isSaving={isSaving} />
          </form>
        );
      case "tds":
        return (
          <form onSubmit={handleSaveTds} className="p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              label="Monthly TDS Amount (₹)"
              name="tdsAmount"
              type="number"
              placeholder="0.00"
              value={tdsDetails.tdsAmount ?? ""}
              onChange={handleTdsChange}
              required
              min="0"
            />
            <div className="md:col-span-2">
              <p className="text-xs text-gray-500 italic">
                * This fixed amount will be deducted as TDS during monthly payroll processing.
              </p>
            </div>
            <SaveChangesButton isSaving={isSaving} />
          </form>
        );
      default:
        return null;
    }
  };

  const handleEditClick = (doc: EmployeeDocument) => {
    setEditingDocId(doc.id);
    setEditingDocName(doc.documentName);
  };

  const handleCancelEdit = () => {
    setEditingDocId(null);
    setEditingDocName("");
  };

  const handleSaveName = async (docId: number) => {
    if (!editingDocName.trim()) {
      toast.error("Document name cannot be empty.");
      return;
    }
    try {
      await updateDocumentName(docId, editingDocName);
      toast.success("Document name updated.");

      setDocuments((docs) =>
        docs.map((d) =>
          d.id === docId ? { ...d, documentName: editingDocName } : d
        )
      );

      handleCancelEdit();
    } catch (error: unknown) {
      const msg =
        error instanceof Error ? error.message : "Failed to save name.";
      toast.error(msg);
    }
  };

  return (
    <div className="fixed inset-0 bg-transparent backdrop-brightness-70 flex justify-center items-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        <div className="flex justify-between items-center border-b p-4">
          <h2 className="text-xl font-semibold text-gray-800">Edit Employee</h2>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100"
          >
            <X size={24} />
          </button>
        </div>

        <div className="flex border-b">
          <TabButton
            icon={<User size={18} />}
            label="Personal"
            tabName="personal"
            activeTab={activeTab}
            onClick={setActiveTab}
          />
          <TabButton
            icon={<FileText size={18} />}
            label="Statutory"
            tabName="statutory"
            activeTab={activeTab}
            onClick={setActiveTab}
          />
          <TabButton
            icon={<FileUp size={18} />}
            label="Documents"
            tabName="documents"
            activeTab={activeTab}
            onClick={setActiveTab}
          />
          <TabButton
            icon={<Landmark size={18} />}
            label="Bank Details"
            tabName="bank"
            activeTab={activeTab}
            onClick={setActiveTab}
          />

          {(userRole === 'Admin' || userRole === 'HR') && (
            <>
            <TabButton
              icon={<Percent size={18} />}
              label="PF Calculation"
              tabName="pfCalculation"
              activeTab={activeTab}
              onClick={setActiveTab}
            />
           <TabButton icon={<IndianRupee size={18} />} label="TDS" tabName="tds" activeTab={activeTab} onClick={setActiveTab} /> 
            </>
          )}
        </div>

        <div className="overflow-y-auto">{renderContent()}</div>
      </div>
    </div>
  );
};

const TabButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  tabName: Tab;
  activeTab: Tab;
  onClick: (tab: Tab) => void;
}> = ({ icon, label, tabName, activeTab, onClick }) => (
  <button
    onClick={() => onClick(tabName)}
    className={`flex items-center gap-2 px-4 py-3 font-medium text-sm border-b-2 transition-colors ${
      activeTab === tabName
        ? "border-blue-600 text-blue-600"
        : "border-transparent text-gray-500 hover:text-blue-600"
    }`}
  >
    {icon} {label}
  </button>
);

const InputField: React.FC<
  React.InputHTMLAttributes<HTMLInputElement> & { label: string }
> = ({ label, name, ...rest }) => (
  <div>
    <label
      htmlFor={name}
      className="block text-sm font-medium text-gray-700 mb-1"
    >
      {label} {rest.required && <span className="text-red-500">*</span>}
    </label>
    <input
      id={name}
      name={name}
      {...rest}
      className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500"
    />
  </div>
);

const SelectField: React.FC<
  React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }
> = ({ label, name, children, ...rest }) => (
  <div>
    <label
      htmlFor={name}
      className="block text-sm font-medium text-gray-700 mb-1"
    >
      {label} {rest.required && <span className="text-red-500">*</span>}
    </label>
    <select
      id={name}
      name={name}
      {...rest}
      className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white"
    >
      {children}
    </select>
  </div>
);

const SaveChangesButton: React.FC<{ isSaving: boolean }> = ({ isSaving }) => (
  <div className="md:col-span-2 flex justify-end mt-4">
    <button
      type="submit"
      disabled={isSaving}
      className="flex items-center gap-2 bg-[#2eacb3]  text-white font-semibold px-5 py-2 rounded-lg hover:bg-teal-800 disabled:bg-blue-400"
    >
      {isSaving && <Loader2 className="animate-spin" size={16} />}
      {isSaving ? "Saving..." : "Save Changes"}
    </button>
  </div>
);

export default EditEmployeeModal;
