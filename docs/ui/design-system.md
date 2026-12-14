# Design system

## Frontend refinement — 2026-12-04
Owner requested a task list adapting 20 design principles to the existing application. See [source audit](frontend-refinement-audit.md) and [DF-01–DF-20 checklist](frontend-refinement-checklist.md). Prioritize shared system consistency, product-first hero, clear copy/CTA, restrained visuals, aligned data and meaningful accessible feedback. Separate tracker 0/20 verified; no change to official 37/50 or security 0/18. Map work to U0.04/U1.17/U2.08/U3.03/U4.10; manual approval still required. No visual code changes, dependencies, backend integration or deployment in this documentation commit.

Working identity RPD-Docs / rpd.docs. Premium, minimalist, original enterprise SaaS; use consistent tokens on marketing and app. Preserve palette agreed in previous UI discussion; owner may refine branding later.

| Role | Hex | Use |
|---|---|---|
| Primary | #2855D9 | main CTA, links, selected navigation |
| Accent | #0F766E | secondary accents, evidence |
| Background | #F6F8FC | app canvas, alternating sections |
| Surface | #FFFFFF | cards and panels |
| Text | #172033 | headings/body |
| Muted | #53627A | secondary readable text |
| Border | #DCE3ED | separators |
| Success | #166534 | completed/verified |
| Warning | #92400E | review required |
| Danger | #B42318 | failed/destructive |

Supporting tints from concept: #E8EEFF selected, #DCFCE7 success, #FEF3C7 warning, #DBEAFE evidence, #111D32 code surface. Use color plus icon/text for status; verify WCAG 2.2 AA for actual foreground/background combinations. Tokens in design-tokens.json; generate CSS variables from tokens or keep automated parity, no inconsistent hardcoded colors.

Typography Inter with system fallback; proposed scale 12/14/16/18/20/24/32/40/48/56 px (responsive clamp for large headings), body 16/1.6 marketing, 14/1.5 app, tabular numerals for data. 8px grid, 4px substep; spacing 4/8/12/16/24/32/48/64/80/96; radii 8/10/12, restrained shadows; visible focus, minimum 44px touch targets. Marketing max container 1200px, gutters 16 mobile/24 tablet/32 desktop, section padding 48–96px. Dashboard sidebar 240px expanded/64px collapsed, topbar 64px. Light first; dark mode optional after token and contrast verification.

Mobile-first breakpoints (proposed): 640, 768, 1024, 1280px. Verify at 320/375/390/768/1024/1440 widths, 200% zoom, portrait/landscape. No page-wide horizontal scroll; wide tables scroll in labeled region or become cards; navigation collapses to keyboard-accessible drawer; document/result panes stack or switch tabs. Hero/demo stack on phone; pricing cards stack; compare table scrolls within container. No hover-only critical action. Respect reduced motion, avoid autoplay and expensive decoration.

Components: logo, header/footer, container/section, buttons/links, menus, inputs/forms, modal/drawer, toast, status chips, tabs, cards, table/filter/pagination, chart with text/table alternative, skeleton/empty/error/permission states, upload zone, PDF viewer, evidence chip, JSON viewer, schema tree, workflow step editor, timeline. Define default/hover/focus/disabled/loading/invalid states. Icons proposed Lucide; original assets, no fake logos, client testimonials, accuracy or certifications. Use CSS variables and reusable primitives; avoid page-specific duplicates.


Interactive form-field borders use the existing muted token for normal boundaries and danger token for invalid boundaries, rather than the decorative separator color. Verify non-text contrast against the adjacent surfaces; keep explicit text error feedback and focus-visible outlines. The showcase is the responsive reference, not an assertion of full accessibility certification.

## D1 semantic conventions
Shared Icon uses original 24-unit viewBox glyphs with currentColor, decorative aria-hidden and focusable=false; icon-only controls own accessible names. Use 14/16/24px sizes and 1.75 stroke via CSS tokens. Semantic tokens extend the existing palette: 4/8/12/16/24px spacing, 8px control/12px panel radii, 44px minimum target, 3px focus outline/offset, 160/180ms interaction motion and a code-only monospace stack. For closely nested surfaces account for actual inset and border; never clip focus. Existing global reduced-motion override stays. No new brand or library; wider adoption follows checklist and review.
