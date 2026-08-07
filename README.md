# AI Research OS

A multi-agent research platform: give it a question, watch a supervised team of
LLM agents plan, search the web, analyze, critique, and write up a full report
— with human-in-the-loop checkpoints you can review, edit, and approve before
the pipeline continues.

**Live demo:** https://web-xi-taupe-81.vercel.app

> Free-tier hosting — expect research runs to take a few minutes (real LLM +
> web search calls on limited free-tier compute), and the backend can go
> offline until midnight UTC if its daily quota is exhausted. See
> [Known limitations](#known-limitations).

## What it does

1. You submit a research question (e.g. *"Compare Python and Rust for backend
   web services"*).
2. A **Supervisor** agent decomposes it into a research plan — subjects,
   success criteria, sub-tasks.
3. **Checkpoint 1**: you review the plan, edit it if you want, and approve it.
4. A **Researcher** agent searches the web (Tavily) and collects evidence with
   real, clickable source links.
5. An **Analyst** agent synthesizes the evidence into a comparison matrix and
   recommendation.
6. A **Critic** agent reviews the analysis for quality; if it's not good
   enough, it sends feedback back to the Analyst for revision (up to 2 cycles).
7. **Checkpoint 2**: you review the final recommendation, edit it if you want,
   and approve it.
8. A **Report Writer** agent compiles everything into a full markdown report,
   exportable as PDF.

Every agent's status, tool access, current task, and live execution log is
visible in real time while the run is in progress.

## Architecture

```
apps/web   Next.js 16 (App Router) frontend — Zustand state, polling-based
           live updates, Tailwind UI
apps/api   FastAPI backend — LangGraph agent graph, JWT auth, SQLAlchemy 2.0
           async ORM (Postgres in production, MySQL for local dev)
```

- **Agent graph**: `apps/api/app/agents/graph.py` — a LangGraph state machine
  (Supervisor → Researcher → Analyst → Critic → Report Writer) with
  `interrupt()`-based human-in-the-loop checkpoints and an in-memory
  checkpointer keyed by run ID.
- **Live updates**: the frontend polls `GET /api/research/{id}` every ~2s
  while a run is in progress and replaces its local state from the snapshot
  — no WebSockets, which keeps it compatible with free-tier hosting.
- **Database portability**: models use portable SQLAlchemy types, so the same
  codebase runs against local MySQL in development and Postgres (Neon) in
  production via a dialect-conditional connection layer in
  `apps/api/app/core/config.py` and `db.py`.

## Tech stack

| | |
|---|---|
| Frontend | Next.js 16, React 19, TypeScript, Tailwind CSS, Zustand, Radix UI |
| Backend | FastAPI, LangGraph, SQLAlchemy 2.0 (async), PyJWT |
| LLM | OpenRouter (configurable model) |
| Web search | Tavily |
| Database | Postgres (Neon) in production, MySQL for local dev |
| Hosting | Vercel (frontend), Azure App Service (backend), Neon (database) |

## Local development

### Backend (`apps/api`)

```bash
cd apps/api
python -m venv .venv
.venv/Scripts/activate        # Windows; use `source .venv/bin/activate` on macOS/Linux
pip install -r requirements.txt
cp .env.example .env          # fill in your OpenRouter + Tavily API keys
uvicorn app.main:app --reload --port 8000
```

Requires a local MySQL instance matching `DATABASE_URL` in `.env` (or point
it at a local/hosted Postgres — both dialects are supported).

### Frontend (`apps/web`)

```bash
cd apps/web
npm install
echo "NEXT_PUBLIC_API_URL=http://localhost:8000" > .env.local
npm run dev
```

Open http://localhost:3000, register an account, and start a research run.

## Environment variables

**`apps/api/.env`**

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | SQLAlchemy async connection string (MySQL or Postgres) |
| `OPENROUTER_API_KEY` | OpenRouter API key for LLM calls |
| `OPENROUTER_MODEL` | Model identifier, e.g. `openai/gpt-oss-20b:free` |
| `TAVILY_API_KEY` | Tavily API key for web search |
| `CORS_ORIGINS` | Comma-separated list of allowed frontend origins |
| `SECRET_KEY` | JWT signing secret |

**`apps/web/.env.local`**

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_API_URL` | Base URL of the backend API |

## Deployment

The live demo runs on:

- **Frontend** — Vercel, deployed from `apps/web`.
- **Backend** — Azure App Service (Linux, Python, free F1 tier), deployed as
  a zip via `az webapp deploy`.
- **Database** — Neon (managed Postgres, free tier).

See `docs/ARCHITECTURE.md` for the fuller design history and phase-by-phase
notes.

## Known limitations

- **In-memory checkpointer**: agent run state uses LangGraph's `MemorySaver`,
  so an in-flight run does not survive a backend restart.
- **Azure F1 free tier**: hard 60 CPU-minute/day quota. Heavy usage in a
  single day can take the backend offline until the quota resets at
  midnight UTC.
- **No WebSockets on free tiers**: live updates are polling-based (~2s
  interval) rather than push-based.
- **Shared free database**: all users share one Neon instance; fine for
  demo/light use, not built for heavy concurrent load.
