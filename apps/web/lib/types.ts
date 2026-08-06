export type AgentId =
  | "supervisor"
  | "researcher"
  | "analyst"
  | "critic"
  | "report-writer";

export type AgentStatus =
  | "idle"
  | "active"
  | "waiting"
  | "completed"
  | "error"
  | "revision-loop";

export interface AgentDefinition {
  id: AgentId;
  name: string;
  role: string;
  description: string;
  icon: "supervisor" | "researcher" | "analyst" | "critic" | "report-writer";
  model: string;
  temperature: number;
  allowedTools: { name: string; permission: "Read / Write" | "Read" | "Optional" | "None" }[];
  handoffSchema: { field: string; enabled: boolean }[];
}

export interface AgentRuntimeState {
  id: AgentId;
  status: AgentStatus;
  currentTask: string | null;
  progress: number;
}

export type LogLevel = "info" | "success" | "warn" | "error";

export interface LogEntry {
  id: string;
  timestamp: string;
  agentId: AgentId | "system";
  message: string;
  level: LogLevel;
}

export interface EvidenceItem {
  id: string;
  source: string;
  title: string;
  snippet: string;
}

export interface MetricPoint {
  t: number;
  value: number;
}

export interface EvaluationMetrics {
  taskRoutingAccuracy: number;
  handoffSuccessRate: number;
  avgLatencySeconds: number;
  estTotalCost: number;
  totalTokens: number;
  revisionCount: number;
  maxRevisions: number;
  overallProgress: number;
  latencyHistory: MetricPoint[];
}

export type CheckpointStatus = "pending" | "approved" | "waiting";

export interface Checkpoint {
  id: string;
  label: string;
  description: string;
  status: CheckpointStatus;
  approvedBy?: string;
  approvedAt?: string;
  payload?: Record<string, unknown> | null;
}

export interface CheckpointPlanPayload {
  subjects?: string[];
  successCriteria?: string;
  subTasks?: string[];
}

export interface CheckpointComparisonPayload {
  keyFindings?: string[];
  comparisonTable?: { columns: string[]; rows: ComparisonRow[] };
  recommendation?: string;
}

export interface ReportSection {
  id: string;
  title: string;
  markdown: string;
}

export interface ComparisonRow {
  dimension: string;
  values: Record<string, string>;
}

export interface FinalReport {
  title: string;
  subtitle: string;
  sections: ReportSection[];
  comparisonTable: {
    columns: string[];
    rows: ComparisonRow[];
  };
}

export type RunStatus = "in-progress" | "completed" | "error";

export interface ResearchRun {
  id: string;
  title: string;
  query: string;
  status: RunStatus;
  startedAt: number;
  elapsedSeconds: number;
  estimatedCost: number;
  tokenCount: number;
  agents: Record<AgentId, AgentRuntimeState>;
  activeAgentId: AgentId | null;
  logs: LogEntry[];
  metrics: EvaluationMetrics;
  checkpoints: Checkpoint[];
  report: FinalReport | null;
  progressPct: number;
}

export interface ProjectSummary {
  id: string;
  title: string;
  status: RunStatus;
  updatedAt: string;
  progressPct: number;
  category: string;
}

export interface KnowledgeBaseEntry {
  id: string;
  title: string;
  type: string;
  source: string;
  snippet: string;
  addedFrom: string;
  updatedAt: string;
}

export interface DataSource {
  id: string;
  name: string;
  type: string;
  status: "Connected" | "Not Connected";
  usageCount: number;
}

export interface AuthUser {
  id: string;
  email: string;
  name: string;
}
