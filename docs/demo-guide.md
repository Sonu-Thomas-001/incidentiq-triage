# Demo guide

## Start

```powershell
.\scripts\setup.ps1      # once: venv, dependencies, backend\.env, migrations, seed users/teams, npm ci
.\scripts\dev.ps1        # backend http://localhost:8000/docs, frontend http://localhost:5173
```

POSIX: `./scripts/setup.sh` then `./scripts/dev.sh`. Edit `backend/.env` first: ServiceNow URL/credentials (`SERVICENOW_ENABLED=true`, `SERVICENOW_MODE=read_only`) and Gemini (`GEMINI_ENABLED=true`, `GOOGLE_GENAI_USE_VERTEXAI=true`, `GOOGLE_CLOUD_PROJECT`; run `gcloud auth application-default login`).

## Flow (about 8 minutes)

1. Sign in as `admin@synthetic.example`. On **ServiceNow**: *Create teams from groups*, then *Rebuild index from ServiceNow* (the card shows the indexed count).
2. As `reporter@synthetic.example`, create an incident (or import one from the ServiceNow page).
3. As `analyst@synthetic.example`, open it and run triage. Point out the three separate panels: **AI + RAG recommendation** (neighbours, rationale, retrieval agreement), **policy-derived priority**, and the optional **Gemini summary**, plus the routing rationale and uncertainty warnings.
4. Approve, or override with a reason. The incident becomes `ASSIGNED`.
5. As the engineer of that team, open **Team Queues** and accept (or reassign with a reason).
6. Open the **Audit Timeline**, **Overview** and **Analytics** (measured evaluation; native and synthetic results are separate).
7. Optional autopilot: set `AUTOPILOT_ENABLED=true` (add `AUTOPILOT_AUTO_ASSIGN=true` and `ROUTING_ENABLED=true` for local auto-assignment), restart, create a ticket in ServiceNow and use *Run one cycle now* or wait for the poll. It never writes back to ServiceNow.

## Without credentials

Everything works offline except recommendations: triage returns `NOT_READY` (shown as such), which is a valid demonstration of unavailable behaviour.

## Screenshots

`cd frontend; $env:CAPTURE=1; npm run e2e` writes PNGs to `docs/presentation/screenshots/`.
