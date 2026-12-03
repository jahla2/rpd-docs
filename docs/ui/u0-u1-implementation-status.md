# U0/U1 implementation status — verified 2026-12-03

Tested source revision: c4c20f1c7870656591f68a890c252121829c7583. React 19 / Next.js 16 / strict TypeScript; plain CSS shared tokens; all 16 independent landing sections under apps/web/src/features/marketing/sections. Synthetic SVG source sample, fields/JSON switch, source highlight, copy JSON, FAQ, mobile drawer, navigation placeholder routes and base error/404 boundaries. No U2 page implementations, authentication, real uploads, AI calls, payments, dashboard or backend changes.

## CI evidence
- [Web push run 47020623878](https://github.com/jahla2/rpd-docs/actions/runs/47020623878): success; job 143961086701. Dependency resolution, token parity, lint, typecheck, 3 unit tests (0 failures), Next.js 16.4.6 production build, Chromium install and 12 Playwright tests (9.2 seconds test run) all passed.
- [Web PR run 47020630532](https://github.com/jahla2/rpd-docs/actions/runs/47020630532): success.
- [Existing backend CI run 47020630616](https://github.com/jahla2/rpd-docs/actions/runs/47020630616): seven jobs passed (Go, Python, C++, database, quality, storage, E2E).
- Responsive tests cover all L01–L16 at 320, 375, 390, 768, 1024 and 1440 CSS px, visibility and page overflow. Other tests cover sample/field/JSON selection, FAQ keyboard interaction, drawer focus/Escape and CTA, route availability including unavailable /app, clipboard, landscape and equivalent reflow widths. Axe WCAG 2/2.1 A/AA tag checks passed at 390 and 1440; not a full WCAG 2.2 audit, real browser zoom or multi-browser certification.
- [Evidence artifact 15677869296](https://github.com/jahla2/rpd-docs/actions/runs/47020623878/artifacts/15677869296): downloaded and inspected. Contains 32 individual screenshots (16 at 390px and 16 at 1440px), two full landing screenshots, Playwright report and generated package-lock.json. Verified lockfile SHA-256 fb0ec000cd59e07a699d674b3712a92583b3621c8ea3d056eb617f3b50519830; 403 resolved packages reported. At that historical revision the lockfile was not tracked; imported and verified in the follow-up below.
- Previous npm 10 edgesOut error is resolved in successful CI with Node 24 and native unit runner. ESLint 9 deprecation warning remains; evaluate compatible supported upgrade, do not misreport as a failed test.

## Visual review and open gates
Desktop and mobile section screenshots reviewed as contact sheets. Sections are present, layouts stack, synthetic data and proposed features are labeled. Original mobile screenshots showed a skip-to-content overlap; fixed and rechecked in the follow-up below. Check actual browser zoom, manual keyboard and screen reader coverage and error boundary/state tests; no claim all manual checks complete. Owner visual/brand approval pending. Canonical URL and indexability remain release configuration, noindex appropriate for preview. U0.02–04 and U1.17 remain open; U1.01–16 checked for individual implementation and automated responsive verification, not product approval. No real-document accuracy or latency measured by UI CI. No production release.

Next: close U0/U1 gates, then U2. See [next delivery plan](next-delivery-plan.md). Local environment did not run npm or browser; results above are from GitHub Actions and inspected downloaded evidence.

## Follow-up closure implementation
Skip link clipping/focus transfer, main landmark focus target, responsive drawer resize and 404/clipboard failure tests added. One-time lock import workflow is restricted to feat/mvp-foundation and verifies artifact hash before committing only package-lock.json. Subsequent CI and visual checks passed as documented below; owner acceptance remains open.

Lock import run 47029778637 succeeded; exact artifact lockfile now tracked (Git blob b316cbf67237cb6029f261830e98a6aeac7e70c6). SHA-256 verified against the original successful CI log. Temporary write-enabled import workflow removed; regular read-only web CI now uses npm ci. New CI verification passed as documented below.

## Verified closure update
- Source fix 744464529a914515b54795f13057fc45b5710810; lock import bb63b0f17260baac842768b38b93ffa99414c7c5; npm-ci workflow and cleanup 8d2d646c63b66e82b71f503512b17f820291f95a.
- [Fix CI 47029778481](https://github.com/jahla2/rpd-docs/actions/runs/47029778481): 17/17 browser tests, 3/3 unit tests, build, lint, typecheck and tokens passed. [Locked install CI 47029890435](https://github.com/jahla2/rpd-docs/actions/runs/47029890435): all steps passed, npm ci used exact original SHA-256 fb0ec000cd59e07a699d674b3712a92583b3621c8ea3d056eb617f3b50519830, 17/17 browser tests (9.6s), 3/3 unit tests.
- [Updated screenshot artifact 15683436061](https://github.com/jahla2/rpd-docs/actions/runs/47029778481/artifacts/15683436061): 390/1440 section contact sheets inspected; no visible skip-link overlay. Test asserts hidden clip-path in every section capture and focus/activation at 390/1440, plus drawer resize, 404 recovery and clipboard failure.
- U0.01 checked; U1.01–16 remain checked. U0.02–04 and U1.17 remain open: broader component/form/error-boundary tests as appropriate, manual zoom and assistive-technology review, and explicit owner design approval. ESLint deprecation is follow-up. No claim of full accessibility certification or production readiness. No U2 source implemented yet.

## Pricing preview continuation
Owner requested continuation after the verified landing fixes and screenshots. Proceed with U2.01 preview source and tests, while keeping manual accessibility/visual sign-off open; this is not formal product acceptance. Added reusable accessible FormField, input validation, pricing comparison, illustrative unit estimator, FAQ and shared navigation. All results pending new CI; no backend or commercial changes.

## U0 foundation return — 2026-12-03
Owner redirected work to React foundation before further U2 pages. Shared FormField now wires label/hint/error associations, the landing sample uses an explicitly local adapter with independent copies, and its render boundary offers a local restart. Regression tests added for accessible form states, fixture isolation, error recovery at six widths, screenshots and axe. CI pending; U0.02–04 remain unchecked pending sufficient verification and owner acceptance. The concurrent Finance & AP commit is preserved; further U2.04 work follows foundation work. No backend, branding or release changes.
