import type { LoginRequest, RegisterRequest } from "@/lib/api";
import { authService } from "@/lib/api/services/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    data: user,
    isLoading: isLoadingUser,
    isError,
  } = useQuery({
    queryKey: ["auth", "user"],
    queryFn: authService.getCurrentUser,
    staleTime: 5 * 60 * 1000,
    gcTime: 10 * 60 * 1000,
    // Kalau belum login, /auth/me balas 401 -- itu bukan error jaringan
    // yang perlu di-retry, itu memang status "belum login". retry:false
    // supaya UI tidak nge-loading berkali-kali sebelum akhirnya
    // menyimpulkan user belum login.
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: authService.login,
    onSuccess: (user) => {
      queryClient.setQueryData(["auth", "user"], user);
      toast.success("Login berhasil!");
      navigate("/dashboard");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Login gagal! Silakan coba lagi.");
      queryClient.setQueryData(["auth", "user"], null);
    },
  });

  const registerMutation = useMutation({
    mutationFn: authService.register,
    onSuccess: (user) => {
      queryClient.setQueryData(["auth", "user"], user);
      toast.success("Registrasi berhasil! Selamat datang!");
      navigate("/dashboard");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Registrasi gagal! Silakan coba lagi.");
    },
  });

  const logoutMutation = useMutation({
    mutationFn: authService.logout,
    onSuccess: () => {
      queryClient.setQueryData(["auth", "user"], null);
      queryClient.clear();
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

  const register = (credentials: RegisterRequest) => {
    registerMutation.mutate(credentials);
  };

  // Perubahan paling penting secara konsep: status login SEKARANG murni
  // ditentukan oleh berhasil-tidaknya request GET /auth/me -- bukan lagi
  // dari "ada gak sih token di localStorage". Ini justru LEBIH akurat,
  // karena localStorage bisa saja masih menyimpan token yang sudah
  // expired di server, dan sebelumnya app tidak akan tahu sampai
  // request lain gagal duluan.
  const isAuthenticated = !isLoadingUser && !isError && !!user;

  return {
    user,
    isLoadingUser,
    isAuthenticated,
    login,
    logout,
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    register,
    isRegistering: registerMutation.isPending,
  };
};
