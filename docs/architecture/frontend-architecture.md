# Frontend and product architecture (proposal)

Existing backend remains Go API, Go orchestrator/recon, C++ native engine, Python AI, PostgreSQL, NATS and storage. At 964b33d inspected tree has no frontend/package.json. Proposed stack (not installed/approved): TypeScript strict; Angular for authenticated workspace (team familiarity), static/SSR-capable Angular public site in same workspace or separate public build. Choose supported Angular release and lock dependency versions at implementation, avoid splitting framework without reason. PDF.js for PDF viewer, accessible headless components or evaluated library; no unverified version claims.

## Boundary
Browser → CDN/static public site OR authenticated web app → same-origin reverse proxy/BFF → Go API → existing services. Go owns tenant/authz, state, data validation and financial acceptance. Never expose AI engine, NATS, DB or storage credentials to browser. Auth gap: existing API keys not sufficient for interactive end-user login. Implement OIDC authorization-code flow + PKCE and secure HttpOnly/SameSite cookies via BFF where feasible; CSRF for cookie writes; CSP, no tokens in localStorage, tenant/workspace and roles validated server-side per request. RBAC owner/admin/developer/operator/reviewer/finance approver/viewer; least privilege, audit, cross-tenant negative tests. API key management separate from session auth. Signed short-lived authorized artifact URLs or Go streaming with range requests; prevent IDOR and private cache leaks. No remote fetch from untrusted URLs without allowlist/SSRF protection.

## Proposed repository structure
```text
apps/web/
  projects/marketing/  # public SSR/prerender, original demo
  projects/workspace/  # authenticated lazy feature routes
  libs/design-system/
  libs/api-client/      # generated OpenAPI types/client
  libs/auth/
  libs/document-viewer/
  libs/schema-editor/
  libs/shared/
packages/contracts/     # existing + API versioned schemas
apps/api/internal/      # extend, not replace
```
Use standalone feature components, typed reactive forms, route-level lazy loading, signals for local UI state, RxJS for HTTP/SSE streams, server state/cache keyed by tenant/workspace/schema/version. Avoid global singleton business state; clear cache and subscriptions on workspace change/logout. No fake data in production; explicit demo mode isolated. Feature flags for not-ready modules; permission guards UX only. API pagination, filters and sorting server-side; virtualize long rows/pages, fetch page tiles/evidence on demand. Upload via existing API initially, later resumable bounded concurrency when justified. Cancel and reconnect SSE with last event ID, poll fallback, refresh authoritative job on reconnect; retries only idempotent, show per-file errors. Avoid triggering duplicate processing on UI refresh.

## Contract and backend gaps
Reuse existing intake/jobs/events, mapping, ERP/reconciliation/export/review routes after actual OpenAPI/source audit. Need document listing/search, signed artifacts/page images, field/cell evidence, review optimistic concurrency, stats/usage, interactive identity, workspace membership and RBAC, dynamic schema CRUD, extraction runs, class definitions, workflow and webhook API. New routes are proposed; verify exact endpoint/version before client generation. Extend Go API with tenant-aware filters and migration tests. Billing ledger keyed by logical billable operation; reserve quota atomically, settle once; retry/failure/refund explicit. Payment provider adapter, verify signatures, never trust client entitlement; self-host license separate. Marketing pricing unpublished until owner approves commercial model.

## Delivery and quality
Build UI foundation in parallel with M0/M1; wire existing backend vertical slice first, then feature flag M2–M5-dependent screens. No new UI route advertised as working before backend contract. Tests: component/unit, contract mocks clearly marked, integration against Compose, browser E2E upload→job→review→export, tenant/authz/CSRF, session expiry, interrupted uploads/SSE reconnection, page evidence geometry, schema version conflicts, billing idempotency, accessibility keyboard/contrast/axe, responsive visual regression. Performance: measure LCP/INP/CLS for marketing (target LCP <=2.5s, INP <=200ms, CLS <=0.1 p75 under defined conditions), workspace interaction and large-table responsiveness, API p50/p95; no production metrics until measured. Docker build separate public and workspace artifacts, reverse proxy TLS, static asset caching with hashed names, authenticated no-store, environment config without secrets, CI lint/typecheck/build/unit/E2E, deploy staging and rollback. Public cloud and self-host mode use same contracts; hide unavailable billing/cloud integrations.
