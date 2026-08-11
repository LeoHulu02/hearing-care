import { z } from "zod";

export const loginSchema = z.object({
  email: z.email("Email tidak valid"),
  password: z.string().min(1, "Password wajib diisi"),
});

export const forgotPasswordSchema = z.object({
  email: z.email("Email tidak valid"),
});

export const registerSchema = z
  .object({
    full_name: z.string().min(1, "Nama wajib diisi").max(255),
    email: z.email("Email tidak valid"),
    phone: z
      .string()
      .max(20, "Maksimal 20 karakter")
      .optional()
      .or(z.literal("")),
    password: z.string().min(8, "Password minimal 8 karakter"),
    confirm_password: z.string().min(1, "Konfirmasi password wajib diisi"),
  })
  .refine((data) => data.password === data.confirm_password, {
    message: "Konfirmasi password tidak cocok",
    path: ["confirm_password"],
  });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
