export type UserRole = "admin" | "customer";

export type OrderStatus =
  | "pending"
  | "processing"
  | "completed"
  | "cancelled";

export type Profile = {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  role: UserRole;
  created_at: string;
  updated_at: string;
};

// Re-export catalog types for convenience
export type { Order, OrderItem, Product } from "@/lib/types/catalog";

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  processing: "Processing",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const LOW_STOCK_THRESHOLD = 5;
