import { ProjectSummary, ResearchRun } from "@/lib/types";

export const SEED_PROJECTS: ProjectSummary[] = [
  {
    id: "seed-1",
    title: "Compare Cursor, GitHub Copilot, and Replit Agent",
    status: "completed",
    updatedAt: "2 hours ago",
    progressPct: 100,
    category: "AI Coding Assistants",
  },
  {
    id: "seed-2",
    title: "Evaluate vector databases for RAG at scale",
    status: "completed",
    updatedAt: "Yesterday",
    progressPct: 100,
    category: "Infrastructure",
  },
  {
    id: "seed-3",
    title: "Stripe vs Paddle vs Lemon Squeezy for SaaS billing",
    status: "completed",
    updatedAt: "3 days ago",
    progressPct: 100,
    category: "Payments",
  },
  {
    id: "seed-4",
    title: "Next.js vs Remix vs SvelteKit meta-framework analysis",
    status: "error",
    updatedAt: "5 days ago",
    progressPct: 42,
    category: "Frontend",
  },
];

const SEED_CATEGORY_BY_ID = Object.fromEntries(SEED_PROJECTS.map((p) => [p.id, p.category]));

export function toProjectSummary(run: ResearchRun): ProjectSummary {
  const seed = SEED_PROJECTS.find((p) => p.id === run.id);
  return {
    id: run.id,
    title: run.title,
    status: run.status,
    updatedAt: seed?.updatedAt ?? "Just now",
    progressPct: run.progressPct,
    category: SEED_CATEGORY_BY_ID[run.id] ?? "Custom Research",
  };
}

export const TEMPLATES = [
  {
    id: "tpl-compare",
    title: "Product Comparison",
    description: "Compare 2-4 products or tools across pricing, features, and reviews.",
    example: "Compare Notion, Obsidian, and Roam Research",
  },
  {
    id: "tpl-market",
    title: "Market Landscape",
    description: "Survey a market category, key players, and emerging trends.",
    example: "Map the landscape of AI code review tools",
  },
  {
    id: "tpl-vendor",
    title: "Vendor Evaluation",
    description: "Deep dive on a single vendor's pricing, SLAs, and fit.",
    example: "Evaluate Snowflake for our data warehouse migration",
  },
  {
    id: "tpl-tech",
    title: "Technology Deep Dive",
    description: "Understand a technology's architecture, trade-offs, and maturity.",
    example: "Deep dive on LangGraph for multi-agent orchestration",
  },
  {
    id: "tpl-competitive",
    title: "Competitive Analysis",
    description: "Analyze competitors' positioning, pricing, and roadmap signals.",
    example: "Competitive analysis of our top 3 competitors",
  },
  {
    id: "tpl-literature",
    title: "Literature Review",
    description: "Summarize research papers and findings on a topic.",
    example: "Literature review on retrieval-augmented generation",
  },
];

