"use client";

import { Check, X } from "lucide-react";
import { AGENT_DEFINITIONS } from "@/lib/mock/agents";
import { AgentId, ResearchRun } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

const STATUS_VARIANT: Record<string, "completed" | "active" | "waiting" | "error" | "revision" | "default"> = {
  idle: "default",
  active: "active",
  waiting: "waiting",
  completed: "completed",
  error: "error",
  "revision-loop": "revision",
};

const PERMISSION_STYLE: Record<string, string> = {
  "Read / Write": "text-status-completed",
  Read: "text-status-active",
  Optional: "text-status-waiting",
  None: "text-text-muted",
};

interface AgentInspectorProps {
  run: ResearchRun;
  agentId: AgentId;
}

export function AgentInspector({ run, agentId }: AgentInspectorProps) {
  const definition = AGENT_DEFINITIONS[agentId];
  const runtime = run.agents[agentId];

  return (
    <Card className="flex h-full flex-col">
      <CardHeader>
        <CardTitle>Agent Inspector</CardTitle>
        <Badge variant={STATUS_VARIANT[runtime.status]}>
          {definition.name} {runtime.status === "active" ? "Active" : ""}
        </Badge>
      </CardHeader>
      <CardContent className="flex-1 space-y-5 overflow-y-auto">
        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted">Agent Details</h4>
          <dl className="space-y-1.5 text-xs">
            <Row label="Role" value={definition.role} />
            <Row label="Status" value={<Badge variant={STATUS_VARIANT[runtime.status]}>{runtime.status}</Badge>} />
            <Row label="Model" value={definition.model} />
            <Row label="Temperature" value={String(definition.temperature)} />
          </dl>
        </section>

        <Separator />

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted">Allowed Tools</h4>
          <ul className="space-y-1.5">
            {definition.allowedTools.map((tool) => (
              <li key={tool.name} className="flex items-center justify-between text-xs">
                <span className="text-text-secondary">{tool.name}</span>
                <span className={cn("font-medium", PERMISSION_STYLE[tool.permission])}>
                  {tool.permission === "None" ? <X className="h-3.5 w-3.5" /> : tool.permission}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <Separator />

        <section>
          <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-text-muted">Current Task</h4>
          <p className="rounded-lg border border-border-subtle bg-surface-2 p-2.5 text-xs text-text-secondary">
            {runtime.currentTask ?? "No active task"}
          </p>
        </section>

        <Separator />

        <section>
          <div className="mb-2 flex items-center justify-between">
            <h4 className="text-[11px] font-semibold uppercase tracking-wide text-text-muted">
              Handoff Contract (Output Schema)
            </h4>
            <button className="text-[11px] text-accent-solid hover:underline">View Schema</button>
          </div>
          <ul className="space-y-1.5">
            {definition.handoffSchema.map((field) => (
              <li key={field.field} className="flex items-center justify-between text-xs">
                <span className="text-text-secondary">{field.field}</span>
                <Check className="h-3.5 w-3.5 text-status-completed" />
              </li>
            ))}
          </ul>
        </section>
      </CardContent>
    </Card>
  );
}

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-text-muted">{label}</dt>
      <dd className="text-text-primary">{value}</dd>
    </div>
  );
}
