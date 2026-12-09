# Super Admin Portal acceptance checklist
Separate scope, 0/10 accepted. Source implemented does not mean verified.
- [ ] SA-01 — separate route registry, dev-only guard, unknown route denial; production 404 for all routes.
- [ ] SA-02 — shared token-based desktop/mobile admin shell; navigation, skip link, keyboard, focus, screen-reader and 200% zoom acceptance.
- [ ] SA-03 — overview metrics derived from fixtures, queue and service summaries; correct counts and links.
- [ ] SA-04 — tenant and user metadata screens, filter/inspect/reset, no privilege or mutation.
- [ ] SA-05 — processing queues, health and model registry; no real telemetry or model calls.
- [ ] SA-06 — usage/billing and settings, no commercial commitment or persistent changes.
- [ ] SA-07 — security and audit previews, sanitized synthetic data and clear limitations.
- [ ] SA-08 — all registry states, keyboard, contrast, six widths, screenshots, no API writes or overflow; CI evidence.
- [ ] SA-09 — manual owner acceptance of all ten screens; preserve D6/U0–U4 gates and update scope only on approval.
- [ ] SA-10 — live admin integration during U5/U6 only after SEC prerequisites: dedicated identity, scoped authorization, RLS, audit, resource limits, negative tests, independent security review. Production remains unavailable until explicitly approved.

Initial implementation: SA-01–08 source work, unverified. SA-09/10 pending. Record commit, CI, screenshots, defects and explicit approvals before checking. No new dependencies/backend changes.
