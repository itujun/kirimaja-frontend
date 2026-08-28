import { useAuth } from "@/hooks/use-auth";
import { usePermission } from "@/hooks/use-permissions";
import { useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";

interface AuthGuardProps {
  children: React.ReactNode;
  requireAuth?: boolean;
  permission?: string;
  permissions?: string[];
  redirectTo?: string;
}

export const AuthGuard = ({
  children,
  requireAuth = true,
  permission,
  permissions,
  redirectTo = "/dashboard",
}: AuthGuardProps) => {
  const { isAuthenticated, isLoadingUser } = useAuth();
  const { hasPermission, hasAnyPermission } = usePermission();
  const navigate = useNavigate();

  // PENTING: sebelumnya logic "apakah user punya akses" ini DIDUPLIKASI
  // persis di dua tempat -- sekali di useEffect (buat redirect), sekali
  // lagi di render body (buat keputusan render null/children). Risikonya:
  // kalau salah satu diubah tanpa mengubah yang lain, dua tempat ini bisa
  // menyimpulkan hal yang berbeda untuk kondisi yang sama. Sekarang
  // dihitung SEKALI di sini lewat useMemo, dipakai bersama oleh keduanya
  // di bawah -- satu sumber kebenaran untuk satu keputusan.
  const hasPermissionAccess = useMemo(() => {
    if (!isAuthenticated) return false;
    if (!permission && !permissions) return true;
    if (permission) return hasPermission(permission);
    if (permissions) return hasAnyPermission(permissions);
    return true;
  }, [
    isAuthenticated,
    permission,
    permissions,
    hasPermission,
    hasAnyPermission,
  ]);

  useEffect(() => {
    if (isLoadingUser) return;

    if (requireAuth && !isAuthenticated) {
      navigate("/auth/login");
      return;
    }

    if (!requireAuth && isAuthenticated) {
      navigate("/dashboard");
      return;
    }

    if (
      isAuthenticated &&
      (permission || permissions) &&
      !hasPermissionAccess
    ) {
      navigate(redirectTo);
    }
  }, [
    isAuthenticated,
    isLoadingUser,
    requireAuth,
    navigate,
    permission,
    permissions,
    redirectTo,
    hasPermissionAccess,
  ]);

  if (requireAuth && !isAuthenticated) {
    return null;
  }

  if (!requireAuth && isAuthenticated) {
    return null;
  }

  if (isAuthenticated && (permission || permissions) && !hasPermissionAccess) {
    return null;
  }

  return <>{children}</>;
};
