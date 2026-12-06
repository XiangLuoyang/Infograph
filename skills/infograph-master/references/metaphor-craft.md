# Visual Metaphor Craft Playbook (Route A3 — Anti-Cartoon, Anti-Flowchart-Skin)

Use this playbook whenever explaining an **abstract business, organizational, or system mechanism** through a physical visual metaphor (resource leakage, structural bottlenecks, competing tension, capacity saturation, feedback loops). Read `repo:docs/foundations/metaphor-visual-craft.md` for full craft grammar and `visual-metaphor-intelligence/GUIDE.md` for P1–P3 mechanism discovery and critique.

## 1. Split the Brain from the Renderer

1. **Use VMI P1–P3 as the analytical brain**: abstract the mechanism without objects first, compare cross-domain analogies, enforce hard gates (no false causality, no uncalibrated quantitative deception, explicit counterexamples, retained plain-evidence alternative).
2. **Do NOT use `visual-metaphor-intelligence/engine/scene.mjs` for final presentation art**: `scene.mjs` is a P4 structural wireframe validator (boxed primitives + dashed links). For production visuals, route to **Track B** or **Track A** below.

## 2. Anti-Flowchart-Skin & Anti-Cartoon Hard Rules

1. **Unified Physical Stage Only**: Never render a visual metaphor as isolated `100×100` icon boxes joined by dashed arrows. Relationships must live inside continuous physical geometry (conduits, valves, catch basins, cables, anchors, load-bearing foundations).
2. **Physical State Coupling**: Switching states must visibly transform physical mechanics (fluid slope/cavitation, valve clamping, sump accumulation, structural plinth cracks), never just toggle a dashed focus halo.
3. **Zero Baked Text**: Never bake business labels, Chinese typography, or numeric KPIs into concept artwork. Keep all text as crisp live SVG/HTML layers placed in dedicated unobstructed safe zones (`>= 22%` clean studio margin).
4. **Honest Qualitative Boundary**: Explicitly label the apparatus as a qualitative mechanism model (`定性机制示意 · 非实测财务数值`) and pair it with an editable evidence/action console.

## 3. Choose Your Production Track

### Track B — Camera-Locked Clean-Plate Composite (Preferred when image generation/editing is available)
Best for flagship executive briefings, strategic narratives, and keynote-grade scenes:
1. **Generate Plate 1 (Fault / Tension State)**: Strict straight-on **orthographic front elevation** (zero perspective tilt), museum-grade dark studio / architectural photography, `>= 22%` unobstructed top negative space for callouts, **strictly zero text/numbers/watermarks**, with every essential business factor mapped to an evenly spaced physical control (e.g., N machined valves/nozzles).
2. **Edit Plate 1 → Plate 2 (Repaired / Healthy State)**: Always **edit** Plate 1 rather than generating anew, locking camera, dimensions, metal frames, valve X-positions, and plinth geometry identically while mutating only state indicators (valves clamped, streams dry, laminar fluid, drained sump, intact plinth).
3. **Calibrate Exact Pixel Coordinates**: Run:
   ```sh
   node scripts/calibrate-metaphor-plates.mjs <plate-fault> <plate-healthy> [--band y1:y2]
   ```
   Verify identical dimensions and static-frame alignment, and read exact pixel X-centers and Y-bands before authoring SVG leaders or Canvas masks.
4. **Composite Regionally**: Load both plates via real DOM `<img src="...">` elements (so host preview inliners embed them reliably), draw regional per-component masks on `<canvas>` so clicking component `i` toggles **only** component `i`'s real photographed state, add subtle optical motion (`prefers-reduced-motion` aware), and overlay live vector hairline callouts + theme-adaptive UI controls.

### Track A — Unified Procedural Engineering Cutaway (Zero-Asset / Dynamic Topology)
Best when no image tool is available or node counts change dynamically:
1. Build a single unified cutaway machine combining `<canvas>` real-time fluid/particle mechanics **inside** transparent cutaway windows of an SVG steel/glass assembly (render top and bottom walls separately so interior fluid stays unobscured).
2. Use an intentional adult lineage (`obsidian-instrument`, `editorial-cutaway`, or `swiss-blueprint`) with multi-stop metallic/glass shading — never flat cartoon fills.
3. Keep all labels, telemetry, and cracks collision-free across light and dark host themes.

## 4. Mandatory Visual & Technical QA Before Handoff

- Verify zero console errors and inspect actual rendered screenshots in **both dark and light host themes** (and desktop + mobile widths).
- Confirm zero leader-line / label / crack text collisions, zero opaque layers hiding interior fluid windows, and high button/status contrast on both light and dark surfaces.
- Reference prototypes: `repo:examples/metaphors/channel_value_chain_concept_art.html` (Track B) and `repo:examples/metaphors/channel_value_chain_metaphor.html` (Track A).
