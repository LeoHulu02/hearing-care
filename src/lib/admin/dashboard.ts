import { LOW_STOCK_THRESHOLD } from "@/lib/types";
import { createClient } from "@/lib/supabase/server";
import type { Order } from "@/lib/types/catalog";
import type { Profile } from "@/lib/types";
import type { Product } from "@/lib/types/catalog";

function startOfDayJakarta(date = new Date()) {
  // Approximate local calendar day in Asia/Jakarta for "today" filters
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const day = fmt.format(date); // YYYY-MM-DD
  return `${day}T00:00:00+07:00`;
}

function last7DayKeys() {
  const keys: string[] = [];
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    keys.push(fmt.format(d));
  }
  return keys;
}

export async function getDashboardData() {
  const supabase = await createClient();
  const todayStart = startOfDayJakarta();
  const dayKeys = last7DayKeys();
  const weekStart = `${dayKeys[0]}T00:00:00+07:00`;

  const [
    { count: customers },
    { count: products },
    { count: orders },
    { count: completed },
    { count: pending },
    { count: processing },
    { count: cancelled },
    { count: todayOrders },
    { data: completedRevenue },
    { data: recentOrders },
    { data: stockRows },
    { data: lowStock },
    { data: latestCustomers },
    { data: weekOrders },
    {
      data: { user },
    },
  ] = await Promise.all([
    supabase
      .from("profiles")
      .select("*", { count: "exact", head: true })
      .eq("role", "customer"),
    supabase.from("products").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "completed"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "processing"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .eq("status", "cancelled"),
    supabase
      .from("orders")
      .select("*", { count: "exact", head: true })
      .gte("created_at", todayStart),
    supabase.from("orders").select("total_price").eq("status", "completed"),
    supabase
      .from("orders")
      .select(
        `
        id,
        order_code,
        total_price,
        status,
        created_at,
        profiles ( full_name ),
        order_items ( quantity, product:products ( name ) )
      `,
      )
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("products").select("stock"),
    supabase
      .from("products")
      .select("id, name, stock")
      .gt("stock", 0)
      .lte("stock", LOW_STOCK_THRESHOLD)
      .order("stock")
      .limit(5),
    supabase
      .from("profiles")
      .select("id, full_name, email, phone, created_at")
      .eq("role", "customer")
      .order("created_at", { ascending: false })
      .limit(4),
    supabase
      .from("orders")
      .select("created_at")
      .gte("created_at", weekStart),
    supabase.auth.getUser(),
  ]);

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };

  const totalRevenue = (completedRevenue ?? []).reduce(
    (sum, row) => sum + Number(row.total_price ?? 0),
    0,
  );

  const stocks = (stockRows ?? []) as Pick<Product, "stock">[];
  const totalStock = stocks.reduce((sum, p) => sum + p.stock, 0);
  const productsInStock = stocks.filter((p) => p.stock > 0).length;
  const outOfStock = stocks.filter((p) => p.stock <= 0).length;

  const totalOrders = orders ?? 0;
  const completedCount = completed ?? 0;
  const pendingCount = pending ?? 0;
  const processingCount = processing ?? 0;

  const sparkCounts = Object.fromEntries(dayKeys.map((k) => [k, 0])) as Record<
    string,
    number
  >;
  const fmt = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  for (const row of weekOrders ?? []) {
    const key = fmt.format(new Date(row.created_at));
    if (key in sparkCounts) sparkCounts[key] += 1;
  }

  return {
    userName: profile?.full_name ?? "Admin",
    stats: {
      customers: customers ?? 0,
      products: products ?? 0,
      orders: totalOrders,
      completed: completedCount,
      pending: pendingCount,
      processing: processingCount,
      cancelled: cancelled ?? 0,
    },
    sparkline: dayKeys.map((key) => ({
      day: key.slice(5), // MM-DD
      count: sparkCounts[key],
    })),
    operations: {
      activeOrders: pendingCount + processingCount,
      completionRate:
        totalOrders > 0 ? Math.round((completedCount / totalOrders) * 100) : 0,
      todayOrders: todayOrders ?? 0,
      totalRevenue,
    },
    recentOrders: (recentOrders ?? []) as unknown as Order[],
    inventory: {
      totalStock,
      productsInStock,
      outOfStock,
      lowStock: (lowStock ?? []) as Pick<Product, "id" | "name" | "stock">[],
      latestCustomers: (latestCustomers ?? []) as Pick<
        Profile,
        "id" | "full_name" | "email" | "phone" | "created_at"
      >[],
    },
  };
}
