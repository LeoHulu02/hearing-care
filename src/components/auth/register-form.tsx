"use client";

import { useActionState } from "react";
import Link from "next/link";

import { registerAction, type AuthActionState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError, Label } from "@/components/ui/label";
import { useActionToast } from "@/hooks/use-action-toast";

const initialState: AuthActionState = {};

const authInputClass =
  "h-11 rounded-md border-border/80 bg-background/60 px-3.5 text-[15px]";

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(
    registerAction,
    initialState,
  );
  useActionToast(state);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <Label htmlFor="full_name">Nama lengkap</Label>
        <Input
          id="full_name"
          name="full_name"
          required
          autoComplete="name"
          placeholder="Nama Anda"
          className={authInputClass}
        />
        <FieldError>{state.fieldErrors?.full_name?.[0]}</FieldError>
      </div>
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
      <div>
        <Label htmlFor="phone">Telepon (opsional)</Label>
        <Input
          id="phone"
          name="phone"
          type="tel"
          maxLength={20}
          placeholder="08…"
          className={authInputClass}
        />
        <FieldError>{state.fieldErrors?.phone?.[0]}</FieldError>
      </div>
      <div>
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={authInputClass}
        />
        <FieldError>{state.fieldErrors?.password?.[0]}</FieldError>
      </div>
      <div>
        <Label htmlFor="confirm_password">Konfirmasi password</Label>
        <Input
          id="confirm_password"
          name="confirm_password"
          type="password"
          required
          minLength={8}
          autoComplete="new-password"
          className={authInputClass}
        />
        <FieldError>{state.fieldErrors?.confirm_password?.[0]}</FieldError>
      </div>

      <Button
        type="submit"
        className="mt-2 h-11 w-full text-[15px]"
        size="lg"
        disabled={pending}
      >
        {pending ? "Membuat akun..." : "Buat akun"}
      </Button>

      <p className="pt-1 text-center text-sm text-foreground-secondary">
        Sudah punya akun?{" "}
        <Link
          href="/login"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Masuk
        </Link>
      </p>
    </form>
  );
}
