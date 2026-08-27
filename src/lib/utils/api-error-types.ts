// Bentuk error yang dikirim backend (lihat ExceptionFilter & BaseResponse
// di backend) -- dipakai untuk narrowing `error.response.data` dari axios.
//
// CATATAN: sebelumnya file ini juga mendefinisikan `AxiosErrorType` dan
// `isAxiosError` sendiri, padahal axios sudah menyediakan keduanya
// (`AxiosError<T>` dan `isAxiosError()`) secara bawaan. Reinventing ini
// dihapus -- lihat error-handle.ts yang sekarang pakai `isAxiosError`
// bawaan axios secara langsung.
export interface ApiError {
  message: string;
  error?: string;
  statusCode?: number;
  errors?: Array<{
    path: string;
    message: string;
  }>;
}
