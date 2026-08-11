import { OrdersAdminClient } from "@/components/orders/orders-admin-client";
import { createClient } from "@/lib/supabase/server";
import type { OrderStatus } from "@/lib/types";
import type { Order as OrderRow } from "@/lib/types/catalog";

const statuses: OrderStatus[] = [
  "pending",
  "processing",
  "completed",
  "cancelled",
];

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; from?: string; until?: string }>;
}) {
  const { status, from, until } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("orders")
    .select(
      `
      *,
      profiles ( id, full_name, email ),
      order_items (
        quantity,
        product:products ( name )
      )
    `,
    )
    .order("created_at", { ascending: false });

  if (status && statuses.includes(status as OrderStatus)) {
    query = query.eq("status", status);
  }
  if (from) query = query.gte("created_at", `${from}T00:00:00`);
  if (until) query = query.lte("created_at", `${until}T23:59:59`);

  const { data } = await query;
  const orders = (data ?? []) as OrderRow[];

  return (
    <div className="mx-auto max-w-[1100px]">
      <OrdersAdminClient
        orders={orders}
        status={status}
        from={from}
        until={until}
      />
    </div>
  );
}
