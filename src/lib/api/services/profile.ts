import { handleAxiosError } from "@/lib/utils/error-handle";
import { apiClient } from "../axios";
import type {
  ProfileResponse,
  UpdateProfileWithAvatarRequest,
  User,
} from "../types";

export const profileSevice = {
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
    data: UpdateProfileWithAvatarRequest & { password?: string },
  ): Promise<User> {
    try {
      const formData = new FormData();

      if (data.name) formData.append("name", data.name);
      if (data.phone_number) formData.append("phone_number", data.phone_number);
      if (data.avatar) formData.append("avatar", data.avatar);
      if (data.password) formData.append("password", data.password);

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
};
