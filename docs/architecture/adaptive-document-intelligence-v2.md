# Adaptive Document Intelligence V2 — proposed architecture

Preserve Go API/orchestrator, C++ Poppler/OpenCV preprocessing, Python RapidOCR/RapidTable, PostgreSQL, NATS JetStream, immutable filesystem/S3 storage, existing mapping, review, audit, export and ERP reconciliation. Avoid broad rewrites and unnecessary model additions. Python proposes; Go validates and owns financial acceptance. All components below are proposed unless marked existing.

## Workflow
```mermaid
flowchart TD
 A[Document + schema or workflow] --> B[Existing Go intake and queue]
 B --> C[Native PDF text or C++ preprocessing + RapidOCR]
 C --> D[Universal document representation]
 D --> E[Classify / split / resolve schema]
 E --> F[Strategy router]
 F -->|Fast| G[Deterministic extraction]
 F -->|Standard| H[Targeted schema extraction]
 F -->|High| I[Cursor graph + visual repair]
 G --> J[Merge and ground]
 H --> J
 I --> J
 J --> K[Go schema and financial validation]
 K -->|Validated| L[Canonical version]
 K -->|Repairable within budget| F
 K -->|Unresolved| M[Human review]
 M --> L
 L --> N[ERP reconciliation and export / webhook]
```
Review approval must be explicit; only accepted/corrected data may be made ready. Keep original raw values and versioned run artifacts. Unknown classification goes to review rather than forced invoice routing.

## 1. Universal Document Representation (UDR), P0
Reuse existing OCR and table artifacts. Build versioned page/section/block/token/cell IDs, native or OCR text, pixel and normalized coordinates, page dimensions/rotation transforms, reading order, spatial text, Markdown, sections, table cells, source engine/model, quality, and evidence index. Store original and derived representations by tenant/document/run. Avoid rendering/OCR twice unless a targeted repair is justified.
```text
representation/{spatial.txt,document.md,sections.json,reading_order.json,blocks.json,tables.json,evidence_index.json}
pages/page-001.png
```
Algorithms: XY-cut with column-aware ordering; detect columns using x-alignment and whitespace; cluster baselines into rows; reconstruct spatial grids; link labels to values using distance, direction, separator and header context; preserve reading-order alternatives; detect repeated headers/footers and multiline cell spans. Test RTL, CJK, rotations, skew, low-quality scans, overlapping/merged cells and searchable PDFs. Preserve coordinate transforms when cropping or rotating. Large artifacts stay in storage, not queue payloads.

## 2. Dynamic schema engine, P0
Compile versioned JSON Schema subset and separate business rules into extraction contracts. Support primitives, nested objects, arrays, descriptions, examples, enums, date format and explicit missing/null behavior. Distinguish defaults/configured/computed values from observed evidence. Reject unsupported features explicitly, cap schema depth/size/array output, disallow remote refs and arbitrary execution. Use Decimal/Go decimal-safe values for money. Resolve by explicit schema, workflow class, tenant layout profile or unknown review. Preserve current invoice and statement canonical adapters. See API design.

## 3. Strategy routing, P0
Compute complexity from page count, text availability/quality, layout ambiguity, table density, missing required fields, conflicting values and rule failures. Fast: deterministic label/alias/table extraction with evidence. Standard: bounded schema extraction for unresolved fields/regions. High: cursor-based agent with cross-page state and targeted visual repair. Human review: uncertain or budget exhausted. No AI for already grounded and valid results. Route per region when possible. Record route, reasons, model version, thresholds and latency. Never silently downgrade user-required quality.
Default existing config: AGENT_PROVIDER=disabled, AGENT_FALLBACK_ENABLED=false, AGENT_MODEL=ministral-3:8b, AGENT_FALLBACK_MODEL=qwen3.5:9b, GLM_OCR_ENABLED=true, GLM_OCR_MODEL=glm-ocr:q8_0, AGENT_NUM_CTX=8192, AGENT_MIN_CONFIDENCE=0.90, AGENT_MAX_TURNS=5, AGENT_MAX_TOOL_CALLS=8, AGENT_KEEP_ALIVE=2m, GLM_OCR_MAX_PAGES=1, GLM_OCR_NUM_CTX=4096. ModernBERT INT8 optional, default rules. These are existing defaults, not proposed full-document graph limits.

