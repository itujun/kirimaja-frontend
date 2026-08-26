import { z } from "zod";

// Schema for creating employee (includes password)
export const createEmployeeSchema = z.object({
  name: z
    .string()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter"),
  email: z
    .string()
    .min(1, "Email harus diisi")
    .email("Format email harus valid"),
  phone_number: z
    .string()
    .min(10, "Nomor telepon minimal 10 digit")
    .max(15, "Nomor telepon maksimal 15 digit")
    .regex(/^[0-9+\-\s()]+$/, "Format nomor telepon tidak valid"),
  type: z.enum(["courier", "admin"], {
    required_error: "Pilih tipe karyawan",
    invalid_type_error: "Tipe karyawan harus courier atau admin",
  }),
  role_id: z.coerce.number().min(1, "Pilih role"),
  branch_id: z.coerce.number().min(1, "Pilih cabang"),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(50, "Password maksimal 50 karakter"),
});

// Schema for updating employee (optional fields)
export const updateEmployeeSchema = z.object({
  name: z
    .string()
    .min(2, "Nama minimal 2 karakter")
    .max(100, "Nama maksimal 100 karakter")
    .optional(),
  email: z
    .string()
    .min(1, "Email harus diisi")
    .email("Format email harus valid")
    .optional(),
  phone_number: z
    .string()
    .min(10, "Nomor telepon minimal 10 digit")
    .max(15, "Nomor telepon maksimal 15 digit")
    .regex(/^[0-9+\-\s()]+$/, "Format nomor telepon tidak valid")
    .optional(),
  type: z
    .enum(["courier", "admin"], {
      required_error: "Pilih tipe karyawan",
      invalid_type_error: "Tipe karyawan harus courier atau admin",
    })
    .optional(),
  role_id: z.coerce.number().min(1, "Pilih role").optional(),
  branch_id: z.coerce.number().min(1, "Pilih cabang").optional(),
  password: z
    .string()
    .min(8, "Password minimal 8 karakter")
    .max(50, "Password maksimal 50 karakter")
    .optional()
    .or(z.literal("")), // Allow empty string for optional password
});

// Export validation schema for employee branch assignment
export const createEmployeeBranchSchema = z.object({
  user_id: z.number().min(1, "Pilih karyawan"),
  branch_id: z.number().min(1, "Pilih cabang"),
});

// Type inference for form data
export type CreateEmployeeFormData = z.infer<typeof createEmployeeSchema>;
export type UpdateEmployeeFormData = z.infer<typeof updateEmployeeSchema>;
export type UpdateEmployeeBranchFormData = z.infer<
  typeof createEmployeeBranchSchema
>;
