# H3D — Document Intelligence Engine hero
Date: 2026-12-06. Owner approved implementation and orange accents. Scope: landing L02 only.

## Concept
Left: existing headline, description, Try a sample and Explore the API. Right: an original animated engine scene, not a globe, generic stock art or live processing UI. Source card uses the invoice fixture; three output fields use the exact existing string-valued fixture keys and values. Full interactive playground L03 remains unchanged; link from hero. No new claims about supported documents, measured latency, validation success, or live workflows. Fictional illustration label and accessible caption are always present.

## Visual system and timeline
White surface, pale-blue dot grid, existing #2855D9 brand, translucent blue core layers, orange #F97316 scan beam / energy layer / particles / active timeline. Green check represents illustrative evidence verification only. No brand change or orange status semantics. Five independently depth-transformed slabs with visible top/front/side surfaces, 3D perspective, top chip, central energy plate and restrained pointer parallax. SVG source/JSON panels, orange scan sweep, 12 incoming dots and 12 outgoing squares, moving dashed paths, orbital track and soft floating movement.
- 0–3s source positioning and scan start.
- 3–6s scan and extraction particles, source highlights.
- 6–9s layered separation, evidence phase, outgoing structured particles.
- 9–12s output highlight and return to start; fading particles reset while invisible.
All CSS timelines repeat at 12s; timings are decorative, not actual OCR latency.

## Engineering choice
Prototype with native CSS preserve-3d/perspective, SVG and CSS keyframes, rather than adding Motion/Three.js now. Actual 3D-transformed DOM slabs plus vector illustrations; not a WebGL mesh/particle simulation. Avoid dependency/lockfile changes, shader competition, additional downloads or requestAnimationFrame loops. Keep prior cloud and flat hero components in source as alternatives, not mounted. CSS supports fallback isometric core if CSS 3D/container units unavailable; static scene without JS, observer or reduced-motion. Shared footer motion preference, OS reduced motion, hidden tab and intersection visibility suspend/cancel motion. No hover-only essential interactions. Pointer movement only updates bounded CSS variables. Keep normal anchor and focus behavior.

## Tasks
- [ ] H3D-01 storyboard and scope review (source docs created).
- [ ] H3D-02 layered 3D scene and static fallback (source implemented).
- [ ] H3D-03 synthetic source card and orange scan (source implemented).
- [ ] H3D-04 particle flow and layer motion (source implemented).
- [ ] H3D-05 structured output and evidence illustration (source implemented).
- [ ] H3D-06 looping timeline, pointer behavior and motion preference (source implemented).
- [ ] H3D-07 mobile, performance, reduced motion and accessibility verification.
- [ ] H3D-08 integration CI, owner visual approval and release gates.
0/8 formally accepted; original 37/50 and other checklists unchanged. Tests added for loop, orange particles, no WebGL/observer fallback, offscreen and footer/OS motion, all seven viewport widths, fixture accuracy and independent playground, and screenshots at scan/layers/output stages. Actual rendered review, 200% zoom, keyboard/screen-reader and GPU/CPU measurement pending; do not claim production acceptance.

## Faster layer-by-layer animation — 2026-12-06
Owner requested quicker motion and distinct processing work per layer. Six-second loop (previously twelve), five 1.2s phases top-to-bottom: detect fields/layout (bounding boxes and orange sweep), OCR (text traces), tables (cell highlights), validation (drawn check), JSON (structured blocks). Active slab rises independently with orange front/side light, layer glyph and synchronized readable stage label and five-step strip; increased layer spacing, faster source scan and particle cadence. Original white/blue and orange palette, synthetic output and independent playground retained. No new dependencies or backend changes. Existing footer and OS motion preference, offscreen pause, and static fallback retained. Update timeline tests and capture five stages; actual visual quality and CI pending. Timings illustrate the design, not actual processing speed.

## Restore hero clouds — 2026-12-06
Owner requested the original animated cloud background behind the faster 3D engine. Remount the existing CloudShader within L02, restore original light-blue gradient fallback and retain foreground z-index, solid engine card and readability scrim. Keep existing 15fps target, 180,000-pixel cap, software-renderer rejection, slow-frame fallback, offscreen/hidden-tab suspension and shared footer motion preference. Guard absent IntersectionObserver/ResizeObserver before creating WebGL. No changes to six-second engine timeline, five layer operations or orange effects. Update superseded no-canvas assertion and add mocked unavailable-WebGL regression for independent engine motion, foreground interaction and route scope. Actual combined GPU/CPU workload and visual quality remain unverified; shader licensing release gate still open. No dependencies or backend changes.

## Remove redundant landing playground — 2026-12-06
Owner requested removal of the old L03 Interactive playground from the homepage because the animated 3D engine is now the hero. Homepage goes directly from L02 to L04; keep stable remaining section IDs (15 total). Preserve the existing local sample functionality on a dedicated /playground route (PG01), with standard public shell and noindex, rather than delete its fixture/evidence/clipboard capability or leave broken Try a sample links. Update hero, engine, final CTA, pricing, company and placeholder sample destinations; existing product extraction demo remains separate. Keep cloud shader and six-second five-layer animation unchanged. Move existing sample/clipboard/fault recovery tests to the standalone route; verify landing absence, route isolation and working CTA. No backend/dependency changes. Scope and new CI/manual verification pending.
