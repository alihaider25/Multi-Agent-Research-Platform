# AI Research OS — Architecture & Roadmap

Living document. Phase 1 and Phase 2 sections below describe what's actually
built and verified working end-to-end. Later phases are sketched at a high
level and will be filled in with detail as they're implemented.

## Vision

A multi-agent research platform where a Supervisor agent orchestrates a
Researcher, Analyst, Critic, and Report Writer through a LangGraph state graph,
with human-in-the-loop checkpoints, to produce structured comparison/research
reports from a natural-language request.

## Tech stack (as built)

| Layer | Choice |
|---|---|
| Frontend | Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui-style primitives, Zustand, Framer Motion, Recharts |
| Backend API | FastAPI (Python 3.14), Pydantic v2, async SQLAlchemy 2.0 |
| Agent orchestration | LangGraph (`interrupt`/`Command(resume=...)` for human-in-the-loop), OpenRouter for LLM calls via the `openai` SDK |
| Web search | `ddgs` (DuckDuckGo search) — free, no API key |
| Database | MySQL locally (port **3307**, `aiomysql`) / Postgres in production (Render, `asyncpg`) — same SQLAlchemy models work against both |
| Real-time | Polling (`GET /api/research/{id}` every 2s while a run is in progress) — see Phase 3c for why this replaced WebSocket |
| Deployment | Vercel (frontend) + Render (backend + Postgres), both free tier |

## Phase roadmap

- **Phase 1 (done):** Standalone Next.js frontend at `apps/web`, initially
  driven by a client-side simulation engine standing in for real agents. Built
  with a deliberate seam (`lib/api/researchClient.ts`) so the simulation could
  be swapped for a real backend without touching UI components.
- **Phase 2 (done):** Real backend at `apps/api` — FastAPI + MySQL + a real
  LangGraph agent graph calling OpenRouter + real DuckDuckGo web search,
  streamed to the frontend over WebSocket. The Phase 1 simulation
  (`lib/simulation/engine.ts`, `lib/mock/seedRuns.ts`,
  `lib/mock/contentGenerator.ts`) has been deleted — `researchClient.ts` now
  makes real HTTP/WS calls. Verified end-to-end through the actual browser UI:
  starting a run, both human-in-the-loop checkpoints, a real revision loop,
  and a genuinely LLM-generated final report with real web search evidence.
- **Phase 2.5 (done):** Knowledge Base and Data Sources pages wired to real
  backend data — `GET /api/knowledge-base` returns real evidence collected
  by the Researcher agent across all runs; `GET /api/data-sources` reports a
  real usage count for web search and honestly shows the not-yet-built
  integrations (internal wiki, PDF uploads, analytics) as "Not Connected"
  rather than faking numbers for them.
