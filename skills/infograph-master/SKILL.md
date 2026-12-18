---
name: infograph-master
description: Create evidence-grounded visualizations, business dashboards, executive HTML reports, flowcharts, visual metaphors, maps, and interactive simulations. Use when data, processes, or mechanisms benefit from visual encoding; do not activate for plain-text Q&A, simple Markdown tables, or general software engineering tasks.
---
# Infograph Master V2.0 — Active Production Router

Use the full repository (do not copy this file alone). Paths below are relative to `skills/infograph-master/`.
**CLI invocation** (equivalent anywhere): `infograph-cli <tool>`, `node <skill-dir>/scripts/<tool>.mjs`, or `node <repo-root>/scripts/<tool>.mjs`.

Always load references/acceptance.md and references/design-principles.md; budget never waives blocking defects. Consult references/boundary-acceptance.md for canonical pass/fail adversarial acceptance boundaries.

## Phase 0 — Automatic Five-Mode Intake (Default for Raw / Multi-Faceted Material)

- **Optional external upstream (`brief-director`)**: If the user supplies unframed strategic/management materials (e.g., 五看三定, GROW, SWOT, raw research piles) without a locked thesis **and** the optional external skill `brief-director` is installed in this host, recommend or run it first (zero HTML/visuals) to produce an aesthetic-free **Narrative Brief** (`P0/P1/P2` priority + `R0/R1/R2` guardrails). If `brief-director` is not installed, proceed directly with built-in Phase 0 below.
- **When a Narrative Brief arrives**: preserve its locked narrative order, priority tiers, and factual boundaries while exercising full `infograph-master` autonomy over Visual World, aesthetic form, encoding (`Routes A1–A4`), layout rhythm, and interactive craft.
- **Built-in intake**: Load `references/content-decomposition.md` whenever raw prose/data/docs arrive without restricting output to a single chart or diagram:
  1. **Distill Core Essence**: 1-sentence thesis, 3–5 load-bearing pillars, and strict evidence stratification (**R0** Observed Facts/Exact Math · **R1** Conditional Rules · **R2** Assumptions/Counterfactuals).
  2. **Evidence-Gated Five-Mode Scan** (evaluate all five; render **only** modes backed by real source evidence):
     - **M1 Quantitative & Analytical** → **Route A1** (reader-task composition + `chart-craft.mjs`)
     - **M2 Topology, Process & Architecture** → **Route A2** (`ProcessIR` + `check-flowchart.mjs`)
     - **M3 Structure, Anatomy & Physical Metaphor** → **Route A3** (VMI P1–P3 + unified physical stage)
     - **M4 Dynamic Spatio-Temporal World & Simulation** → **Route A4** (`route-scene.mjs` + `check-scene.mjs` + `check-report.mjs`)
     - **M5 Reference Tables, Equations, Risks & Decisions** → Clean structured table / formula / decision strip
  3. **Blueprint Cadence**: For open-ended asks, output the `<= 12`-line Decomposition Blueprint and pause for sign-off. If unambiguous or the user opted out (*"直接生成"* / *"skip confirmation"*), emit it inline and build immediately. Synthesize confirmed modes into **one cohesive artifact** sharing one coherent Visual Language (either a **subject-native custom palette** or one of the 10 Iconic Visual Worlds).

## Active Production Routes (First-Class Core)

### Route A1 — Dashboards, Charts & Executive Reports
Load `references/standard-reporting.md` + `references/interaction-craft.md`.
1. **Composition & visual identity before tools (V2.4.1)**. After checking facts (optionally via `infograph-cli profile-data <file>`), identify the evidence the reader must see together. For a new substantial report with room to choose its form, load `references/creative-exploration.md` and sketch three genuinely distinct spatial archetypes before selecting styles or charts—do not default to a generic vertical 5-section editorial scroll or `ft-editorial` salmon paper merely because the brief mentions an executive/quarterly review. Prefer a subject-native visual language when the topic has strong domain identity. For fixed layouts, minor revisions or simple charts, follow the brief directly.
2. **Implementation choices (optional CLI toolbox)**. Author custom HTML/SVG or compose with `infograph-cli`: `theme-pack --list-layouts` / `--recommend`, `recommend-charts --brief`, `render-chart --schema <type>`, `assemble-report --data <data.json> --data-drawer --responsive-slots --layout custom`, `check-flowchart <ir.json> --embed --svg`, and `export-artifact <report.html> --png --svg-dir` (300 DPI PNG + standalone editable SVGs). Preserve single-source data conservation, accessible HTML/keyboard interaction, and specialist checks on every path (never bypass `check-flowchart` with hand-guessed swimlane coordinates).
3. **Browser QA**: Run `infograph-cli check-report <out.html> --out <qa-dir>` and visually inspect desktop + mobile screenshots.

