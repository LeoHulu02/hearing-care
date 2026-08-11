import { LogOut } from "lucide-react";

import { logoutAction } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LogoutButton({
  label = "Keluar",
  className,
  fullWidth = false,
  showIcon = false,
}: {
  label?: string;
  className?: string;
  fullWidth?: boolean;
  showIcon?: boolean;
}) {
  return (
    <form action={logoutAction} className={cn(fullWidth && "w-full")}>
      <Button
        type="submit"
        variant="ghost"
        size={fullWidth ? "default" : "sm"}
        className={cn(fullWidth && "w-full justify-start gap-2", className)}
      >
        {showIcon ? <LogOut className="h-4 w-4 shrink-0" aria-hidden /> : null}
        {label}
      </Button>
    </form>
  );
}
