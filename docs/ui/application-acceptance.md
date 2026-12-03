# U4.10 Application acceptance record
Status: open — source and regression preparation, no owner acceptance inferred.
Date: 2026-12-04. Branch: feat/mvp-foundation.

## Scope
All 17 registered application destinations (including Overview), registered Document Studio fixture route, and public API documentation navigation. Each is a development-only UI using fixed fictional fixtures; actual upload/OCR/extraction/ERP/identity/metering/webhook delivery and financial approval are outside this acceptance. Production workspace remains 404. No live fallback or server-side authorization claim.

## Automated evidence
- Existing per-module suites cover 320, 375, 390, 768, 1024, 1440 CSS pixels, interactions, recovery states, keyboard and axe assertions, screenshots at 390/1440.
- Consolidated acceptance adds 36 reflow/landscape tests (18 screens at 720×450 and 844×390), checks the real module heading, no placeholders, preview notice, no sensitive inputs, no page overflow, labeled table regions, reduced motion, axe, drawer keyboard/focus recovery, console/page errors and no real API requests; records full-page screenshots.
- Two cross-module tests cover workspace switching across nine data-bearing screens, settings identity/reload, independent workflow/review fixtures and the unapproved-export block despite a local reconciliation decision.
- Existing production suite retains auth-preview boundaries, all workspace 404 checks, public routing, unit tests, lint, typecheck and build.
- Prior U4.08 run 47217371801 failed two development browser cases; corrected selectors and dialog focus in 5ef69da. Corrected U4.08/U4.09 CI 47218669745 passed pre-browser checks at inspection; full result pending. New acceptance CI pending.
- Review actual generated screenshots separately; passing axe and reflow tests are not full WCAG certification or actual browser zoom.

## Outstanding manual acceptance (not waived)
| Gate | Required owner/manual evidence | Status |
|---|---|---|
| U0.04 | working brand/design system and local showcase; actual 200% browser zoom, keyboard and assistive technology | Open |
| U1.17 | full landing visual approval and manual accessibility | Open |
| U2.08 | public page visual/manual acceptance, editorial/legal review boundaries | Open |
| U3.03 | shell/dashboard visual/manual acceptance and local browser review | Open |
| U4.10 | application visual review, actual 200% zoom, manual keyboard and screen-reader checks, explicit owner acceptance | Open |

## Local procedure
In PowerShell: switch to feat/mvp-foundation, pull --ff-only, cd apps/web, npm ci, npm run dev -- --hostname 127.0.0.1 --port 3001. Open /app. Use both fictional workspaces; visit each registered route and Studio; use Tab/Shift+Tab, Enter/Space, arrow keys and Escape; confirm focus restoration, announced labels/errors and table scroll guidance with Narrator or NVDA. Use browser menu to set actual 200% zoom, test portrait/landscape and restore 100%. Report browser/OS, assistive technology, route, outcome, screenshots or reproduction steps; explicitly approve or report issues. Do not enter private documents or credentials. Run npm run check:tokens, npm run lint, npm run typecheck, npm test, npm run build and npm run test:e2e for full automated verification.

## Release boundary
U5/M0 safety and API/auth contract audit remain separate. Do not start live integration or production deployment until the applicable UI acceptance requirements are met or explicitly revised by the owner. Earlier backend dependency-network failure remains separately unresolved. Keep this record updated with actual CI, artifact and manual evidence.

## U4.08–09 regression and screenshot evidence — 2026-12-04
Corrected source 5ef69da [CI 47218669745](https://github.com/jahla2/rpd-docs/actions/runs/47218669745) passed 87 unit, 236/236 production browser, 159/161 development browser tests (482 passed, two failed); all U4.08 cases and prior showcase keyboard regression passed. Both U4.09 failures were test assertions: rendered innerText whitespace versus textContent, and a locator matching visible audit status plus hidden invitation-dialog status. Compare using innerText, scope to accessible status and explicitly verify the last administrator remains active. Cross-module review baseline uses same rendered-text comparison. Downloaded [actual artifact 15781141291](https://github.com/jahla2/rpd-docs/actions/runs/47218669745/artifacts/15781141291); inspected initial portions of 36 actual screenshots (18 screens at 390/1440) via contact sheets. Consistent headings, preview warnings, stacked mobile fields and contained tables visible; mobile header/notice consumes substantial vertical space (polish item, not waived). Not every below-fold or interaction state visually reviewed. Full suite failed; preserve U4.08/09/10 as open pending complete corrected regression. U4.10 new source cee1738 CI 47219581881 in progress at inspection. 35/50 checked. Actual 200% browser zoom, manual keyboard/screen-reader and owner approvals remain open; no production/backend integration.

## Final UI polish source — 2026-12-04
Owner requested polish and acceptance, with manual gates intact. Reopened baseline CI artifact 15781141291 and inspected actual Studio 390/1440, shell 390, review audit, schema diff and key-dialog screenshots; baseline showed excessive mobile header/notice space and source panel stretching alongside long results. Compact mobile shell and notices while retaining warnings/44px controls; use distinct decorative original SVG navigation glyphs with unchanged accessible labels; refine table padding, stripes, focus and numeric readability; align Studio panels at start, add previous/next, fit-page, focusable source/result jump controls, mobile evidence navigation and canvas-local selected-region scrolling. Preserve immutable evidence, local-only behavior, route guards and existing tests. Add five targeted browser tests with populated reconciliation, error/empty state screenshots, mobile/desktop Studio and axe. Previous CI 47220135431 passed pre-browser steps, full results not yet available when checked. New CI and updated screenshot review pending; no checklist changes without evidence. U0.04/U1.17/U2.08/U3.03/U4.10 owner/manual gates remain open. No new dependencies, backend changes or deployment.
