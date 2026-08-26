import axios from "axios";
import { API_CONFIG } from "./config";

const CSRF_COOKIE_NAME = "XSRF-TOKEN";
const CSRF_HEADER_NAME = "X-XSRF-TOKEN";
const UNSAFE_METHODS = new Set(["post", "put", "patch", "delete"]);

// Baca cookie manual (bukan andalkan opsi bawaan axios: xsrfCookieName/
// xsrfHeaderName) supaya perilakunya eksplisit & tidak tergantung versi
// axios yang terpasang -- lebih gampang di-debug kalau ada masalah.
function readCookie(name: string): string | null {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export const apiClient = axios.create({
  baseURL: API_CONFIG.baseURL,
  timeout: API_CONFIG.timeout,
  withCredentials: true,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const method = config.method?.toLowerCase();
  if (method && UNSAFE_METHODS.has(method)) {
    const csrfToken = readCookie(CSRF_COOKIE_NAME);
    if (csrfToken) {
      config.headers = config.headers ?? {};
      config.headers[CSRF_HEADER_NAME] = csrfToken;
    }
  }
  return config;
});
