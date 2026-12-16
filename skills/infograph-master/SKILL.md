---
name: infograph-master
description: Create evidence-grounded visualizations, business dashboards, narrative reports, maps, diagrams and custom interactive HTML. Route by task to visual design, narrative, specialist and engineering assets.
---
# Infograph Master V2.0 — Active Production Router

Use the full repository (do not copy this file alone). **CLI invocation** (equivalent anywhere): `infograph-cli <tool>`, `node <skill-dir>/scripts/<tool>.mjs`, or `node <repo-root>/scripts/<tool>.mjs`. Paths below are relative to `skills/infograph-master/`.

Always load references/acceptance.md and references/design-principles.md; budget never waives blocking defects. Consult references/boundary-acceptance.md for canonical pass/fail adversarial acceptance boundaries.

## Phase 0 — Automatic Five-Mode Intake (Default for Raw / Multi-Faceted Material)

If the user supplies unframed strategic/management materials (e.g., 五看三定, GROW, SWOT, raw research piles) and has **not** yet locked their thesis, recommend or run **`brief-director`** first (zero HTML/visuals/aesthetics) to audit materials, spar on the spine, and output an aesthetic-free **Narrative Brief** (locked order, `P0/P1/P2` information priority, and `R0/R1/R2` guardrails). When a `brief-director` Narrative Brief arrives, **preserve its locked narrative order, priority tiers, and factual boundaries** while exercising full `infograph-master` autonomy over Visual World, aesthetic form, chart/diagram/metaphor encoding (`Routes A1–A4`), layout rhythm, and interactive craft.

Load `references/content-decomposition.md` whenever the user supplies raw prose/data/docs without restricting output to one single chart or diagram:
1. **Distill Core Essence**: 1-sentence thesis, 3–5 load-bearing pillars, and strict evidence stratification (**R0** Observed Facts/Exact Math · **R1** Conditional Rules · **R2** Assumptions/Counterfactuals).
2. **Evidence-Gated Five-Mode Scan** (evaluate all five; render **only** modes backed by real source evidence):
   - **M1 Quantitative & Analytical** → **Route A1** (reader-task composition + `chart-craft.mjs`)
   - **M2 Topology, Process & Architecture** → **Route A2** (`ProcessIR` + `check-flowchart.mjs`)
   - **M3 Structure, Anatomy & Physical Metaphor** → **Route A3** (VMI P1–P3 + unified physical stage)
   - **M4 Dynamic Spatio-Temporal World & Simulation** → **Route A4** (`route-scene.mjs` + `check-scene.mjs` + `check-report.mjs`)
   - **M5 Reference Tables, Equations, Risks & Decisions** → Clean structured table / formula / decision strip
3. **Blueprint Cadence**: If the ask is open-ended, output the `<= 12`-line Decomposition Blueprint and pause for sign-off; if unambiguous or the user opted out (*"直接生成"* / *"skip confirmation"*), emit it inline and build immediately. Synthesize confirmed modes into **one cohesive artifact** sharing one Iconic Visual World (`<world-id>`).

## Active Production Routes (First-Class Core)

- **Route A1 — Dashboards, Charts & Executive Reports** (`references/standard-reporting.md` + `references/interaction-craft.md`):
  1. Before writing HTML, identify the evidence that answers the reader's main question. Decide what should dominate the first screen, what readers need to compare side by side, and what they need to follow in sequence. Let those relationships determine the page geometry. Use `--layout custom` for subject-specific compositions or choose a fitting layout from `infograph-cli theme-pack --list-layouts`. Select the theme independently with `infograph-cli theme-pack --recommend "<brief>"`.
  2. Use `infograph-cli recommend-charts --brief "<outline>" --with-schema` (or `--csv <data.csv>` / `--intent "<question>" --exclude <used>` with automatic Route A2/A3/A4 escalation). In reports with at least three charts, keep 1–2 plain bars at most and avoid consecutive plain bars. Fetch specs with `infograph-cli render-chart --schema <type>`. For multi-chart reports, use `infograph-cli assemble-report --shell <shell.html> --slots <dir> --theme <world-id> --layout <id> --out <report.html>`. Place `<!-- @slot id="..." width="..." -->` where the composition needs the chart and supply independent `slots/<id>.json|.svg|.html`.
  3. Run `infograph-cli check-report <out.html> --out <qa-dir>` and inspect the desktop and mobile screenshots. Verify that the opening evidence answers the reader's main question and that comparisons and sequences stay clear on mobile.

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
