# M4 Scene Tier 1 — Crisp Vector / Canvas 2D + HTML (`tier1a-svg` / `tier1b-svg-gsap`)

Use this contract when `<repo>/scripts/route-scene.mjs` selects `tier1a-svg` or `tier1b-svg-gsap` (`<= 250` concurrent moving objects, 2D diagram/map/narrative).

## When Each Sub-Tier Applies
- **`tier1a-svg` (0 KB external runtime — default for nearly all 2D timelines & sandboxes):** Deterministic step/time-axis scrubbing, slider counterfactuals, click-to-inspect entities, and smooth `viewBox` camera focus via lightweight native rAF interpolation. Ships as a single offline HTML file with zero vendor bundle overhead.
- **`tier1b-svg-gsap` (~72 KB GSAP — ONLY when `--choreography complex`):** Reserved strictly for multi-stage synchronized camera pan/zoom + complex easing choreography (`overwrite: 'auto'`). Load GSAP from local `./vendor/gsap.min.js` (or inline); never gamble on a live CDN.
- **Architectural Boundary (Critical):** **Never let `gsap.timeline().reverse()` own or reverse simulation state truth!** Entity/model state MUST always come deterministically from `model.evaluate(step)` / `restore(snap)`. GSAP (if used at all) animates purely cosmetic camera/focus tweens on top of model truth.

## Craft & Implementation Rules
1. **Persistent Layers:** Build semantic layer groups once (`terrain/grid` → `links/rivers` → `trails` → `entities/actors` → `labels`) and update attributes/positions per tick instead of rebuilding the whole SVG DOM. Keep labels in the topmost layer so filled shapes never paint over text.
2. **Camera via `viewBox`:** Animate `{ x, y, zoom }` and compute `viewBox="${x - W/(2*zoom)} ${y - H/(2*zoom)} ${W/zoom} ${H/zoom}"` so text and vector strokes stay crisp at every zoom level.
3. **Typography & Contrast:** Add subtle halos (`paint-order: stroke`) to labels crossing lines; keep HTML KPI strips, controls, legends, and the Entity Inspector outside the SVG for responsive mobile reflow (`390px` zero horizontal overflow).
4. **QA Hook:** Report `engine: 'svg-native'` (or `'canvas-2d'` / `'svg-gsap'`) and `rendererType: 'SVG'` (or `'Canvas2D'`) in `window.__SCENE_INSPECT__()`.
