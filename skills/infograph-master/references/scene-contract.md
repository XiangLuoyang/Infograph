# Route A4 — M4 Information Scene Contract (Renderer-Agnostic Core)

Load this file ONLY when **M4 (Dynamic Scene, Spatio-Temporal World, or Counterfactual Simulation)** triggers. Do **not** guess rendering libraries from prompt rules; always run the deterministic CLI router first:

```bash
node scripts/route-scene.mjs --entities <N> --spatial <2d-diagram|2.5d-world|3d-geometry> --flow <true|false> --timeline <true|false>
```

Then read **only the single tier file** returned in `decision.loadOnly` (`references/scene-tier1.md`, `references/scene-tier2.md`, or `references/scene-tier3.md`).

## 1. Five Mandatory Scene Primitives (All Tiers)

1. **`Model` (`model.js`, pure JS, zero DOM/Canvas/WebGL):**
   - Exposes deterministic `init/evaluate`, `snapshot()`, and `restore(snap)`.
   - Keeps calculations strictly outside the renderer; animations never mutate domain truth.
   - Explicitly tags rules/claims with **R0** (observed facts / exact conservation math), **R1** (conditional dynamic rules / explicit proxies), and **R2** (counterfactual or behavioral hypotheses — never presented as empirical certainty).
2. **`Entities` (Persistent Identities):**
   - Every actor, node, landmark, or compartment keeps a stable `id` across all narrative beats and counterfactuals.
   - Clicking any entity opens/updates the HTML Inspector showing current metric, context, and R0/R1/R2 formula/source boundary.
3. **`Dual Clocks` (Simulation vs. Narrative):**
   - Separate discrete simulation steps (e.g., 30-day inventory ticks, campaign phases, queue steps) from presentation playback (play / pause / prev / next / reverse / seek).
   - Seeking or reversing **must restore exact model state**, never merely reverse visual tweens.
4. **`Camera` (Unified Viewport Control):**
   - Provide chapter-linked focus (`focus(target)`), zoom/pan where helpful, and an explicit Reset View button (`全景 / 镜头复位`).
5. **`window.__SCENE_INSPECT__()` QA Bridge (Mandatory for All Tiers):**
   - Must return `{ engine, engineVersion, rendererType, beatIndex, scenarioId, metrics, errors }` plus `window.__SCENE_API__` (`setBeat`, `snapshot`, `restore`) so Playwright verification can assert zero errors, deterministic state restoration, and model parity even when pixels draw inside `<canvas>` or WebGL.

## 2. Visual World & Delivery Hygiene

- **Inherit one Iconic Visual World (`theme-pack.mjs`)** — e.g., `imhof-atlas` for historical/geospatial cartography, `ft-editorial` / `braun-instrument` for business/engineering sandboxes, `nature-plate` for scientific mechanisms. Never default to generic neon-on-black game chrome.
- **No live CDN gamble:** Tier 1a ships as a zero-dependency single-file offline HTML. Tier 1b/2/3 may ship as a **self-contained local directory** (`index.html`, `model.js`, `styles.css`, `vendor/*`) that works directly via `file://` with local vendor files.
- **Visual verification:** Capture and inspect desktop (`1400×900`) and mobile (`390×844`) screenshots across key chapters and counterfactual states before handoff (and share screenshots when the user wants quick mobile/chat review).
