# UI/UX design specification — RPD-Docs

Implementation decision: React only, UI-first. Detailed section-by-section specs, palette/tokens and task checklist in [docs/ui](../ui/README.md).

Status: proposed textual wireframes, not implemented screens or approved Figma. Original clean enterprise SaaS style inspired by public document products. Working brand RPD-Docs, visual choices subject to owner review.

## Public website
Navigation: Product (Extract, Classify, Split, Review, Reconcile), Solutions (Finance/AP, logistics, contracts, insurance/healthcare only when validated), Developers (API docs, quickstart, status), Resources (benchmark, blog, help, changelog), Company (About, Contact, Trust), Pricing, Sign in, Get started.
Routes: /, /product/extraction, /product/classification, /product/workflows, /product/reconciliation, /solutions/{slug}, /pricing, /about, /contact, /security, /docs, /benchmarks, /blog, /changelog, /privacy, /terms, /status, /login, /signup. Keep unimplemented product links hidden or marked planned. Trust pages use actual controls, no borrowed claims. About: mission, verified team/company details only. Contact form with server validation, consent and rate limit. Pricing CTA reflects actual purchase or waitlist readiness.

Homepage order: concise hero ("Turn documents into data you can trust." proposed copy); primary Try sample and secondary API docs/contact; interactive public synthetic document→structured fields demo (clearly labeled); supported types with tested status; four steps upload→understand→extract→verify; product features; finance and reconciliation differentiator; measured benchmark table with methodology; integration and deployment options; verified trust/security posture; pricing preview; FAQ; final CTA/footer. No fake customer logos, testimonials, counters or latency results. Responsive SEO, semantic headings, metadata and fast accessible pages.

## Pricing concept
DocuPipe public page 2026-12-03 shows Starter $0/100 monthly credits (+200 signup), Business $99/2500 credits, Premium $499/20000, Enterprise custom. Parse 1 + standard extraction 2 credits/page, high V3 extraction 4 credits/page. Other services metered differently; this is a competitor reference, not RPD pricing. RPD proposed: Free sandbox, Starter/Developer, Business, Enterprise/self-hosted. Public feature comparison, usage estimator (pages × operation/effort units), quota/overage policy, FAQs, monthly/annual only when approved. No real prices until COGS/hosting/GPU utilization/storage/support/billing/tax/market tests. Self-host license separate from hosted credits. Show credit estimate before job and actual cost after; retries idempotent, failed/review jobs billing policy explicit.

## Authenticated application information architecture
Workspace selector, environment badge, global search (tenant-scoped), Upload button, notifications, account. Collapsible left nav grouped:
```text
RPD Docs / Workspace ▼
  Overview             /app
DOCUMENT INTELLIGENCE
  Documents            /app/documents
  Extraction Runs      /app/extractions
  Schema Studio        /app/schemas
  Classifications      /app/classes
  Split & Merge        /app/split-merge
AUTOMATION
  Workflows            /app/workflows
  Review Inbox         /app/reviews
FINANCE
  ERP Datasets         /app/datasets
  Reconciliation       /app/reconciliation
  Exports              /app/exports
DEVELOPERS
  API Keys             /app/api-keys
  Webhooks             /app/webhooks
  Activity & Jobs      /app/jobs
  API Documentation    /docs
WORKSPACE
  Usage & Billing      /app/billing
  Members & Roles      /app/members
  Settings & Audit     /app/settings
```
Hide feature-gated and unauthorized modules; server still enforces permissions. Review count and usage only from backend. No dummy production widgets.

Dashboard desktop wireframe:
```text
┌ Sidebar ─────┬ Workspace / Overview       Search  + Upload ┐
│              │ Processed | In queue | Needs review | Usage │
│              │ Volume / route over time | Processing status │
│              │ Quick actions: upload, create schema, review │
│              │ Recent documents (type, schema, state, time) │
│              │ Recent jobs / exceptions / system notices    │
└──────────────┴─────────────────────────────────────────────┘
```
KPIs scoped by date/workspace; distinguish pages/documents, completed/review-required and true labeled accuracy. If no labels, omit accuracy. Charts accessible in table form.

Document Studio wireframe:
```text
┌ filename / type / status    schema v3    Review / Export ┐
│ Pages │ PDF/image viewer        │ Fields | Tables | JSON │
│ 1 2 3 │ zoom, rotate, evidence  │ source-linked values    │
│       │ highlight selected cell │ OCR / Parsed / Checks  │
│       │                         │ Trace / Versions       │
└───────┴─────────────────────────┴─────────────────────────┘
```
Resizable panels, virtualized pages/rows, source highlight with correct transforms; no fake bbox for missing evidence. Field missing vs null vs low confidence vs verified distinct. Review edit inline, show raw/normalized values, issue and source, keyboard next issue, save with version/ETag; approve only permitted valid result. Trace shows tool/action/latency summaries, not hidden chain-of-thought. Reprocess preserves prior versions.

Schema Studio: left schema tree, center sample viewer/results, right editor/AI draft assistant; add field/array/object, data type, business required, instructions, examples; run on sample set, show per-example errors, diff versions, save draft and publish with authorization. Never auto-publish AI. Workflow builder: initial list/step configuration, then visual directed graph with validated nodes/edges, schema/class selection, test run and published versions. Review inbox: filter by severity/type/assignee, evidence-first review. Finance: side-by-side records, matched/unmatched/conflicts, amount deltas, rule evidence, approvals. Documents: filters, pagination, bulk actions with confirmation, job state live, upload failures per file. Billing/settings: clear ledger, quotas, users/roles and audit.

## Design system direction
Proposed tokens: primary #2855D9 (blue), accent #0F766E (teal), background #F6F8FC, surface #FFFFFF, text #172033, muted #53627A, border #DCE3ED, danger #B42318, warning #92400E, success #166534. Verify AA contrast per usage; color never sole status signal. Font Inter or system fallback; 8px grid, 4px substep, 8–12px radius, modest shadows, 40–44px targets, sidebar 240px/64px collapsed, 64px top bar, data-dense tables. Design light first, dark via semantic tokens after accessibility. Common components: buttons, forms, modal, toast, badges, tables, pagination, charts, PDF panel, schema tree, JSON viewer, evidence chips, step timeline, skeletons, empty/error states. Use original logo/illustrations; no copies of vendor UI assets. Design deliverables before build: desktop/mobile landing and pricing, dashboard, list, Studio, schema editor, review, workflow and finance wireframes; clickable prototype; design tokens and component specs; user approval. This markdown is not a rendered design.
