import type { ApiError, AxiosErrorType } from "./api-error-types";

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

export const parseApiError = async (response: Response): Promise<string> => {
  try {
    const userData: ApiError = await response.json();
    return handleApiError(userData);
  } catch {
    // fallback if response cannot in parsed
    return response.statusText || "Terjadi kesalahan. Silakan coba lagi.";
  }
};

// For axios error handling
export const handleAxiosError = (error: AxiosErrorType): string => {
  if (error.response?.data) {
    const errorData: ApiError = error.response.data;
    return handleApiError(errorData);
  }

  // Handle network errors
  if (error.code === "ECONNABORTED") {
    return "Request timeout. Silakan coba lagi.";
  }

  if (error.message === "Network Error") {
    return "Tidak dapat terhubung ke server. Silakan cek kembali koneksi internet Anda.";
  }

  // Fallback
  return error.message || "Terjadi kesalahan. Silakan coba lagi.";
};
