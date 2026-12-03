# Product and frontend delivery plan

Status: proposed, no implementation. Supplements M0–M6 backend plan, not a replacement. References [PRD](../product/product-requirements.md), [design](../product/ui-ux-design-spec.md), [architecture](../architecture/frontend-architecture.md).

## F0 — Design and contracts (P0, parallel M0)
- [ ] Approve working brand, product positioning, personas and scope.
- [ ] Produce original responsive marketing, pricing, dashboard, Studio and schema/review/workflow/finance wireframes and clickable prototype; review with stakeholders.
- [ ] Finalize design tokens/accessibility, navigation and state patterns.
- [ ] Audit actual endpoints and identity gaps; select supported frontend framework/version and API client generation.
Exit: approved prototype and versioned contract map; no imaginary endpoints.

## F1 — Marketing and app shell (P0)
- [ ] Set up TypeScript workspace, design system and CI.
- [ ] Public homepage, products, solutions, pricing concept, about, contact, trust, docs, terms/privacy, status/changelog; real or explicit sample content only.
- [ ] Implement secure OIDC/BFF/session, workspace switch and role-based nav; backend authorization tests.
- [ ] Dashboard shell + real stats when available; feature-gated routes, empty/loading/error states.
Exit: accessible responsive site and secure shell, no false pricing/certification.

## F2 — Working document vertical slice (P0, existing API + M1/M0)
- [ ] Upload list with batch errors and filters, progress, SSE reconnect, cancel/reprocess where supported.
- [ ] PDF/image viewer with actual field evidence and coordinate transforms; fields/tables/JSON/parsed/OCR/validation/trace/version tabs.
- [ ] Review inbox, audited corrections and version conflicts; export real approved results.
- [ ] Browser E2E with Compose, authz, keyboard review, large PDF/table and tenant isolation.
Exit: user can upload supported invoice, see real result, review and export; no mock backend in production.

## F3 — Dynamic intelligence workspace (P1, M2/M3)
- [ ] Schema Studio manual/sample/AI drafts, nested schema, guidelines, test/diff/publish.
- [ ] Class definitions, test/unknown handling, extraction runs/effort and status; support new formats only after tested adapter.
- [ ] Split/merge preview and page lineage as M5 lands.
Exit: new validated schema works without hardcoded layout, versioned and evidence-backed.

## F4 — Financial intelligence and automation (P1, M4/M5)
- [ ] ERP import/mapping, reconciliation matches/conflicts, role-based approvals and exports.
- [ ] Workflow step builder then visual graph, version/publish/dry run, review gate.
- [ ] API keys, signed webhooks, delivery logs, integration docs, jobs/activity.
- [ ] Feedback/schema improvement with approval and regression gates.
Exit: real financial end-to-end and workflow automation with no silent unsupported edits.

## F5 — Commercialization and hardening (P1/P2, M6)
- [ ] Metered operation ledger, quotas, pricing cost analysis and commercial approval.
- [ ] Hosted subscription/billing only after approval; separate self-host controls.
- [ ] Membership, roles, retention, audit, model/admin settings.
- [ ] Security, privacy, accessibility, performance, load, browser E2E and deploy rollback; real benchmark publishing.
Exit: measured quality, approved pricing and security checks before public exposure.
All items pending. No implementation, rendered UI, final pricing, or production launch date claimed.
