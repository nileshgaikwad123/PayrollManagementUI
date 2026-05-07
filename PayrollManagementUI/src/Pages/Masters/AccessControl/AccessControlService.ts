import apiClient from "../../../API/apiClient";
import { API_ENDPOINTS } from "../../../API/apiConfig";

export interface Permission {
  id: number;
  roleId: string;
  formName: string;
  canView: boolean;
  canAdd: boolean;
  canEdit: boolean;
  canDelete: boolean;
}

export const getPermissionsByRole = async (roleId: string): Promise<Permission[]> => {
  const response = await apiClient.get<Permission[]>(`${API_ENDPOINTS.AccessControl}/${roleId}`);
  return response.data;
};

export const updatePermissions = async (roleId: string, permissions: Permission[]): Promise<{ message: string }> => {
  const response = await apiClient.post(`${API_ENDPOINTS.AccessControl}/${roleId}`, permissions);
  return response.data;
};