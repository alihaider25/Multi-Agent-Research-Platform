import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  AgentId,
  AgentStatus,
  Checkpoint,
  EvaluationMetrics,
  EvidenceItem,
  FinalReport,
  LogEntry,
  LogLevel,
  ResearchRun,
} from "@/lib/types";
const noopStorage = {
  getItem: (name: string) => (typeof window !== "undefined" ? window.localStorage.getItem(name) : null),
  setItem: (name: string, value: string) => {
    if (typeof window !== "undefined") window.localStorage.setItem(name, value);
  },
  removeItem: (name: string) => {
    if (typeof window !== "undefined") window.localStorage.removeItem(name);
  },
};

function nowStamp(): string {
  return new Date().toLocaleTimeString("en-US", { hour12: false });
}

interface ResearchStoreState {
  runs: Record<string, ResearchRun>;
  evidenceByRun: Record<string, EvidenceItem[]>;

  hydrateRun: (run: ResearchRun) => void;
  hydrateRuns: (runs: ResearchRun[]) => void;
  resetAll: () => void;
  getRun: (id: string) => ResearchRun | undefined;

  setActiveAgent: (runId: string, agentId: AgentId | null) => void;
  updateAgentStatus: (
    runId: string,
    agentId: AgentId,
    status: AgentStatus,
    currentTask?: string | null
  ) => void;
  appendLog: (
    runId: string,
    agentId: AgentId | "system",
    message: string,
    level?: LogLevel
  ) => void;
  addEvidence: (runId: string, item: EvidenceItem) => void;
  updateMetrics: (runId: string, patch: Partial<EvaluationMetrics>) => void;
  setCheckpointStatus: (
    runId: string,
    checkpointId: string,
    status: Checkpoint["status"]
  ) => void;
  approveCheckpoint: (
    runId: string,
    checkpointId: string,
    approvedBy: string,
    editedPayload?: Record<string, unknown>
  ) => void;
  setReport: (runId: string, report: FinalReport) => void;
  setProgress: (runId: string, pct: number) => void;
  completeRun: (runId: string) => void;
  tickElapsed: (runId: string) => void;
}

export const useResearchStore = create<ResearchStoreState>()(
  persist(
    (set, get) => ({
  runs: {},
  evidenceByRun: {},

  hydrateRun: (run: ResearchRun) =>
    set((s) => ({ runs: { ...s.runs, [run.id]: run } })),

  hydrateRuns: (runs: ResearchRun[]) =>
    // Replaces rather than merges — this is always called with the complete,
    // authoritative list for whichever user is currently signed in. Merging
    // let a previous account's runs linger in the (persisted) store after
    // switching accounts on the same browser.
    set({ runs: Object.fromEntries(runs.map((r) => [r.id, r])) }),

  resetAll: () => set({ runs: {}, evidenceByRun: {} }),

  getRun: (id: string) => get().runs[id],

  setActiveAgent: (runId, agentId) =>
    set((s) => {
      const run = s.runs[runId];
      if (!run) return s;
      return { runs: { ...s.runs, [runId]: { ...run, activeAgentId: agentId } } };
    }),

  updateAgentStatus: (runId, agentId, status, currentTask) =>
    set((s) => {
      const run = s.runs[runId];
      if (!run) return s;
      return {
        runs: {
          ...s.runs,
          [runId]: {
            ...run,
            agents: {
              ...run.agents,
              [agentId]: {
                ...run.agents[agentId],
                status,
                currentTask: currentTask !== undefined ? currentTask : run.agents[agentId].currentTask,
              },
            },
          },
        },
      };
    }),

  appendLog: (runId, agentId, message, level = "info") =>
    set((s) => {
      const run = s.runs[runId];
      if (!run) return s;
      const entry: LogEntry = {
        id: `log-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: nowStamp(),
        agentId,
        message,
        level,
      };
      return {
        runs: { ...s.runs, [runId]: { ...run, logs: [...run.logs, entry] } },
      };
    }),

  addEvidence: (runId, item) =>
    set((s) => ({
      evidenceByRun: {
        ...s.evidenceByRun,
        [runId]: [...(s.evidenceByRun[runId] ?? []), item],
      },
    })),

  updateMetrics: (runId, patch) =>
    set((s) => {
      const run = s.runs[runId];
      if (!run) return s;
      return {
        runs: {
          ...s.runs,
          [runId]: { ...run, metrics: { ...run.metrics, ...patch } },
        },
      };
    }),

  setCheckpointStatus: (runId, checkpointId, status) =>
    set((s) => {
      const run = s.runs[runId];
      if (!run) return s;
      return {
        runs: {
          ...s.runs,
          [runId]: {
            ...run,
            checkpoints: run.checkpoints.map((c) =>
              c.id === checkpointId ? { ...c, status } : c
            ),
          },
        },
      };
    }),

  approveCheckpoint: (runId, checkpointId, approvedBy, editedPayload) =>
    set((s) => {
      const run = s.runs[runId];
      if (!run) return s;
      return {
        runs: {
          ...s.runs,
          [runId]: {
            ...run,
            checkpoints: run.checkpoints.map((c) =>
              c.id === checkpointId
                ? {
                    ...c,
                    status: "approved",
                    approvedBy,
                    approvedAt: nowStamp(),
                    payload: editedPayload ?? c.payload,
                  }
                : c
            ),
          },
        },
      };
    }),

  setReport: (runId, report) =>
    set((s) => {
      const run = s.runs[runId];
      if (!run) return s;
      return { runs: { ...s.runs, [runId]: { ...run, report } } };
    }),

  setProgress: (runId, pct) =>
    set((s) => {
      const run = s.runs[runId];
      if (!run) return s;
      return { runs: { ...s.runs, [runId]: { ...run, progressPct: pct } } };
    }),

  completeRun: (runId) =>
    set((s) => {
      const run = s.runs[runId];
      if (!run) return s;
      return {
        runs: {
          ...s.runs,
          [runId]: { ...run, status: "completed", progressPct: 100, activeAgentId: null },
        },
      };
    }),

  tickElapsed: (runId) =>
    set((s) => {
      const run = s.runs[runId];
      if (!run || run.status !== "in-progress") return s;
      return {
        runs: {
          ...s.runs,
          [runId]: {
            ...run,
            elapsedSeconds: Math.floor((Date.now() - run.startedAt) / 1000),
          },
        },
      };
    }),
    }),
    {
      name: "ai-research-os-store",
      storage: createJSONStorage(() => noopStorage),
      skipHydration: true,
    }
  )
);
