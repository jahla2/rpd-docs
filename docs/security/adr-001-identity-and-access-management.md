# ADR-001 — Identity and Access Management

Date: 2026-12-06
Status: Architecture direction accepted by owner; detailed configuration and implementation acceptance pending.
Scope: RPD-Docs, SEC-02–05, U5.01/M0. Baseline: c40fea86.
Decision record only: no runtime change, production authorization or new completed security gate.

## Context

RPD-Docs uses Next.js/React, Go API/orchestrator, Python and C++ document engines, PostgreSQL, NATS JetStream and local/S3 artifact storage. The existing Go API uses HMAC-hashed API keys and seeded ADMIN, OPERATOR, REVIEWER and READER roles (database/migrations/0010_security.sql). Explicit startup guards and Gitleaks are in place. The customer and workforce portals are synthetic previews, not live identities. Existing prefix-based route permissions and application tenant filters require hardening. SEC-01–18 remains the authoritative security tracker.

## Decision

Adopt a hybrid IAM architecture:
- Self-host Keycloak as the OIDC/OAuth 2.0 identity provider (IdP). Use its account, password, email verification, recovery, MFA, SSO, signing keys and token lifecycle capabilities rather than implement password or token-issuance protocols ourselves.
- Use Next.js as a backend-for-frontend (BFF), with an opaque browser session and server-side token custody.
- Use established Go OIDC/JWT verification libraries; implement RPD's own application authorization, route policies, tenant membership, resource-level decisions, approval separation and security audit in Go/PostgreSQL.
- Retain current machine API keys with scoped permissions, separate authentication path and tenant identity. Do not silently invalidate existing keys during the migration.
- Use separate customer and workforce realms, client registrations, trusted issuers and audiences; no implicit access from workforce roles to customer data.
- Enforce tenant isolation with transaction-local tenant context, PostgreSQL RLS and non-bypass runtime roles, plus storage/queue authorization.

JWT is a token format, not an identity provider or authorization policy. A valid JWT identifies an authenticated principal; it does not by itself grant permission to a document or tenant.

## Alternatives considered

| Option | Trade-off | Decision |
|---|---|---|
| Self-hosted Keycloak | Open-source Apache 2.0; operational responsibility, upgrades and identity database required | Selected |
| Duende IdentityServer | Mature .NET-centric framework; production licensing and custom host/service integration to assess | Alternative, not selected |
| ZITADEL | Established IdP; deployment and license obligations to evaluate | Alternative, not selected |
| Auth0 / external managed IdP | Reduced infrastructure work; external dependency, data processing, pricing and portability considerations | Not selected initially |
| Custom Go authentication server | Full ownership but substantial protocol, password, recovery, key rotation and security maintenance burden | Rejected for initial architecture |

Verify current supported versions, dependencies and applicable licenses before implementation. The choice of Keycloak is not a claim that every configuration is secure or maintenance-free.

## Consequences and constraints

Operate a separate identity database, TLS, scoped credentials, backup/restore, email delivery, administrative access and update process. Keep provider configuration reproducible and secrets out of Git. New dependency versions, realm/client identifiers, domain names, session defaults, library selections, session-store choice, custom role semantics and operational ownership require implementation review. Use local synthetic identities only until the applicable security and UI gates pass.

If Keycloak is unavailable, existing API-key integrations may continue only according to their independently verified policy. New browser login/refresh must fail safely; cached signing keys and sessions must have bounded validity. Never fall back to disabled authentication in staging/production.

## Acceptance and scope control

The owner approved documenting this architecture, not implementing or deploying it in this commit. No existing checklist item becomes complete on an ADR alone. IAM-01 records design review and approval evidence before IAM-02. Preserve UI-first and M0–M6 requirements, explicit manual acceptance, SEC-01–05 prerequisites, negative testing and independent release approval.

See [technical architecture](iam-architecture.md), [RBAC policy](iam-rbac-policy.md), [implementation plan](iam-implementation-plan.md), [security checklist](implementation-checklist.md).

References for engineering review: [Keycloak documentation](https://www.keycloak.org/documentation), [OpenID Connect Core](https://openid.net/specs/openid-connect-core-1_0.html), [OAuth security BCP RFC 9700](https://www.rfc-editor.org/rfc/rfc9700), [JWT BCP RFC 8725](https://www.rfc-editor.org/rfc/rfc8725), [PostgreSQL row security](https://www.postgresql.org/docs/current/ddl-rowsecurity.html).
