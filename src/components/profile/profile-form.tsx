"use client";

import { useActionState } from "react";

import { updateProfileAction, type ActionState } from "@/actions/catalog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError, FieldHint, Label } from "@/components/ui/label";
import { useActionToast } from "@/hooks/use-action-toast";
import type { Profile } from "@/lib/types";

const initialState: ActionState = {};

export function ProfileForm({ profile }: { profile: Profile }) {
  const [state, formAction, pending] = useActionState(
    updateProfileAction,
    initialState,
  );

  useActionToast(state);

  return (
    <form action={formAction} className="surface max-w-[720px] space-y-4 p-5">
      <div>
        <Label htmlFor="full_name">Nama</Label>
        <Input
          id="full_name"
          name="full_name"
          required
          defaultValue={profile.full_name}
        />
        <FieldError>{state.fieldErrors?.full_name?.[0]}</FieldError>
      </div>
      <div>
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={profile.email} disabled />
        <FieldHint>Email dikelola Auth — tidak diubah di sini.</FieldHint>
      </div>
      <div>
        <Label htmlFor="phone">Telepon</Label>
        <Input
          id="phone"
          name="phone"
          defaultValue={profile.phone ?? ""}
          maxLength={20}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="password">Password baru</Label>
          <Input
            id="password"
            name="password"
            type="password"
            minLength={8}
            autoComplete="new-password"
          />
        </div>
        <div>
          <Label htmlFor="confirm_password">Konfirmasi</Label>
          <Input
            id="confirm_password"
            name="confirm_password"
            type="password"
            minLength={8}
            autoComplete="new-password"
          />
          <FieldError>{state.fieldErrors?.confirm_password?.[0]}</FieldError>
        </div>
      </div>

      <div className="flex justify-end border-t border-border pt-4">
        <Button type="submit" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan"}
        </Button>
      </div>
    </form>
  );
}
