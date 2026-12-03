# Next delivery plan — close U0/U1, then U2

Date: 2026-12-03. This is an ordered execution guide for existing tasks, not duplicate progress checkboxes. [Authoritative checklist](implementation-plan.md) and [verification](u0-u1-implementation-status.md).

## Immediate — U0/U1 closure (before U2)
1. **U0.01 reproducibility:** retrieve genuine package-lock.json from successful evidence artifact 15677869296; verify hash against CI record and commit to apps/web. Change installation instructions and CI to npm ci once tracked. Check supported ESLint version compatibility; do not change unrelated dependencies. Rerun build, lint, typecheck, unit and browser CI.
2. **U0.02/U0.03 accessibility and states:** reproduce mobile skip-link overlap; hide until keyboard focus without removing accessibility; test first Tab, activation and blur, mobile/desktop and screenshots. Complete missing foundation component/form and error/404 boundary coverage appropriate to U0, keep fixtures isolated.
3. **U0.04/U1.17 visual acceptance:** inspect full 390px and 1440px screenshots, verify tablet layout, actual 200% zoom/manual keyboard and focus, reduced motion, menu, sample switch, copy, FAQ, links and accessible names; no unintended overlay or horizontal page scroll. Review typography, section rhythm, hero and demo with owner. Capture baseline evidence and record explicit owner acceptance. Noindex remains during private preview; production canonical/SEO and verified claims later. Update checklist only after completion.

## U2 — Public website pages (start only after U0/U1 accepted)
| Order | Existing task | Deliverable |
|---|---|---|
| 1 | U2.01 | /pricing: four plan concept cards, comparison, usage estimator and FAQs; paid amounts TBD, no checkout |
| 2 | U2.02 | /about, /contact: mission, product story, verified details, form validation preview; no actual data submission |
| 3 | U2.03 | Product extraction, classification, splitting, review, workflows and reconciliation pages; capabilities clearly labeled |
| 4 | U2.04 | Solutions pages (finance/AP, procurement, logistics, contracts) and developer docs hub, API examples only after contract verification |
| 5 | U2.05 | Benchmarks, trust/security, blog, changelog, status; no invented metrics, incidents or claims |
| 6 | U2.06 | /terms and /privacy draft interfaces, legal facts and approval pending; no final legal publication |
| 7 | U2.07 | /login, /signup, /forgot-password, 404; UI-only, never collect real credentials |
| 8 | U2.08 | Shared header/footer, full route and interaction tests, responsive 320–1440, screenshots, accessibility and owner review |

Implement reusable React/strict TypeScript page layouts; preserve token palette, metadata and original design. Replace preview placeholders only when their corresponding real UI is complete. No billing/auth/backend calls. See [public page specification](public-pages.md). Each page gets tests and reviewable commits. No U3 until U2 accepted.

## Remaining order
U3 dashboard shell → U4 all module screens (Documents, Studio, schemas, extraction, classifications, split/merge, workflows, review, finance, integrations, jobs and settings) → U5 real API/auth and M0–M6 backend milestones → U6 release gates. Preserve backend and 36 backend tasks. No changes to OCR/AI or production claims during UI-only phase.
