# Retention, deletion and legal holds

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

No approved retention durations currently. Agree policy before real data processing. Do not promise instant deletion from immutable backups.

| Data class | Required decision |
|---|---|
| Original files, rendered pages, crops | purpose, active period, expiry trigger, tenant-specific deletion |
| OCR/tables/layout/canonical/ERP/reconciliation | retention by contractual and legal purpose; derivative lineage |
| Exports, caches, queues, agent traces | short purpose-bound lifetime and purge mechanics |
| Account, agreement, security/audit and usage records | lawful minimum retention, redaction and restrictions |
| Backups/snapshots | encrypted restricted copies, expiry rotation, restore deletion suppression |
| Legal hold | documented authority, narrow scope, review and authorized release |

Design: versioned approved policies, tenant-authorized deletion request, mark inaccessible first, idempotent deletion job across DB/object versions/cache/search/queues/provider copies, record minimal completion proof. Protect audit integrity without indefinite raw personal data retention. Legal holds must not be silently bypassed; record lawful exceptions and review. Reapply deletion tombstones before restored environment becomes accessible.

Acceptance: synthetic deletion across all derivatives, retry/failure recovery, hold test, backup expiry and restore suppression, cross-tenant denial, policy version and audit. Privacy lead/counsel approve actual schedules; engineering measures deletion completeness.
