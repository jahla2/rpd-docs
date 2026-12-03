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

## U2 automated closure and U3.01 workspace shell — 2026-12-04
Owner explicitly requested recording successful public-page CI and proceeding with U3.01 while preserving outstanding manual gates. Source d76e22f [Web CI 47124639591](https://github.com/jahla2/rpd-docs/actions/runs/47124639591) passed all steps: 56 unit, 236 production browser and 11 development browser tests (303 total). Close U2.05, U2.06 and U2.07 at preview implementation/automated verification level; legal/editorial approval, real authentication and monitoring remain pending. U2.08, U0.04 and U1.17 remain open for owner visual approval, actual 200% browser zoom and manual assistive technology. U3.01 source adds the local-only /app shell, 240/64px desktop sidebar, mobile native dialog, grouped module navigation, breadcrumb, workspace selector, local page search, notification/account/upload-unavailable dialogs and clearly planned module destinations; /docs links to public API docs. Production /app and descendants still fail closed with 404, unknown development paths 404, no credentials, files or API writes. Reuse shared React components, tokens and existing package lock. Added two unit and nine development browser tests plus expanded production guard coverage. New CI pending; U3.01 remains unchecked until verified. U3.02 overview data and U3.03 acceptance next; no real backend or deployment changes. Authoritative roadmap 26/50 (52%), U2 7/8 (87.5%).

## U3.02 Dashboard Overview — 2026-12-04
Owner requested next UI task. Workspace shell source 516848c [CI 47201888430](https://github.com/jahla2/rpd-docs/actions/runs/47201888430) passed dependency, token, lint, typecheck, unit and build steps; full browser regression was still running when inspected. Preserve production workspace 404 and all manual acceptance gates. Add local dashboard at /app with two frozen synthetic workspace datasets, fixed sample period ending 2026-12-03, 7/30-day filters, derived document/completed/review/processing KPIs, volume chart with keyboard-accessible data table, status breakdown, sample page usage, recent documents and jobs, quick links and loading/empty/error/permission/offline recovery states. Metrics are derived consistently from the same source records, not measured accuracy/uptime/billing. Workspace selector drives dataset context; no file, credentials or live API. Added two unit tests and eight development browser tests plus reused six-width shell coverage. No dependency/backend/deployment changes. New CI pending; U3.01 and U3.02 remain unchecked until verified; 26/50 (52%) authoritative checklist. U3.03 final shell/dashboard acceptance next. U0.04/U1.17/U2.08 manual gates remain open.

### Workspace desktop accessibility correction — 2026-12-04
Shell CI 47201888430 passed 58 unit and 236 production browser tests, with 18/20 development browser tests passing; desktop 1024/1440 failed axe label-content-name-mismatch on abbreviated text inside navigation links. Replaced decorative abbreviation glyphs with aria-hidden non-text SVG markers while preserving accessible link labels and keyboard targets; added collapsed-sidebar accessibility regression. Dashboard source remains local-only. Fresh CI required before closing U3.01 or U3.02.
