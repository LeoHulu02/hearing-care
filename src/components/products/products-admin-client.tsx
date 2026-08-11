"use client";

import { useState } from "react";

import {
  deleteProductAction,
} from "@/actions/catalog";
import { ProductForm } from "@/components/products/product-form";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import {
  Dialog,
  DialogBody,
  DialogHeader,
} from "@/components/ui/dialog";
import { StatusBadge } from "@/components/ui/status-badge";
import {
  EmptyState,
  Table,
  TBody,
  Td,
  Th,
  THead,
  Tr,
} from "@/components/ui/table";
import { productImageUrl, type Product } from "@/lib/types/catalog";
import { formatIdr } from "@/lib/utils";

export function ProductsAdminClient({ products }: { products: Product[] }) {
  const [createOpen, setCreateOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [deleteProduct, setDeleteProduct] = useState<Product | null>(null);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-desc">Katalog alat bantu dengar.</p>
        </div>
        <Button type="button" onClick={() => setCreateOpen(true)}>
          Tambah produk
        </Button>
      </div>

      {products.length === 0 ? (
        <div className="surface">
          <EmptyState
            title="No products yet"
            description="Tambah produk pertama untuk mulai menerima pesanan."
            action={
              <Button size="sm" onClick={() => setCreateOpen(true)}>
                Tambah produk
              </Button>
            }
          />
        </div>
      ) : (
        <Table>
          <THead>
            <tr>
              <Th>Product</Th>
              <Th>Price</Th>
              <Th>Stock</Th>
              <Th>Availability</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </THead>
          <TBody>
            {products.map((product) => {
              const img = productImageUrl(product.image_path);
              return (
                <Tr key={product.id}>
                  <Td>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 overflow-hidden rounded-md bg-surface-muted">
                        {img ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={img}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                        ) : null}
                      </div>
                      <div>
                        <p className="font-medium">{product.name}</p>
                        <p className="line-clamp-1 text-xs text-foreground-muted">
                          {product.description || "No description"}
                        </p>
                      </div>
                    </div>
                  </Td>
                  <Td>{formatIdr(product.price)}</Td>
                  <Td>{product.stock}</Td>
                  <Td>
                    <StatusBadge
                      status={product.stock > 0 ? "in_stock" : "out_of_stock"}
                    />
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setEditProduct(product)}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() => setDeleteProduct(product)}
                      >
                        Delete
                      </Button>
                    </div>
                  </Td>
                </Tr>
              );
            })}
          </TBody>
        </Table>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogHeader
          title="Tambah produk"
          description="Isi detail produk baru."
        />
        <DialogBody>
          <ProductForm
            key="create"
            onCancel={() => setCreateOpen(false)}
            onSuccess={() => setCreateOpen(false)}
          />
        </DialogBody>
      </Dialog>

      <Dialog
        open={!!editProduct}
        onOpenChange={(open) => !open && setEditProduct(null)}
      >
        <DialogHeader
          title="Edit produk"
          description="Perbarui detail produk."
        />
        <DialogBody>
          {editProduct ? (
            <ProductForm
              key={editProduct.id}
              product={editProduct}
              onCancel={() => setEditProduct(null)}
              onSuccess={() => setEditProduct(null)}
            />
          ) : null}
        </DialogBody>
      </Dialog>

      <ConfirmDeleteDialog
        open={!!deleteProduct}
        onOpenChange={(open) => !open && setDeleteProduct(null)}
        title="Hapus produk?"
        description={`Hapus "${deleteProduct?.name ?? ""}" dari katalog.`}
        onConfirm={async () => {
          if (!deleteProduct) return { error: "Produk tidak valid." };
          return deleteProductAction(deleteProduct.id);
        }}
      />
    </>
  );
}
