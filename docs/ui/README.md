# RPD-Docs UI-first implementation

Decision 2026-12-03: **React is mandatory, not Angular. UI before new backend functionality.** This supersedes earlier parallel M0/F0 scheduling. Existing Go/C++/Python backend and all M0–M6 quality requirements remain intact.

Start here in order:
1. [Implementation checklist](implementation-plan.md) — authoritative UI tasks U0–U6; current next implementation U2.04.
2. [Design system](design-system.md) and [machine-readable tokens](design-tokens.json).
3. [Landing page sections](landing-page.md).
4. [Public pages](public-pages.md).
5. [Workspace and all modules](workspace.md).
6. [React architecture](react-architecture.md).
7. [Integration and release gates](integration-and-qa.md).

Related: [product PRD](../product/product-requirements.md), [existing wireframes](../product/ui-ux-design-spec.md), [backend M0–M6](../plans/adaptive-document-intelligence-roadmap.md), [competitor research](../research/docupipe-functional-analysis.md). DocuPipe is a public functionality reference only; create original brand, content and UI. No proprietary assets or source.

Execution order: U0 foundation → U1 entire landing page section by section → U2 all public pages → U3 dashboard shell → U4 module screens → U5 real API/auth and functionality with M0–M6 prerequisites → U6 production checks. No new OCR/AI functionality during U0–U4 except urgent maintenance explicitly authorized. UI-only preview uses synthetic fixtures and cannot process private documents or approve financial data. No public production launch before legal/security/quality gates. Implementation status: 20/50 tasks checked (40% checklist). U0.01, L01–L16 and U2.01–03 complete at source/automated verification level; final product-page regression run 47078347815 passed 115 browser and 37 unit tests. Owner confirmed local checkout synchronization; browser review and manual acceptance gates remain open. Next: U2.04 solutions and developer hub; U3–U6 not started. See [foundation verification](u0-u1-implementation-status.md), [public page verification](u2-public-pages-status.md) and [next delivery plan](next-delivery-plan.md).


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
