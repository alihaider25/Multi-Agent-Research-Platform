"use client";

import { useEffect, useState } from "react";
import { Globe } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { researchClient } from "@/lib/api/researchClient";
import { KnowledgeBaseEntry } from "@/lib/types";

export default function KnowledgeBasePage() {
  const [items, setItems] = useState<KnowledgeBaseEntry[] | null>(null);

  useEffect(() => {
    researchClient.fetchKnowledgeBase().then(setItems);
  }, []);

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader
        title="Knowledge Base"
        subtitle={items ? `${items.length} item${items.length === 1 ? "" : "s"} collected across all research runs` : "Loading…"}
      />
      <div className="flex-1 overflow-y-auto p-6">
        <Card>
          {items === null ? (
            <p className="p-6 text-center text-xs text-text-muted">Loading knowledge base…</p>
          ) : items.length === 0 ? (
            <p className="p-6 text-center text-xs text-text-muted">
              No evidence collected yet. Evidence gathered by the Researcher agent during a research run will appear
              here.
            </p>
          ) : (
            <div className="divide-y divide-border-subtle">
              {items.map((item) => (
                <a
                  key={item.id}
                  href={item.source}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-surface-hover"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-surface-2">
                    <Globe className="h-4 w-4 text-accent-solid" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm text-text-primary">{item.title}</div>
                    <div className="truncate text-[11px] text-text-muted">
                      From: {item.addedFrom} · {item.source}
                    </div>
                  </div>
                  <Badge>{item.type}</Badge>
                  <div className="w-28 shrink-0 text-right text-[11px] text-text-muted">{item.updatedAt}</div>
                </a>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
