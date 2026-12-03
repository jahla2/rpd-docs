# Workspace UI specification

Build after U2 public website. U3 shell/dashboard, then U4 all module UIs before new business functionality. Preview route /app uses isolated synthetic fixtures and prominent Preview / Demo label; no authentication bypass in production, no real customer data or fake successful server operations. Actual workspace requires secure session/authz at U5.

Desktop shell: collapsible 240/64px sidebar, 64px header, workspace/environment selector, breadcrumb, global search, notifications, Upload CTA, account menu. Mobile drawer, focus management and close-on-navigation; desktop-first document workspace adapts to tablet/phone with panels stacked or tabs. Role and feature gated routes after integration.

| Group | Route / screen | UI requirements (fixture-driven first) |
|---|---|---|
| Main | /app Overview | Date filter, documents/completed/review/processing KPIs, volume chart, status breakdown, usage, quick actions, recent documents/jobs, empty state; no fabricated production metrics |
| Intelligence | /app/documents | upload dialog, batch preview, filters/search, pagination, table/list, per-file progress/errors, duplicate/reprocess/cancel controls |
| Intelligence | /app/documents/:id | Document Studio: thumbnails, PDF/image viewer, zoom/rotate, Fields/Tables/JSON/Parsed text/OCR/Validation/Trace/Versions tabs, field and cell highlight, editable review, raw/normalized values, missing/null/uncertain states |
| Intelligence | /app/extractions | schema, effort auto/fast/standard/high, runs list, progress, result versions, error details |
| Intelligence | /app/schemas | Schema Studio: schema tree, sample/result panel, instructions/examples, field type/required/array/object, manual/sample/AI draft, test/diff/publish preview |
| Intelligence | /app/classes | class list, descriptions, examples, test results, unknown route, audited correction preview |
| Intelligence | /app/split-merge | page thumbnails/ranges, boundary preview, reorder/merge, original lineage |
| Automation | /app/workflows | workflow list, step editor first then optional graph, route mapping, draft/version, test/publish preview |
| Automation | /app/reviews | queue by status/severity/assignee, source evidence, issue navigation, accept/reject/edit with reason and conflict state |
| Finance | /app/datasets | import CSV/XLSX preview, mapping, column validation, errors and versions |
| Finance | /app/reconciliation | match/unmatched/conflict tabs, rule filters, side-by-side amounts/evidence, approval role and export |
| Finance | /app/exports | format chooser, export history/status, approved version, download state |
| Developers | /app/api-keys | masked sample keys, scopes, create/revoke/rotate confirmation; never expose actual secret |
| Developers | /app/webhooks | endpoint/events, delivery logs, signed delivery/test preview |
| Developers | /app/jobs | job stage timeline, failures, attempts, latency, retry/cancel preview |
| Developers | /docs | actual verified API documentation link |
| Workspace | /app/billing | usage ledger, quota, plan, estimated vs actual units, invoices placeholder |
| Workspace | /app/members | role matrix, invitations, permission states |
| Workspace | /app/settings | workspace metadata, retention, audit, authorized model configuration, danger zone |

Dashboard desktop layout: header, KPI cards, processing chart + quick actions, recent documents table, jobs/exceptions. Use sample numbers only with persistent demo label. No accuracy KPI without labeled denominator. Chart accessible table alternative. Document Studio desktop three panes, resizable; on small screen use document/result tabs and persistent selected field/page. Grounded coordinates from real source only at integration; demo boxes generated from synthetic fixture geometry. Trace shows actions/timing, not private chain of thought. Never simulate irreversible financial approvals as real. Include loading, empty, error, permission, offline, disabled/unavailable, stale/conflict and success preview where applicable. Keep actual controls disabled or explicitly sandboxed until real capability verified.
