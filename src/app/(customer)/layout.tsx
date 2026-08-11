import Link from "next/link";

import {
  CustomerBottomNav,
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
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-surface">
        <div className="mx-auto flex h-12 max-w-[1100px] items-center justify-between gap-4 px-4 md:h-14 md:px-5">
          <Link
            href="/products"
            className="shrink-0 text-sm font-semibold tracking-tight text-foreground"
          >
            Hearing Care
          </Link>
          <CustomerTopNav fullName={profile?.full_name} />
        </div>
      </header>
      <main className="page-shell pb-20 md:pb-10">{children}</main>
      <CustomerBottomNav />
    </div>
  );
}
