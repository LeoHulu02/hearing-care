import Link from "next/link";
import { notFound } from "next/navigation";

import { Button } from "@/components/ui/button";
import { StatusBadge } from "@/components/ui/status-badge";
import { createClient } from "@/lib/supabase/server";
import { productImageUrl, type Product } from "@/lib/types/catalog";
import { formatIdr } from "@/lib/utils";

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (!data) notFound();
  const product = data as Product;
  const imageUrl = productImageUrl(product.image_path);
  const inStock = product.stock > 0;

  return (
    <div className="pb-24 md:pb-0">
      <nav className="mb-4 text-sm text-foreground-muted md:mb-6" aria-label="Breadcrumb">
        <Link href="/products" className="link-underline">
          Produk
        </Link>
        <span className="mx-2">/</span>
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-6 md:gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="aspect-[4/3] overflow-hidden rounded-md border border-border bg-surface-muted">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-foreground-muted">
              HC
            </div>
          )}
        </div>

        <div>
          <StatusBadge status={inStock ? "in_stock" : "out_of_stock"} />
          <h1 className="mt-3 text-2xl font-semibold tracking-tight md:text-3xl">
            {product.name}
          </h1>
          <p className="mt-3 text-xl font-semibold text-foreground">
            {formatIdr(product.price)}
          </p>
          <p className="mt-4 text-sm leading-relaxed text-foreground-secondary">
            {product.description || "Deskripsi belum tersedia."}
          </p>
          <p className="mt-3 text-sm text-foreground-muted">
            Stok: {product.stock}
          </p>

          {/* Desktop / tablet in-flow CTAs */}
          <div className="mt-8 hidden flex-wrap gap-2 md:flex">
            {inStock ? (
              <Link href={`/orders/create?product=${product.id}`}>
                <Button size="lg">Pesan sekarang</Button>
              </Link>
            ) : (
              <Button size="lg" disabled>
                Stok habis
              </Button>
            )}
            <Link href="/products">
              <Button size="lg" variant="secondary">
                Kembali
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile sticky CTA above bottom tabs */}
      <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 border-t border-border bg-surface px-4 py-3 md:hidden">
        <div className="mx-auto flex max-w-[1100px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-foreground-muted">{product.name}</p>
            <p className="text-sm font-semibold">{formatIdr(product.price)}</p>
          </div>
          {inStock ? (
            <Link href={`/orders/create?product=${product.id}`} className="shrink-0">
              <Button size="lg">Pesan sekarang</Button>
            </Link>
          ) : (
            <Button size="lg" disabled>
              Stok habis
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
