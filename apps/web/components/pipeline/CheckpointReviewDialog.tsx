"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, Plus, X } from "lucide-react";
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogBody,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkpoint, CheckpointComparisonPayload, CheckpointPlanPayload, ComparisonRow } from "@/lib/types";
import { researchClient } from "@/lib/api/researchClient";
import { cn } from "@/lib/utils";

interface CheckpointReviewDialogProps {
  runId: string;
  checkpoint: Checkpoint;
}

const inputClass =
  "w-full rounded-lg border border-border-subtle bg-surface-2 px-2.5 py-1.5 text-xs text-text-primary placeholder:text-text-muted focus:border-accent-solid focus:outline-none";

export function CheckpointReviewDialog({ runId, checkpoint }: CheckpointReviewDialogProps) {
  const [open, setOpen] = useState(false);
  const [approving, setApproving] = useState(false);
  const [planDraft, setPlanDraft] = useState<CheckpointPlanPayload>({});
  const [comparisonDraft, setComparisonDraft] = useState<CheckpointComparisonPayload>({});
  const isWaiting = checkpoint.status === "waiting";
  const isApproved = checkpoint.status === "approved";
  const isPlan = checkpoint.id === "checkpoint-1";

  useEffect(() => {
    if (!open) return;
    if (isPlan) {
      const p = (checkpoint.payload as CheckpointPlanPayload) ?? {};
      setPlanDraft({
        subjects: p.subjects ? [...p.subjects] : [],
        successCriteria: p.successCriteria ?? "",
        subTasks: p.subTasks ? [...p.subTasks] : [],
      });
    } else {
      const p = (checkpoint.payload as CheckpointComparisonPayload) ?? {};
      setComparisonDraft({
        keyFindings: p.keyFindings ? [...p.keyFindings] : [],
        comparisonTable: p.comparisonTable
          ? { columns: [...p.comparisonTable.columns], rows: p.comparisonTable.rows.map((r) => ({ ...r, values: { ...r.values } })) }
          : { columns: [], rows: [] },
        recommendation: p.recommendation ?? "",
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (checkpoint.status === "pending") return null;

  async function handleApprove() {
    setApproving(true);
    try {
      const edited = isPlan ? planDraft : comparisonDraft;
      await researchClient.approveCheckpoint(runId, checkpoint.id, edited as Record<string, unknown>);
      setOpen(false);
    } catch (err) {
      console.error(err);
    } finally {
      setApproving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {isWaiting ? (
          <Button size="sm">Review &amp; Approve</Button>
        ) : (
          <Button size="sm" variant="secondary">
            View
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>{checkpoint.label}</DialogTitle>
          <DialogDescription>
            {checkpoint.description}
            {isWaiting && " — you can edit before approving"}
          </DialogDescription>
        </DialogHeader>
        <DialogBody>
          {isPlan ? (
            isWaiting ? (
              <PlanEditor draft={planDraft} onChange={setPlanDraft} />
            ) : (
              <PlanReview payload={checkpoint.payload as CheckpointPlanPayload | null | undefined} />
            )
          ) : isWaiting ? (
            <ComparisonEditor draft={comparisonDraft} onChange={setComparisonDraft} />
          ) : (
            <ComparisonReview payload={checkpoint.payload as CheckpointComparisonPayload | null | undefined} />
          )}

          {isApproved && (
            <div className="mt-4 flex items-center gap-1.5 text-[11px] text-status-completed">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Approved by {checkpoint.approvedBy} at {checkpoint.approvedAt}
            </div>
          )}
        </DialogBody>
        <DialogFooter>
          {isWaiting ? (
            <>
              <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleApprove} disabled={approving}>
                {approving ? "Approving…" : "Approve"}
              </Button>
            </>
          ) : (
            <Button variant="secondary" size="sm" onClick={() => setOpen(false)}>
              Close
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ---- Read-only (post-approval) views ----

function PlanReview({ payload }: { payload: CheckpointPlanPayload | null | undefined }) {
  if (!payload || (!payload.subjects && !payload.subTasks)) return <EmptyState />;
  return (
    <div className="space-y-4 text-xs">
      {payload.subjects && payload.subjects.length > 0 && (
        <Section title="Research Subjects">
          <div className="flex flex-wrap gap-1.5">
            {payload.subjects.map((s) => (
              <Badge key={s}>{s}</Badge>
            ))}
          </div>
        </Section>
      )}
      {payload.successCriteria && (
        <Section title="Success Criteria">
          <p className="text-text-secondary">{payload.successCriteria}</p>
        </Section>
      )}
      {payload.subTasks && payload.subTasks.length > 0 && (
        <Section title="Sub-Tasks">
          <ul className="list-disc space-y-1 pl-4 text-text-secondary">
            {payload.subTasks.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

function ComparisonReview({ payload }: { payload: CheckpointComparisonPayload | null | undefined }) {
  if (!payload || (!payload.keyFindings && !payload.comparisonTable)) return <EmptyState />;
  return (
    <div className="space-y-4 text-xs">
      {payload.keyFindings && payload.keyFindings.length > 0 && (
        <Section title="Key Findings">
          <ul className="list-disc space-y-1 pl-4 text-text-secondary">
            {payload.keyFindings.map((f, i) => (
              <li key={i}>{f}</li>
            ))}
          </ul>
        </Section>
      )}
      {payload.comparisonTable && payload.comparisonTable.rows?.length > 0 && (
        <Section title="Comparison Matrix">
          <ComparisonTableView table={payload.comparisonTable} />
        </Section>
      )}
      {payload.recommendation && (
        <Section title="Analyst Recommendation">
          <p className="rounded-lg border border-border-subtle bg-surface-2 p-2.5 text-text-secondary">
            {payload.recommendation}
          </p>
        </Section>
      )}
    </div>
  );
}

function ComparisonTableView({ table }: { table: { columns: string[]; rows: ComparisonRow[] } }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-border-subtle">
      <table className="w-full text-left text-[11px]">
        <thead className="bg-surface-2 text-text-muted">
          <tr>
            <th className="px-2.5 py-2 font-medium">Dimension</th>
            {table.columns.map((col) => (
              <th key={col} className="px-2.5 py-2 font-medium">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row) => (
            <tr key={row.dimension} className="border-t border-border-subtle">
              <td className="px-2.5 py-2 text-text-secondary">{row.dimension}</td>
              {table.columns.map((col) => (
                <td key={col} className="px-2.5 py-2 text-text-primary">
                  {row.values[col]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ---- Editable (pre-approval) forms ----

function PlanEditor({
  draft,
  onChange,
}: {
  draft: CheckpointPlanPayload;
  onChange: (next: CheckpointPlanPayload) => void;
}) {
  return (
    <div className="space-y-4 text-xs">
      <Section title="Research Subjects">
        <TagListEditor
          values={draft.subjects ?? []}
          onChange={(subjects) => onChange({ ...draft, subjects })}
          placeholder="Add a subject…"
        />
      </Section>

      <Section title="Success Criteria">
        <textarea
          className={cn(inputClass, "resize-none")}
          rows={2}
          value={draft.successCriteria ?? ""}
          onChange={(e) => onChange({ ...draft, successCriteria: e.target.value })}
        />
      </Section>

      <Section title="Sub-Tasks">
        <LineListEditor
          values={draft.subTasks ?? []}
          onChange={(subTasks) => onChange({ ...draft, subTasks })}
          placeholder="Add a sub-task…"
        />
      </Section>
    </div>
  );
}

function ComparisonEditor({
  draft,
  onChange,
}: {
  draft: CheckpointComparisonPayload;
  onChange: (next: CheckpointComparisonPayload) => void;
}) {
  const table = draft.comparisonTable;

  function updateCell(dimension: string, column: string, value: string) {
    if (!table) return;
    onChange({
      ...draft,
      comparisonTable: {
        ...table,
        rows: table.rows.map((r) => (r.dimension === dimension ? { ...r, values: { ...r.values, [column]: value } } : r)),
      },
    });
  }

  return (
    <div className="space-y-4 text-xs">
      <Section title="Key Findings">
        <LineListEditor
          values={draft.keyFindings ?? []}
          onChange={(keyFindings) => onChange({ ...draft, keyFindings })}
          placeholder="Add a finding…"
        />
      </Section>

      {table && table.rows.length > 0 && (
        <Section title="Comparison Matrix">
          <div className="overflow-x-auto rounded-lg border border-border-subtle">
            <table className="w-full text-left text-[11px]">
              <thead className="bg-surface-2 text-text-muted">
                <tr>
                  <th className="px-2.5 py-2 font-medium">Dimension</th>
                  {table.columns.map((col) => (
                    <th key={col} className="px-2.5 py-2 font-medium">
                      {col}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row) => (
                  <tr key={row.dimension} className="border-t border-border-subtle">
                    <td className="px-2.5 py-2 align-top text-text-secondary">{row.dimension}</td>
                    {table.columns.map((col) => (
                      <td key={col} className="px-1.5 py-1.5 align-top">
                        <textarea
                          className={cn(inputClass, "resize-none")}
                          rows={2}
                          value={row.values[col] ?? ""}
                          onChange={(e) => updateCell(row.dimension, col, e.target.value)}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Section>
      )}

      <Section title="Analyst Recommendation">
        <textarea
          className={cn(inputClass, "resize-none")}
          rows={2}
          value={draft.recommendation ?? ""}
          onChange={(e) => onChange({ ...draft, recommendation: e.target.value })}
        />
      </Section>
    </div>
  );
}

function TagListEditor({
  values,
  onChange,
  placeholder,
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  const [draft, setDraft] = useState("");

  function add() {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onChange([...values, trimmed]);
    setDraft("");
  }

  return (
    <div>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {values.map((v, i) => (
          <span
            key={`${v}-${i}`}
            className="flex items-center gap-1 rounded-full border border-border-strong bg-surface-2 px-2.5 py-0.5 text-[11px] text-text-secondary"
          >
            {v}
            <button
              type="button"
              onClick={() => onChange(values.filter((_, idx) => idx !== i))}
              className="text-text-muted hover:text-status-error"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-1.5">
        <input
          className={inputClass}
          value={draft}
          placeholder={placeholder}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              add();
            }
          }}
        />
        <Button type="button" size="icon" variant="secondary" onClick={add}>
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function LineListEditor({
  values,
  onChange,
  placeholder,
}: {
  values: string[];
  onChange: (next: string[]) => void;
  placeholder: string;
}) {
  return (
    <div className="space-y-1.5">
      {values.map((v, i) => (
        <div key={i} className="flex gap-1.5">
          <input
            className={inputClass}
            value={v}
            onChange={(e) => onChange(values.map((x, idx) => (idx === i ? e.target.value : x)))}
          />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => onChange(values.filter((_, idx) => idx !== i))}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button type="button" size="sm" variant="secondary" onClick={() => onChange([...values, ""])}>
        <Plus className="h-3.5 w-3.5" />
        {placeholder}
      </Button>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h4 className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-text-muted">{title}</h4>
      {children}
    </section>
  );
}

function EmptyState() {
  return (
    <p className="rounded-lg border border-dashed border-border-strong p-4 text-center text-[11px] text-text-muted">
      No review content was captured for this checkpoint.
    </p>
  );
}
