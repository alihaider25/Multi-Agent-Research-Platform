"""Seed a few demo research runs so the dashboard isn't empty on first run.

Usage: python -m seed   (run from apps/api with the venv active)
"""

import asyncio
import time

from app.core.db import Base, async_session_factory, engine
from app.models import AgentState, Checkpoint, EvidenceItem, ResearchRun
from app.schemas import AGENT_ORDER

SEED_RUNS = [
    {
        "id": "seed-1",
        "title": "Compare Cursor, GitHub Copilot, and Replit Agent",
        "status": "completed",
        "progress_pct": 100,
        "report_title": "Comparative Analysis of Cursor, GitHub Copilot, Replit Agent",
        "report_subtitle": "Cursor vs GitHub Copilot vs Replit Agent",
        "sections": [
            {"id": "executive-summary", "title": "Executive Summary", "markdown": "This report compares **Cursor**, **GitHub Copilot**, and **Replit Agent** across pricing, features, and developer experience.\n\n> **Top Recommendation:** For most professional developers, **Cursor** offers the strongest balance of performance and flexibility."},
            {"id": "key-findings", "title": "Key Findings", "markdown": "1. **Cursor** offers the strongest balance of performance and flexibility.\n2. **GitHub Copilot** is the most cost-effective for budget-conscious teams.\n3. **Replit Agent** provides the smoothest onboarding for newcomers."},
        ],
        "comparison": {
            "columns": ["Cursor", "GitHub Copilot", "Replit Agent"],
            "rows": [
                {"dimension": "Pricing", "values": {"Cursor": "★★★☆☆", "GitHub Copilot": "★★★★☆", "Replit Agent": "★★★☆☆"}},
                {"dimension": "Core Features", "values": {"Cursor": "★★★★★", "GitHub Copilot": "★★★★☆", "Replit Agent": "★★★☆☆"}},
            ],
        },
        "evidence": [
            {"source": "https://cursor.com/pricing", "title": "Cursor — Pricing & Plans", "snippet": "Cursor offers a free Hobby tier and a paid Pro tier with higher usage limits for its AI coding features."},
            {"source": "https://github.com/features/copilot", "title": "GitHub Copilot — Product Overview", "snippet": "GitHub Copilot integrates with major IDEs and offers Business and Enterprise tiers with policy controls."},
            {"source": "https://replit.com/ai", "title": "Replit Agent — Feature Overview", "snippet": "Replit Agent builds and deploys full applications from natural-language prompts inside the Replit IDE."},
        ],
    },
    {
        "id": "seed-2",
        "title": "Evaluate vector databases for RAG at scale",
        "status": "completed",
        "progress_pct": 100,
        "report_title": "Comparative Analysis of Pinecone, pgvector, Weaviate",
        "report_subtitle": "Pinecone vs pgvector vs Weaviate",
        "sections": [
            {"id": "executive-summary", "title": "Executive Summary", "markdown": "This report compares **Pinecone**, **pgvector**, and **Weaviate** for large-scale RAG workloads."},
        ],
        "comparison": {"columns": ["Pinecone", "pgvector", "Weaviate"], "rows": []},
        "evidence": [
            {"source": "https://www.pinecone.io/pricing/", "title": "Pinecone — Pricing", "snippet": "Pinecone offers a serverless pricing model billed by read/write units and storage."},
            {"source": "https://github.com/pgvector/pgvector", "title": "pgvector — README", "snippet": "pgvector adds vector similarity search directly to Postgres, with exact and approximate nearest-neighbor indexes."},
            {"source": "https://weaviate.io/developers/weaviate", "title": "Weaviate — Documentation", "snippet": "Weaviate is an open-source vector database with hybrid search and built-in modules for common embedding models."},
        ],
    },
    {
        "id": "seed-3",
        "title": "Stripe vs Paddle vs Lemon Squeezy for SaaS billing",
        "status": "completed",
        "progress_pct": 100,
        "report_title": "Comparative Analysis of Stripe, Paddle, Lemon Squeezy",
        "report_subtitle": "Stripe vs Paddle vs Lemon Squeezy",
        "sections": [
            {"id": "executive-summary", "title": "Executive Summary", "markdown": "This report compares **Stripe**, **Paddle**, and **Lemon Squeezy** for SaaS billing."},
        ],
        "comparison": {"columns": ["Stripe", "Paddle", "Lemon Squeezy"], "rows": []},
        "evidence": [
            {"source": "https://stripe.com/pricing", "title": "Stripe — Pricing", "snippet": "Stripe charges per successful transaction with no monthly fees for standard billing features."},
            {"source": "https://www.paddle.com/pricing", "title": "Paddle — Pricing", "snippet": "Paddle acts as a merchant of record, handling global sales tax and VAT compliance for SaaS billing."},
            {"source": "https://www.lemonsqueezy.com/pricing", "title": "Lemon Squeezy — Pricing", "snippet": "Lemon Squeezy offers merchant-of-record billing aimed at indie developers and small SaaS teams."},
        ],
    },
    {
        "id": "seed-4",
        "title": "Next.js vs Remix vs SvelteKit meta-framework analysis",
        "status": "error",
        "progress_pct": 42,
        "report_title": None,
        "sections": None,
        "comparison": None,
        "evidence": [],
    },
]


