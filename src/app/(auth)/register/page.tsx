import type { Metadata } from "next";

import { AuthFormFrame } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Daftar" };

export default function RegisterPage() {
  return (
    <AuthFormFrame
      title="Buat akun Anda"
      description="Daftar sebagai pelanggan untuk menjelajah katalog dan memesan dengan mudah."
    >
      <RegisterForm />
    </AuthFormFrame>
  );
}
