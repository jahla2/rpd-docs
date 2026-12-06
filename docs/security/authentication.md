# Authentication and production configuration

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

Baseline: API-key HMAC validation, expiry and RBAC exist; config defaults AUTH_MODE=disabled. Web authentication is a fictional preview. No live identity claims.

## Implementation
- Define explicit environment modes; production and unknown environment values fail closed. Disabled auth allowed only in explicit isolated local/test configuration, never on externally reachable listeners. Require nonempty strong secrets, approved identity endpoints, TLS and private service networking; fail startup before accepting requests.
- Use OIDC authorization code with PKCE, state and nonce; validate signatures, issuer, audience, expiration and key rotation. Server/BFF session uses Secure, HttpOnly, appropriate SameSite cookie, expiry, revocation and CSRF protection. Enforce membership and MFA for privileged users; avoid storing long-lived credentials in browser storage.
- Keep customer machine API keys separately scoped, hashed with secret pepper, expiration/revocation and audit. Show newly issued key once; rotation plan and compromised-key revocation.
- Inventory every method/path and enforce explicit permission plus object authorization; unknown routes/permissions deny. Enforce least privilege for read/write/review/admin. Never trust a UI role or tenant selection. Use safe error messages and pre-auth rate limits.
- Configure CSP appropriate to Next.js, frame restrictions, HSTS on verified HTTPS, nosniff, referrer policy and restrictive CORS; test integration, not blindly apply incompatible headers.

## Acceptance
Startup matrix, route-permission parity, unauthenticated requests, wrong issuer/audience/expiry, role escalation, revoked session/key, CSRF, tenant switching, logout, MFA and recovery. Preserve existing machine API regressions. No credential entry until verified identity path is ready.

## SEC-02 first startup guard — 2026-12-06
API startup now requires explicit APP_ENV and AUTH_MODE and validates configuration before infrastructure connections or listener startup. Disabled authentication is limited to development/test on numeric loopback; the tracked development Compose stack explicitly opts in to its container-only :8080 listener with RPD_LOCAL_COMPOSE=true and loopback-bound published host ports. This flag is trusted deployment configuration, not network verification; never use it with externally exposed networking. The default Compose stack is development-only. Staging/production require an accepted API-key mode and a pepper of at least 32 non-padding bytes (length check, not entropy proof). Canonical mode is api-key; api_key, apikey and enabled are compatibility aliases. Direct native development must set APP_ENV=development and AUTH_MODE=disabled (or explicit API-key mode), and defaults to 127.0.0.1:8080. No secret value is included in validation errors. Matrix tests added; CI/runtime verification pending. SEC-02 remains open: secure database/queue/storage transport and credentials, TLS, deployment topology, end-to-end startup rejection and remaining security gates are not yet proven. No live web identity or production approval.
