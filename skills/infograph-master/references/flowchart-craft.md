# Flowchart & System Diagram Craft Playbook (Anti-Mediocrity Route)

Use this playbook whenever creating **flowcharts, swimlane governance processes, service journeys, decision trees, or technical architecture diagrams**. Read `repo:docs/foundations/flowchart-aesthetic-grammar.md` for the full lineage research.

## 1. Never Hand-Code Fragile Coordinates First — Model ProcessIR First

Separate **topology semantics** from **visual rendering**:
1. Define clean `ProcessIR` JSON: `lanes` (only when role/department ownership matters), `zones` (for logical/system boundaries), `nodes` (`start` / `end` / `step` / `decision` / `gateway` / `milestone` / `metric`), and `edges` (`primary` / `handoff` / `branch` / `return` / `async`). Differentiate repeated node titles (avoid identical labels across lanes) and keep optional domain callouts in `meta.kpis` / `meta.rules`.
   - **Modeling Discipline (Concise Graph)**: Target **14–28 nodes** for typical business SOPs. Merge an action and its immediate binary outcome into one crisp `decision` node (e.g. `校验预算是否充足` instead of two serial boxes `校验预算` → `预算是否充足`), omit hollow pass-through relay nodes (`移交 XX 受理`), assign every gate to the role that actually executes it, mark rejection/timeout end pills with `type: "end", status: "alert"`, and reserve `gateway` strictly for true branching gates (not pass-through actions).
2. Explicitly mark every rejection, retry, or escalation loop with `"role": "return"` so the router elevates it onto a **perimeter highway** instead of piercing the core flow.
3. Choose the right **layout direction** (`meta.direction` or `--direction <right|down|auto>`):
   - Use **`RIGHT`** for compact flows (`<= 8` serial stages, `width <= 2200px`, `aspectRatio <= 3.0`).
   - Use **`DOWN`** (vertical swimlanes, top-to-bottom stages) or **`AUTO`** whenever a cross-functional flow has **`>= 9` stages** (or `>= 7` stages with `>= 4` lanes). Never ship a 3500–4500px ultra-wide horizontal ribbon that shrinks labels below 9px at desktop fit-width!
4. Compile via the deterministic engine (`visual-intelligence/flowchart-compiler.mjs` or `node scripts/check-flowchart.mjs`):
   - Standalone interactive HTML page (recommended — authentic per-world materiality, 4 distinct layout spines via `--layout`, single-source-of-truth KPIs & legend, role filtering, path inspector, and native mobile Step-Flow view):
     `node scripts/check-flowchart.mjs <ir.json> --theme <id> --direction auto --layout auto --html <out.html>`
   - Embedding inside a larger multi-section report (prevents duplicate header/legend):
     `node scripts/check-flowchart.mjs <ir.json> --theme <id> --direction auto --embed --svg <out.svg>`

## 2. Select One Intentional Visual Lineage + Distinct Layout Spine (Avoid Cookie-Cutter Blue-Gray & Rigid Locks)

Do **not** default every flowchart to light gray + corporate blue — and do **not** treat the table below as a rigid 1-to-1 domain lock! Treat these pairings as **starting options**; cross-pair freely across the **10 unified Iconic Visual Worlds** (`report-themes.json`), override `--layout` (`editorial-scroll` | `dossier-grid` | `cockpit-stage` | `sidebar-inspector`), or inherit a host report's subject-native CSS tokens via `--embed`:

| Domain Temperament (Examples) | Candidate Visual Worlds (Not Fixed Locks) | Suggested Layout (`--layout`) | Native SVG Diagram Grammar (Nodes · Connectors · Lanes) |
| --- | --- | --- | --- |
| Executive / Finance / Strategy | **`tufte-unigrid`** / **`imhof-atlas`** / **`ft-editorial`** | **`editorial-scroll`** | Frameless editorial plates or rule headers + diamond crest gates · **Curved S-Beziers** · Open hairline columns + halo labels |
| Compliance / Procurement / Governance SOP | **`swiss-blueprint`** / **`tufte-unigrid`** / **`pandemic-ledger`** | **`dossier-grid`** | CAD crop-tick modules + **45° hexagonal logic gates** · Precision orthogonal lines + hollow drafting arrows · Stage-ruled blueprint grid |
| AI Agent / Event Pipeline / Platform Arch | **`braun-instrument`** / **`beck-transit`** / **`feltron-nocturne`** | **`cockpit-stage`** | Instrument modules, transit hubs, or dark silicon chips · **45° chamfered or orthogonal routing** · Clean channel racks |
| Service Journey / SLA Operations | **`beck-transit`** / **`vignelli-transit`** / **`imhof-atlas`** | **`sidebar-inspector`** | Rounded stations + double-ring interchange hubs · **45° double-sheen metro rails** · Open track guides + pill line badges |
| Industrial / Energy / Supply Chain / Hardware | **`braun-instrument`** / **`scmp-cutaway`** / **`tufte-unigrid`** | **`sidebar-inspector`** | Machined recessed faceplates + **physical toggle-switch gates** + LED dots · Precision orthogonal lines · Instrument channel rack |
| Human-Centered / Research / Workshop | **`data-humanism`** / **`nature-plate`** | **`sidebar-inspector`** | Offset risograph cards + highlighter title bars + stitched lozenge gates · **Curved S-Beziers** · Stitched pastel washes |

Override connector geometry explicitly with `--connector <auto|orthogonal|chamfer|curved|rail>`, and group macro stages with optional `ir.phases` (`[{ label, fromStage, toStage }]`). Legacy standalone IDs remain supported (`editorial-print`, `linear-obsidian`, `vercel-alabaster`, `swiss-blueprint`, `vignelli-transit`).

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
