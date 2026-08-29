// Employee related types

import type { User } from "./auth";
import type { Branch } from "./branch";

export interface EmployeeBranch {
  id: number;
  user_id: number;
  branch_id: number;
  created_at: string;
  updated_at: string;
  user: User;
  branch: Branch;
  type: "courier" | "admin";
}

export interface EmployeeBranchResponse {
  message: string;
  data: EmployeeBranch[];
}

export interface SingleEmployeeBranchResponse {
  message: string;
  data: EmployeeBranch;
}

export interface EmployeeBranchRequest {
  email: string;
  name: string;
  phone_number: string;
  type: "courier" | "admin";
  branch_id: number;
  password: string;
}

export interface UpdateEmployeeBranchRequest {
  email?: string;
  name?: string;
  phone_number?: string;
  type?: "courier" | "admin";
  branch_id?: number;
  password?: string;
}
