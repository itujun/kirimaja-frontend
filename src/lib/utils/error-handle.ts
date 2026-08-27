import { isAxiosError } from "axios";
import type { ApiError } from "./api-error-types";

export const handleApiError = (errorData: ApiError): string => {
  // Handle validation errors
  if (errorData.errors && Array.isArray(errorData.errors)) {
    const validationMessages = errorData.errors
      .map((error) => error.message)
      .join(", ");
    return validationMessages;
  }
  // Handle general error message
  return errorData.message || "Terjadi kesalahan. Silakan coba lagi.";
};

// Dulu fungsi ini menerima parameter ber-tipe `AxiosErrorType`, dan
// dipanggil lewat blind cast `error as AxiosErrorType` di titik
// pemakaiannya -- artinya TIDAK ADA pengecekan runtime bahwa `error`
// benar-benar axios error. Sekarang pakai `isAxiosError` BAWAAN axios
// sebagai type guard sungguhan: kalau `error` ternyata bukan axios error
// (misal error JS biasa yang tidak terduga), fungsi ini tidak akan salah
// asumsi soal shape-nya dan tetap menghasilkan pesan yang wajar.
export const handleAxiosError = (error: unknown): string => {
  if (isAxiosError<ApiError>(error)) {
    if (error.response?.data) {
      return handleApiError(error.response.data);
    }

    // Handle network errors
    if (error.code === "ECONNABORTED") {
      return "Request timeout. Silakan coba lagi.";
    }

    if (error.message === "Network Error") {
      return "Tidak dapat terhubung ke server. Silakan cek kembali koneksi internet Anda.";
    }

    return error.message || "Terjadi kesalahan. Silakan coba lagi.";
  }

  // Bukan axios error sama sekali (misal error JS biasa) -- tetap
  // berikan pesan yang berguna, bukan fallback generik langsung.
  if (error instanceof Error) {
    return error.message;
  }

  return "Terjadi kesalahan. Silakan coba lagi.";
};
