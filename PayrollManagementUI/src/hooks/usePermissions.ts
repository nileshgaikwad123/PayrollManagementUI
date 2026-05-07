import { useSelector } from "react-redux";
import { type RootState } from "../store";

type Action = "CanView" | "CanAdd" | "CanEdit" | "CanDelete";

export const usePermissions = () => {
  const { permissions, user } = useSelector((state: RootState) => state.auth);

  const hasPermission = (formName: string, action: Action): boolean => {
    if (user?.role === "Admin") {
      return true;
    }

    const permission = permissions.find((p) => p.formName === formName);
    if (!permission) {
      return false;
    }

    const key = (action.charAt(0).toLowerCase() +
      action.slice(1)) as keyof typeof permission;

    return permission[key] === true;
  };

  return { hasPermission };
};
