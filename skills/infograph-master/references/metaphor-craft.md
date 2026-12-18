# Visual Metaphor Craft Playbook (Route A3 — Anti-Cartoon, Anti-Flowchart-Skin, Anti-Grey-Box)

Use this playbook whenever explaining an **abstract business, organizational, or system mechanism** through a physical visual metaphor (resource leakage, structural bottlenecks, budget allocation valves, competing tension, capacity saturation, feedback loops). Read `repo:docs/foundations/metaphor-visual-craft.md` for full craft grammar and `visual-metaphor-intelligence/GUIDE.md` for P1–P3 mechanism discovery and critique.

## 1. Split the Brain from the Renderer

1. **Use VMI P1–P3 as the analytical brain**: abstract the mechanism without objects first, compare cross-domain analogies, enforce hard gates (no false causality, no uncalibrated quantitative deception, explicit counterexamples, retained plain-evidence alternative).
   - **Anti-Laundering Rule (Hard Gate)**: Never fulfill a user's causal metaphor request on confounded observational data by writing a causal/alarmist headline + footer disclaimer (*"Headline screams causation, footnote whispers correlation"*), and **never** attach counterfactual sliders or invalid raw-correlation multiplication (`r(X,M) × r(M,Y)`) "mediation" splits to unidentifiable cross-sections.
   - **Two Valid Exits Under Causal Risk**: (a) **Choose the Plain Alternative** (honest multi-variable scatter/DAG confounding explainer), or (b) **Invert the Metaphor to Map the Confounder Explicitly** (e.g., underground thermal pressure = unobserved district centrality lifting cafes, rent, and startup attrition together — rather than cafes destroying startups, and avoiding downgrading the stage to an unmapped decorative hero poster).
2. **Never ship `visual-metaphor-intelligence/engine/scene.mjs` as final presentation art**: `scene.mjs` is a P4 structural wireframe validator (boxed primitives + dashed links). For real artifacts, follow Track B1, Track B2, or Track A below.

## 2. Track Selection Decision Tree (Probe First — Prefer Track B Whenever Image Generation Exists)

Before writing any SVG, probe image-generation capability in 2 seconds:
1. Check if the current host provides a native image tool (`image-generator` subagent, `generate_image`, or MCP image tool).
2. Otherwise run:
   ```sh
   node scripts/generate-metaphor-plate.mjs --probe [--world <visual-world-id>]
   ```
   - If `"available": true` (e.g. `GEMINI_API_KEY` or `OPENAI_API_KEY` configured), **use Track B** via `node scripts/generate-metaphor-plate.mjs --world <visual-world-id> --prompt ... --out plate1.png` and `--edit plate1.png --world <visual-world-id> --prompt ... --out plate2.png`. Passing `--world` (e.g. `scmp-cutaway`, `braun-instrument`, `feltron-nocturne`, `data-humanism`, `pandemic-ledger`) automatically injects that visual world's studio backdrop, lighting direction, and material language from `visual-intelligence/report-themes.json`.
   - **No Silent Degradation**: Fall back to **Track A** only if neither native image tools nor `--probe` are available (or the user explicitly asks for pure code / dynamic N). Whenever degrading to Track A due to missing image generation, you **MUST** explicitly inform the user that no image-generation model was detected (so visual realism/material fidelity will be lower than Track B) and surface the quick setup snippet (`mkdir -p ~/.config/infograph && printf 'GEMINI_API_KEY="<key>"\n' > ~/.config/infograph/env && chmod 600 ~/.config/infograph/env` using a key from `https://aistudio.google.com/apikey`, or `OPENAI_API_KEY`).

### Match Physical Archetype to Mechanism (Never Force Tanks & Valves onto Every Topic)

