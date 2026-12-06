# Security, privacy and compliance program

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

This track extends, not replaces, [U0–U6](../ui/implementation-plan.md) and [M0–M6](../plans/adaptive-document-intelligence-roadmap.md). Baseline source reviewed: c4eb7e92d986ea9cd6ba4107c89533554b0517ce. No live customer data or production exposure is authorized by this document.

## Navigation
- [Source audit](security-audit.md)
- [Authoritative SEC-01–18 implementation checklist](implementation-checklist.md)
- [Threat model](threat-model.md)
- [Source-grounded data inventory and risk register](data-inventory.md)
- [Tenant isolation](tenant-isolation.md)
- [Authentication](authentication.md)
- [Secrets management](secrets-management.md)
- [AI safety](ai-safety.md)
- [Resource limits](resource-limits.md)
- [Incident response](incident-response.md)
- [Production security gates](production-security-gates.md)
- [Privacy requirements](../compliance/privacy-requirements.md), [DPA review outline](../compliance/data-processing-agreement.md), [consent management](../compliance/consent-management.md), [retention](../compliance/data-retention.md), [subprocessor register](../compliance/subprocessor-register.md), [legal review](../compliance/legal-review-checklist.md).

## Sequence
U0–U4: planning and fixture-only UI acceptance; no live credential/data collection. U5.01/M0: fail-closed config, secrets, authentication and tenant isolation before live access. U5.02–05: protect each integrated vertical slice, including ingestion, AI, quotas, rights and audit. U6/M6: independent security/legal review, operational drills and explicit owner approval. Urgent backend maintenance during UI phases requires explicit authorization.

## Governance
Proposed responsible roles: engineering lead (technical controls), infrastructure operator (runtime evidence), privacy lead and qualified legal counsel (applicability and agreements), owner (risk and release approval). Named owners are not assigned yet. Track SEC tasks separately: 0/18 fully verified at creation; existing partial implementations are retained. Do not mark tasks complete on documentation or UI alone. Record commit, CI/run, test outcomes, environment, reviewer, residual risk and follow-up. No security certification or immunity from liability is asserted.

## Platform administration
The separate [admin portal](../ui/admin-portal.md) is a development-only synthetic preview. Future workforce identity, distinct platform roles, scoped metadata access, audited operations and negative authorization tests are required before any live admin route. No security task is closed by the UI.

## 2026-12-06 SEC-03 source scanning gate
Added digest-pinned Gitleaks source and reachable-history scan, explicit RPD key rule, ephemeral positive/negative probes, read-only isolated container, private tracked path guard and .dockerignore for local data. Scanner output is not published. First run pending; no allowlist or baseline bypass. SEC-03 remains open pending findings review, browser/runtime secret checks, rotation and branch enforcement. SEC-01–05 remain unchecked; official 37/50, UI 37/42, security 0/18. No live data or production deployment.
