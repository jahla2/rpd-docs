# Workspace shell and dashboard acceptance

Source 41a13a5 passed [CI 47202701556](https://github.com/jahla2/rpd-docs/actions/runs/47202701556) (60 unit, 264 browser). Baseline screenshots in [artifact 15773587511](https://github.com/jahla2/rpd-docs/actions/runs/47202701556/artifacts/15773587511). Inspected desktop, phone and drawer: correct branded layout and visible drawer focus; chart and status content underused card width and desktop filters stacked. U3.03 refines these issues and adds regression coverage. Latest CI pending.

## Automated acceptance

- Existing six-width responsive and axe checks, desktop links, collapse, workspace selection, all dashboard states, no API writes: baseline passed.
- New checks: proportional bar heights and card width; chart table at 390/720/844/1440 widths; landscape and equivalent reflow; every mobile route, reload/history; keyboard skip link, drawer and route focus, search; every registered workspace route returns 404 in production.
- Review new screenshot artifacts before closing U3.03.

## Manual acceptance (pending)

Open http://localhost:3001/app in the local development server. Verify actual browser zoom at 200%, desktop/phone layout, keyboard-only navigation and visible focus, screen-reader labels and announcements, and owner visual approval. Record commit/browser/version, viewport, assistive technology, findings, and approval. Equivalent CSS viewport is not real browser zoom. All U0.04, U1.17, U2.08 requirements remain open. No production access or authorization is implied. U3.03 stays open until evidence and acceptance are recorded.
