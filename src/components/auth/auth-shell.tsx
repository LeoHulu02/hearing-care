import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

export function AuthBrandPanel() {
  return (
    <aside className="relative hidden min-h-screen overflow-hidden lg:flex lg:w-[46%] xl:w-[48%]">
      <div className="absolute inset-0 bg-[#0c1f1c]" aria-hidden />
      <div className="auth-atmosphere" aria-hidden />
      <div className="auth-grid" aria-hidden />

      <div className="relative z-10 flex w-full flex-col justify-between px-10 py-12 xl:px-14">
        <Link
          href="/"
          className="auth-fade-in text-sm font-medium tracking-[0.18em] text-white/70 uppercase"
        >
          Hearing Care
        </Link>

        <div className="auth-fade-in-up max-w-md">
          <p className="mb-4 text-xs font-medium tracking-[0.2em] text-teal-200/70 uppercase">
            Klinik · Pendengaran
          </p>
          <h1 className="font-[family-name:var(--font-auth-display)] text-[2.75rem] leading-[1.12] tracking-tight text-white xl:text-[3.25rem]">
            Kejelasan yang terasa tenang.
          </h1>
          <p className="mt-5 max-w-sm text-[15px] leading-relaxed text-white/65">
            Pesan alat bantu dengar dengan alur yang rapi — pengalaman yang
            tenang untuk pelanggan, operasional yang profesional untuk klinik.
          </p>
        </div>

        <ul className="auth-fade-in flex flex-wrap gap-x-6 gap-y-2 text-xs tracking-wide text-white/45">
          <li>Privat & aman</li>
          <li>Siap operasional klinik</li>
          <li>Alur pemesanan jelas</li>
        </ul>
      </div>
    </aside>
  );
}

export function AuthFormFrame({
  title,
  description,
  children,
  notice,
}: {
  title: string;
  description: string;
  children: ReactNode;
  notice?: ReactNode;
}) {
  return (
    <div className="auth-fade-in-up mx-auto w-full max-w-[420px]">
      <div className="mb-8 lg:mb-10">
        <Link
          href="/"
          className="font-[family-name:var(--font-auth-display)] text-2xl tracking-tight text-foreground lg:hidden"
        >
          Hearing Care
        </Link>
        <p className="mt-6 text-xs font-medium tracking-[0.18em] text-foreground-muted uppercase lg:mt-0">
          Akun
        </p>
        <h1 className="mt-2 font-[family-name:var(--font-auth-display)] text-[2rem] leading-tight tracking-tight text-foreground md:text-[2.25rem]">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-foreground-secondary">
          {description}
        </p>
      </div>

      {notice}

      <div
        className={cn(
          "border border-border/80 bg-surface/90 p-6 backdrop-blur-sm sm:p-8",
          "shadow-[0_1px_0_rgba(15,23,42,0.04)]",
        )}
      >
        {children}
      </div>
    </div>
  );
}
