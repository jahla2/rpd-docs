# Adaptive extraction API and product contracts (proposal)

Existing /api/v1/documents, job, mapping, reconciliation, review and export endpoints stay compatible. New endpoints are proposed, not currently available. Use tenant-scoped auth, idempotency keys, versioned contracts, immutable input and schema references, explicit status/errors and asynchronous jobs.

## Schema contract
Example logical schema (RPD extension, not verbatim vendor API):
```json
{
  "name": "supplier_statement",
  "version": 1,
  "schema": {
    "type": "object",
    "properties": {
      "supplier_name": {"type":"string","description":"Legal issuer, not recipient"},
      "statement_date": {"type":"string","format":"date","description":"Closing date, not transaction date"},
      "closing_balance": {"type":"string","description":"Outstanding decimal amount"},
      "currency": {"type":"string"},
      "account_number": {"type":"string","description":"Customer account identifier, not a bank-change notice"},
      "transactions": {"type":"array","items":{"type":"object","properties":{"date":{"type":"string","format":"date"},"reference":{"type":"string"},"debit":{"type":"string"},"credit":{"type":"string"},"balance":{"type":"string"}}}}
    }
  },
  "guidelines": "Never infer missing transactions.",
  "business_required": ["supplier_name","closing_balance"]
}
```
Shape contract permits null for absent primitive fields; define missing object/array and explicit empty-array behavior separately. Implement RPD nullable output schema or normalize safely; do not conflate JSON Schema required keys with business completeness. Validate types/enums/dates and prohibit unsupported schema features; support examples/aliases, nested paths, deterministic transformations and explicit configured defaults only. Never fill missing financial amounts by default unless policy explicitly permits and provenance identifies it.

## Endpoint proposal
| Method and path | Responsibility |
|---|---|
| POST /api/v1/documents | Existing upload |
| POST /api/v1/schemas/generate | Draft schema from examples/instructions |
| POST /api/v1/schemas | Save immutable schema version |
| GET /api/v1/schemas/{id} | Retrieve version and guidelines |
| POST /api/v1/schemas/{id}/improve | Propose improvement; no auto activation |
| POST /api/v2/extractions | Start extraction |
| GET /api/v1/extractions/{id} | Status, data and evidence references |
| POST /api/v1/documents/{id}/split | Propose semantic boundaries |
| POST /api/v1/documents/{id}/classify | Explicit classification |
| POST /api/v1/workflows | Define class/schema routes |
| POST /api/v1/workflows/{id}/runs | Start workflow |
| GET /api/v1/reviews/{id} | Visual evidence and review state |
| POST /api/v1/reviews/{id}/resolve | Audited human correction |
| POST /api/v1/webhooks | Register signed delivery |
| Existing ERP/reconciliation/export APIs | Reuse |

Resolve version namespace inconsistency (v2 creation vs v1 retrieval) at API design review; prefer consistent versioning for new routes while preserving old endpoints.
Request:
```json
{"document_id":"doc_001","schema_id":"supplier_statement_v1","effort":"auto","citations":true}
```
Return 202 with job_id, extraction_id, pinned schema version and status; use existing jobs/SSE for progress. Effort auto/fast/standard/high, optional page selection with documented indexing, model/time budgets bounded by server policy. Never promise completion by fixed time.

Result example (illustrative data/coordinates, not processed PDF):
```json
{
  "data":{"supplier_name":"Redwood Identity Services Ltd","closing_balance":"513.35","currency":"NZD","account_number":null},
  "field_metadata":{"/closing_balance":{"page":1,"bbox":[0.72,0.81,0.94,0.84],"source_text":"BALANCE DUE NZD 513.35","confidence":"high","method":"deterministic_extraction","validation":"passed"}},
  "status":"review_required"
}
```
Use JSON Pointer paths (escape slash/tilde), 1-indexed page references, normalized xyxy bbox and explicit coordinate transforms, source IDs and provenance. Confidence is not probability unless calibrated. Store metadata separately from business data; derived/default fields cite derivation rather than fabricated OCR. Review status remains if any critical issue unresolved.

## Product layer
Schema Studio: create/edit drafts, nested fields/arrays, descriptions, examples, guidelines, test extraction, compare before/after and approve version. Visual review: click field/cell to highlight actual page region; compare original and candidate; review missing/uncertain/deleted fields; validate edits and create new canonical version. Workflows: configurable upload/split/classify/route/extract/review/export, class-to-schema many-to-one allowed, unknown route and bounded retries, pinned versions. Jobs: progress by stage/region, trace, error reasons, retry/cancel. Webhooks: success/error/review events, stable event ID, HMAC signature, timestamp/replay protection, allowlisted HTTPS targets with SSRF protection, outbox retries/dead letter, consumer idempotency. Export JSON/CSV/XLSX, optional XML after need is verified. ERP reconciliation consumes only eligible canonical versions.
