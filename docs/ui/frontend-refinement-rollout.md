# Frontend refinement rollout log

D1 in progress; 0/20 verified. [Checklist](frontend-refinement-checklist.md). Continue D1 before D2. Record each revision and CI evidence here; preserve U0–U4 owner/manual gates and all SEC requirements.

## D1 initial implementation — 2026-12-04
Owner authorized rollout. Baseline 3ad19524b9adb5fce63c2098ac4a4df9ddd96aba; previous navigation fix c4eb7e9 passed [Web CI 47238525650](https://github.com/jahla2/rpd-docs/actions/runs/47238525650) and [backend CI 47238525624](https://github.com/jahla2/rpd-docs/actions/runs/47238525624). Added shared original decorative Icon component, moved existing workspace glyphs into named registry, reused in marketing header, hero, product cards and shared arrow. Added semantic typography/spacing/radius/target/focus/icon/motion tokens and parity checks, extended contrast cases, showcase design primitives, nested radius reference and browser regression with screenshots. Kept original color palette, routes, data and dependencies. D1 is in progress; no DF checkbox closed until full CI, actual rendered before/after review and applicable owner/manual evidence. Latest prior screenshots were not independently inspected in this turn. No backend or deployment changes.

## Remaining D1 work
- Review actual baseline and new screenshots at six widths; check icon alignment and actual contrast.
- Review remaining page-specific glyphs, numeric/prose fonts and nested surfaces; do not force a global radius formula.
- Complete actual browser zoom, keyboard, screen-reader and owner design review. Record evidence before closing applicable DF tasks.
