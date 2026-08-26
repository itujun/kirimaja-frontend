import { handleAxiosError } from "@/lib/utils/error-handle";
import { apiClient } from "../axios";
import type { AxiosErrorType } from "@/lib/utils/api-error-types";
import type {
  EmployeeBranch,
  EmployeeBranchRequest,
  EmployeeBranchResponse,
  SingleEmployeeBranchResponse,
  UpdateEmployeeBranchRequest,
} from "../types";

export const employeeService = {
  // Get All Employee branch assignments
  async getAll(): Promise<EmployeeBranch[]> {
    try {
      const response =
        await apiClient.get<EmployeeBranchResponse>("/employee-branches");
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error as AxiosErrorType);
      throw new Error(errorMessage);
    }
  },

  // Create employee branch with full data (include user creation)
  async createEmployeeBranch(
    data: EmployeeBranchRequest,
  ): Promise<EmployeeBranch> {
    try {
      const response = await apiClient.post<SingleEmployeeBranchResponse>(
        `/employee-branches`,
        data,
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error as AxiosErrorType);
      throw new Error(errorMessage);
    }
  },

  // Update employee branch with full data
  async updateEmployeeBranch(
    id: number,
    data: UpdateEmployeeBranchRequest,
  ): Promise<EmployeeBranch> {
    try {
      const response = await apiClient.patch<SingleEmployeeBranchResponse>(
        `/employee-branches/${id}`,
        data,
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error as AxiosErrorType);
      throw new Error(errorMessage);
    }
  },

  // Delete employee branch
  async deleteEmployeeBranch(id: number): Promise<void> {
    try {
      await apiClient.delete(`/employee-branches/${id}`);
    } catch (error) {
      const errorMessage = handleAxiosError(error as AxiosErrorType);
      throw new Error(errorMessage);
    }
  },
};
