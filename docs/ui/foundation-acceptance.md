# React Foundation — U0.04 acceptance record

Date: 2026-12-03. Scope: existing working RPD Docs brand and shared component system; no live backend, production readiness or accessibility certification.

## Verified technical evidence

- U0.01–U0.03 checked in implementation-plan.md.
- CI [47100240146](https://github.com/jahla2/rpd-docs/actions/runs/47100240146) on abc08c6: 53 unit, 178 production and 10 development browser tests passed.
- [Screenshot artifact 15715556453](https://github.com/jahla2/rpd-docs/actions/runs/47100240146/artifacts/15715556453): actual 1440 and 390 showcase, 720 equivalent reflow and dialog, route recovery. Desktop/mobile showcase and dialog screenshots inspected; readable branding, consistent component layout, contained scrolling and visible modal focus. No mobile dev-indicator overlap.
- Latest changes: Trust Center test selector correction, field boundary contrast, screenshot baseline at six widths, WCAG 2.2 AA-tagged axe coverage, landscape and reduced motion, keyboard focus and touch targets. **New CI pending.** Automated axe coverage is not full WCAG conformance.

## Owner's local acceptance (not yet recorded)

In PowerShell:

```powershell
cd E:\Project\rpd-docs
git switch feat/mvp-foundation
git pull --ff-only origin feat/mvp-foundation
cd apps\web
npm ci
npm run dev -- --hostname 127.0.0.1 --port 3001
```

Visit http://localhost:3001/dev/components and http://localhost:3001.

| Check | Expected result | Owner result |
|---|---|---|
| Visual review | Working logo, palette, typography, forms, statuses and component spacing approved at desktop and phone widths | Pending |
| Real browser zoom | Browser menu set to 200%; controls reachable, no body-wide horizontal overflow; contained table/code scroll allowed | Pending |
| Manual keyboard | Tab and Shift+Tab, Enter, Escape; visible focus, tab selection and dialog focus return | Pending |
| Screen reader | NVDA or equivalent announces landmarks, labels, validation, status, tab selection, dialog and recovery | Pending |

Record exact commit, browser/version, viewport, zoom, assistive technology/version, observations, defects, and owner approval. Never substitute 720 CSS px equivalent reflow for actual browser zoom or infer owner approval from a request to proceed. Resolve any blocking defect before checking U0.04. U1.17 landing acceptance is separate. No need for private PDFs or real credentials.

## Closure

- Automated evidence: previous baseline verified; final refinement CI pending.
- Owner manual evidence and brand approval: pending.
- U0.04: open until requirements are met.
