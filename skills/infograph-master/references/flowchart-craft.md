# Flowchart & System Diagram Craft Playbook (Anti-Mediocrity Route)

Use this playbook whenever creating **flowcharts, swimlane governance processes, service journeys, decision trees, or technical architecture diagrams**. Read `repo:docs/foundations/flowchart-aesthetic-grammar.md` for the full lineage research.

## 1. Never Hand-Code Fragile Coordinates First — Model ProcessIR First

Separate **topology semantics** from **visual rendering**:
1. Define clean `ProcessIR` JSON: `lanes` (only when role/department ownership matters), `zones` (for logical/system boundaries), `nodes` (`start` / `end` / `step` / `decision` / `gateway` / `milestone` / `metric`), and `edges` (`primary` / `handoff` / `branch` / `return` / `async`).
2. Explicitly mark every rejection, retry, or escalation loop with `"role": "return"` so the router elevates it onto a **perimeter highway** instead of piercing the core flow.
3. Compile via the repository's deterministic engine (`visual-intelligence/flowchart-compiler.mjs` or `node scripts/check-flowchart.mjs <ir.json> --theme <id> --svg <out.svg>`) before embedding into HTML or reports.

## 2. Select One Intentional Visual Lineage (Unified with 10 Iconic Visual Worlds)

`check-flowchart.mjs` and `buildFlowchartThemesFromWorlds()` natively accept **any of the 10 unified Iconic Visual Worlds** from `visual-intelligence/report-themes.json` (`nature-plate`, `ft-editorial`, `tufte-unigrid`, `feltron-nocturne`, `imhof-atlas`, `pandemic-ledger`, `scmp-cutaway`, `data-humanism`, `beck-transit`, `braun-instrument`) so flowcharts share the exact canvas, typography, surface pattern, and semantic palette of the surrounding report and charts — as well as the 5 standalone legacy flowchart themes in `visual-intelligence/flowchart-themes.json`:
- **`editorial-print`** — Warm archival paper (`#F6F2EA`), serif headlines, top ink rules, single vermilion focal accent. Best for executive briefings and strategic/narrative stages.
- **`linear-obsidian`** — Quiet obsidian dark (`#0B0E14`), 1px hairline surfaces, subtle dot matrix, luminous focal path. Best for AI agent pipelines, event-driven & platform architectures.
- **`vercel-alabaster`** — Pure crisp light (`#FAFAFB`), monochrome precision, inverted ink milestones. Best for product mechanics and modern technical docs.
- **`swiss-blueprint`** — Cold drafting sheet, sharp 2px corners, 3.5px structural left bars, engineering grid. Best for compliance SOPs, cross-functional governance, compiler pipelines.
- **`vignelli-transit`** — Bold continuous trunk rail (`3.8px`), station rings & transfer pills. Best for time-critical operations, service journeys, and bottleneck tracking.

## 3. Anti-Flowchart-Slop Hard Rules

1. **Break Uniform-Box Syndrome**: Never render `start`, `end`, `step`, `decision`, and `milestone` as identical rounded boxes. Differentiate silhouettes and weights by semantic role.
2. **No Rainbow Swimlanes**: Keep swimlane bands quiet monochrome/neutral alternation (`ΔL <= 4%`); reserve accent color strictly for the primary spine or 1–2 genuine bottlenecks/alerts (90-8-2 rule).
3. **Weighted Edge Hierarchy**: Primary flow must visibly dominate secondary branches, async edges, and dashed return loops.
4. **Connector Micro-Craft**: Rounded orthogonal corners (`r = 4–16px`), port spreading for multi-edge nodes, semicircular line-jump bridges at crossings, and canvas-matched halo pills behind every edge label.
5. **Breathing Room**: Maintain `>= 38%` negative space inside the diagram frame and clean inter-stage corridors so lines never graze text.

## 4. Mandatory Verification Gate

Run the automated geometry & taste audit before handoff:
```sh
node scripts/check-flowchart.mjs <process-ir.json> --theme <theme-id> --svg <out.svg>
```
Hard-blocking failures (must be `0` before handoff):
- `nodeOverlaps === 0`
- `edgeNodePiercings === 0`
- `labelNodeOverlaps === 0` and `labelLabelOverlaps === 0`
- `viewBoxOverflow === false`
- `undeclaredCycles === 0`

When embedding the generated SVG into an interactive HTML report or studio, also run `node scripts/check-report.mjs <report.html> --out <qa-dir>` and inspect the rendered desktop/mobile screenshots visually.
