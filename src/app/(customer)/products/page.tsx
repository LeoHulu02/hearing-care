import Link from "next/link";

import { ProductCard } from "@/components/products/product-card";
import { ProductFilters } from "@/components/products/product-filters";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/table";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types/catalog";

function buildPageHref(page: number, q?: string, stock?: string) {
  const params = new URLSearchParams();
  if (page > 1) params.set("page", String(page));
  if (q) params.set("q", q);
  if (stock && stock !== "all") params.set("stock", stock);
  const qs = params.toString();
  return qs ? `/products?${qs}` : "/products";
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string; q?: string; stock?: string }>;
}) {
  const { page: pageRaw, q, stock } = await searchParams;
  const page = Math.max(1, Number(pageRaw) || 1);
  const pageSize = 12;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const queryText = q?.trim() ?? "";

  const supabase = await createClient();
  let query = supabase
    .from("products")
    .select("*", { count: "exact" })
    .order("name");

  if (queryText) {
    query = query.or(
      `name.ilike.%${queryText}%,description.ilike.%${queryText}%`,
    );
  }
  if (stock === "in") query = query.gt("stock", 0);
  else if (stock === "out") query = query.eq("stock", 0);

  const { data, count, error } = await query.range(from, to);
  const products = (data ?? []) as Product[];
  const totalPages = Math.max(1, Math.ceil((count ?? 0) / pageSize));

  return (
    <div>
      <div className="page-header">
        <div className="min-w-0">
          <h1 className="page-title">Produk</h1>
          <p className="page-desc">Pilih alat bantu dengar yang sesuai.</p>
        </div>
        <Link href="/orders/create" className="w-full sm:w-auto">
          <Button variant="secondary" className="w-full sm:w-auto">
            Buat pesanan
          </Button>
        </Link>
      </div>

      <ProductFilters q={q} stock={stock} />

      {error ? (
        <p className="text-sm text-danger" role="alert">
          Gagal memuat: {error.message}
        </p>
      ) : products.length === 0 ? (
        <div className="surface">
          <EmptyState
            title="Tidak ada produk"
            description={
              queryText || stock
                ? "Coba ubah filter pencarian."
                : "Belum ada katalog. Tunggu admin menambahkan produk."
            }
            action={
              queryText || stock ? (
                <Link href="/products">
                  <Button variant="secondary" size="sm">
                    Reset filter
                  </Button>
                </Link>
              ) : null
            }
          />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5 sm:gap-4 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {totalPages > 1 ? (
        <div className="mt-6 flex items-center justify-center gap-3 sm:mt-8">
          {page > 1 ? (
            <Link href={buildPageHref(page - 1, q, stock)}>
              <Button variant="secondary" size="sm">
                Sebelumnya
              </Button>
            </Link>
          ) : null}
          <span className="text-sm text-foreground-muted">
            {page} / {totalPages}
          </span>
          {page < totalPages ? (
            <Link href={buildPageHref(page + 1, q, stock)}>
              <Button variant="secondary" size="sm">
                Berikutnya
              </Button>
            </Link>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
