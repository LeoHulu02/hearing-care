"use client";

import { useActionState } from "react";
import Link from "next/link";

import { loginAction, type AuthActionState } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FieldError, Label } from "@/components/ui/label";
import { useActionToast } from "@/hooks/use-action-toast";

const initialState: AuthActionState = {};

const authInputClass =
  "h-11 rounded-md border-border/80 bg-background/60 px-3.5 text-[15px]";

export function LoginForm({ nextPath }: { nextPath?: string }) {
  const [state, formAction, pending] = useActionState(loginAction, initialState);
  useActionToast(state);

  return (
    <form action={formAction} className="space-y-5">
      {nextPath ? <input type="hidden" name="next" value={nextPath} /> : null}

      <div>
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="nama@email.com"
          className={authInputClass}
        />
        <FieldError>{state.fieldErrors?.email?.[0]}</FieldError>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <Label htmlFor="password" className="mb-0">
            Password
          </Label>
          <Link
            href="/forgot-password"
            className="text-xs font-medium text-accent underline-offset-4 hover:underline"
          >
            Lupa password?
          </Link>
        </div>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className={authInputClass}
        />
        <FieldError>{state.fieldErrors?.password?.[0]}</FieldError>
      </div>

      <Button
        type="submit"
        className="mt-1 h-11 w-full text-[15px]"
        size="lg"
        disabled={pending}
      >
        {pending ? "Sedang masuk..." : "Masuk"}
      </Button>

      <p className="pt-1 text-center text-sm text-foreground-secondary">
        Belum punya akun?{" "}
        <Link
          href="/register"
          className="font-medium text-accent underline-offset-4 hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </form>
  );
}
