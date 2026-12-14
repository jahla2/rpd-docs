# Agreement, consent and privacy requests

Date: 2026-12-04 | Status: proposed internal engineering requirements; not production approval.

Separate terms acceptance, privacy notice acknowledgement (where needed), lawful basis and optional purpose-specific consent. Marketing choices unchecked by default; transactional communications separately justified. No SMS, marketing tracking or biometric identification activation before applicable assessment and controls.

Proposed versioned records: legal_document_versions (type, version, hash, approved effective date), user_agreements (actor, tenant, version, timestamp), consent_events (subject, purpose, version, granted/withdrawn, timestamp, channel), privacy_requests (request type, verified requester, tenant, scope, status, deadline, resolution). Minimize evidence and restrict access; do not retain unnecessary IP/device details. Server validates current agreement version; preserve historical acceptance. Withdrawal propagates to delivery suppression; no unrelated consent gating.

Rights workflow: receive via approved contact, verify identity proportionately, route controller/processor requests, record jurisdiction-specific deadline, search/export/correct/delete/restrict as applicable, handle lawful exceptions/holds, respond securely, audit. Never expose other tenant/subject records.

Acceptance: stale terms version, optional consent refusal, withdrawal, suppression across providers, authorized request handling, cross-tenant denial, deadline alert and redacted audit. Legal text and actual timelines pending.
