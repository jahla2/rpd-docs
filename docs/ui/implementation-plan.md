# UI-first implementation plan — authoritative checklist

Decision 2026-12-03: React only, UI before functionality. Complete each phase in order, with implementation proof and review before next. Prior F0–F5 is superseded by U0–U6. Existing M0–M6 remain mandatory but new backend work begins U5 after UI acceptance. Existing backend tests and urgent approved maintenance may continue. U0/U1 implementation and automated testing verified on 2026-12-03. Individual L01–L16 section tasks are complete at source/automated-responsive-test level; final landing acceptance is still pending. U0 foundation tasks remain open where component/error-state coverage or owner brand approval is incomplete; reproducibility and skip-link fixes are verified. User requested continuation on 2026-12-03; U2.01 pricing preview source may proceed while final manual visual/accessibility acceptance is recorded separately. U2.01 pricing and U2.02 About/Contact preview source implemented; combined CI 47034467906 passed (40 browser and 9 unit tests). New navigation regression CI 47035685932 passed (57 browser, 9 unit tests); U2.01 and U2.02 checked at implementation/automated verification level. Owner reported a stale Contact placeholder; troubleshooting documented. Owner supplied terminal output confirming local HEAD and fetched origin/feat/mvp-foundation both equal 3b73c7937212c1505f0b2a39db35c559d2924ce2, with 0 ahead/0 behind. Local browser rendering after restart is not yet confirmed. U2.03 complete at source/automated verification level (Extraction verified in run 47040101848: 67 browser/12 unit tests; Classification verified in run 47060593856: 76 browser/16 unit tests; Split & Merge verified after accessible-name correction in run 47071868473 (87 browser/21 unit); Visual Review verified in run 47076905387 (96 browser/26 unit); Workflows verified in run 47077517495 (105 browser/31 unit); ERP Reconciliation verified in run 47078347815 (115 browser/37 unit); all six product pages verified); U2.04–U6 remain pending. No production approval is inferred. See [verification record](u0-u1-implementation-status.md) and [next delivery plan](next-delivery-plan.md). See [landing sections](landing-page.md), [public pages](public-pages.md), [workspace](workspace.md), [design system](design-system.md), [architecture](react-architecture.md), [QA](integration-and-qa.md).

## Progress checkpoint — 2026-12-03

