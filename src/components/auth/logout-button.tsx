import { LogOut } from "lucide-react";

import { logoutAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LogoutTone = "default" | "danger" | "sidebar";

export function LogoutButton({
  label = "Keluar",
  className,
  fullWidth = false,
  showIcon = true,
  tone = "default",
  size = "default",
}: {
  label?: string;
  className?: string;
  fullWidth?: boolean;
  showIcon?: boolean;
  tone?: LogoutTone;
  size?: "sm" | "default" | "lg";
}) {
  const toneClass =
    tone === "danger"
      ? "border border-danger/25 bg-danger-subtle text-danger hover:border-danger hover:bg-danger hover:text-white"
      : tone === "sidebar"
        ? "border border-[var(--sidebar-border)] bg-transparent text-sidebar-text hover:bg-[var(--sidebar-hover)] hover:text-sidebar-active"
        : "border border-border bg-surface text-foreground-secondary hover:border-border-strong hover:bg-surface-muted hover:text-foreground";

  return (
    <form action={logoutAction} className={cn(fullWidth && "w-full")}>
      <Button
        type="submit"
        variant="ghost"
        size={size}
        className={cn(
          "gap-2 font-medium",
          fullWidth && "w-full justify-center",
          toneClass,
          className,
        )}
      >
        {showIcon ? <LogOut className="h-4 w-4 shrink-0" aria-hidden /> : null}
        {label}
      </Button>
    </form>
  );
}
