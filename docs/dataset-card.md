# Dataset card

## Source

All operational data comes from the project's own **ServiceNow Personal Developer Instance** (`incident` and `sys_user_group` tables, read through the Table API). No public or confidential enterprise dataset is used. Raw records are not committed; the Chroma index (`backend/data/chroma`) and the database are git-ignored.

## Contents at the time of the evaluation run

| Item | Count |
| --- | --- |
| Incidents in the instance | 367 |
| With an assignment group (indexed) | 339 |
| `origin = seed_script` (synthetic, template-generated) | 300 |
| `origin = native` (existed in the instance) | about 39 labelled |

## Fields

| Field | Use | Provenance |
| --- | --- | --- |
| `short_description`, `description` | text that is embedded and shown | observed (native) or synthetic (seed) |
| `assignment_group` | team label | observed |
| `category` | category label | observed |
| `impact`, `urgency` | priority policy input | observed (seed values are generated) |
| `priority`, `state`, `opened_at`, `business_service` | display only | observed |
| `correlation_id` | marks seeded rows (`incidentiq-seed-NNNN`) | observed |

Resolution notes, close codes and reassignment history are never requested, so they cannot leak into retrieval.

## Provenance and bias

`python -m app.scripts.servicenow_seed` creates template-generated incidents in the instance (dry run by default; `--apply --confirm-host` to write; `--unseed` removes exactly the tagged rows). They have a clean category-to-team mapping, so results on them are reported separately and labelled **synthetic**. Native tickets are few and their labels may reflect the instance owner's own choices.

## Privacy

Redacted, clipped ticket text is sent to Google (Vertex AI) for embeddings and for the Gemini decision when `GEMINI_ENABLED=true`. Do not enable it for tickets that must not leave your environment. Credentials stay in `backend/.env`.
