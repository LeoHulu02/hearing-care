"use client";

import { useActionState, useCallback, useEffect, useRef, useState } from "react";

import {
  createProductAction,
  updateProductAction,
  type ActionState,
} from "@/actions/catalog";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input, Textarea } from "@/components/ui/input";
import { FieldError, FieldHint, Label } from "@/components/ui/label";
import { useActionToast } from "@/hooks/use-action-toast";
import { productImageUrl, type Product } from "@/lib/types/catalog";

const initialState: ActionState = {};

export function ProductForm({
  product,
  onSuccess,
  onCancel,
}: {
  product?: Product;
  onSuccess?: () => void;
  onCancel?: () => void;
}) {
  const action = product ? updateProductAction : createProductAction;
  const [state, formAction, pending] = useActionState(action, initialState);
  const existingUrl = productImageUrl(product?.image_path);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(existingUrl);
  const [fileName, setFileName] = useState<string | null>(null);

  const handleSuccess = useCallback(() => {
    onSuccess?.();
  }, [onSuccess]);

  useActionToast(state, handleSuccess);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  function onImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    if (!file) {
      setPreviewUrl(existingUrl);
      setFileName(null);
      return;
    }
    setFileName(file.name);
    setPreviewUrl(URL.createObjectURL(file));
  }

  function clearSelectedImage() {
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (previewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(previewUrl);
    }
    setPreviewUrl(existingUrl);
    setFileName(null);
  }

  return (
    <form action={formAction} className="space-y-4">
      {product ? <input type="hidden" name="product_id" value={product.id} /> : null}

      <div>
        <Label htmlFor="product-name">Nama produk</Label>
        <Input
          id="product-name"
          name="name"
          required
          defaultValue={product?.name}
        />
        <FieldError>{state.fieldErrors?.name?.[0]}</FieldError>
      </div>

      <div>
        <Label htmlFor="product-image">Foto</Label>
        <div className="mt-1.5 flex items-start gap-3">
          <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md border border-border bg-surface-muted">
            {previewUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={previewUrl}
                alt="Preview produk"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center px-2 text-center text-[11px] leading-tight text-foreground-muted">
                Belum ada foto
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1 space-y-2">
            <Input
              ref={fileInputRef}
              id="product-image"
              name="image"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="h-auto py-2"
              onChange={onImageChange}
            />
            <FieldHint>
              JPG/PNG/WebP, max 2MB.
              {fileName ? ` Dipilih: ${fileName}` : null}
              {!fileName && product?.image_path
                ? " Kosongkan jika tetap pakai foto lama."
                : null}
            </FieldHint>
            {fileName ? (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={clearSelectedImage}
              >
                Batalkan foto baru
              </Button>
            ) : null}
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="product-description">Deskripsi</Label>
        <Textarea
          id="product-description"
          name="description"
          rows={3}
          defaultValue={product?.description ?? ""}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="product-price">Harga (Rp)</Label>
          <Input
            id="product-price"
            name="price"
            type="number"
            min={0}
            required
            defaultValue={product ? Number(product.price) : undefined}
          />
          <FieldError>{state.fieldErrors?.price?.[0]}</FieldError>
        </div>
        <div>
          <Label htmlFor="product-stock">Stok</Label>
          <Input
            id="product-stock"
            name="stock"
            type="number"
            min={0}
            required
            defaultValue={product?.stock ?? 0}
          />
          <FieldError>{state.fieldErrors?.stock?.[0]}</FieldError>
        </div>
      </div>

      <DialogFooter className="border-0 px-0 pb-0 pt-2">
        {onCancel ? (
          <Button
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={onCancel}
          >
            Batal
          </Button>
        ) : null}
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan..." : product ? "Simpan" : "Tambah produk"}
        </Button>
      </DialogFooter>
    </form>
  );
}