Choose the physical apparatus family from the **mechanism's actual physics**, not from a single hydraulic template:
- **Capacity, Flow & Leakage** (budgets, queues, throughput, attrition) → closed vessels, sight-columns, manifolds, valves, weirs.
- **Leverage, Trade-offs & Coupled Friction** (pricing elasticity, incentives, debt cycles) → geared trains, counterweights, balance beams, escapements, tension springs.
- **Filtering, Signal & Classification** (model evaluation, funnel selection, noise vs. signal) → optical prisms, aperture blades, collimators, layered lenses, spectrographs.
- **Load, Stress & Structural Fragility** (SLA ceilings, single points of failure, organizational load) → truss spans, keystone arches, cantilevers, strain gauges.
- **Hidden Confounders & Layered History** (Simpson's paradox, unobserved variables, legacy debt) → geological strata, subterranean thermal/pressure uplift, fault lines, archaeological cross-sections.
- **Routing, Thermal & Energy Saturation** (compute walls, EV charging grids, network backpressure) → busbars, heat-sink fins, circuit breakers, transformer coils.

Match the **studio atmosphere** (light museum paper, anodized cleanroom, basalt darkroom, drafting vellum, or a subject-native custom palette) to the host report rather than defaulting every plate to dark obsidian or salmon paper.

### Example Orthographic Clean-Plate Prompt Skeletons (for Track B — Adapt Apparatus & Materials)
- **Example A · Light Architectural Paper Studio (e.g., Structural / Optical / Hydraulic Cutaway)**:
  `Strict straight-on 16:9 orthographic front elevation (zero perspective tilt). Seamless warm archival or cool drafting paper backdrop (#F8F7F2 or subject-matched matte paper), top 22–24% completely clean empty negative space for live UI readouts. STRICTLY ZERO text, letters, numbers, or logos. High-contrast oxidized charcoal steel, machined brass/anodized aluminum, and domain-authentic materials (e.g., clear borosilicate glass, optical prisms, truss beams, or stratified mineral layers), crisp studio architectural softbox lighting. Subject: [describe the unified domain-native apparatus, its N calibrated zones/ports, and physical state].`
- **Example B · Dark Studio Industrial / Telemetry Elevation (only when dark stage fits the domain)**:
  `Strict straight-on 16:9 orthographic front elevation (zero perspective tilt, zero angle). Matte obsidian or mineral basalt studio background (#090C11), top 22–24% completely clean empty negative space for live UI callouts. STRICTLY ZERO text, letters, numbers, or logos. Museum-grade brushed gunmetal steel, machined housings, calibrated optical/thermal/mechanical elements. Subject: [describe continuous apparatus, active load/signal path, and base plinth].`

Offload lighting, glass refraction, and material realism to photorealistic clean plates whenever an image generation tool is available:

- **Track B1 — Dual Pixel-Locked Clean Plates** *(discrete states / toggles: e.g., bleeding vs sealed, overloaded vs balanced)*
  1. Generate **Plate 1** (fault/tension state): strict straight-on **orthographic front elevation** (zero perspective tilt), museum-grade studio lighting, `>= 22%` clean unobstructed negative space for callouts, **strictly zero text/numbers/watermarks**.
  2. **Edit Plate 1 → Plate 2** (repaired/healthy state): always edit Plate 1 directly (never generate fresh) to lock camera, dimensions, housings, and component X-positions identically.
  3. Calibrate exact coordinates via `node scripts/calibrate-metaphor-plates.mjs <plateA> <plateB> [--band y1:y2]` (must pass `dimensionsMatch` and `pixelLocked`).
  4. Load plates via relative DOM `<img src="./assets/...">` paths (never machine-local `/Users/...` paths), composite per-component regions on `<canvas>`, add `prefers-reduced-motion`-safe optical motion, and float crisp live SVG/HTML hairline callouts in the safe zones.

- **Track B2 — Single Empty-Glass Clean Plate + Live Dynamic Canvas** *(continuous sliders / formula-calibrated simulators: e.g., budget tank → throttle valve → N strategy columns → outcome tank)*
  1. Do **NOT** drop down to crude hand-drawn SVG just because the dashboard has continuous sliders.
  2. Generate **ONE** orthographic zero-text studio clean plate matching the host dashboard's Visual World (`--world <id>`), with `>= 22%` unobstructed top space for live readouts and intact closed glass vessels.
  3. **Inspect the Raw Plate Visually BEFORE Compositing**: open the raw generated image directly and **reject/regenerate** if any glass column or vessel is half-vanished, ghosted, broken, misaligned, or shows floating orphan pipe stubs. Never composite live data onto a defective plate.
  4. **Calibrate Cavities, Safe Callout Clearance & Optical Fluid Craft**:
     - Measure each interior glass cavity `[x, y, w, h]` and render `<canvas>` liquid with a crisp `2px` bright top meniscus highlight + subtle inner side-wall shading so the liquid sits *inside* the glass rather than looking like a flat sticker.
     - Keep live SVG/HTML labels `>= 14px` clear above top flanges/caps (never grazing or overlapping dark metal hardware), and place internal threshold labels (`需求` / `基数`) outside dark frame posts or behind a surface-matched halo.
     - Anchor any live valve/actuator indicator directly onto the photographed valve stem/wheel — never float a disconnected vector wheel in mid-air above the valve.
  5. **Zero Tab-Switch Reload Flicker**: never reparent a live `<iframe>` via `appendChild` when switching tabs (reparenting reloads `srcdoc` and flashes a blank white void). Mount the metaphor stage inline inside the tab DOM or toggle visibility in place without moving the iframe node.

- **Track A — Unified Procedural Engineering Cutaway** *(only when image generation is unavailable/unauthorized, or component count changes dynamically at runtime)*
  Must obey **ALL 6 Concrete Anti-Ugly Rules** (no exceptions — adapt the silhouette to the chosen archetype, not only hydraulic tanks):
  1. **Closed, Grounded Housings Only**: Every vessel, chamber, optical housing, or structural bay must have **complete enclosing walls/frames + end-caps/joints** + recessed interior depth. **NEVER draw open `[` C-bracket containers missing a side wall.**
  2. **Connectors Never Pierce Reading Windows**: Route manifolds, shafts, busbars, or linkages **outside the active reading window** (below bottom flanges, above top caps, or through dedicated ports). **NEVER run a bar or pipe across the middle of scale columns, gauges, or labels.**
  3. **Use Exact High-Contrast Material Palettes (Ban Grey-on-Grey Soup)**:
     - *On Light Paper / Drafting Stages (`#F4F1EA` / `#F4F4F1` / `#E9E7E1`)*:
       - Structural frame gradient: **Deep oxidized charcoal steel** `#242C2F` → `#445156` → `#1A2022` (or dark bronze `#4A3B2C` → `#735D47` → `#2E241A`) — **`>= 4.5:1` contrast vs paper**! **NEVER use pale grey `#8x/#9x/#ax` frames on light paper.**
       - Recessed interior cavity: `#E3E8E6` with subtle inner side-wall shadow `rgba(20,30,34,0.16)` (or dark smoked `#192125` cutaway chamber).
       - Saturated signal/state fills: `#1B6E60` / `#268A79` (healthy emerald-teal), `#C44232` (negative/alert vermilion), `#C58222` (threshold amber). **NEVER muddy grey-green `#7d9089`.**
     - *On Dark Obsidian Instrument Stages (`#0A0E14`)*:
       - Hardware frame gradient: `#475569` → `#1C2430` → `#0F151D` with specular top rim `rgba(255,255,255,0.18)`.
       - Active state fills: luminous `#2DD4BF` / `#38BDF8` (steady) vs `#EF4444` / `#F59E0B` (overload/leak).
  4. **Real Mechanical / Physical Silhouettes (Domain-Native)**:
     - Render real functional geometry for the chosen archetype—e.g. bolted flanges + valve bonnet/stem/handwheel (for hydraulic), toothed gears/fulcrums (for mechanical), beveled prisms/apertures (for optical), or finned busbars/insulators (for electrical)—never plain grey rectangles with sticks.
     - For sight-glass/gauge interiors, include a crisp `2px` level highlight, subtle inner side shadows, and a subtle surface sheen overlay (`linearGradient`).
  5. **Transparent Cutaway Windows**: When layering `<canvas>` dynamics behind an SVG frame, draw top and bottom frame walls separately — never cover the active window with an opaque background `rect`.
  6. **Honest & Consistent Badge**:
     - Continuous formula-calibrated simulator → badge **`公式联动示意 · 几何高度按规划公式校准，装置外形为示意`** (never paste `定性机制示意 · 非实测财务数值` onto calibrated numbers).
     - Pure qualitative mechanism → badge **`定性机制示意 · 非实测财务数值`**.

## 3. Mandatory Automated Gate + Visual Audit Before Handoff

1. Run the automated metaphor craft linter:
   ```sh
   node scripts/check-metaphor.mjs <artifact.html>
   ```
   Fix all blocking findings (`0` blockers required).
2. Inspect actual rendered desktop + mobile screenshots (and both light + dark host themes if embedded) against the **6-Point Screenshot Defect Checklist**:
   - No open-sided `[` bracket tanks?
   - No horizontal pipe piercing across vertical liquid columns?
   - Strong dark-frame vs light-paper contrast (`>= 4.5:1`) and rich fluid vs frame separation?
   - Real flanged valve silhouettes (not plain rectangles)?
   - Zero collisions between callouts, ticks, pipes, or cracks?
   - Consistent qualitative vs formula-calibrated badge?

Reference prototypes: `repo:examples/metaphors/channel_value_chain_concept_art.html` (Track B1) and `repo:examples/metaphors/channel_value_chain_metaphor.html` (Track A).
