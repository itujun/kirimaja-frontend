// Authentication related types
import type { Permission } from "./role";

export interface User {
  id: number;
  name: string;
  email: string;
  phone_number: string;
  avatar?: string | null;
  created_at: string;
  updated_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone_number: string;
}

// access_token DIHAPUS dari sini -- backend sekarang mengirim token
// lewat Set-Cookie (httpOnly), bukan lagi di JSON body.
export interface LoginResponse {
  user: {
    id: number;
    name: string;
    email: string;
    avatar?: string | null;
    phone_number: string;
    role: {
      id: number;
      name: string;
      key: string;
      permissions?: Permission[];
    };
  };
}
