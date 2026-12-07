---
name: infograph-master
description: Create evidence-grounded visualizations, business dashboards, narrative reports, maps, diagrams and custom interactive HTML. Route by task to visual design, narrative, specialist and engineering assets.
---
# Infograph Master V1.3.0 — engineering candidate

Use the full repository; paths below are relative to this skill unless stated. Do not copy this file alone. Always load references/acceptance.md and references/design-principles.md; budget cannot waive blocking requirements. For raw or multi-faceted source material (docs, PRDs, reports, meeting notes, SOPs), run **Phase 0** below automatically to extract core essence and synthesize all applicable **Route A** tracks (single or combined into one unified artifact); escalate to `references/enterprise-routes.md` only for formal SHA-audited multi-page redesigns or `QD01–QD05` specialist runs.

## Phase 0 — Automatic Content Decomposition & Multi-Route Synthesis (Default Intake)

Load `references/content-decomposition.md` whenever the user provides raw/unstructured content or asks for an infographic/visual summary without restricting output to one narrow chart/diagram type. Do **not** wait for the user to manually ask for extraction, metaphors, or flowcharts — run the decomposition automatically, **then output the compact Decomposition Blueprint and WAIT for the user's confirmation before generating HTML, charts, flowcharts, or metaphor images** (skip the confirmation pause only if the user explicitly says *"直接生成"* / *"skip confirmation"*):
1. **Distill Core Essence**: Strip noise into a 1-sentence thesis, 3–5 load-bearing pillars, and verified numbers/boundaries (Observed Facts vs. Assumptions).
2. **Run Four-Dimension Evidence-Gated Scan** (scan all four by default; propose **only** dimensions backed by real source evidence — never invent fake metaphors or pseudo-flowcharts):
   - **D1 Essence & Quantitative Evidence** (KPIs, comparisons, trends, breakdowns) → **Route A1** (Hero + `chart-craft.mjs` charts).
   - **D2 Business Structure & Mechanism** (business model, architecture, constraints, trade-offs, causal loops) → **Route A3** (VMI P1–P3 + unified physical metaphor).
   - **D3 Core Process & Handoffs** (ordered stages, cross-role swimlanes, decision gates, retry loops) → **Route A2** (`ProcessIR` + `check-flowchart.mjs --embed`).
   - **D4 Exact Lookup, Risks & Decisions** (definitions, parameter tables, risks, action items) → Structured table / risk / decision strip (no forced artwork).
3. **Confirm Blueprint, Then Synthesize One Unified Artifact**: Present the compact (`<= 12` line) Decomposition Blueprint and pause for user sign-off or tweaks. Once approved, combine all confirmed routes into **one cohesive standalone HTML** sharing a single Iconic Visual World (`<world-id>` across `theme-pack.mjs`, `check-flowchart.mjs --embed`, and `generate-metaphor-plate.mjs --world`), consistent entity naming, and unified verification (`check-flowchart.mjs` / `check-metaphor.mjs` / `check-report.mjs`). Skip Phase 0 multi-route synthesis only for explicitly narrow single-chart or single-diagram requests.

## Primary Production Routes

