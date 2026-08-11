import type { Metadata } from "next";

import { AuthFormFrame } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Masuk" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; registered?: string }>;
}) {
  const params = await searchParams;

  return (
    <AuthFormFrame
      title="Selamat datang kembali"
      description="Masuk dengan email dan password untuk melanjutkan pemesanan."
      notice={
        params.registered === "1" ? (
          <p className="mb-5 border border-border bg-accent-subtle px-4 py-3 text-sm text-foreground-secondary">
            Akun berhasil dibuat. Jika Confirm email aktif di Supabase,
            konfirmasi dulu sebelum masuk.
          </p>
        ) : null
      }
    >
      <LoginForm nextPath={params.next} />
    </AuthFormFrame>
  );
}
