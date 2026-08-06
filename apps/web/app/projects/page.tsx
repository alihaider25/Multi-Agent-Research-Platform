"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { ProjectCard } from "@/components/pages/ProjectCard";
import { useResearchStore } from "@/lib/store/useResearchStore";
import { toProjectSummary } from "@/lib/mock/projects";

export default function ProjectsPage() {
  const runs = useResearchStore((s) => s.runs);
  const [query, setQuery] = useState("");

  const projects = Object.values(runs)
    .map(toProjectSummary)
    .filter((p) => p.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Research Projects" subtitle={`${projects.length} project${projects.length === 1 ? "" : "s"}`} />
      <div className="flex-1 space-y-4 overflow-y-auto p-6">
        <div className="relative max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects…"
            className="w-full rounded-lg border border-border-subtle bg-surface-2 py-2 pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-solid focus:outline-none"
          />
        </div>

        {projects.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border-strong p-10 text-center text-sm text-text-secondary">
            No projects match your search.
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
