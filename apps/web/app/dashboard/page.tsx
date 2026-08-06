"use client";

import Link from "next/link";
import { Plus, FolderKanban, CheckCircle2, Clock3, Coins } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProjectCard } from "@/components/pages/ProjectCard";
import { Button } from "@/components/ui/button";
import { useResearchStore } from "@/lib/store/useResearchStore";
import { toProjectSummary } from "@/lib/mock/projects";
import { formatCost } from "@/lib/utils";

export default function DashboardPage() {
  const runs = useResearchStore((s) => s.runs);
  const projects = Object.values(runs)
    .map(toProjectSummary)
    .sort((a, b) => (a.status === "in-progress" ? -1 : 1));

  const active = projects.filter((p) => p.status === "in-progress").length;
  const completed = projects.filter((p) => p.status === "completed").length;
  const totalCost = Object.values(runs).reduce((sum, r) => sum + r.metrics.estTotalCost, 0);

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Dashboard" subtitle="Overview of your research projects" />
      <div className="flex-1 space-y-6 overflow-y-auto p-6">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <StatTile icon={FolderKanban} label="Total Projects" value={String(projects.length)} />
          <StatTile icon={Clock3} label="Active Runs" value={String(active)} />
          <StatTile icon={CheckCircle2} label="Completed" value={String(completed)} />
          <StatTile icon={Coins} label="Total Spend" value={formatCost(totalCost)} />
        </div>

        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-text-primary">Recent Research</h2>
          <Button asChild size="sm">
            <Link href="/research/new">
              <Plus className="h-4 w-4" />
              New Research
            </Link>
          </Button>
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-strong p-10 text-center text-sm text-text-secondary">
            No research yet. Start your first run to see it here.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-xl border border-border-subtle bg-surface p-4">
      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-surface-2">
        <Icon className="h-4 w-4 text-accent-solid" />
      </div>
      <div className="mt-3 text-lg font-semibold text-text-primary">{value}</div>
      <div className="text-[11px] text-text-muted">{label}</div>
    </div>
  );
}
