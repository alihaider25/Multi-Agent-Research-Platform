import Link from "next/link";
import { CheckCircle2, Clock3, AlertCircle } from "lucide-react";
import { ProjectSummary } from "@/lib/types";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const STATUS_META = {
  "in-progress": { icon: Clock3, variant: "active" as const, label: "In Progress" },
  completed: { icon: CheckCircle2, variant: "completed" as const, label: "Completed" },
  error: { icon: AlertCircle, variant: "error" as const, label: "Error" },
};

export function ProjectCard({ project }: { project: ProjectSummary }) {
  const meta = STATUS_META[project.status];
  const Icon = meta.icon;

  return (
    <Link href={`/research/${project.id}`}>
      <Card className="h-full p-4 transition-colors hover:border-border-strong">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="text-[11px] text-text-muted">{project.category}</div>
            <h3 className="mt-0.5 line-clamp-2 text-sm font-medium text-text-primary">{project.title}</h3>
          </div>
          <Badge variant={meta.variant} className="shrink-0">
            <Icon className="h-3 w-3" />
            {meta.label}
          </Badge>
        </div>
        <div className="mt-4">
          <div className={cn("mb-1 flex items-center justify-between text-[11px] text-text-muted")}>
            <span>Progress</span>
            <span>{project.progressPct}%</span>
          </div>
          <Progress value={project.progressPct} />
        </div>
        <div className="mt-3 text-[11px] text-text-muted">Updated {project.updatedAt}</div>
      </Card>
    </Link>
  );
}
