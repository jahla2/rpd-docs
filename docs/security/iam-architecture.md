# IAM technical architecture — Keycloak + Go

Date: 2026-12-06 | Planned design, not implemented. See [ADR-001](adr-001-identity-and-access-management.md).

## Component responsibilities and boundaries

```mermaid
flowchart TD
  B[Customer / workforce browser] -->|HTTPS| E[Edge / NGINX]
  E --> W[Next.js BFF]
  E --> K[Keycloak OIDC]
  W <-->|Authorization code + PKCE / tokens| K
  W -->|Server-side session| S[Private session store]
  W -->|Access token| A[Go API]
  C[Machine API client] -->|Scoped API key over TLS| A
  A -->|OIDC metadata / JWKS| K
  A --> P[Go authorization and tenancy]
  P --> D[(Application PostgreSQL / RLS)]
  P --> Q[NATS / authorized job dispatch]
  P --> O[Private artifact storage]
  Q --> R[Go orchestrator / workers]
  R --> N[C++ native and Python OCR/AI]
  K --> I[(Separate identity PostgreSQL database)]
```

The public edge terminates verified HTTPS and applies bounded request/rate limits. Internal endpoints are not exposed directly to customers. Customer documents never need to be transferred to Keycloak. The browser does not obtain raw long-lived tokens. Identity data and document data have separate storage and privileges. The OCR/AI engine remains an untrusted processing boundary and cannot authorize payments or document access.

| Responsibility | Component |
|---|---|
| Login, registration/invitation, verification, password reset, credential hashing, MFA and passkeys, SSO | Keycloak |
| Signing, token issuance, rotation, OIDC discovery | Keycloak |
| OIDC callback, session lifecycle, CSRF, same-origin proxy | Next.js BFF |
| JWT verification, API-key authentication, principal resolution, authorization | Go API |
| Tenant memberships, roles/permissions, RLS, business approvals | Go + application PostgreSQL |
| Service credentials, private networking, queue subject restrictions, storage policies | Infrastructure + Go workers |
| Audit events, revocation decisions, incident handling | Application + identity operations |

## Identity domains and clients

Names below are illustrative planned identifiers, not deployed DNS/realms. Use a separate issuer for each realm and exact per-environment configuration; no wildcard issuer, audience or callback URL.

| Domain | Realm | BFF confidential client | API audience | Enrollment |
|---|---|---|---|---|
| Customer | rpd-customers | rpd-web | rpd-api | Controlled invitation / verified onboarding |
| Workforce | rpd-platform | rpd-platform-web | rpd-platform-api | Admin-provisioned; no public signup |

Workforce MFA mandatory; separate client scopes and audience mappers, no default customer membership. No identity linking based on email alone: use unique (issuer, subject) as identity key. Validate verified email only for approved account/invitation flows. Consider separate hosts and session-cookie namespaces for workforce. Keycloak administrative console is operator-restricted and is distinct from the RPD platform portal.

Do not enable implicit/password grants, broad redirect wildcards, unnecessary service-account grants or unapproved federation. Google/Microsoft SSO is an optional later capability, not a launch dependency. Customer invitation links are single-use, expiring, tied to tenant and intended recipient, with controlled membership assignment.

## Login and session flow

```mermaid
sequenceDiagram
  actor B as Browser
  participant W as Next.js BFF
  participant K as Keycloak
  participant S as Server session store
  participant A as Go API
  B->>W: Request login
  W-->>B: Redirect with state, nonce and PKCE challenge
  B->>K: Authenticate at IdP
  K-->>B: Redirect with authorization code
  B->>W: Callback code and state
  W->>K: Code exchange + verifier + client auth
  K-->>W: Signed tokens
  W->>W: Verify ID token and callback binding
  W->>S: Store encrypted tokens and identity
  W-->>B: Rotate/set opaque session cookie
  B->>W: Same-origin request with cookie
  W->>A: Valid access token + requested tenant context
  A->>A: Verify token, membership, route and object
  A-->>W: Authorized response or safe denial
  W-->>B: Response
```

