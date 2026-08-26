import type {
  EmployeeBranchRequest,
  UpdateEmployeeBranchRequest,
} from "@/lib/api";
import { employeeService } from "@/lib/api/services/employee";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

// Query keys
export const employeeKeys = {
  all: ["employees"] as const,
  lists: () => [...employeeKeys.all, "list"] as const,
  list: (filters: string) => [...employeeKeys.lists(), { filters }] as const,
  details: () => [...employeeKeys.all, "detail"] as const,
  detail: (id: number) => [...employeeKeys.details(), { id }] as const,
};

// Get all employees
export const useEmployees = (options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: employeeKeys.lists(),
    queryFn: () => employeeService.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: options?.enabled ?? true,
  });
};

// create employee branch
export const useCreateEmployeeBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: EmployeeBranchRequest) =>
      employeeService.createEmployeeBranch(data),
    onSuccess: () => {
      toast.success("Karyawan berhasil ditambahkan!");
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
    },
    onError: (error: Error) => {
      toast.error(
        error.message || "Gagal menambahkan karyawan. Silakan coba lagi.",
      );
    },
  });
};

// update employee branch
export const useUpdateEmployeeBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<UpdateEmployeeBranchRequest>;
    }) => employeeService.updateEmployeeBranch(id, data),
    onSuccess: (updatedEmployee) => {
      toast.success("Karyawan berhasil diperbarui!");
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
      queryClient.setQueryData(
        employeeKeys.detail(updatedEmployee.id),
        updatedEmployee,
      );
    },
    onError: (error: Error) => {
      toast.error(
        error.message || "Gagal memperbarui karyawan. Silakan coba lagi.",
      );
    },
  });
};

// delete employee branch
export const useDeleteEmployeeBranch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => employeeService.deleteEmployeeBranch(id),
    onSuccess: (_, deletedId) => {
      toast.success("Karyawan berhasil dihapus!");
      queryClient.invalidateQueries({ queryKey: employeeKeys.lists() });
      queryClient.removeQueries({ queryKey: employeeKeys.detail(deletedId) });
    },
    onError: (error: Error) => {
      toast.error(
        error.message || "Gagal menghapus karyawan. Silakan coba lagi.",
      );
    },
  });
};
