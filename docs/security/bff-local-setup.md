# IAM-05 — Local BFF authentication slice

Source implementation, verification pending. Explicit synthetic development/CI mode only. Default preview and existing machine API remain unchanged. Do not expose via reverse proxy/tunnel, do not use real users or production credentials.

## Run locally

Start the separate Keycloak stack per [local setup](keycloak-local-setup.md). Use Node 24 and generated local secrets. From repository root in PowerShell:
```powershell
git pull --ff-only origin feat/mvp-foundation
Get-Content .env.identity | ForEach-Object {
  if ($_ -match '^(RPD_(CUSTOMER|WORKFORCE)_CLIENT_SECRET)=([a-f0-9]{64})$') {
    [Environment]::SetEnvironmentVariable($Matches[1], $Matches[3], 'Process')
  }
}
$env:RPD_LOCAL_BFF = 'synthetic'
cd apps/web
npm ci
npm run dev -- --hostname 127.0.0.1
```
Open http://127.0.0.1:3000/login (not localhost). Create a disposable synthetic user in the appropriate realm using the local admin console; workforce OTP enrollment may be required. No credentials should be pasted into chat or saved in source. To return to default preview stop the server and remove Env:RPD_LOCAL_BFF from the shell.

## Controls and boundaries

- Separate local realm login, exact callback, one-use 5-minute state/nonce/S256 flow bound to random cookie. Fixed loopback issuer, discovery endpoints verified, no redirects for token fetch, bounded response/time. JOSE dependency pinned (6.2.19; registry install verifies locked digest); signed access and ID tokens checked against trusted issuer, audience, client and subject; nonce bound at initial callback. Tokens never returned to browser, no untrusted role/tenant claims.
- Opaque 256-bit cookie handles, Secure/HttpOnly/SameSite=Lax, separate realm namespaces, hashed handles server-side, AES-GCM encrypted token material with process-generated key, bounded 512 pending flows/sessions each. Idle 30/15 minutes and absolute 8/4 hours; explicit refresh extends idle, rotates cookie and consumes prior handle before network I/O; refresh failure ends local session. No background refresh; page is identity-only, not an authenticated business API.
- POST login/refresh/logout require exact Origin. Refresh/logout require session-bound CSRF. Logout consumes local session immediately and attempts Keycloak backchannel logout; failure clearly reported. Callback errors generic, no secrets or raw claims displayed.
- /identity-preview/customer and /identity-preview/platform are local synthetic session pages. Existing /app and /admin development-only previews additionally require corresponding realm session when mode is enabled, not role authorization. Production build /app and /admin remain unavailable. No human JWT business access, no frontend API proxy, no actual tenant or workforce role grant, no live registration/recovery.
- Process-local session storage is deliberately temporary (restart loses sessions, no distributed refresh or revocation). Before real use require HTTPS, protected session store and managed encryption keys, revocation/fresh MFA, invitation/recovery, Go integration with membership and resource checks and RLS. Cookie security depends on trusted loopback browser support; never relax Secure for production. Runtime bind must be 127.0.0.1. No production release approval.

## Browser verification
The separate Local BFF identity smoke workflow builds the locked web app and starts the disposable Keycloak stack. Tests real customer login, forged callback, cross-origin start, secure cookie, browser token storage, production preview rejection, customer/workforce separation, invalid CSRF, rotated cookie replay and logout. No screenshots, traces or video; synthetic test account removed in finally and CI identity volume removed. Workflow results pending. Run locally only against disposable local Keycloak from apps/web: npm run build; npx playwright test --config=playwright.identity.config.ts (port 3000 must be free). Never use real identities or shared environment.
