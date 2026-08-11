import Link from "next/link";

import { StatusBadge } from "@/components/ui/status-badge";
import { productImageUrl, type Product } from "@/lib/types/catalog";
import { formatIdr } from "@/lib/utils";

// Mobile-first: whole card tappable, dense padding
export function ProductCard({ product }: { product: Product }) {
  const imageUrl = productImageUrl(product.image_path);
  const description =
    product.description && product.description.length > 70
      ? `${product.description.slice(0, 70)}…`
      : product.description || "Deskripsi belum tersedia.";

  return (
    <Link
      href={`/products/${product.id}`}
      className="group flex flex-col border border-border bg-surface p-2.5 transition-colors duration-100 hover:border-border-strong sm:p-4"
    >
      <article className="flex h-full flex-col">
        <div className="relative mb-2 aspect-[4/3] overflow-hidden rounded-md bg-surface-muted sm:mb-3">
          {imageUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={imageUrl}
              alt={product.name}
              className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm font-medium text-foreground-muted">
              HC
            </div>
          )}
        </div>

        <div className="mb-1.5 flex items-start justify-between gap-1.5 sm:mb-2 sm:gap-2">
          <h2 className="line-clamp-2 text-xs font-semibold leading-snug text-foreground sm:text-sm">
            {product.name}
          </h2>
          <StatusBadge
            compact
            status={product.stock > 0 ? "in_stock" : "out_of_stock"}
          />
        </div>

        <p className="mb-3 hidden flex-grow text-sm leading-relaxed text-foreground-secondary sm:mb-4 sm:line-clamp-2 sm:block">
          {description}
        </p>

        <div className="mt-auto border-t border-border pt-2 sm:pt-3">
          <p className="text-sm font-semibold text-foreground sm:text-base">
            {formatIdr(product.price)}
          </p>
        </div>
      </article>
    </Link>
  );
}
