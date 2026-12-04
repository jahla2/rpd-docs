# Source-level security audit — baseline

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

Scope: selected frontend/auth/store/agent source files and 18 SQL migrations on baseline c4eb7e9. This is not an exhaustive code scan, runtime audit, dependency audit or penetration test.

| Risk | Baseline finding | Required control |
|---|---|---|
| Privacy policy | apps/web/src/features/marketing/legal/LegalPage.tsx labels privacy/terms drafts | SEC-10/11/18: approved notices, real rights workflows |
| Browser secrets | apps/api/internal/auth/auth.go generates random keys and HMAC hashes; browser auth is fixture-only; no exhaustive secret scan | SEC-03/04: secret scanning, BFF/session boundary |
| SMS consent | No live SMS feature identified in inspected scope | SEC-11: keep off until legal basis, opt-out and consent controls verified |
| Tenant isolation | store/postgres.go and artifact.go scope selected queries; migrations 0001–0018 contain no RLS policy | SEC-05: database and storage isolation plus two-tenant regression |
| Children’s data | B2B design; documents may contain minors’ data | SEC-10/11/12: permitted processing scope and safeguards; assess applicable laws |
| SMS/API rate limits | auth/limiter.go uses per-process authenticated-key token bucket (20 rps / 40 burst defaults) | SEC-07: distributed, pre-auth and expensive-operation protection; SMS limits if enabled |
| Fonts | tokens.css Inter/system fallback; root layout no external font loader; network/bundle not exhaustively checked | SEC-16: licensed local assets and network evidence |
| Spending | usage/billing fixture UI; no verified live hard budget | SEC-08: atomic reservation/settlement and caps |
| Biometrics | No dedicated recognition feature identified | SEC-10/12: keep identification disabled; protect sensitive document contents |
| AI inventions | document_reviewer.py evidence-based prompt and read-only instructions; not a complete security boundary | SEC-09: enforce schemas, tool policy, evidence, deterministic checks and adversarial tests |

## Additional confirmed source concerns
- apps/api/internal/config/config.go defaults AUTH_MODE to disabled and API_KEY_PEPPER to empty. auth/middleware.go explicitly bypasses auth in disabled mode. Production startup must reject unsafe settings (SEC-02).
- Middleware permission matching returns an empty requirement for unmatched paths; future routes need explicit deny-by-default policy and route inventory tests (SEC-04).
- apps/web/src/app/(workspace)/app/layout.tsx intentionally returns 404 outside development; it is not an access control mechanism.
- apps/web/next.config.ts disables poweredByHeader; comprehensive security response headers remain to verify.
- Existing API-key authentication, tenant filters, provenance and deterministic validation should be preserved. The running deployment, secrets history, third-party data flows, retention, backup/restore and exploitability were not verified.

References: [OWASP API risks](https://api-security.owasp.org/editions/2023/en/0x11-t10/), [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html). Legal applicability: [privacy requirements](../compliance/privacy-requirements.md).
