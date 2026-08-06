import { AgentDefinition, AgentId } from "@/lib/types";

export const AGENT_ORDER: AgentId[] = [
  "supervisor",
  "researcher",
  "analyst",
  "critic",
  "report-writer",
];

export const AGENT_DEFINITIONS: Record<AgentId, AgentDefinition> = {
  supervisor: {
    id: "supervisor",
    name: "Supervisor",
    role: "Orchestrator Agent",
    description: "Analyzing request & creating plan",
    icon: "supervisor",
    model: "gpt-4o",
    temperature: 0.1,
    allowedTools: [
      { name: "PlannerTool", permission: "Read / Write" },
      { name: "AgentRouter", permission: "Read / Write" },
      { name: "Evidence Store", permission: "Read" },
      { name: "Exporter Tool", permission: "None" },
    ],
    handoffSchema: [
      { field: "ResearchPlan", enabled: true },
      { field: "SubTasks[]", enabled: true },
      { field: "SuccessCriteria", enabled: true },
    ],
  },
  researcher: {
    id: "researcher",
    name: "Researcher",
    role: "Research Agent",
    description: "Gathering data & evidence",
    icon: "researcher",
    model: "gpt-4o",
    temperature: 0.2,
    allowedTools: [
      { name: "AgentSearch", permission: "Read / Write" },
      { name: "Evidence Store", permission: "Read / Write" },
      { name: "Calculator / Data Tool", permission: "Optional" },
      { name: "Exporter Tool", permission: "None" },
    ],
    handoffSchema: [
      { field: "Evidence[]", enabled: true },
      { field: "FindingsSummary", enabled: true },
      { field: "ConfidenceScore", enabled: true },
    ],
  },
  analyst: {
    id: "analyst",
    name: "Analyst",
    role: "Analyst Agent",
    description: "Synthesizing evidence & identifying patterns",
    icon: "analyst",
    model: "gpt-4o",
    temperature: 0.3,
    allowedTools: [
      { name: "Evidence Store", permission: "Read" },
      { name: "Calculator / Data Tool", permission: "Read / Write" },
      { name: "ComparisonBuilder", permission: "Read / Write" },
      { name: "Exporter Tool", permission: "None" },
    ],
    handoffSchema: [
      { field: "KeyFindings[]", enabled: true },
      { field: "ComparisonMatrix", enabled: true },
      { field: "ConfidenceScore", enabled: true },
    ],
  },
  critic: {
    id: "critic",
    name: "Critic",
    role: "Reviewer Agent",
    description: "Evaluating quality & consistency",
    icon: "critic",
    model: "gpt-4o",
    temperature: 0.1,
    allowedTools: [
      { name: "Evidence Store", permission: "Read" },
      { name: "QualityRubric", permission: "Read / Write" },
      { name: "AgentSearch", permission: "Optional" },
      { name: "Exporter Tool", permission: "None" },
    ],
    handoffSchema: [
      { field: "ReviewNotes[]", enabled: true },
      { field: "RevisionRequired", enabled: true },
      { field: "QualityScore", enabled: true },
    ],
  },
  "report-writer": {
    id: "report-writer",
    name: "Report Writer",
    role: "Writer Agent",
    description: "Compiling final report (No web access)",
    icon: "report-writer",
    model: "gpt-4o",
    temperature: 0.2,
    allowedTools: [
      { name: "Evidence Store", permission: "Read" },
      { name: "Markdown Composer", permission: "Read / Write" },
      { name: "Exporter Tool", permission: "Read / Write" },
      { name: "AgentSearch", permission: "None" },
    ],
    handoffSchema: [
      { field: "FinalReport", enabled: true },
      { field: "ExecutiveSummary", enabled: true },
      { field: "SourceReferences[]", enabled: true },
    ],
  },
};
