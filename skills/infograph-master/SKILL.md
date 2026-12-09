---
name: infograph-master
description: Create evidence-grounded visualizations, business dashboards, narrative reports, maps, diagrams and custom interactive HTML. Route by task to visual design, narrative, specialist and engineering assets.
---
# Infograph Master V2.0 — Active Production Router

Use the full repository (do not copy this file alone). **CLI invocation** (equivalent anywhere): `infograph-cli <tool>`, `node <skill-dir>/scripts/<tool>.mjs`, or `node <repo-root>/scripts/<tool>.mjs`. Paths below are relative to `skills/infograph-master/`.

Always load references/acceptance.md and references/design-principles.md; budget never waives blocking defects.

## Phase 0 — Automatic Five-Mode Intake (Default for Raw / Multi-Faceted Material)

Load `references/content-decomposition.md` whenever the user supplies raw prose/data/docs without restricting output to one single chart or diagram:
1. **Distill Core Essence**: 1-sentence thesis, 3–5 load-bearing pillars, and strict evidence stratification (**R0** Observed Facts/Exact Math · **R1** Conditional Rules · **R2** Assumptions/Counterfactuals).
2. **Evidence-Gated Five-Mode Scan** (evaluate all five; render **only** modes backed by real source evidence):
   - **M1 Quantitative & Analytical** → **Route A1** (Hero + `chart-craft.mjs`)
   - **M2 Topology, Process & Architecture** → **Route A2** (`ProcessIR` + `check-flowchart.mjs`)
   - **M3 Structure, Anatomy & Physical Metaphor** → **Route A3** (VMI P1–P3 + unified physical stage)
   - **M4 Dynamic Spatio-Temporal World & Simulation** → **Route A4** (`route-scene.mjs` + `check-scene.mjs` + `check-report.mjs`)
   - **M5 Reference Tables, Equations, Risks & Decisions** → Clean structured table / formula / decision strip
3. **Blueprint Cadence**: If the ask is open-ended, output the `<= 12`-line Decomposition Blueprint and pause for sign-off; if unambiguous or the user opted out (*"直接生成"* / *"skip confirmation"*), emit it inline and build immediately. Synthesize confirmed modes into **one cohesive artifact** sharing one Iconic Visual World (`<world-id>`).

## Active Production Routes (First-Class Core)

- **Route A1 — Dashboards, Charts & Executive Reports** (`references/standard-reporting.md` + `references/interaction-craft.md`):
  1. Pick a **Layout Spine** (`Editorial`/`Matrix`/`Hierarchical`/`Flow`/`Spatial`) and **break FT-Editorial Gravity** by routing 1 of **10 WCAG-verified Iconic Visual Worlds** via `infograph-cli theme-pack --recommend "<brief>"` (or using `recommendedTheme` from `recommend-charts --brief`; reserve `ft-editorial` strictly for macro/earnings/commercial newsprint briefs, never as a lazy universal default): `nature-plate`, `ft-editorial`, `tufte-unigrid`, `feltron-nocturne`, `imhof-atlas`, `pandemic-ledger`, `scmp-cutaway`, `data-humanism`, `beck-transit`, `braun-instrument` (`infograph-cli theme-pack --theme <world-id> --style-tag`).
  2. Break Bar-Chart Gravity first: `infograph-cli recommend-charts --brief "<outline>" --with-schema` (or `--csv <data.csv>` / `--intent "<question>" --exclude <used>` with automatic Route A2/A3/A4 escalation; max 1–2 plain bars in `>= 3`-chart reports; never 2 consecutive). Fetch any of the 82 runnable specs via `infograph-cli render-chart --schema <type>` and render via `visual-intelligence/chart-craft.mjs` / `infograph-cli render-chart` (82 publication chart types across all 24/24 catalog families) + `visual-intelligence/interaction-craft.mjs`. For multi-chart reports, prefer **layout-agnostic modular assembly** (`infograph-cli assemble-report --shell <free-form-shell.html> --slots <dir> --theme <world-id> --out <report.html>`): choose chart roles first, compose a subject-native `shell.html` with `<!-- @slot id="..." width="..." -->`, populate independent `slots/<id>.json|.svg|.html`, and inject the Visual World last (zero-rework theme swap, Spirit-vs-Form safe).
  3. **Visual Rhythm & Pacing (Anti-Manual Stack)**: Never repeat the same "1px rule + single wide chart + right grey paragraph" band more than 3 times in a row — alternate **visual weight** across (a) one high-gravity Hero Visual Anchor (use Route A3 Track B clean plate + SVG callouts for real products/hardware/anatomy), (b) compact 2–3 column side-by-side plates for `companion-square` charts instead of stretching every chart full-width, and (c) at least one tonal contrast band (`--ig-subtle` or inverted `--ig-ink` focal strip) for breathing rhythm. Verify offline HTML & inspect desktop/mobile screenshots: `infograph-cli check-report <out.html> --out <qa-dir>`.

