import type { User } from "./auth";

export interface ProfileResponse {
  message: string;
  data: User;
}

export interface UpdateProfileRequest {
  name?: string;
  phone_number?: string;
}

export interface UpdateProfileWithAvatarRequest extends UpdateProfileRequest {
  avatar?: File;
}

// Selaras dengan ChangePasswordDto di backend (change-password.dto.ts).
// Endpoint terpisah (PATCH /profile/password), wajib current_password.
export interface ChangePasswordRequest {
  current_password: string;
  new_password: string;
  new_password_confirmation: string;
}
