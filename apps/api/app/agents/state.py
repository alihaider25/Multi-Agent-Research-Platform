from typing import TypedDict


class GraphState(TypedDict, total=False):
    run_id: str
    query: str
    subjects: list[str]
    plan: dict
    evidence: list[dict]
    findings: dict
    comparison: dict
    review_notes: list[str]
    revision_count: int
    report: dict
