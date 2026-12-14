# SEC-01 — Source-grounded data inventory and risk register

Date: 2026-12-06. Inspected baseline: 01cbde93. Engineering draft; not a legal determination, production approval, comprehensive code audit or actual deployment inventory.

## Flow and boundaries

1. Public Next.js frontend and development-only workspace/admin/account previews use synthetic content. No live browser session, contact submission, payments or identity integration is verified.
2. Go API exposes the registered routes in apps/api/internal/httpapi/server.go. API key middleware validates HMAC and role permissions; disabled auth is restricted by the new startup guard to explicit development/test and local listener/Compose conditions. Upload handler bounds request body to 50 MiB and derives tenant from the request principal or local fallback. Existing application filters are not proof of cross-tenant isolation.
3. API stores original documents and ERP imports via storage.Manager (local filesystem plus optional S3 archive), metadata and canonical records in PostgreSQL, and publishes tenant/document/job/run references to NATS via outbox. Workers process artifacts and persist results; queues are not independently tenant-authorized yet.
4. Python FastAPI endpoints accept OCR/table/layout paths and extracted blocks, and can invoke configured optional agent/model review. File path inputs and internal engine trust boundary require further SEC-06/09 containment. Compose mounts storage read-only for the AI engine; this is not a tenant sandbox.
5. Reconciliation, review, artifacts and exports are served via tenant-scoped APIs. S3 presigning and filesystem reads exist; object-level authorization, URL expiry and leakage tests remain open.

## Inventory

Sensitivity: R = restricted, C = confidential, I = internal. Owners are proposed roles only; no named person has accepted accountability. Retention and legal basis are proposals/TBD, not approved policy. Storage region/provider is not verified for any deployment.

| Asset / source | Purpose | Class | Storage / recipients | Proposed accountable role | Retention / deletion gap |
|---|---|---|---|---|---|
| Tenant/account/role/API-key metadata; admin or keyctl | Identity and access | R | PostgreSQL, API/admin; HMAC hash, not plaintext key storage | Identity engineering | Revocation, audit and deletion policy TBD |
| Uploaded PDFs/images; filename/hash | Extraction, evidence | R | Local tenant storage, optional S3 archive; API/workers/authorized reviewer | Document engineering | Original immutable during approved retention; deletion/hold TBD |
| ERP CSV/XLSX imports and normalized records | Reconciliation | R | Local/S3 import artifacts, PostgreSQL; finance users/workers | Finance data owner | Dataset version/deletion/backup policy TBD |
| Page images, OCR blocks, table/layout artifacts, model outputs | Extraction and evidence | R | Shared storage, Python/Go; optional model provider only if approved | AI engineering | Derived artifacts/crops/model transfer retention TBD |
| Canonical fields/line items, layout profiles and validation | Search, data quality | R | PostgreSQL and artifacts; API/workers/reviewers | Document engineering | Versioned data, correction/deletion propagation TBD |
| Job/run/event/outbox and queue references | Durable processing | C | PostgreSQL, NATS; API/workers | Infrastructure | Queue TTL/replay, tenant scope and deletion TBD |
| Reconciliation matches/exceptions/reviews/exports | Financial decisions and reporting | R | PostgreSQL/local/S3; finance reviewers and authorized clients | Finance data owner | Export lifetime, approval/audit retention TBD |
| Request logs and security/audit metadata | Operational evidence | C | Service stdout and audit tables; restricted operators | Security operations | Redaction, access, retention and monitoring TBD |
| Secrets (DB, pepper, S3, optional model credentials) | Service access | R | Runtime environment; secret manager proposed | Infrastructure/security | Rotation, least privilege, revocation drills TBD |
| Backups/restore snapshots | Disaster recovery | R | Target and region not verified | Infrastructure | Encryption, expiry, restore and deletion suppression TBD |
| Browser contact/signup/billing/admin preview | Demonstration only | I | Synthetic browser data; no live submission approved | Product/privacy | Future processing inventory and legal review required |

## Risk register

| Risk | Priority | Existing boundary | Remaining gate |
|---|---|---|---|
| Unauthenticated service exposure | P0 | API startup validation; local Compose loopback | SEC-02 deployment transport, private service identity and topology |
| Permission bypass via future routes or method mismatch | P0 | Existing prefix-based role checks | SEC-04 exact route/method policy and negative tests |
| Cross-tenant access via IDs, pool, queue, artifacts or exports | P0 | Selected application filters, tenant paths | SEC-05 RLS/non-bypass roles, worker and object tests |
| Sensitive paths or malicious file input in internal AI/native engine | P0 | Internal dev network, read-only AI storage, upload size bound | SEC-06 allowed paths, sandbox, file and resource limits |
| Secret leak from repo/history/build/logs | P0 | Hashed API keys, initial ignore policy | SEC-03 full scans and rotation |
| Untrusted OCR/agent output, incorrect financial decisions | P0 | Existing deterministic checks and evidence | SEC-09/M0 malicious fixtures, strict proposal validation |
| Excessive processing cost or availability loss | P0 | Per-key process limiter | SEC-07/08 distributed limits and atomic budgets |
| Unknown legal basis, provider transfers or retention | P0 | Preview only; agents disabled by default in local Compose | SEC-10–12/18 owner and counsel approval |

## Required review

Owner to name accountable engineering, infrastructure, finance and privacy/security leads; approve permitted document types, data categories, jurisdictions, storage region, recipients/subprocessors and retention/deletion schedule. Until approved, use synthetic or explicitly authorized non-customer test fixtures only. No real customer or regulated data processing authorized. Reassess with each new live feature. SEC-01 remains open pending named owners, actual environment inventory, risk review and permitted-input approval.
