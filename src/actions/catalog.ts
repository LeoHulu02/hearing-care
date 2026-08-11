"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";
import {
  createOrderSchema,
  productSchema,
  profileUpdateSchema,
  adminCustomerUpdateSchema,
  updateOrderStatusSchema,
} from "@/lib/validations/catalog";
import { createAdminClient } from "@/lib/supabase/admin";

export type ActionState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string[]>;
};

async function requireAdmin() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { supabase, error: "Unauthenticated" as const, user: null };
  }
  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();
  if (profile?.role !== "admin") {
    return { supabase, error: "Forbidden" as const, user };
  }
  return { supabase, error: null, user };
}

export async function createOrderAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = createOrderSchema.safeParse({
    product_id: formData.get("product_id"),
    quantity: formData.get("quantity"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("create_order", {
    p_product_id: parsed.data.product_id,
    p_quantity: parsed.data.quantity,
  });

  if (error) {
    return { error: error.message };
  }

  const order = data as { id?: string } | null;
  if (!order?.id) {
    return { error: "Order gagal dibuat." };
  }

  revalidatePath("/orders");
  redirect(`/orders/${order.id}`);
}

export async function updateOrderStatusAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = updateOrderStatusSchema.safeParse({
    order_id: formData.get("order_id"),
    status: formData.get("status"),
  });

  if (!parsed.success) {
    return { error: "Data status tidak valid." };
  }

  const { supabase, error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  const { error } = await supabase
    .from("orders")
    .update({ status: parsed.data.status })
    .eq("id", parsed.data.order_id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${parsed.data.order_id}`);
  return { success: "Status pesanan diperbarui." };
}

export async function createProductAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    price: formData.get("price"),
    stock: formData.get("stock"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { supabase, error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  const file = formData.get("image");
  let imagePath: string | null = null;

  if (file instanceof File && file.size > 0) {
    const upload = await uploadProductImage(supabase, file);
    if ("error" in upload) return { error: upload.error };
    imagePath = upload.path;
  }

  const { error } = await supabase.from("products").insert({
    name: parsed.data.name,
    description: parsed.data.description || null,
    price: parsed.data.price,
    stock: parsed.data.stock,
    image_path: imagePath,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/products");
  revalidatePath("/products");
  return { success: "Produk berhasil ditambahkan." };
}

export async function updateProductAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const productId = String(formData.get("product_id") ?? "");
  if (!productId) {
    return { error: "Product id wajib." };
  }

  const parsed = productSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description") ?? "",
    price: formData.get("price"),
    stock: formData.get("stock"),
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { supabase, error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  const payload: Record<string, unknown> = {
    name: parsed.data.name,
    description: parsed.data.description || null,
    price: parsed.data.price,
    stock: parsed.data.stock,
  };

  const file = formData.get("image");
  if (file instanceof File && file.size > 0) {
    const upload = await uploadProductImage(supabase, file, productId);
    if ("error" in upload) return { error: upload.error };
    payload.image_path = upload.path;
  }

  const { error } = await supabase
    .from("products")
    .update(payload)
    .eq("id", productId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/products");
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/products");
  revalidatePath(`/products/${productId}`);
  return { success: "Produk berhasil diperbarui." };
}

export async function deleteProductAction(
  productId: string,
): Promise<ActionState> {
  if (!productId) {
    return { error: "Product id wajib." };
  }

  const { supabase, error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  const { error } = await supabase.from("products").delete().eq("id", productId);
  if (error) {
    return {
      error:
        error.message.includes("foreign key") || error.code === "23503"
          ? "Produk tidak bisa dihapus karena sudah dipakai di pesanan."
          : error.message,
    };
  }

  revalidatePath("/admin/products");
  revalidatePath("/products");
  return { success: "Produk berhasil dihapus." };
}

export async function deleteOrderAction(orderId: string): Promise<ActionState> {
  if (!orderId) {
    return { error: "Order id wajib." };
  }

  const { supabase, error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  const { error } = await supabase.from("orders").delete().eq("id", orderId);
  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/orders");
  return { success: "Pesanan berhasil dihapus." };
}

export async function updateProfileAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = profileUpdateSchema.safeParse({
    full_name: formData.get("full_name"),
    phone: formData.get("phone") ?? "",
    password: formData.get("password") ?? "",
    confirm_password: formData.get("confirm_password") ?? "",
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Unauthenticated" };
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      phone: parsed.data.phone || null,
    })
    .eq("id", user.id);

  if (profileError) {
    return { error: profileError.message };
  }

  if (parsed.data.password) {
    const { error: passwordError } = await supabase.auth.updateUser({
      password: parsed.data.password,
    });
    if (passwordError) {
      return { error: passwordError.message };
    }
  }

  revalidatePath("/profile");
  return { success: "Profil berhasil diperbarui." };
}

export async function updateCustomerAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const parsed = adminCustomerUpdateSchema.safeParse({
    customer_id: formData.get("customer_id"),
    full_name: formData.get("full_name"),
    phone: formData.get("phone") ?? "",
  });

  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const { supabase, error: authError } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  const { data: existing } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("id", parsed.data.customer_id)
    .maybeSingle();

  if (!existing || existing.role !== "customer") {
    return { error: "Customer tidak ditemukan." };
  }

  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.full_name,
      phone: parsed.data.phone || null,
    })
    .eq("id", parsed.data.customer_id)
    .eq("role", "customer");

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin/customers");
  revalidatePath(`/admin/customers/${parsed.data.customer_id}`);
  return { success: "Customer diperbarui." };
}

export async function deleteCustomerAction(
  customerId: string,
): Promise<ActionState> {
  if (!customerId) {
    return { error: "Customer id wajib." };
  }

  const { error: authError, user } = await requireAdmin();
  if (authError) {
    return { error: authError };
  }

  if (user?.id === customerId) {
    return { error: "Tidak bisa menghapus akun sendiri." };
  }

  try {
    const admin = createAdminClient();
    const { data: target } = await admin
      .from("profiles")
      .select("role")
      .eq("id", customerId)
      .maybeSingle();

    if (target?.role !== "customer") {
      return { error: "Customer tidak ditemukan." };
    }

    const { error } = await admin.auth.admin.deleteUser(customerId);
    if (error) {
      return { error: error.message };
    }
  } catch {
    const { supabase } = await requireAdmin();
    const { error } = await supabase
      .from("profiles")
      .delete()
      .eq("id", customerId)
      .eq("role", "customer");
    if (error) {
      return { error: error.message };
    }
  }

  revalidatePath("/admin/customers");
  return { success: "Customer berhasil dihapus." };
}

async function uploadProductImage(
  supabase: Awaited<ReturnType<typeof createClient>>,
  file: File,
  productId?: string,
) {
  const allowed = ["image/jpeg", "image/png", "image/webp"];
  if (!allowed.includes(file.type)) {
    return { error: "Format gambar harus JPG, PNG, atau WebP." };
  }
  if (file.size > 2 * 1024 * 1024) {
    return { error: "Ukuran gambar maksimal 2MB." };
  }

  const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${productId ?? crypto.randomUUID()}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage.from("products").upload(path, file, {
    upsert: true,
    contentType: file.type,
  });

  if (error) {
    return { error: error.message };
  }

  return { path };
}
