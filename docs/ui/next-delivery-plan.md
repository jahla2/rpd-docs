# Next delivery plan — close U0/U1, then U2

Date: 2026-12-03. This is an ordered execution guide for existing tasks, not duplicate progress checkboxes. [Authoritative checklist](implementation-plan.md) and [verification](u0-u1-implementation-status.md).

## Immediate — U0/U1 closure (before U2)
1. **U0.01 reproducibility — complete:** genuine lockfile tracked, npm ci and all frontend CI passed on 8d2d646 (run 47029890435). ESLint deprecation/compatibility remains non-blocking dependency maintenance.
2. **U0.02/U0.03 accessibility and states — partially complete:** skip-link clipping/focus, mobile drawer resize, 404 recovery and clipboard error tests passed; updated screenshots show no overlay. Finish broader component/form/error-boundary coverage as appropriate, keep fixtures isolated.
3. **U0.04/U1.17 visual acceptance:** updated desktop/mobile section contact sheets inspected; automated six-width and keyboard checks passed. Still verify actual 200% zoom, manual keyboard and assistive technology; confirm no unintended overlap or page overflow. Review typography, section rhythm, hero and demo with owner. Capture baseline evidence and record explicit owner acceptance. Noindex remains during private preview; production canonical/SEO and verified claims later. Update checklist only after completion.

## U2 — Public website pages
Owner requested continuation after receiving landing screenshots; proceed with U2.01 and U2.02 preview implementation; U2.03 after regression verification. Navigation regression checks passed (57 browser tests, run 47035685932). Pricing, About and Contact source/automated checks complete; user local stale placeholder requires checkout/server verification. U2.03 is next after local review. Final owner visual approval and manual accessibility acceptance remain open and must be recorded before wider rollout. No actual paid pricing or production approval inferred.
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
