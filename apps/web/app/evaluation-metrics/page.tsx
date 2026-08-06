"use client";

import Link from "next/link";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useResearchStore } from "@/lib/store/useResearchStore";
import { formatCost } from "@/lib/utils";

export default function EvaluationMetricsPage() {
  const runs = Object.values(useResearchStore((s) => s.runs));

  const avg = (fn: (r: (typeof runs)[number]) => number) =>
    runs.length ? runs.reduce((sum, r) => sum + fn(r), 0) / runs.length : 0;

  const avgAccuracy = avg((r) => r.metrics.taskRoutingAccuracy);
  const avgHandoff = avg((r) => r.metrics.handoffSuccessRate);
  const avgLatency = avg((r) => r.metrics.avgLatencySeconds);
  const totalCost = runs.reduce((sum, r) => sum + r.metrics.estTotalCost, 0);

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Evaluation Metrics" subtitle="Aggregate quality metrics across all research runs" />
      <div className="flex-1 space-y-6 overflow-y-auto p-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <SummaryTile label="Avg. Task Routing Accuracy" value={`${avgAccuracy.toFixed(1)}%`} />
          <SummaryTile label="Avg. Handoff Success Rate" value={`${avgHandoff.toFixed(1)}%`} />
          <SummaryTile label="Avg. Latency" value={`${avgLatency.toFixed(1)}s`} />
          <SummaryTile label="Total Spend" value={formatCost(totalCost)} />
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Per-Run Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-2 text-text-muted">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Research</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Routing Acc.</th>
                    <th className="px-4 py-2.5 font-medium">Handoff Rate</th>
                    <th className="px-4 py-2.5 font-medium">Revisions</th>
                    <th className="px-4 py-2.5 font-medium">Cost</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((r) => (
                    <tr key={r.id} className="border-t border-border-subtle hover:bg-surface-hover">
                      <td className="px-4 py-2.5">
                        <Link href={`/research/${r.id}`} className="text-text-primary hover:text-accent-solid hover:underline">
                          {r.title}
                        </Link>
                      </td>
                      <td className="px-4 py-2.5">
                        <Badge variant={r.status === "completed" ? "completed" : r.status === "error" ? "error" : "active"}>
                          {r.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-2.5 text-text-secondary">{r.metrics.taskRoutingAccuracy.toFixed(1)}%</td>
                      <td className="px-4 py-2.5 text-text-secondary">{r.metrics.handoffSuccessRate.toFixed(1)}%</td>
                      <td className="px-4 py-2.5 text-text-secondary">
                        {r.metrics.revisionCount}/{r.metrics.maxRevisions}
                      </td>
                      <td className="px-4 py-2.5 text-text-secondary">{formatCost(r.metrics.estTotalCost)}</td>
                    </tr>
                  ))}
                  {runs.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-text-muted">
                        No research runs yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface p-4">
      <div className="text-lg font-semibold text-text-primary">{value}</div>
      <div className="text-[11px] text-text-muted">{label}</div>
    </div>
  );
}