23/50 tasks checked (46% of the roadmap checklist, not overall product completion). Completed: U0.01–U0.03, U1.01–U1.16, U2.01–U2.04. Navigation fixes verified by [CI run 47035685932](https://github.com/jahla2/rpd-docs/actions/runs/47035685932): 57 browser and 9 unit tests passed. See [U2 verification](u2-public-pages-status.md) for the completed work and local sync evidence. Remaining 27 tasks include U0.04, U1.17, U2.05–08 and all U3–U6. U2.03.01 Extraction is verified at source/automated level; U2.03.02 Classification verified; U2.03.03 Split & Merge verified. U2.03.04 Visual Review verified. U2.03.05 Workflows verified. U2.03.06 ERP Reconciliation verified by [CI 47078347815](https://github.com/jahla2/rpd-docs/actions/runs/47078347815) with 115 browser and 37 unit tests. U2.03 checked; next U2.04; outstanding manual accessibility and owner visual approval are not waived.

## U0 — React foundation (implemented; closure pending)
- [x] U0.01 Create React/TypeScript workspace and choose supported versions; initialize lockfile, scripts, CI lint/typecheck/test/build.
- [x] U0.02 Implement shared design tokens, layout primitives, navigation, focus, responsive grid, buttons/forms and states.
- [x] U0.03 Create synthetic fixtures, preview indicator, isolated demo adapter, route groups and base error/not-found pages.
- [ ] U0.04 Review working brand and design system; capture responsive baseline.

Evidence: tracked original package-lock.json (hash verified), npm ci, token parity, lint, strict typecheck, 3 unit tests, Next.js build and 17 Chromium tests passed on 8d2d646. Skip-link focus/hidden state and drawer resizing verified, 404 and clipboard failure covered. Broader component/error-boundary coverage and owner approval remain open. See run 47029890435.

## U1 — Complete landing page
- [x] U1.01 L01 — Marketing header/navigation; implement and verify section on mobile/tablet/desktop.
- [x] U1.02 L02 — Hero and CTAs; implement and verify section on mobile/tablet/desktop.
- [x] U1.03 L03 — Interactive sample extraction playground; implement and verify section on mobile/tablet/desktop.
- [x] U1.04 L04 — Supported documents; implement and verify section on mobile/tablet/desktop.
- [x] U1.05 L05 — How it works; implement and verify section on mobile/tablet/desktop.
- [x] U1.06 L06 — Product features; implement and verify section on mobile/tablet/desktop.
- [x] U1.07 L07 — Finance and reconciliation; implement and verify section on mobile/tablet/desktop.
- [x] U1.08 L08 — Adaptive intelligence; implement and verify section on mobile/tablet/desktop.
- [x] U1.09 L09 — Benchmark methodology; implement and verify section on mobile/tablet/desktop.
- [x] U1.10 L10 — Developer/API section; implement and verify section on mobile/tablet/desktop.
- [x] U1.11 L11 — Integrations and deployment; implement and verify section on mobile/tablet/desktop.
- [x] U1.12 L12 — Trust/security section; implement and verify section on mobile/tablet/desktop.
- [x] U1.13 L13 — Pricing preview; implement and verify section on mobile/tablet/desktop.
- [x] U1.14 L14 — FAQ; implement and verify section on mobile/tablet/desktop.
- [x] U1.15 L15 — Final CTA; implement and verify section on mobile/tablet/desktop.
- [x] U1.16 L16 — Footer; implement and verify section on mobile/tablet/desktop.
- [ ] U1.17 Assemble full landing page, SEO, original assets, accessibility and responsive visual review; accept before U2.

**Acceptance gate:** L01–L16 passed Chromium layout/visibility at 320, 375, 390, 768, 1024, 1440 px; interaction tests and axe checks passed. The regenerated 390/1440 contact sheets show the skip-to-content overlap resolved; keyboard focus transfer and default clipping pass, tracked lockfile verified. Confirm outstanding component/error-boundary coverage, manual zoom/screen-reader review, and owner visual approval before U2. Keep U1.17 open. These checks do not certify actual OCR or production readiness.

## U2 — Public website pages
- [x] U2.01 Pricing cards/comparison/estimator; no unapproved paid amounts.
- [x] U2.02 About Us and Contact UI; verified facts and submission preview.
- [x] U2.03 Product extraction/classification/splitting/review/workflows/reconciliation pages.
- [x] U2.04 Solutions pages and developer documentation hub.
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

## Verified foundation and solutions; U2.05 trust center — 2026-12-03
[Web CI 47099866699](https://github.com/jahla2/rpd-docs/actions/runs/47099866699) passed 52 unit, 171 production browser and 10 development browser tests including recovery, expanded endpoint disclosures and landing acceptance automation. Benchmark source abc08c6 passed [Web CI 47100240146](https://github.com/jahla2/rpd-docs/actions/runs/47100240146): 53 unit, 178 production browser and 10 development browser tests; lint/typecheck/build/tokens successful. U0.03 and U2.04 close at source/automated verification level. Official checklist 23/50 (46%), U0.04/U1.17 still open for actual browser zoom, manual assistive technology and explicit owner approval. U2.05 benchmarks verified; added dedicated /security Trust center with evidence-backed controls audited against apps/api/internal/auth/{auth,middleware}.go, apps/api/internal/storage/manager.go and database/migrations/0010_security.sql. Explicitly separate existing source from deployment assurance, encryption/retention/hosting/certification unknowns and real auth. Added seven browser tests, updated route registry/unit regression; new CI pending. U2.05 remains unchecked until trust, blog, changelog and status all verified. Next /blog after trust verification. No backend, dependencies or deployment changes.

## U0.04 final foundation acceptance preparation — 2026-12-03
Owner requested completion of React Foundation. Prior full green source abc08c6 [Web CI 47100240146](https://github.com/jahla2/rpd-docs/actions/runs/47100240146) passed 53 units, 178 production browser and 10 development browser tests. Downloaded [artifact 15715556453](https://github.com/jahla2/rpd-docs/actions/runs/47100240146/artifacts/15715556453); independently inspected 1440px and 390px component showcase and 720px dialog baseline. Layouts, branded palette, mobile contained table scrolling, modal and visible focus reviewed. Latest 8855e7b [CI 47104844833](https://github.com/jahla2/rpd-docs/actions/runs/47104844833) passed 53 units, lint/typecheck/build and 179/185 production browser tests; six failures are the same Trust Center label-count selector matching the section kicker plus six cards. Scope to article cards without changing product claims or reducing coverage. Add stronger normal/invalid field boundaries using existing tokens; non-text contrast test, six-width screenshot and WCAG 2.2 AA-tagged axe checks, landscape/reduced-motion/keyboard focus/44px button target and computed field-boundary regression. New CI and fresh screenshot verification required. No new public page, dependency, backend or deployment work. U0.01–03 checked, U0.04 remains open: actual 200% browser zoom, manual keyboard/screen-reader review and explicit owner visual approval must be recorded. U1.17 remains separately open. See `docs/ui/foundation-acceptance.md`. Official progress stays 23/50 (46%), foundation 3/4 until remaining acceptance is supported.

## Final automated React Foundation verification — 2026-12-03
[Web CI 47115440561](https://github.com/jahla2/rpd-docs/actions/runs/47115440561) on 5c47d1d passed all steps: dependency lock, tokens, lint, typecheck, build, 54/54 unit, 185/185 production browser and 11/11 development browser tests (250 total). All six Trust Center regressions now pass. Six-width showcase screenshots and automated axe, landscape/reduced motion, keyboard-visible focus, control dimensions and field boundary tests passed. [Artifact 15724701713](https://github.com/jahla2/rpd-docs/actions/runs/47115440561/artifacts/15724701713) captures the latest baseline. Technical foundation checks are green. U0.04 remains unchecked until owner confirms actual 200% zoom, manual keyboard, screen-reader and visual review; a generic continuation request does not establish those results. U1.17 remains separate. Official roadmap 23/50 (46%), foundation 3/4 (75%); following U0.04 sign-off 24/50 (48%), foundation 4/4 (100%). Trust Center verified at automated level; U2.05 still needs Blog, Changelog and Status. This is documentation-only closure evidence, no production authorization.