async def seed() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    now_ms = int(time.time() * 1000)
    async with async_session_factory() as session:
        for spec in SEED_RUNS:
            existing = await session.get(ResearchRun, spec["id"])
            if existing:
                continue
            is_done = spec["status"] == "completed"
            run = ResearchRun(
                id=spec["id"],
                title=spec["title"],
                query=spec["title"],
                status=spec["status"],
                started_at=now_ms - 3_600_000,
                elapsed_seconds=768,
                estimated_cost=0.824,
                token_count=128000,
                active_agent_id=None,
                progress_pct=spec["progress_pct"],
                task_routing_accuracy=92.3,
                handoff_success_rate=95.7,
                avg_latency_seconds=18.4,
                est_total_cost=0.824,
                total_tokens=128000,
                revision_count=1,
                max_revisions=2,
                overall_progress=spec["progress_pct"],
                latency_history=[{"t": i, "value": 12 + (i % 5)} for i in range(12)],
                report_title=spec["report_title"],
                report_subtitle=spec.get("report_subtitle"),
                report_sections=spec["sections"],
                report_comparison=spec["comparison"],
                created_at=now_ms - 3_600_000,
            )
            session.add(run)

            done_idx = round((spec["progress_pct"] / 100) * len(AGENT_ORDER))
            for idx, agent_id in enumerate(AGENT_ORDER):
                if is_done:
                    status = "completed"
                elif idx < done_idx:
                    status = "completed"
                elif idx == done_idx:
                    status = "error"
                else:
                    status = "idle"
                session.add(AgentState(run_id=spec["id"], agent_id=agent_id, status=status, current_task=None))

            session.add(Checkpoint(run_id=spec["id"], id="checkpoint-1", label="Checkpoint 1", description="Research Plan Approved", status="approved", approved_by="Ahsan Ali", approved_at="09:13:10"))
            session.add(Checkpoint(run_id=spec["id"], id="checkpoint-2", label="Checkpoint 2", description="Final Recommendation Review", status="approved" if is_done else "pending", approved_by="Ahsan Ali" if is_done else None, approved_at="09:17:02" if is_done else None))

            for i, ev in enumerate(spec.get("evidence", [])):
                session.add(EvidenceItem(id=f"{spec['id']}-ev-{i}", run_id=spec["id"], source=ev["source"], title=ev["title"], snippet=ev["snippet"]))

        await session.commit()
    print(f"Seeded {len(SEED_RUNS)} research runs (skipping any that already exist).")


if __name__ == "__main__":
    asyncio.run(seed())
