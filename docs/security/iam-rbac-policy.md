# IAM authorization, RBAC and tenant policy

Date: 2026-12-06 | Proposed policy defaults; implementation and fine-grained grants require review. No live permissions changed.

## Current foundation and migration constraints

database/migrations/0010_security.sql creates permissions, roles, role_permissions and tenant-bound api_keys with HMAC hashes, status and expiry. Existing roles ADMIN, OPERATOR, REVIEWER, READER and permission codes document:read/write, config:read/write, reconciliation:read/write, review:write and admin:keys are retained for compatibility until explicitly migrated. Current auth middleware uses prefix matching; SEC-04 must replace implicit/fallthrough authorization with exact method and route templates. Do not silently map an existing ADMIN machine key to a new human owner or platform administrator. Inventory current callers, maintain legacy behavior where safe, and explicitly review breaking restrictions and migration/revocation.

## Authorization decision

1. Recognize an explicit public route (exact allowed health method/path or approved public endpoint). All other routes require recognized authentication.
2. Validate JWT or machine key with distinct trust policies. Resolve active principal and credential status.
3. Resolve requested tenant from active membership or fixed machine-key tenant; never trust browser-selected tenant alone.
4. Resolve exact registered method+route to required permission. Unmapped, ambiguous, unrecognized or unsupported operations deny. Use one route-registration/policy source or parity tests that compare every registered route, including HEAD, OPTIONS, redirects and encoded path cases.
5. Check current grants and business context; constrain role delegation and resource ownership. Apply tenant-scoped query and RLS transaction.
6. Execute only authorized operation; record safe decision/audit metadata. Return 401 for absent/invalid identity, 403 for denied action, 404 where required by non-disclosure policy; consistent error envelope.

Default deny is enforced even when UI hides controls. An authenticated principal with no grant has no access. RBAC alone is insufficient for tenant boundaries and financial separation of duties.

## Customer role matrix — proposed human roles

A = candidate allow subject to active membership, object ownership and business checks; D = deny by default. Matrix reflects initial design discussion, not active grants or existing API-key roles.

| Operation | Owner | Admin | Operator | Reviewer | Viewer | Developer |
|---|---|---|---|---|---|---|
| View documents | A | A | A | A | A | D |
| Upload documents | A | A | A | D | D | D |
| Run OCR | A | A | A | D | D | D |
| Correct extraction | A | A | D | A | D | D |
| Approve reconciliation | D | D | D | A | D | D |
| Export results | A | A | A | A | D | D |
| Manage schemas | A | A | D | D | D | D |
| Manage workflows | A | A | D | D | D | D |
| Manage API keys | A | A | D | D | D | A |
| Manage users | A | A | D | D | D | D |
| Manage billing | A | D | D | D | D | D |
| View audit logs | A | A | D | D | D | D |

This is a proposed human-role baseline. API-key management is a sensitive delegation permission: a Developer cannot mint a key exceeding their own explicitly delegated scope; no indirect document access or role escalation. Export is independent of view permission, and exported contents need resource checks. Owner/Admin cannot self-assign reviewer to bypass separation of duties; enforce conflicts across combined roles. Reviewer approval requires resolved deterministic validation, source evidence, no prohibited self-approval and applicable step-up. Custom roles deferred until baseline roles and delegation policy are verified. Explicitly review matrix against existing API-key permissions and reconciliation workflow before activation.

## Workforce roles and support access

| Role | Intended scope | Explicit restrictions |
|---|---|---|
| Platform Admin | Platform configuration / tenant lifecycle | No implicit customer document access |
| Security Admin | Security events, identity control operations | No unrestricted tenant data or unreviewed privilege elevation |
| Support Agent | Authorized support metadata | Temporary scoped support grant, purpose, approval and expiry; no default document access |
| Billing Admin | Billing metadata and approved adjustments | No OCR/document payload access |
| Auditor | Read-only approved security/audit metadata | No mutation or broad document access |

Distinct workforce issuer, audience, role assignments and endpoints. Customer tokens cannot access platform routes and vice versa. Break-glass requires separate controlled account/grant, mandatory MFA, time bound and audit; not a permanent bypass. No tenant impersonation without explicit recorded authorization; support operations must be attributable to both workforce actor and target tenant. Audit role changes, invitations, key issue/revocation, support access, denied requests and approvals without sensitive payloads.

