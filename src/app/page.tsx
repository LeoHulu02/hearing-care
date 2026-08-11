import Link from "next/link";

import { Button } from "@/components/ui/button";

// REDESIGN: brand-first hero, no gradient soup, no stats clutter in first viewport
export default function MarketingPage() {
  return (
    <main className="flex min-h-screen flex-col bg-background">
      <header className="mx-auto flex w-full max-w-[1100px] items-center justify-between px-5 py-5">
        <Link href="/" className="text-sm font-semibold tracking-tight text-foreground">
          Hearing Care
        </Link>
        <div className="flex items-center gap-2">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Masuk
            </Button>
          </Link>
          <Link href="/register">
            <Button size="sm">Daftar</Button>
          </Link>
        </div>
      </header>

      <section className="mx-auto flex w-full max-w-[1100px] flex-1 flex-col justify-center px-5 pb-24 pt-16">
        <p className="section-label mb-4">Order management</p>
        <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-foreground sm:text-[44px]">
          Hearing Care
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-foreground-secondary">
          Katalog alat bantu dengar dan pemesanan yang jelas untuk pelanggan —
          operasional yang tenang untuk tim klinik.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/register">
            <Button size="lg">Mulai daftar</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="secondary">
              Sudah punya akun
            </Button>
          </Link>
        </div>
      </section>
    </main>
  );
}
