import type { CreateBranchRequest } from "@/lib/api";
import { branchService } from "@/lib/api/services/branch";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

// Query keys
export const branchKeys = {
  all: ["branches"] as const,
  lists: () => [...branchKeys.all, "list"] as const,
  list: (filters: string) => [...branchKeys.lists(), { filters }] as const,
  details: () => [...branchKeys.all, "detail"] as const,
  detail: (id: number) => [...branchKeys.details(), { id }] as const,
};

// Get all branches
export const useBranches = (options?: { enabled?: boolean }) => {
  return useQuery({
    queryKey: branchKeys.lists(),
    queryFn: () => branchService.getAll(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    enabled: options?.enabled ?? true,
  });
};

// Get branch by ID
export const useBranch = (id: number) => {
  return useQuery({
    queryKey: branchKeys.detail(id),
    queryFn: () => branchService.getById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// create branch
export const useCreateBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateBranchRequest) => branchService.createBranch(data),
    onSuccess: () => {
      toast.success("Branch berhasil ditambahkan!");
      queryClient.invalidateQueries({ queryKey: branchKeys.lists() });
    },
    onError: (error: Error) => {
      toast.error(
        error.message || "Gagal menambahkan branch. Silakan coba lagi.",
      );
    },
  });
};

// update branch
export const useUpdateBranch = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      data,
    }: {
      id: number;
      data: Partial<CreateBranchRequest>;
    }) => branchService.updateBranch(id, data),
    onSuccess: (updatedBranch) => {
      toast.success("Branch berhasil diperbarui!");
      queryClient.invalidateQueries({ queryKey: branchKeys.lists() });
      queryClient.setQueryData(
        branchKeys.detail(updatedBranch.id),
        updatedBranch,
      );
    },
    onError: (error: Error) => {
      toast.error(
        error.message || "Gagal menambahkan branch. Silakan coba lagi.",
      );
    },
  });
};

// delete branch
export const useDeleteBranch = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => branchService.deleteBranch(id),
    onSuccess: (_, deletedId) => {
      toast.success("Branch berhasil dihapus!");
      queryClient.invalidateQueries({ queryKey: branchKeys.lists() });
      queryClient.removeQueries({ queryKey: branchKeys.detail(deletedId) });
    },
    onError: (error: Error) => {
      toast.error(
        error.message || "Gagal menghapus branch. Silakan coba lagi.",
      );
    },
  });
};