Generate cryptographically random state, nonce and PKCE S256 verifier, bind to initiating short-lived session, consume once, reject replay and open redirects. Exact allowlisted callback and logout URLs. Do not accept ID tokens or refresh tokens as API access tokens. Use audited OIDC client libraries, not hand-written crypto. Refresh only server-side, rotate session IDs after authentication and privilege changes, coordinate concurrent refresh, revoke on reuse or failure. Logout invalidates local session and invokes supported IdP logout/revocation; distinguish immediate app-session revocation from already issued JWTs.

## JWT verification contract

Illustrative access-token claims; no real token/secret and not a guarantee of Keycloak's exact default claim layout:

```json
{
  "iss": "https://auth.example.invalid/realms/rpd-customers",
  "sub": "synthetic-subject",
  "aud": "rpd-api",
  "azp": "rpd-web",
  "scope": "openid profile",
  "iat": 1796510400,
  "exp": 1796510700,
  "jti": "synthetic-token-id"
}
```

- Go validates cryptographic signature, configured asymmetric algorithm (RS256 proposed), exact issuer, audience (string or array), expiration, not-before when present, bounded clock skew, nonempty subject and access-token profile. Validate authorized-party/client claim when required by the chosen profile; do not substitute azp for aud.
- Discover metadata only from preconfigured trusted HTTPS issuers, never arbitrary token-provided URLs. Bound HTTP timeouts, key cache TTL and unknown-kid refresh; reject untrusted key URLs and algorithm confusion. Rotate keys with overlap; fail closed for unverifiable tokens.
- Define the Keycloak access-token type/profile explicitly and reject ID/refresh tokens, unsigned tokens, wrong realm, audience or client, malformed/expired tokens. Test issuer and audience separation. Claims are identity assertions, not authoritative tenant roles.
- Resolve user by issuer+subject and current active membership/permissions from application DB. Handle role/membership revocation within an explicit bound; privileged actions check current session/security state and step-up requirements. No unrestricted role cache.
- Keep machine-key handling separate; reject ambiguous multiple credentials rather than downgrade invalid JWTs to API-key mode. Existing Bearer API-key compatibility and X-API-Key behavior must be inventoried and tested before changing.

## Proposed policy defaults (validate before activation)

| Setting | Initial design |
|---|---|
| Access JWT | 5 minutes; RS256 |
| Customer idle / absolute session | 30 minutes / 8 hours |
| Workforce idle / absolute session | Shorter than customer; final values pending |
| Refresh tokens | Rotation/reuse controls; server-side only |
| Cookie | Opaque random identifier, Secure, HttpOnly, SameSite=Lax where compatible; host-only, Path=/, __Host- prefix on HTTPS |
| Browser storage | No JWT, refresh token or API key in localStorage/sessionStorage |
| CSRF | Synchronizer or equivalent session-bound token and Origin validation for unsafe requests; no mutations on GET |
| Privileged MFA | Mandatory for workforce and tenant administrators; fresh step-up for high-risk actions |
| Session store | Private server-side store; Valkey proposed, evaluate operational and encryption requirements |
| Failure | Deny safely on missing session/membership/key or invalid configuration; no live bypass |

Encrypt server-side token material with managed keys, segregate sessions, bound TTL, minimize returned data, never log tokens, cookies, passwords, secrets or sensitive document text. SameSite is defense in depth, not the only CSRF control. Set CSP compatible with Next.js, frame restrictions, nosniff, referrer policy and HSTS on verified HTTPS. Disable permissive CORS; authorize downloads/SSE server-side and test expiry/revocation.

## Deployment and operational plan

Use version/digest-pinned supported Keycloak image, separate identity database/user, realm definitions without credentials, protected bootstrap, TLS with correct proxy/hostname config, restricted admin/management interfaces, health probes, encrypted backups and tested restore. Use secret injection (protected runtime secrets initially; OpenBao candidate) and rotation runbooks. No plaintext production secrets in Compose, realm exports, browser bundle or logs. Separate dev/staging/prod issuers and credentials; current development Compose remains loopback-only.

Valkey/Redis-compatible store for distributed session/rate limits is a proposed component, not installed. NATS service credentials/subject permissions and authenticated service channels (scoped credentials or mTLS based on deployment) are required before live integration. Preserve artifact evidence and deterministic financial decisions. Other proposed tools remain incremental: ClamAV, Trivy, govulncheck, pip-audit, npm audit, OWASP ZAP, OpenTelemetry/Grafana. Gitleaks source gate exists; no claim that these other tools are installed.

