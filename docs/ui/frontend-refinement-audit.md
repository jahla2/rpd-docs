# Frontend design refinement — source audit and 20 principles

Date: 2026-12-04. Baseline: bd21f76a7d4ed3b01c7f3a5c197b89c3a1cd52ec. Source: owner-supplied screenshot “20 Ways to Unslop AI Designs”; each principle is adapted to RPD-Docs rather than applied mechanically. This is a source-level review, not a fresh full visual/CI audit. No production claims or owner acceptance inferred.

## Observed baseline
- Existing brand blue #2855D9, teal #0F766E, Inter/system fallback, shared tokens, cards, forms, tabs, dialog, tables, skeleton, state and toast primitives. Preserve them.
- Hero.tsx uses a product-preview Tag plus a visual with fake invoice lines and sample JSON; ExtractionPlayground.tsx already renders interactive synthetic source evidence and fields/JSON. Prefer real preview components over decorative fake documents.
- ProductFeatures.tsx mixes Unicode glyphs and status tags; PricingPreview.tsx repeats Concept tags; DashboardOverview.tsx repeats sample descriptions below KPIs. Preserve the substance of disclosures and remove only redundant ornamentation.
- WorkspaceShell.tsx already has SVG navigation glyphs; MarketingHeader.tsx has state-driven rotating SVG chevrons and panel motion. Existing global CSS reduced-motion override; new navigation CI must be independently verified.
- globals.css and workspace.css already use tabular numerals for tables, KPI values and several finance displays; shared controls expose busy, Skeleton, StatePanel and Toast. Expand coverage, do not rebuild.
- Design system documents contrast, spacing, responsive widths and manual acceptance. No new screenshots inspected in this audit. Items described as review needed are hypotheses to confirm on rendered pages, not established defects.

## All twenty principles
### 01. Delete filler badges
Baseline: Redundant. Scope: Hero, ProductFeatures, PricingPreview, DashboardOverview, PublicPage.
Action: Consolidate preview disclosure at page/shell level; remove repetitive decorative tags, retain meaningful status, sample, legal, security and planned-feature disclosures adjacent to claims where needed.
Acceptance: Review before/after text and screenshots; every preview remains unmistakable; status text and screen-reader labels preserved.

### 02. Drop redundant labels
Baseline: Redundant. Scope: Section, ExtractionPlayground, DashboardOverview, DataTable.
Action: Remove repeated kickers/headings and KPI boilerplate; use one shared sample-period explanation. Keep semantic headings, captions, input labels, table scope and accessible names.
Acceptance: No duplicated visible copy without purpose; keyboard and accessible-name regression passes.

### 03. Unitalicize random words
Baseline: Review needed. Scope: Marketing and public copy; globals.css.
Action: Audit visual emphasis and remove gratuitous italic styling; retain semantic emphasis, quotations and conventional usage.
Acceptance: Review rendered text and CSS; hierarchy uses consistent weight and spacing.

### 04. Mono only where needed
Baseline: Existing foundation. Scope: globals.css; workspace.css; JSON/code/evidence views.
Action: Keep monospace for actual code, JSON, identifiers when useful; use Inter/system sans for prose, labels, dates and ordinary amounts.
Acceptance: Computed font checks and visual review of JSON, dashboard and reconciliation; no text clipping.

### 05. Use a design system
Baseline: Existing foundation, expand. Scope: tokens.css, design-tokens.json, shared ui components.
Action: Preserve brand, introduce only needed semantic typography/spacing/radius/icon/motion tokens, update token parity, reuse controls instead of one-off styles.
Acceptance: Token parity, component showcase and all shared component regressions pass; no unapproved dependency or brand change.

### 06. Show the actual product
Baseline: Partial. Scope: Hero, ExtractionPlayground, product pages.
Action: Replace fake-line hero diagram with a focused, real rendered application component or captured actual preview using synthetic data. Reuse evidence-linked playground/Studio patterns; no stock mockups or live capability claims.
Acceptance: Actual rendered UI is identifiable; synthetic disclosure visible; no real data, external asset or API request; CTA opens working sample.

### 07. Enlarge the main feature
Baseline: Partial. Scope: Hero, ExtractionPlayground, Document Studio, reconciliation.
Action: Prioritize document evidence and extracted results; give viewer and tables more usable space, reduce decorative cards and stacked chrome; mobile switches or stacks panes without hiding evidence.
Acceptance: 390/1440 screenshots demonstrate task visibility; no overflow or reduced interaction targets.

### 08. Group with spacing
Baseline: Existing foundation, refine. Scope: globals.css, components.css, workspace.css, module panels.
Action: Use existing 4/8px rhythm, tighter related controls, stronger section separation and fewer unnecessary nested borders.
Acceptance: Compare spacing at six widths; dense data stays readable; grouped form semantics intact.

