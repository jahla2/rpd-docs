# Master implementation plan — Adaptive Document Intelligence V2

## Security, privacy and compliance track — 2026-12-04
Owner authorized creation of the internal [security program](../security/README.md) and separate [SEC-01–18 checklist](../security/implementation-checklist.md). Current baseline 0/18 fully verified; partial protections retained. This does not alter U0–U6 (37/50) or M0–M6 status. UI-first and all manual gates remain. SEC-02–05 block live integration at U5.01/M0; subsequent SEC controls gate affected features and [production release](../security/production-security-gates.md). No security control implemented or legal agreement approved by this documentation-only change. No deployment authorization.

Date: 2026-12-03 | Proposed, pending engineering implementation
Baseline: feat/mvp-foundation @ 855ad88029672e6ba53cb943b06b1604bba0b1e5; PR #1 draft; prior CI 7/7 passed. Existing [core guide](../architecture/document-intelligence-core-guide.md) remains authoritative for implemented MVP and its outstanding production hardening. This plan extends it rather than replacing completed work. See [research](../research/docupipe-functional-analysis.md), [architecture](../architecture/adaptive-document-intelligence-v2.md), [API](../api/adaptive-extraction-api.md), [benchmark](../benchmarks/adaptive-extraction-evaluation.md).

## Objectives and sequencing
**Owner decision 2026-12-03: UI-first.** Follow [React UI implementation checklist U0–U6](../ui/implementation-plan.md) before new backend functionality. Complete U0–U4 (foundation, landing, public pages, dashboard and module UI) before resuming M0 at U5. Preserve every backend requirement and quality gate below; existing regression tests and explicitly approved urgent maintenance are not deferred. No production exposure or live processing until applicable gates pass.

Preserve fast deterministic path, financial correctness, local deployment and tenant isolation. Implement DocuPipe-inspired behavior independently; no proprietary source copying. Do not optimize without baseline. P0 foundational/correctness, P1 table/workflow completion, P2 feedback/product expansion. No fixed dates or unsupported percentage-complete estimates. Each milestone must have tests, docs, reproducible artifacts, reviewable commits and rollback/feature flag.

### M0 — Baseline and safety gates (P0)
- [ ] Snapshot baseline config/model digests and CI; capture existing stage metrics on representative private PDFs.
- [ ] Produce approved expected labels for Redwood, Coastline, AtlasVerify, CedarPoint, Pacific Crest (if available); baseline deterministic and isolated model tiers.
- [ ] Integrate DocuBench adapter, pin revision, check per-document licenses and reproduce scorer baseline; start financial subset, then expand.
- [ ] Add field-removal evidence/semantic validation and required/optional field preservation; remove unsupported patches.
- [ ] Replace error-count-only acceptance with rule identity/severity comparison; preserve safe partial correction as review-required.
- [ ] Rank candidate proposals by deterministic improvement, grounding and non-regression; do not reward change count.
- [ ] Add tests for malicious document instructions, cross-tenant evidence, hallucinated removals and newly introduced errors.
Exit: baseline reports or explicit environment/data blocker; all existing regression tests pass, unsafe updates/removals rejected. Affected reviewer, Go validation/worker, benchmarks, tests. Do not merge draft PR until agreed gates and real fixtures pass.

### M1 — Universal document representation (P0)
- [ ] Audit existing layout/OCR/table contracts and reuse artifacts.
- [ ] Implement stable evidence IDs, coordinate transforms, spatial text, Markdown, sections, reading order, table/cell evidence index.
- [ ] Implement XY-cut/column-aware reconstruction, label proximity, multiline cells and repeated header/footer detection.
- [ ] Persist immutable artifacts with versioning and tenant scoping; no unnecessary full OCR or rendering.
- [ ] Test mixed layout, rotation, RTL/CJK, scanned/searchable and table continuation.
Exit: reproducible UDR and source coordinates, no baseline regression; benchmark artifact size/latency.

### M2 — Dynamic schemas (P0)
- [ ] Define versioned schema registry and safe compiler for primitives, nested objects, arrays, descriptions, examples, enum/date and explicit null handling.
- [ ] Separate extraction shape, guidelines, business-required fields, defaults and validation rules; deterministic decimal handling.
- [ ] Add schema resolver using explicit ID, classification, workflow, tenant layout; maintain canonical financial adapters.
- [ ] Add dynamic structured output, validation, schema API and compatibility tests; enforce size/depth/remote ref restrictions.
Exit: extract an unseen schema without a hardcoded extractor; missing values remain explicit, legacy flows stay green.

### M3 — Adaptive LangGraph V2 (P0)
- [ ] Add complexity scoring and fast/standard/high/human route with observable reasons.
- [ ] Add cursor planner, read-only tools, region extraction, bounded repair and previous-page state.
- [ ] Persist idempotent checkpoints, consumed/unresolved spans and accumulated records outside prompt; safe resume/cancel.
- [ ] Add GLM region visual check, Ministral primary and optional Qwen fallback; explicit Go-to-agent repair within budget.
- [ ] Enforce global/per-region time/token/tool/retry budgets, tenant isolation and untrusted OCR handling; prevent infinite loops.
- [ ] Ground every update/removal/cell, fill actual bboxes and reject unsupported results.
Exit: end-to-end live model tests on real fixtures and held-out complex docs; correct coverage, no invented records, trace + latency metrics, no regression of fast path.

