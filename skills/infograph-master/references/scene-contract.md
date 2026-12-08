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

- **Inherit one Iconic Visual World (`theme-pack.mjs`) with Subject-Native Materiality:** Do **not** default every interactive simulation to dark monitoring chrome (`feltron-nocturne`). For finance, economics, history, policy, and healthcare dossiers, prefer warm archival paper, editorial print, or architectural drafting vellum (`ft-editorial`, `tufte-unigrid`, `braun-instrument`, `imhof-atlas`, `pandemic-ledger`); reserve deep dark instrument palettes for nocturnal telemetry, orbital/maritime radiance, or dense luminous trajectory fields.
- **Viewport-First Unified Stage (Anti-Card-Wall Rule):** An M4 scene must keep its primary spatial stage and core timeline/lens controls visible inside the **first `1440×900` desktop viewport** (keep header + compact controls ≤ `180px` above the stage; never push the main canvas below the fold with `500px+` of hero prose and slider cards). Never satisfy M4 by stacking `>3` bordered vertical BI report cards or falling back to a 4-box PPT arrow diagram (`A → B → C → D`) to explain cross-stage causality — keep the core causal chain connected inside **one unified spatial stage** and tuck long R0/R1/R2 notes into a compact footer, drawer, or bottom strip.
- **Climactic First Frame (No Cold-Start Idle Landing):** Time-evolving simulations must **land by default on the peak contradiction / crisis / bottleneck frame** (e.g., evening peak congestion, active preemption wall, or peak stress day) rather than an empty Step 0 or quiet morning frame, so the very first second passes Gate A without requiring manual scrubbing.
- **No live CDN gamble:** Tier 1a ships as a zero-dependency single-file offline HTML. Tier 1b/2/3 may ship as a **self-contained local directory** (`index.html`, `model.js`, `styles.css`, `vendor/*`) that works directly via `file://` with local vendor files.
- **Visual verification:** Run `node scripts/check-report.mjs` and visually inspect desktop (`1440×900`) and mobile (`390×844`) screenshots across peak and counterfactual states before handoff.

## 3. Spatial "Spirit vs. Form" Grammar (神似不固化 · Anti-Template Guardrail)

Backed by `repo:docs/foundations/six-spatial-benchmarks-reverse-engineering.md`. Strictly separate **Invariant Laws (神)** from **Swappable Encoding Primitives (形)** so M4 scenes escape Office/PPT shells **without** fossilizing into one cloned template:

- **Five Invariant Laws (神 — Must Hold Across All Domains):**
  1. **Data IS the Geometry:** Core quantities directly drive area, ribbon width, micro-cell count, elevation, or contour — never uniform boxes with pasted numbers.
  2. **Micro/Macro Reading Density:** Clear system structure at 1m + real data-bearing micro-units at 10cm (individual cells, trajectories, strata, or survey ticks — zero fake decorative noise).
  3. **Space Carries Meaning:** Continuous terrain, stepped thermal/density field, coordinate plane, or naturally bundled trajectories — never isolated boxes floating on blank voids or random ant-dots.
  4. **Restrained Material Palette (2–3 Mineral/Ink Tones):** Choose paper/stone/instrument materiality by domain & mood (linen copperplate, drafting vellum, matte slate, etc.) — crisp hairlines, zero rainbow neon soup.
  5. **Whisper-Quiet Edge Instrument Chrome:** ≤10–12% perimeter rails (`9–11px` tabular numerals, `1px` rules) — zero oversized rounded pill buttons or heavy cards covering the data stage.
- **Swappable Encoding Primitives (形 — Must Vary by Subject, NEVER Hardcode):**
  - **No single glyph, layout, or dark/light theme is mandatory.** For example, 3D extruded prisms (`Deck.gl` massing) fit urban/building/capacity-density contexts, but feel out-of-place (*出戏*) on non-urban topics — freely swap to **2D etched micro-cell matrices** (Tufte/waffle bays), **concentric radial instruments** (NASA Eyes), **proportional braided rivers/ribbons** (Minard/Fisk), **stepped isoline fields** (Frostpunk), or **domain-native silhouettes**.
  - **Never clone a previous prototype's skin** (e.g., never default every business scene to "dark background + 4-column Bezier + 3D blocks").
- **Four Falsifiable Visual Gates (Self-Check on Rendered Screenshots):**
  - **Gate A (Delete-the-Labels):** Mentally strip all text/numbers — does the geometry still convey the core contradiction or trend?
  - **Gate B (Domain-Native Glyph Fit):** Does every primitive belong naturally to *this* subject (zero jarring/out-of-place props)?
  - **Gate C (1m Macro + 10cm Micro):** Clear hierarchy from afar + authentic fine-grained data units up close?
  - **Gate D (Anti-Office & Anti-Clone):** Neither an HTML-ized Word/PPT/Excel grid nor a mechanical copy-paste of another scene's template?
