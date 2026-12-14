# Public page specifications

Build after entire landing page U1 is accepted. Reuse header/footer, section layout, CTA, typography, metadata, responsive tokens. Each page has mobile/tablet/desktop review, route smoke test, accessible forms/navigation and honest availability labels.

| Route | UI content |
|---|---|
| /pricing | Free sandbox, Developer, Business, Enterprise/self-hosted cards, features comparison, usage estimator (pages × selected operation units), quota/overage FAQs, monthly/annual toggle only if approved, contact/waitlist instead of nonexistent purchase. Free concept $0; paid amounts TBD. |
| /about | About Us: mission, product story, principles, verified company/team details only; no invented founding dates. |
| /contact | Sales/technical inquiry fields, consent, validation, success/error preview; actual submission disabled until endpoint or verified contact configured. |
| /product/extraction | Schema-driven extraction, sample document/output, current/roadmap features, evidence. |
| /product/classification | Known/custom/unknown class, supported format distinctions, examples. |
| /product/splitting | Split/merge previews and lineage; planned until backend. |
| /product/review | PDF evidence and review workflow. |
| /product/workflows | Configurable route diagram, versioning and review gates. |
| /product/reconciliation | ERP import/matching/exceptions/approval and export. |
| /solutions/{slug} | Finance/AP, procurement, supplier, logistics, contracts; use cases only when validated, healthcare/insurance future. |
| /docs | Developer hub, quickstart, API reference, integration examples, link existing OpenAPI after verification. |
| /benchmarks | Methodology, corpus scope, measured results and limitations; no fake leaderboard. |
| /security | Trust center, actual encryption/retention/access/deployment controls, roadmap separated. |
| /blog and /blog/{slug} | Article list/detail, meaningful published articles only; empty state. |
| /changelog | Real version history; no invented releases. |
| /status | Service status and incident UI, unavailable if no source; no fake green health. |
| /privacy | Draft privacy notice, data categories/purpose/retention/rights/processors/contact; owner/legal review before publication. |
| /terms | Draft Terms and Conditions, use, account, acceptable use, payment/refunds if applicable, IP, liability, termination, jurisdiction/contact; no invented legal entity or jurisdiction. |
| /login, /signup, /forgot-password | Accessible form and error/loading states; actual auth deferred, preview-only, no real credentials collected in demo. |
| /404 | Accessible not-found and navigation back. |

Pricing reference remains in prior UI spec: DocuPipe historically documented $0/100 credits, $99/2500, $499/20000 and custom; parse 1 + standard extraction 2 credits/page, high extraction 4 credits/page. Do not use as our prices. Approve RPD metering/COGS/tax and payment policy before enabling subscriptions. Self-host separate commercial model. Terms and privacy are UI/draft content until actual company facts and legal review; do not publish as final policy.

All public forms during UI-only phase use harmless synthetic inputs or clearly disabled submission. Local prototype navigation must work; production must hide unfinished links and actions. No tracking/customer data before consent/retention policies are ready.

## Account UI refinement — 2026-12-06
Owner clarified UI only: replace illustrative account heading, scenario selector, fake values, run/reset sample and preview-navigation button row with centered conventional sign-in, registration and reset layouts. Header Get started links to /signup; normal account links connect /login, /signup and /forgot-password; Try a sample remains playground. Inputs and submit controls remain disabled and empty with one service availability notice; no real credentials, submission, sessions or backend changes. Existing production /app and /admin isolation remains. Update route/navigation tests; CI and visual verification pending. U5.01/SEC identity requirements unchanged.

## Minimal animated account portal — 2026-12-06
Owner supplied Floo.design-style React/SVG ring/parallax reference and requested all three account routes. Adapted eight ring radii, gradient arcs, entrance wave, pointer parallax and centered minimal account form into shared components/ui/pro-sign-in-animation.tsx and scoped account.css. Dark navy/blue palette preserves RPD Docs brand; no external logo, imagery, Tailwind/shadcn migration or social sign-in placeholders. Use finite entrance animation (under five seconds), demand-driven pointer RAF and OS reduced-motion support rather than continuous unattended motion on account screens. Disabled empty fields, links, service notice, no credential submission, no backend integration unchanged. Added route-specific animation/reduced-motion/axe and screenshot regression cases; original six-width isolation checks retained. Reference provenance/license not independently verified; review before production. New CI and rendered review pending.

## White account theme — 2026-12-06
Owner requested white theme for login, signup and password reset. Replace dark navy shell/card with solid white shared surface tokens, subtle pale-blue radial glow and ring gradient, dark text, blue links, light disabled controls and focus styling. Explicit light color scheme, preserve eight-ring geometry, entrance/parallax, reduced motion, navigation and no-credential-collection boundary. Add computed-color assertions for all three routes. No backend/dependency changes. CI and visual review pending.

## Continuous white account portal — 2026-12-06
Owner requested looping animation on login, signup and password recovery. Replace finite ring entrance with continuous alternating-direction CSS orbits (32–81 seconds per rotation) and subtle repeating 7-second wave; retain white theme, one-time form entrance, demand-driven pointer parallax and OS reduced motion. Pause decorative CSS animation when the tab is hidden; add unobtrusive footer Reduce motion checkbox to stop both orbit/wave and parallax without placing playback controls on the form. Update all three route tests for infinite iterations, continuing movement after original entrance duration, manual motion preference and OS reduced motion. No backend/dependency changes; CI and browser review pending.
