import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface MetricCardProps {
  label: string;
  value: string;
  delta?: { value: string; direction: "up" | "down"; good: boolean };
  children?: React.ReactNode;
}

export function MetricCard({ label, value, delta, children }: MetricCardProps) {
  return (
    <div className="rounded-lg border border-border-subtle bg-surface-2 p-3">
      <div className="text-[11px] text-text-muted">{label}</div>
      <div className="mt-1 flex items-end justify-between gap-2">
        <span className="text-lg font-semibold text-text-primary">{value}</span>
        {delta && (
          <span
            className={cn(
              "flex items-center gap-0.5 text-[11px] font-medium",
              delta.good ? "text-status-completed" : "text-status-error"
            )}
          >
            {delta.direction === "up" ? (
              <ArrowUpRight className="h-3 w-3" />
            ) : (
              <ArrowDownRight className="h-3 w-3" />
            )}
            {delta.value}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}
