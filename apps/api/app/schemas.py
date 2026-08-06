from pydantic import BaseModel

from app.models import ResearchRun

AGENT_ORDER = ["supervisor", "researcher", "analyst", "critic", "report-writer"]


class StartResearchRequest(BaseModel):
    query: str


def serialize_run(run: ResearchRun) -> dict:
    agents_by_id = {a.agent_id: a for a in run.agents}
    agents = {
        agent_id: {
            "id": agent_id,
            "status": agents_by_id[agent_id].status if agent_id in agents_by_id else "idle",
            "currentTask": agents_by_id[agent_id].current_task if agent_id in agents_by_id else None,
            "progress": 100 if agent_id in agents_by_id and agents_by_id[agent_id].status == "completed" else 0,
        }
        for agent_id in AGENT_ORDER
    }

    checkpoints = [
        {
            "id": cp.id,
            "label": cp.label,
            "description": cp.description,
            "status": cp.status,
            "approvedBy": cp.approved_by,
            "approvedAt": cp.approved_at,
            "payload": cp.payload,
        }
        for cp in sorted(run.checkpoints, key=lambda c: c.id)
    ]

    logs = [
        {
            "id": log.id,
            "timestamp": log.timestamp,
            "agentId": log.agent_id,
            "message": log.message,
            "level": log.level,
        }
        for log in run.logs
    ]

    report = None
    if run.report_title:
        report = {
            "title": run.report_title,
            "subtitle": run.report_subtitle,
            "sections": run.report_sections or [],
            "comparisonTable": run.report_comparison or {"columns": [], "rows": []},
        }

    return {
        "id": run.id,
        "title": run.title,
        "query": run.query,
        "status": run.status,
        "startedAt": run.started_at,
        "elapsedSeconds": run.elapsed_seconds,
        "estimatedCost": run.estimated_cost,
        "tokenCount": run.token_count,
        "agents": agents,
        "activeAgentId": run.active_agent_id,
        "logs": logs,
        "metrics": {
            "taskRoutingAccuracy": run.task_routing_accuracy,
            "handoffSuccessRate": run.handoff_success_rate,
            "avgLatencySeconds": run.avg_latency_seconds,
            "estTotalCost": run.est_total_cost,
            "totalTokens": run.total_tokens,
            "revisionCount": run.revision_count,
            "maxRevisions": run.max_revisions,
            "overallProgress": run.overall_progress,
            "latencyHistory": run.latency_history or [],
        },
        "checkpoints": checkpoints,
        "report": report,
        "progressPct": run.progress_pct,
    }
