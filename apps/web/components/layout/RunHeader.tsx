"use client";

import { Bell } from "lucide-react";
import { ResearchRun } from "@/lib/types";
import { Badge } from "@/components/ui/badge";
import { UserMenu } from "@/components/layout/UserMenu";
import { formatCost, formatElapsed, formatTokens } from "@/lib/utils";

const STATUS_LABEL: Record<ResearchRun["status"], string> = {
  "in-progress": "In Progress",
  completed: "Completed",
  error: "Error",
};

const STATUS_VARIANT: Record<ResearchRun["status"], "active" | "completed" | "error"> = {
  "in-progress": "active",
  completed: "completed",
  error: "error",
};

export function RunHeader({ run }: { run: ResearchRun }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border-subtle bg-surface/60 px-6 py-4 glass-panel">
      <div className="min-w-0">
        <div className="text-[11px] text-text-muted">Current Request</div>
        <div className="flex items-center gap-2">
          <h1 className="truncate text-base font-semibold text-text-primary">{run.title}</h1>
          <Badge variant={STATUS_VARIANT[run.status]}>{STATUS_LABEL[run.status]}</Badge>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <Stat label="Elapsed Time" value={formatElapsed(run.elapsedSeconds)} />
        <Stat label="Estimated Cost" value={`${formatCost(run.estimatedCost || run.metrics.estTotalCost)} · ${formatTokens(run.metrics.totalTokens)}`} />

        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-lg text-text-secondary hover:bg-surface-hover hover:text-text-primary"
          aria-label="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-status-error" />
        </button>

        <UserMenu />
      </div>
    </header>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="text-right">
      <div className="text-[11px] text-text-muted">{label}</div>
      <div className="text-sm font-semibold tabular-nums text-text-primary">{value}</div>
    </div>
  );
}
