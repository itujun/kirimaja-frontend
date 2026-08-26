import { useQuery } from "@tanstack/react-query";
import { useAuth } from "./use-auth";
import { permissionService } from "@/lib/api/services/permission";

export const usePermission = () => {
  const { user } = useAuth();

  const hasPermission = (permissionKey: string): boolean => {
    if (!user || !user.role || !user.role.permissions) {
      return false;
    }

    return (
      user.role.permissions?.some(
        (permission) => permission.key === permissionKey,
      ) || false
    );
  };

  const hasAnyPermission = (permissionKeys: string[]): boolean => {
    return permissionKeys.some((key) => hasPermission(key));
  };

  const hasAllPermissions = (permissionKeys: string[]): boolean => {
    return permissionKeys.every((key) => hasPermission(key));
  };

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };
};

export const usePermissions = () => {
  return useQuery({
    queryKey: ["permissions"],
    queryFn: permissionService.getPermissions,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