- **Phase 3a (done):** Multi-user authentication. `User` model + JWT
  (`PyJWT`, HS256) issued on register/login, sent as `Authorization: Bearer`.
  Passwords hashed with stdlib `hashlib.pbkdf2_hmac` (210k iterations) rather
  than bcrypt/argon2 — deliberately avoids native C-extension dependencies on
  Python 3.14, the same reasoning that led to `aiomysql` over `asyncmy` in
  Phase 2. Every `/api/research*` and `/api/knowledge-base`,
  `/api/data-sources` route requires a valid token and is scoped to
  `current_user.id`; the WebSocket takes the token as `?token=` (browsers
  can't set custom headers on it) and additionally checks the run belongs to
  that user before accepting the connection. `research_runs.user_id` is
  nullable — added via one manual `ALTER TABLE` since `create_all()` doesn't
  alter existing tables — so all pre-auth demo/test runs are now orphaned
  and invisible to every account, which was the intentional "fresh start"
  behavior requested. Frontend: `/login` and `/register` pages, a
  `useAuthStore` (same persist/`skipHydration` pattern as
  `useResearchStore`), and `components/AppShell.tsx` which redirects
  unauthenticated visitors and only renders the `Sidebar` on authenticated
  routes. Verified end-to-end: register → empty dashboard → full real
  research run tied to that account → sign out → sign back in → run still
  there → a second account cannot see the first account's data.
- **Phase 3b (done):** Real-time updates via WebSocket, then two more
  usability fixes verified end-to-end: checkpoint dialogs now show and let
  you **edit** the actual plan/comparison content before approving (the
  edit really does change what the Researcher/Report Writer do next — it
  feeds back into the paused LangGraph state via `Command(resume=...)`, not
  just a display value); and the final report's "Evidence References"
  section is now built deterministically from the Researcher's real URLs
  rather than left to the LLM, which had been hallucinating a
  plausible-sounding list. Export/PDF buttons work: Export downloads the full report as real
  Markdown, PDF opens a dedicated print view (browser "Save as PDF") with
  the app chrome hidden.
- **Phase 3c (done):** Deployment prep. Two of the platforms evaluated for
  hosting the backend (Railway, Fly.io) no longer have a real free tier in
  2026; Render does, but only on paid plans for WebSocket and only with
  managed Postgres (not MySQL). Chose that path anyway to stay free:
  - **WebSocket → polling.** Deleted `app/routes/ws.py`,
    `app/ws_manager.py`, and every `ws_manager.broadcast(...)` call in
    `db_ops.py` (the DB writes stayed, only the broadcast half was
    removed). Frontend: deleted `lib/api/wsClient.ts`; a `setInterval` in
    `ResearchRunView.tsx` now calls the existing `researchClient.fetchRun`
    every 2s while a run is `in-progress`. No new state shape needed — this
    is the same `hydrateRun(run)` full-snapshot replace the WS handler used
    to feed live. `approveCheckpoint` went back to hydrating from its own
    response (the "don't hydrate, WS might have newer state" race noted in
    the code no longer applies with no WS to race against).
  - **MySQL → Postgres, without touching local dev.** Every model already
    used portable SQLAlchemy types; the only MySQL-specific line in the
    backend was `connect_args={"charset": "utf8mb4"}` in `app/core/db.py`
    (added earlier to fix real mojibake). Made it conditional on the
    `DATABASE_URL` scheme, added `asyncpg` alongside the existing
    `aiomysql`, and added `Settings.normalized_database_url` in
    `app/core/config.py` to rewrite the plain `postgres://`/`postgresql://`
    connection string Render hands out into the `postgresql+asyncpg://`
    form SQLAlchemy's async engine needs. Local `apps/api/.env` is
    untouched — dev still runs on the same local MySQL as before.
  - `render.yaml` at the repo root — a Render "Blueprint" defining the web
    service (root `apps/api`) and a Postgres database together, so standing
    up the backend is "point Render at the repo" rather than manual form
    fields. Secrets (`OPENROUTER_API_KEY`, `TAVILY_API_KEY`, `SECRET_KEY`)
    are marked `sync: false` — Render prompts for them at deploy time,
    never committed.
  - Git repo initialized at the project root (there wasn't one before);
    root `.gitignore` excludes both `.env` files, `.venv/`, `node_modules/`,
    `.next/` — only the safe `.env.example` templates are committed.
- **Phase 4 (not started):** Production hardening — rate limiting,
  observability (structured logs, tracing), real per-model cost tracking,
  a persistent LangGraph checkpointer (currently `MemorySaver`, so an
  in-flight run is lost if the API process restarts), queueing for
  concurrent/long-running runs.

## Backend architecture (`apps/api`)

```
apps/api/
  app/
    main.py                FastAPI app: CORS, router mounting, startup create_all()
    core/
      config.py             pydantic-settings: DATABASE_URL, OPENROUTER_API_KEY, TAVILY_API_KEY, OPENROUTER_MODEL, CORS_ORIGINS, SECRET_KEY; normalized_database_url rewrites Render's postgres:// into postgresql+asyncpg://
      db.py                 async engine/session factory, Base — MySQL utf8mb4 connect_arg only applied when the URL scheme is mysql
      security.py            password hashing (stdlib PBKDF2) + JWT create/decode (PyJWT, HS256)
    deps.py                   get_current_user FastAPI dependency
    models.py                SQLAlchemy models: User, ResearchRun (with user_id), AgentState, LogEntry, Checkpoint (with payload for editable review content), EvidenceItem
    schemas.py                Request schemas + serialize_run() — hand-serializes to the exact camelCase shape lib/types.ts expects
    routes/
      auth.py                  POST /api/auth/register, POST /api/auth/login, GET /api/auth/me
      research.py             POST/GET /api/research, GET /api/research/{id}, POST .../checkpoints/{id}/approve (accepts an edited payload) — all require auth, scoped to current_user
    agents/
      state.py                 LangGraph state TypedDict
      prompts.py                system prompts per agent role (JSON-only responses)
      llm.py                    AsyncOpenAI client pointed at OpenRouter + JSON-safe completion helper
      tools.py                   Tavily web search wrapper (asyncio.to_thread)
      graph.py                   StateGraph: supervisor -> checkpoint_1 -> researcher -> analyst -> critic (in-node revision loop) -> checkpoint_2 -> report_writer; checkpoint nodes read an edited payload back out of Command(resume=...) and fold it into state
      db_ops.py                  every DB write for a run; polled by the frontend rather than broadcast
      runner.py                  start_run() / resume_run(), wraps ainvoke with error handling that always marks the run "error" on failure
  seed.py                       inserts demo completed runs (same 4 examples the Phase 1 frontend used to seed locally)
  requirements.txt, .env (gitignored, holds the real secrets), .env.example
render.yaml                     Render Blueprint (repo root) — web service + Postgres DB together
```

Human-in-the-loop uses LangGraph's native `interrupt()` inside two dedicated
checkpoint nodes, with a `MemorySaver` checkpointer keyed by `run_id` as
`thread_id`. Approving a checkpoint calls
`graph.ainvoke(Command(resume=...), config={"configurable": {"thread_id": run_id}})`
to resume exactly where it paused.

### API surface

- `POST /api/research {query}` → creates the run, kicks off the graph as a
  background `asyncio` task, returns the initial snapshot.
- `GET /api/research` / `GET /api/research/{id}` → list / full detail —
  `GET /api/research/{id}` is also what the frontend polls every 2s while a
  run is in progress.
- `POST /api/research/{id}/checkpoints/{checkpoint_id}/approve {payload?}` →
  marks approved; if `payload` is present (the human edited the plan/
  comparison in the review dialog) it's persisted and fed back into the
  resumed graph via `Command(resume={"payload": ...})`.

## Frontend integration (`apps/web`)

- `lib/store/useAuthStore.ts` holds `{ token, user, hydrated }`, persisted to
  `localStorage`. `lib/api/authClient.ts` wraps register/login/logout.
  `lib/api/http.ts`'s `apiFetch()` is the single place every backend call
  attaches the `Authorization` header and handles a `401` (clears the
  session, redirects to `/login`) — `researchClient.ts` and the
  knowledge-base/data-sources fetches all go through it.
- `components/AppShell.tsx` renders `/login` and `/register` with no
  `Sidebar`; everywhere else it waits for the auth store to hydrate, then
  redirects to `/login` if there's no user.
- `lib/api/researchClient.ts` is the only place that talks to the research/
  knowledge-base/data-sources backend. `startRun`/`fetchRun`/
  `approveCheckpoint` all hydrate the Zustand store (`hydrateRun`) straight
  from each response.
- `components/pages/ResearchRunView.tsx` polls `researchClient.fetchRun`
  every 2s (via `setInterval` in a `useEffect`) while `run.status ===
  "in-progress"`, stopping once the run completes or errors — this is what
  replaced the WebSocket (see Phase 3c).
- `components/StoreHydration.tsx` fetches `GET /api/research` on mount to
  populate the dashboard/projects list from the real backend instead of the
  old local seed data.
- `NEXT_PUBLIC_API_URL` in `.env.local` — `http://localhost:8000` for local
  dev, the Render URL in production (set as a Vercel env var, not committed).

## Running it locally

Backend:
```
cd apps/api
.venv/Scripts/python -m pip install -r requirements.txt   # first time
.venv/Scripts/python seed.py                                # optional demo data
.venv/Scripts/python -m uvicorn app.main:app --reload --port 8000
```

Frontend:
```
cd apps/web
npm run dev
```

MySQL must be running locally on port 3307 with a database named
`ai_research_os` (created once via `CREATE DATABASE ai_research_os`).
`DATABASE_URL` in `apps/api/.env` stays a `mysql+aiomysql://...` URL for
local dev — production uses Postgres instead (see Deployment below), and
`app/core/db.py`/`config.py` handle both without any code changes needed
between them.

## Deployment

Frontend on **Vercel** (root directory `apps/web`, free), backend + database
on **Render** via the `render.yaml` Blueprint at the repo root (root
directory `apps/api`, free — the plan that led to WebSocket → polling and
MySQL → Postgres in Phase 3c).

Setup (one-time, done from each platform's dashboard — not scriptable from
here since both require the user's own account):

1. Push this repo to GitHub.
2. **Render** → New → Blueprint → point at the repo. It reads `render.yaml`
   and creates the web service + Postgres DB together. Fill in the three
   `sync: false` secrets when prompted: `OPENROUTER_API_KEY`,
   `TAVILY_API_KEY`, `SECRET_KEY` (any random string — generate one with
   `python -c "import secrets; print(secrets.token_hex(32))"`, same as the
   local one). `DATABASE_URL` is wired automatically from the Blueprint's
   Postgres database.
3. **Vercel** → New Project → import the same repo → set root directory to
   `apps/web` → add env var `NEXT_PUBLIC_API_URL` = the Render service URL
   from step 2.
4. Back on Render, update the `CORS_ORIGINS` env var from the `render.yaml`
   default (`http://localhost:3000`) to the real Vercel URL from step 3, and
   redeploy.

## Known limitations (intentional, for a free-tier deploy)

- Single free-tier Render web service spins down after ~15 minutes idle and
  cold-starts (30–60s) on the next request — same category of limitation as
  the `MemorySaver` checkpointer below, unlikely to bite at this app's scale
  (runs finish in 1–3 minutes) but real.
- `MemorySaver` checkpointer — in-flight runs don't survive an API restart
  (a Render cold-start counts as a restart).
- `OPENROUTER_MODEL` defaults to a free-tier model (rate-limited — as low
  as 50 requests/day without any credits on the account) rather than a paid
  model — swap in `.env`/Render's dashboard once the account has credits.
- No Alembic migrations. `create_all()` only creates *missing* tables, so
  the fresh Render Postgres gets the full current schema on first boot for
  free — but any *future* model change will need the same kind of manual
  `ALTER TABLE` this project has already needed twice locally (`user_id` on
  `research_runs`, `payload` on `checkpoints`).
- No password reset / email verification yet.
