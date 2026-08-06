from __future__ import annotations

from sqlalchemy import JSON, BigInteger, Float, ForeignKey, Integer, String, Text
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.db import Base


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    name: Mapped[str] = mapped_column(String(255))
    password_hash: Mapped[str] = mapped_column(String(255))
    created_at: Mapped[int] = mapped_column(BigInteger)


class ResearchRun(Base):
    __tablename__ = "research_runs"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    user_id: Mapped[str | None] = mapped_column(ForeignKey("users.id"), nullable=True, index=True)
    title: Mapped[str] = mapped_column(String(512))
    query: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(String(32), default="in-progress")
    started_at: Mapped[int] = mapped_column(BigInteger)
    elapsed_seconds: Mapped[int] = mapped_column(Integer, default=0)
    estimated_cost: Mapped[float] = mapped_column(Float, default=0)
    token_count: Mapped[int] = mapped_column(Integer, default=0)
    active_agent_id: Mapped[str | None] = mapped_column(String(32), nullable=True)
    progress_pct: Mapped[int] = mapped_column(Integer, default=0)

    task_routing_accuracy: Mapped[float] = mapped_column(Float, default=0)
    handoff_success_rate: Mapped[float] = mapped_column(Float, default=0)
    avg_latency_seconds: Mapped[float] = mapped_column(Float, default=0)
    est_total_cost: Mapped[float] = mapped_column(Float, default=0)
    total_tokens: Mapped[int] = mapped_column(Integer, default=0)
    revision_count: Mapped[int] = mapped_column(Integer, default=0)
    max_revisions: Mapped[int] = mapped_column(Integer, default=2)
    overall_progress: Mapped[int] = mapped_column(Integer, default=0)
    latency_history: Mapped[list] = mapped_column(JSON, default=list)

    report_title: Mapped[str | None] = mapped_column(String(512), nullable=True)
    report_subtitle: Mapped[str | None] = mapped_column(String(512), nullable=True)
    report_sections: Mapped[list | None] = mapped_column(JSON, nullable=True)
    report_comparison: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    created_at: Mapped[int] = mapped_column(BigInteger)

    agents: Mapped[list["AgentState"]] = relationship(back_populates="run", cascade="all, delete-orphan")
    logs: Mapped[list["LogEntry"]] = relationship(back_populates="run", cascade="all, delete-orphan", order_by="LogEntry.seq")
    checkpoints: Mapped[list["Checkpoint"]] = relationship(back_populates="run", cascade="all, delete-orphan")
    evidence: Mapped[list["EvidenceItem"]] = relationship(back_populates="run", cascade="all, delete-orphan")


class AgentState(Base):
    __tablename__ = "agent_states"

    run_id: Mapped[str] = mapped_column(ForeignKey("research_runs.id"), primary_key=True)
    agent_id: Mapped[str] = mapped_column(String(32), primary_key=True)
    status: Mapped[str] = mapped_column(String(32), default="idle")
    current_task: Mapped[str | None] = mapped_column(Text, nullable=True)

    run: Mapped[ResearchRun] = relationship(back_populates="agents")


class LogEntry(Base):
    __tablename__ = "log_entries"

    seq: Mapped[int] = mapped_column(Integer, primary_key=True, autoincrement=True)
    id: Mapped[str] = mapped_column(String(64), unique=True)
    run_id: Mapped[str] = mapped_column(ForeignKey("research_runs.id"))
    timestamp: Mapped[str] = mapped_column(String(32))
    agent_id: Mapped[str] = mapped_column(String(32))
    message: Mapped[str] = mapped_column(Text)
    level: Mapped[str] = mapped_column(String(16))

    run: Mapped[ResearchRun] = relationship(back_populates="logs")


class Checkpoint(Base):
    __tablename__ = "checkpoints"

    run_id: Mapped[str] = mapped_column(ForeignKey("research_runs.id"), primary_key=True)
    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    label: Mapped[str] = mapped_column(String(128))
    description: Mapped[str] = mapped_column(String(512))
    status: Mapped[str] = mapped_column(String(16), default="pending")
    approved_by: Mapped[str | None] = mapped_column(String(128), nullable=True)
    approved_at: Mapped[str | None] = mapped_column(String(32), nullable=True)
    payload: Mapped[dict | None] = mapped_column(JSON, nullable=True)

    run: Mapped[ResearchRun] = relationship(back_populates="checkpoints")


class EvidenceItem(Base):
    __tablename__ = "evidence_items"

    id: Mapped[str] = mapped_column(String(64), primary_key=True)
    run_id: Mapped[str] = mapped_column(ForeignKey("research_runs.id"))
    source: Mapped[str] = mapped_column(String(256))
    title: Mapped[str] = mapped_column(String(512))
    snippet: Mapped[str] = mapped_column(Text)

    run: Mapped[ResearchRun] = relationship(back_populates="evidence")
