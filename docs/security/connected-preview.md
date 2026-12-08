# Connected local customer preview

Explicit synthetic integration only. Do not use real documents or deploy. The default API/worker stacks remain unchanged and the existing workspace remains a demo. This route connects actual Keycloak customer authentication to a Go verifier, a database-authoritative viewer grant, forced PostgreSQL RLS and actual document/job metadata. No API-key impersonation, no browser access tokens and no fallback tenant. Membership and metadata are checked in one SQL statement. The database contains fixture metadata, not uploaded OCR output.

## Local startup (Windows PowerShell)

From repository root, Docker Desktop Linux containers running, Python 3, Go and Node 24 installed:

```powershell
if (!(Test-Path .env.identity)) { python scripts/identity/init_local.py }
docker compose --env-file .env.identity -f infrastructure/identity/keycloak/compose.yaml up -d
python scripts/identity/smoke_local.py
python scripts/identity/connected_preview.py
```

Create an enabled synthetic customer in the local Keycloak admin console, realm rpd-customers. Set non-temporary test password, first/last name and verified example.invalid email. Copy the user's internal ID (UUID), not username. Explicitly provision a read-only membership in synthetic company A:

```powershell
python scripts/identity/connected_preview.py --subject YOUR_KEYCLOAK_USER_UUID
```

Start Go in a separate PowerShell from root:
```powershell
Get-Content .env.connected-preview | ForEach-Object {
  if ($_ -match '^RPD_RLS_TEST_DATABASE_URL=(.+)$') { $env:RPD_RLS_TEST_DATABASE_URL=$Matches[1] }
}
$env:APP_ENV='development'
$env:RPD_CONNECTED_PREVIEW='synthetic'
go run ./apps/api/cmd/customer-preview
```

Start Next in a third PowerShell from root:
```powershell
Get-Content .env.identity | ForEach-Object {
  if ($_ -match '^(RPD_(CUSTOMER|WORKFORCE)_CLIENT_SECRET)=([a-f0-9]{64})$') {
    [Environment]::SetEnvironmentVariable($Matches[1],$Matches[3],'Process')
  }
}
$env:RPD_LOCAL_BFF='synthetic'
$env:RPD_CONNECTED_PREVIEW='synthetic'
cd apps/web
npm ci
npm run dev -- --hostname 127.0.0.1
```

Visit http://127.0.0.1:3000/login, sign in, then Open connected document preview. A can see sample-company-a.pdf and its queued job; B must deny. Without membership no access. Refresh from identity preview when access token expires. API is loopback 8182, isolated application DB 55432, identity 8180. Existing 5432/8080 stack unaffected. Stop the preview using Ctrl+C and docker compose --env-file .env.connected-preview -f infrastructure/identity/connected-preview/compose.yaml down (preserves volume). Keep both env files private. Never reuse real user IDs. No automatic signup, tenant onboarding, uploads, OCR execution, download, payment, live admin access, or worker RLS activation. CI checks actual browser/Keycloak/Go/DB integration; pending verification. Formal acceptance remains open.
