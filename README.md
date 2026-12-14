# RPD Docs — Document Intelligence Core

## Verified continuation checkpoint — 2026-12-14

Source baseline `9963c2cde24fd0a5fc08c118c049f810f4ca71ae` (111 commits after the December 3 checkpoint) is verified: [Web preview 48418752300](https://github.com/jahla2/rpd-docs/actions/runs/48418752300) passed 92 unit, 268 production browser and 219 development browser tests (579 total, zero failures); [backend CI 48418752397](https://github.com/jahla2/rpd-docs/actions/runs/48418752397) passed all eight jobs; [unified local smoke 48418752229](https://github.com/jahla2/rpd-docs/actions/runs/48418752229), [BFF 48418752405](https://github.com/jahla2/rpd-docs/actions/runs/48418752405), [identity 48418752306](https://github.com/jahla2/rpd-docs/actions/runs/48418752306) and [security source gates 48418752224](https://github.com/jahla2/rpd-docs/actions/runs/48418752224) passed. The prior Keycloak readiness failure is resolved in CI. Unified Phase A automated evidence is green: actual synthetic sign-in, restricted two-tenant read access, legacy OCR API readiness and restart persistence. No real uploads, worker isolation or production acceptance inferred.

U2.04–07 and U4.01–09 are already checked. Official UI/integration/release checklist remains 37/50 (74%); UI-only 37/42 (88.1%); formal IAM 0/28 and SEC 0/18 acceptance remain open. Manual gates U0.04, U1.17, U2.08, U3.03 and U4.10 remain open. New maintenance: require active healthchecks for all nine health-checked unified services, reject missing/disabled/invalid probes and add regression coverage for unsafe probes and unresolved Compose interpolation. New source CI pending; baseline results above are not results for this change. Next: verify maintenance CI, owner/manual UI acceptance and IAM/SEC prerequisite evidence before any further authenticated document processing or Phase B expansion. No backend business logic, public routes, deployment, dependencies, real credentials or production changes.

## Identity and access management — 2026-12-06
Owner accepted the Keycloak + application-owned Go authorization direction. See [ADR-001](docs/security/adr-001-identity-and-access-management.md), [IAM architecture](docs/security/iam-architecture.md), [RBAC policy](docs/security/iam-rbac-policy.md), and [IAM implementation plan](docs/security/iam-implementation-plan.md). Documentation only; no runtime changes. IAM 0/28 accepted, official SEC 0/18 and UI 37/50 unchanged. Preserve UI-first, manual acceptance and live-integration gates.

## Current security checkpoint — 2026-12-06
Code-bearing HEAD 3b62ebf7. Previous frontend/backend baseline 01cbde93 passed [Web CI 47597555116](https://github.com/jahla2/rpd-docs/actions/runs/47597555116) (268 production + 219 development browser tests) and [backend CI 47597561915](https://github.com/jahla2/rpd-docs/actions/runs/47597561915). SEC-01 source-grounded inventory and risk register, SEC-02 actual API process rejection and Compose exposure policy tests, SEC-03 private-file ignore/build-context safeguards and digest-pinned Gitleaks source/history gate implemented in 0920e9f0, 1429b005 and 3b62ebf7. [Backend run 47607004065](https://github.com/jahla2/rpd-docs/actions/runs/47607004065) Go, database, Python, C++, quality, storage and Compose policy checks passed; full E2E remained in progress at inspection. Initial [scanner run 47607126134](https://github.com/jahla2/rpd-docs/actions/runs/47607126134) failed at the synthetic positive probe; generated synthetic key and isolated diagnostics correction 3b62ebf7 passed [push scanner 47607184867](https://github.com/jahla2/rpd-docs/actions/runs/47607184867) and [PR scanner 47607189288](https://github.com/jahla2/rpd-docs/actions/runs/47607189288): positive/negative probes passed, tracked tree and reachable history no findings under configured rules. No blanket allowlist or bypass. [Latest code backend CI 47607189340](https://github.com/jahla2/rpd-docs/actions/runs/47607189340) and [Web CI 47607189306](https://github.com/jahla2/rpd-docs/actions/runs/47607189306) pending. Official 37/50, UI 37/42, SEC 0/18 fully verified. No manual gate closed. Next: verify full CI, review inventory/assign accountable owners, complete deployment and runtime/bundle secret gates, then exact method/path default-deny API authorization, secure identity and tenant isolation. No deployment, real data or release approval.


## Current continuation checkpoint — 2026-12-06
Owner authorized security foundation continuation. Code-bearing HEAD ca02582a; prior fe1a084f lint failure fixed by 0e143903. [Web CI 47597103634](https://github.com/jahla2/rpd-docs/actions/runs/47597103634) passed dependencies/tokens/lint/typecheck/unit/build, 267 production browser tests passed and one pricing sample destination failed. ca02582a replaces the obsolete /#playground sandbox link with /playground; existing test retained. [Current Web CI 47597448421](https://github.com/jahla2/rpd-docs/actions/runs/47597448421) and [backend CI 47597452352](https://github.com/jahla2/rpd-docs/actions/runs/47597452352) in progress at inspection. Security maintenance 49fafa44 and cdb0cdfd restrict development host ports and validate explicit API startup config before connections; [security CI 47597390131](https://github.com/jahla2/rpd-docs/actions/runs/47597390131) Go, database, Python, C++, quality and storage jobs passed, Compose config passed, E2E still in progress at inspection. No checklist gates closed: 37/50 overall, 37/42 UI, SEC 0/18 fully verified. Next: finish CI and manual UI acceptance, complete SEC-01 inventory/threat review, verify remaining SEC-02 runtime gates, then SEC-03/04/05 before live integration. No production deployment or live credentials/data authorization.


## Frontend refinement — 2026-12-04
Owner requested a task list adapting 20 design principles to the existing application. See [source audit](docs/ui/frontend-refinement-audit.md) and [DF-01–DF-20 checklist](docs/ui/frontend-refinement-checklist.md). Prioritize shared system consistency, product-first hero, clear copy/CTA, restrained visuals, aligned data and meaningful accessible feedback. Separate tracker 0/20 verified; no change to official 37/50 or security 0/18. Map work to U0.04/U1.17/U2.08/U3.03/U4.10; manual approval still required. No visual code changes, dependencies, backend integration or deployment in this documentation commit.

## Security, privacy and compliance track — 2026-12-04
Owner authorized creation of the internal [security program](docs/security/README.md) and separate [SEC-01–18 checklist](docs/security/implementation-checklist.md). Current baseline 0/18 fully verified; partial protections retained. This does not alter U0–U6 (37/50) or M0–M6 status. UI-first and all manual gates remain. SEC-02–05 block live integration at U5.01/M0; subsequent SEC controls gate affected features and [production release](docs/security/production-security-gates.md). No security control implemented or legal agreement approved by this documentation-only change. No deployment authorization.

A modular document intelligence and reconciliation platform built with **Go + C++ + Python + PostgreSQL**.

## Next development priority — React UI first

Start with [docs/ui/README.md](docs/ui/README.md) and [UI implementation checklist](docs/ui/implementation-plan.md). Owner decision: React, complete landing page and public pages, then dashboard and modules, before new backend functionality. Existing backend MVP below is preserved. React UI source now exists at [apps/web](apps/web); all 16 landing sections, Pricing, About, Contact and six product pages passed automated verification; final regression 47078347815 passed 115 browser and 37 unit tests. 20/50 UI tasks checked (40% of checklist). Next: U2.04 Solutions and Developer Hub. Local checkout sync confirmed by owner; local browser review, manual accessibility and visual approval remain pending. See [foundation verification](docs/ui/u0-u1-implementation-status.md), [public page verification](docs/ui/u2-public-pages-status.md) and [next delivery plan](docs/ui/next-delivery-plan.md).

## MVP flow

```text
Upload PDF/Image
→ store immutable original
→ C++ preprocessing
→ searchable-PDF text or RapidOCR
→ fast document classification from existing OCR/text JSON
→ adaptive layout fingerprint + active profile match
→ type routing (invoice / supplier statement / bank statement)
→ schema-aware table crop + schema-driven extraction using OCR text, normalized bounding boxes and table geometry
→ unsupported types go to review, never invoice-by-default
→ header detection + configurable column mapping
→ canonical JSON + searchable PostgreSQL records
→ ERP CSV/XLSX import
→ reconciliation
→ exception review
→ JSON/CSV/XLSX export
```

## Runtime ownership

- **Go API** — intake, tenancy, authentication, mappings, datasets, review, export, audit, durable outbox.
- **Go orchestrator** — retry-safe document processing and deterministic validation.
- **Go reconciliation worker** — queued invoice-to-ERP reconciliation.
- **C++** — PDF/image preprocessing with Poppler + OpenCV.
- **Python** — RapidOCR, fast deterministic document classification, RapidTable/SLANet, extraction and guarded agentic fallback.
- **PostgreSQL** — authoritative jobs, steps, canonical searchable fields, reconciliation and audit.
- **NATS JetStream** — durable processing messages with deduplication.
- **Filesystem/S3-compatible storage** — immutable originals and generated artifacts.

## Complete setup guide

For prerequisites, service wiring, ports, startup, health checks, API smoke tests, ModernBERT setup, logs, reset procedures and troubleshooting, see:

`docs/setup/local-development.md`

## Run the full local MVP

```bash
cp .env.example .env
docker compose up -d --build
```

The Compose stack starts:

```text
postgres
migrate
nats
ai-engine
api
orchestrator
recon-worker
```

Check readiness:

```bash
curl http://localhost:8080/health/ready
```

The API is available at `http://localhost:8080` and the AI engine at `http://localhost:8000`.

Stop the stack:

```bash
docker compose down
```

Or use:

```bash
make up
make logs
make down
```

## Supported financial extraction

The current dynamic extraction router supports:

- `invoice` — existing invoice fields/line items; successful documents become `READY_FOR_RECONCILIATION`
- `supplier_statement` — supplier/date/currency/balances plus transaction rows; successful documents become `COMPLETED`
- `bank_statement` — institution/account/period/currency/balances plus transaction rows; successful documents become `COMPLETED`

Statements use the same OCR and RapidTable outputs already produced by the pipeline. Key fields retain OCR page/block/bounding-box evidence. Other classified document types remain safely routed to review until a schema is implemented.

## Adaptive layout memory

Validated financial documents generate a deterministic layout fingerprint from page orientation/aspect ratio, normalized anchor positions and table-header signatures. The runtime stores these profiles in PostgreSQL:

- first successful unseen layout → `CANDIDATE`
- second successful observation of the same fingerprint → `ACTIVE`
- only `ACTIVE` profiles may influence extraction
- active profiles can recover fields by learned normalized regions when a supplier changes a label but keeps the layout
- portrait/landscape and resolution changes are handled through normalized coordinates
- RapidTable cell boxes and logic points are preserved for future complex-table handling

The hot path does not use a vector database or an LLM for layout retrieval. Profile matching is deterministic and bounded. Obsidian is not part of the runtime path; it remains a possible future human-readable import/export layer over the PostgreSQL registry.

## Local document classification

The hot path is a cascade:

```text
explicit type
→ deterministic rules
→ ModernBERT ONNX only when rules are uncertain
→ unknown/review when confidence is still insufficient
```

Rules are enabled by default and require no additional model download. To install the optional local ModernBERT INT8 fallback:

```bash
make model-modernbert
```

Then enable it:

```bash
DOCUMENT_CLASSIFIER_BACKEND=modernbert docker compose up -d --build
```

The model is kept outside Git and mounted read-only at `/models`. AI readiness fails if `modernbert` is explicitly enabled but the model cannot be loaded. Classification is capped at three seconds by the Go orchestrator; a timeout becomes `unknown` and routes to review instead of blocking the pipeline.

Benchmark the local classifier after installing the model:

```bash
python benchmarks/classification_latency.py --backend modernbert --provider cpu
```

The default ModernBERT adapter uses the INT8 ONNX graph with a 256-token cap to prioritize latency. Common high-confidence invoices and purchase orders remain on the deterministic path and never invoke the model.

## Run tests

Component tests:

```bash
make test
```

Full API-level smoke after the Compose stack is ready:

```bash
pip install "requests>=2.32,<3" "reportlab>=4.2,<5"
make e2e
```

The E2E smoke validates invoice → ERP reconciliation, supplier-statement auto-routing, and adaptive layout learning. It observes a landscape supplier layout twice, activates the profile, then verifies that a third document with a changed balance label is recovered from the learned normalized region.

## Reliability model

- immutable original documents
- unique `run_id` per processing attempt
- DB-backed job steps and attempt history
- idempotent document version creation per run
- JetStream message IDs for publisher-side deduplication
- worker progress heartbeats during long processing
- transactional outbox for document and reconciliation queue publication
- canonical fields, line items, validation results, OCR provenance and document-classification provenance persisted in PostgreSQL
- local and S3-compatible artifact reads
- resumable SSE status streams
- deterministic validation before reconciliation

See [docs/architecture/document-intelligence-core-guide.md](docs/architecture/document-intelligence-core-guide.md).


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

## U2 public page completion source — 2026-12-03
Owner requested completion of Public Website Pages. Baseline 70f9eaa with [successful CI 47119421228](https://github.com/jahla2/rpd-docs/actions/runs/47119421228); prior complete suite 54 unit + 196 browser tests. Benchmarks and Trust verified. Added dedicated Blog with three original editorial-preview guides and topic/empty-state filtering, article detail routes and 404; Changelog with four actual source commits and CI references (no invented releases); Status with unknown/unmonitored state and unavailable incident history (no fabricated uptime); Terms/Privacy unapproved legal review outlines; login/signup/reset fixed read-only synthetic account fields with ready/error/loading/local-result/reset states, no real credentials or submission. Registered all public preview routes as implemented, preserved workspace 404, shared layout and noindex, expanded six-width layout, axe, screenshots, link/anchor, reload, unknown-route and no-write tests. No new dependencies or backend/deployment changes. U2.05–07 implementation present, new CI pending; U2.08 requires full regression and owner/manual acceptance, U0.04 and U1.17 remain open. Checklist stays 23/50 (46%) until verified. Legal/editorial review and live service/auth remain later gates.

## U2 automated closure and U3.01 workspace shell — 2026-12-04
Owner explicitly requested recording successful public-page CI and proceeding with U3.01 while preserving outstanding manual gates. Source d76e22f [Web CI 47124639591](https://github.com/jahla2/rpd-docs/actions/runs/47124639591) passed all steps: 56 unit, 236 production browser and 11 development browser tests (303 total). Close U2.05, U2.06 and U2.07 at preview implementation/automated verification level; legal/editorial approval, real authentication and monitoring remain pending. U2.08, U0.04 and U1.17 remain open for owner visual approval, actual 200% browser zoom and manual assistive technology. U3.01 source adds the local-only /app shell, 240/64px desktop sidebar, mobile native dialog, grouped module navigation, breadcrumb, workspace selector, local page search, notification/account/upload-unavailable dialogs and clearly planned module destinations; /docs links to public API docs. Production /app and descendants still fail closed with 404, unknown development paths 404, no credentials, files or API writes. Reuse shared React components, tokens and existing package lock. Added two unit and nine development browser tests plus expanded production guard coverage. New CI pending; U3.01 remains unchecked until verified. U3.02 overview data and U3.03 acceptance next; no real backend or deployment changes. Authoritative roadmap 26/50 (52%), U2 7/8 (87.5%).

## U3.02 Dashboard Overview — 2026-12-04
Owner requested next UI task. Workspace shell source 516848c [CI 47201888430](https://github.com/jahla2/rpd-docs/actions/runs/47201888430) passed dependency, token, lint, typecheck, unit and build steps; full browser regression was still running when inspected. Preserve production workspace 404 and all manual acceptance gates. Add local dashboard at /app with two frozen synthetic workspace datasets, fixed sample period ending 2026-12-03, 7/30-day filters, derived document/completed/review/processing KPIs, volume chart with keyboard-accessible data table, status breakdown, sample page usage, recent documents and jobs, quick links and loading/empty/error/permission/offline recovery states. Metrics are derived consistently from the same source records, not measured accuracy/uptime/billing. Workspace selector drives dataset context; no file, credentials or live API. Added two unit tests and eight development browser tests plus reused six-width shell coverage. No dependency/backend/deployment changes. New CI pending; U3.01 and U3.02 remain unchecked until verified; 26/50 (52%) authoritative checklist. U3.03 final shell/dashboard acceptance next. U0.04/U1.17/U2.08 manual gates remain open.

## U3.01–02 verified; U3.03 acceptance preparation — 2026-12-04
Owner requested verification record and U3.03 checks without waiving manual approvals. Source 41a13a5 [Web CI 47202701556](https://github.com/jahla2/rpd-docs/actions/runs/47202701556) passed 60 unit, 236 production browser and 28 development browser tests (324 total), including shell accessibility correction, all desktop module routes and dashboard consistency. Close U3.01 and U3.02 at source/automated verification level. Downloaded [artifact 15773587511](https://github.com/jahla2/rpd-docs/actions/runs/47202701556/artifacts/15773587511) and inspected actual desktop 1440px, mobile 390px and mobile drawer screenshots. No apparent page-wide overflow, drawer focus visible, but chart/status content shrink-wrapped and desktop filters stacked; refine chart width and proportional bar plot, side-by-side desktop filters and route-navigation focus. Add six development browser tests for full-width chart, correct proportional bar heights, 30-day accessible table, four reflow/landscape widths, all mobile navigation/history/reload, drawer axe and keyboard entry/focus, and expand production fail-closed tests to all workspace destinations. New CI and screenshot inspection pending. U3.03 remains open until accepted; U0.04/U1.17/U2.08 owner visual approval, actual 200% browser zoom and manual keyboard/screen-reader tests remain outstanding. 28/50 (56%) checked, U3 2/3. No real data, backend, new dependencies or deployment. Next after U3.03: U4.01 Documents and Upload.

## U4.01 Documents & Upload source — 2026-12-04
Owner requested continuation. U3.03 acceptance CI 47206050924 passed dependency/token/lint/typecheck/unit/build steps; browser results still running when checked. Preserve U3.03 and all earlier manual acceptance gates. Implement /app/documents with two isolated synthetic workspace sessions copied from dashboard fixtures, search/status/type filters, paginated accessible table, per-record progress and error, metadata selection, local guarded advance/cancel/reprocess, reset, and loading/empty/error/permission/offline states. Batch dialog uses fixed fictional metadata only, blocks duplicate sample source, unsupported format and illustrative oversize, queues valid records in memory, no file input, real hashing, upload, persistence or billing. Overview remains an explicitly fixed snapshot; local edits reset on workspace switch/reload. Studio remains U4.02; metadata selection is not a live viewer. Added three unit and nine development browser tests; adapted existing module route assertion to real library and updated topbar preview. Production 404 preserved. New CI pending; U4.01 unchecked, U3.03 not waived. 28/50 (56%) verified until further evidence. No new dependencies/backend/deployment.

## U3.03 automated acceptance verified — 2026-12-04
Source 13c09c8 passed [Web CI 47206050924](https://github.com/jahla2/rpd-docs/actions/runs/47206050924): 60 unit, 236 production browser, 34 development browser tests (330 total), including proportional chart and reflow, all mobile navigation, history, keyboard focus, axe and production fail-closed checks. Automated U3.03 checks complete; final screenshot review of the refined layout and manual owner acceptance remain outstanding, so U3.03 stays unchecked. Earlier U0.04/U1.17/U2.08 manual gates unchanged. Owner requested continuation; U4.01 source a3fd746 pushed, its new [CI 47206843883](https://github.com/jahla2/rpd-docs/actions/runs/47206843883) pending. Authoritative 28/50 (56%). No live processing, auth or release authorization.

## U4.01 verified; U4.02 Document Studio source — 2026-12-04
Owner requested Studio implementation. Documents source a3fd746 [CI 47206843883](https://github.com/jahla2/rpd-docs/actions/runs/47206843883) passed 63 unit, 236 production and 43 development browser tests (342 total); documentation head 331ef02 CI 47206941887 also successful. Close U4.01 at automated implementation level. Add development-only /app/documents/:id for registered original fixtures with selected workspace restriction, library metadata link, synthetic SVG page preview (no PDF bytes), page navigation, zoom/rotate, desktop adjustable viewer width, stacked smaller widths, field and table-cell source highlights, eight result tabs, null/no-evidence handling, local evidence validation, reason-required review versions, simulated conflict/reload/reset. Source records are immutable; queued/processing/failed originals expose no result. Newly queued batch metadata has no source preview; Studio opens original snapshot, not transient library edits. No OCR/model/API calls or financial approval. Three unit and nine development browser tests added, production route guards expanded. U4.02 unchecked pending new CI and screenshot review. U3.03 automated verified but manual acceptance open, U0.04/U1.17/U2.08 unchanged. Authoritative 29/50 (58%) checked. Next U4.03 Extraction Runs after verification. No dependencies/backend/deployment changes.

## U4.03 Extraction Runs source — 2026-12-04
Owner requested Extraction Runs. U4.02 source 0ba912a [CI 47208311155](https://github.com/jahla2/rpd-docs/actions/runs/47208311155) failed at ESLint due to unescaped apostrophe in DocumentsPage; subsequent checks skipped. Correct JSX text and unused Studio import. Implement /app/extractions with workspace-local original sample documents, compatible versioned schema selection, auto/fast/standard/high effort descriptions, batch queue, duplicate active run guard, manually advanced stages, illustrative failure/retry/cancel, status/search/pagination, result versions and same-document/schema field comparison, source Studio link, loading/empty/error/permission/offline states. Results are deterministic fixture projections, always review-required, not actual extraction, measured performance or approved output. Studio remains original snapshot; transient runs reset on workspace switch/reload. Three unit and eight development browser tests added. New CI pending; both U4.02 and U4.03 remain unchecked until verified. U0.04/U1.17/U2.08/U3.03 manual gates unchanged. Authoritative 29/50 (58%). No new dependencies/backend/deployment. Next U4.04 Schema Studio after regression verification.

## U4.04 Schema Studio source — 2026-12-04
Owner requested Schema Studio. Prior source 44846ab [CI 47209135745](https://github.com/jahla2/rpd-docs/actions/runs/47209135745) cleared dependency/token/lint/typecheck/unit/build; browser regression was running when inspected. Add /app/schemas nested field tree, manual and fixed sample template drafts, explicitly illustrative optional AI suggestion, field types, requiredness, source mappings, instructions/examples, deterministic two-sample projection, null/required/type and tree validation, draft JSON, version diff, explicit confirmation and current passing test requirement for immutable local publication, reset and preview recovery states. Metadata instructions/examples do not run models or supply missing source values; local published versions do not activate real schemas or change Extraction Runs fixed templates. Workspace switch/reload resets session. Three unit and eight development browser tests, updated dashboard navigation assertion. No dependency/backend/deployment changes. U4.02–04 remain unchecked until complete CI evidence; 29/50 (58%) verified. U0.04/U1.17/U2.08/U3.03 manual gates remain open. Next U4.05 Classification and Split/Merge after regression verification.

## U4.02 and U4.03 automated verification recorded — 2026-12-04
Source 44846ab [Web CI 47209135745](https://github.com/jahla2/rpd-docs/actions/runs/47209135745) passed all steps: 69 unit tests, 236 production browser tests and 60 development browser tests (365 total). Document Studio lint correction and both Studio and Extraction Runs regressions passed; close U4.02 and U4.03 at source/automated implementation level. Actual owner/manual acceptance remains outstanding; no claim of live PDF/OCR or financial approval. Schema Studio source 51a0f76 [CI 47209884107](https://github.com/jahla2/rpd-docs/actions/runs/47209884107) in progress, U4.04 stays unchecked. Authoritative 31/50 (62%); U4 3/10 verified. U0.04/U1.17/U2.08/U3.03 remain open. No backend, dependencies, or deployment changes.

## U4.05 Classification and Split/Merge source — 2026-12-04
Owner requested both U4.05 routes. Schema Studio CI 47209884107 passed dependency/token/lint/typecheck/unit/build; browser checks were running when inspected. Add /app/classes editable two-marker rules, fixed sample matrix, custom class and evidence highlights, conservative unknown/conflicting/unconfigured routes, reason-required correction audit and recovery states. Add /app/split-merge workspace-scoped original sample packets, source boundary suggestions, editable contiguous full-coverage ranges, page thumbnails, merge page reordering, exact lineage validation, explicit confirmation and local plan history. Fixed classification examples are separate from original workspace document snapshots; no model confidence claims or actual OCR/PDF bytes, files, approval or server writes. Sessions reset on workspace change/reload. Three unit and fifteen development browser tests, six widths for each route, screenshot and axe coverage. Production workspace remains 404. U4.04 and U4.05 unchecked pending full CI verification; 31/50 (62%) baseline. Manual acceptance U0.04/U1.17/U2.08/U3.03 unchanged. No backend/dependency/deployment changes. Next U4.06 Workflows and Review Inbox.

## U4.04 verified — 2026-12-04
Schema Studio source 51a0f76 [Web CI 47209884107](https://github.com/jahla2/rpd-docs/actions/runs/47209884107) passed all steps: 72 unit, 236 production browser and 68 development browser tests (376 total). Close U4.04 at source/automated implementation level; no actual schema activation or AI calls. U4.05 source c931d81 [CI 47211293357](https://github.com/jahla2/rpd-docs/actions/runs/47211293357) in progress; remains unchecked. Authoritative checklist 32/50 (64%), U4 4/10. Manual acceptance gates U0.04/U1.17/U2.08/U3.03 remain open. Actual new screenshot review pending. No production release or backend integration.

## U4.06 Workflows and Review Inbox source — 2026-12-04
Owner requested U4.06. U4.05 source c931d81 [CI 47211293357](https://github.com/jahla2/rpd-docs/actions/runs/47211293357) cleared dependencies/tokens/lint/typecheck/unit/build; browser checks running at inspection. Add /app/workflows ordered step editor with fixed mandatory evidence and human-review gates, optional split, supported class-to-schema mappings, destination/format preview, deterministic recognized/mismatch/unknown dry runs, stale-test and explicit confirmation gates, immutable local versions. Unknown and unsupported routes never extract; all delivery/reconciliation remains blocked pending human review. Add /app/reviews workspace-isolated original fixture issues, search/status/severity/assignee filters, next/previous issue, source page/bbox and Studio link, reason-required correction matching immutable evidence, acceptance only of corrected source values, rejection, optimistic revision conflict/reload, audit and recovery states. Review resolves only a sample field issue; no financial approval. Dry runs and review fixtures are separate sessions, no live jobs or persistence, no cross-module state transfer; reset on reload/workspace switch. Three unit and fifteen browser tests added, six widths for each route, screenshots and axe. Production workspace 404 remains. U4.05/06 unchecked until CI verification; 32/50 (64%) baseline. Manual gates U0.04/U1.17/U2.08/U3.03 unchanged. No backend/dependency/deployment changes. Next U4.07 ERP and Reconciliation.

## U4.05 automated verification recorded — 2026-12-04
Source c931d81 [Web CI 47211293357](https://github.com/jahla2/rpd-docs/actions/runs/47211293357) passed all steps: 75 unit, 236 production browser, 83 development browser tests (394 total). Close U4.05 at source/automated verification level. U4.06 source affdccd [CI 47212271869](https://github.com/jahla2/rpd-docs/actions/runs/47212271869) in progress; remains unchecked. Authoritative 33/50 (66%), U4 5/10. Manual acceptance U0.04/U1.17/U2.08/U3.03 and current screenshot review remain outstanding. No actual PDF processing, workflow execution, financial approval or release.


## U4.06 automated verification and U4.07 finance source — 2026-12-04
U4.06 source affdccd passed [Web CI 47212271869](https://github.com/jahla2/rpd-docs/actions/runs/47212271869): unit/lint/typecheck/build and 236 production + 98 development browser tests passed. Close U4.06 at automated implementation level. Authoritative checklist 34/50 (68%), U4 6/10. U4.07 adds development-only /app/datasets, /app/reconciliation and /app/exports: fixed fictional CSV/XLSX rows with required unique mapping, duplicate/decimal/date validation and local import history; exact supplier/reference and integer-cent currency-aware reconciliation, ambiguous/unmatched/conflict evidence, stale-run and reason-required local decision controls; pre-approved immutable fixture export versions, ordered columns, JSON/CSV text and XLSX worksheet preview, confirmation and local history. No actual imports, financial approval, binary export, downloads or API writes. Independent sessions reset on workspace switch/reload. Three unit and 21 development browser tests added; six widths and 390/1440 screenshots/axe. Existing navigation and production fail-closed guard retained. U4.07 unchecked until CI and evidence. U0.04/U1.17/U2.08/U3.03 manual gates remain open. Prior backend CI 47212494734 Go dependency checksum network error; no security bypass or backend changes. Next U4.08 after verification.


### U4.07 typecheck correction
[Web CI 47214135270](https://github.com/jahla2/rpd-docs/actions/runs/47214135270) passed dependency resolution, token validation and lint but failed strict TypeScript on two dynamically constructed DataTable column callbacks (row inferred as unknown). Explicitly type raw and export table rows; no test weakening or dependency changes. U4.06 baseline: 78 unit, 236 production browser and 98 development browser tests passed (412 total). U4.07 remains unchecked pending fresh CI and screenshot review; 34/50 (68%) checked.

## U4.07 automated verification and finance screenshot review — 2026-12-04
Owner requested ERP Datasets, Reconciliation and Exports. Latest branch already contained the three implemented routes; preserved existing source rather than duplicate it. Finance type correction source 6b14e211 [Web CI 47214355890](https://github.com/jahla2/rpd-docs/actions/runs/47214355890) passed dependency installation, lock record, token validation, lint, strict typecheck, 81 unit tests, production build, Chromium and 236 production + 119 development browser tests (436 total, zero failures). Downloaded [artifact 15778572909](https://github.com/jahla2/rpd-docs/actions/runs/47214355890/artifacts/15778572909) and inspected actual initial-state desktop 1440px and mobile 390px screenshots for all three routes. Layout and labels consistent, wide tables contained with scroll guidance, no apparent page-wide overflow; populated reconciliation and error/recovery states verified by automation, not separately visually inspected. Source review confirms required unique header mapping, amount/date validation, integer-cent tolerance, conservative duplicate/currency conflict and unmatched handling, reason-required local decisions, stale-run gate, approved-fixture-only exports with explicit confirmation and ordered columns. Local versions are independent fixed/synthetic sessions; no actual CSV/XLSX parsing, binary export, live ERP connection, cross-module persistence, financial approval or delivery. Close U4.07 at source/automated implementation level. Authoritative 35/50 (70% of checklist), U4 7/10. U0.04/U1.17/U2.08/U3.03 manual acceptance gates remain open, U4.10 full acceptance pending. Previous backend CI 47212494734 dependency checksum network failure remains separately unverified; no backend change or bypass. Next U4.08 API Keys, Webhooks, Activity & Jobs. No production deployment or new dependency.

## U4.08 Developer Tools source — 2026-12-04
Owner requested API Keys, Webhooks, Activity & Jobs preserving gates. Previous U4.07 verified 436 tests; 35/50 checked. Add development-only /app/api-keys, /app/webhooks and /app/jobs with existing shell and source-audited /docs link. Key metadata uses exact seeded ADMIN/OPERATOR/REVIEWER/READER permissions from database/migrations/0010_security.sql, fixed names/expiration, masked non-issued credentials, confirmation, local rotation generation and terminal revocation; no token generation or secret input. Existing API reference exposes create/list/revoke only, rotation remains future preview. Webhooks fixed reserved .invalid endpoints, explicit illustrative events, enable/disable, simulated 200/503 delivery and guarded retry, signature contract placeholder only; no URL input, network, signature or secrets. Jobs original workspace snapshot IDs, status/search, attempt/stage timeline, fictional millisecond offsets, confirmed cancel/retry/manual advance with review terminal state, Studio and docs links. Sessions independent and reset on workspace switch/reload. Add three unit and 21 development browser tests, six widths per route, 390/1440 screenshots/axe, action regressions and no request assertions. No backend/dependency/deployment changes. U4.08 unchecked until CI and screenshot evidence. U0.04/U1.17/U2.08/U3.03 manual gates unchanged; earlier backend dependency-network failure remains separately unresolved. Next U4.09 Workspace Management.

### U4.08 strict job event typing
Initial [CI 47217100895](https://github.com/jahla2/rpd-docs/actions/runs/47217100895) passed dependency, token and lint steps but failed TypeScript TS2769 on inferred job-event literal types during concatenation of failure events. Explicitly type the event projection with Job.events element type; preserve all test and production-route guards. Independent webhook delivery chain correction is included. Finance documentation CI 47215889277 passed. U4.08 remains unchecked pending full fresh CI and screenshot verification; 35/50 checked. Manual acceptance unchanged.

## U4.09 Workspace Management source — 2026-12-04
Owner requested U4.09 and U4.08 verification with all gates preserved. U4.08 corrected source 10f6c24 [CI 47217371801](https://github.com/jahla2/rpd-docs/actions/runs/47217371801) passed dependency/token/lint/typecheck/unit/build; browser checks were running at inspection. Add development-only /app/billing, /app/members and /app/settings. Billing: fictional ledger derived from original completed/review sample documents, unique operation IDs, duplicate retry projection, illustrative quotas and unit estimator, pagination and invoices/plan placeholder with no price, charge or real entitlement. Members: existing seeded role matrix, simulated acting role, fixed fictional invitations, local membership activation/change/removal, last-active-admin guard, reason and confirmation for mutations, local audit. Settings: fixed workspace/environment, timezone, retention and self-host model proposals, simulated admin guard, reason/confirmation, filtered local audit and confirmed local-only reset retaining audit event. No real permissions, accounts, secrets, email, billing, policy/model activation or deletion. Sessions isolated by workspace and reset on reload; audits independent, not central or tamper-proof. Three unit and 21 development browser tests, six widths per route with mobile/desktop screenshot and axe coverage. No new dependencies/backend/deployment; production workspace remains fail-closed. U4.08 and U4.09 unchecked pending complete CI/screenshot verification. 35/50 (70%) verified baseline. U0.04/U1.17/U2.08/U3.03 remain open. Next U4.10 application acceptance; earlier backend network failure separately unresolved.

### U4.08 regression follow-up and U4.09 source verification pending
[CI 47217371801](https://github.com/jahla2/rpd-docs/actions/runs/47217371801) passed 84 unit and 236 production browser tests, but 138/140 development tests passed. Key lifecycle locator matched both select and confirmation checkbox; use exact accessible label while preserving all rotation/revocation assertions. Shared showcase keyboard test lost focus after native dialog close; guard delayed onClose focus restoration so it cannot steal focus already moved to a different control, explicitly assert Fields tab focus before ArrowRight. This addresses a possible focus race; fresh CI required to establish resolution. Also use exact membership action label in new U4.09 test. U4.09 source bb3a9ca [CI 47218491892](https://github.com/jahla2/rpd-docs/actions/runs/47218491892) initially in progress. Both U4.08/U4.09 remain unchecked; 35/50 verified. All manual acceptance and production restrictions preserved.

## U4.10 consolidated application acceptance preparation — 2026-12-04
Owner requested full application acceptance, U4.08/U4.09 verification and screenshot inspection, preserving manual gates. All 17 registered workspace destinations and original Studio route have source implementations. Add 38 consolidated browser tests: 18 screens at 720×450 and 844×390, real content/preview boundary, no sensitive inputs, labeled table containment, reduced motion, axe, keyboard drawer focus, screenshots, errors and no API writes; cross-module workspace switches and independent review/reconciliation/export gates. Preserve existing six-width and production 404 suites. Update stale dashboard quick-action wording; no feature/backend/dependency/deployment changes. New [application acceptance record](https://github.com/jahla2/rpd-docs/blob/feat/mvp-foundation/docs/ui/application-acceptance.md) documents manual checklist and local procedure. Corrected U4.08/09 CI 47218669745 pre-browser steps passed; full results and screenshot inspection pending at this checkpoint. U4.08/09/10 remain open; 35/50 checked. U0.04/U1.17/U2.08/U3.03 and U4.10 require owner/manual evidence; no live integration or release authorization inferred.

## U4.08–09 regression and screenshot evidence — 2026-12-04
Corrected source 5ef69da [CI 47218669745](https://github.com/jahla2/rpd-docs/actions/runs/47218669745) passed 87 unit, 236/236 production browser, 159/161 development browser tests (482 passed, two failed); all U4.08 cases and prior showcase keyboard regression passed. Both U4.09 failures were test assertions: rendered innerText whitespace versus textContent, and a locator matching visible audit status plus hidden invitation-dialog status. Compare using innerText, scope to accessible status and explicitly verify the last administrator remains active. Cross-module review baseline uses same rendered-text comparison. Downloaded [actual artifact 15781141291](https://github.com/jahla2/rpd-docs/actions/runs/47218669745/artifacts/15781141291); inspected initial portions of 36 actual screenshots (18 screens at 390/1440) via contact sheets. Consistent headings, preview warnings, stacked mobile fields and contained tables visible; mobile header/notice consumes substantial vertical space (polish item, not waived). Not every below-fold or interaction state visually reviewed. Full suite failed; preserve U4.08/09/10 as open pending complete corrected regression. U4.10 new source cee1738 CI 47219581881 in progress at inspection. 35/50 checked. Actual 200% browser zoom, manual keyboard/screen-reader and owner approvals remain open; no production/backend integration.

## Final UI polish source — 2026-12-04
Owner requested polish and acceptance, with manual gates intact. Reopened baseline CI artifact 15781141291 and inspected actual Studio 390/1440, shell 390, review audit, schema diff and key-dialog screenshots; baseline showed excessive mobile header/notice space and source panel stretching alongside long results. Compact mobile shell and notices while retaining warnings/44px controls; use distinct decorative original SVG navigation glyphs with unchanged accessible labels; refine table padding, stripes, focus and numeric readability; align Studio panels at start, add previous/next, fit-page, focusable source/result jump controls, mobile evidence navigation and canvas-local selected-region scrolling. Preserve immutable evidence, local-only behavior, route guards and existing tests. Add five targeted browser tests with populated reconciliation, error/empty state screenshots, mobile/desktop Studio and axe. Previous CI 47220135431 passed pre-browser steps, full results not yet available when checked. New CI and updated screenshot review pending; no checklist changes without evidence. U0.04/U1.17/U2.08/U3.03/U4.10 owner/manual gates remain open. No new dependencies, backend changes or deployment.

## U4.08 and U4.09 verified; final polish acceptance open — 2026-12-04
Source b1fd743 [CI 47220135431](https://github.com/jahla2/rpd-docs/actions/runs/47220135431) succeeded: 87 unit, 236 production browser, 199 development browser tests (522 total), zero failures; dependency/token/lint/typecheck/build gates passed. All earlier Developer Tools/Workspace Management regressions and 38 consolidated application acceptance tests passed. Downloaded [artifact 15781177566](https://github.com/jahla2/rpd-docs/actions/runs/47220135431/artifacts/15781177566); inspected initial portions of 36 actual reflow/landscape screenshots for all 18 screens (720×450, 844×390) and four interaction captures (review audit, key dialog, merged lineage, invitation). Confirmed consistent initial layouts and explicit local-only boundaries; tall mobile notices and long stacked views remain polish targets. Close U4.08 and U4.09 at automated source level. Source a0f1654 adds final shell, navigation glyph, table and Studio improvements; [CI 47221517672](https://github.com/jahla2/rpd-docs/actions/runs/47221517672) pending at inspection, updated polish screenshots not yet available. U4.10 remains open for new regression, visual review, actual browser zoom/keyboard/assistive technology and explicit owner acceptance. Authoritative 37/50 overall (74%), 37/42 UI (88.1%), U4 9/10. Five manual gates U0.04/U1.17/U2.08/U3.03/U4.10 unchanged; no live integration, new dependencies or deployment. Earlier backend dependency-network failure separately unresolved.

## Platform admin preview
Development-only `/admin` is separate from `/app`. See [portal design](docs/ui/admin-portal.md) and [admin acceptance checklist](docs/ui/admin-portal-checklist.md). Synthetic records only; no production access or real administrative operations.

## Unified local development (synthetic only)
Start the separate unified Docker project with `python scripts/dev/unified.py up`. See [unified local setup](docs/security/unified-local.md) for ports, generated credentials, sample user membership, checks and limitations. The original Compose stack remains available. PostgreSQL 16 is retained for processing, identity and restricted preview. This is not a production deployment; actual authenticated uploads and worker isolation remain pending.
