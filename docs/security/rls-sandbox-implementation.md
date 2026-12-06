# IAM-06 — Staged PostgreSQL row-level security

Date: 2026-12-06. Baseline e784e7bc: all five PR workflows passed, including browser BFF smoke (1), frontend 90 unit / 268 production browser / 219 development browser tests. No production acceptance.

## Inventory and scope

Reviewed migrations 0001–0019: 38 UUID tenant_id tables plus tenants scoped by id. The staged policy checks catalog parity and refuses schema drift.

Tenant tables: `agent_runs`, `api_keys`, `artifacts`, `audit_events`, `document_classifications`, `document_line_items`, `document_types`, `document_versions`, `documents`, `erp_datasets`, `erp_imports`, `erp_records`, `exports`, `extracted_fields`, `field_definitions`, `iam_membership_roles`, `iam_tenant_memberships`, `job_attempts`, `job_events`, `job_steps`, `layout_profiles`, `mapping_templates`, `matches`, `ocr_runs`, `outbox_messages`, `output_profiles`, `processing_jobs`, `processing_pages`, `reconciliation_events`, `reconciliation_exceptions`, `reconciliation_match_group_members`, `reconciliation_match_groups`, `reconciliation_run_items`, `reconciliation_runs`, `review_tasks`, `supplier_aliases`, `suppliers`, `validation_results`.

Other tables (identity, roles, permissions, model registry) require explicit narrow bootstrap/administrative privileges; no access granted in this slice. Inventory SQL lists FK relationships, views and routines without reading business rows.

## Staged delivery

- database/security/rls/activate_sandbox.sql is outside the normal migration runner and refuses a database other than rpd_rls_sandbox. Use only a fresh disposable PostgreSQL cluster; the script creates a cluster-wide login. Never use shared or production clusters.
- Enables and forces RLS on 39 tables with explicit USING / WITH CHECK. Missing/malformed context yields NULL. Runtime login has no superuser, BYPASSRLS, creation, replication, inheritance, ownership or privileged membership.
- Only documents, processing_jobs and artifacts receive SELECT; document insert and filename update are the only write grants. DELETE, TRUNCATE, tenant reassignment, worker, queue, key and identity access remain denied. No permitted delete path implemented.
- Adds tenant-consistent document-parent FKs for jobs/artifacts in sandbox, validating existing rows. Other relationships, cascade paths and document-version ownership remain outstanding. FK/unique checks can bypass RLS; no unrestricted writes or deletes granted.
- Go RLSSandbox checks database, actual login and role properties on connection. Scoped read starts transaction, rejects ambient context, uses parameterized transaction-local set_config and retains application filters. Trusted code must supply verified tenant. The GUC is mutable by a database client: RLS protects against missing filters, not compromised trusted SQL or stolen runtime credentials.

## CI evidence

Dedicated backend rls job applies existing migrations to fresh isolated PostgreSQL, runs inventory and staged policies, generates a disposable runtime credential (masked) and exercises actual non-superuser login. Tests same-tenant reads/writes, cross-tenant read/join/update/insert, absent/malformed context, single-connection reuse, rollback, denied delete/truncate/DDL/role escalation and sensitive-table access, parent constraints. New CI pending. Default Compose/migrations untouched, so application-wide isolation not yet proven.

## Next slices

Migrate remaining relationships after orphan/cross-tenant preflight. Separate migration/bootstrap/API/worker roles; narrow key/membership lookup; move actual store/worker operations onto tenant transactions; authenticate job dispatch and validate tenant/document/artifact identifiers; protect storage keys/downloads/SSE/exports/cache. Prove two-tenant workflow, permitted delete, upgrade, retry and recovery under non-bypass roles. No live access until SEC-02–05 and manual gates pass. Rollback by disabling new access, never RLS bypass.

## IAM-06 phase 2A — restricted metadata runtime and delivery authorization
Phase 1 CI 47662335252 passed. Added separate read-only sandbox HTTP runtime (document/job metadata), shared actual API query helpers, non-login restricted SECURITY DEFINER key lookup owner and execute-only lookup login, authenticated tenant context (no header fallback), two-tenant HTTP tests. New runtime is opt-in and loopback only; phase 2 SQL is outside normal migration runner. Existing orchestrator subscription now requires matching durable outbox JSON and consistent tenant/job/document/run before pipeline or retry mutation; unmatched legacy direct messages are rejected. This does not yet provide authenticated NATS, restricted worker SQL, storage path validation or reconciliation delivery isolation. No production or live human access. New CI pending; all formal gates remain open.