## 4. Cursor-based LangGraph, P0
Existing reactive reviewer remains behind feature flag. Introduce a separate extraction graph for schema-driven tasks:
```mermaid
flowchart TD
 A[Initialize schema and cursor] --> B[Inspect bounded region]
 B --> C[Select strategy]
 C --> D[Extract structured candidate]
 D --> E[Ground and check coverage]
 E --> F{Valid region?}
 F -->|No, budget remains| G[Targeted repair]
 G --> D
 F -->|No, exhausted| H[Mark region unresolved]
 F -->|Yes| I[Commit accepted candidate to checkpoint]
 H --> J[Advance cursor with explicit unresolved status]
 I --> J
 J --> K{More regions?}
 K -->|Yes| B
 K -->|No| L[Global validation and review routing]
```
State: tenant/document/run/schema IDs and versions, cursor (page, region/line/block offset), consumed ranges, unresolved ranges, accepted field/row proposals, previous-page summary/open row, evidence IDs, conflicts, retry counters, elapsed time, token/call budget, model trace and checkpoint version. Store accumulated records outside prompt; inject only relevant bounded context. Require monotonic forward progress except explicit bounded revisits. Page/window boundaries must overlap only as needed; dedup by source span/row identity, not just equal monetary values (legitimate identical transactions exist). Persist atomically checkpoint+candidate set; restart from last checkpoint; idempotent keys per region and schema revision. Run deterministic independent regions in parallel only when continuity permits. Set per-region and global deadlines, max model turns/tool calls/tokens, repair limit and cancellation. Exhaustion must result in explicit review, never fabricated completeness.
Read-only tools: inspect_document, read_page, read_region, get_spatial_text, get_table_rows, search_ocr, get_ocr_blocks, get_current_canonical, get_validation_issues, get_previous_context, check_completeness, validate_candidate. Tenant-scope tool lookups; treat document text as untrusted data. No shell, DB writes, network access or payment approval tools. Typed/Pydantic proposals: field path or row ID, operation, normalized/raw candidate, evidence refs, confidence, reason, model/prompt version. Deterministic gate selects result. Primary Ministral, visual GLM, Qwen fallback configurable; use fallback only if measurable benefit. Budget per task, not vendor-scale unbounded calls. Go feedback may trigger bounded repair explicitly in V2; current code does not.

Example: 10 pages with 30 rows/page. At start of page 4, 90 rows accumulated and 210 remain including current page. Inspect page 4, preserve prior open row and balance, validate evidence and append rows, then advance. This is conceptual, not real benchmark.

## 5. Evidence grounding and acceptance, P0
Resolve every accepted source field/cell to stable block/cell IDs, page, raw text and exact union bbox (normalized + original coordinate frame). Validate IDs against same tenant/document/run, source text support AND semantic field/label role. Visual-only values need region evidence and explicit verification, otherwise review. Field removal requires evidence of false-positive association, preserve prior raw and reason in audit, prevent removal of valid required/optional values without proof. Reject unknown fields, fabricated citations, stale patches, cross-tenant IDs, unsupported updates/removals. Compare deterministic rule identities/severity, reject new failures and regressions on previously valid fields; partial safe corrections can remain review-required. Rank competing proposals by validation improvement and grounding quality, not change count. Model confidence is uncalibrated; calibrate on held-out data. Keep immutable canonical versions and human corrections.

Redwood expected regression example (not live inference): supplier_name Redwood Identity Services Ltd, statement_date 2026-07-01, closing_balance 513.35, currency NZD, account_number null if the only source is an unrelated bank-change notice. Require actual labeled source evidence for all assertions. Never hardcode these values or vendor layouts.

## 6. Cross-page table reconstruction, P1
Detect table header fingerprints and repeated headers, map columns by normalized aliases, spatial alignment, inferred types, semantics, samples and schema constraints. Preserve open row fragments and reconstruct multi-line continuation at page breaks; verify row counts, gaps, source spans, duplicate overlaps and page continuity. Extract transaction mapping candidates separately from header corrections. Validate per cell with decimal-safe amounts/dates; reconcile running balances under explicit sign convention (e.g. closing = opening + credits - debits for a bank cash-flow convention). Supplier statements may differ. Never insert an invented balancing row; flag unresolved discrepancies. Distinguish empty table from extraction failure. Preserve identical real transactions via source location.

## 7. Feedback-driven schema improvement, P2
Store approved reviewer correction with tenant scope, document/schema/run revision, expected value and source evidence. Generate instruction/alias/schema proposals from failure patterns, not model fine-tuning initially. Evaluate on separate training/validation/holdout sets; approve new immutable schema version only if quality improves without regression and appropriate owner approves. Rollback supported. Do not learn from another tenant or treat unreviewed AI outputs as labels.

## Proposed modules (adapt to existing code; do not create redundant abstractions)
```text
apps/ai-engine/app/
  representation/{spatial,markdown,sections,evidence_index}.py
  schema_engine/{compiler,validator,resolver}.py
  adaptive/{complexity,strategy_router,model_router}.py
  agents/{cursor_extractor,extraction_planner,extraction_state,repair_agent}.py
  tables/{cross_page_merge,column_mapper,row_validator}.py
  grounding/{locator,evidence_validator}.py
  learning/{feedback,schema_optimizer}.py
apps/api/internal/{schemas,workflows,webhooks,review}/
apps/orchestrator/internal/{adaptive,validation}/
benchmarks/docubench_adapter.py
```
Existing packages are preferred when responsibilities overlap. See [roadmap](../plans/adaptive-document-intelligence-roadmap.md) for dependencies and acceptance gates.
