# Evaluation, latency and release gates

Status: plan only. No RPD real-PDF accuracy or latency measured in this documentation change. CI success does not certify production extraction.

## External comparison
[DocuBench](https://github.com/DocuPipe/DocuBench), README checked 2026-12-03: 72 documents, 12 languages/scripts, 10 formats; benchmark maintained by DocuPipe. GitHub short description still says 50; pin exact dataset revision and manifest rather than relying on marketing counts. Published macro-average field accuracy (order-independent array matching):
| Configuration | Vendor-maintained score |
|---|---:|
| DocuPipe High | 97.02% |
| DocuPipe Standard | 96.14% |
| Claude Sonnet 5 direct | 91.73% |
| Reducto Deep Extract | 89.38% |
| Reducto Standard | 81.11% |
| Extend | 80.28% |
| GPT-5.5 direct | 76.48% |
| Gemini 3.5 Flash direct | 72.98% |
| Unstructured | 67.67% |
| RPD | Not measured |

Separate V3 documentation reports ~89% V2 and ~95% V3 on its eval suite; do not combine these measures. Earlier product-page claims discussed: typical page under 5s, invoice/PO and bank statement under 30s, separate visual review around 10s, complex documents potentially minutes. These are unverified historical vendor claims in this plan, different scopes, not comparable latency measurements; recheck relevant pages before public use. No paid DocuPipe API run performed.

Code MIT; labels/schemas/benchmark-authored material generally CC BY 4.0; each source document retains separate license/publication basis. Verify licenses and attribution before copying anything. Keep customer files and credentials out of Git. Clone external dataset separately, pin commit, record manifest. README quickstart:
```powershell
git clone https://github.com/DocuPipe/DocuBench.git
cd DocuBench
python -m pip install -e ".[dev]"
docubench validate
docubench score
```
These commands reproduce existing baseline scores, not RPD performance. Build adapter to submit each allowed input + paired schema/guidelines to RPD, collect result data under matching doc ID and score with upstream scorer. Do not give labels to extractor. Record unsupported cases, failures and timeout as such; never drop difficult docs from a full comparison. Financial-only subset must be reported separately. Scorer normalization and greedy unordered array matching can mask order/financial differences; add decimal-exact and ordered continuity metrics.

## Baseline before changes
Use five private statements Redwood, Coastline, AtlasVerify, CedarPoint, Pacific Crest, if authorized/available. Hand-verify expected headers, rows, column mapping, provenance and financial arithmetic before running. Redwood expected supplier/date/balance/currency and false account number are hypotheses from prior work, not measured new agent outcome. Store private golden files securely. Include unseen supplier layouts, searchable vs scanned, multi-page, rotated, low resolution, multilingual, mixed currencies, bank notices, duplicate legitimate transactions, missing fields, repeated headers, merged cells, incorrect OCR and malicious instructions.
Run deterministic-only, GLM-only (explicitly isolate or add harness), Ministral-only, Qwen-only, full adaptive; same artifact/model/prompt/schema revisions, same document hashes, repeats and hardware. Split development vs held-out evaluation by supplier/layout to prevent leakage. Report cold and warm start, CPU vs GPU actual execution providers, VRAM/RAM, model-load/eviction time, agent call/token counts and errors.

Existing harness (PowerShell from repo):
```powershell
python benchmarks/run_api_benchmark.py `
  --base-url http://localhost:8080 `
  --input-dir ./private-benchmark-documents `
  --api-key "$env:RPD_API_KEY" `
  --repeat 3 `
  --output reports/pipeline-latency.json
```
Current harness is sequential, polls every 250ms, reports mean/p50/p95/max for successful jobs, stage durations and per-job status; review-required completion is not accuracy. Verify duplicate uploads actually reprocess instead of cached results. Extend for fresh vs cached runs, failure-inclusive stats, concurrent load, quality scoring and separate agent timings. Ensure reports directory exists and secrets are not printed. Existing classification harness supports CPU/CUDA, same pinned corpus/model and max length.
Local Windows Docker host Ollama example (verify reachability and available tags):
```powershell
$env:AGENT_PROVIDER="ollama"
$env:AGENT_FALLBACK_ENABLED="true"
$env:AGENT_BASE_URL="http://host.docker.internal:11434"
$env:AGENT_MODEL="ministral-3:8b"
$env:AGENT_FALLBACK_MODEL="qwen3.5:9b"
$env:GLM_OCR_ENABLED="true"
$env:GLM_OCR_MODEL="glm-ocr:q8_0"
docker compose up -d --build
```
Verify actual GPU provider and avoid accidentally exposing Ollama externally. RTX 4060 8GB is target, not guarantee all models fit simultaneously. Reuse warmed models, OCR artifacts and table regions; avoid model thrash, batch only when measured, cap concurrency by VRAM. Existing keep-alive 2m agent/5m GLM may need tuning.

## Latency planning estimates (unmeasured)
Single-page warmed hardware assumptions: native text 0.3–1.5s; scanned OCR 1–3s; OCR+tables/mapping 2–5s; GLM 5–15s; Ministral graph 15–45s; full Qwen fallback 30–90+s. These estimates overlap, are not additive guarantees and may be much slower on CPU or model swapping. Proposed target fast 0.5–2s, standard 2–10s (complex single-page 5–15s), high 10–30+s depending on complexity; multi-page budget measured separately. Earlier aspirational OCR/page ≤1s and agent ≤20s are stretch goals, not contractual SLAs. Track p50/p95/p99, throughput, queue wait, service time, cold/warm, errors and review rate.
Illustrative sequential mean = (1-f)*normal + f*agent; 10% fallback with 2s normal and 25s agent = 4.3s (~837 docs/hour), before infrastructure overhead. Actual concurrent throughput requires load tests.

## Proposed gates
| Metric | Target |
|---|---:|
| General field accuracy | >=97% (header >=98% stretch) |
| Critical financial field accuracy | >=99% |
| Transaction row recall | >=99% |
| Column mapping / table cell accuracy | >=98% |
| Unsupported accepted updates/removals | 0 observed |
| Evidence coverage of accepted observed fields/cells | 100% |
| Reconciliation auto-approval precision | >=99.9% |
| Regression tests | 100% pass |
Measure precision/recall/F1, missing/extra rows and false acceptances, document exact match, calibration and review/auto coverage, latency by route, critical error rate and confidence intervals. Report sample size and uncertainty; zero observed errors does not prove zero risk. Do not claim 99% from five documents. Establish thresholds and representative holdout size with owners before production. Block merge of unsafe corrections or regressions; retain review for unresolved cases.
