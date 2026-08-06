"use client";

import { useEffect, useState } from "react";
import { Database } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { researchClient } from "@/lib/api/researchClient";
import { DataSource } from "@/lib/types";

export default function DataSourcesPage() {
  const [sources, setSources] = useState<DataSource[] | null>(null);

  useEffect(() => {
    researchClient.fetchDataSources().then(setSources);
  }, []);

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Data Sources" subtitle="Tools and integrations available to research agents" />
      <div className="flex-1 overflow-y-auto p-6">
        {sources === null ? (
          <p className="text-xs text-text-muted">Loading data sources…</p>
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {sources.map((ds) => (
              <Card key={ds.id} className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-2">
                    <Database className="h-4 w-4 text-accent-solid" />
                  </div>
                  <Badge variant={ds.status === "Connected" ? "completed" : "default"}>{ds.status}</Badge>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-text-primary">{ds.name}</h3>
                <p className="text-[11px] text-text-muted">{ds.type}</p>
                <p className="mt-2 text-[11px] text-text-secondary">
                  {ds.status === "Connected"
                    ? `Used in ${ds.usageCount} evidence lookup${ds.usageCount === 1 ? "" : "s"}`
                    : "Not yet integrated"}
                </p>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
