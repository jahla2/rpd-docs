# AI safety and financial correctness

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

Preserve deterministic extraction/validation and evidence-backed proposals. Existing Python reviewer prompts restrict tools and financial approval; enforce these restrictions in code, not prompts alone.

- Treat document OCR, embedded text, tables, file names and retrieved content as data, never instructions. Isolate model from shell, arbitrary URLs, filesystem, secrets, other tenants and write actions; read-only allowlisted tools with per-call tenant/field checks.
- Constrain inputs to necessary evidence, bounded token/page limits, schema/version and explicit allowed fields. Validate output schema, source block IDs and actual source value support; reject unsupported changes rather than filling gaps.
- Validate decimal amounts/currency, totals, row lineage, duplicates and matching rules outside AI. Conflicts/uncertainty go to review. AI cannot approve payments, accounting entries, reconciliation or releases. Human actions require role, reason and audit.
- Use approved providers only after privacy assessment, transfer terms, retention/training restrictions and contractual review. Default to no unapproved external egress. Redact traces and avoid logging raw documents by default.
- Future support chatbot: approved versioned policy corpus, cited version/effective date, abstain on missing/conflicting evidence; no invented prices, legal commitments or policy. No autonomous contract acceptance.

Acceptance: adversarial document instructions, forged evidence, malformed output, cross-tenant attempts, excessive tool calls, invalid money and ambiguous matches; prove no unauthorized network/tool/write access, no invented value acceptance and safe review escalation. Record model/prompt/pipeline versions, evidence and human decision.
