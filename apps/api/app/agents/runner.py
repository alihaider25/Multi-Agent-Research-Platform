import logging

from app.agents import db_ops
from app.agents.graph import compiled_graph

logger = logging.getLogger("runner")


def _config(run_id: str) -> dict:
    return {"configurable": {"thread_id": run_id}, "recursion_limit": 100}


async def _mark_failed(run_id: str, exc: Exception) -> None:
    try:
        await db_ops.append_log(run_id, "system", f"Run failed: {exc}", "error")
    except Exception:  # noqa: BLE001
        logger.exception("Also failed to write failure log for run %s", run_id)
    try:
        await db_ops.complete_run(run_id, status="error")
    except Exception:  # noqa: BLE001
        logger.exception("Also failed to mark run %s as error", run_id)


async def start_run(run_id: str, query: str) -> None:
    try:
        await compiled_graph.ainvoke({"run_id": run_id, "query": query}, config=_config(run_id))
    except Exception as exc:  # noqa: BLE001
        logger.exception("Run %s failed", run_id)
        await _mark_failed(run_id, exc)


async def resume_run(run_id: str, resume_value: dict) -> None:
    from langgraph.types import Command

    try:
        await compiled_graph.ainvoke(Command(resume=resume_value), config=_config(run_id))
    except Exception as exc:  # noqa: BLE001
        logger.exception("Resume for run %s failed", run_id)
        await _mark_failed(run_id, exc)
