# M4 Scene Tier 1 — Crisp Vector & Choreographed SVG + HTML (`tier1a-svg` / `tier1b-svg-gsap`)

Use this contract when `scripts/route-scene.mjs` selects `tier1a-svg` or `tier1b-svg-gsap` (`<= 250` concurrent moving objects, 2D diagram/map/narrative).

## When Each Sub-Tier Applies
- **`tier1a-svg` (0 KB external runtime — default):** Click-to-inspect entities, slider counterfactuals, discrete chapter stepping, smooth `viewBox` camera focus via lightweight rAF interpolation. Ships as one self-contained offline HTML file.
- **`tier1b-svg-gsap` (~72 KB GSAP — choreography sweet spot):** Multi-beat narrative timelines requiring synchronized camera pan/zoom, easing curves, interrupt-safe transitions (`overwrite: 'auto'`), and scrubbable/reversible timeline choreography (`gsap.timeline()`). Load GSAP from local `./vendor/gsap.min.js` (or inline for portable single-file delivery); never rely silently on an unreachable CDN.

## Craft & Implementation Rules
1. **Persistent SVG Layers:** Build semantic layer groups once (`terrain/grid` → `links/rivers` → `trails` → `particles` → `entities/actors`) and transform/update attributes instead of destroying and rebuilding the whole SVG on every tick.
2. **Camera via `viewBox`:** Animate `{ x, y, zoom }` and compute `viewBox="${x - W/(2*zoom)} ${y - H/(2*zoom)} ${W/zoom} ${H/zoom}"` so text and vector strokes stay infinitely crisp at every zoom level.
3. **Typography & Contrast:** Add subtle background halos (`paint-order: stroke`) to map/scene labels crossing lines or rivers; keep HTML KPI strips, controls, legends, and the Entity Inspector outside the SVG for responsive mobile reflow (`390px` zero horizontal overflow).
4. **QA Hook:** Report `engine: 'svg-native'` (or `'svg-gsap'`) and `rendererType: 'SVG'` in `window.__SCENE_INSPECT__()`.
