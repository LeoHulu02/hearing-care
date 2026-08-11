import type { OrderStatus } from "@/lib/types";

export type Product = {
  id: string;
  name: string;
  image_path: string | null;
  price: number | string;
  stock: number;
  description: string | null;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string;
  quantity: number;
  price: number | string;
  subtotal: number | string;
  product?: Pick<Product, "id" | "name" | "image_path" | "price" | "stock"> | null;
};

export type Order = {
  id: string;
  user_id: string;
  order_code: string;
  total_price: number | string;
  status: OrderStatus;
  stock_decremented: boolean;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
  profiles?: {
    id: string;
    full_name: string;
    email: string;
    phone: string | null;
  } | null;
};

export function productImageUrl(imagePath: string | null | undefined) {
  if (!imagePath) return null;
  if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
    return imagePath;
  }
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base) return null;
  return `${base}/storage/v1/object/public/products/${imagePath}`;
}
