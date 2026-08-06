"use client";

import { motion } from "framer-motion";
import {
  Compass,
  Search,
  BarChart3,
  ShieldCheck,
  FileText,
  CheckCircle2,
  Loader2,
  Clock,
  AlertCircle,
  RefreshCw,
  Circle,
} from "lucide-react";
import { AgentDefinition, AgentRuntimeState } from "@/lib/types";
import { cn } from "@/lib/utils";

const ICONS = {
  supervisor: Compass,
  researcher: Search,
  analyst: BarChart3,
  critic: ShieldCheck,
  "report-writer": FileText,
};

const STATUS_META: Record<
  string,
  { label: string; icon: typeof Circle; className: string; spin?: boolean }
> = {
  idle: { label: "Idle", icon: Circle, className: "text-text-muted border-border-subtle" },
  active: { label: "Active", icon: Loader2, className: "text-status-active border-status-active/40 bg-status-active/5", spin: true },
  waiting: { label: "Waiting", icon: Clock, className: "text-status-waiting border-status-waiting/40 bg-status-waiting/5" },
  completed: { label: "Completed", icon: CheckCircle2, className: "text-status-completed border-status-completed/40 bg-status-completed/5" },
  error: { label: "Error", icon: AlertCircle, className: "text-status-error border-status-error/40 bg-status-error/5" },
  "revision-loop": { label: "Revision Loop", icon: RefreshCw, className: "text-status-revision border-status-revision/40 bg-status-revision/5", spin: true },
};

interface AgentNodeProps {
  definition: AgentDefinition;
  runtime: AgentRuntimeState;
  selected: boolean;
  onSelect: () => void;
}

export function AgentNode({ definition, runtime, selected, onSelect }: AgentNodeProps) {
  const Icon = ICONS[definition.icon];
  const meta = STATUS_META[runtime.status];
  const StatusIcon = meta.icon;
  const isActive = runtime.status === "active" || runtime.status === "revision-loop";

  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "relative flex w-48 shrink-0 flex-col gap-2 rounded-xl border bg-surface-2 p-3.5 text-left transition-all",
        selected ? "border-accent-solid ring-1 ring-accent-solid/40" : "border-border-subtle hover:border-border-strong",
        isActive && "shadow-[0_0_0_1px_rgba(124,108,246,0.15),0_0_24px_-4px_rgba(124,108,246,0.35)]"
      )}
    >
      {isActive && (
        <motion.span
          className="absolute -inset-px rounded-xl accent-gradient-bg opacity-10"
          animate={{ opacity: [0.06, 0.18, 0.06] }}
          transition={{ duration: 1.8, repeat: Infinity }}
        />
      )}
      <div className="flex items-center gap-2">
        <div className={cn("flex h-8 w-8 items-center justify-center rounded-lg", isActive ? "accent-gradient-bg" : "bg-surface")}>
          <Icon className={cn("h-4 w-4", isActive ? "text-white" : "text-text-secondary")} />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold text-text-primary">{definition.name}</div>
          <div className="truncate text-[11px] text-text-muted">{definition.role}</div>
        </div>
      </div>

      <p className="text-[11px] leading-snug text-text-secondary line-clamp-2">
        {runtime.currentTask ?? definition.description}
      </p>

      <div className={cn("mt-1 inline-flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-[10px] font-medium", meta.className)}>
        <StatusIcon className={cn("h-3 w-3", meta.spin && "animate-spin")} />
        {meta.label}
      </div>
    </button>
  );
}