### M4 — Cross-page financial correctness (P1)
- [ ] Add cross-page table merge, semantic header mapping, repeated header removal, multiline continuation and source-span dedup.
- [ ] Add separate transaction-column proposals, preserve legitimate identical rows.
- [ ] Add row/cell completeness, missing/extra row detection and configurable debit/credit balance rules.
- [ ] Validate amounts/dates/currency and preserve original evidence; route inconsistent results to review.
- [ ] Expand private golden set and compare each strategy; calibrate confidence on held-out data.
Exit: row recall/column/cell accuracy and financial gates measured; unresolved discrepancies never silently approved.

### M5 — Product and workflow layer (P1/P2)
- [ ] Add semantic split and classify/route workflows; unknown route, pinned versions and retry safety.
- [ ] Add Schema Studio draft/test/activate, user examples, optional AI schema generation.
- [ ] Add visual field/cell review, correction audit, canonical versioning and UI jump-to-page.
- [ ] Add extraction/job API, SSE, signed webhooks/outbox delivery, existing export and ERP integration.
- [ ] Add feedback-driven schema improvement with regression/holdout gate, owner approval and rollback.
Exit: complete upload → schema/workflow → extraction → evidence review → approved canonical → reconciliation/export; reliable delivery and backward compatibility.

### M6 — Production readiness (P1 before exposure; ongoing)
- [ ] Run cold/warm p50/p95/p99, sequential/concurrent load, CPU/GPU/VRAM tests and model eviction profiling.
- [ ] Verify representative unseen corpus, precision/recall, evidence coverage, review rate, confidence intervals and error acceptance.
- [ ] Retention, backup/restore, disaster recovery, secrets/key rotation, RBAC, tenant isolation, external security review and penetration testing.
- [ ] Version model/prompt/schema/pipeline contracts, document deploy/rollback and operational runbooks.
Exit: agreed quality and latency targets supported by measured reports; production approval separate from merge. Remaining original MVP checklist items still apply.

## Traceability and acceptance
| Requirement | Milestone | Evidence |
|---|---|---|
| UDR and layout | M1 | golden coordinates/reading-order tests |
| Arbitrary schema | M2 | dynamic schema and legacy E2E |
| Adaptive routing / cursor | M3 | route/trace/checkpoint replay tests |
| Evidence/financial safeguards | M0/M3/M4 | unsupported patch, no-regression and rule tests |
| Cross-page rows | M4 | row recall and duplicate/continuation tests |
| Schema improvement | M5 | before/after holdout and version audit |
| Product parity | M5 | workflow/review/webhook/export E2E |
| Speed/accuracy | M0/M6 | pinned benchmark JSON and documented environment |

Proposed gates: >=97% overall field accuracy, >=99% critical financial fields and transaction row recall, >=98% table-cell/column mapping, 100% evidence coverage of accepted source fields, zero observed unsupported accepted edits/removals, >=99.9% reconciliation auto-approval precision, all regression tests passing. Targets not achieved facts; five fixtures are regression seeds only. Normal extraction goal 1–2s on simple single-page warmed workloads; measure rather than promise. Detailed metrics and latency estimates in evaluation guide.

## Coding-agent implementation brief
Act as principal document intelligence architect and senior AI engineer. Inspect current branch and existing modules before changes. Use public references in research doc. Establish reproducible measured baseline; report blockers rather than invent results. Implement UI U0–U4 first under docs/ui; at U5 implement M0 in small reviewable commits, then M1–M6 in dependency order. Extend existing Go/C++/Python/PG/NATS/Compose/Ollama/LangGraph stack, reuse OCR/table artifacts, optimize for RTX 4060 8GB only with measured providers and model budgets. Require evidence-backed typed proposals and deterministic Go validation, preserve previously valid fields and source immutability, never invent values to satisfy arithmetic or let AI approve payments. Maintain tenant scope, versioning, audit, safe tool execution, bounded retries and human review. For each milestone deliver gap analysis, affected files, tests, benchmark before/after when executable, documentation and rollback notes. No unnecessary rewrite, no unsupported accuracy/latency claims, no committing private data or credentials. Update this checklist only when implementation and tests are verified.

## UI-first product/frontend track U0–U6
The [UI plan](../ui/README.md) is authoritative. React is mandatory. U0 foundation → U1 complete landing page → U2 all public pages → U3 dashboard shell → U4 modules → U5 backend functionality and integration → U6 release. See [PRD](../product/product-requirements.md), [frontend architecture](../architecture/frontend-architecture.md), [UI roadmap](frontend-product-roadmap.md). All implementation tasks pending; no fake production capabilities.

## IAM architecture direction — 2026-12-06
Follow [ADR-001](../security/adr-001-identity-and-access-management.md), [IAM technical architecture](../security/iam-architecture.md), [RBAC policy](../security/iam-rbac-policy.md) and [IAM delivery checklist](../security/iam-implementation-plan.md) for the SEC-02–05/U5.01/M0 integration prerequisite. Keycloak selected as self-hosted IdP; Go owns app authorization and tenancy. IAM 0/28 accepted; no checklist or manual acceptance changed, no live integration or deployment authorized. Next: IAM-01 design review and remaining security evidence.
