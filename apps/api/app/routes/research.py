import asyncio
import uuid

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel

from app.agents import db_ops
from app.agents.runner import resume_run, start_run
from app.deps import get_current_user
from app.models import User
from app.schemas import StartResearchRequest

router = APIRouter(prefix="/api/research", tags=["research"])


class ApproveCheckpointRequest(BaseModel):
    payload: dict | None = None


@router.get("")
async def list_research(current_user: User = Depends(get_current_user)):
    return await db_ops.list_runs_dicts(current_user.id)


@router.get("/{run_id}")
async def get_research(run_id: str, current_user: User = Depends(get_current_user)):
    run = await db_ops.get_run_dict(run_id, current_user.id)
    if not run:
        raise HTTPException(status_code=404, detail="Research run not found")
    return run


@router.post("")
async def create_research(body: StartResearchRequest, current_user: User = Depends(get_current_user)):
    run_id = f"run-{uuid.uuid4().hex[:12]}"
    await db_ops.create_run(run_id, body.query, current_user.id)
    asyncio.create_task(start_run(run_id, body.query))
    return await db_ops.get_run_dict(run_id, current_user.id)


@router.post("/{run_id}/checkpoints/{checkpoint_id}/approve")
async def approve_checkpoint(
    run_id: str,
    checkpoint_id: str,
    body: ApproveCheckpointRequest = ApproveCheckpointRequest(),
    current_user: User = Depends(get_current_user),
):
    run = await db_ops.get_run_dict(run_id, current_user.id)
    if not run:
        raise HTTPException(status_code=404, detail="Research run not found")

    # If the human edited the plan/comparison before approving, persist the
    # edit so it's what's shown afterward, and feed it back into the paused
    # graph so downstream agents (Researcher, Report Writer) act on the
    # edited version rather than the original LLM output.
    if body.payload is not None:
        await db_ops.set_checkpoint_review_payload(run_id, checkpoint_id, body.payload)

    await db_ops.approve_checkpoint(run_id, checkpoint_id, current_user.name)
    asyncio.create_task(
        resume_run(run_id, {"approved": True, "checkpoint": checkpoint_id, "payload": body.payload})
    )
    return await db_ops.get_run_dict(run_id, current_user.id)