- **Route A2 — Flowcharts, Swimlanes & Architecture Diagrams** (`references/flowchart-craft.md`):
  1. Author semantic `ProcessIR` JSON (`14–28` nodes standalone / `6–14` embedded; explicit `"role": "return"` for loops; `status: "alert"` for rejection ends).
  2. Compile & audit geometry/taste: `infograph-cli check-flowchart <ir.json> --theme <world-id> --direction auto --layout auto --html <out.html>` (or `--embed --svg <out.svg>`). Match world + layout spine to domain; verify screenshots with `check-report`.

- **Route A3 — Visual Metaphor Craft & Real Product Exploded/Cutaway Views** (`references/metaphor-craft.md` + `visual-metaphor-intelligence/GUIDE.md`):
  1. Run VMI P1–P3 for mechanism abstraction, analogy comparison, anti-deception gates, and retained plain evidence. Never ship `scene.mjs` (wireframe only), boxed-icon flowcharts, or hand-coded geometric boxes pretending to be real physical product exploded views.
  2. Probe image generation first (native image tool or `infograph-cli generate-metaphor-plate --probe --world <world-id>`). For **both** visual metaphors and **real-object exploded/cutaway diagrams** (hardware, engines, batteries, buildings, anatomy), use **Track B** (`--world scmp-cutaway` / `braun-instrument` no-text clean plate + deterministic SVG callout pins & BOM; optional B1 pixel-locked assembled/exploded or fault/repaired plates via `--edit` + `calibrate-metaphor-plates`). Never silently degrade to Track A — warn user and surface `~/.config/infograph/env` setup if unavailable.
  3. Audit with `infograph-cli check-metaphor <out.html>` and inspect rendered screenshots.

- **Route A4 — Dynamic Scenes & Interactive Simulations** (`references/scene-contract.md`):
  1. Route deterministically first: `infograph-cli route-scene --entities <N> --spatial <2d-diagram|2.5d-world|3d-geometry> --flow <bool> --timeline <bool> [--choreography <none|basic|complex>]` and load **only** `decision.loadOnly`.
  2. Compose a **subject-native, viewport-first spatial stage** (no fixed template shell — vary composition freely across full-bleed map, copperplate sheet, radial instrument, or micro-cell field), enforce pure JS `model.js` + Dual Clocks + `snapshot`/`restore` + climactic default frame + the **Five Invariant Laws & Gates A–D**.
  3. Pass **both** blocking QA gates (`infograph-cli check-scene <index.html>` + `infograph-cli check-report <index.html> --out <qa-dir>` — catches fold-push `stageTop > 480px`, SVG overlap/clipping, mobile overflow, and non-reversible state) and inspect rendered screenshots.

## Six-Dimensional Foundations (Load Only What This Artifact Needs)

Index: `references/visual-design.md` · `references/context-guide.md`.
- **Color**: `visual-intelligence/color-foundations.md`
- **Typography**: `visual-intelligence/typography-foundations.md`
- **Composition**: `visual-intelligence/composition-fundamentals.md`
- **Material**: `visual-intelligence/material-foundations.md`
- **Motion & Interaction**: `references/interaction-craft.md` · `visual-intelligence/motion-foundations.md` · `references/contextual-focus.md`
- **Representation & Narrative**: `visual-intelligence/representation-foundations.md` · `repo:skills/narrative-design/SKILL.md`

## Escalation & Archived Legacy Layer

- **Revising an existing HTML/dashboard**: load `references/reconstruction-entry.md` FIRST to recover intent and avoid cosmetic drift.
- **Legacy Enterprise Contracts (`Route B` / `engine/*` / `QD01–QD05`)**: **do NOT load for standard Route A1–A4 work.** Escalate to `references/enterprise-routes.md` (`references/modes.md`) only when the user explicitly requests formal SHA-256 execution receipts or multi-page `QD01–QD05` contract audits.

## Invariant Guardrails

Truth, domain accuracy, privacy, and accessibility override aesthetics. Explicit user constraints override defaults **except** truthfulness and evidence integrity: never invent evidence, imply causality from correlation, bake text into raster artwork, or claim visual QA passed without inspecting rendered screenshots. **No headline-vs-footnote laundering**: when evidence contradicts a requested conclusion or metaphor (e.g., Simpson's Paradox, confounded cross-section), flip the primary headline/recommendation rather than affirming the flawed claim up top and hiding caveats in a footer; never put counterfactual sliders or raw `r(X,M)×r(M,Y)` mediation claims on unidentifiable cross-sectional data. **Assert domain invariants** (conservation, derived-metric consistency, physical bounds) in build/model code, and keep every report section statically visible on load (no `opacity: 0` scroll-reveal traps or mid-count-up KPI zeros).
