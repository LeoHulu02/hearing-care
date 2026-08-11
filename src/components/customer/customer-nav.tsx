"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  Package,
  User,
  type LucideIcon,
} from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import { cn } from "@/lib/utils";

const navItems: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/products", label: "Produk", icon: Package },
  { href: "/orders", label: "Pesanan", icon: ClipboardList },
  { href: "/profile", label: "Profil", icon: User },
];

function isNavActive(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function CustomerTopNav({ fullName }: { fullName?: string | null }) {
  const pathname = usePathname();

  return (
    <nav
      className="hidden items-center gap-1 md:flex md:gap-4"
      aria-label="Customer"
    >
      {navItems.map((item) => {
        const active = isNavActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "px-2 py-1 text-sm underline-offset-4 transition-colors",
              active
                ? "font-medium text-foreground underline decoration-accent decoration-2"
                : "text-foreground-secondary hover:underline",
            )}
          >
            {item.label}
          </Link>
        );
      })}
      {fullName ? (
        <span className="text-sm text-foreground-muted">{fullName}</span>
      ) : null}
      <LogoutButton label="Keluar" tone="default" size="sm" />
    </nav>
  );
}

/** Mobile: menu links under the brand bar (always visible) */
export function CustomerMobileTopNav() {
  const pathname = usePathname();

  return (
    <nav
      className="flex gap-1 overflow-x-auto border-t border-border px-3 py-2 md:hidden"
      aria-label="Customer mobile top"
    >
      {navItems.map((item) => {
        const active = isNavActive(pathname, item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "whitespace-nowrap rounded-md px-3 py-2 text-sm transition-colors",
              active
                ? "bg-accent-subtle font-medium text-accent"
                : "text-foreground-secondary hover:bg-surface-muted",
            )}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function CustomerBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-surface shadow-[0_-4px_16px_rgba(0,0,0,0.06)] md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      aria-label="Customer mobile"
    >
      <ul className="mx-auto flex h-14 min-h-14 max-w-[1100px] items-stretch">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(pathname, item.href);
          return (
            <li key={item.href} className="flex min-w-0 flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full w-full flex-col items-center justify-center gap-0.5 text-[11px] transition-colors",
                  active
                    ? "font-medium text-accent"
                    : "text-foreground-muted hover:text-foreground",
                )}
              >
                <Icon
                  className={cn(
                    "h-5 w-5 shrink-0",
                    active ? "opacity-100" : "opacity-70",
                  )}
                  aria-hidden
                />
                <span className="truncate">{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
