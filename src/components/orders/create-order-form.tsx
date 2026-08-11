"use client";

import { useActionState, useMemo, useState } from "react";

import { createOrderAction, type ActionState } from "@/actions/catalog";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";
import { FieldError, Label } from "@/components/ui/label";
import { useActionToast } from "@/hooks/use-action-toast";
import type { Product } from "@/lib/types/catalog";
import { formatIdr } from "@/lib/utils";

const initialState: ActionState = {};

export function CreateOrderForm({
  products,
  selectedProductId,
}: {
  products: Product[];
  selectedProductId?: string;
}) {
  const [state, formAction, pending] = useActionState(
    createOrderAction,
    initialState,
  );
  useActionToast(state);
  const [productId, setProductId] = useState(selectedProductId ?? "");
  const [quantity, setQuantity] = useState(1);

  const selected = useMemo(
    () => products.find((p) => p.id === productId),
    [products, productId],
  );
  const maxQty = selected?.stock ?? 1;
  const total = selected ? Number(selected.price) * quantity : 0;

  return (
    <div className="grid gap-6 pb-24 md:pb-0 lg:grid-cols-[1fr_280px] lg:gap-8">
      <form
        id="create-order-form"
        action={formAction}
        className="surface max-w-[720px] space-y-5 p-4 sm:p-5"
      >
        <div>
          <Label htmlFor="product_id">Produk</Label>
          <Select
            id="product_id"
            name="product_id"
            required
            value={productId}
            onChange={(e) => {
              setProductId(e.target.value);
              setQuantity(1);
            }}
          >
            <option value="">Pilih produk</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name} — {formatIdr(product.price)} (Stok:{" "}
                {product.stock})
              </option>
            ))}
          </Select>
          <FieldError>{state.fieldErrors?.product_id?.[0]}</FieldError>
        </div>

        <div>
          <Label htmlFor="quantity">Jumlah</Label>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              aria-label="Kurangi"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            >
              −
            </Button>
            <Input
              id="quantity"
              name="quantity"
              type="number"
              min={1}
              max={maxQty}
              value={quantity}
              onChange={(e) =>
                setQuantity(
                  Math.max(1, Math.min(maxQty, Number(e.target.value) || 1)),
                )
              }
              className="w-20 text-center"
              required
            />
            <Button
              type="button"
              variant="secondary"
              size="sm"
              aria-label="Tambah"
              onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))}
            >
              +
            </Button>
          </div>
          <FieldError>{state.fieldErrors?.quantity?.[0]}</FieldError>
        </div>

        {selected ? (
          <p className="hidden text-sm text-foreground-secondary md:block">
            Estimasi:{" "}
            <span className="font-semibold text-foreground">
              {formatIdr(total)}
            </span>
          </p>
        ) : null}

        <div className="hidden justify-end border-t border-border pt-4 md:flex">
          <Button type="submit" size="lg" disabled={pending || !productId}>
            {pending ? "Memproses..." : "Konfirmasi pesanan"}
          </Button>
        </div>
      </form>

      <aside className="hidden h-fit border border-border bg-surface p-5 text-sm lg:block">
        <p className="section-label mb-3">Ringkasan</p>
        {selected ? (
          <div className="space-y-2">
            <p className="font-medium text-foreground">{selected.name}</p>
            <p className="text-foreground-secondary">Stok {selected.stock}</p>
            <p className="font-semibold">{formatIdr(selected.price)} / unit</p>
            <p className="pt-2 text-base font-semibold">
              Total {formatIdr(total)}
            </p>
          </div>
        ) : (
          <p className="text-foreground-muted">Pilih produk terlebih dahulu.</p>
        )}
      </aside>

      {/* Mobile sticky submit above bottom tabs */}
      <div className="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-30 border-t border-border bg-surface px-4 py-3 md:hidden">
        <div className="mx-auto flex max-w-[1100px] items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-foreground-muted">
              {selected ? selected.name : "Pilih produk"}
            </p>
            <p className="text-sm font-semibold">
              {selected ? formatIdr(total) : "—"}
            </p>
          </div>
          <Button
            type="submit"
            form="create-order-form"
            size="lg"
            className="shrink-0"
            disabled={pending || !productId}
          >
            {pending ? "Memproses..." : "Konfirmasi"}
          </Button>
        </div>
      </div>
    </div>
  );
}
