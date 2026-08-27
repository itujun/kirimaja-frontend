import axios from "axios";
import { API_CONFIG } from "./config";
import { getCookie } from "@/lib/utils/cookie";

export const apiClient = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// ============================================================
// CSRF (double-submit cookie pattern)
// ============================================================
// Backend menerapkan CsrfMiddleware ke SEMUA method "unsafe"
// (POST/PUT/PATCH/DELETE), KECUALI /auth/login & /auth/register yang
// eksplisit di-exclude (lihat app.module.ts backend). Backend
// membandingkan cookie `XSRF-TOKEN` (sengaja httpOnly: false, supaya
// bisa dibaca JS) dengan header `x-xsrf-token` -- kalau tidak
// cocok/tidak ada, backend balas 403 Forbidden.
//
// SEBELUM PERBAIKAN INI: frontend tidak pernah membaca cookie ini
// ataupun mengirim header-nya. Akibatnya /auth/refresh dan
// /auth/logout (dua-duanya POST, dua-duanya TIDAK di-exclude) selalu
// gagal 403 begitu user pernah login sekali (cookie XSRF-TOKEN sudah
// ada). Efeknya: user ke-logout paksa setiap kali access token
// expired, walau refresh token-nya masih valid.
//
// Kenapa manual interceptor, bukan config bawaan axios
// (xsrfCookieName/xsrfHeaderName/withXSRFToken)?
// 1. Eksplisit -- mekanismenya kelihatan jelas di kode ini, bukan
//    tersembunyi di internal axios.
// 2. Tidak tergantung versi axios -- behavior fitur bawaan axios
//    untuk request cross-origin pernah berubah signifikan antar
//    major version (v1 mewajibkan withXSRFToken:true secara eksplisit
//    untuk cross-origin, sebelumnya otomatis).
const UNSAFE_METHODS = new Set(["post", "put", "patch", "delete"]);

apiClient.interceptors.request.use((config) => {
  const method = config.method?.toLowerCase();

  if (method && UNSAFE_METHODS.has(method)) {
    const csrfToken = getCookie("XSRF-TOKEN");

    if (csrfToken) {
      config.headers["x-xsrf-token"] = csrfToken;
    }
    // Kalau csrfToken tidak ada (misal: request pertama sebelum
    // pernah login sama sekali), biarkan lolos tanpa header --
    // backend sendiri skip validasi CSRF kalau cookie-nya juga tidak
    // ada (lihat CsrfMiddleware: if (!cookieToken) return next()).
  }

  return config;
});

// ============================================================
// Auto-refresh access token saat 401
// ============================================================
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
