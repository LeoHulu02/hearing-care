import { LogoutButton } from "@/components/auth/logout-button";
import {
  AdminMobileNav,
  AdminSidebarNav,
} from "@/components/admin/admin-nav";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({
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
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-[220px] shrink-0 flex-col border-r border-[var(--sidebar-border)] bg-sidebar text-sidebar-text md:flex">
        <div className="flex h-14 items-center border-b border-[var(--sidebar-border)] px-4">
          <p className="text-sm font-semibold tracking-tight text-sidebar-active">
            Hearing Care
          </p>
        </div>
        <div className="px-3 pt-4">
          <p className="section-label mb-2 px-2 text-[11px] text-foreground-muted/70">
            Manage
          </p>
          <AdminSidebarNav />
        </div>
        <div className="mt-auto border-t border-[var(--sidebar-border)] p-3">
          <p className="mb-2 truncate px-2 text-xs text-foreground-muted">
            {profile?.full_name}
          </p>
          <LogoutButton
            label="Logout"
            fullWidth
            showIcon
            className="h-10 border border-[var(--sidebar-border)] bg-transparent px-3 text-sidebar-text hover:bg-[var(--sidebar-hover)] hover:text-sidebar-active"
          />
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 border-b border-border bg-surface md:hidden">
          <div className="flex h-12 items-center justify-between px-4">
            <p className="text-sm font-semibold">Hearing Care</p>
            <LogoutButton />
          </div>
          <AdminMobileNav />
        </header>
        <main className="flex-1 px-5 py-10 md:px-8">{children}</main>
      </div>
    </div>
  );
}
