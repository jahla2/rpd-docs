# IAM-03 — Go JWT access-token verifier

Local verification slice, not live API authentication. Uses golang-jwt/jwt/v5 v5.3.1 (pinned version and module checksums), standard Go RSA public-key representation and bounded Keycloak JWKS discovery/cache. See [architecture](iam-architecture.md) and [IAM checklist](iam-implementation-plan.md).

## Trust policy

- Configured issuer, audience and authorized-party client are exact; separate customer and platform verifiers. HTTPS required except explicit numeric loopback test flag. No redirects or environment proxies for discovery/key fetches. Metadata issuer and JWKS URL must equal configured issuer and its Keycloak certs path.
- RS256 only, RSA signing keys 2048–8192 bits, required kid, 16 KiB compact token limit, 256 KiB response limit, 64 key entries, 5s HTTP timeout, 5-minute cache and 10-second refresh throttle. No stale key after expiry. New kid may be denied during throttle window. Emergency key compromise requires explicit cache/session revocation strategy before production.
- Required exp, iat, subject, issuer, audience, azp and signed Keycloak typ=Bearer; 15-second skew, max 5-minute declared token lifetime. Reject ID/refresh tokens, none/HS256, key URL/embedded key and critical extension headers. JWT roles, tenant claims and permissions are ignored.
- Existing API-key mode rejects JWT credentials before lookup; no JWT-to-key downgrade. No new live auth mode, no user membership or permissions from verifier result. No production endpoints or user data access enabled.

## Local verification

From repository root, after [local Keycloak setup](keycloak-local-setup.md), with Go installed:

```powershell
go test ./apps/api/internal/auth/oidc
go build -o "$env:TEMP/rpd-identity-check.exe" ./apps/api/cmd/identity-check
python scripts/identity/jwt_smoke_local.py "$env:TEMP/rpd-identity-check.exe"
```

The command reads tokens only through stdin and prints generic results. The Python integration creates and deletes a disposable customer user, uses real authorization-code/PKCE flow and verifies access/ID/refresh, cross-realm and tampered tokens. Run only against the isolated local test instance; no real credentials. Unit tests simulate rotation, outage, untrusted discovery and signed claim matrix. CI pending for this delivery. Go 1.23 is existing CI baseline; move to a supported Go release and run vulnerability scanning before production.

## Remaining

Live dual-mode credential routing with trusted membership lookup, bounded revocation, service topology, full workforce MFA login, BFF/session/CSRF, database RLS and cross-tenant tests. Validate concurrency and discovery configuration in target deployment; no live access or production claim. Rollback: keep existing API-key auth mode and disable any future JWT feature without bypassing authorization.
