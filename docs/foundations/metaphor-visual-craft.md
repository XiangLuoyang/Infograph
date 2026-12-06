# Visual Metaphor Craft Grammar — Beyond Boxed Icons, Cartoon Diagrams & Grey-Box Cutaways

> **Status:** Practice-validated visual production grammar (Infograph V1.3.0 candidate). Complements VMI P1–P3 mechanism discovery/critique and `dynamic-visual-metaphor.md`. Engineered specifically so **any model — even without strong innate visual intuition — clears a high aesthetic bar deterministically**.

## 1. The Three Failure Modes This Grammar Eliminates

1. **Flowchart-skin topology**: Every concept sits in an isolated `100×100` icon box linked by dashed arrows; state toggles only draw a highlight ring.
2. **Flat cartoon primitives**: Single-fill circles/rectangles with uniform strokes and no material hierarchy, lighting, or depth.
3. **Crude "grey-box cutaway" syndrome (real-world Track A failure)**: Even when unified into one SVG apparatus, weaker models often produce:
   - **Open C-bracket tanks** (`[` shapes missing their right/left wall with faint hatching);
   - **Horizontal pipes piercing straight across vertical sight-glass columns**, obscuring liquid levels and target ticks;
   - **Grey-on-grey tonal soup** (pale grey `#9aa39e` steel frames + muddy grey-green `#7d9089` liquid on light `#e9e7e1` paper — zero silhouette pop or material separation);
   - **Featureless block valves** (a giant plain grey rectangle with a stick on top);
   - **Contradictory disclaimers** (pasting `定性机制示意 · 非实测财务数值` onto a slider-driven formula-calibrated simulator).

**Iron Law:** Relationships live inside **continuous, mechanically plausible physical hardware** with crisp 3-tier material contrast — never dashed flowchart arrows and never broken grey rectangles.

---

## 2. Dual-Track Production Architecture (Always Prefer Track B When Image Tools Exist)

Offloading material lighting, glass refraction, and silhouette craft to photorealistic clean plates is the single most reliable way to guarantee executive-grade aesthetics regardless of model tier.

### Track B1 — Camera-Locked Dual Clean-Plate Composite (Discrete States / Toggles)
Best for fault-vs-repaired, before-vs-after, or multi-switch mechanism narratives (e.g., 6 channel value-chain leaks + Q4 overload vs sealed steady harvest):
1. **Generate Plate 1 (Fault / Tension State)**: Strict straight-on **orthographic front elevation** (zero perspective tilt), studio architectural/product photography, `>= 22%` clean unobstructed negative space (typically top studio sky) for live labels, **strictly zero text/numbers/watermarks**.
2. **Edit Plate 1 → Plate 2 (Repaired / Steady State)**: Always **edit** Plate 1 directly (never generate fresh) so camera, dimensions, housings, valve X-positions, and plinth remain pixel-locked while only state indicators mutate.
3. **Calibrate via Image Diff (`scripts/calibrate-metaphor-plates.mjs`)**: Verify identical dimensions and `meanRgbDrift <= 8` in static margins; read exact component X-centers and Y-bands.
4. **Composite Regionally on `<canvas>`**: Mask per-component strips so toggling valve `i` mutates only valve `i` and its stream, add restrained `prefers-reduced-motion`-safe optical highlights, and float crisp live SVG/HTML hairline callouts in the safe zones.

### Track B2 — Single Empty-Glass Clean Plate + Live Dynamic Canvas (Continuous Sliders / Formula Simulators)
**Do NOT abandon Track B just because a dashboard has continuous sliders!**
1. **Generate ONE Orthographic Empty-Glass Clean Plate**: Prompt a studio-lit architectural apparatus matching the host dashboard's tone (e.g., warm travertine/limestone studio + dark oxidized bronze/charcoal frames + crystal-clear **EMPTY** borosilicate glass tanks and vertical columns for light dashboards; or matte obsidian + gunmetal steel + clear empty glass for dark dashboards). Strictly zero text and `>= 22%` clean top callout space.
2. **Measure Exact Interior Glass Cavity Boxes**: Record exact pixel `[x, y, w, h]` of every glass vessel interior and valve travel track.
3. **Render Live Formula-Driven Fluid & Actuator on `<canvas>`**: Clip dynamic liquid fills, top meniscus highlights, animated laminar flow, and moving valve gates strictly inside the measured glass cavities (using `multiply` / `screen` blend or crisp recessed layering so real photographed glass reflections remain visible over the fluid).

### Track A — Unified Procedural Engineering Cutaway (Zero-Asset / Dynamic Topology)
Use when image generation is unavailable, unauthorized, or component count changes dynamically at runtime. Must obey **ALL 7 Industrial-Design Hard Rules** below:

