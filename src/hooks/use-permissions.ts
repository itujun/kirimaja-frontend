import { useQuery } from "@tanstack/react-query";
import { useAuth } from "./use-auth";
import { permissionService } from "@/lib/api/services/permission";

// Baca permission MILIK USER YANG SEDANG LOGIN, dari data yang sudah ada
// di memori (user.role.permissions, hasil GET /auth/me) -- tidak
// melakukan fetch apapun. Ini yang dipakai AuthGuard & PermissionGuard
// untuk keputusan "boleh akses / tidak".
export const usePermission = () => {
  const { user } = useAuth();

  const hasPermission = (permissionKey: string): boolean => {
    if (!user || !user.role || !user.role.permissions) {
      return false;
    }

    return (
      user.role.permissions?.some(
        (permission) => permission.key === permissionKey,
      ) || false
    );
  };

  const hasAnyPermission = (permissionKeys: string[]): boolean => {
    return permissionKeys.some((key) => hasPermission(key));
  };

  return {
    hasPermission,
    hasAnyPermission,
  };
};

// Fetch KATALOG SEMUA PERMISSION yang ada di sistem lewat GET /permissions
// -- BUKAN permission milik user yang sedang login. Dipakai khusus di
// halaman manajemen role (assign permission ke role), bukan untuk
// pengecekan akses.
//
// CATATAN PENAMAAN: sebelumnya nama hook ini `usePermissions` (plural),
// beda 1 huruf 's' dari `usePermission` (singular) di atas yang fungsinya
// sama sekali berbeda -- rawan salah pakai lewat autocomplete IDE. Nama
// baru ini sengaja dibuat jelas beda supaya gak ambigu.
export const useAllPermissions = () => {
  return useQuery({
    queryKey: ["permissions"],
    queryFn: permissionService.getPermissions,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};
