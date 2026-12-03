# U0/U1 implementation status — verified 2026-12-03

Tested source revision: c4c20f1c7870656591f68a890c252121829c7583. React 19 / Next.js 16 / strict TypeScript; plain CSS shared tokens; all 16 independent landing sections under apps/web/src/features/marketing/sections. Synthetic SVG source sample, fields/JSON switch, source highlight, copy JSON, FAQ, mobile drawer, navigation placeholder routes and base error/404 boundaries. No U2 page implementations, authentication, real uploads, AI calls, payments, dashboard or backend changes.

## CI evidence
- [Web push run 47020623878](https://github.com/jahla2/rpd-docs/actions/runs/47020623878): success; job 143961086701. Dependency resolution, token parity, lint, typecheck, 3 unit tests (0 failures), Next.js 16.4.6 production build, Chromium install and 12 Playwright tests (9.2 seconds test run) all passed.
- [Web PR run 47020630532](https://github.com/jahla2/rpd-docs/actions/runs/47020630532): success.
- [Existing backend CI run 47020630616](https://github.com/jahla2/rpd-docs/actions/runs/47020630616): seven jobs passed (Go, Python, C++, database, quality, storage, E2E).
- Responsive tests cover all L01–L16 at 320, 375, 390, 768, 1024 and 1440 CSS px, visibility and page overflow. Other tests cover sample/field/JSON selection, FAQ keyboard interaction, drawer focus/Escape and CTA, route availability including unavailable /app, clipboard, landscape and equivalent reflow widths. Axe WCAG 2/2.1 A/AA tag checks passed at 390 and 1440; not a full WCAG 2.2 audit, real browser zoom or multi-browser certification.
- [Evidence artifact 15677869296](https://github.com/jahla2/rpd-docs/actions/runs/47020623878/artifacts/15677869296): downloaded and inspected. Contains 32 individual screenshots (16 at 390px and 16 at 1440px), two full landing screenshots, Playwright report and generated package-lock.json. Verified lockfile SHA-256 fb0ec000cd59e07a699d674b3712a92583b3621c8ea3d056eb617f3b50519830; 403 resolved packages reported. Lockfile is NOT in repository yet.
- Previous npm 10 edgesOut error is resolved in successful CI with Node 24 and native unit runner. ESLint 9 deprecation warning remains; evaluate compatible supported upgrade, do not misreport as a failed test.

## Visual review and open gates
Desktop and mobile section screenshots reviewed as contact sheets. Sections are present, layouts stack, synthetic data and proposed features are labeled. Mobile skip-to-content link appears over content in several section captures (e.g. L03–L09, L13); cause not yet established, investigate normal state vs screenshot/focus artifact and verify hidden unless focused. Fix before final acceptance. Check actual browser zoom, manual keyboard and screen reader coverage and error boundary/state tests; no claim all manual checks complete. Owner visual/brand approval pending. Canonical URL and indexability remain release configuration, noindex appropriate for preview. U0.01–04 and U1.17 remain open; U1.01–16 checked for individual implementation and automated responsive verification, not product approval. No real-document accuracy or latency measured by UI CI. No production release.

Next: close U0/U1 gates, then U2. See [next delivery plan](next-delivery-plan.md). Local environment did not run npm or browser; results above are from GitHub Actions and inspected downloaded evidence.

## Follow-up closure implementation
Skip link clipping/focus transfer, main landmark focus target, responsive drawer resize and 404/clipboard failure tests added. One-time lock import workflow is restricted to feat/mvp-foundation and verifies artifact hash before committing only package-lock.json. Await new CI and owner acceptance; no U2 changes yet.

Lock import run 47029778637 succeeded; exact artifact lockfile now tracked (Git blob b316cbf67237cb6029f261830e98a6aeac7e70c6). SHA-256 verified against the original successful CI log. Temporary write-enabled import workflow removed; regular read-only web CI now uses npm ci. New CI verification pending.
