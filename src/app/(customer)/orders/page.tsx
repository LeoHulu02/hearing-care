import Link from "next/link";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { EmptyState } from "@/components/ui/table";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types/catalog";
import { formatIdr } from "@/lib/utils";

export default async function OrdersPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data } = await supabase
    .from("orders")
    .select(
      `
      *,
      order_items (
        id,
        quantity,
        product:products ( id, name )
      )
    `,
    )
    .eq("user_id", user!.id)
    .order("created_at", { ascending: false });

  const orders = (data ?? []) as Order[];

  return (
    <div>
      <div className="page-header">
        <div className="min-w-0">
          <h1 className="page-title">Pesanan</h1>
          <p className="page-desc">Riwayat dan status pesanan Anda.</p>
        </div>
        <Link href="/orders/create" className="w-full sm:w-auto">
          <Button className="w-full sm:w-auto">Buat pesanan</Button>
        </Link>
      </div>

      {orders.length === 0 ? (
        <div className="surface">
          <EmptyState
            title="Belum ada pesanan"
            description="Mulai dari katalog produk."
            action={
              <Link href="/products">
                <Button variant="secondary" size="sm">
                  Lihat produk
                </Button>
              </Link>
            }
          />
        </div>
      ) : (
        <ul className="divide-y divide-border border border-border bg-surface">
          {orders.map((order) => {
            const names =
              order.order_items
                ?.map((item) => item.product?.name)
                .filter(Boolean)
                .join(", ") || "—";

            return (
              <li key={order.id}>
                <Link
                  href={`/orders/${order.id}`}
                  className="flex min-h-[4.5rem] items-center justify-between gap-3 px-4 py-4 transition-colors duration-100 active:bg-surface-muted hover:bg-surface-muted/80"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">
                      {order.order_code}
                    </p>
                    <p className="truncate text-sm text-foreground-secondary">
                      {names}
                    </p>
                    <p className="mt-0.5 text-xs text-foreground-muted">
                      {new Date(order.created_at).toLocaleString("id-ID")}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <StatusBadge status={order.status} />
                    <p className="mt-1.5 text-sm font-semibold">
                      {formatIdr(order.total_price)}
                    </p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
