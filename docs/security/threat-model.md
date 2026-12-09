# Threat model and data inventory

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

## Assets and trust boundaries
Browser → Next.js server/BFF → Go API → PostgreSQL, private object storage and NATS JetStream → orchestrator → isolated C++ PDF/image and Python OCR/AI services → canonical results → reconciliation/review/export. Separate control-plane identity, runtime worker, migration, operator and external integration identities. Treat uploaded documents, extracted text, ERP imports, model outputs and future webhook destinations as untrusted. No external AI transfer by default until provider and contract approved.

| Asset / entry point | Risk | Mitigation / evidence |
|---|---|---|
| Session/API keys | theft, replay, privilege escalation | SEC-02–04; auth negative tests |
| IDs, SQL, artifacts, queues | cross-tenant access | SEC-05; tenant A/B tests, worker identity |
| PDF/images/CSV/XLSX | malicious parsers, decompression, formula injection, exhaustion | SEC-06–08; bounded workers and adversarial fixtures |
| OCR text/AI | injection, disclosure, fabricated evidence | SEC-09; malicious instructions corpus |
| Financial decisions/exports | tampering, duplicate approval, wrong amounts | deterministic decimal rules, idempotency, review/approval separation, audit |
| Logs/backups/analytics | disclosure and excessive retention | SEC-12–15; restore and deletion evidence |
| Future webhooks/import URLs | SSRF, redirects, private-network access | allowlist/safe DNS and egress, signed events, size/time caps before activation |

Inventory to complete: account/contact, original documents, page images, OCR/table/layout JSON, canonical fields, ERP datasets, reviews, exports, logs, audit, usage and backups. For each record source, owner, purpose, legal basis, sensitivity, tenancy, storage region, access, recipients, retention, deletion path. Distinguish verified flows from proposed features. Review abuse cases and risks after every new integration.

## 2026-12-06 continuation
See [source-grounded inventory and risk register](data-inventory.md) for the inspected runtime boundaries, asset classes, proposed owners and outstanding approvals. SEC-01 remains open; actual deployment and permitted data scope are not verified.