**Route A1 — Standard Dashboards, Charts & Executive Reports (default):**
Use `references/standard-reporting.md` for business dashboards, KPI briefs, analytical charts, and standalone interactive HTML:
1. Lock audience, decision, metric definitions, units, period, baseline, and observed-fact vs. assumption boundaries.
2. Choose an intentional **Layout Spine** (`Editorial`/`Matrix`/`Hierarchical`/`Flow`/`Spatial`), pull one of **10 WCAG-verified Iconic Visual Worlds** via `node scripts/theme-pack.mjs --theme <id> --style-tag` (from `visual-intelligence/report-themes.json` — Core: `nature-plate`, `ft-editorial`, `tufte-unigrid`, `feltron-nocturne`, `imhof-atlas`; Award-Winning: `pandemic-ledger`, `scmp-cutaway`, `data-humanism`, `beck-transit`, `braun-instrument` — each carrying unified Report, Chart, Flowchart & Route A3 Metaphor contracts), **break Bar-Chart Gravity BEFORE writing HTML** by running `node scripts/recommend-charts.mjs --csv <data.csv>` (or `--shape <key>`) and enforcing the plain-bar quota (`<= 1–2` plain bar charts in `>= 3`-chart reports; never 2 consecutive plain bar sections), build high-craft interactive charts via `visual-intelligence/chart-craft.mjs` / `node scripts/render-chart.mjs` (**20 publication chart types** across catalog families F01–F08: `direct-bar`, `variance-split`, `synced-trend`, `waterfall`, `heat-matrix`, `deviation-bar`, `small-multiples`, `slopegraph`, `quadrant-bubble`, `bullet-range`, `sankey-flow`, `marimekko`, `treemap`, `beeswarm-strip`, `ridgeline-dist`, `dumbbell-gap`, `bump-rank`, `waffle-unit`, `funnel-stage`, `upset-sets`), and wire world-styled controls + synced crosshair + linked brushing + entity inspector via `visual-intelligence/interaction-craft.mjs` (`references/interaction-craft.md`).
3. Build self-contained offline HTML following DP01–DP05 (`references/design-principles.md`) and `references/acceptance.md`.
4. Run `node scripts/check-report.mjs <report.html> --out <qa-dir>` to verify desktop/mobile overflow, SVG viewBox bounds, SVG label collisions, console/page errors, offline isolation, and contrast; inspect the saved screenshots and fix defects before handoff.

**Route A2 — Flowcharts, Swimlanes & System Architecture Diagrams:**
Use `references/flowchart-craft.md` (backed by `repo:docs/foundations/flowchart-aesthetic-grammar.md`) for process flows, cross-functional swimlanes, decision trees, or technical architecture diagrams:
1. Author semantic `ProcessIR` JSON first (`lanes`, `zones`, differentiated node types, weighted edge roles, explicit `"role": "return"` for feedback loops, unique node titles, optional `meta.kpis` / `meta.rules`).
2. Select one of the **10 unified Iconic Visual Worlds** (`nature-plate`, `ft-editorial`, `tufte-unigrid`, `feltron-nocturne`, `imhof-atlas`, `pandemic-ledger`, `scmp-cutaway`, `data-humanism`, `beck-transit`, `braun-instrument` — or legacy IDs `editorial-print`, `linear-obsidian`, `vercel-alabaster`, `swiss-blueprint`, `vignelli-transit`) AND a fitting **Layout Spine** (`--layout auto|sidebar-inspector|dossier-grid|cockpit-stage|editorial-scroll`) matched to the domain's temperament — vary across warm editorial (`ft-editorial`), dark telemetry (`feltron-nocturne`), industrial instrument (`braun-instrument`), and drafting sheet (`swiss-blueprint`) rather than repeating the same blue-on-gray shell.
3. Compile and verify geometry/taste/proportion gates with `node scripts/check-flowchart.mjs <process-ir.json> --theme <id> --direction auto --layout auto --html <out.html>` (authentic per-world materiality, auto-computed KPIs, theme-synced legend, and native mobile Step-Flow view — or `--embed --svg <out.svg>` when embedding into a larger report). Keep typical SOPs concise (`14–28` nodes), mark rejection ends `status: "alert"`, never ship ultra-wide `> 2400px` horizontal ribbons when `--direction down` fits cleanly, and verify desktop/mobile screenshots with `node scripts/check-report.mjs`.

