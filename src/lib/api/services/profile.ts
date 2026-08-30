import { handleAxiosError } from "@/lib/utils/error-handle";
import { apiClient } from "../axios";
import type {
  ProfileResponse,
  UpdateProfileWithAvatarRequest,
  ChangePasswordRequest,
  User,
} from "../types";

export const profileService = {
  async getProfile(): Promise<User> {
    try {
      const response = await apiClient.get<ProfileResponse>("/profile");
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },

  async updateProfileWithAvatar(
    data: UpdateProfileWithAvatarRequest,
  ): Promise<User> {
    try {
      const formData = new FormData();

      if (data.name) formData.append("name", data.name);
      if (data.phone_number) formData.append("phone_number", data.phone_number);
      if (data.avatar) formData.append("avatar", data.avatar);

      const response = await apiClient.patch<ProfileResponse>(
        "/profile",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );
      return response.data.data;
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },

  // Endpoint terpisah dari updateProfileWithAvatar di atas -- backend
  // (PATCH /profile/password) sengaja memisahkan ini dan mewajibkan
  // current_password, supaya ganti password tidak bisa "menumpang" di
  // update profil umum tanpa verifikasi password lama.
  async changePassword(data: ChangePasswordRequest): Promise<void> {
    try {
      await apiClient.patch("/profile/password", data);
    } catch (error) {
      const errorMessage = handleAxiosError(error);
      throw new Error(errorMessage);
    }
  },
};
