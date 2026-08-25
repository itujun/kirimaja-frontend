import type { LoginRequest } from "@/lib/api";
import {
  authService,
  tokenService,
  userService,
} from "@/lib/api/services/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: user, isLoading: isLoadingUser } = useQuery({
    queryKey: ["auth", "user"],
    queryFn: authService.getCurrentUser,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      if (!data?.access_token || !data?.user) {
        toast.error("Response tidak valid dari server");
      }

      tokenService.setToken(data.access_token);
      userService.setUser(data.user);

      queryClient.setQueryData(["auth", "user"], data.user);
      toast.success("Login berhasil!");
      navigate("/dashboard");
    },
  });

  // Logout mutation
  const logoutMutation = useMutation({
    mutationFn: async () => {
      await authService.logout();
      tokenService.removeToken();
      userService.removeUser();
      queryClient.clear();
      return true;
    },
    onSuccess: () => {
      toast.success("Logout berhasil!");
      navigate("/auth/login");
    },
    onError: () => {
      toast.error("Logout gagal! Silakan coba lagi.");
    },
  });

  const login = (credentials: LoginRequest) => {
    loginMutation.mutate(credentials);
  };

  const logout = () => {
    logoutMutation.mutate();
  };

  const isAuthenticated = !!user && !!tokenService.getToken();

  return {
    user,
    isLoadingUser,
    isAuthenticated,
    login,
    logout,
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
  };
};
