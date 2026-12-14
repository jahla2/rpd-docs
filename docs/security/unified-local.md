# Unified local development — Phase A

## Verified continuation checkpoint — 2026-12-14

Source baseline `9963c2cde24fd0a5fc08c118c049f810f4ca71ae` (111 commits after the December 3 checkpoint) is verified: [Web preview 48418752300](https://github.com/jahla2/rpd-docs/actions/runs/48418752300) passed 92 unit, 268 production browser and 219 development browser tests (579 total, zero failures); [backend CI 48418752397](https://github.com/jahla2/rpd-docs/actions/runs/48418752397) passed all eight jobs; [unified local smoke 48418752229](https://github.com/jahla2/rpd-docs/actions/runs/48418752229), [BFF 48418752405](https://github.com/jahla2/rpd-docs/actions/runs/48418752405), [identity 48418752306](https://github.com/jahla2/rpd-docs/actions/runs/48418752306) and [security source gates 48418752224](https://github.com/jahla2/rpd-docs/actions/runs/48418752224) passed. The prior Keycloak readiness failure is resolved in CI. Unified Phase A automated evidence is green: actual synthetic sign-in, restricted two-tenant read access, legacy OCR API readiness and restart persistence. No real uploads, worker isolation or production acceptance inferred.

U2.04–07 and U4.01–09 are already checked. Official UI/integration/release checklist remains 37/50 (74%); UI-only 37/42 (88.1%); formal IAM 0/28 and SEC 0/18 acceptance remain open. Manual gates U0.04, U1.17, U2.08, U3.03 and U4.10 remain open. New maintenance: require active healthchecks for all nine health-checked unified services, reject missing/disabled/invalid probes and add regression coverage for unsafe probes and unresolved Compose interpolation. New source CI pending; baseline results above are not results for this change. Next: verify maintenance CI, owner/manual UI acceptance and IAM/SEC prerequisite evidence before any further authenticated document processing or Phase B expansion. No backend business logic, public routes, deployment, dependencies, real credentials or production changes.

One explicit synthetic Docker project, rpd-unified-dev. PostgreSQL 16 remains the only authoritative database technology. The original default OCR stack, identity stack and connected preview stack are unchanged. Stop competing local stacks/servers gracefully before starting; do not delete volumes or private fixtures.

## Startup (Windows CMD or PowerShell)

From the repository root, Docker Desktop Linux containers and Python 3 running:

```cmd
python scripts/dev/unified.py up
python scripts/dev/unified.py status
```

The wrapper creates .env.unified exclusively with generated independent secrets, checks resolved Compose config without printing credentials, builds and waits for services. Keep the file private, including Windows ACLs. Do not change its secrets while volumes exist. The underlying command after initialization is:

```cmd
docker compose --project-name rpd-unified-dev --env-file .env.unified -f compose.unified.yaml up -d --build --wait
```

| Service | Local address |
|---|---|
| Web | http://127.0.0.1:3000 |
| Identity | http://127.0.0.1:8180/admin/ |
| Restricted read API | http://127.0.0.1:8182 |
| Legacy machine API | http://127.0.0.1:8080/health/ready |
| Processing PostgreSQL | 127.0.0.1:5432 / rpd / rpd |
| Preview PostgreSQL | 127.0.0.1:55432 / rpd_rls_sandbox / preview_owner |
| Identity PostgreSQL | private Docker network / rpd_identity |

Use local-identity-admin with the generated RPD_IDENTITY_ADMIN_PASSWORD from .env.unified. Create an enabled synthetic customer in realm rpd-customers with verified example.invalid email, first/last name and non-temporary password. Copy user UUID and run:

```cmd
python scripts/dev/unified.py seed YOUR_KEYCLOAK_USER_UUID
```

Open http://127.0.0.1:3000/login, sign in, then Open connected document preview. Company A sees synthetic database metadata; Company B denies. Unassigned users deny. The containerized web uses fixed internal transport addresses for Keycloak and Go, but exact browser issuer/audience/PKCE/nonce/JWKS checks remain. No arbitrary upstream URL or browser token. The web is a built production-mode preview; /app and /admin remain disabled.

All published ports are numeric loopback only. NATS, AI, orchestrator, recon and migrations are private. Processing stack uses separate network and generated DB password, machine API-key mode (no default client key), agent providers disabled. The authenticated preview has its own DB and isolated runtime; it cannot invoke legacy OCR. No real data, upload, signup, live customer permissions, public deployment or full worker restriction. Legacy processing identities remain privileged within their disposable DB, NATS service auth remains open.

Each DB migration job checks a local inventory checksum, applies only to an empty known database, fails closed on partial state or changed migration inventory, and preserves volumes. This is not a production migration/upgrade manager. To stop, python scripts/dev/unified.py down (no volume deletion). CI alone deletes its disposable volumes. No automatic destructive reset.

Automated workflow validates ports/networks, starts all 13 services (two one-time migration jobs), runs the existing real Keycloak/browser/Go/RLS integration against the containers, checks legacy health, repeat migration verification and persisted fixture records after restart. Verification pending at initial delivery. Existing normal CI remains mandatory.

## Phase A correction
CI 48416712201 built all images and initialized both application databases, but Keycloak was marked unhealthy. The Compose config interpolated an unescaped shell status variable to an empty string (confirmed in CI warnings). The probe now checks the actual customer OIDC discovery endpoint and escapes its shell variable; configuration checks reject unset interpolation. Retest pending. This does not weaken authentication. Phase B stays blocked until the unified smoke is green.
