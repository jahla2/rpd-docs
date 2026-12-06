# Security, privacy and compliance program

## Current security checkpoint — 2026-12-06
Code-bearing HEAD 3b62ebf7. Previous frontend/backend baseline 01cbde93 passed [Web CI 47597555116](https://github.com/jahla2/rpd-docs/actions/runs/47597555116) (268 production + 219 development browser tests) and [backend CI 47597561915](https://github.com/jahla2/rpd-docs/actions/runs/47597561915). SEC-01 source-grounded inventory and risk register, SEC-02 actual API process rejection and Compose exposure policy tests, SEC-03 private-file ignore/build-context safeguards and digest-pinned Gitleaks source/history gate implemented in 0920e9f0, 1429b005 and 3b62ebf7. [Backend run 47607004065](https://github.com/jahla2/rpd-docs/actions/runs/47607004065) Go, database, Python, C++, quality, storage and Compose policy checks passed; full E2E remained in progress at inspection. Initial [scanner run 47607126134](https://github.com/jahla2/rpd-docs/actions/runs/47607126134) failed at the synthetic positive probe; generated synthetic key and isolated diagnostics correction 3b62ebf7 passed [push scanner 47607184867](https://github.com/jahla2/rpd-docs/actions/runs/47607184867) and [PR scanner 47607189288](https://github.com/jahla2/rpd-docs/actions/runs/47607189288): positive/negative probes passed, tracked tree and reachable history no findings under configured rules. No blanket allowlist or bypass. [Latest code backend CI 47607189340](https://github.com/jahla2/rpd-docs/actions/runs/47607189340) and [Web CI 47607189306](https://github.com/jahla2/rpd-docs/actions/runs/47607189306) pending. Official 37/50, UI 37/42, SEC 0/18 fully verified. No manual gate closed. Next: verify full CI, review inventory/assign accountable owners, complete deployment and runtime/bundle secret gates, then exact method/path default-deny API authorization, secure identity and tenant isolation. No deployment, real data or release approval.


Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

This track extends, not replaces, [U0–U6](../ui/implementation-plan.md) and [M0–M6](../plans/adaptive-document-intelligence-roadmap.md). Baseline source reviewed: c4eb7e92d986ea9cd6ba4107c89533554b0517ce. No live customer data or production exposure is authorized by this document.

## Navigation
- [ADR-001 — Identity and access management](adr-001-identity-and-access-management.md)
- [IAM technical architecture](iam-architecture.md)
- [IAM RBAC and tenant policy](iam-rbac-policy.md)
- [IAM-01–07 implementation plan](iam-implementation-plan.md)
- [Source audit](security-audit.md)
- [Authoritative SEC-01–18 implementation checklist](implementation-checklist.md)
- [Threat model](threat-model.md)
- [Source-grounded data inventory and risk register](data-inventory.md)
- [Tenant isolation](tenant-isolation.md)
- [Authentication](authentication.md)
- [Secrets management](secrets-management.md)
- [AI safety](ai-safety.md)
- [Resource limits](resource-limits.md)
- [Incident response](incident-response.md)
- [Production security gates](production-security-gates.md)
- [Privacy requirements](../compliance/privacy-requirements.md), [DPA review outline](../compliance/data-processing-agreement.md), [consent management](../compliance/consent-management.md), [retention](../compliance/data-retention.md), [subprocessor register](../compliance/subprocessor-register.md), [legal review](../compliance/legal-review-checklist.md).

## Sequence
U0–U4: planning and fixture-only UI acceptance; no live credential/data collection. U5.01/M0: fail-closed config, secrets, authentication and tenant isolation before live access. U5.02–05: protect each integrated vertical slice, including ingestion, AI, quotas, rights and audit. U6/M6: independent security/legal review, operational drills and explicit owner approval. Urgent backend maintenance during UI phases requires explicit authorization.

## Governance
Proposed responsible roles: engineering lead (technical controls), infrastructure operator (runtime evidence), privacy lead and qualified legal counsel (applicability and agreements), owner (risk and release approval). Named owners are not assigned yet. Track SEC tasks separately: 0/18 fully verified at creation; existing partial implementations are retained. Do not mark tasks complete on documentation or UI alone. Record commit, CI/run, test outcomes, environment, reviewer, residual risk and follow-up. No security certification or immunity from liability is asserted.

## Platform administration
The separate [admin portal](../ui/admin-portal.md) is a development-only synthetic preview. Future workforce identity, distinct platform roles, scoped metadata access, audited operations and negative authorization tests are required before any live admin route. No security task is closed by the UI.

## 2026-12-06 SEC-03 source scanning gate
Added digest-pinned Gitleaks source and reachable-history scan, explicit RPD key rule, ephemeral positive/negative probes, read-only isolated container, private tracked path guard and .dockerignore for local data. Scanner output is not published. First run pending; no allowlist or baseline bypass. SEC-03 remains open pending findings review, browser/runtime secret checks, rotation and branch enforcement. SEC-01–05 remain unchecked; official 37/50, UI 37/42, security 0/18. No live data or production deployment.

## 2026-12-06 identity architecture decision
Owner accepted the hybrid identity direction: self-hosted Keycloak OIDC/JWT, Next.js BFF, Go-owned authorization and PostgreSQL tenant isolation. See [ADR-001](adr-001-identity-and-access-management.md), [technical architecture](iam-architecture.md), [RBAC policy](iam-rbac-policy.md) and [IAM-01–07 checklist](iam-implementation-plan.md). IAM 0/28 accepted; SEC 0/18 fully verified; U0–U6 37/50 unchanged. Detailed policy and infrastructure review pending. Documentation only; no live identity, migration, deployment or gate closure.

## 2026-12-06 IAM-02 local identity delivery
Owner authorized isolated Keycloak infrastructure. [Local setup](keycloak-local-setup.md) documents pinned AMD64 Keycloak 26.8.2-3 and PostgreSQL 16.16, independent Compose/network/volume, least-privilege identity database role, generated ignored credentials, two confidential realms and exact callback/audience/PKCE configuration. Workforce OTP enrollment configured, no live user login or MFA assurance yet. CI smoke checks resolved config, discovery, actual policy and restart persistence; pending verification. Earlier auth CI 47616200611 failed because field-definition test referenced removed helper; fdc038d corrected test to actual method/path semantics and added unsupported-method rejection, no policy weakened. IAM-02 remains partial; IAM 0/28, SEC 0/18 and UI 37/50 remain unchanged until evidence and approvals. Existing OCR Compose and API auth mode unchanged. No production exposure or live credentials.

## 2026-12-06 IAM-03 verifier foundation
Prior corrected [identity smoke 47616959171](https://github.com/jahla2/rpd-docs/actions/runs/47616959171) passed both realms, role, PKCE/redirect checks and restart persistence; corrected Go authorization job passed. Added isolated Go OIDC access-token verifier with pinned golang-jwt/jwt/v5 v5.3.1, exact configured issuer/audience/azp/type, RS256, required exp/iat/subject, bounded lifetime/skew, trusted discovery, exact Keycloak JWKS URI, bounded response/time/cache and throttled rotation. No token-derived tenant or roles; JWTs are rejected by machine-key middleware before lookup. Local stdin-only identity-check command has no listener. Synthetic signed-token matrix, discovery, rotation/outage and credential separation tests added; CI pending. No JWT application auth mode or live browser login enabled. IAM-03 remains partial until actual IdP token integration, startup mode and membership authorization are independently verified. IAM/SEC accepted counts unchanged. Current Go 1.23 compatibility is a maintenance constraint, not a supported-production-runtime assurance; supported Go upgrade and dependency scan remain required.

## IAM-03 real issuer integration test
Added disposable customer authorization-code + S256 PKCE smoke using a temporary synthetic identity created through the local master admin API. Tests a real Keycloak-issued access token in the Go harness, and rejects actual ID/refresh tokens, wrong realm and tampered signature. Token values go via stdin; no credential or claim output. Deletes synthetic account in finally; CI destroys its own isolated identity volume. No RPD client password grant enabled. Workforce actual MFA login remains separate. CI includes Go verifier race tests and real-token integration before restart checks; new evidence pending. Local identity command is verification-only, not API access. Existing auth modes and tenant gates unchanged.

## 2026-12-06 IAM-04 human authorization foundation
Owner authorized implementation. Added additive migration 0019, separate human customer/workforce identity/grant schema, proposed role seeds without user assignments, active membership resolver, deny-by-default contextual policy and Go/database regression tests. See [implementation](iam-authorization-implementation.md). No live JWT dispatch, provisioning, resource loading, permission delegation, workforce access, transactional financial approval or RLS enabled. New CI pending. Prior IAM-03 real login smoke failed before callback; 8bb09758 corrects local test harness only. Official IAM/SEC gates remain open; no production migration/deployment.

## 2026-12-06 IAM-05 local BFF slice
Added explicit RPD_LOCAL_BFF=synthetic mode for numeric loopback only. Local Keycloak code/PKCE/state/nonce, jose JWT/ID-token validation, opaque Secure HttpOnly SameSite cookies, independent realm sessions, bounded process-local encrypted token storage, atomic refresh/logout with Origin and CSRF checks, local identity preview and optional realm session gates on existing development-only UI. No business API proxy, membership grant, live signup/recovery, workforce MFA enforcement or production route activation. Existing default preview unchanged; production /app and /admin remain blocked. Process-local session store invalidates on restart and is not multi-replica production design; Valkey/managed keys, revocation and transactional authorization remain. New CI pending. Official IAM/SEC gates remain open. See [BFF local setup](bff-local-setup.md).
