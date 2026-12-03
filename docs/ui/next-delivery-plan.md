# Next delivery plan — React foundation first, then U2.04 solutions and developer hub

Date: 2026-12-03. This is an ordered execution guide for existing tasks, not duplicate progress checkboxes. [Authoritative checklist](implementation-plan.md) and [verification](u0-u1-implementation-status.md).

## Remaining U0/U1 acceptance requirements
Owner redirected current work to U0.02/U0.03 before further U2.04 pages.
1. **U0.01 reproducibility — complete:** genuine lockfile tracked, npm ci and all frontend CI passed on 8d2d646 (run 47029890435). ESLint deprecation/compatibility remains non-blocking dependency maintenance.
2. **U0.02/U0.03 accessibility and states — partially complete:** skip-link clipping/focus, mobile drawer resize, 404 recovery and clipboard error tests passed; updated screenshots show no overlay. Finish broader component/form/error-boundary coverage as appropriate, keep fixtures isolated.
3. **U0.04/U1.17 visual acceptance:** updated desktop/mobile section contact sheets inspected; automated six-width and keyboard checks passed. Still verify actual 200% zoom, manual keyboard and assistive technology; confirm no unintended overlap or page overflow. Review typography, section rhythm, hero and demo with owner. Capture baseline evidence and record explicit owner acceptance. Noindex remains during private preview; production canonical/SEO and verified claims later. Update checklist only after completion.

## U2 — Public website pages
Owner requested continuation after receiving landing screenshots; proceed with U2.01 and U2.02 preview implementation; U2.03 after regression verification. Navigation regression checks passed (57 browser tests, run 47035685932). Pricing, About and Contact source/automated checks complete; owner confirmed local checkout synchronized to 3b73c79 (0 ahead/0 behind). Local browser rendering after restart remains unconfirmed. U2.03 complete at source/automated verification level; all six product pages passed final regression run 47078347815 (115 browser / 37 unit). U2.04 is next. Local review remains outstanding. Final owner visual approval and manual accessibility acceptance remain open and must be recorded before wider rollout. No actual paid pricing or production approval inferred.
| Order | Existing task | Deliverable |
|---|---|---|
| 1 | U2.01 — complete | /pricing: four plan concept cards, comparison, usage estimator and FAQs; paid amounts TBD, no checkout |
| 2 | U2.02 — complete | /about, /contact: mission, product story, verified details, form validation preview; no actual data submission |
| 3 | U2.03 — complete | Product extraction, classification, splitting, review, workflows and reconciliation pages; capabilities clearly labeled |
| 4 | U2.04 — next | Solutions pages (finance/AP, procurement, logistics, contracts) and developer docs hub, API examples only after contract verification |
| 5 | U2.05 | Benchmarks, trust/security, blog, changelog, status; no invented metrics, incidents or claims |
| 6 | U2.06 | /terms and /privacy draft interfaces, legal facts and approval pending; no final legal publication |
| 7 | U2.07 | /login, /signup, /forgot-password, 404; UI-only, never collect real credentials |
| 8 | U2.08 | Shared header/footer, full route and interaction tests, responsive 320–1440, screenshots, accessibility and owner review |

Implement reusable React/strict TypeScript page layouts; preserve token palette, metadata and original design. Replace preview placeholders only when their corresponding real UI is complete. No billing/auth/backend calls. See [public page specification](public-pages.md). Each page gets tests and reviewable commits. No U3 until U2 accepted.

## Remaining order
U3 dashboard shell → U4 all module screens (Documents, Studio, schemas, extraction, classifications, split/merge, workflows, review, finance, integrations, jobs and settings) → U5 real API/auth and M0–M6 backend milestones → U6 release gates. Preserve backend and 36 backend tasks. No changes to OCR/AI or production claims during UI-only phase.

## U2.03 implementation sequence — six product pages
These are ordered deliverables inside the existing U2.03 task, not additional roadmap checkboxes.

