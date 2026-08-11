"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { useActionState } from "react";

import {
  deleteOrderAction,
  updateOrderStatusAction,
  type ActionState,
} from "@/actions/catalog";
import { Button } from "@/components/ui/button";
import { ConfirmDeleteDialog } from "@/components/ui/confirm-delete-dialog";
import {
  Dialog,
  DialogBody,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Input, Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { useActionToast } from "@/hooks/use-action-toast";
import type { OrderStatus } from "@/lib/types";
import type { Order as OrderRow } from "@/lib/types/catalog";
import { formatIdr } from "@/lib/utils";

const statuses: OrderStatus[] = [
  "pending",
  "processing",
  "completed",
  "cancelled",
];

const statusOptions: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

const initialState: ActionState = {};

function OrderStatusDialogForm({
  order,
  onSuccess,
  onCancel,
}: {
  order: OrderRow;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    updateOrderStatusAction,
    initialState,
  );
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleSuccess = useCallback(() => {
    onSuccess();
  }, [onSuccess]);

  useActionToast(state, handleSuccess);

  const needsConfirm =
    status === "completed" &&
    order.status !== "completed" &&
    !order.stock_decremented;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (needsConfirm && !confirmOpen) {
      e.preventDefault();
      setConfirmOpen(true);
    }
  }

  return (
    <>
      <form action={formAction} onSubmit={onSubmit} className="space-y-4">
        <input type="hidden" name="order_id" value={order.id} />
        <div className="rounded-md border border-border bg-surface-muted px-3 py-2 text-sm">
          <p className="font-medium">{order.order_code}</p>
          <p className="text-foreground-secondary">
            {order.profiles?.full_name ?? "—"} · {formatIdr(order.total_price)}
          </p>
        </div>
        <div>
          <Label htmlFor="status">Status</Label>
          <Select
            id="status"
            name="status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as OrderStatus);
              setConfirmOpen(false);
            }}
          >
            {statusOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
        <p className="text-xs text-foreground-muted">
          Completed mengurangi stok
          {order.stock_decremented ? " (sudah diterapkan)." : "."}
        </p>
        <DialogFooter className="border-0 px-0 pb-0 pt-2">
          <Button
            type="button"
            variant="secondary"
            disabled={pending}
            onClick={onCancel}
          >
            Batal
          </Button>
          <Button type="submit" disabled={pending}>
            {pending ? "Menyimpan..." : "Simpan status"}
          </Button>
        </DialogFooter>
      </form>

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen} className="sm:max-w-sm">
        <DialogHeader
          title="Set Completed?"
          description="Stok produk akan dikurangi sesuai item pesanan."
        />
        <DialogFooter>
          <Button
            type="button"
            variant="secondary"
            onClick={() => setConfirmOpen(false)}
          >
            Batal
          </Button>
          <form action={formAction}>
            <input type="hidden" name="order_id" value={order.id} />
            <input type="hidden" name="status" value="completed" />
            <Button type="submit" disabled={pending}>
              Ya, completed
            </Button>
          </form>
        </DialogFooter>
      </Dialog>
    </>
  );
}

export function OrdersAdminClient({
  orders,
  status,
  from,
  until,
}: {
  orders: OrderRow[];
  status?: string;
  from?: string;
  until?: string;
}) {
  const [editOrder, setEditOrder] = useState<OrderRow | null>(null);
  const [deleteOrder, setDeleteOrder] = useState<OrderRow | null>(null);

  return (
    <>
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-desc">Kelola status pesanan pelanggan.</p>
        </div>
      </div>

      <form className="mb-4 flex flex-wrap items-end gap-3 border border-border bg-surface p-4">
        <Select name="status" defaultValue={status ?? ""} className="w-40">
          <option value="">All statuses</option>
          {statuses.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
        <Input type="date" name="from" defaultValue={from} className="w-auto" />
        <Input type="date" name="until" defaultValue={until} className="w-auto" />
        <Button type="submit" variant="secondary" size="sm">
          Filter
        </Button>
      </form>

      {orders.length === 0 ? (
        <div className="surface">
          <EmptyState
            title="No orders yet"
            description="Pesanan pelanggan akan muncul di sini."
          />
        </div>
      ) : (
        <Table>
          <THead>
            <tr>
              <Th>Order</Th>
              <Th>Customer</Th>
              <Th>Products</Th>
              <Th>Total</Th>
              <Th>Status</Th>
              <Th>Date</Th>
              <Th className="text-right">Actions</Th>
            </tr>
          </THead>
          <TBody>
            {orders.map((order) => {
              const names =
                order.order_items
                  ?.map((i) => i.product?.name)
                  .filter(Boolean)
                  .join(", ") || "—";
              const qty =
                order.order_items?.reduce((sum, i) => sum + i.quantity, 0) ?? 0;

              return (
                <Tr key={order.id}>
                  <Td className="font-medium">
                    <Link
                      href={`/admin/orders/${order.id}`}
                      className="link-underline"
                    >
                      {order.order_code}
                    </Link>
                  </Td>
                  <Td>{order.profiles?.full_name ?? "—"}</Td>
                  <Td>
                    <p className="line-clamp-1 max-w-[200px]">{names}</p>
                    <p className="text-xs text-foreground-muted">Qty {qty}</p>
                  </Td>
                  <Td>{formatIdr(order.total_price)}</Td>
                  <Td>
                    <StatusBadge status={order.status} />
                  </Td>
                  <Td className="text-foreground-secondary">
                    {new Date(order.created_at).toLocaleString("id-ID")}
                  </Td>
                  <Td>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => setEditOrder(order)}
                      >
                        Edit
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="danger"
                        onClick={() => setDeleteOrder(order)}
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

      <Dialog
        open={!!editOrder}
        onOpenChange={(open) => !open && setEditOrder(null)}
      >
        <DialogHeader
          title="Update status"
          description="Ubah status pesanan."
        />
        <DialogBody>
          {editOrder ? (
            <OrderStatusDialogForm
              key={editOrder.id}
              order={editOrder}
              onCancel={() => setEditOrder(null)}
              onSuccess={() => setEditOrder(null)}
            />
          ) : null}
        </DialogBody>
      </Dialog>

      <ConfirmDeleteDialog
        open={!!deleteOrder}
        onOpenChange={(open) => !open && setDeleteOrder(null)}
        title="Hapus pesanan?"
        description={`Hapus ${deleteOrder?.order_code ?? "pesanan"} secara permanen.`}
        onConfirm={async () => {
          if (!deleteOrder) return { error: "Pesanan tidak valid." };
          return deleteOrderAction(deleteOrder.id);
        }}
      />
    </>
  );
}
