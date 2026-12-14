# IAM-02 — Local Keycloak identity infrastructure

Date: 2026-12-06. Source implementation only; CI verification pending. Local synthetic use, NOT a production configuration.

## Version and scope

Keycloak 26.8.2-3 (AMD64 manifest) and PostgreSQL 16.16-bookworm (AMD64 manifest) pinned by digest. References: [Keycloak release](https://www.keycloak.org/2026/11/keycloak-2682-released), [updated OpenJDK images](https://www.keycloak.org/2026/11/java4shell-vulnerability-cve-2026-114938), [Keycloak Docker Hub tags](https://hub.docker.com/r/keycloak/keycloak/tags), [PostgreSQL 16.16](https://www.postgresql.org/docs/release/16.16/), [PostgreSQL image](https://hub.docker.com/layers/library/postgres/16.16-bookworm/images/sha256-d755a91aff87574a57060f86ecc0d55f83ccb51ceec6ec6f904c1210d018d998). Review upstream security notices before any later release; digest locks are not vulnerability assessments. AMD64 selected for current Windows/CI environment; ARM support requires separate reviewed manifests.

Separate Compose project rpd-identity-local, separate named DB volume and internal data network, no DB host port. Only 127.0.0.1:8180 exposed. Existing OCR Compose is unchanged. Keycloak DB owner rpd_identity has no superuser, createdb, createrole, replication or bypassrls permissions. Separate bootstrap credential is not sent to Keycloak. Keycloak owns its own database/schema for migrations; this is not the application RLS runtime role.

## Local startup (PowerShell, repository root)

```powershell
python scripts/identity/init_local.py
docker compose --env-file .env.identity -f infrastructure/identity/keycloak/compose.yaml up -d
python scripts/identity/smoke_local.py
```

Python 3 and Docker Desktop running Linux containers required. Open http://127.0.0.1:8180/admin/ and use the local-identity-admin username with the generated RPD_IDENTITY_ADMIN_PASSWORD in .env.identity. Do not paste or screenshot this file. The generator creates independent random credentials exclusively, never overwrites or prints them; .env.identity is ignored by Git and Docker build context. On Windows enforce user-only file access via filesystem ACLs; POSIX creation mode 0600 is used where supported. Never reuse these dev secrets. Docker operators can inspect container environment; production requires protected secret injection. Bootstrap operator is a local test administrator, not an RPD workforce user; retire it before any future nonlocal deployment. Do not run this stack behind a public proxy or tunnel.

| Realm | Client | API audience | Issuer |
|---|---|---|---|
| rpd-customers | rpd-web | rpd-api | http://127.0.0.1:8180/realms/rpd-customers |
| rpd-platform | rpd-platform-web | rpd-platform-api | http://127.0.0.1:8180/realms/rpd-platform |

Exact callback placeholders use http://127.0.0.1:3000/auth/callback/customer and /auth/callback/platform. These routes are not implemented in Next.js yet. Both clients confidential, authorization code + S256, no implicit/password/service-account grants, no public registration. Audience mapper adds distinct custom access-token audiences. 5-minute access tokens, RS256, refresh reuse disabled; workforce session 15min idle/4h max, customer 30min/8h. Workforce default CONFIGURE_TOTP enrollment is configured; actual user MFA and step-up enforcement are not yet tested or certified. No real or synthetic human users are preloaded; only generated local bootstrap operator. Password recovery disabled pending mail, enrollment and legal review.

Keycloak start-dev is deliberately HTTP-only local. Production start, TLS, private management/admin routing, separate workforce host, secure backup/restore, rotation, high availability and actual human login tests remain open. Local admin-cli password grant used only by smoke inspection of disposable master realm; never enable this grant for RPD clients.

## Verification and shutdown

Smoke validates resolved port/network/image policy without printing config, readiness, DB role, issuer/JWKS, live client/realm settings, client secret import, audience mapper, disabled password grant, wrong redirect, missing PKCE and cross-realm client rejection. CI starts a disposable stack and repeats after restart. It does not yet issue or verify an end-user token. No raw container logs uploaded. Use docker compose ps to inspect status locally.

```powershell
docker compose --env-file .env.identity -f infrastructure/identity/keycloak/compose.yaml ps
docker compose --env-file .env.identity -f infrastructure/identity/keycloak/compose.yaml down
```

Down preserves identity database. Initial realm import skips already existing realms; editing JSON or generated secret values does not update existing credentials. Never overwrite .env.identity to fix login. Use reviewed rotation/provisioning later. For disposable local identities only, after explicit confirmation, down -v removes this identity project volume; do not apply to OCR/application DB. CI removes its own disposable volume. No live identity activation; existing Go AUTH_MODE and frontend preview remain unchanged.

## Remaining gates

IAM-01 named ownership/design approvals, IAM-02 production TLS, secret injection, upgrade and recovery tests, workforce MFA enrollment/login verification, IAM-03 JWT validation, IAM-04 membership and contextual permissions, IAM-05 BFF, IAM-06 RLS, SEC-01–05/manual acceptance. No official checklist item closed by source alone.

## 2026-12-06 IAM-03 verifier foundation
Prior corrected [identity smoke 47616959171](https://github.com/jahla2/rpd-docs/actions/runs/47616959171) passed both realms, role, PKCE/redirect checks and restart persistence; corrected Go authorization job passed. Added isolated Go OIDC access-token verifier with pinned golang-jwt/jwt/v5 v5.3.1, exact configured issuer/audience/azp/type, RS256, required exp/iat/subject, bounded lifetime/skew, trusted discovery, exact Keycloak JWKS URI, bounded response/time/cache and throttled rotation. No token-derived tenant or roles; JWTs are rejected by machine-key middleware before lookup. Local stdin-only identity-check command has no listener. Synthetic signed-token matrix, discovery, rotation/outage and credential separation tests added; CI pending. No JWT application auth mode or live browser login enabled. IAM-03 remains partial until actual IdP token integration, startup mode and membership authorization are independently verified. IAM/SEC accepted counts unchanged. Current Go 1.23 compatibility is a maintenance constraint, not a supported-production-runtime assurance; supported Go upgrade and dependency scan remain required.

## IAM-03 real issuer integration test
Added disposable customer authorization-code + S256 PKCE smoke using a temporary synthetic identity created through the local master admin API. Tests a real Keycloak-issued access token in the Go harness, and rejects actual ID/refresh tokens, wrong realm and tampered signature. Token values go via stdin; no credential or claim output. Deletes synthetic account in finally; CI destroys its own isolated identity volume. No RPD client password grant enabled. Workforce actual MFA login remains separate. CI includes Go verifier race tests and real-token integration before restart checks; new evidence pending. Local identity command is verification-only, not API access. Existing auth modes and tenant gates unchanged.

## 2026-12-06 IAM-05 local BFF slice
Added explicit RPD_LOCAL_BFF=synthetic mode for numeric loopback only. Local Keycloak code/PKCE/state/nonce, jose JWT/ID-token validation, opaque Secure HttpOnly SameSite cookies, independent realm sessions, bounded process-local encrypted token storage, atomic refresh/logout with Origin and CSRF checks, local identity preview and optional realm session gates on existing development-only UI. No business API proxy, membership grant, live signup/recovery, workforce MFA enforcement or production route activation. Existing default preview unchanged; production /app and /admin remain blocked. Process-local session store invalidates on restart and is not multi-replica production design; Valkey/managed keys, revocation and transactional authorization remain. New CI pending. Official IAM/SEC gates remain open. See [BFF local setup](bff-local-setup.md).
