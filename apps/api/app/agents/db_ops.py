import time
import uuid

from sqlalchemy import select
from sqlalchemy.orm import selectinload

from app.core.db import async_session_factory
from app.models import AgentState, Checkpoint, EvidenceItem, LogEntry, ResearchRun
from app.schemas import AGENT_ORDER, serialize_run


def _now_stamp() -> str:
    return time.strftime("%H:%M:%S")


async def get_run_full(run_id: str) -> ResearchRun | None:
    async with async_session_factory() as session:
        result = await session.execute(
            select(ResearchRun)
            .where(ResearchRun.id == run_id)
            .options(
                selectinload(ResearchRun.agents),
                selectinload(ResearchRun.logs),
                selectinload(ResearchRun.checkpoints),
                selectinload(ResearchRun.evidence),
            )
        )
        return result.scalar_one_or_none()


async def get_run_dict(run_id: str, user_id: str) -> dict | None:
    run = await get_run_full(run_id)
    if not run or run.user_id != user_id:
        return None
    return serialize_run(run)


async def list_runs_dicts(user_id: str) -> list[dict]:
    async with async_session_factory() as session:
        result = await session.execute(
            select(ResearchRun)
            .where(ResearchRun.user_id == user_id)
            .options(
                selectinload(ResearchRun.agents),
                selectinload(ResearchRun.logs),
                selectinload(ResearchRun.checkpoints),
                selectinload(ResearchRun.evidence),
            )
            .order_by(ResearchRun.created_at.desc())
        )
        return [serialize_run(r) for r in result.scalars().all()]


async def create_run(run_id: str, query: str, user_id: str) -> None:
    title = query if len(query) <= 120 else query[:117] + "..."
    now_ms = int(time.time() * 1000)
    async with async_session_factory() as session:
        run = ResearchRun(
            id=run_id,
            user_id=user_id,
            title=title,
            query=query,
            status="in-progress",
            started_at=now_ms,
            created_at=now_ms,
            max_revisions=2,
        )
        session.add(run)
        for agent_id in AGENT_ORDER:
            session.add(AgentState(run_id=run_id, agent_id=agent_id, status="idle"))
        session.add(Checkpoint(run_id=run_id, id="checkpoint-1", label="Checkpoint 1", description="Research Plan Approved", status="pending"))
        session.add(Checkpoint(run_id=run_id, id="checkpoint-2", label="Checkpoint 2", description="Final Recommendation Review", status="pending"))
        await session.commit()


async def set_active_agent(run_id: str, agent_id: str | None) -> None:
    async with async_session_factory() as session:
        run = await session.get(ResearchRun, run_id)
        if run:
            run.active_agent_id = agent_id
            await session.commit()


async def set_agent_status(run_id: str, agent_id: str, status: str, current_task: str | None = ...) -> None:
    async with async_session_factory() as session:
        state = await session.get(AgentState, {"run_id": run_id, "agent_id": agent_id})
        if state:
            state.status = status
            if current_task is not ...:
                state.current_task = current_task
            await session.commit()


async def append_log(run_id: str, agent_id: str, message: str, level: str = "info") -> None:
    entry_id = f"log-{uuid.uuid4().hex[:10]}"
    timestamp = _now_stamp()
    async with async_session_factory() as session:
        session.add(LogEntry(id=entry_id, run_id=run_id, timestamp=timestamp, agent_id=agent_id, message=message, level=level))
        await session.commit()


async def add_evidence(run_id: str, source: str, title: str, snippet: str) -> None:
    async with async_session_factory() as session:
        session.add(EvidenceItem(id=f"ev-{uuid.uuid4().hex[:10]}", run_id=run_id, source=source, title=title, snippet=snippet))
        await session.commit()


async def bump_tokens_and_cost(run_id: str, tokens: int) -> None:
    async with async_session_factory() as session:
        run = await session.get(ResearchRun, run_id)
        if run:
            run.total_tokens += tokens
            run.est_total_cost = round(run.total_tokens * 0.0000065, 4)
            await session.commit()


async def update_metrics(run_id: str, **patch) -> None:
    async with async_session_factory() as session:
        run = await session.get(ResearchRun, run_id)
        if not run:
            return
        for key, value in patch.items():
            setattr(run, key, value)
        await session.commit()


async def append_latency_point(run_id: str, value: float) -> None:
    async with async_session_factory() as session:
        run = await session.get(ResearchRun, run_id)
        if not run:
            return
        history = list(run.latency_history or [])
        history.append({"t": len(history), "value": value})
        run.latency_history = history[-20:]
        run.avg_latency_seconds = value
        await session.commit()


async def set_progress(run_id: str, pct: int) -> None:
    async with async_session_factory() as session:
        run = await session.get(ResearchRun, run_id)
        if run:
            run.progress_pct = pct
            await session.commit()


async def set_checkpoint_status(run_id: str, checkpoint_id: str, status: str) -> None:
    async with async_session_factory() as session:
        cp = await session.get(Checkpoint, {"run_id": run_id, "id": checkpoint_id})
        if cp:
            cp.status = status
            await session.commit()


async def set_checkpoint_review_payload(run_id: str, checkpoint_id: str, review_payload: dict) -> None:
    async with async_session_factory() as session:
        cp = await session.get(Checkpoint, {"run_id": run_id, "id": checkpoint_id})
        if cp:
            cp.payload = review_payload
            await session.commit()


async def approve_checkpoint(run_id: str, checkpoint_id: str, approved_by: str) -> None:
    async with async_session_factory() as session:
        cp = await session.get(Checkpoint, {"run_id": run_id, "id": checkpoint_id})
        if cp:
            cp.status = "approved"
            cp.approved_by = approved_by
            cp.approved_at = _now_stamp()
            await session.commit()


async def set_report(run_id: str, report: dict) -> None:
    async with async_session_factory() as session:
        run = await session.get(ResearchRun, run_id)
        if run:
            run.report_title = report["title"]
            run.report_subtitle = report.get("subtitle", "")
            run.report_sections = report["sections"]
            run.report_comparison = report.get("comparisonTable", {"columns": [], "rows": []})
            await session.commit()


async def complete_run(run_id: str, status: str = "completed") -> None:
    async with async_session_factory() as session:
        run = await session.get(ResearchRun, run_id)
        if run:
            run.status = status
            run.progress_pct = 100 if status == "completed" else run.progress_pct
            run.active_agent_id = None
            await session.commit()


async def get_query(run_id: str) -> str | None:
    async with async_session_factory() as session:
        run = await session.get(ResearchRun, run_id)
        return run.query if run else None
