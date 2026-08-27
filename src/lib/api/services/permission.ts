import { handleAxiosError } from "@/lib/utils/error-handle";
import { apiClient } from "../axios";
import type { Permission, PermissionResponse } from "../types";

export const permissionService = {
  async getPermissions(): Promise<Permission[]> {
    try {
      const response = await apiClient.get<PermissionResponse>("/permissions");
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },
};