## Directory proposal

```text
apps/web/src/security/{oidc,session,csrf,permissions}/
apps/api/internal/auth/{jwt,oidc,apikey}/
apps/api/internal/{authorization,tenancy,security,audit}/
infrastructure/identity/keycloak/{realms,themes,config}/
infrastructure/nginx/
database/migrations/
tests/security/
docs/security/
```

Reconcile against actual repository packages rather than create duplicate layers. No schema or infrastructure changes in this document. See [RBAC and tenant policy](iam-rbac-policy.md) and [delivery checklist](iam-implementation-plan.md).

## 2026-12-06 IAM-02 local identity delivery
Owner authorized isolated Keycloak infrastructure. [Local setup](keycloak-local-setup.md) documents pinned AMD64 Keycloak 26.8.2-3 and PostgreSQL 16.16, independent Compose/network/volume, least-privilege identity database role, generated ignored credentials, two confidential realms and exact callback/audience/PKCE configuration. Workforce OTP enrollment configured, no live user login or MFA assurance yet. CI smoke checks resolved config, discovery, actual policy and restart persistence; pending verification. Earlier auth CI 47616200611 failed because field-definition test referenced removed helper; fdc038d corrected test to actual method/path semantics and added unsupported-method rejection, no policy weakened. IAM-02 remains partial; IAM 0/28, SEC 0/18 and UI 37/50 remain unchanged until evidence and approvals. Existing OCR Compose and API auth mode unchanged. No production exposure or live credentials.

## 2026-12-06 IAM-03 verifier foundation
Prior corrected [identity smoke 47616959171](https://github.com/jahla2/rpd-docs/actions/runs/47616959171) passed both realms, role, PKCE/redirect checks and restart persistence; corrected Go authorization job passed. Added isolated Go OIDC access-token verifier with pinned golang-jwt/jwt/v5 v5.3.1, exact configured issuer/audience/azp/type, RS256, required exp/iat/subject, bounded lifetime/skew, trusted discovery, exact Keycloak JWKS URI, bounded response/time/cache and throttled rotation. No token-derived tenant or roles; JWTs are rejected by machine-key middleware before lookup. Local stdin-only identity-check command has no listener. Synthetic signed-token matrix, discovery, rotation/outage and credential separation tests added; CI pending. No JWT application auth mode or live browser login enabled. IAM-03 remains partial until actual IdP token integration, startup mode and membership authorization are independently verified. IAM/SEC accepted counts unchanged. Current Go 1.23 compatibility is a maintenance constraint, not a supported-production-runtime assurance; supported Go upgrade and dependency scan remain required.

## IAM-03 real issuer integration test
Added disposable customer authorization-code + S256 PKCE smoke using a temporary synthetic identity created through the local master admin API. Tests a real Keycloak-issued access token in the Go harness, and rejects actual ID/refresh tokens, wrong realm and tampered signature. Token values go via stdin; no credential or claim output. Deletes synthetic account in finally; CI destroys its own isolated identity volume. No RPD client password grant enabled. Workforce actual MFA login remains separate. CI includes Go verifier race tests and real-token integration before restart checks; new evidence pending. Local identity command is verification-only, not API access. Existing auth modes and tenant gates unchanged.

## 2026-12-06 IAM-05 local BFF slice
Added explicit RPD_LOCAL_BFF=synthetic mode for numeric loopback only. Local Keycloak code/PKCE/state/nonce, jose JWT/ID-token validation, opaque Secure HttpOnly SameSite cookies, independent realm sessions, bounded process-local encrypted token storage, atomic refresh/logout with Origin and CSRF checks, local identity preview and optional realm session gates on existing development-only UI. No business API proxy, membership grant, live signup/recovery, workforce MFA enforcement or production route activation. Existing default preview unchanged; production /app and /admin remain blocked. Process-local session store invalidates on restart and is not multi-replica production design; Valkey/managed keys, revocation and transactional authorization remain. New CI pending. Official IAM/SEC gates remain open. See [BFF local setup](bff-local-setup.md).
