# Source-level security audit — baseline

## Current security checkpoint — 2026-12-06
Code-bearing HEAD 3b62ebf7. Previous frontend/backend baseline 01cbde93 passed [Web CI 47597555116](https://github.com/jahla2/rpd-docs/actions/runs/47597555116) (268 production + 219 development browser tests) and [backend CI 47597561915](https://github.com/jahla2/rpd-docs/actions/runs/47597561915). SEC-01 source-grounded inventory and risk register, SEC-02 actual API process rejection and Compose exposure policy tests, SEC-03 private-file ignore/build-context safeguards and digest-pinned Gitleaks source/history gate implemented in 0920e9f0, 1429b005 and 3b62ebf7. [Backend run 47607004065](https://github.com/jahla2/rpd-docs/actions/runs/47607004065) Go, database, Python, C++, quality, storage and Compose policy checks passed; full E2E remained in progress at inspection. Initial [scanner run 47607126134](https://github.com/jahla2/rpd-docs/actions/runs/47607126134) failed at the synthetic positive probe; generated synthetic key and isolated diagnostics correction 3b62ebf7 passed [push scanner 47607184867](https://github.com/jahla2/rpd-docs/actions/runs/47607184867) and [PR scanner 47607189288](https://github.com/jahla2/rpd-docs/actions/runs/47607189288): positive/negative probes passed, tracked tree and reachable history no findings under configured rules. No blanket allowlist or bypass. [Latest code backend CI 47607189340](https://github.com/jahla2/rpd-docs/actions/runs/47607189340) and [Web CI 47607189306](https://github.com/jahla2/rpd-docs/actions/runs/47607189306) pending. Official 37/50, UI 37/42, SEC 0/18 fully verified. No manual gate closed. Next: verify full CI, review inventory/assign accountable owners, complete deployment and runtime/bundle secret gates, then exact method/path default-deny API authorization, secure identity and tenant isolation. No deployment, real data or release approval.


## Current continuation checkpoint — 2026-12-06
Owner authorized security foundation continuation. Code-bearing HEAD ca02582a; prior fe1a084f lint failure fixed by 0e143903. [Web CI 47597103634](https://github.com/jahla2/rpd-docs/actions/runs/47597103634) passed dependencies/tokens/lint/typecheck/unit/build, 267 production browser tests passed and one pricing sample destination failed. ca02582a replaces the obsolete /#playground sandbox link with /playground; existing test retained. [Current Web CI 47597448421](https://github.com/jahla2/rpd-docs/actions/runs/47597448421) and [backend CI 47597452352](https://github.com/jahla2/rpd-docs/actions/runs/47597452352) in progress at inspection. Security maintenance 49fafa44 and cdb0cdfd restrict development host ports and validate explicit API startup config before connections; [security CI 47597390131](https://github.com/jahla2/rpd-docs/actions/runs/47597390131) Go, database, Python, C++, quality and storage jobs passed, Compose config passed, E2E still in progress at inspection. No checklist gates closed: 37/50 overall, 37/42 UI, SEC 0/18 fully verified. Next: finish CI and manual UI acceptance, complete SEC-01 inventory/threat review, verify remaining SEC-02 runtime gates, then SEC-03/04/05 before live integration. No production deployment or live credentials/data authorization.

Follow-up scope: inspected current API config, server startup, auth middleware, Compose and selected security docs. Confirmed pre-change implicit disabled auth and unrestricted host port mappings; first slice above addresses those defaults. Remaining risks: unknown route permission fallthrough, API-key-only identity, no verified RLS, development service credentials and no verified production TLS/private topology; named inventory owners and actual runtime security testing remain outstanding. The local Compose flag is a trusted explicit opt-in, not network attestation. No comprehensive audit or secret scan performed.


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

## 2026-12-06 security foundation follow-up
Baseline 01cbde93 passed [Web CI 47597555116](https://github.com/jahla2/rpd-docs/actions/runs/47597555116) (268 production and 219 development browser tests) and [backend CI 47597561915](https://github.com/jahla2/rpd-docs/actions/runs/47597561915). Prior security CI 47597390131 succeeded. Added SEC-01 source inventory and risk register, SEC-02 real-main subprocess regressions and resolved Compose policy verification, SEC-03 initial local ignore hygiene. New CI pending. SEC-01/02/03 remain open: named owners and permitted data approval, production network/transport and credentials, comprehensive secret/history/bundle scanning and rotation; SEC-04/05 remain open. Official progress unchanged 37/50, UI 37/42, SEC 0/18. No live integration, deployment or manual acceptance inferred.

## 2026-12-06 SEC-03 source scanning gate
Added digest-pinned Gitleaks source and reachable-history scan, explicit RPD key rule, ephemeral positive/negative probes, read-only isolated container, private tracked path guard and .dockerignore for local data. Scanner output is not published. First run pending; no allowlist or baseline bypass. SEC-03 remains open pending findings review, browser/runtime secret checks, rotation and branch enforcement. SEC-01–05 remain unchecked; official 37/50, UI 37/42, security 0/18. No live data or production deployment.
