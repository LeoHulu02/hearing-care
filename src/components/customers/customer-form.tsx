"use client";

import { useCallback } from "react";
import { useActionState } from "react";

import {
  updateCustomerAction,
  type ActionState,
} from "@/actions/catalog";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { FieldError, FieldHint, Label } from "@/components/ui/label";
import { useActionToast } from "@/hooks/use-action-toast";
import type { Profile } from "@/lib/types";

const initialState: ActionState = {};

export function CustomerForm({
  customer,
  onSuccess,
  onCancel,
}: {
  customer: Profile;
  onSuccess?: () => void;
  onCancel?: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    updateCustomerAction,
    initialState,
  );

  const handleSuccess = useCallback(() => {
    onSuccess?.();
  }, [onSuccess]);

  useActionToast(state, handleSuccess);

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="customer_id" value={customer.id} />

      <div>
        <Label htmlFor="full_name">Nama</Label>
        <Input
          id="full_name"
          name="full_name"
          required
          defaultValue={customer.full_name}
        />
        <FieldError>{state.fieldErrors?.full_name?.[0]}</FieldError>
      </div>

      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={customer.email} disabled />
        <FieldHint>Email dikelola Supabase Auth.</FieldHint>
      </div>

      <div>
        <Label htmlFor="phone">Telepon</Label>
        <Input
          id="phone"
          name="phone"
          defaultValue={customer.phone ?? ""}
          maxLength={20}
        />
      </div>

      <p className="text-xs text-foreground-muted">
        Role tidak dapat diubah dari halaman ini.
      </p>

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
          {pending ? "Menyimpan..." : "Simpan"}
        </Button>
      </DialogFooter>
    </form>
  );
}
