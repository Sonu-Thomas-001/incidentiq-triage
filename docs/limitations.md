# Limitations

- **Data:** about 39 native labelled tickets; 300 of the 339 indexed tickets are template-generated (synthetic). Real-world performance is unknown.
- **Evaluation:** leave-one-out on tiny native samples; the Gemini row uses a 40-ticket sample per origin; 3 Gemini calls fell back to the neighbour vote. No confidence intervals, calibration study or ablation.
- **Confidence:** retrieval agreement is a heuristic, not a calibrated probability. The 0.90 routing thresholds are placeholders and are not validated, so routing is disabled by default.
- **External dependency:** recommendations need Vertex AI (embeddings and Gemini). It adds cost, latency and nondeterminism, and ticket text (redacted) leaves the local environment.
- **Priority:** a fixed impact x urgency table; the (impact 1, urgency 3) combination is undefined and returns unavailable.
- **ServiceNow:** the adapter was exercised against a developer instance, not a production one. Write-back needs `SERVICENOW_MODE=live`, a preview and explicit approval; the autopilot never writes to ServiceNow.
- **Autopilot:** off by default; polling is in-process, so it stops with the server and is not multi-instance safe.
- **Security:** no refresh tokens, password change, or login rate limiting. Seed users are for local demos only.
- **Not done:** the official IITG report template and video guide have not been applied; Docker files are untested; the `v1.0.0` tag awaits approval.
