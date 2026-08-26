import axios from "axios";
import { API_CONFIG } from "./config";

export const apiClient = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Cegah beberapa request yang gagal bersamaan (401) memicu banyak
// panggilan /auth/refresh sekaligus -- semua menunggu SATU promise
// refresh yang sama, baru masing-masing retry setelah itu selesai.
let refreshPromise: Promise<void> | null = null;

const PUBLIC_AUTH_PATHS = ["/auth/login", "/auth/register", "/auth/refresh"];

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const requestUrl: string | undefined = originalRequest?.url;

    const isAuthEndpoint = PUBLIC_AUTH_PATHS.some((path) =>
      requestUrl?.includes(path),
    );

    if (
      error.response?.status === 401 &&
      !originalRequest?._retry &&
      !isAuthEndpoint
    ) {
      originalRequest._retry = true;

      try {
        if (!refreshPromise) {
          refreshPromise = apiClient
            .post("/auth/refresh")
            .then(() => undefined)
            .finally(() => {
              refreshPromise = null;
            });
        }
        await refreshPromise;
        // Access token baru sudah ter-set sebagai cookie oleh backend --
        // ulangi request asli yang tadi gagal, sekarang harusnya lolos.
        return apiClient(originalRequest);
      } catch {
        // Refresh token juga sudah invalid/expired -- user memang harus
        // login ulang. Biarkan error 401 aslinya diteruskan, useAuth akan
        // menandai isAuthenticated = false.
        return Promise.reject(error);
      }
    }

    return Promise.reject(error);
  },
);
