import asyncio

from tavily import TavilyClient

from app.core.config import settings

_client: TavilyClient | None = None


def _get_client() -> TavilyClient:
    global _client
    if _client is None:
        _client = TavilyClient(api_key=settings.tavily_api_key)
    return _client


def _search_sync(query: str, max_results: int) -> list[dict]:
    try:
        response = _get_client().search(query, search_depth="basic", max_results=max_results)
        results = response.get("results", [])
    except Exception:
        return []
    return [
        {
            "source": r.get("url", ""),
            "title": r.get("title", ""),
            "snippet": r.get("content", ""),
        }
        for r in results
    ]


async def web_search(query: str, max_results: int = 6) -> list[dict]:
    return await asyncio.to_thread(_search_sync, query, max_results)
