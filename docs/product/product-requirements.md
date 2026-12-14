# RPD-Docs product requirements (PRD)

Date: 2026-12-03 | Proposed | No frontend implemented at inspected baseline 964b33d. Product working name RPD-Docs; branding and pricing pending owner approval; React selected. This is our independent PRD, not DocuPipe's private PRD.

## Product vision
Convert diverse supported business documents into verified, schema-defined data, with evidence, human review, configurable automation and ERP reconciliation. Prioritize speed, reliability, privacy and usability over an unsupported claim of universal accuracy. Audience: operations/AP teams, reviewers, developers, schema/workflow admins, tenant administrators. Jobs: upload a batch, recognize document types, define fields without code, extract/review/export, reconcile to ERP, integrate by API.

## Public reference and gap analysis
Reviewed https://www.docupipe.ai/, https://www.docupipe.ai/pricing, https://docs.docupipe.ai/llms.txt, https://docs.docupipe.ai/docs/quick-start, https://docs.docupipe.ai/docs/workflows-dashboard, https://docs.docupipe.ai/docs/workflow-split-classify-extract, https://docs.docupipe.ai/docs/generating-a-visual-review, https://docs.docupipe.ai/docs/supported-file-types, https://docs.docupipe.ai/docs/using-workspaces-to-separate-enviornments, https://docs.docupipe.ai/docs/v3-extraction-engine. Public documentation supports schema creation from examples, upload/parse/extract, class-to-schema routing, split/merge, extraction evidence review, isolated workspaces, credits and downloads. Authenticated dashboard and private PRD not inspected. V3 needs a schema, adapts per page; schema-less extraction is documented on V2. Do not infer arbitrary extraction guarantees. Public homepage has industry/use-case navigation, developer resources, benchmark, trust/contact/partner/careers, pricing and demo. Use original brand, visuals and copy.

## Scope and functional requirements
| ID | Module | Requirements and acceptance | Dependency |
|---|---|---|---|
| P01 | Onboarding/auth | Sign in, invite, workspace selection, sample sandbox; server-authorized tenant access; no browser API keys | OIDC/session API |
| P02 | Dashboard | Real volume/status, review backlog, usage, latency, recent jobs, quick upload; truthful empty states and denominators | stats API |
| P03 | Documents | Drag/drop multi-file upload, MIME/size checks, paginated list/search/filter, progress, reprocess/cancel, provenance, download/delete policy; errors and duplicate notice | existing intake, safe artifact APIs |
| P04 | Document Studio | PDF/image viewer, page navigator, zoom/rotate, Fields/Tables/JSON/Parsed text/OCR/Validation/Trace tabs; click field/cell highlights exact source; editable review with version conflict handling | UDR, evidence, review |
| P05 | Schema Studio | Create from template, samples, manual or optional AI draft; nested types/arrays, descriptions, guidelines, preview/diff, schema versions and activation; no cross-tenant learning | M2/M5 |
| P06 | Classification | Custom classes and descriptions, test examples, confidence and unknown route; manual correction audited | M1/M2 |
| P07 | Extraction runs | Pick schema/effort auto/fast/standard/high; compare versions, batch results and failure reasons; no raw model reasoning exposed | M3 |
| P08 | Split/merge | Suggest ranges and type, preview page boundaries, preserve lineage, allow edits and deterministic merge | M5 |
| P09 | Workflows | Configure validated step graph: upload/split/classify/route/extract/validate/review/export/reconcile; version/publish/dry run, retries, unknown branch | M5 |
| P10 | Review inbox | Assigned/priority queues, evidence, accept/reject/edit, reason/audit, optimistic locking; never autoapprove uncertain money | M0/M4/M5 |
| P11 | ERP datasets | CSV/XLSX import preview, header mapping, decimal/date normalization, import errors/version | existing ERP API |
| P12 | Reconciliation | Rule selection, matches/unmatched/conflicts, evidence, approve/reject, export; financial permission separate from extraction reviewer | existing Go recon |
| P13 | Exports | JSON/CSV/XLSX; flatten policy/array worksheets, approved version only for financial handoff, retention | existing exports |
| P14 | Integrations | API keys scoped/hashed, display once, revoke/rotate, webhook signature/test/delivery logs, later email/cloud adapters | M5 |
| P15 | Usage/billing | Actual processed page and operation ledger, quota, cost preview, usage breakdown, invoices and entitlements; no duplicate billing on retry | metering and payment provider |
| P16 | Workspace settings | membership, roles, workspace-scoped data, retention/delete, audit, separate dev/prod, model configs for authorized self-host admin | auth and isolation |
| P17 | Developer docs/health | OpenAPI, quickstart, SDK examples, API status from actual health, changelog | docs and observability |
| P18 | Benchmark/quality | real held-out results by route/type/language, quality and review rates; explicitly label synthetic/demo data | M0/M6 |

## Document coverage
Current README establishes PDF/image extraction for invoice, supplier_statement, bank_statement; ERP CSV/XLSX import is separate. Unsupported classes go to review. Do not imply all formats or all schemas supported. Competitor documents PDF/DOC/DOCX, XLS/XLSX/CSV, PNG/JPEG/WebP/TIFF, TXT/HTML/XML/JSON and EML; our proposed adapter roadmap:
- First: verify existing PDF/PNG/JPEG behavior, scanned/searchable/mixed PDFs, supported financial types.
- Next: native text/structured CSV/XLSX/TXT/JSON, DOCX layout via sandbox conversion; receipts, purchase orders, contracts, leases, delivery notes, forms using dynamic schemas.
- Later: DOC/XLS legacy, WebP/TIFF, safe HTML/XML, EML and attachments, multilingual/RTL/CJK, handwriting, checkboxes/signatures presence, complex tables, mixed document bundles. No assertion of signature authenticity. Healthcare/insurance only after domain, privacy and legal review.
Separate MIME/format recognition, semantic classification and field extraction success. For unseen document: parse supported format, classify known/custom/unknown, offer schema-less discovery as a draft only, generate schema from examples and require validation/approval, then extract; unknown/unsupported/encrypted/corrupt route safely to explicit error/review. Validate accuracy per supported type/language/format; don't claim detect any document until evidence. Native parse before OCR; reject decompression bombs, XXE, unsafe HTML, external resources and untrusted macros; sandbox conversion. No arbitrary instruction execution.

## UX and quality gates
See [UI design](ui-ux-design-spec.md) and [frontend architecture](../architecture/frontend-architecture.md). Accessibility WCAG 2.2 AA target, keyboard paths, non-color statuses, responsive public site, desktop-first workspace with accessible stacked mobile review, localization/timezone/decimal formats, loading/empty/error/permission/offline/retry states. P95 UI and API targets defined after baseline; monitor real metrics and no fake accuracy/latency/clients/security certifications. No financial approval without deterministic evidence/roles. User acceptance: upload to review to approved export with trace; unrecognized doc remains explicit unknown; cross-tenant requests fail; schema changes create new version; duplicate jobs do not double-charge; keyboard document review works. See M0–M6 for quality gates. UI-first implementation follows [U0–U6](../ui/implementation-plan.md). Complete UI preview before live functionality; then integrate in vertical slices, do not wait for all formats before financial MVP.
