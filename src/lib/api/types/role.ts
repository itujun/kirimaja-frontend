// Role and Permission related types

// NOTE: Backend (RoleResponse.fromEntity, auth-login.response.ts) hanya
// meng-@Expose() field id/name/key/resource(/permissions) -- created_at dan
// updated_at TIDAK PERNAH dikirim untuk Role maupun Permission. Sengaja
// tidak dideklarasikan di sini supaya tipe ini jujur sesuai kontrak nyata
// backend, bukan sesuai skema Prisma.
export interface Permission {
  id: number;
  name: string;
  key: string;
  resource: string;
}

export interface Role {
  id: number;
  name: string;
  key: string;
  permissions: Permission[];
}

export interface RoleResponse {
  message: string;
  data: Role[];
}

export interface SingleRoleResponse {
  message: string;
  data: Role;
}

export interface PermissionResponse {
  message: string;
  data: Permission[];
}

export interface UpdateRolePermissionsRequest {
  permission_ids: number[];
}

export interface UpdateRolePermissionsResponse {
  message: string;
  data: Role;
}
