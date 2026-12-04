# Resource limits, secure ingestion and spending caps

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

Baseline: authenticated-key in-memory token bucket, default 20 rps / burst 40; not distributed or pre-auth. Usage UI is illustrative.

## Ingestion and isolation
Validate file size, MIME and file signature; generated safe storage IDs, quarantine and malware scanning where appropriate; sandbox C++/Python parsers with no unnecessary network, read-only filesystem and CPU/memory/time limits. Bound page count, decoded pixels, decompression/ZIP recursion, spreadsheets and export rows. Prevent formula injection in CSV/XLSX exports. Private artifacts with verified tenant authorization and short-lived scoped signed URLs. Future webhooks require SSRF-safe egress, redirects/DNS/IP checks and signatures.

## Limits
Use shared atomic store for per-IP/pre-auth, identity, tenant and endpoint limits; enforce worker concurrency and queue/storage caps. Proposed starting values for measurement only: 50 MB, 200 pages, five concurrent jobs per starter tenant, five failed login attempts per 15 min (avoid account-lockout denial of service), three reset requests/hour, 20 uploads/min. Layer limits; return 429/Retry-After; reject costly requests if quota store unavailable. No SMS until consent and dedicated send/rate controls.

## Hard budgets
Create tenant_limits, usage_ledger and budget_reservations with unique operation IDs and billing-period/currency/version. Reserve conservative maximum cost atomically before every chargeable step; cap tokens/iterations/time/retries, settle measured usage idempotently, release unused reservation and reconcile uncertain provider outcomes. Include OCR/GPU, storage, export and AI provider resources; separate provider spend from customer invoices. Provider-side caps/kill switch and alerts complement internal hard caps. Never retry paid operations blindly.

Acceptance: oversize/malformed uploads, zip bombs using bounded synthetic fixtures, timeout/retry, multi-replica rate test, quota-store outage, concurrent budget races, cancellation, duplicate callbacks and overrun prevention. Test no unauthenticated resource bypass.
