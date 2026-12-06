# IAM-04 — Human RBAC and contextual authorization foundation

Date: 2026-12-06. Source implementation; new CI pending. No live route or user provisioning enabled.

Migration 0019 adds separate human identity and membership tables keyed by issuer+subject and tenant. Customer/workforce roles and assignments are independent from legacy machine keys. Composite foreign keys prevent cross-tenant role assignment and customer/workforce membership mixing. No default users or memberships. Seeded human roles reflect the proposed matrix; no existing machine-key permissions altered. Migration is additive and runs through the existing migration runner on local/CI startup; do not apply to production without review.

| Human role | Candidate permissions |
|---|---|
| OWNER | `document:view`, `document:upload`, `document:process`, `document:correct`, `result:export`, `schema:manage`, `workflow:manage`, `key:manage`, `member:manage`, `billing:manage`, `audit:view` |
| ADMIN | `document:view`, `document:upload`, `document:process`, `document:correct`, `result:export`, `schema:manage`, `workflow:manage`, `key:manage`, `member:manage`, `audit:view` |
| OPERATOR | `document:view`, `document:upload`, `document:process`, `result:export` |
| REVIEWER | `document:view`, `document:correct`, `reconciliation:approve`, `result:export` |
| VIEWER | `document:view` |
| DEVELOPER | `key:manage` |

Store resolver queries current active user, tenant and membership using parameterized issuer+subject+tenant; no automatic provisioning or token-supplied roles. Authorization package checks exact action, resolved membership, trusted resource tenant and ID, separation of duties, deterministic validation, evidence and verified fresh step-up for financial approval. Admin/owner + reviewer conflict denies approval. Key/user/billing management remains denied even when role grant exists until scoped delegation and audited services are implemented. Unknown action denies.

Policy context MUST be loaded by trusted server code, not bound from browser JSON. The package is intentionally not called by live HTTP handlers; no JWT auth mode is enabled. Current JWT verifier returns an identity only; a future integration must invoke it directly and resolve membership per request, then check resource and approval state transactionally to avoid revocation/TOCTOU races. No arbitrary policy inputs, no financial approval by AI. Workforce grants are schema-only; no support impersonation or platform endpoint enabled. Actual RLS, non-bypass runtime role, audit and delegation enforcement remain required. Application query filters and composite FKs are not RLS.

Tests: resolver and contextual positive/negative matrix, database integration in disposable CI PostgreSQL with rolled-back synthetic fixtures, two tenants, same subject across distinct issuers, suspended/revoked memberships/users/tenants, cross-tenant and cross-realm foreign keys. Database test uses existing privileged CI migration role; cannot prove non-bypass RLS. Production migration and upgrade/rollback review still open. Rollback for code is keep current API-key-only mode; do not delete IAM tables or weaken constraints to restore access.

Prior IAM-03 backend/frontend/secret CI passed; real Keycloak synthetic login smoke failed before callback (47617450799). Test harness fix 8bb09758 retains local loopback cookie/form state and adds redacted diagnostics. No Keycloak security configuration weakened. Retest pending.
