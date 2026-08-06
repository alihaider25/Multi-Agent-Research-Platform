import time

from fastapi import APIRouter, Depends
from sqlalchemy import func, select

from app.core.db import async_session_factory
from app.deps import get_current_user
from app.models import EvidenceItem, ResearchRun, User

router = APIRouter(prefix="/api", tags=["misc"])

# Sources not backed by a real integration yet — shown honestly as not connected
# rather than faked, until they're actually built.
STATIC_DATA_SOURCES = [
    {"id": "ds-kb", "name": "Company Knowledge Base", "type": "Vector Store", "status": "Not Connected", "usageCount": 0},
    {"id": "ds-pdf", "name": "Uploaded PDFs & Docs", "type": "File Store", "status": "Not Connected", "usageCount": 0},
    {"id": "ds-wiki", "name": "Internal Wiki (Confluence)", "type": "API Integration", "status": "Not Connected", "usageCount": 0},
    {"id": "ds-analytics", "name": "Product Analytics (Amplitude)", "type": "API Integration", "status": "Not Connected", "usageCount": 0},
]


def _format_ago(ms: int) -> str:
    seconds = max(0, (int(time.time() * 1000) - ms) // 1000)
    if seconds < 60:
        return "Just now"
    minutes = seconds // 60
    if minutes < 60:
        return f"{minutes} minute{'s' if minutes != 1 else ''} ago"
    hours = minutes // 60
    if hours < 24:
        return f"{hours} hour{'s' if hours != 1 else ''} ago"
    days = hours // 24
    return f"{days} day{'s' if days != 1 else ''} ago"


@router.get("/knowledge-base")
async def list_knowledge_base(current_user: User = Depends(get_current_user)):
    async with async_session_factory() as session:
        result = await session.execute(
            select(EvidenceItem, ResearchRun.title, ResearchRun.created_at)
            .join(ResearchRun, ResearchRun.id == EvidenceItem.run_id)
            .where(ResearchRun.user_id == current_user.id)
            .order_by(ResearchRun.created_at.desc())
        )
        rows = result.all()

    return [
        {
            "id": item.id,
            "title": item.title,
            "type": "Web Source",
            "source": item.source,
            "snippet": item.snippet,
            "addedFrom": run_title,
            "updatedAt": _format_ago(created_at),
        }
        for item, run_title, created_at in rows
    ]


@router.get("/data-sources")
async def list_data_sources(current_user: User = Depends(get_current_user)):
    async with async_session_factory() as session:
        count = await session.scalar(
            select(func.count())
            .select_from(EvidenceItem)
            .join(ResearchRun, ResearchRun.id == EvidenceItem.run_id)
            .where(ResearchRun.user_id == current_user.id)
        )

    web_search = {
        "id": "ds-search",
        "name": "Web Search (AgentSearch)",
        "type": "Live Search (DuckDuckGo)",
        "status": "Connected",
        "usageCount": count or 0,
    }
    return [web_search, *STATIC_DATA_SOURCES]
