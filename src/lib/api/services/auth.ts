import { handleAxiosError } from "@/lib/utils/error-handle";
import { apiClient } from "../axios";
import type { LoginRequest, LoginResponse, RegisterRequest } from "../types";
import type { AxiosErrorType } from "@/lib/utils/api-error-types";

// Bentuk envelope standar backend-mu: { message, data }
// (lihat ResponseTransformInterceptor & BaseResponse<T> di backend)
interface ApiEnvelope<T> {
  message: string;
  data: T;
}

type CurrentUser = LoginResponse["user"];

export const authService = {
  async login(request: LoginRequest): Promise<CurrentUser> {
    try {
      const response = await apiClient.post<ApiEnvelope<CurrentUser>>(
        "/auth/login",
        request,
      );
      return response.data.data;
    } catch (error) {
      throw new Error(handleAxiosError(error as AxiosErrorType));
    }
  },

  async register(request: RegisterRequest): Promise<CurrentUser> {
    try {
      const response = await apiClient.post<ApiEnvelope<CurrentUser>>(
        "/auth/register",
        request,
      );
      return response.data.data;
    } catch (error) {
      throw new Error(handleAxiosError(error as AxiosErrorType));
    }
  },

  async logout(): Promise<void> {
    // Cookie httpOnly hanya bisa dihapus oleh SERVER (lewat
    // Set-Cookie dengan expiry di masa lalu / clearCookie). Menghapus
    // localStorage saja, seperti implementasi lama, tidak lagi cukup --
    // sekarang malah tidak ada apapun yang perlu dihapus di localStorage.
    await apiClient.post("/auth/logout");
  },

  async getCurrentUser(): Promise<CurrentUser> {
    // Dulu fungsi ini membaca dari localStorage (sinkron, tidak pernah
    // gagal). Sekarang WAJIB request asli ke server, karena kita sudah
    // tidak menyimpan apapun secara persisten di client. Kalau cookie
    // tidak ada/invalid/expired, backend balas 401 dan promise ini akan
    // reject -- itu ditangani di use-auth.ts.
    const response = await apiClient.get<ApiEnvelope<CurrentUser>>("/auth/me");
    return response.data.data;
  },
};
