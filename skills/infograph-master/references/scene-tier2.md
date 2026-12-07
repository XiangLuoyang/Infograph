# M4 Scene Tier 2 — High-Density 2D / 2.5D GPU Scene (`tier2-pixi-gsap`)

Use this contract ONLY when `scripts/route-scene.mjs` selects `tier2-pixi-gsap` (`> 250` concurrent moving objects, continuous particle/agent swarms, 2.5D isometric worlds, or GPU blend/fog layers).

## Packaging & No-Silent-Fallback Rule
1. **Self-Contained Directory Delivery:** Output a clean folder (`index.html`, `model.js`, `styles.css`, `vendor/pixi.min.js`, `vendor/gsap.min.js`) using classic `<script>` tags so the artifact opens offline via `file://` without CORS failures or live CDN dependencies.
2. **Hard Engine Verification Gate:** Never silently degrade to Canvas 2D and claim PixiJS succeeded. If `window.PIXI` or `window.gsap` is missing, display an explicit error banner and record `rendererType: 'FAILED'` in `window.__SCENE_INSPECT__()`.
3. **Report Real Runtime:** `window.__SCENE_INSPECT__()` must report actual `PIXI.VERSION`, `gsap.version`, and `WebGL` vs `Canvas` renderer type.

## Craft & Performance Rules
1. **Split Responsibilities:** Keep `PIXI.Application` strictly for the interactive spatial stage (`world` container + semantic sub-containers). Keep KPIs, chapter transport, parameter sliders, tables, and the Entity Inspector in semantic HTML/CSS using the same Iconic Visual World tokens.
2. **GPU Sprite Batching:** Generate shared textures once (`app.renderer.generateTexture(...)`) for high-density particles/agents (`PIXI.Sprite`) instead of calling `Graphics.drawCircle()` hundreds of times per frame.
3. **GSAP Camera & Actor Tweens:** Drive `world.scale` / `world.position` and persistent actor container coordinates via `gsap.to(..., { overwrite: 'auto' })` or `gsap.timeline()`, while reading exact deterministic truth from `model.js`.
4. **High-DPI Sharpness:** Configure `resolution: Math.min(window.devicePixelRatio || 1, 2)` and crisp stroke-outlined `PIXI.Text` labels; ensure `hitArea` / `eventMode = 'static'` on all clickable entities.
