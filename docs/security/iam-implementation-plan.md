# IAM implementation plan — Enterprise Security Foundation

## Verified continuation checkpoint — 2026-12-14

Source baseline `9963c2cde24fd0a5fc08c118c049f810f4ca71ae` (111 commits after the December 3 checkpoint) is verified: [Web preview 48418752300](https://github.com/jahla2/rpd-docs/actions/runs/48418752300) passed 92 unit, 268 production browser and 219 development browser tests (579 total, zero failures); [backend CI 48418752397](https://github.com/jahla2/rpd-docs/actions/runs/48418752397) passed all eight jobs; [unified local smoke 48418752229](https://github.com/jahla2/rpd-docs/actions/runs/48418752229), [BFF 48418752405](https://github.com/jahla2/rpd-docs/actions/runs/48418752405), [identity 48418752306](https://github.com/jahla2/rpd-docs/actions/runs/48418752306) and [security source gates 48418752224](https://github.com/jahla2/rpd-docs/actions/runs/48418752224) passed. The prior Keycloak readiness failure is resolved in CI. Unified Phase A automated evidence is green: actual synthetic sign-in, restricted two-tenant read access, legacy OCR API readiness and restart persistence. No real uploads, worker isolation or production acceptance inferred.

U2.04–07 and U4.01–09 are already checked. Official UI/integration/release checklist remains 37/50 (74%); UI-only 37/42 (88.1%); formal IAM 0/28 and SEC 0/18 acceptance remain open. Manual gates U0.04, U1.17, U2.08, U3.03 and U4.10 remain open. New maintenance: require active healthchecks for all nine health-checked unified services, reject missing/disabled/invalid probes and add regression coverage for unsafe probes and unresolved Compose interpolation. New source CI pending; baseline results above are not results for this change. Next: verify maintenance CI, owner/manual UI acceptance and IAM/SEC prerequisite evidence before any further authenticated document processing or Phase B expansion. No backend business logic, public routes, deployment, dependencies, real credentials or production changes.

Date: 2026-12-06 | Architecture direction accepted; execution plan only.
Baseline: c40fea86. Official U0–U6 37/50; UI 37/42; SEC-01–18 0/18 fully verified at baseline. Separate IAM subtracker: 0/28 accepted. This does not increase official denominators.

Read [ADR-001](adr-001-identity-and-access-management.md), [architecture](iam-architecture.md), [RBAC policy](iam-rbac-policy.md) and [SEC checklist](implementation-checklist.md) together. Do not infer implementation from documentation.

## IAM-01 — Architecture and threat review (SEC-01/02/04/05)

- [ ] Record reviewed Keycloak decision and named technical/operational/security owners; confirm version/license and alternatives.
- [ ] Review customer/workforce realms, clients, issuers, audiences and boundaries against source-grounded inventory.
- [ ] Approve role/permission matrix, legacy API-key compatibility, resource ownership and separation of duties.
- [ ] Finalize token/session/credential policies, permitted inputs and acceptance/rollback criteria.

Exit: signed-off design decisions and owners, route/schema inventory and remaining risks recorded; no production exposure. ADR direction is accepted; all four tasks remain open pending their full evidence.

## IAM-02 — Identity infrastructure (SEC-02/03/04)

- [ ] Add reproducible local-only Keycloak Docker profile pinned to reviewed supported version/digest; no changes to existing default stack without tests.
- [ ] Provision separate identity database and least-privilege role; test startup, health and clean/upgrade provisioning.
- [ ] Configure customer/workforce realms, confidential clients, exact callbacks, audience mapping, MFA and synthetic accounts; no committed secrets.
- [ ] Configure TLS/proxy, administrative restrictions, secret injection, rotation and encrypted backup/restore plan; verify startup rejects invalid settings.

Exit: isolated synthetic local IdP, positive/negative configuration tests, reproducible configuration and rollback. No public IdP exposure or production provisioning.

## IAM-03 — Go authentication engine (SEC-02/03/04)

- [ ] Implement trusted OIDC discovery and bounded JWKS cache/rotation with established Go libraries.
- [ ] Validate signature, algorithm, issuer, audience, expiry, access-token profile and identity claims; reject cross-realm and ID-token substitution.
- [ ] Preserve machine API-key authentication and hashing; explicit credential dispatch, ambiguity and downgrade tests.
- [ ] Extend startup configuration only for supported auth modes; fail closed on missing/invalid configuration, no local bypass in staging/production.

Exit: signed synthetic access-token integration tests against local IdP, invalid-token matrix, key rotation/outage behavior, existing API-key regressions green.

## IAM-04 — RBAC and authorization (SEC-04/05)

- [ ] Inventory all registered method/route pairs and explicit permissions, public exceptions, safe HEAD/OPTIONS behavior and policy parity.
- [ ] Add reviewed tenant membership and role-assignment schema/migrations preserving existing keys/roles and platform separation.
- [ ] Implement default-deny route authorization, verified tenant resolution, scoped resource checks and auditable delegation.
- [ ] Add role escalation, revoked membership/key, unauthorized export, cross-realm, support grant and self-approval negative tests.

Exit: all endpoints explicitly authorized, protected operations denied by default and policy tests green. Exact endpoint permission hardening may be delivered as a separate bounded maintenance slice earlier, without enabling live login.

## IAM-05 — Next.js account integration (SEC-03/04)

- [ ] Implement BFF authorization-code flow with PKCE, state/nonce, protected server sessions, cookie and CSRF controls; no browser token exposure.
- [ ] Integrate approved login/invitation/email verification/password recovery with Keycloak-managed credentials; synthetic environment only.
- [ ] Implement session rotation, refresh concurrency, logout/revocation and MFA step-up; test IdP failure and expiry.
- [ ] Protect workspace and separate platform routes server-side; preserve demo mode isolation, accessibility and responsive regressions.

Exit: end-to-end synthetic browser login, revocation, CSRF and negative route tests; bundle sentinel and no credential leakage evidence. No live workspace until SEC-02–05 and applicable U5 prerequisites verified.

## IAM-06 — Tenant isolation (SEC-05/06)

- [ ] Inventory tenant-owned tables, relationships, runtime identities, views/functions and storage/queue paths.
- [ ] Implement staged migration to non-bypass roles, tenant-local transactions and RLS; test clean and upgrade migrations.
- [ ] Authorize private storage objects, queue messages, SSE/exports and background worker execution by verified tenant context.
- [ ] Run two-tenant read/write/delete/join/queue/storage/connection-reuse tests, role bypass and restore/recovery checks.

Exit: cross-tenant access denied at API, DB and resource boundaries; no unrestricted worker bypass; rollback does not reopen data exposure.

## IAM-07 — Security acceptance (SEC-01–05 and applicable release gates)

- [ ] Complete expired/forged/malformed/wrong-issuer/audience token and missing-auth startup matrix.
- [ ] Complete tenant isolation, authorization policy parity, escalation, privileged action and resource-level negative tests.
- [ ] Verify MFA/recovery, revocation, secret/session/signing-key rotation, outage behavior, bundle and log redaction.
- [ ] Run full backend/frontend/security CI, dependency and container checks, authorized staging review; record evidence, residual risks and reviewer/owner acceptance.

Exit: IAM gates evidenced; official SEC tasks checked only when entire authoritative criteria pass. Independent security/legal review and U6/M6 release gates remain separate.

## Delivery rules

- Before coding, fetch current branch HEAD and inspect source, relevant docs and CI. Complete one bounded change with regression tests. Preserve original financial/OCR behavior, evidence and no automatic AI approval.
- Preserve UI-first acceptance, SEC-01–05 prerequisites, and M0 safety gates. Do not connect real login, customer data or publicly deploy without explicit applicable approvals.
- Use synthetic fixtures only. Use reviewed dependencies, pinned versions and no secret material in repository, logs, screenshots or artifacts.
- Maintain existing frontend automated checks, six responsive widths and manual 200% zoom/screen reader/owner acceptance; run Go, database, Python, C++, full E2E, security scanning. Add IAM-specific unit/integration/browser and two-tenant tests. Never weaken failing tests to mark completion.
- For each task record exact commit, CI URLs, environment, actual counts, positive/negative outcomes, residual risks, reviewer and rollback. No fake test success; pending evidence remains unchecked.
- Keep feature branch feat/mvp-foundation; no merge, force push, production deployment or unauthorized data migrations. If rollout fails, disable affected new feature while maintaining authentication; never revert to disabled auth or RLS bypass for live data.

## Immediate next deliverable

IAM-01 design review: reconcile legacy route permissions, role matrix and tenant schema; define identity owner and deployment constraints. Complete outstanding SEC-01–03 evidence and manual UI gates. Then provision isolated synthetic Keycloak infrastructure in a separately authorized implementation change. Exact route default-deny maintenance can be sequenced independently if approved. No live functionality is authorized by this plan.

## 2026-12-06 — IAM-04 explicit route authorization slice
Replaced prefix/substring permission matching with an explicit 57-route method/template policy tied to the same Go ServeMux used for dispatch. Unmapped registration panics before listening; unknown/malformed paths and missing policy providers deny in authenticated mode. Public exceptions are exact GET/HEAD /health/live and /health/ready. GET policies also cover implicit HEAD; OPTIONS and unsupported methods deny unless explicitly registered. Noncanonical paths, encoded separators and ambiguous credentials deny; a malformed Authorization header cannot fall back to X-API-Key. Existing machine-key role grants preserved; no human role migration, OIDC or live login. API-key lookup rejects inactive/expired/missing-principal records; tests exercise positive/negative role decisions, credential carriers, tenant principal, all policy routes and actual server route registration. Explicit local disabled mode still relies on existing startup guard. New CI pending; no official IAM/SEC gate marked complete. Future resource-level/tenant RLS, membership, delegation and financial separation gates remain. No new dependencies, production exposure or data migration.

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

## 2026-12-06 IAM-06 staged RLS foundation
Owner authorized implementation. Reviewed migrations 0001–0019 and added catalog-checked inventory, opt-in sandbox policies, non-bypass login, narrow grants, composite parent checks and Go transaction/read adapter with dedicated PostgreSQL CI. See [RLS sandbox](rls-sandbox-implementation.md). Existing Compose and migration runner unchanged; no production or live user/worker access. New CI pending; all official IAM/SEC acceptance gates remain open. Prior BFF browser and baseline CI passed at e784e7bc.

## IAM-06 phase 2A — restricted metadata runtime and delivery authorization
Phase 1 CI 47662335252 passed. Added separate read-only sandbox HTTP runtime (document/job metadata), shared actual API query helpers, non-login restricted SECURITY DEFINER key lookup owner and execute-only lookup login, authenticated tenant context (no header fallback), two-tenant HTTP tests. New runtime is opt-in and loopback only; phase 2 SQL is outside normal migration runner. Existing orchestrator subscription now requires matching durable outbox JSON and consistent tenant/job/document/run before pipeline or retry mutation; unmatched legacy direct messages are rejected. This does not yet provide authenticated NATS, restricted worker SQL, storage path validation or reconciliation delivery isolation. No production or live human access. New CI pending; all formal gates remain open.

## 2026-12-07 IAM-06 phase 2B — restricted worker ledger slice
Added isolated OCR and reconciliation logins with forced RLS, distinct queue subject read policies, narrow grants and tenant/job/run composite FKs for steps/attempts. OCR sandbox claim/fail uses transaction-local tenant context and exact durable delivery verification, duplicate and stale attempt denial, maximum three attempts; no actual OCR completion or financial mutation. Reconciliation restricted role is read-only. Existing reconciliation subscription checks durable outbox before execute/retry (legacy direct deliveries without durable records denied). Existing full worker pools remain privileged. Phase 2A lookup startup failed on schema name resolution; fixed via catalog OID privilege inspection without granting schema/table access. CI pending. Authenticated NATS, crash lease/fencing, complete worker SQL migration, artifact isolation and end-to-end two-tenant processing remain open. No production activation. Formal IAM/SEC counts unchanged.

## 2026-12-08 — isolated connected customer preview
Owner requested frontend/backend connection. First bounded slice: actual Keycloak customer session -> fixed Go OIDC endpoint -> one-statement active membership and document:view grant + tenant RLS metadata projection; dedicated Docker PostgreSQL on 55432 and Go loopback 8182, explicit synthetic provisioning, browser CI. No automatic signup, actual OCR writes, storage or worker activation. See [connected preview](connected-preview.md). Existing UI-first and production gates remain open. Phase 2A test pool DSN parsing corrected; CI pending.

## 2026-12-10 — unified local Phase A
Owner authorized unified local Compose development integration. Added isolated rpd-unified-dev project, generated credentials and startup validation, PostgreSQL 16 processing/identity/preview database boundaries, two fail-closed local initialization jobs, fixed internal transport for browser-facing Keycloak issuer, containerized frontend and restricted Go preview, all existing OCR components, and dedicated container/browser CI. No default stack changes, no live signup/uploads or actual worker RLS activation. See [unified local setup](unified-local.md). CI pending; official counts unchanged.
