import type { Metadata } from "next";

import { AuthFormFrame } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata: Metadata = { title: "Lupa password" };

export default function ForgotPasswordPage() {
  return (
    <AuthFormFrame
      title="Atur ulang password"
      description="Masukkan email akun Anda. Kami akan kirimkan link reset yang aman."
    >
      <ForgotPasswordForm />
    </AuthFormFrame>
  );
}
