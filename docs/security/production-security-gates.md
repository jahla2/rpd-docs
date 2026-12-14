# Production security and release gates

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

No release, public live processing, customer data or billing activation solely because frontend CI is green. Preserve U0–U4 manual acceptance and U5/M0–M6 requirements.

| Gate | Minimum evidence |
|---|---|
| G1 identity & tenancy | SEC-02–05 startup/auth/permission/RLS negative tests on deployment-like roles and topology |
| G2 data processing | SEC-06/09/12 malicious file/AI tests, evidence validation, private storage, retention and deletion |
| G3 resource protection | SEC-07/08 distributed limits, atomic spending, load/cancellation/retry results |
| G4 operational controls | SEC-03/13–16 secret/vulnerability/license scans, security logging, incident drill, encrypted backup restore and rollback |
| G5 privacy and contracts | SEC-10/11/18 actual entity, permitted processing, legal review, rights, consent, transfers, provider contracts |
| G6 independent assurance | SEC-17 authorized staging penetration test, retest of fixes and documented risk review |

All open. Block known critical/high exploitable findings; unresolved lower severity items require explicit risk owner, rationale, compensating control and expiry. No waiver of law, required tenant isolation or mandatory safety requirements. Capture revision, environment, test counts, artifacts, reviewer, remaining risks and dated owner approval. Marketing may not claim certifications, accuracy, uptime or security guarantees without verified evidence and approval.
