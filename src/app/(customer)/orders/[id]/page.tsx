import Link from "next/link";
import { notFound } from "next/navigation";

import { OrderStatusStepper } from "@/components/orders/order-status-stepper";
import { StatusBadge } from "@/components/ui/status-badge";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types/catalog";
import { formatIdr } from "@/lib/utils";

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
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
        price,
        subtotal,
        product:products ( id, name )
      )
    `,
    )
    .eq("id", id)
    .maybeSingle();

  if (!data || data.user_id !== user?.id) notFound();
  const order = data as Order;

  return (
    <div>
      <nav className="mb-6 text-sm text-foreground-muted" aria-label="Breadcrumb">
        <Link href="/orders" className="link-underline">
          Pesanan
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{order.order_code}</span>
      </nav>

      <div className="mb-8 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="page-title">{order.order_code}</h1>
          <p className="page-desc">
            {new Date(order.created_at).toLocaleString("id-ID")}
          </p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mb-8 border-b border-border pb-8">
        <p className="section-label mb-4">Progress</p>
        <OrderStatusStepper status={order.status} />
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_280px]">
        <div>
          <p className="section-label mb-4">Item</p>
          <ul className="divide-y divide-border border-t border-border">
            {order.order_items?.map((item) => (
              <li
                key={item.id}
                className="flex items-center justify-between py-3 text-sm"
              >
                <div>
                  <p className="font-medium">{item.product?.name ?? "Produk"}</p>
                  <p className="text-foreground-secondary">
                    {item.quantity} × {formatIdr(item.price)}
                  </p>
                </div>
                <p className="font-semibold">{formatIdr(item.subtotal)}</p>
              </li>
            ))}
          </ul>
        </div>

        <aside>
          <p className="section-label mb-4">Ringkasan</p>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-foreground-secondary">Total</span>
              <span className="font-semibold">{formatIdr(order.total_price)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground-secondary">Status</span>
              <StatusBadge status={order.status} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
