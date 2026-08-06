"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { researchClient } from "@/lib/api/researchClient";
import { TEMPLATES } from "@/lib/mock/projects";

const EXAMPLES = [
  "Compare Cursor, GitHub Copilot, and Replit Agent",
  "Evaluate vector databases for RAG at scale",
  "Stripe vs Paddle vs Lemon Squeezy for SaaS billing",
];

export default function NewResearchPage() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startResearch(topic: string) {
    if (!topic.trim() || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const id = await researchClient.startRun(topic.trim());
      router.push(`/research/${id}`);
    } catch {
      setError("Couldn't reach the research backend. Is the FastAPI server running on :8000?");
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-1 flex-col">
      <PageHeader title="New Research" subtitle="Kick off a new multi-agent research run" />
      <div className="mx-auto w-full max-w-2xl flex-1 space-y-6 p-6">
        <Card>
          <CardContent className="space-y-4 p-6">
            <div className="flex items-center gap-2">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg accent-gradient-bg">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div>
                <div className="text-sm font-semibold text-text-primary">What do you want to research?</div>
                <div className="text-[11px] text-text-secondary">
                  Supervisor → Researcher → Analyst → Critic → Report Writer will run automatically
                </div>
              </div>
            </div>

            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder='e.g. "Compare Cursor, GitHub Copilot, and Replit Agent"'
              rows={4}
              className="w-full resize-none rounded-lg border border-border-subtle bg-surface-2 p-3 text-sm text-text-primary placeholder:text-text-muted focus:border-accent-solid focus:outline-none"
            />

            <div className="flex flex-wrap gap-2">
              {EXAMPLES.map((ex) => (
                <button
                  key={ex}
                  onClick={() => setQuery(ex)}
                  className="rounded-full border border-border-subtle bg-surface-2 px-3 py-1 text-[11px] text-text-secondary hover:border-border-strong hover:text-text-primary"
                >
                  {ex}
                </button>
              ))}
            </div>

            {error && (
              <p className="rounded-lg border border-status-error/30 bg-status-error/10 px-3 py-2 text-xs text-status-error">
                {error}
              </p>
            )}

            <Button
              className="w-full"
              size="lg"
              disabled={!query.trim() || submitting}
              onClick={() => startResearch(query)}
            >
              {submitting ? "Starting…" : "Start Research"}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </CardContent>
        </Card>

        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
            Or start from a template
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {TEMPLATES.map((tpl) => (
              <button
                key={tpl.id}
                onClick={() => startResearch(tpl.example)}
                className="rounded-lg border border-border-subtle bg-surface p-3 text-left transition-colors hover:border-border-strong hover:bg-surface-hover"
              >
                <div className="text-sm font-medium text-text-primary">{tpl.title}</div>
                <div className="mt-0.5 text-[11px] text-text-secondary">{tpl.description}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
