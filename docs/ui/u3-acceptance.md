# Workspace shell and dashboard acceptance

Source 41a13a5 passed [CI 47202701556](https://github.com/jahla2/rpd-docs/actions/runs/47202701556) (60 unit, 264 browser). Baseline screenshots in [artifact 15773587511](https://github.com/jahla2/rpd-docs/actions/runs/47202701556/artifacts/15773587511). Inspected desktop, phone and drawer: correct branded layout and visible drawer focus; chart and status content underused card width and desktop filters stacked. U3.03 refines these issues and adds regression coverage. Latest U3.03 automated CI passed (330 tests); refined screenshot review and manual acceptance pending.

## Automated acceptance

- Existing six-width responsive and axe checks, desktop links, collapse, workspace selection, all dashboard states, no API writes: baseline passed.
- New checks: proportional bar heights and card width; chart table at 390/720/844/1440 widths; landscape and equivalent reflow; every mobile route, reload/history; keyboard skip link, drawer and route focus, search; every registered workspace route returns 404 in production.
- Review new screenshot artifacts before closing U3.03.

## Manual acceptance (pending)

Open http://localhost:3001/app in the local development server. Verify actual browser zoom at 200%, desktop/phone layout, keyboard-only navigation and visible focus, screen-reader labels and announcements, and owner visual approval. Record commit/browser/version, viewport, assistive technology, findings, and approval. Equivalent CSS viewport is not real browser zoom. All U0.04, U1.17, U2.08 requirements remain open. No production access or authorization is implied. U3.03 stays open until evidence and acceptance are recorded.

## U3.03 automated acceptance verified — 2026-12-04
Source 13c09c8 passed [Web CI 47206050924](https://github.com/jahla2/rpd-docs/actions/runs/47206050924): 60 unit, 236 production browser, 34 development browser tests (330 total), including proportional chart and reflow, all mobile navigation, history, keyboard focus, axe and production fail-closed checks. Automated U3.03 checks complete; final screenshot review of the refined layout and manual owner acceptance remain outstanding, so U3.03 stays unchecked. Earlier U0.04/U1.17/U2.08 manual gates unchanged. Owner requested continuation; U4.01 source a3fd746 pushed, its new [CI 47206843883](https://github.com/jahla2/rpd-docs/actions/runs/47206843883) pending. Authoritative 28/50 (56%). No live processing, auth or release authorization.
