# Authoritative security implementation checklist

## Current continuation checkpoint — 2026-12-06
Owner authorized security foundation continuation. Code-bearing HEAD ca02582a; prior fe1a084f lint failure fixed by 0e143903. [Web CI 47597103634](https://github.com/jahla2/rpd-docs/actions/runs/47597103634) passed dependencies/tokens/lint/typecheck/unit/build, 267 production browser tests passed and one pricing sample destination failed. ca02582a replaces the obsolete /#playground sandbox link with /playground; existing test retained. [Current Web CI 47597448421](https://github.com/jahla2/rpd-docs/actions/runs/47597448421) and [backend CI 47597452352](https://github.com/jahla2/rpd-docs/actions/runs/47597452352) in progress at inspection. Security maintenance 49fafa44 and cdb0cdfd restrict development host ports and validate explicit API startup config before connections; [security CI 47597390131](https://github.com/jahla2/rpd-docs/actions/runs/47597390131) Go, database, Python, C++, quality and storage jobs passed, Compose config passed, E2E still in progress at inspection. No checklist gates closed: 37/50 overall, 37/42 UI, SEC 0/18 fully verified. Next: finish CI and manual UI acceptance, complete SEC-01 inventory/threat review, verify remaining SEC-02 runtime gates, then SEC-03/04/05 before live integration. No production deployment or live credentials/data authorization.


Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

0/18 SEC tasks fully verified. P0 controls block the relevant live integration; P1 controls must precede the affected feature or production release, whichever is earlier. All gates remain open. This is a separate denominator, not an addition to the 50-task UI checklist.

- [ ] **SEC-01 — Threat model and data inventory** (P0; U5.01/M0). Acceptance: Complete flow/inventory, trust boundaries, named owners and risk review; approved permitted inputs.
- [ ] **SEC-02 — Fail-closed production configuration** (P0; U5.01/M0). Acceptance: Startup matrix rejects disabled/missing auth, weak/missing secrets, unsafe development settings; no network listener on invalid production config.
- [ ] **SEC-03 — Secrets and credential protection** (P0; U5.01). Acceptance: Secret/history/bundle scans; rotation drill; scoped secrets never exposed to browser or logs.
- [ ] **SEC-04 — OIDC, session, MFA and RBAC** (P0; U5.01). Acceptance: Auth/session/CSRF tests; explicit permission for every protected route; invalid issuer/audience/expired token rejected.
- [ ] **SEC-05 — RLS and tenant isolation** (P0; U5.01). Acceptance: Non-bypass runtime roles; two-tenant read/write/delete/queue/storage/connection-reuse negative tests.
- [ ] **SEC-06 — Secure ingestion and artifact access** (P0; U5.02). Acceptance: Bound bytes/pages/decompression, malicious fixtures, sandbox and signed-URL/object authorization tests.
- [ ] **SEC-07 — Distributed rate limits** (P0; U5.01–02). Acceptance: Multi-replica and pre-auth abuse tests; 429/retry behavior; resource-store outage fails safely.
- [ ] **SEC-08 — Quotas and hard spending caps** (P0; U5.02–05). Acceptance: Concurrent atomic reservation, retry idempotency, actual cost settlement, over-budget rejection.
- [ ] **SEC-09 — AI safety and prompt injection** (P0; U5.02–04). Acceptance: Adversarial document fixtures; tool isolation; unsupported values rejected; no automatic financial approval.
- [ ] **SEC-10 — Privacy notices and contracts** (P0; U5 before real data; U6 final). Acceptance: Approved entity/jurisdictions, actual processing inventory, approved notices and agreements.
- [ ] **SEC-11 — Consent and privacy requests** (P1; U5 before affected features). Acceptance: Versioned acceptance, optional consent withdrawal, verified rights-request lifecycle tests.
- [ ] **SEC-12 — Retention and secure deletion** (P1; U5 before real data). Acceptance: Approved schedules and hold rules; deletion across artifacts, cache, queue and backup expiry; restore suppression.
- [ ] **SEC-13 — Audit and security monitoring** (P1; U5–06). Acceptance: Redacted, tenant-scoped append-only audit; access controls, alert and incident tabletop evidence.
- [ ] **SEC-14 — DevSecOps CI gates** (P1; U5–06). Acceptance: Secret/SAST/SCA/container/SBOM scans, locked dependencies, least-privilege CI, reviewed exceptions.
- [ ] **SEC-15 — Backup and recovery** (P1; U6). Acceptance: Encrypted backups; isolated restore drill with tenant/deletion checks and measured RTO/RPO.
- [ ] **SEC-16 — Fonts, assets and dependency licenses** (P1; U6). Acceptance: License inventory, attribution, no unintended third-party browser requests, approved redistribution.
- [ ] **SEC-17 — Independent penetration testing** (Gate; U6). Acceptance: Authorized staging test, findings triaged, blockers remediated and retested.
- [ ] **SEC-18 — Independent legal and privacy review** (Gate; U6). Acceptance: Counsel/owner approval, jurisdiction/roles/transfers/rights assessed; no unapproved public claims.

## Execution rules
Start each task with current HEAD, source and tests. Implement one bounded slice; use synthetic fixtures. Add negative tests as well as success cases; CI must pass without bypassing failing checks. Document evidence and remaining risk. Keep rollback plan and owner approvals. Proposed numeric limits are configurable defaults pending measurement. Never mark production-ready based on a local preview.

## Recommended toolchain (not installed by this commit)
Gitleaks, Semgrep or equivalent SAST, govulncheck, pip-audit, npm audit, Trivy, SBOM/license reporting, OWASP ZAP in authorized staging, PostgreSQL integration tests/pgTAP, k6 load tests, Playwright. Pin approved actions and versions, restrict workflow permissions, redact reports and review false positives. Do not allow untrusted PRs access to secrets.

## 2026-12-06 first SEC-02 maintenance slice
Local Compose host ports restricted to 127.0.0.1; explicit API startup configuration, local-only disabled-auth checks and pepper minimum validation implemented with unit matrix. CI pending. SEC-01–05 remain unchecked; 0/18 verified. Manual UI acceptance, runtime deployment safety, named inventory owners, secret scans, OIDC/RBAC, database RLS and two-tenant tests remain open. No live credentials, customer data, backend feature activation or production deployment authorized.

## 2026-12-06 security foundation follow-up
Baseline 01cbde93 passed [Web CI 47597555116](https://github.com/jahla2/rpd-docs/actions/runs/47597555116) (268 production and 219 development browser tests) and [backend CI 47597561915](https://github.com/jahla2/rpd-docs/actions/runs/47597561915). Prior security CI 47597390131 succeeded. Added SEC-01 source inventory and risk register, SEC-02 real-main subprocess regressions and resolved Compose policy verification, SEC-03 initial local ignore hygiene. New CI pending. SEC-01/02/03 remain open: named owners and permitted data approval, production network/transport and credentials, comprehensive secret/history/bundle scanning and rotation; SEC-04/05 remain open. Official progress unchanged 37/50, UI 37/42, SEC 0/18. No live integration, deployment or manual acceptance inferred.

## 2026-12-06 SEC-03 source scanning gate
Added digest-pinned Gitleaks source and reachable-history scan, explicit RPD key rule, ephemeral positive/negative probes, read-only isolated container, private tracked path guard and .dockerignore for local data. Scanner output is not published. First run pending; no allowlist or baseline bypass. SEC-03 remains open pending findings review, browser/runtime secret checks, rotation and branch enforcement. SEC-01–05 remain unchecked; official 37/50, UI 37/42, security 0/18. No live data or production deployment.