### 09. Make headlines specific
Baseline: Partial. Scope: Hero, ProductFeatures, PricingPreview and public headings.
Action: Use plain, task-specific copy: Extract, validate and reconcile financial documents; avoid vague growth slogans or unsupported accuracy claims. Keep route H1 semantics and update intentional copy assertions.
Acceptance: One H1 per page, clear outcome and scope; no invented metrics, availability or contractual claims.

### 10. Emphasize the CTA
Baseline: Partial. Scope: Hero, MarketingHeader, pricing, module action bars.
Action: One primary action per task context, e.g. Try a sample / Run preview / Review exceptions. Secondary actions visually quiet; disabled/destructive controls distinct. Do not imply live upload or billing.
Acceptance: Primary action reachable by mouse/keyboard, destination verified, state/confirmation guards retained.

### 11. Add an accent colour
Baseline: Existing foundation. Scope: tokens.css, design system.
Action: Keep blue primary and teal accent; use accent sparingly for evidence and secondary highlights, semantic colors for status. No arbitrary new gradients or palette.
Acceptance: Token/contrast tests and owner review; meaning not conveyed by color alone.

### 12. Keep icons consistent
Baseline: Partial. Scope: ProductFeatures, Hero, Arrow, MarketingHeader, WorkspaceShell.
Action: Replace mixed Unicode glyphs with a shared original SVG icon primitive or approved licensed set, consistent stroke, sizes and alignment. Reuse navigation glyphs; no dependency unless justified.
Acceptance: Decorative icons hidden from AT, icon-only controls named, hit areas >=44px; open/close and navigation regressions.

### 13. Remove embellishments
Baseline: Review needed. Scope: Hero gradients, nested cards, visual-top/bottom, marketing sections.
Action: Remove purely decorative chips, fake lines, unnecessary shadows and borders only when clarity improves. Retain focus, separation, evidence and status indicators.
Acceptance: Before/after screenshots and visual hierarchy review; no lost content or contrast.

### 14. Inner radius = outer − padding
Baseline: Partial. Scope: Shared Card, Dialog, input groups, nested viewer panels.
Action: Use concentric radii for close nested surfaces; calculate max(0, outer radius minus actual inset) where visually applicable, not every independent control. Add token-backed radius conventions.
Acceptance: Review nested cards at 390/1440; consistent corners with no clipped focus outlines.

### 15. Improve text contrast
Baseline: Existing tests, expand. Scope: tokens.css, muted text, status chips, form states, focus.
Action: Check real foreground/background combinations; WCAG AA normal text >=4.5:1, large text >=3:1, applicable UI boundaries/focus >=3:1; distinguish decorative borders. Retain accessible states.
Acceptance: Token tests, axe, manual contrast and focus review; no full-conformance claim based only on automation.

### 16. Wrap headlines properly
Baseline: Review needed. Scope: Hero span, section-heading, public hero, responsive CSS.
Action: Use balanced wrapping for short headings as supported; avoid forced line breaks and awkward orphan words; fluid font sizes; preserve natural wrapping for body/translated/long strings.
Acceptance: 320–1440, real 200% zoom, long headings; no clipping or horizontal overflow.

### 17. Align by eye, not pixels
Baseline: Review needed. Scope: Header, sidebar, KPI cards, toolbar, icons, tables.
Action: Optically align icon baselines, text and adjacent controls while using layout grid; avoid magic offsets and absolute positioning to compensate for one viewport.
Acceptance: Desktop/mobile screenshots with alignment review; layout and focus order unchanged.

### 18. Use tabular nums
Baseline: Existing partial. Scope: DataTable, dashboard KPIs, pricing, reconciliation, usage, timing.
Action: Extend tabular-nums and right-align comparable numeric columns; preserve units, signs, currency, decimal-safe values and identifiers. No change to financial calculations.
Acceptance: Test aligned values with differing digit lengths, zero/negative/large values; source data unchanged.

### 19. Add loading states
Baseline: Existing components, expand. Scope: Button, Skeleton, StatePanel, Toast, module previews.
Action: Standardize busy/disabled, skeleton, empty, error, offline, permission, retry and success states where meaningful; reserve space; avoid fake network progress. Clearly label simulated states.
Acceptance: All state paths tested, double-submit prevented, status announcements and focus maintained; no fake backend behavior.

### 20. Animate useful feedback
Baseline: Partial. Scope: MarketingHeader chevrons/panels, tabs, dialogs, toast, evidence selection.
Action: Use short tokenized transitions (proposed 120–200ms) for state changes only; no decorative perpetual motion. Preserve reduced-motion override, hidden/inert behavior and keyboard focus; confirm existing nav fix CI.
Acceptance: Open/close/switch/escape/outside click, reduced motion and focus tests; no animation blocks actions or creates layout shift.


## Boundaries
Keep the existing React/Next.js architecture, original brand, UI-first plan, all registered routes, fixture isolation, preview notices, legal drafts, financial review gates and production workspace 404. No backend, credentials, payment, real documents or deployment changes. Do not remove accessible labels to reduce visible copy. Do not weaken tests or claim WCAG conformance from axe alone. See [implementation checklist](frontend-refinement-checklist.md) and [design system](design-system.md).
