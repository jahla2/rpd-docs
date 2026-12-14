# Tenant isolation and PostgreSQL RLS

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

Current: selected Go store queries filter tenant_id; migrations 0001–0018 do not define RLS. Do not treat application filtering alone as isolation proof.

## Design
1. Inventory tenant-owned tables and foreign keys, views, functions, object keys, queue payloads, SSE, exports, caches and administrative flows. Add tenant-consistent composite references where needed; check orphan/cross-tenant rows before migration.
2. Separate migration owner from runtime roles (NO SUPERUSER, NO BYPASSRLS, no ownership or DDL grants). Enable and force RLS on tenant-owned tables; use matching USING and WITH CHECK policies. Audit SECURITY DEFINER functions, privileges and public schema grants.
3. Derive tenant from verified identity and membership, not header/body or document metadata. Use transaction-local set_config with verified tenant on the same pgx transaction; rollback on errors; never set pooled session context globally. Missing/invalid tenant fails closed.
4. API-key lookup before tenant resolution needs narrow bootstrap access to key metadata, not unrestricted document access. Use audited, minimal privilege design. Workers/outbox cross-tenant scheduling requires explicitly constrained dispatch/claim boundary and tenant-local execution; do not give all workers BYPASSRLS. Validate job/tenant/object IDs against authoritative records.
5. Keep application-level filters, private storage ACLs, tenant-scoped signed URLs and cache/queue segregation as defense in depth.

Illustrative policy predicate: tenant_id = NULLIF(current_setting('app.tenant_id', true), '')::uuid. Apply only after roles and transaction boundaries are migrated. See https://www.postgresql.org/docs/current/ddl-rowsecurity.html.

## Acceptance
Test with two real test tenants under runtime role: reads/lists, inserts, updates, deletes, joins, jobs/events, review, exports, artifact URLs, cache, queue forgery, missing context, pool reuse, worker retry, role bypass and backup/restore. Test clean/upgrade migrations and staged rollback without opening cross-tenant access. No production until evidence recorded.

## 2026-12-06 identity architecture decision
Owner accepted the hybrid identity direction: self-hosted Keycloak OIDC/JWT, Next.js BFF, Go-owned authorization and PostgreSQL tenant isolation. See [ADR-001](adr-001-identity-and-access-management.md), [technical architecture](iam-architecture.md), [RBAC policy](iam-rbac-policy.md) and [IAM-01–07 checklist](iam-implementation-plan.md). IAM 0/28 accepted; SEC 0/18 fully verified; U0–U6 37/50 unchanged. Detailed policy and infrastructure review pending. Documentation only; no live identity, migration, deployment or gate closure.

## 2026-12-06 IAM-06 staged RLS foundation
Owner authorized implementation. Reviewed migrations 0001–0019 and added catalog-checked inventory, opt-in sandbox policies, non-bypass login, narrow grants, composite parent checks and Go transaction/read adapter with dedicated PostgreSQL CI. See [RLS sandbox](rls-sandbox-implementation.md). Existing Compose and migration runner unchanged; no production or live user/worker access. New CI pending; all official IAM/SEC acceptance gates remain open. Prior BFF browser and baseline CI passed at e784e7bc.

## IAM-06 phase 2A runtime slice
Phase 1 passed in disposable PostgreSQL. Restricted metadata-only HTTP listener is opt-in loopback; it uses shared Go reads with forced RLS and a separate execute-only key lookup. Orchestrator preprocess subscription checks exact durable outbox payload and authoritative tenant/document/job/run before work. Existing default API/worker database privileges, worker writes, S3/local path confinement, authenticated NATS, reconciliation delivery, SSE and exports remain open. Tests and CI required; no production approval.

## 2026-12-07 IAM-06 phase 2B — restricted worker ledger slice
Added isolated OCR and reconciliation logins with forced RLS, distinct queue subject read policies, narrow grants and tenant/job/run composite FKs for steps/attempts. OCR sandbox claim/fail uses transaction-local tenant context and exact durable delivery verification, duplicate and stale attempt denial, maximum three attempts; no actual OCR completion or financial mutation. Reconciliation restricted role is read-only. Existing reconciliation subscription checks durable outbox before execute/retry (legacy direct deliveries without durable records denied). Existing full worker pools remain privileged. Phase 2A lookup startup failed on schema name resolution; fixed via catalog OID privilege inspection without granting schema/table access. CI pending. Authenticated NATS, crash lease/fencing, complete worker SQL migration, artifact isolation and end-to-end two-tenant processing remain open. No production activation. Formal IAM/SEC counts unchanged.
