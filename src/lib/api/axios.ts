import axios from "axios";
import { API_CONFIG } from "./config";

export const apiClient = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  // WAJIB: ini yang memerintahkan browser untuk ikut menyertakan &
  // menerima cookie pada request ke baseURL (walau beda port/origin
  // dari frontend). Tanpa ini, cookie httpOnly dari backend TIDAK AKAN
  // pernah tersimpan, dan tidak akan pernah ikut terkirim.
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor yang dulu menyisipkan header
// `Authorization: Bearer <token>` dari localStorage SUDAH DIHAPUS.
// Sekarang browser otomatis melampirkan cookie access_token (httpOnly)
// di setiap request -- kode JS (termasuk axios) tidak pernah, dan tidak
// perlu, menyentuh token itu sama sekali.

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);
