"use client";

import { useActionState } from "react";
import Link from "next/link";

import {
  forgotPasswordAction,
  type AuthActionState,
} from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError, Label } from "@/components/ui/label";
import { useActionToast } from "@/hooks/use-action-toast";

const initialState: AuthActionState = {};

const authInputClass =
  "h-11 rounded-md border-border/80 bg-background/60 px-3.5 text-[15px]";

export function ForgotPasswordForm() {
  const [state, formAction, pending] = useActionState(
    forgotPasswordAction,
    initialState,
  );
  useActionToast(state);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="nama@email.com"
          className={authInputClass}
        />
        <FieldError>{state.fieldErrors?.email?.[0]}</FieldError>
      </div>

      <Button
        type="submit"
        className="h-11 w-full text-[15px]"
        size="lg"
        disabled={pending}
      >
        {pending ? "Mengirim..." : "Kirim link reset"}
      </Button>

      <p className="pt-1 text-center text-sm text-foreground-secondary">
        <Link
          href="/login"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Kembali ke masuk
        </Link>
      </p>
    </form>
  );
}
