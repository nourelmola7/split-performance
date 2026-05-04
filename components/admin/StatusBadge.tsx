import { cn } from "@/lib/utils/cn";

type StatusBadgeProps = {
  status: string;
};

const statusStyles: Record<string, string> = {
  ACTIVE: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  INJURED: "border-red-400/30 bg-red-400/10 text-red-300",
  OFF: "border-surface-muted/30 bg-white/5 text-surface-muted",
  EXPIRED: "border-brand-orange/40 bg-brand-orange/10 text-brand-orange",
  NEW: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  CONTACTED: "border-amber-300/30 bg-amber-300/10 text-amber-200",
  CONVERTED: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  PAID: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  PARTIAL: "border-amber-300/30 bg-amber-300/10 text-amber-200",
  OVERDUE: "border-red-400/30 bg-red-400/10 text-red-300",
  ONLINE: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300",
  OFFLINE: "border-surface-muted/30 bg-white/5 text-surface-muted",
  ATTENTION: "border-brand-orange/40 bg-brand-orange/10 text-brand-orange",
  TEMPLATE: "border-sky-400/30 bg-sky-400/10 text-sky-300",
  ASSIGNED: "border-emerald-400/30 bg-emerald-400/10 text-emerald-300"
};

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex min-w-20 items-center justify-center rounded-md border px-2.5 py-1 text-xs font-black",
        statusStyles[status] ?? "border-white/10 bg-white/5 text-white"
      )}
    >
      {status}
    </span>
  );
}
