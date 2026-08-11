"use client";

import { useActionState, useState } from "react";

import {
  updateOrderStatusAction,
  type ActionState,
} from "@/actions/catalog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogFooter,
  DialogHeader,
} from "@/components/ui/dialog";
import { Select } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useActionToast } from "@/hooks/use-action-toast";
import type { OrderStatus } from "@/lib/types";

const initialState: ActionState = {};

const options: { value: OrderStatus; label: string }[] = [
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "completed", label: "Completed" },
  { value: "cancelled", label: "Cancelled" },
];

export function OrderStatusForm({
  orderId,
  currentStatus,
  stockDecremented = false,
}: {
  orderId: string;
  currentStatus: OrderStatus;
  stockDecremented?: boolean;
}) {
  const [state, formAction, pending] = useActionState(
    updateOrderStatusAction,
    initialState,
  );
  const [status, setStatus] = useState<OrderStatus>(currentStatus);
  const [confirmOpen, setConfirmOpen] = useState(false);

  useActionToast(state);

  const needsConfirm =
    status === "completed" &&
    currentStatus !== "completed" &&
    !stockDecremented;

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    if (needsConfirm && !confirmOpen) {
      e.preventDefault();
      setConfirmOpen(true);
    }
  }

  return (
    <>
      <form action={formAction} onSubmit={onSubmit} className="space-y-4">
        <input type="hidden" name="order_id" value={orderId} />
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
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </Select>
        </div>
        <p className="text-xs text-foreground-muted">
          Completed mengurangi stok
          {stockDecremented ? " (sudah diterapkan)." : "."}
        </p>
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan status"}
        </Button>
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
            <input type="hidden" name="order_id" value={orderId} />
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
