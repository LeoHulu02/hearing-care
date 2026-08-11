import type { OrderStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

// REDESIGN: linear progress, no decorative chrome
const FLOW: { key: OrderStatus; label: string }[] = [
  { key: "pending", label: "Pending" },
  { key: "processing", label: "Processing" },
  { key: "completed", label: "Completed" },
];

export function OrderStatusStepper({ status }: { status: OrderStatus }) {
  if (status === "cancelled") {
    return (
      <p className="text-sm text-danger" role="status">
        Pesanan dibatalkan.
      </p>
    );
  }

  const currentIndex = FLOW.findIndex((s) => s.key === status);

  return (
    <ol className="flex flex-col gap-3 sm:flex-row sm:items-center" aria-label="Status pesanan">
      {FLOW.map((step, index) => {
        const done = index <= currentIndex;
        const current = index === currentIndex;
        return (
          <li key={step.key} className="flex flex-1 items-center gap-2">
            <span
              className={cn(
                "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-medium",
                done
                  ? "bg-accent text-white"
                  : "bg-surface-muted text-foreground-muted",
              )}
              aria-current={current ? "step" : undefined}
            >
              {index + 1}
            </span>
            <span
              className={cn(
                "text-sm",
                done ? "font-medium text-foreground" : "text-foreground-muted",
              )}
            >
              {step.label}
            </span>
            {index < FLOW.length - 1 ? (
              <div
                className={cn(
                  "mx-2 hidden h-px flex-1 sm:block",
                  index < currentIndex ? "bg-accent" : "bg-border",
                )}
                aria-hidden
              />
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
