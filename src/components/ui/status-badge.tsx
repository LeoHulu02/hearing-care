import { cn } from "@/lib/utils";

// REDESIGN: muted bg + colored dot — not solid dark pills
const map: Record<
  string,
  { label: string; bg: string; text: string; dot: string }
> = {
  pending: {
    label: "Pending",
    bg: "bg-amber-50",
    text: "text-amber-700",
    dot: "bg-amber-500",
  },
  processing: {
    label: "Processing",
    bg: "bg-blue-50",
    text: "text-blue-700",
    dot: "bg-blue-500",
  },
  completed: {
    label: "Completed",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  cancelled: {
    label: "Cancelled",
    bg: "bg-red-50",
    text: "text-red-700",
    dot: "bg-red-500",
  },
  in_stock: {
    label: "In stock",
    bg: "bg-emerald-50",
    text: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  out_of_stock: {
    label: "Out of stock",
    bg: "bg-zinc-100",
    text: "text-zinc-600",
    dot: "bg-zinc-400",
  },
};

export function StatusBadge({
  status,
  className,
  compact = false,
}: {
  status: string;
  className?: string;
  compact?: boolean;
}) {
  const key = status.toLowerCase();
  const entry = map[key] ?? {
    label: status.replaceAll("_", " "),
    bg: "bg-zinc-100",
    text: "text-zinc-600",
    dot: "bg-zinc-400",
  };

  const compactLabel =
    key === "in_stock" ? "Ada" : key === "out_of_stock" ? "Habis" : entry.label;

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium",
        entry.bg,
        entry.text,
        className,
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", entry.dot)} aria-hidden />
      {compact ? compactLabel : entry.label}
    </span>
  );
}
