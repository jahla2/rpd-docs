# DocuPipe functional analysis

Date: 2026-12-03 | Status: public research, not proprietary implementation recovery

## Scope and sources
Independent implementation informed by public documentation, product behavior, and public benchmarks. No access to authenticated dashboards, paid API execution, proprietary code, model weights, prompts, or internal infrastructure. Do not imply identical implementation or performance. Validate current API contracts before comparative testing.

- Product overview: https://www.docupipe.ai/
- V3 extraction: https://docs.docupipe.ai/docs/v3-extraction-engine
- Schema contract: https://docs.docupipe.ai/docs/what-is-a-schema
- Classify/route workflow: https://docs.docupipe.ai/docs/workflows-dashboard
- Technical blog (cursor and feedback): https://www.docupipe.ai/blog/why-ai-fails-to-understand-documents
- Public dataset/scorer: https://github.com/DocuPipe/DocuBench
- Documentation index for discovering review, splitting, webhooks, API and deployment guides: https://docs.docupipe.ai/llms.txt
- Visual review guide https://docs.docupipe.ai/docs/generating-a-visual-review re-opened successfully on 2026-12-03; it documents page/bbox annotations and qualitative confidence. Verify API contract before implementation.

## Findings
V3 accepts a schema, chooses extraction strategies during page-wise traversal, and post-processes results; standard/high use different model capabilities. V2 offered manual spatial/sections/image and splitting choices. V3 exposes pageMap (1-indexed page attribution), optional guidelines, metadata and page selection (0-indexed), async job/standardization IDs, downloads and webhooks. Vendor docs report roughly 89% V2 vs 95% V3 on their evaluation; not the same as the DocuBench leaderboard. Standard/high are documented as 2/4 credits per page, not local compute cost.

The public technical article describes incrementally selecting portions of documents, extracting bounded records, accumulating them, looking back to avoid skipped/duplicated items, and improving instructions using human-corrected examples. This motivates our own cursor algorithm, not a claim about vendor implementation details.

Schema Studio: user-defined output structures, nested objects/arrays, descriptions/examples, global guidelines, default/enum/date support in a constrained Draft 7 subset. Missing data can be null; enforce financial requiredness separately. Workflow: upload, classify, route to schema, extract; multiple classes may map to the same schema. Jobs, exports, webhooks and visual review are product-level capabilities to evaluate. Additional use cases include variable layouts, multilingual/RTL, bank statements, invoices/PO and downstream matching. Deployment options and security claims require separate verification before comparison.

## Capability matrix (baseline inspected at 855ad88029672e6ba53cb943b06b1604bba0b1e5)
| Capability | DocuPipe public behavior | RPD baseline / action |
|---|---|---|
| OCR, native PDF text, tables | Supported | RapidOCR, C++ native path, RapidTable implemented |
| Classification | Supported | Rules default; ModernBERT optional, 3-second deadline |
| Configurable mappings | Supported | MVP exists; reuse |
| Arbitrary schema extraction | Schema-centric | Financial schema-aware extraction partial; generalize |
| Page-wise adaptive extraction | V3 | Reactive reviewer only; implement cursor |
| Splitting | Product capability | Add semantic splitter and safe unknown route |
| Cross-page context | Incremental traversal | Strengthen carry-over and row assembly |
| Transaction correction | Structured extraction | Agent prohibited from rewriting rows; add dedicated proposals |
| Schema generation/improvement | User-guided | Add versioned proposal and evaluation workflow |
| Source attribution / review | Page attribution and visual review | Existing provenance; agent bbox missing; add cell grounding |
| Workflow builder / webhooks | Supported | Partial orchestration; webhook status not verified |
| JSON/CSV/XLSX | Supported | Existing exports |
| Reconciliation | Extraction for downstream matching | RPD deterministic ERP reconciliation differentiator |
| Local deployment | Deployment options to verify | Compose exists; no production security certification |

## Verified RPD gaps
PR #1 was open/draft, 286 ahead/0 behind, 183 changed files; head 855ad880, CI run 44710456838 all seven jobs green. These are historical baseline facts, not future CI guarantees. Tests include synthetic PDFs and supplied proposal tests, not proof of live private-document accuracy.

- LangGraph reviewer is supplier_statement only. Invoice resolver is separate. Do not imply bank statements share the graph.
- GLM-OCR can return without LangGraph if required fields are complete; fallback to Qwen occurs within Python before final Go validation, not for every Go rejection.
- Sanitizer checks update evidence/value support; removals only allowlist fields and then pop them. Require evidence plus deterministic false-positive verification.
- Go accepts supplier proposals with confidence threshold and non-increasing error count, allowing partial recovery; compare rule identities and prevent previously valid field regression.
- Proposal ranking favors required updates, then number of changes, then confidence; change count is not quality.
- Agent-generated confidence is not empirical accuracy; agent field bbox may be empty.
- Transaction rows are intentionally not rewritten; current completeness test needs stronger content/coverage checks.
- Agent defaults disabled; ModernBERT rules default. See architecture and evaluation for config and local tests.

Source files: [reviewer](../../apps/ai-engine/app/agents/document_reviewer.py), [AI API](../../apps/ai-engine/app/main.py), [Go worker](../../apps/orchestrator/internal/pipeline/worker.go), [Compose](../../compose.yaml), [tests](../../apps/ai-engine/tests/test_document_reviewer.py), [CI](../../.github/workflows/ci.yml).

## Benchmark and performance
See [evaluation](../benchmarks/adaptive-extraction-evaluation.md) for vendor-published leaderboard, local estimates, proposed targets and comparable test design. No real-PDF model execution was performed for this analysis. Avoid unsupported completion percentages. A fast deterministic path plus targeted AI and ERP reconciliation is our proposed differentiator, subject to measurement.

## Product follow-up
See [independent product PRD](../product/product-requirements.md) and [UI/UX specification](../product/ui-ux-design-spec.md) for public site, pricing, workspace navigation and format coverage analysis. Internal vendor PRD and authenticated dashboard remain inaccessible.
