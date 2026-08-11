import { z } from "zod";

export const createOrderSchema = z.object({
  product_id: z.string().uuid("Produk tidak valid"),
  quantity: z.coerce.number().int().min(1, "Jumlah minimal 1"),
});

export const updateOrderStatusSchema = z.object({
  order_id: z.string().uuid(),
  status: z.enum(["pending", "processing", "completed", "cancelled"]),
});

export const productSchema = z.object({
  name: z.string().min(1, "Nama wajib diisi").max(255),
  description: z.string().optional().or(z.literal("")),
  price: z.coerce.number().min(0, "Harga tidak boleh negatif"),
  stock: z.coerce.number().int().min(0, "Stok tidak boleh negatif"),
});

export const profileUpdateSchema = z
  .object({
    full_name: z.string().min(1, "Nama wajib diisi").max(255),
    phone: z.string().max(20).optional().or(z.literal("")),
    password: z.string().min(8, "Password minimal 8 karakter").optional().or(z.literal("")),
    confirm_password: z.string().optional().or(z.literal("")),
  })
  .refine(
    (data) => !data.password || data.password === data.confirm_password,
    {
      message: "Konfirmasi password tidak cocok",
      path: ["confirm_password"],
    },
  );

/** Admin edit customer — tanpa role / password (hindari privilege escalation) */
export const adminCustomerUpdateSchema = z.object({
  customer_id: z.string().uuid(),
  full_name: z.string().min(1, "Nama wajib diisi").max(255),
  phone: z.string().max(20).optional().or(z.literal("")),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type ProductInput = z.infer<typeof productSchema>;
