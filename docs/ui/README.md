# RPD-Docs UI-first implementation

Decision 2026-12-03: **React is mandatory, not Angular. UI before new backend functionality.** This supersedes earlier parallel M0/F0 scheduling. Existing Go/C++/Python backend and all M0–M6 quality requirements remain intact.

Start here in order:
1. [Implementation checklist](implementation-plan.md) — authoritative UI tasks U0–U6; start U0 then U1.
2. [Design system](design-system.md) and [machine-readable tokens](design-tokens.json).
3. [Landing page sections](landing-page.md).
4. [Public pages](public-pages.md).
5. [Workspace and all modules](workspace.md).
6. [React architecture](react-architecture.md).
7. [Integration and release gates](integration-and-qa.md).

Related: [product PRD](../product/product-requirements.md), [existing wireframes](../product/ui-ux-design-spec.md), [backend M0–M6](../plans/adaptive-document-intelligence-roadmap.md), [competitor research](../research/docupipe-functional-analysis.md). DocuPipe is a public functionality reference only; create original brand, content and UI. No proprietary assets or source.

Execution order: U0 foundation → U1 entire landing page section by section → U2 all public pages → U3 dashboard shell → U4 module screens → U5 real API/auth and functionality with M0–M6 prerequisites → U6 production checks. No new OCR/AI functionality during U0–U4 except urgent maintenance explicitly authorized. UI-only preview uses synthetic fixtures and cannot process private documents or approve financial data. No public production launch before legal/security/quality gates. Implementation status: U0.01 reproducible lockfile and L01–L16 source/automated responsive checks passed (17 browser tests); final U0/U1 acceptance pending. See [verification record](u0-u1-implementation-status.md) and [next delivery plan](next-delivery-plan.md). U2–U6 not started.
