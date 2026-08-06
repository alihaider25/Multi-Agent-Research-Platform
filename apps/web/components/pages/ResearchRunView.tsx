"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { useResearchStore } from "@/lib/store/useResearchStore";
import { researchClient } from "@/lib/api/researchClient";
import { AgentId } from "@/lib/types";
import { RunHeader } from "@/components/layout/RunHeader";
import { WorkflowPipeline } from "@/components/pipeline/WorkflowPipeline";
import { AgentInspector } from "@/components/pipeline/AgentInspector";
import { LiveExecutionLog } from "@/components/logs/LiveExecutionLog";
import { EvaluationMetricsPanel } from "@/components/metrics/EvaluationMetricsPanel";
import { ReportPreview } from "@/components/report/ReportPreview";
import { ReportPrintView } from "@/components/report/ReportPrintView";
import { Button } from "@/components/ui/button";

export function ResearchRunView({ runId }: { runId: string }) {
  const run = useResearchStore((s) => s.runs[runId]);
  const [selectedAgentId, setSelectedAgentId] = useState<AgentId>("researcher");
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    researchClient.fetchRun(runId).finally(() => setLoaded(true));
  }, [runId]);

  useEffect(() => {
    if (run?.activeAgentId) {
      setSelectedAgentId(run.activeAgentId);
    }
  }, [run?.activeAgentId]);

  // No WebSocket in production (Render's free tier doesn't support it) —
  // poll the same run snapshot the WS used to stream events from.
  useEffect(() => {
    if (run?.status !== "in-progress") return;
    const interval = setInterval(() => {
      researchClient.fetchRun(runId);
    }, 2000);
    return () => clearInterval(interval);
  }, [runId, run?.status]);

  if (!run) {
    if (!loaded) {
      return <div className="flex flex-1 items-center justify-center p-10 text-xs text-text-muted">Loading research run…</div>;
    }
    return (
      <div className="flex flex-1 flex-col items-center justify-center gap-3 p-10 text-center">
        <AlertTriangle className="h-8 w-8 text-status-waiting" />
        <h2 className="text-sm font-semibold text-text-primary">Research run not found</h2>
        <p className="max-w-sm text-xs text-text-secondary">
          This run may not exist yet, or the browser session was refreshed before it loaded. Start a new research
          run to continue.
        </p>
        <Button asChild size="sm">
          <Link href="/research/new">Start New Research</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col">
      <div className="flex flex-1 flex-col print:hidden">
        <RunHeader run={run} />
        <div className="grid flex-1 grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-4">
            <WorkflowPipeline
              run={run}
              selectedAgentId={selectedAgentId}
              onSelectAgent={setSelectedAgentId}
            />
            <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
              <LiveExecutionLog logs={run.logs} />
              <EvaluationMetricsPanel run={run} />
            </div>
            <div className="h-105">
              <ReportPreview report={run.report} />
            </div>
          </div>
          <div className="h-fit lg:sticky lg:top-4">
            <AgentInspector run={run} agentId={selectedAgentId} />
          </div>
        </div>
      </div>
      {run.report && <ReportPrintView report={run.report} />}
    </div>
  );
}
