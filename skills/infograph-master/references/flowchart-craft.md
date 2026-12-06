# Flowchart & System Diagram Craft Playbook (Anti-Mediocrity Route)

Use this playbook whenever creating **flowcharts, swimlane governance processes, service journeys, decision trees, or technical architecture diagrams**. Read `repo:docs/foundations/flowchart-aesthetic-grammar.md` for the full lineage research.

## 1. Never Hand-Code Fragile Coordinates First — Model ProcessIR First

Separate **topology semantics** from **visual rendering**:
1. Define clean `ProcessIR` JSON: `lanes` (only when role/department ownership matters), `zones` (for logical/system boundaries), `nodes` (`start` / `end` / `step` / `decision` / `gateway` / `milestone` / `metric`), and `edges` (`primary` / `handoff` / `branch` / `return` / `async`). Differentiate repeated node titles (avoid identical labels across lanes) and keep optional domain callouts in `meta.kpis` / `meta.rules`.
2. Explicitly mark every rejection, retry, or escalation loop with `"role": "return"` so the router elevates it onto a **perimeter highway** instead of piercing the core flow.
3. Choose the right **layout direction** (`meta.direction` or `--direction <right|down|auto>`):
   - Use **`RIGHT`** for compact flows (`<= 8` serial stages, `width <= 2200px`, `aspectRatio <= 3.0`).
   - Use **`DOWN`** (vertical swimlanes, top-to-bottom stages) or **`AUTO`** whenever a cross-functional flow has **`>= 9` stages** (or `>= 7` stages with `>= 4` lanes). Never ship a 3500–4500px ultra-wide horizontal ribbon that shrinks labels below 9px at desktop fit-width!
4. Compile via the deterministic engine (`visual-intelligence/flowchart-compiler.mjs` or `node scripts/check-flowchart.mjs`):
   - Standalone interactive HTML page (recommended for process maps — single-source-of-truth KPIs, theme-synced legend, role filtering, path inspector, and native mobile Step-Flow view):
     `node scripts/check-flowchart.mjs <ir.json> --theme <id> --direction auto --html <out.html>`
   - Embedding inside a larger multi-section report (prevents duplicate header/legend):
     `node scripts/check-flowchart.mjs <ir.json> --theme <id> --direction auto --embed --svg <out.svg>`

## 2. Select One Intentional Visual Lineage (Unified with 10 Iconic Visual Worlds)

`check-flowchart.mjs` and `buildFlowchartThemesFromWorlds()` natively accept **any of the 10 unified Iconic Visual Worlds** from `visual-intelligence/report-themes.json` (`nature-plate`, `ft-editorial`, `tufte-unigrid`, `feltron-nocturne`, `imhof-atlas`, `pandemic-ledger`, `scmp-cutaway`, `data-humanism`, `beck-transit`, `braun-instrument`) so flowcharts share the exact canvas, typography, surface pattern, and semantic palette of the surrounding report and charts — as well as the 5 standalone legacy flowchart themes in `visual-intelligence/flowchart-themes.json`:
- **`editorial-print`** — Warm archival paper (`#F6F2EA`), serif headlines, top ink rules, single vermilion focal accent. Best for executive briefings and strategic/narrative stages.
- **`linear-obsidian`** — Quiet obsidian dark (`#0B0E14`), 1px hairline surfaces, subtle dot matrix, luminous focal path. Best for AI agent pipelines, event-driven & platform architectures.
- **`vercel-alabaster`** — Pure crisp light (`#FAFAFB`), monochrome precision, inverted ink milestones. Best for product mechanics and modern technical docs.
- **`swiss-blueprint`** — Cold drafting sheet, sharp 2px corners, 3.5px structural left bars, engineering grid. Best for compliance SOPs, cross-functional governance, compiler pipelines.
- **`vignelli-transit`** — Bold continuous trunk rail (`3.8px`), station rings & transfer pills. Best for time-critical operations, service journeys, and bottleneck tracking.

## 3. Anti-Flowchart-Slop Hard Rules

1. **Break Uniform-Box Syndrome**: Never render `start`, `end`, `step`, `decision`, and `milestone` as identical rounded boxes. Differentiate silhouettes and weights by semantic role (including chamfered octagonal gates in `beck-transit` / `vignelli-transit`).
2. **No Rainbow Swimlanes**: Keep swimlane bands quiet monochrome/neutral alternation (`ΔL <= 4%`); reserve accent color strictly for the primary spine or 1–2 genuine bottlenecks/alerts (90-8-2 rule).
3. **Weighted Edge Hierarchy & Source-Anchored Branch Labels**: Primary flow must visibly dominate secondary branches, async edges, and dashed return loops. Decision branch labels must stay anchored near their source gate and never graze unrelated wires.
4. **Connector Micro-Craft**: Rounded orthogonal corners (`r = 4–16px`), port spreading for multi-edge nodes, semicircular line-jump bridges at crossings, and canvas-matched halo pills behind every edge label.
5. **Canvas Proportion & Real Responsive Composition (DP03)**: Maintain healthy breathing room (`38%–85%`) without collapsing into an unreadable 4:1+ ribbon (`desktopFitFontSize >= 9px`). For mobile (`<= 640px`), never rely on a 100%-zoomed horizontal scroll trap that shows 1 node and 4 empty lanes — use `check-flowchart.mjs --html` (which provides a native Step-Flow view on mobile) or compose a dedicated vertical card flow.
6. **Single Source of Truth (Zero Drift / Zero Duplicate Legends / Zero Pseudo-Overviews)**:
   - Never hand-type structural counts (roles, decision gates, nodes, edges) without verifying against the compiled `ProcessIR`.
   - Never render both `.fc-legend` inside the SVG and a separate HTML legend card (use `--embed` / `--no-legend`), and never carry over phantom colors/shapes from an earlier Mermaid draft that do not exist in the compiled SVG.
   - Never build label-less, edge-less dot-matrix "overviews" that force hover guesswork; use real stage summaries, role filters, or the vertical `DOWN` layout directly.

## 4. Mandatory Verification Gate

Run the automated geometry & taste audit before handoff:
```sh
node scripts/check-flowchart.mjs <process-ir.json> --theme <theme-id> --direction auto --html <out.html>
# Or for embedding into a larger HTML report:
node scripts/check-flowchart.mjs <process-ir.json> --theme <theme-id> --direction auto --embed --svg <out.svg>
```
Hard-blocking failures (must be `0` before handoff):
- `nodeOverlaps === 0`
- `edgeNodePiercings === 0`
- `labelNodeOverlaps === 0` and `labelLabelOverlaps === 0`
- `viewBoxOverflow === false`
- `undeclaredCycles === 0`

Review and resolve audit warnings before handoff:
- `ultra-wide-canvas` / `unreadable-fit-width` → switch to `--direction down` or merge redundant serial stages.
- `label-edge-overlaps` / `drifted-decision-labels` / `duplicate-node-labels` → refine IR labels or layout direction.

When delivering an interactive HTML page or embedding into a report, run `node scripts/check-report.mjs <report.html> --out <qa-dir>` and **visually inspect** desktop, mobile, and any `desktop-svg-mid/end.png` scroll slices:
1. Verify every headline/KPI count matches the compiled `ProcessIR` exactly.
2. Verify every legend swatch matches a real node/edge rendered in the SVG (and no duplicate legend exists).
3. Verify mid/end routing corridors have no ambiguous or overlapping labels.
4. Verify mobile (`390px`) shows readable, actionable flow steps on first view (no `mobile-unreadable-wide-svg` warning).
