# RPD Docs — separate Super Admin Portal
Date: 2026-12-06. Owner authorized the UI design and initial local preview. Existing U0–U6 acceptance and SEC gates remain unchanged.

## Purpose and boundary
The platform control plane is separate from customer /app. The /admin route group has its own shell, navigation registry, fixtures and scoped CSS; reuse shared accessible design tokens/controls/tables/states. No links from public marketing or customer workspace to admin. Customer administrator is not a platform administrator. Development-only guard in both layout and route returns notFound outside development; this is NOT authentication. No credentials, documents, raw logs, payments, live metrics, API requests or persisted changes. Unknown paths deny. Do not expose dev server publicly.

## Screen inventory
| Route | UI preview | Future privileged capability (not implemented) |
|---|---|---|
| /admin | Derived sample KPI metrics, queue and health overview, tenant summary | Aggregated control-plane metrics |
| /admin/tenants | Lifecycle, plan, usage, search and inspect | Provision/suspend/reactivate with approval |
| /admin/users | Scoped fictional roles, access state | Identity lifecycle, MFA, revocation, role grants |
| /admin/jobs | Queue and failure counts | Tenant-scoped retry/cancel, idempotency and budgets |
| /admin/health | Fictional service health | Sanitized telemetry and incident alerts |
| /admin/models | OCR/AI candidate registry | Evaluated model rollout, fallback, rollback |
| /admin/billing | Sample usage and limits | Metering, limits, subscriptions, approved prices |
| /admin/security | Sample control reviews | Incident triage and security posture |
| /admin/audit | Fictional event metadata | Append-only audit queries and approved exports |
| /admin/settings | Proposed read-only policies | Validated policy changes, approvals, rollback |

All tables offer local search/status filter, inspect details, reset and ready/loading/empty/error/permission/offline simulation. No destructive controls. Sample IDs and entities fictional. Overview derived from same fixtures, not a separate fake dashboard. Desktop sidebar, mobile native disclosure navigation, active route, main landmark and skip link, contained scroll, numeric alignment, no new design dependencies.

## Security architecture for U5 (proposed, not implemented)
- Separate workforce OIDC client/audience, short server/BFF sessions, MFA, step-up for high-impact operations, CSRF, revocation and least privilege. Platform roles: platform operations, security reviewer, billing operator, support reader; role grants separately authorized. No tenant role maps automatically to platform privileges.
- Dedicated admin API namespace, explicit method/route permission and object-level checks. Derive scope from verified identity. No browser role flag or tenant parameter grants permission. Deny unknown routes and cross-tenant access. Never use a shared database superuser or BYPASSRLS as a convenience.
- Narrow cross-tenant metadata views/services with audited access. Tenant-specific operations run in verified tenant scope under RLS. No unrestricted document content, secret material, impersonation or raw database access. Support access exceptional, time-limited and independently approved if ever authorized.
- Sensitive mutations require reason, confirmation, authorization, idempotency, validation, limits, audit and rollback; separation of duties/dual approval for high-impact changes. No deletion without approved retention/legal hold process. Audit actor, scope, action, target, result, correlation and timestamp, redact secrets.
- Monitor and rate-limit admin access; security incident runbook and independent penetration test before exposure. Follow [authentication](../security/authentication.md), [tenant isolation](../security/tenant-isolation.md), [security checklist](../security/implementation-checklist.md) and [release gates](../security/production-security-gates.md).

## Delivery
SA-01–SA-10 tracked separately in [admin checklist](admin-portal-checklist.md). Do not rebaseline original 37/50 roadmap without explicit decision. D6 manual acceptance still outstanding. Baseline 4fe1231 PR Web CI 47256441591 passed 260 production + 212 development browser tests; backend CI 47256441633 passed. New admin code CI and manual review pending. No live backend authorization or deployment authorized.