## Conceptual schema extension

| Entity | Key relationships / requirements |
|---|---|
| users | UUID; unique (identity_issuer, identity_subject); status; minimal profile, no passwords |
| tenants | Existing tenant records; lifecycle |
| tenant_memberships | Unique (user_id, tenant_id); active/suspended/revoked state |
| membership_roles | Tenant-consistent membership+role references; prevent cross-tenant role grants |
| roles / role_permissions / permissions | Existing global roles preserved; future tenant-specific roles explicitly scoped, migration reviewed |
| user_invitations | Tenant, intended identity, hashed single-use token, expiry, grant, inviter |
| platform_roles / platform_role_assignments | Separate workforce identities and assignments; never customer defaults |
| sessions | Server-side opaque session state or private store; revocation metadata, bounded expiry |
| security_events | Append-only scoped event records, redacted actor/resource IDs and decision |

These names are conceptual. Inspect existing schema before adding migrations; enforce uniqueness, foreign keys, tenant-consistent references and lifecycle semantics. Keep Keycloak database separate; do not query or write its internal tables for application authorization.

## Tenant isolation

Implement [tenant-isolation.md](tenant-isolation.md): migration/runtime roles separated, runtime NO SUPERUSER/NO BYPASSRLS/not table owner, ENABLE and FORCE RLS with USING/WITH CHECK as appropriate. For each transaction set verified tenant context using transaction-local set_config on the same database connection. Missing context denies; no session-global pooled context. Preserve application filters and test pooled connection reuse. RLS is not protection from compromised privileged migrations or arbitrary trusted runtime SQL; keep parameterized statements and least privilege.

Provide narrow pre-tenant identity and API-key lookup; constrain cross-tenant queue claim/dispatch then execute in tenant-local transactions. Validate queue payload IDs with authoritative records, not message tenant alone. Restrict artifact keys/downloads, SSE subscriptions, cache keys, exports, job results and logs. Two tenants must be tested with real non-bypass runtime roles, both success and failure cases.

## Acceptance

Route coverage, missing/invalid identity, wrong tenant, suspended/revoked member, privilege escalation, role combination, key delegation, customer/workforce cross-audience denial, resource ownership and self-approval tests. Add policy changes to CI. Do not mark SEC-04 or SEC-05 complete until corresponding independent gate evidence and rollback plan exist.

## 2026-12-06 — IAM-04 explicit route authorization slice
Replaced prefix/substring permission matching with an explicit 57-route method/template policy tied to the same Go ServeMux used for dispatch. Unmapped registration panics before listening; unknown/malformed paths and missing policy providers deny in authenticated mode. Public exceptions are exact GET/HEAD /health/live and /health/ready. GET policies also cover implicit HEAD; OPTIONS and unsupported methods deny unless explicitly registered. Noncanonical paths, encoded separators and ambiguous credentials deny; a malformed Authorization header cannot fall back to X-API-Key. Existing machine-key role grants preserved; no human role migration, OIDC or live login. API-key lookup rejects inactive/expired/missing-principal records; tests exercise positive/negative role decisions, credential carriers, tenant principal, all policy routes and actual server route registration. Explicit local disabled mode still relies on existing startup guard. New CI pending; no official IAM/SEC gate marked complete. Future resource-level/tenant RLS, membership, delegation and financial separation gates remain. No new dependencies, production exposure or data migration.

## 2026-12-06 IAM-04 human authorization foundation
Owner authorized implementation. Added additive migration 0019, separate human customer/workforce identity/grant schema, proposed role seeds without user assignments, active membership resolver, deny-by-default contextual policy and Go/database regression tests. See [implementation](iam-authorization-implementation.md). No live JWT dispatch, provisioning, resource loading, permission delegation, workforce access, transactional financial approval or RLS enabled. New CI pending. Prior IAM-03 real login smoke failed before callback; 8bb09758 corrects local test harness only. Official IAM/SEC gates remain open; no production migration/deployment.