| Order | Route | UI deliverable |
|---|---|---|
| 1 | /product/extraction — verified (67 browser / 12 unit, run 47040101848) | Schema-driven field/table extraction, synthetic invoice and structured output, source evidence, current vs planned capability labels |
| 2 | /product/classification — verified (76 browser / 16 unit, run 47060593856) | Known/custom/unknown classification preview, supported formats and review routing |
| 3 | /product/splitting — verified (87 browser / 21 unit, run 47071868473) | Synthetic multi-page split/merge preview, page ranges and lineage |
| 4 | /product/review — verified (96 browser / 26 unit, run 47076905387) | Source-linked field/table review and exception states |
| 5 | /product/workflows — verified (105 browser / 31 unit, run 47077517495) | Preview routing diagram, validation gates and workflow versioning concepts |
| 6 | /product/reconciliation — verified (115 browser / 37 unit, run 47078347815) | ERP import, matching, exceptions and export preview with synthetic financial data |

Reuse PublicPage, PublicHero, Section, Card, shared tokens and typed fixture models. Build each destination before removing it from the placeholder registry; update destination headings and status labels. Preserve the verified navigation tests, and add actual link-click, direct URL/reload, six-width responsive, keyboard and axe checks; capture 390px and 1440px screenshots for each page. Verify example data and evidence consistency, distinguish backend foundation from roadmap, and never imply a live OCR upload or completed integration. All six pages and final regression passed; U2.03 is closed at source/automated level. U2.04 is next. Keep manual accessibility/owner sign-off open until verified; no dashboard or backend changes.

## U2.04 next implementation sequence
1. Finance & AP (`/solutions/finance`).
2. Procurement (`/solutions/procurement`).
3. Logistics (`/solutions/logistics`).
4. Contracts (`/solutions/contracts`).
5. Developer documentation hub (`/docs`): verify existing API contracts before examples; distinguish actual endpoints from future plans.

Reuse shared layouts and synthetic fixtures, label capability boundaries, test routes and interactions at six widths, retain axe checks and screenshots. U2.04 is a single checklist item; check it only after all five destinations pass. No backend or deployment changes; manual acceptance gates remain open.


## U2.04 finance delivery — source implemented, verification pending
2026-12-03: Dedicated `/solutions/finance` source, shared reconciliation preview, AP use cases, evidence/validation/exception guidance, FAQ and product links added. Route registry updated. Added six-width Playwright coverage, screenshots and axe assertions at 390/1440, interaction/navigation tests and route-registry unit regression. New CI results pending; previous baseline 115 browser / 37 unit tests remains the last documented count. U2.04 remains unchecked; official progress 20/50. After finance CI and review, next is `/solutions/procurement`, followed by logistics, contracts and `/docs`. No live integration, backend or production changes; manual acceptance remains open.

## U0 foundation return — 2026-12-03
Owner redirected work to React foundation before further U2 pages. Shared FormField now wires label/hint/error associations, the landing sample uses an explicitly local adapter with independent copies, and its render boundary offers a local restart. Regression tests added for accessible form states, fixture isolation, error recovery at six widths, screenshots and axe. CI pending; U0.02–04 remain unchecked pending sufficient verification and owner acceptance. The concurrent Finance & AP commit is preserved; further U2.04 work follows foundation work. No backend, branding or release changes.