1. **Rule A1 — Closed Vessels Only (Ban Open `[` Brackets)**: Every tank, reservoir, or sight-column MUST render all 4 structural walls + bolted top/bottom end-caps or flanges + a visibly recessed glass chamber. Never leave a side wall open.
2. **Rule A2 — Header Manifolds Never Pierce Viewing Windows**: Feed vertical sight-glass columns from a **bottom collector header** or **top distribution header** via short bolted T-junction necks outside the vertical reading range. NEVER draw a horizontal pipe crossing in front of vertical liquid columns or obscuring level ticks.
3. **Rule A3 — Mandatory 3-Tier Tonal Contrast (Ban Grey-on-Grey Soup)**: Canvas background, structural metal frame, glass cavity, and liquid fill MUST occupy distinct luminance/hue tiers:
   - **Light Architectural / Editorial Host (`#F4F1EA` / `#E9E7E1` paper)**:
     - **Structural metal frame**: Deep architectural charcoal/oxidized iron (`#252D30` → `#434F54` → `#1B2224`) or dark bronze (`#4B3C2D` → `#75604A` → `#2F251B`), maintaining **`>= 4.5:1` contrast against paper**. Never use pale `#8x/#9x/#ax` grey metal frames on light paper!
     - **Recessed glass cavity**: Crisp cool smoked tint (`#E2E8E7` with dark inner wall shadow `rgba(20,30,34,0.16)`) or deep instrument dark chamber (`#182024`).
     - **Liquid fill**: Rich, saturated editorial tones — deep teal-emerald (`#1A6B5E` / `#248575`) for healthy/positive, rich vermilion (`#C44232`) for negative/risk, burnished amber (`#C58222`) for threshold/caution. Never muddy grey-green `#7d9089`!
   - **Dark Obsidian Instrument Host (`#0A0E14`)**:
     - **Structural metal frame**: Brushed gunmetal (`#475569` → `#1C2430` → `#0F151D`) with crisp top specular rim (`rgba(255,255,255,0.18)`).
     - **Liquid fill**: Luminous cyan-teal (`#2DD4BF` / `#38BDF8`) vs crimson-amber (`#EF4444` / `#F59E0B`).
4. **Rule A4 — Real Mechanical Silhouettes (Ban Plain Block Valves)**:
   - **Gate/Throttle Valve**: Must include bolted inlet/outlet flanges + tapered valve body + rising bonnet + threaded stem + spoked handwheel (or lever) + clear aperture/gate indicator — never a featureless rectangle with a stick.
   - **Sight-Glass Liquid**: Must include (a) subtle interior side-wall depth shadow, (b) crisp `2px` top meniscus highlight line, (c) diagonal glass sheen gradient, and (d) outside scale ticks clear of pipe walls.
   - **Pipe Joins**: Every pipe-to-vessel connection terminates in a bolted flange collar (`rect` collar + bolt dots).
5. **Rule A5 — Preserve Host DNA Without Washing Out Hardware**: Match the host dashboard's paper/canvas background and typography, but keep hardware frames deep dark charcoal/bronze so the apparatus anchors the card like an *Economist* or *New York Times* architectural cutaway.
6. **Rule A6 — Calibrated vs Qualitative Label Honesty**:
   - Formula-calibrated slider simulators MUST be labeled `公式联动示意 · 液位/开度按规划公式实时校准，装置外形为示意` — never copy-paste `定性机制示意 · 非实测财务数值` onto a calibrated simulator.
   - Pure conceptual/qualitative mechanisms MUST be labeled `定性机制示意 · 非实测财务数值`.
7. **Rule A7 — Automated Gate + Visual Defect Audit**:
   Run `node scripts/check-metaphor.mjs <artifact.html>` and inspect actual rendered screenshots across light/dark host themes and desktop/mobile widths before handoff.

---

## 3. Mandatory 6-Point Screenshot Defect Checklist

Reject and repair the scene before handoff if ANY answer is "yes":
1. Is any tank or column missing a side wall (open `[` bracket)?
2. Does any horizontal pipe cross in front of a vertical liquid column's reading zone or ticks?
3. Does the metal frame blend into a light background (`contrast < 4.5:1`), or does the liquid look the same muddy grey as the metal?
4. Does any valve look like a featureless rectangle instead of a flanged mechanical valve?
5. Do any text labels, callouts, ticks, or foundation cracks collide with each other?
6. Does the top badge contradict the bottom formula/evidence note?

---

## 4. Reference Implementations & Tooling

- Track B1 (Dual Pixel-Locked Clean Plates): `examples/metaphors/channel_value_chain_concept_art.html`
- Track A (Obsidian Instrument Cutaway): `examples/metaphors/channel_value_chain_metaphor.html`
- Plate Calibration CLI: `scripts/calibrate-metaphor-plates.mjs`
- Metaphor Craft Linter CLI: `scripts/check-metaphor.mjs`
