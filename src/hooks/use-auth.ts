import type { LoginRequest, RegisterRequest } from "@/lib/api";
import { authService } from "@/lib/api/services/auth";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";

export const useAuth = () => {
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const {
    data: user,
    isLoading: isLoadingUser,
    isError,
    error: authError,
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

  // PENTING -- bedakan "memang belum login" (401) dari error LAIN
  // (network error, 500 server error, atau 403 kalau suatu saat CSRF
  // middleware menolak). Sebelumnya SEMUA jenis error di-treat sama
  // rata sebagai "belum login" (`!isError`) -- ini berbahaya karena
  // bisa menyembunyikan bug non-auth di balik gejala yang terlihat
  // persis seperti "sesi habis", padahal akar masalahnya sama sekali
  // berbeda (contoh nyata: bug CSRF header yang baru saja kita
  // perbaiki di axios.ts -- sebelum diperbaiki, gejalanya identik
  // dengan "token expired", padahal sebenarnya request refresh-nya
  // ditolak middleware karena header CSRF tidak terkirim).
  const isUnauthenticated =
    isAxiosError(authError) && authError.response?.status === 401;

  // Error selain 401 -- genuinely ada yang salah (server/jaringan/
  // konfigurasi), BUKAN sekadar "user belum login". Belum dikonsumsi
  // di UI manapun saat ini (AuthGuard akan dibahas di sesi
  // permission), tapi sudah diekspos di sini supaya siap dipakai nanti
  // untuk membedakan tampilan "Silakan login" vs "Terjadi kesalahan,
  // coba lagi".
  const hasAuthCheckError = isError && !isUnauthenticated;

  const isAuthenticated = !isLoadingUser && !isError && !!user;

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
    // OPTIMISTIC LOGOUT (sesuai keputusan): tujuan user menekan tombol
    // "Logout" adalah KELUAR dari aplikasi. Walau request ke server
    // gagal (network error, server down, dll), state di CLIENT tetap
    // dibersihkan dan user tetap diarahkan ke halaman login. Cookie
    // httpOnly di browser mungkin masih hidup sampai expired dengan
    // sendirinya kalau request server-nya benar-benar gagal, tapi dari
    // sisi UX ini jauh lebih masuk akal daripada user menekan
    // "Logout", dapat toast error, dan aplikasi tetap menampilkan
    // seolah dia masih login.
    onError: () => {
      queryClient.setQueryData(["auth", "user"], null);
      queryClient.clear();
      toast.error(
        "Logout di server gagal, tapi sesi di perangkat ini sudah dibersihkan.",
      );
      navigate("/auth/login");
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

  return {
    user,
    isLoadingUser,
    isAuthenticated,
    hasAuthCheckError,
    login,
    logout,
    isLoggingIn: loginMutation.isPending,
    isLoggingOut: logoutMutation.isPending,
    register,
    isRegistering: registerMutation.isPending,
  };
};
