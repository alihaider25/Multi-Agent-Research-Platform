import { useResearchStore } from "@/lib/store/useResearchStore";
import { useAuthStore } from "@/lib/store/useAuthStore";
import { DataSource, KnowledgeBaseEntry, ResearchRun } from "@/lib/types";
import { apiFetch } from "@/lib/api/http";

export const researchClient = {
  async startRun(query: string): Promise<string> {
    const res = await apiFetch("/api/research", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    if (!res.ok) throw new Error("Failed to start research run");
    const run: ResearchRun = await res.json();
    useResearchStore.getState().hydrateRun(run);
    return run.id;
  },

  async approveCheckpoint(
    runId: string,
    checkpointId: string,
    editedPayload?: Record<string, unknown>
  ): Promise<void> {
    // Optimistic local update for instant feedback, then hydrate from the
    // real response — the run view polls afterward anyway, so there's no
    // WebSocket race to guard against here.
    const approvedBy = useAuthStore.getState().user?.name ?? "You";
    useResearchStore.getState().approveCheckpoint(runId, checkpointId, approvedBy, editedPayload);
    const res = await apiFetch(`/api/research/${runId}/checkpoints/${checkpointId}/approve`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payload: editedPayload ?? null }),
    });
    if (!res.ok) throw new Error("Failed to approve checkpoint");
    const run: ResearchRun = await res.json();
    useResearchStore.getState().hydrateRun(run);
  },

  async fetchRuns(): Promise<ResearchRun[]> {
    const res = await apiFetch("/api/research");
    if (!res.ok) return [];
    return res.json();
  },

  async fetchRun(runId: string): Promise<ResearchRun | null> {
    const res = await apiFetch(`/api/research/${runId}`);
    if (!res.ok) return null;
    const run: ResearchRun = await res.json();
    useResearchStore.getState().hydrateRun(run);
    return run;
  },

  async fetchKnowledgeBase(): Promise<KnowledgeBaseEntry[]> {
    const res = await apiFetch("/api/knowledge-base");
    if (!res.ok) return [];
    return res.json();
  },

  async fetchDataSources(): Promise<DataSource[]> {
    const res = await apiFetch("/api/data-sources");
    if (!res.ok) return [];
    return res.json();
  },
};