**Route A3 — Visual Metaphor Craft (Abstract Business/System Mechanisms):**
Use `references/metaphor-craft.md` (backed by `repo:docs/foundations/metaphor-visual-craft.md`) alongside `visual-metaphor-intelligence/GUIDE.md` (P1–P3) whenever explaining an abstract mechanism via physical analogy:
1. Run VMI P1–P3 as the analytical brain (mechanism abstraction, cross-domain analogy, anti-deception hard gates, counterexamples, retained plain evidence). Never ship `scene.mjs` (P4 wireframe only) as final art and never build "boxed icons + dashed flowchart arrows".
2. Express relationships inside one **unified, mechanically plausible physical stage** (closed 4-wall vessels, bolted flanges, top/bottom manifolds that never pierce vertical sight-windows, real flanged valve silhouettes).
3. Probe image-generation capability first (native image tool or `node scripts/generate-metaphor-plate.mjs --probe [--world <visual-world-id>]`). Whenever available, prefer **Track B** and pass `--world <visual-world-id>` so lighting, studio backdrop, and material language automatically match the report's visual world: **Track B1** (orthographic zero-text fault plate edited into a pixel-locked repaired counterpart plate, calibrated with `node scripts/calibrate-metaphor-plates.mjs`, composited per-component on `<canvas>`) for discrete states, or **Track B2** (one orthographic zero-text empty-glass clean plate matching light or dark host palette + live dynamic `<canvas>` liquid/actuator fills inside measured glass cavities) for continuous slider simulators. **Never silently degrade to Track A**: fall back to Track A only when no image tool/API key is available (or pure code / dynamic N is requested), explicitly warn the user that fidelity will be lower than Track B, provide the `~/.config/infograph/env` setup command (`GEMINI_API_KEY` / `OPENAI_API_KEY`), and enforce deep charcoal/bronze frames (`>= 4.5:1` vs light paper) + saturated jewel fluid fills.
4. Run `node scripts/check-metaphor.mjs <artifact.html>` and inspect rendered screenshots across desktop/mobile and light/dark host themes before handoff.

## Six-Dimensional Aesthetic Foundations (Load by Design Decision)

This skill encodes a full multi-dimensional grammar of visual craft — **not** only charts or metaphors. Consult `references/visual-design.md` (and `references/context-guide.md` for indexed retrieval) and load the compact foundation modules matching the decisions your artifact requires:
- **Color**: `visual-intelligence/color-foundations.md` (semantic polarity, restrained accent hierarchy, contrast & CVD safety)
- **Typography**: `visual-intelligence/typography-foundations.md` (editorial scale, CJK/Latin pairing, tabular numerals, hierarchy)
- **Layout & Composition**: `visual-intelligence/composition-fundamentals.md` (spatial spine, breathing room, visual weight, responsive reflow)
- **Material & Surface**: `visual-intelligence/material-foundations.md` (paper/stone/metal/glass coherence, depth without muddy soup)
- **Motion & Interaction**: `references/interaction-craft.md` (`visual-intelligence/interaction-craft.mjs` — synced crosshairs, linked brushing, entity inspector, scenario presets, world-styled controls) + `visual-intelligence/motion-foundations.md` + `references/contextual-focus.md`
- **Representation & Narrative**: `visual-intelligence/representation-foundations.md` + `repo:skills/narrative-design/SKILL.md` (encoding-to-question fit, cognitive progression)

## Escalation & Revision Routes

- **Revising an existing dashboard/HTML**: load `references/reconstruction-entry.md` FIRST to recover business intent, preserve semantic assets, and avoid cosmetic-only drift.
- **Enterprise multi-page refactors, formal SHA-bound CLI runs (`Route B`), or `QD01–QD05` specialist compilers**: load `references/enterprise-routes.md` (`references/modes.md` only when deeper domain routing is needed).

## Invariant Guardrails

Truth, privacy, domain accuracy, and accessibility override aesthetics. Explicit user constraints override defaults. Never invent evidence, claim causality from correlation, bake metrics into raster artwork, or claim tested quality without inspecting rendered output. Keep deliverables proportional: brief, evidence map, design rationale, artifact, and actual checks can be compact.
