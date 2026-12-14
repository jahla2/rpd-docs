# Incident response and operational security

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

Proposed roles (assign before launch): incident commander, infrastructure lead, security lead, privacy lead/DPO as applicable, communications/legal and owner. Maintain restricted on-call contacts, escalation and provider contacts separately.

1. Detect and triage alerts; record time of discovery, scope, severity and affected tenants/data. Preserve relevant evidence with restricted access; avoid copying raw documents into tickets.
2. Contain: isolate affected services, revoke/rotate credentials, suspend affected jobs/integrations; protect unaffected tenants.
3. Investigate and eradicate root cause; preserve chain of custody and redacted timeline. Audit access to evidence.
4. Privacy/legal lead determines whether notification thresholds apply, deadlines, affected parties and contractual duties. Under Philippine DPA IRR, qualifying breaches require controller notification of NPC and affected individuals within 72 hours of knowledge/reasonable belief; consult applicable rules. GDPR Articles 33–34 have distinct thresholds and controller/processor duties where applicable. Processor escalates to controller without undue delay where required; do not wait for forensic certainty before escalating.
5. Restore from verified backups, validate tenant isolation and deletion holds; monitor recurrence. Publish only approved factual notices. Conduct postmortem and regression tests.

Sources: https://privacy.gov.ph/implementing-rules-regulations-data-privacy-act-2012/ ; https://eur-lex.europa.eu/eli/reg/2016/679/oj/eng/ .

Acceptance: alert test, compromised-key drill, cross-tenant incident tabletop, restore exercise with measured RTO/RPO, approved notification templates and contact tree. Actual notification applicability and deadlines reviewed by counsel.
