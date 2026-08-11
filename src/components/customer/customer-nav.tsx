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
      <LogoutButton />
    </nav>
  );
}

export function CustomerBottomNav() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
      aria-label="Customer mobile"
    >
      <ul className="mx-auto flex h-14 max-w-[1100px] items-stretch">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = isNavActive(pathname, item.href);
          return (
            <li key={item.href} className="flex-1">
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex h-full flex-col items-center justify-center gap-0.5 text-[11px] transition-colors",
                  active
                    ? "font-medium text-accent"
                    : "text-foreground-muted hover:text-foreground",
                )}
              >
                <Icon
                  className={cn("h-5 w-5", active ? "opacity-100" : "opacity-70")}
                  aria-hidden
                />
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
