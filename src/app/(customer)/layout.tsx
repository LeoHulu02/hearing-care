import Link from "next/link";

import { LogoutButton } from "@/components/auth/logout-button";
import {
  CustomerBottomNav,
  CustomerMobileTopNav,
  CustomerTopNav,
} from "@/components/customer/customer-nav";
import { createClient } from "@/lib/supabase/server";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = user
    ? await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle()
    : { data: null };

  return (
    <div className="relative min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-surface">
        <div className="mx-auto flex h-12 max-w-[1100px] items-center justify-between gap-3 px-4 md:h-14 md:px-5">
          <Link
            href="/products"
            className="min-w-0 shrink truncate text-sm font-semibold tracking-tight text-foreground"
          >
            Hearing Care
          </Link>
          <div className="flex items-center gap-2">
            <CustomerTopNav fullName={profile?.full_name} />
            {/* Mobile: always-visible logout */}
            <div className="md:hidden">
              <LogoutButton label="Keluar" size="sm" tone="danger" />
            </div>
          </div>
        </div>
        <CustomerMobileTopNav />
      </header>
      <main className="page-shell pb-24 md:pb-10">{children}</main>
      <CustomerBottomNav />
    </div>
  );
}
