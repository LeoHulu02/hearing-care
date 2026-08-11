import Link from "next/link";

import { CreateOrderForm } from "@/components/orders/create-order-form";
import { EmptyState } from "@/components/ui/table";
import { createClient } from "@/lib/supabase/server";
import type { Product } from "@/lib/types/catalog";

export default async function CreateOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ product?: string }>;
}) {
  const { product: selectedProductId } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .gt("stock", 0)
    .order("name");

  const products = (data ?? []) as Product[];

  return (
    <div>
      <nav className="mb-6 text-sm text-foreground-muted" aria-label="Breadcrumb">
        <Link href="/products" className="link-underline">
          Produk
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">Buat pesanan</span>
      </nav>

      <div className="mb-8">
        <h1 className="page-title">Buat pesanan</h1>
        <p className="page-desc">Pilih produk dan jumlah.</p>
      </div>

      {products.length === 0 ? (
        <div className="surface">
          <EmptyState
            title="Tidak ada stok"
            description="Semua produk sedang habis."
          />
        </div>
      ) : (
        <CreateOrderForm
          products={products}
          selectedProductId={selectedProductId}
        />
      )}
    </div>
  );
}