### Route A2 — Flowcharts, Swimlanes & Architecture Diagrams
Load `references/flowchart-craft.md`.
1. **Model `ProcessIR` JSON first**: `14–28` nodes standalone / `6–14` embedded; explicit `"role": "return"` for loops; `status: "alert"` for rejection ends.
2. **Compile & verify**: Run `infograph-cli check-flowchart <ir.json> --theme <world-id> --direction auto --layout auto --html <out.html>` (or `--embed --svg <out.svg>`). Match world + layout spine to domain and verify screenshots via `check-report`.

### Route A3 — Visual Metaphors & Real Product Exploded/Cutaway Views
Load `references/metaphor-craft.md` + `visual-metaphor-intelligence/GUIDE.md`.
1. **VMI P1–P3 brain**: Abstract the mechanism, compare analogies, enforce anti-deception gates, and retain plain evidence. Never ship `scene.mjs` (wireframe only), boxed-icon flowcharts, or hand-coded geometric boxes pretending to be real physical product exploded views.
2. **Probe image generation first**: Check native image tools or run `infograph-cli generate-metaphor-plate --probe --world <world-id>`. For **both** visual metaphors and **real-object exploded/cutaway diagrams** (hardware, engines, batteries, buildings, anatomy), match the physical apparatus archetype and studio atmosphere to the domain (never force hydraulic tanks/valves onto non-fluid topics) and use **Track B** (`--world <domain-matched-world-id>` zero-text clean plate + deterministic SVG callout pins & BOM; optional B1 pixel-locked assembled/exploded or fault/repaired plates via `--edit` + `infograph-cli calibrate-metaphor-plates`). Never silently degrade to Track A — warn the user and surface `~/.config/infograph/env` setup if unavailable.
3. **Audit**: Run `infograph-cli check-metaphor <out.html>` and inspect rendered screenshots.

### Route A4 — Dynamic Scenes & Interactive Simulations
Load `references/scene-contract.md`.
1. **Route deterministically**: Run `infograph-cli route-scene --entities <N> --spatial <2d-diagram|2.5d-world|3d-geometry> --flow <bool> --timeline <bool> [--choreography <none|basic|complex>]` and load **only** `decision.loadOnly`.
2. **Subject-native stage & truth kernel**: Compose a viewport-first spatial stage (`stageTop <= 480px`, no fixed template shell — vary composition freely across full-bleed map, copperplate sheet, radial instrument, or micro-cell field), backed by pure JS `model.js` + Dual Clocks + `snapshot`/`restore` + climactic first frame + Five Invariant Laws & Gates A–D.
3. **Dual blocking QA**: Pass both `infograph-cli check-scene <index.html>` and `infograph-cli check-report <index.html> --out <qa-dir>`, then inspect rendered screenshots.

## Six-Dimensional Foundations (Load Only What This Artifact Needs)

Index: `references/visual-design.md`.
- **Color**: `visual-intelligence/color-foundations.md`
- **Typography**: `visual-intelligence/typography-foundations.md`
- **Composition**: `visual-intelligence/composition-fundamentals.md`
- **Material**: `visual-intelligence/material-foundations.md`
- **Motion & Interaction**: `references/interaction-craft.md` · `visual-intelligence/motion-foundations.md` · `references/contextual-focus.md`
- **Representation & Narrative**: `visual-intelligence/representation-foundations.md` · `repo:skills/narrative-design/SKILL.md`

## Escalation & Archived Legacy Layer

- **Revising an existing HTML/dashboard**: load `references/reconstruction-entry.md` FIRST to recover intent and avoid cosmetic drift.
- **Legacy Enterprise Contracts (`Route B` / `repo:archive/engine/*` / `QD01–QD05` / `repo:archive/references/context-guide.md`)**: **do NOT load for standard Route A1–A4 work.** Escalate to `references/enterprise-routes.md` (`repo:archive/references/modes.md`) only when the user explicitly requests formal SHA-256 execution receipts or multi-page `QD01–QD05` contract audits.

## Invariant Guardrails

- **Truth overrides aesthetics**: Domain accuracy, privacy, and accessibility always outrank visual polish. Explicit user constraints override defaults **except** truthfulness and evidence integrity.
- **No fabricated evidence or baked raster text**: Never invent numbers, imply causality from correlation, bake labels into raster artwork, or claim visual QA passed without inspecting rendered screenshots.
- **No headline-vs-footnote laundering**: When evidence contradicts a requested conclusion or metaphor (e.g., Simpson's Paradox, confounded cross-section), flip the primary headline/recommendation directly rather than affirming the flawed claim up top and hiding caveats below.
- **No fake causal sliders on observational data**: Never attach counterfactual sliders or raw `r(X,M)×r(M,Y)` mediation splits to unidentifiable cross-sectional data.
- **Code-enforced invariants & static visibility**: Assert arithmetic/conservation bounds in build or model code, and keep every report section statically visible on load (zero `opacity: 0` scroll-reveal traps or mid-count-up KPI zeros).
