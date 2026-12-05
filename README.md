# IncidentIQ-Triage

![backend-ci](https://github.com/Sonu-Thomas-001/incidentiq-triage/actions/workflows/backend-ci.yml/badge.svg)

AI + RAG incident triage for ServiceNow (IIT Guwahati, DA377). A new ticket is embedded with Gemini, similar
already-assigned tickets are retrieved from a local Chroma index, and Gemini picks the category and team from
those neighbours. A human approves; every step is audited. There is no trained ML model.

## How it works

```
ServiceNow incidents ──► redact ──► Gemini embeddings ──► Chroma (backend/data/chroma, local)
new ticket ──► embed ──► top-7 similar assigned tickets ──► Gemini chooses category + team
          └─► confidence = share of similar tickets (similarity-weighted) that agree  ("retrieval agreement")
priority = fixed impact x urgency policy ──► routing policy ──► NEEDS_REVIEW or proposal ──► analyst approves
```

- Retrieval agreement is **not** a calibrated probability. The LLM never reports its own confidence.
- If the index is too small, no ticket is similar enough, or Gemini is unavailable, triage returns `NOT_READY`
  (or falls back to a neighbour vote). Nothing is invented.
- Routing is off by default. The optional **autopilot** polls ServiceNow for new unassigned tickets and, only when
  explicitly enabled, assigns **locally** above the threshold. It never writes to ServiceNow.
- ServiceNow writes (PATCH `assignment_group`) need `SERVICENOW_MODE=live`, a preview and explicit approval.
- Data comes only from your ServiceNow instance. Tickets created by `app.scripts.servicenow_seed` are template
  generated (**synthetic**) and are reported separately from native tickets.

## Layout

```
backend/   FastAPI app (app/{api,db,models,schemas,services,workflow,integrations,scripts,core}), alembic/, tests/
frontend/  React 19 + TypeScript + Vite + Tailwind UI
docs/      architecture, dataset card, methodology, demo guide, limitations, viva Q&A, report, presentation
scripts/   setup and dev helpers
```

## Setup

Requires Python 3.11+ and Node 20+.

### Windows PowerShell

```powershell
.\scripts\setup.ps1            # venv, deps, backend\.env, migrations, seed users/teams, npm ci
# edit backend\.env (see Configuration), then:
.\scripts\dev.ps1              # backend http://localhost:8000/docs, frontend http://localhost:5173
```

### macOS / Linux

```bash
./scripts/setup.sh
./scripts/dev.sh
```

Manual backend start: `cd backend; python -m alembic upgrade head; python -m app.db.seed; python -m uvicorn app.main:app --reload`.
`python -m app.db.seed` prints a generated demo password once (or uses `DEMO_PASSWORD`).

### Configuration (`backend/.env`, git-ignored; template in `.env.example`)

| Variable | Purpose |
| --- | --- |
| `SECRET_KEY` | JWT signing key (required unless `APP_ENV=development`) |
| `DATABASE_URL`, `CORS_ORIGINS`, `DEMO_PASSWORD` | database, allowed origins, seed password |
| `GEMINI_ENABLED`, `GOOGLE_GENAI_USE_VERTEXAI`, `GOOGLE_CLOUD_PROJECT`, `GOOGLE_CLOUD_LOCATION`, `GEMINI_MODEL` | Gemini (Vertex AI with Application Default Credentials, or `GOOGLE_API_KEY`) |
| `EMBEDDING_MODEL`, `EMBEDDING_LOCATION`, `RAG_TOP_K`, `RAG_MIN_SIMILARITY`, `RAG_MIN_INDEX_SIZE` | retrieval |
| `ROUTING_ENABLED`, `ROUTING_THRESHOLD_CATEGORY`, `ROUTING_THRESHOLD_TEAM` | routing policy (default off, 0.90) |
| `AUTOPILOT_ENABLED`, `AUTOPILOT_AUTO_ASSIGN`, `AUTOPILOT_INTERVAL_SECONDS`, `AUTOPILOT_MAX_PER_CYCLE` | autopilot (default off) |
| `SERVICENOW_ENABLED`, `SERVICENOW_MODE`, `SERVICENOW_INSTANCE_URL`, `SERVICENOW_USERNAME`, `SERVICENOW_PASSWORD` | ServiceNow (read-only by default) |

Secrets stay server-side; nothing sensitive is ever in browser code.

### First run

1. Sign in as `admin@synthetic.example` (password from the seed step).
2. **ServiceNow** page: *Create teams from groups*, then *Rebuild index from ServiceNow* (read-only GETs; sends redacted text to Google for embeddings).
3. Create or import an incident, open it, run triage, approve or override. Check the audit timeline.

Demo accounts (synthetic): `reporter@`, `analyst@`, `engineer.network@`, `engineer.apps@`, `admin@synthetic.example`.

## Scripts (run from `backend/`)

```powershell
python -m app.scripts.servicenow_seed                                  # dry run: synthetic tickets into YOUR instance
python -m app.scripts.servicenow_seed --apply --confirm-host <instance>.service-now.com
python -m app.scripts.servicenow_seed --unseed --apply --confirm-host <instance>.service-now.com
python -m app.scripts.rag_eval --gemini-sample 40                      # measured leave-one-out evaluation -> data/evaluation/*.json
```

## Tests and quality

```bash
cd backend && python -m pytest && ruff check . && black --check . --extend-exclude alembic/versions
cd frontend && npm run typecheck && npm run lint && npm test && npm run build
cd frontend && npm run e2e            # Playwright, real backend with an isolated DB
```

Tests run fully offline: ServiceNow, Gemini and Chroma embeddings are faked.

## API

Prefix `/api/v1` (docs at `/docs`). All endpoints except `/health` and `/auth/login` need a bearer token.

| Method & path | Roles | Notes |
| --- | --- | --- |
| `POST /auth/login`, `GET /auth/me`, `GET /teams` | any | |
| `POST /incidents`, `GET /incidents`, `GET /incidents/{id}` | any (reporters: own only) | filters, pagination, immutable text |
| `POST /incidents/{id}/triage` | analyst, admin | RAG recommendation; `NOT_READY` or `MODEL`; recommendation only |
| `POST /incidents/{id}/assign`, `/override`, `/accept` | analyst, admin / engineer | lifecycle with `expected_version` (409 on stale) |
| `GET /incidents/{id}/audit`, `GET /teams/{id}/queue` | staff | append-only audit |
| `POST /workflow/incidents/{id}/run`, `/approve`; `GET .../runs`, `GET /workflow/config` | analyst, admin | LangGraph workflow |
| `GET /integrations/servicenow/health`, `/incidents`, `/assignment-groups`; `POST .../import` | analyst, admin | read-only |
| `POST .../incidents/{id}/sync/preview`, `/sync/approve` | analyst, admin | only ServiceNow write path |
| `GET /integrations/servicenow/rag`, `POST .../rag/index` | analyst / admin | index status and rebuild |
| `GET /integrations/servicenow/autopilot`, `POST .../autopilot/run` | analyst / admin | polling status and one-off run |
| `GET /analytics/overview`, `GET /models/metrics`, `GET /models/evaluations` | analyst, admin | recorded decisions and measured evaluation |

Lifecycle: `NEW -> TRIAGE_PENDING -> NEEDS_REVIEW -> ASSIGNED -> ACCEPTED` (and `REASSIGNED`), enforced server-side.
Errors: `{"error": {"code", "message", "details", "request_id"}}`.

## Measured results

Leave-one-out over the Chroma index (`rag_eval`; no training, no tuning). Full tables and caveats: [docs/ai-rag-methodology.md](docs/ai-rag-methodology.md).

| Task | Group | Majority acc | k-NN vote acc / macro-F1 | Gemini RAG acc / macro-F1 |
| --- | --- | --- | --- | --- |
| Assignment group | native (n=39, real, small) | 0.31 | 0.38 / 0.32 | 0.46 / 0.36 |
| Category | native (n=38, real, small) | 0.45 | 0.47 / 0.41 | 0.55 / 0.51 |
| Both | seeded (n=300, **synthetic**) | 0.20 | 1.00 / 1.00 | 1.00 / 1.00 (40 sampled) |

Seeded scores only show that the method recovers the generator's category-to-team mapping. Native samples are tiny.

## Docs

[system design](docs/architecture/system-design.md) · [workflow](docs/architecture/phase3-workflow.md) · [dataset card](docs/dataset-card.md) ·
[AI + RAG methodology](docs/ai-rag-methodology.md) · [ServiceNow](docs/servicenow-integration.md) · [demo guide](docs/demo-guide.md) ·
[limitations](docs/limitations.md) · [viva Q&A](docs/viva-questions.md) · [video plan](docs/presentation/video-plan.md) · [IEEE LaTeX draft](docs/report/latex/main.tex)

Optional Docker: `docker-compose.yml` (UI :8080, API :8000, SQLite volume); written but not built or run.

## Frontend

React 19, TypeScript, Vite, Tailwind, Radix primitives, Recharts, TanStack Query, React Hook Form + Zod. Light theme, all data from the real API
(`VITE_API_BASE_URL`, default `http://localhost:8000/api/v1`). Pages: overview, incident explorer, create, triage workspace (AI + RAG recommendation,
policy priority and optional Gemini summary kept visually separate), team queues, analytics, audit timeline, ServiceNow, admin. UI role gating is cosmetic;
the backend enforces authorization. Screenshots: `CAPTURE=1 npm run e2e` writes to `docs/presentation/screenshots/`.

## Limitations

Few native labelled tickets (most indexed data is synthetic); retrieval agreement is a heuristic; thresholds are unvalidated; an external LLM/embedding
service is required for recommendations; no refresh tokens or login rate limiting. See [docs/limitations.md](docs/limitations.md).
