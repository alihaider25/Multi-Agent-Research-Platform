"use client";

import { ArrowRight, RotateCcw } from "lucide-react";
import { AGENT_DEFINITIONS, AGENT_ORDER } from "@/lib/mock/agents";
import { AgentId, ResearchRun } from "@/lib/types";
import { AgentNode } from "./AgentNode";
import { CheckpointReviewDialog } from "./CheckpointReviewDialog";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const LEGEND: { label: string; className: string }[] = [
  { label: "Completed", className: "bg-status-completed" },
  { label: "Active", className: "bg-status-active" },
  { label: "Waiting", className: "bg-status-waiting" },
  { label: "Error", className: "bg-status-error" },
  { label: "Revision Loop", className: "bg-status-revision" },
];

interface WorkflowPipelineProps {
  run: ResearchRun;
  selectedAgentId: AgentId;
  onSelectAgent: (id: AgentId) => void;
}

export function WorkflowPipeline({ run, selectedAgentId, onSelectAgent }: WorkflowPipelineProps) {
  const inRevisionLoop = run.agents.critic.status === "revision-loop" || run.agents.analyst.status === "revision-loop";

  return (
    <Card>
      <CardHeader>
        <CardTitle>Workflow Pipeline</CardTitle>
        <div className="flex items-center gap-3 text-[11px] text-text-secondary">
          {LEGEND.map((item) => (
            <span key={item.label} className="flex items-center gap-1.5">
              <span className={`h-1.5 w-1.5 rounded-full ${item.className}`} />
              {item.label}
            </span>
          ))}
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-start gap-2 overflow-x-auto pb-2">
          {AGENT_ORDER.map((agentId, idx) => (
            <div key={agentId} className="flex items-center gap-2">
              <AgentNode
                definition={AGENT_DEFINITIONS[agentId]}
                runtime={run.agents[agentId]}
                selected={selectedAgentId === agentId}
                onSelect={() => onSelectAgent(agentId)}
              />
              {idx < AGENT_ORDER.length - 1 && (
                <ArrowRight className="h-4 w-4 shrink-0 text-text-muted" />
              )}
            </div>
          ))}
        </div>

        {inRevisionLoop && (
          <div className="mt-3 flex items-center justify-center gap-2 text-xs font-medium text-status-revision">
            <RotateCcw className="h-3.5 w-3.5 animate-spin" />
            Revision Loop active — Critic sent feedback back to Analyst (max {run.metrics.maxRevisions} cycles)
          </div>
        )}

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {run.checkpoints.map((checkpoint) => (
            <div
              key={checkpoint.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-2 px-3 py-2.5"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 text-xs font-medium text-text-primary">
                  {checkpoint.status === "approved" ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-status-completed" />
                  ) : checkpoint.status === "waiting" ? (
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-status-waiting" />
                  ) : (
                    <span className="h-1.5 w-1.5 rounded-full bg-text-muted" />
                  )}
                  {checkpoint.label}
                </div>
                <div className="truncate text-[11px] text-text-secondary">{checkpoint.description}</div>
                {checkpoint.status === "approved" && (
                  <div className="text-[11px] text-text-muted">
                    Approved by {checkpoint.approvedBy} at {checkpoint.approvedAt}
                  </div>
                )}
                {checkpoint.status === "waiting" && (
                  <div className="text-[11px] text-status-waiting">Pending your approval</div>
                )}
              </div>
              <CheckpointReviewDialog runId={run.id} checkpoint={checkpoint} />
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
