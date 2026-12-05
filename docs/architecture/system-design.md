# System design

IncidentIQ-Triage is a two-part monorepo: a FastAPI service (`backend/`) that owns all state and the RAG recommendation, and a React single-page app (`frontend/`). A LangGraph workflow orchestrates triage; ServiceNow and Gemini (Vertex AI) are external services.

```mermaid
flowchart LR
  UI[React UI] -->|JWT, /api/v1| API[FastAPI]
  API --> DB[(SQLite: incidents, assignments, predictions, audit)]
  API --> WF[LangGraph workflow]
  WF --> RAG[rag_service]
  RAG --> CH[(Chroma index, local)]
  RAG -->|embeddings + decision, redacted text| GEM[Gemini on Vertex AI]
  API --> SN[ServiceNow adapter] -->|Table API| PDI[(ServiceNow PDI)]
  AP[Autopilot poller] --> SN
  AP --> WF
```

## Triage data flow

1. Analyst calls `POST /incidents/{id}/triage` (or the workflow endpoint). Original text is immutable.
2. `rag_service.predict` embeds the redacted text, retrieves the 7 most similar assigned tickets from Chroma, and Gemini chooses category and team from the labels in the index. Confidence is retrieval agreement.
3. Priority comes from the impact x urgency policy. The routing policy then yields `NEEDS_REVIEW` or `PROPOSE_ASSIGNMENT` (routing is off by default).
4. The recommendation is stored in `triage_predictions`, separate from approved decisions in `assignments`. An analyst approves or overrides; each step writes an append-only `audit_events` row; `expected_version` rejects stale updates.
5. Optional: a previewed, explicitly approved PATCH writes `assignment_group` to ServiceNow (`SERVICENOW_MODE=live`). Ordinary inference never writes to ServiceNow.

## Components

| Area | Location |
| --- | --- |
| API routes, auth, RBAC | `backend/app/api`, `core/security.py` |
| Lifecycle, audit, routing policy | `backend/app/services` |
| RAG index and decision | `services/rag_service.py`, `rag_indexing.py` |
| LangGraph workflow | `backend/app/workflow` |
| ServiceNow client, mapping, sync | `backend/app/integrations/servicenow` |
| Autopilot | `services/autopilot.py` |
| Scripts (seed, evaluation) | `backend/app/scripts` |
| UI | `frontend/src/{pages,components,lib}` |

Roles: REPORTER, TRIAGE_ANALYST, SUPPORT_ENGINEER, ADMIN. Authorization is enforced by the backend; UI gating is cosmetic.
