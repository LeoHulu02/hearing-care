import Link from "next/link";

import { getDashboardData } from "@/lib/admin/dashboard";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatIdr } from "@/lib/utils";

// REDESIGN: 4 KPIs, list activity, ops as compact list — no soft panels / fake charts overload
export default async function AdminDashboardPage() {
  const data = await getDashboardData();

  const kpis = [
    { label: "Customers", value: data.stats.customers, href: "/admin/customers" },
    { label: "Products", value: data.stats.products, href: "/admin/products" },
    { label: "Orders", value: data.stats.orders, href: "/admin/orders" },
    {
      label: "Completed",
      value: data.stats.completed,
      href: "/admin/orders?status=completed",
    },
  ];

  const statuses = [
    { label: "Pending", count: data.stats.pending, href: "/admin/orders?status=pending" },
    { label: "Processing", count: data.stats.processing, href: "/admin/orders?status=processing" },
    { label: "Completed", count: data.stats.completed, href: "/admin/orders?status=completed" },
    { label: "Cancelled", count: data.stats.cancelled, href: "/admin/orders?status=cancelled" },
  ];

  const maxSpark = Math.max(1, ...data.sparkline.map((p) => p.count));

  return (
    <div className="mx-auto max-w-[1100px]">
      <div className="mb-10">
        <h1 className="page-title">Halo, {data.userName}</h1>
        <p className="page-desc">
          {data.stats.pending} pending · {data.stats.processing} processing
        </p>
      </div>

      <div className="mb-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((stat) => (
          <Link
            key={stat.label}
            href={stat.href}
            className="border border-border bg-surface p-5 transition-colors duration-100 hover:border-border-strong"
          >
            <p className="text-xs font-medium uppercase tracking-widest text-foreground-muted">
              {stat.label}
            </p>
            <p className="mt-2 text-2xl font-semibold tracking-tight">
              {stat.value}
            </p>
            {stat.label === "Orders" ? (
              <div className="mt-3 flex h-8 items-end gap-0.5">
                {data.sparkline.map((p) => (
                  <div
                    key={p.day}
                    className="flex-1 rounded-sm bg-accent/70"
                    style={{
                      height: `${Math.max(8, (p.count / maxSpark) * 100)}%`,
                    }}
                    title={`${p.day}: ${p.count}`}
                  />
                ))}
              </div>
            ) : null}
          </Link>
        ))}
      </div>

      <div className="mb-10 grid gap-8 lg:grid-cols-[1fr_280px]">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Recent orders</h2>
            <Link href="/admin/orders" className="link-accent text-sm">
              Semua
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <p className="text-sm text-foreground-muted">Belum ada pesanan.</p>
          ) : (
            <ul className="divide-y divide-border border border-border bg-surface">
              {data.recentOrders.map((order) => (
                <li key={order.id}>
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-surface-muted/80"
                  >
                    <div>
                      <p className="text-sm font-medium">{order.order_code}</p>
                      <p className="text-sm text-foreground-secondary">
                        {order.profiles?.full_name ?? "Customer"}
                      </p>
                    </div>
                    <div className="text-right">
                      <StatusBadge status={order.status} />
                      <p className="mt-1 text-sm font-medium">
                        {formatIdr(order.total_price)}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-3 text-lg font-semibold">Operations</h2>
          <div className="space-y-3 border border-border bg-surface p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-foreground-secondary">Active</span>
              <span className="font-semibold">{data.operations.activeOrders}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground-secondary">Completion</span>
              <span className="font-semibold">
                {data.operations.completionRate}%
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-foreground-secondary">Today</span>
              <span className="font-semibold">{data.operations.todayOrders}</span>
            </div>
            <div className="flex justify-between border-t border-border pt-3">
              <span className="text-foreground-secondary">Revenue</span>
              <span className="font-semibold">
                {formatIdr(data.operations.totalRevenue)}
              </span>
            </div>
          </div>
          <ul className="mt-4 space-y-1">
            {statuses.map((s) => (
              <li key={s.label}>
                <Link
                  href={s.href}
                  className="flex items-center justify-between rounded-md px-2 py-2 text-sm text-foreground-secondary hover:bg-surface-muted hover:text-foreground"
                >
                  {s.label}
                  <span className="text-foreground-muted">{s.count}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Inventory</h2>
            <Link href="/admin/products" className="link-accent text-sm">
              Products
            </Link>
          </div>
          <div className="mb-3 flex gap-4 text-sm text-foreground-secondary">
            <span>Units {data.inventory.totalStock}</span>
            <span>In stock {data.inventory.productsInStock}</span>
            <span>Out {data.inventory.outOfStock}</span>
          </div>
          {data.inventory.lowStock.length === 0 ? (
            <p className="text-sm text-foreground-muted">Tidak ada low stock.</p>
          ) : (
            <ul className="divide-y divide-border border border-border">
              {data.inventory.lowStock.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="flex justify-between px-4 py-3 text-sm hover:bg-surface-muted/80"
                  >
                    <span>{p.name}</span>
                    <span className="text-amber-700">Stok {p.stock}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Latest customers</h2>
            <Link href="/admin/customers" className="link-accent text-sm">
              Customers
            </Link>
          </div>
          {data.inventory.latestCustomers.length === 0 ? (
            <p className="text-sm text-foreground-muted">Belum ada customer.</p>
          ) : (
            <ul className="divide-y divide-border border border-border">
              {data.inventory.latestCustomers.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/admin/customers/${c.id}`}
                    className="block px-4 py-3 hover:bg-surface-muted/80"
                  >
                    <p className="text-sm font-medium">{c.full_name}</p>
                    <p className="text-sm text-foreground-secondary">{c.email}</p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