## U2.04 procurement continuation — 2026-12-03
Finance source 97143f3 passed [Web CI 47084873183](https://github.com/jahla2/rpd-docs/actions/runs/47084873183): all 123 browser tests, unit test step, build, lint and typecheck successful. Owner requested public-page continuation; preserve concurrent U0 foundation improvements at bae17f1 and all manual acceptance gates. Dedicated `/solutions/procurement` source now implements a fictional PO/invoice line comparison (supplier, reference, item, currency, quantity and unit price), evidence and exception states, use cases, planned three-way matching boundary and product links. Added eight browser tests, two unit tests and updated route regression. Procurement CI pending; U2.04 remains unchecked (20/50). Next: logistics after verification, then contracts and developer hub. No live uploads, ERP writes, actual approval, new dependencies, backend or deployment changes.

## U0.02 shared component library — 2026-12-03
Owner requested the next foundation task. Added reusable controls, status badges, loading/empty/error/permission states, local toast, native dialog, keyboard tabs, data table and pagination, plus a development-only component showcase (`/dev/components`, production 404). Existing token palette and dependency lock preserved. Added production-route guard regression and eight development browser tests covering six widths, screenshots, axe, controls, keyboard and local recovery. Previous foundation commit bae17f1 passed CI 47085120465. New CI pending; U0.02 remains open until sufficient verification and broader integration review. U0.03/U0.04 and manual acceptance remain open; concurrent procurement source preserved. No backend or deployment changes.


## U2.04 logistics continuation — 2026-12-03
Procurement source 3324bb3 passed [Web CI 47085580356](https://github.com/jahla2/rpd-docs/actions/runs/47085580356) and [backend CI 47085589431](https://github.com/jahla2/rpd-docs/actions/runs/47085589431). Concurrent foundation commit 25c7181 passed [Web CI 47086022101](https://github.com/jahla2/rpd-docs/actions/runs/47086022101) (139 main browser and 8 showcase browser tests) and [backend CI 47086032964](https://github.com/jahla2/rpd-docs/actions/runs/47086032964). Preserve foundation improvements and manual acceptance gates. Owner requested next public solution. Dedicated `/solutions/logistics` source implements fictional packing list / receipt comparison, identity and unit checks, shortages, excess, reported damage, missing evidence, local reset, use cases, FAQ and product links. Added eight browser tests and two unit tests; updated navigation regression. New CI pending. U2.04 remains unchecked, 20/50 overall; next contracts after verification, then developer hub. No backend, warehouse integration, stock updates, live OCR, production deployment or dependencies added.

## U0.03 route and fixture foundation — 2026-12-03
Owner continued foundation work. U0.02 component showcase source 25c7181 passed [CI 47086022101](https://github.com/jahla2/rpd-docs/actions/runs/47086022101): 139 production browser tests and 8 development browser tests, unit/lint/typecheck/build/token steps successful. Shared component integration and owner acceptance remain tracked. U0.03 source separates auth preview routes from the marketing catch-all; workspace routes fail closed with 404, no real auth or credentials. Shared route recovery and root layout fallback added; development-only error probe with production 404. Protects existing synthetic fixture source objects from mutation, keeps working sessions independent, adds route and isolation tests. Concurrent logistics commit retained. New CI pending; official progress remains 20/50, U0.02/U0.03 not checked pending verification and closure review. No backend/deployment changes.

## Foundation acceptance preparation — 2026-12-03
U0.03 correction run [47089051930](https://github.com/jahla2/rpd-docs/actions/runs/47089051930) passed lint and typecheck, but 46/47 unit tests passed: a stale assertion expected Logistics to be a placeholder after concurrent implementation. Corrected the test to assert Logistics is implemented and excluded from the catch-all, and to verify the classification invariant across the current registry. Integrated shared Button/Input/Select/Textarea in pricing/contact. Added token text contrast checks and 720 CSS px reflow/keyboard modal coverage with screenshots (equivalent-width reflow, not actual browser zoom). No backend or deployment changes. All new verification pending. Keep U0.02–04 unchecked until evidence is reviewed; owner visual/brand approval, real browser zoom and assistive technology review remain open.


### U0.04 visual baseline review (prior successful showcase CI)
Inspected actual 1440px and 390px component showcase screenshots from artifact [15709255708](https://github.com/jahla2/rpd-docs/actions/runs/47086022101/artifacts/15709255708). Existing branding and typography are consistent; cards stack on mobile, desktop grid and status colors remain readable. Development indicator overlaps a form hint on mobile; wide table intentionally scrolls but lacks a visible instruction. Disabled the development indicator and added shared table scroll guidance, accessible description and keyboard-scroll regression. Fresh screenshots/CI required before calling those fixes verified. Actual browser zoom, manual assistive technology and explicit owner visual approval still outstanding. No production readiness claim.


## U2.04 contracts continuation — 2026-12-03
Logistics source a5ec47e passed [Web CI 47088714667](https://github.com/jahla2/rpd-docs/actions/runs/47088714667): 147 production browser, 8 showcase browser and 44 unit tests. Concurrent foundation commit 8b5f390 corrected the stale Logistics placeholder assertion; preserve that and subsequent foundation work. Contracts source adds six frozen fictional fields, clause excerpts, date/payment fields, evidence-only correction and unresolved renewal notice, local reset, use cases, FAQ and links. Eight browser and two unit tests added; registry regression updated. CI pending. No foundation or U2.04 acceptance gate closed; official 20/50. Next developer hub after verification. No live legal interpretation, approval, renewal scheduling, backend or deployment changes.


## U2.04 developer hub continuation — 2026-12-03
Contracts-specific eight browser tests passed in [CI 47089881299](https://github.com/jahla2/rpd-docs/actions/runs/47089881299), but overall web verification failed at the dev-only recovery diagnostic assertion. The application recovery main must not expose the deliberate exception; scope the assertion to the application main rather than Next development diagnostics, retaining focus/navigation/reload and production route guards. Dedicated /docs source adds source-audited Go router inventory, middleware permissions, quickstart, local curl examples, SSE resume and terminal states, error handling, OpenAPI unavailable/roadmap boundaries, and local clipboard interaction. Added exact Go route parity unit test, permission regression and eight browser tests. All five U2.04 routes implemented; new CI pending, checklist remains 20/50 until verified. No API schema or endpoint invented, no live request execution or credentials, no backend or deployment changes. Next U2.05 after verified closure; manual acceptance remains open.

## Foundation regression and updated visual review — 2026-12-03
Source 9d3b21a passed dependency/token/lint/typecheck/build and 48/48 unit tests plus all 154 production browser tests in [Web CI 47089626416](https://github.com/jahla2/rpd-docs/actions/runs/47089626416). Nine of ten development tests passed, including responsive, contrast/axe and keyboard table/modal coverage; the route-recovery assertion incorrectly included Next.js development diagnostics outside the app landmark. Downloaded [artifact 15709933460](https://github.com/jahla2/rpd-docs/actions/runs/47089626416/artifacts/15709933460); inspected actual 390/1440 showcase screenshots and failure snapshot. The corrected screenshots show no mobile development-indicator overlap and clear horizontal-scroll guidance. Failure snapshot confirms the main landmark contains only the generic recovery message, with focus on its heading. The concurrent developer hub commit already scoped the exception assertion to application main; preserve that fix, add explicit safe-message and recovery screenshot assertions, and retain home/reload and production probe-404 tests. Extend fixture isolation regression to Contracts. U0.02 implementation and automated component/integration evidence are sufficient to close the shared-components task; U0.03 remains open until corrected recovery regression passes. U0.04 and U1.17 remain open for actual browser zoom, manual assistive technology and owner visual acceptance. No real authentication, backend or deployment changes.

Current authoritative checklist: 21/50 (42%), including U0.01–U0.02. Historical counts above refer to earlier revisions. U0.03 is pending corrected CI; owner acceptance not inferred.

## Foundation and landing acceptance continuation — 2026-12-03
Commit a1712da [Web CI 47090852148](https://github.com/jahla2/rpd-docs/actions/runs/47090852148) passed lock/token/lint/typecheck/build and 52/52 unit tests; 167/170 production browser tests passed. Three developer-hub mobile layout tests failed at 320/375/390px when opening an endpoint group; the development suite did not run because production regression failed. Constrain endpoint inventory grid tracks and detail/table scroll widths (no global overflow hiding); expand coverage to every endpoint group at six widths. Add landing preview metadata, single H1, keyboard skip/FAQ, axe and 720px equivalent reflow screenshot acceptance test. Current checklist stays 21/50 (42%); U0.03 requires corrected recovery test and full CI, U0.04/U1.17 require actual browser zoom, manual assistive technology and owner approval. U2.04 also remains open pending full regression. No backend/deployment changes.


## U2.05 benchmark continuation — 2026-12-03
Owner requested next public page. Latest verified checkpoint 21/50 (42%); U0.02 closed. [Web CI 47090852148](https://github.com/jahla2/rpd-docs/actions/runs/47090852148) passed 52 units and 167 production browser tests but failed three /docs mobile endpoint disclosure overflow checks. Concurrent commit 1a67067 constrains endpoint tables and expands six-width regression; preserve those changes. [Backend CI 47090859851](https://github.com/jahla2/rpd-docs/actions/runs/47090859851) passed all seven jobs. Quality job 144199098318 records synthetic 10/10 canonical fields, 4/4 cells, reconciliation F1 1.0, classification accuracy 1.0 over 13 fictional texts. Dedicated /benchmarks displays those bounded synthetic results, no representative OCR accuracy or latency, proposed targets, methodology, reproducible commands, limitations and links. Seven browser tests and one fixture denominator/value unit regression added. No vendor leaderboard or production claim; authorized held-out evaluation pending. Do not close U2.04 until full regression passes or U2.05 until all five resource pages verified. New CI pending. Next security/trust after verification. No backend/deployment or dependency changes.
