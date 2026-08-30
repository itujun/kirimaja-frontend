import { Button } from "@/components/ui/button";
import { Page } from "@/components/ui/page";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import React, { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  changePasswordSchema,
  profileSchema,
  type ChangePasswordFormData,
  type ProfileFormData,
} from "@/lib/validations/profile";
import { useMeta, META_DATA } from "@/hooks/use-meta";
import {
  useProfile,
  useUpdateProfileWithAvatar,
  useChangePassword,
} from "@/hooks/use-profile";
import { useAuth } from "@/hooks/use-auth";
import { API_CONFIG } from "@/lib/api/config";
import { Loader2, Save } from "lucide-react";
import toast from "react-hot-toast";

// Selaras dengan MAX_AVATAR_SIZE_BYTES di backend
// (profile/constants/avatar.constant.ts). Sebelumnya nilai di sini 5MB
// -- tidak sinkron dengan batas asli backend (2MB), jadi user bisa lolos
// cek di frontend tapi tetap ditolak backend tanpa penjelasan yang jelas.
const MAX_AVATAR_SIZE_BYTES = 2 * 1024 * 1024;

const Index = () => {
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Use custom meta hook instead of react-helmet
  useMeta(META_DATA.profile);

  const { data: profile, isLoading, error } = useProfile();
  const updateProfileMutation = useUpdateProfileWithAvatar();
  const changePasswordMutation = useChangePassword();
  const { logout } = useAuth();

  // Form untuk data profil umum (nama, telepon, avatar). Email SENGAJA
  // tidak ada di sini -- lihat validations/profile.ts untuk alasannya
  // (backend tidak menerima email/password lewat endpoint update profil
  // umum). Ditampilkan sebagai teks read-only saja di bawah, bukan
  // bagian dari form yang divalidasi/dikirim.
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "",
      phone_number: "",
    },
  });

  // Form terpisah untuk ganti password -- endpoint & aturan validasinya
  // memang beda dari update profil umum (wajib current_password), jadi
  // dipisah jadi form/state react-hook-form sendiri, bukan digabung ke
  // form di atas.
  const {
    register: registerPassword,
    handleSubmit: handlePasswordSubmit,
    reset: resetPasswordForm,
    formState: { errors: passwordErrors },
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: {
      current_password: "",
      new_password: "",
      new_password_confirmation: "",
    },
  });

  // Handle avatar file selection
  const handleAvatarSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith("image/")) {
        toast.error("Please select an image file");
        return;
      }

      if (file.size > MAX_AVATAR_SIZE_BYTES) {
        toast.error("Ukuran gambar maksimal 2MB");
        return;
      }

      setSelectedAvatar(file);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setAvatarPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Remove avatar
  const removeAvatar = () => {
    setSelectedAvatar(null);
    setAvatarPreview("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  useEffect(() => {
    if (profile) {
      reset({
        name: profile.name,
        phone_number: profile.phone_number,
      });
    }
  }, [profile, reset]);

  const onSubmit = async (data: ProfileFormData) => {
    try {
      await updateProfileMutation.mutateAsync({
        name: data.name,
        phone_number: data.phone_number,
        avatar: selectedAvatar || undefined,
      });

      setSelectedAvatar(null);
      setAvatarPreview("");
    } catch (error) {
      // Toast error sudah ditangani di useUpdateProfileWithAvatar.
      console.error("Error updating profile:", error);
    }
  };

  const onChangePassword = async (data: ChangePasswordFormData) => {
    try {
      await changePasswordMutation.mutateAsync(data);
      resetPasswordForm();
      // Backend sudah me-revoke SEMUA refresh token milik user ini
      // (termasuk sesi yang sedang dipakai request ini sendiri) begitu
      // password berhasil diganti -- jadi kita logout di sini supaya
      // client-side state selaras dengan itu, bukan dibiarkan
      // "kelihatan masih login" padahal refresh token-nya sudah mati.
      // logout() sendiri yang menampilkan toast & redirect ke /auth/login.
      logout();
    } catch (error) {
      // Toast error sudah ditangani di useChangePassword.
      console.error("Error changing password:", error);
    }
  };

  if (isLoading) {
    return (
      <Page title="Profile">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto"></div>
            <p className="mt-2 text-gray-600">Loading profile...</p>
          </div>
        </div>
      </Page>
    );
  }

  if (error) {
    return (
      <Page title="Profile">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <p className="text-red-600">Failed to load profile</p>
            <Button onClick={() => window.location.reload} className="mt-2">
              Retry
            </Button>
          </div>
        </div>
      </Page>
    );
  }

  return (
    <>
      <Page title="Profile">
        <div className="grid grid-cols-1">
          <div className="space-y-6">
            <form
              className="bg-gray-50 rounded-lg p-6"
              onSubmit={handleSubmit(onSubmit)}
            >
              {/* Avatar Section */}
              <div className="flex gap-4 items-center mb-8">
                <div className="relative">
                  <img
                    src={
                      avatarPreview ||
                      (profile?.avatar
                        ? `${API_CONFIG.baseURL}/${profile.avatar}`
                        : "/images/vespa-tiger.jpg")
                    }
                    alt="Profile"
                    className="size-[100px] rounded-full object-cover border-4 border-white shadow-md"
                  />
                  {selectedAvatar && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      className="absolute -top-2 -right-2 h-6 w-6 p-0 rounded-full"
                      onClick={removeAvatar}
                    >
                      ×
                    </Button>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <Button
                    type="button"
                    variant="darkGreen"
                    className="px-6 py-2"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Ubah Foto
                  </Button>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="image/*"
                    onChange={handleAvatarSelect}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Form Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Left Column */}
                <div className="space-y-6">
                  {/* Email Field -- read-only, TIDAK bagian dari form yang
                      divalidasi/dikirim. Backend tidak menerima perubahan
                      email lewat endpoint ini, jadi field ini murni
                      informasional. */}
                  <div>
                    <Label
                      htmlFor="email"
                      className="text-sm font-medium text-gray-700 mb-2 block"
                    >
                      Email
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile?.email ?? ""}
                      className="w-full px-4 py-3 border border-gray-200 rounded-md bg-gray-100"
                      disabled
                      readOnly
                    />
                  </div>
                  {/* Name Field */}
                  <div>
                    <Label
                      htmlFor="name"
                      className="text-sm font-medium text-gray-700 mb-2 block"
                    >
                      Nama
                    </Label>
                    <Input
                      {...register("name")}
                      id="name"
                      className="w-full px-4 py-3 border border-gray-200 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="Masukkan nama kamu"
                    />
                    {errors.name && (
                      <p className="text-sm text-red-600 mt-1">
                        {errors.name.message}
                      </p>
                    )}
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-6">
                  {/* Phone Number Field */}
                  <div>
                    <Label
                      htmlFor="phone_number"
                      className="text-sm font-medium text-gray-700 mb-2 block"
                    >
                      Nomor Telepon
                    </Label>
                    <Input
                      {...register("phone_number")}
                      id="phone_number"
                      type="tel"
                      className="w-full px-4 py-3 border border-gray-200 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                      placeholder="Masukkan nomor telepon"
                    />
                    {errors.phone_number && (
                      <p className="text-sm text-red-600 mt-1">
                        {errors.phone_number.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-4 mt-8">
                <Button
                  type="submit"
                  variant="darkGreen"
                  className="py-3"
                  disabled={updateProfileMutation.isPending}
                >
                  {updateProfileMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Simpan
                </Button>
              </div>
            </form>

            {/* Section terpisah: Ganti Password. Sengaja endpoint & form
                yang berbeda dari update profil di atas -- backend
                mewajibkan current_password sebelum mengizinkan password
                diganti (lihat change-password.dto.ts), supaya sesi yang
                dicuri (mis. lewat XSS) tidak bisa langsung mengambil alih
                akun secara permanen tanpa pernah tahu password asli. */}
            <form
              className="bg-gray-50 rounded-lg p-6"
              onSubmit={handlePasswordSubmit(onChangePassword)}
            >
              <h2 className="text-lg font-semibold text-gray-800 mb-1">
                Ganti Password
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Setelah password berhasil diganti, Anda akan diminta login ulang
                di perangkat ini maupun perangkat lain.
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <Label
                    htmlFor="current_password"
                    className="text-sm font-medium text-gray-700 mb-2 block"
                  >
                    Password Saat Ini
                  </Label>
                  <Input
                    {...registerPassword("current_password")}
                    id="current_password"
                    type="password"
                    className="w-full px-4 py-3 border border-gray-200 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Masukkan password saat ini"
                  />
                  {passwordErrors.current_password && (
                    <p className="text-sm text-red-600 mt-1">
                      {passwordErrors.current_password.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label
                    htmlFor="new_password"
                    className="text-sm font-medium text-gray-700 mb-2 block"
                  >
                    Password Baru
                  </Label>
                  <Input
                    {...registerPassword("new_password")}
                    id="new_password"
                    type="password"
                    className="w-full px-4 py-3 border border-gray-200 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Minimal 8 karakter"
                  />
                  {passwordErrors.new_password && (
                    <p className="text-sm text-red-600 mt-1">
                      {passwordErrors.new_password.message}
                    </p>
                  )}
                </div>

                <div>
                  <Label
                    htmlFor="new_password_confirmation"
                    className="text-sm font-medium text-gray-700 mb-2 block"
                  >
                    Konfirmasi Password Baru
                  </Label>
                  <Input
                    {...registerPassword("new_password_confirmation")}
                    id="new_password_confirmation"
                    type="password"
                    className="w-full px-4 py-3 border border-gray-200 rounded-md focus:ring-2 focus:ring-teal-500 focus:border-transparent"
                    placeholder="Ulangi password baru"
                  />
                  {passwordErrors.new_password_confirmation && (
                    <p className="text-sm text-red-600 mt-1">
                      {passwordErrors.new_password_confirmation.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-4 mt-8">
                <Button
                  type="submit"
                  variant="darkGreen"
                  className="py-3"
                  disabled={changePasswordMutation.isPending}
                >
                  {changePasswordMutation.isPending ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Ganti Password
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Page>
    </>
  );
};
export default Index;
