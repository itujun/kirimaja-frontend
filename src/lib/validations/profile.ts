import { z } from "zod";

// Validation schema for profile form
//
// CATATAN: `email` dan `password` SENGAJA tidak ada di sini.
// - `email` ditampilkan sebagai field read-only (disabled) di UI dan
//   tidak pernah ikut dikirim saat submit -- tidak perlu divalidasi.
// - `password` SEBELUMNYA ada di sini dan dikirim lewat form update
//   profil umum (PATCH /profile), TAPI backend (updateProfileSchema di
//   update-profile.dto.ts) tidak punya field `password` sama sekali --
//   Zod secara default membuang (strip) field yang tidak dikenal, jadi
//   password yang diketik user di form ini TIDAK PERNAH benar-benar
//   tersimpan, walau toast bilang "berhasil". Ganti password yang
//   sesungguhnya harus lewat changePasswordSchema di bawah, yang
//   memanggil PATCH /profile/password -- endpoint terpisah yang memang
//   dirancang untuk itu (wajib current_password).
export const profileSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required")
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name must not exceed 100 characters"),
  phone_number: z
    .string()
    .min(1, "Phone number is required")
    .min(10, "Phone number must be at least 10 digits")
    .max(15, "Phone number must not exceed 15 digits")
    .regex(/^[0-9+\-\s()]+$/, "Please enter a valid phone number"),
});

// Type inference for form data
export type ProfileFormData = z.infer<typeof profileSchema>;

// Validation schema for update request (includes optional avatar)
export const updateProfileSchema = profileSchema.extend({
  avatar: z.instanceof(File).optional(),
});

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;

// Schema untuk form "Ganti Password" terpisah -- field & aturannya
// sengaja dibuat SELARAS dengan changePasswordSchema di backend
// (change-password.dto.ts): wajib current_password, new_password
// minimal 8 karakter, dan konfirmasi harus cocok PERSIS.
export const changePasswordSchema = z
  .object({
    current_password: z.string().min(1, "Password saat ini wajib diisi"),
    new_password: z
      .string()
      .min(8, "Password baru minimal 8 karakter")
      .max(20, "Password baru maksimal 20 karakter"),
    new_password_confirmation: z
      .string()
      .min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.new_password === data.new_password_confirmation, {
    message: "Konfirmasi password baru tidak cocok",
    path: ["new_password_confirmation"],
  });

export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
