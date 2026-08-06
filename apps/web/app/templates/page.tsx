"use client";

import { useRouter } from "next/navigation";
import { LayoutTemplate, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { researchClient } from "@/lib/api/researchClient";
import { TEMPLATES } from "@/lib/mock/projects";

export default function TemplatesPage() {
  const router = useRouter();

  async function useTemplate(example: string) {
    const id = await researchClient.startRun(example);
    router.push(`/research/${id}`);
  }

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="Templates" subtitle="Pre-built research patterns to start from" />
      <div className="flex-1 overflow-y-auto p-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {TEMPLATES.map((tpl) => (
            <Card key={tpl.id} className="flex flex-col">
              <CardContent className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-surface-2">
                  <LayoutTemplate className="h-4 w-4 text-accent-solid" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-text-primary">{tpl.title}</h3>
                  <p className="mt-1 text-xs text-text-secondary">{tpl.description}</p>
                </div>
                <p className="mt-auto rounded-md bg-surface-2 px-2 py-1.5 text-[11px] italic text-text-muted">
                  “{tpl.example}”
                </p>
                <Button size="sm" onClick={() => useTemplate(tpl.example)}>
                  Use Template
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
