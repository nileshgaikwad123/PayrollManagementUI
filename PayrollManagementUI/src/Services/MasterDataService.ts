import apiClient from "../API/apiClient";
import { API_ENDPOINTS } from "../API/apiConfig";

export interface MasterDataItem {
  id: number;
  name: string;
}

export interface EmployeeSelectItem {
  id: number;
  fullName: string;
   plant: string;
}

export interface EmployeeLevelSelectItem {
  id: number;
  fullName: string;
  levelID: number;
  levelName: string;
  empName: string;
  levelOrder: number;
}

export interface Role {
  id: string;
  name: string;
}
export interface LeaveTypeItem {
  id: number;
  leaveTypeName: string;
}

interface GenericMasterDataResponse {
  id: number;
  locationName?: string;
  departmentName?: string;
  designationName?: string;
}

export interface ExpenseTypeItem {
  id: number;
  expenseTypeName: string;
}

const mapToMasterDataItem = (
  item: GenericMasterDataResponse
): MasterDataItem => {
  return {
    id: item.id,
    name:
      item.locationName || item.departmentName || item.designationName || "",
  };
};

export const getWorkLocations = async (): Promise<MasterDataItem[]> => {
  const response = await apiClient.get<GenericMasterDataResponse[]>(
    API_ENDPOINTS.WorkLocations
  );
  return response.data.map(mapToMasterDataItem);
};

export const getDepartments = async (): Promise<MasterDataItem[]> => {
  const response = await apiClient.get<GenericMasterDataResponse[]>(
    API_ENDPOINTS.Departments
  );
  return response.data.map(mapToMasterDataItem);
};

export const getDesignations = async (): Promise<MasterDataItem[]> => {
  const response = await apiClient.get<GenericMasterDataResponse[]>(
    API_ENDPOINTS.Designations
  );
  return response.data.map(mapToMasterDataItem);
};

export const getRoles = async (): Promise<Role[]> => {
  const response = await apiClient.get<Role[]>(API_ENDPOINTS.Roles);
  return response.data;
};

export const getLeaveTypes = async (): Promise<LeaveTypeItem[]> => {
  const response = await apiClient.get<LeaveTypeItem[]>(
    API_ENDPOINTS.LeaveTypes
  );
  return response.data;
};

export const getEmployeeSelectionList = async (): Promise<
  EmployeeSelectItem[]
> => {
  const response = await apiClient.get<EmployeeSelectItem[]>(
    API_ENDPOINTS.EmployeeSelectionList
  );
  return response.data;
};
export const getEmployeeLevelSelectionList = async (): Promise<
  EmployeeLevelSelectItem[]
> => {
  const response = await apiClient.get<EmployeeLevelSelectItem[]>(
    API_ENDPOINTS.EmployeeSelectionList,
  );
  return response.data;
};

export const getEmployeesByRole = async (
  role: string
): Promise<EmployeeSelectItem[]> => {
  const response = await apiClient.get<[EmployeeSelectItem]>(
    `${API_ENDPOINTS.Employees}/by-role/${role}`
  );
  return response.data;
};

export const getExpenseTypes = async (): Promise<ExpenseTypeItem[]> => {
  const response = await apiClient.get<ExpenseTypeItem[]>(
    API_ENDPOINTS.ExpenseType
  );
  return response.data;
};

export const setEmployeeReporting = async (
  employeeId: number,
  reportingToId: number,
): Promise<string> => {
  const response = await apiClient.put<string>(
    API_ENDPOINTS.SetEmployeeReporting,
    {
      employeeId,
      reportingToId,
    },
  );

  return response.data;
};
