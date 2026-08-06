import Link from "next/link";
import { ResearchRun } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { MetricCard } from "./MetricCard";
import { Sparkline } from "./Sparkline";
import { formatCost } from "@/lib/utils";

export function EvaluationMetricsPanel({ run }: { run: ResearchRun }) {
  const m = run.metrics;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Evaluation Metrics</CardTitle>
        <span className="flex items-center gap-1.5 text-[11px] text-status-completed">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-status-completed" />
          Live Metrics
        </span>
      </CardHeader>
      <CardContent className="grid grid-cols-2 gap-2.5">
        <MetricCard
          label="Task Routing Accuracy"
          value={`${m.taskRoutingAccuracy.toFixed(1)}%`}
          delta={{ value: "5.2%", direction: "up", good: true }}
        />
        <MetricCard
          label="Handoff Success Rate"
          value={`${m.handoffSuccessRate.toFixed(1)}%`}
          delta={{ value: "1.3%", direction: "up", good: true }}
        />
        <MetricCard label="Average Latency" value={`${m.avgLatencySeconds.toFixed(1)}s`} delta={{ value: "1.8%", direction: "down", good: true }}>
          <Sparkline data={m.latencyHistory} />
        </MetricCard>
        <MetricCard label="Est. Total Cost" value={formatCost(m.estTotalCost)} />
        <MetricCard label="Revision Count" value={`${m.revisionCount} / ${m.maxRevisions}`}>
          <div className="mt-2 text-[10px] text-text-muted">cycles used</div>
        </MetricCard>
        <div className="rounded-lg border border-border-subtle bg-surface-2 p-3">
          <div className="text-[11px] text-text-muted">Overall Progress</div>
          <div className="mt-1 text-lg font-semibold text-text-primary">{run.progressPct}%</div>
          <Progress value={run.progressPct} className="mt-2" />
        </div>
      </CardContent>
      <div className="border-t border-border-subtle px-4 py-2.5">
        <Link href="/evaluation-metrics" className="text-xs text-accent-solid hover:underline">
          View Full Metrics
        </Link>
      </div>
    </Card>
  );
}
