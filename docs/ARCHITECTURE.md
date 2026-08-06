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
| Database | MySQL/MariaDB, local dev on port **3307**, `aiomysql` driver |
| Real-time | WebSocket per run (`/ws/research/{id}`), FastAPI |
| Deployment | Local dev only so far — no Docker/CI yet |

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
- **Phase 3b (not started):** Alembic migrations (currently
  `Base.metadata.create_all()` on startup — fine for a single-dev local DB,
  not for production, and already required one manual `ALTER TABLE` for the
  Phase 3a `user_id` column), Docker/deployment, password reset / email
  verification.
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
      config.py             pydantic-settings: DATABASE_URL, OPENROUTER_API_KEY, OPENROUTER_MODEL, CORS_ORIGINS, SECRET_KEY
      db.py                 async engine/session factory, Base
      security.py            password hashing (stdlib PBKDF2) + JWT create/decode (PyJWT, HS256)
    deps.py                   get_current_user FastAPI dependency; get_user_from_token() reused by the WS route
    models.py                SQLAlchemy models: User, ResearchRun (now with user_id), AgentState, LogEntry, Checkpoint, EvidenceItem
    schemas.py                Request schemas + serialize_run() — hand-serializes to the exact camelCase shape lib/types.ts expects
    ws_manager.py             per-run_id WebSocket connections + broadcast(run_id, event)
    routes/
      auth.py                  POST /api/auth/register, POST /api/auth/login, GET /api/auth/me
      research.py             POST/GET /api/research, GET /api/research/{id}, POST .../checkpoints/{id}/approve — all require auth, scoped to current_user
      ws.py                    WS /ws/research/{id} — auth via ?token=, verifies the run belongs to that user
    agents/
      state.py                 LangGraph state TypedDict
      prompts.py                system prompts per agent role (JSON-only responses)
      llm.py                    AsyncOpenAI client pointed at OpenRouter + JSON-safe completion helper
      tools.py                   ddgs web search wrapper (asyncio.to_thread)
      graph.py                   StateGraph: supervisor -> checkpoint_1 -> researcher -> analyst -> critic (in-node revision loop) -> checkpoint_2 -> report_writer
      db_ops.py                  every DB write pairs with a ws_manager.broadcast — REST GET and the live socket never disagree
      runner.py                  start_run() / resume_run(), wraps ainvoke with error handling that always marks the run "error" on failure
  seed.py                       inserts demo completed runs (same 4 examples the Phase 1 frontend used to seed locally)
  requirements.txt, .env (gitignored, holds OPENROUTER_API_KEY), .env.example
```

Human-in-the-loop uses LangGraph's native `interrupt()` inside two dedicated
checkpoint nodes, with a `MemorySaver` checkpointer keyed by `run_id` as
`thread_id`. Approving a checkpoint calls
`graph.ainvoke(Command(resume=...), config={"configurable": {"thread_id": run_id}})`
to resume exactly where it paused.

### API surface

- `POST /api/research {query}` → creates the run, kicks off the graph as a
  background `asyncio` task, returns the initial snapshot.
- `GET /api/research` / `GET /api/research/{id}` → list / full detail.
- `POST /api/research/{id}/checkpoints/{checkpoint_id}/approve` → marks
  approved, resumes the graph.
- `WS /ws/research/{id}` → streams `{type, payload}` events: `log`,
  `agent_status`, `metrics`, `checkpoint`, `report`, `run_status`.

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
  knowledge-base/data-sources backend.
  `startRun` does `POST` then hydrates the store and opens the WebSocket.
  `approveCheckpoint` does an **optimistic local store update** and fires the
  `POST`, deliberately *not* hydrating from that response — the resume runs
  as a background task and streams its own events over the socket, so
  hydrating from the (possibly stale-by-then) HTTP response risked
  overwriting newer WS-delivered state with an older snapshot. This was a
  real race condition hit and fixed during Phase 2 verification.
- `lib/api/wsClient.ts` dispatches incoming WS events to the existing
  Zustand store actions (`appendLog`, `updateAgentStatus`, `updateMetrics`,
  etc.) — no new state shape was needed.
- `components/StoreHydration.tsx` fetches `GET /api/research` on mount to
  populate the dashboard/projects list from the real backend instead of the
  old local seed data.
- `NEXT_PUBLIC_API_URL` in `.env.local` (defaults to `http://localhost:8000`).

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

## Known limitations (intentional, for a local dev build)

- Single implicit user, no auth.
- `MemorySaver` checkpointer — in-flight runs don't survive an API restart.
- `OPENROUTER_MODEL` defaults to a free-tier model (rate-limited, ~20
  req/min) rather than a paid model — swap in `.env` once the account has
  credits.
- No Alembic migrations; schema changes require dropping/recreating tables
  in dev.
