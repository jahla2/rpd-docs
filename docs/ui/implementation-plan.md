# UI-first implementation plan — authoritative checklist

Decision 2026-12-03: React only, UI before functionality. Complete each phase in order, with implementation proof and review before next. Prior F0–F5 is superseded by U0–U6. Existing M0–M6 remain mandatory but new backend work begins U5 after UI acceptance. Existing backend tests and urgent approved maintenance may continue. U0/U1 source implementation candidate added; completion checkboxes remain pending until dependency lockfile, build, responsive screenshots, tests and design review are verified. U2–U6 remain pending. See [landing sections](landing-page.md), [public pages](public-pages.md), [workspace](workspace.md), [design system](design-system.md), [architecture](react-architecture.md), [QA](integration-and-qa.md).

## U0 — React foundation
- [ ] U0.01 Create React/TypeScript workspace and choose supported versions; initialize lockfile, scripts, CI lint/typecheck/test/build.
- [ ] U0.02 Implement shared design tokens, layout primitives, navigation, focus, responsive grid, buttons/forms and states.
- [ ] U0.03 Create synthetic fixtures, preview indicator, isolated demo adapter, route groups and base error/not-found pages.
- [ ] U0.04 Review working brand and design system; capture responsive baseline.

## U1 — Complete landing page
- [ ] U1.01 L01 — Marketing header/navigation; implement and verify section on mobile/tablet/desktop.
- [ ] U1.02 L02 — Hero and CTAs; implement and verify section on mobile/tablet/desktop.
- [ ] U1.03 L03 — Interactive sample extraction playground; implement and verify section on mobile/tablet/desktop.
- [ ] U1.04 L04 — Supported documents; implement and verify section on mobile/tablet/desktop.
- [ ] U1.05 L05 — How it works; implement and verify section on mobile/tablet/desktop.
- [ ] U1.06 L06 — Product features; implement and verify section on mobile/tablet/desktop.
- [ ] U1.07 L07 — Finance and reconciliation; implement and verify section on mobile/tablet/desktop.
- [ ] U1.08 L08 — Adaptive intelligence; implement and verify section on mobile/tablet/desktop.
- [ ] U1.09 L09 — Benchmark methodology; implement and verify section on mobile/tablet/desktop.
- [ ] U1.10 L10 — Developer/API section; implement and verify section on mobile/tablet/desktop.
- [ ] U1.11 L11 — Integrations and deployment; implement and verify section on mobile/tablet/desktop.
- [ ] U1.12 L12 — Trust/security section; implement and verify section on mobile/tablet/desktop.
- [ ] U1.13 L13 — Pricing preview; implement and verify section on mobile/tablet/desktop.
- [ ] U1.14 L14 — FAQ; implement and verify section on mobile/tablet/desktop.
- [ ] U1.15 L15 — Final CTA; implement and verify section on mobile/tablet/desktop.
- [ ] U1.16 L16 — Footer; implement and verify section on mobile/tablet/desktop.
- [ ] U1.17 Assemble full landing page, SEO, original assets, accessibility and responsive visual review; accept before U2.

## U2 — Public website pages
- [ ] U2.01 Pricing cards/comparison/estimator; no unapproved paid amounts.
- [ ] U2.02 About Us and Contact UI; verified facts and submission preview.
- [ ] U2.03 Product extraction/classification/splitting/review/workflows/reconciliation pages.
- [ ] U2.04 Solutions pages and developer documentation hub.
- [ ] U2.05 Benchmark, security/trust, blog, changelog and status pages.
- [ ] U2.06 Terms and Conditions and Privacy Policy draft screens; legal review before publication.
- [ ] U2.07 Login/signup/reset preview and 404; no credential collection.
- [ ] U2.08 Check all public routes, navigation, mobile responsiveness and accessibility; accept before U3.

## U3 — Dashboard and app shell
- [ ] U3.01 Build desktop collapsible sidebar, mobile drawer, topbar, breadcrumbs, workspace switch, search/account/notifications UI.
- [ ] U3.02 Build Overview KPI cards, charts, quick actions, recent documents/jobs, loading/empty/error states using labeled demo.
- [ ] U3.03 Review responsive shell, all sidebar links and keyboard navigation before U4.

## U4 — Module UI screens
- [ ] U4.01 Documents list and upload dialog with sample states.
- [ ] U4.02 Document Studio: PDF viewer, fields/tables/JSON/parsed/OCR/validation/trace/versions, evidence highlight, review UI.
- [ ] U4.03 Extraction Runs and effort selector.
- [ ] U4.04 Schema Studio nested editor, sample results and draft/test/diff/publish UI.
- [ ] U4.05 Classifications and Split & Merge.
- [ ] U4.06 Workflows and Review Inbox.
- [ ] U4.07 ERP Datasets, Reconciliation, Exports.
- [ ] U4.08 API Keys, Webhooks, Activity & Jobs and API docs.
- [ ] U4.09 Usage & Billing, Members & Roles, Settings & Audit.
- [ ] U4.10 Complete all module states, desktop/mobile review, route/component tests and preview acceptance; no real backend yet.

## U5 — Real functionality and backend integration
- [ ] U5.01 Resume M0 baseline and safety gates; audit API/auth contracts, secure OIDC/session/RBAC before live workspace.
- [ ] U5.02 Connect existing document intake/list/job/SSE/review/export vertical slice; use actual evidence only; run Compose E2E.
- [ ] U5.03 Implement M1–M3 document representation, dynamic schema and adaptive extraction before enabling dependent modules.
- [ ] U5.04 Implement M4–M5 cross-page transaction correctness, reconciliation, split/workflow/webhooks and versioned schema feedback; preserve backend tasks.
- [ ] U5.05 Connect stats, metering, members/settings and commercial flows only with real APIs and approval; no fixture fallback.

## U6 — Release readiness
- [ ] U6.01 Run M6 and existing production gates: measured real benchmarks, security, load, backups and rollback.
- [ ] U6.02 Validate approved pricing, legal/company content, real forms and auth; audit feature flags and remove mock/live confusion.
- [ ] U6.03 Run accessibility, mobile/desktop E2E, visual review and measured performance; document release approval.

## Coding agent instruction
Read docs/ui/README.md and this checklist first. Implement U0 then L01–L16 one section at a time. Do not skip ahead to dashboard or new backend functions before landing and public pages accepted. Use React and strict TypeScript; do not scaffold Angular. Preserve existing backend and code-bearing tests. Use labeled fixtures for preview; no fake production functionality. Update task status only after verified implementation, responsive screenshots, tests and review; small reviewable commits. Report blockers explicitly. Final paid pricing, legal text, branding approval and production release still pending.
