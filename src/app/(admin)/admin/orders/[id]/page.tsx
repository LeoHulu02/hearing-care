import Link from "next/link";
import { notFound } from "next/navigation";

import { OrderStatusForm } from "@/components/orders/order-status-form";
import { OrderStatusStepper } from "@/components/orders/order-status-stepper";
import { StatusBadge } from "@/components/ui/status-badge";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types/catalog";
import { formatIdr } from "@/lib/utils";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const { data } = await supabase
    .from("orders")
    .select(
      `
      *,
      profiles ( id, full_name, email, phone ),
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

  if (!data) notFound();
  const order = data as Order;

  const itemsLabel =
    order.order_items
      ?.map((item) => `${item.product?.name ?? "Produk"} (${item.quantity})`)
      .join(", ") || "—";

  return (
    <div className="mx-auto max-w-[1100px]">
      <nav className="mb-6 text-sm text-foreground-muted">
        <Link href="/admin/orders" className="link-underline">
          Orders
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{order.order_code}</span>
      </nav>

      <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="page-title">{order.order_code}</h1>
          <p className="page-desc">Review sebelum mengubah status.</p>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div className="mb-8 border-b border-border pb-8">
        <p className="section-label mb-4">Progress</p>
        <OrderStatusStepper status={order.status} />
      </div>

      <div className="grid gap-10 lg:grid-cols-[1fr_320px]">
        <div>
          <p className="section-label mb-4">Summary</p>
          <dl className="grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-foreground-muted">Customer</dt>
              <dd className="mt-0.5 font-medium">
                {order.profiles?.full_name ?? "—"}
              </dd>
            </div>
            <div>
              <dt className="text-foreground-muted">Total</dt>
              <dd className="mt-0.5 font-semibold">
                {formatIdr(order.total_price)}
              </dd>
            </div>
            <div>
              <dt className="text-foreground-muted">Stock decremented</dt>
              <dd className="mt-0.5 font-medium">
                {order.stock_decremented ? "Yes" : "No"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-foreground-muted">Products & Qty</dt>
              <dd className="mt-0.5 font-medium">{itemsLabel}</dd>
            </div>
          </dl>
        </div>

        <div className="border border-border bg-surface p-5">
          <p className="section-label mb-4">Status update</p>
          <OrderStatusForm
            orderId={order.id}
            currentStatus={order.status}
            stockDecremented={order.stock_decremented}
          />
        </div>
      </div>
    </div>
  );
}
