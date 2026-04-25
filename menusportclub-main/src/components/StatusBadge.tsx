import type { ReactNode } from "react";

const variants: Record<string, string> = {
  pending: "bg-warning/15 text-warning border-warning/30",
  confirmed: "bg-primary/15 text-primary border-primary/30",
  preparing: "bg-primary/20 text-primary border-primary/40 animate-pulse-glow",
  finished: "bg-success/15 text-success border-success/30",
  served: "bg-muted text-muted-foreground border-border",
  cancelled: "bg-destructive/15 text-destructive border-destructive/30",
};

export function StatusBadge({ status, children }: { status: string; children: ReactNode }) {
  const cls = variants[status] ?? variants.pending;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider ${cls}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {children}
    </span>
  );
}
