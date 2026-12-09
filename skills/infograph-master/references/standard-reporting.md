# Standard Dashboard & Report Playbook (Standardized Floor, Varied Style)

Use this route for everyday business dashboards, executive reports, analytical briefs, and standalone HTML visualizations. **Standardize the quality floor, data discipline, and verification loop — never lock every report into the same visual template.**

## 1. Invariant Floor (Always Enforce)

- **Data & Metric Hygiene**: State time period, units, grain, comparison baseline (Actual vs. Target / YoY / MoM), and missingness. Explicitly separate **Observed Facts (R0)**, **Derived Metrics (R1)**, and **Scenario Assumptions (R2)** (use plain reader-facing tags such as `原始观测 / 算术推导 / 敏感性假设` when writing for business executives). Never invent numbers, assert unproven causality, or launder a flawed headline with a footer disclaimer: if stratified data reverses the aggregate (e.g., Simpson's Paradox), **flip the primary headline and recommendation** instead of affirming the user's flawed conclusion up top.
- **Build-Time Data Assertions & Missing-Parameter Sensitivity**: When generating a report via script, assert core arithmetic invariants (`assert(...)` for sums, rates, and decompositions) so no chart/card/table can drift from source data. When key decision parameters (e.g., incident frequency or unit margin) are absent from source data, prefer a clearly labeled **R2 Break-Even Sensitivity Calculator** over either fabricating a verdict or leaving the decision-maker with a passive dead end.
- **Task-to-Encoding Fit**: Match visual encoding to the reader's question (aligned position/length for precise ranking, diverging/bullet for variance vs. target, continuous axis for time trends, verified conservation for flows). Avoid decorative 3D, un-sorted pies (>5 slices), and truncated/misleading scales. For `quadrant-bubble`, always set explicit `quadrantPolarity` (`top-left-good` | `top-right-good` | `bottom-left-good` | `bottom-right-good` | `neutral`) and object-keyed `quadrants: { topLeft, topRight, bottomLeft, bottomRight }` so high-Y/low-Y labels never invert.
- **Static-First Essential Evidence**: Primary conclusion, key numbers, and caveats must be readable **without hovering, clicking, or scrolling** (never hide chapters behind initial `opacity: 0` `.reveal` animations or initialize KPIs to `0` for `count-up` animations that corrupt initial/reduced-motion snapshots). Default long timeline reports to a **climactic/outcome frame** rather than an empty `t = 0` baseline. Keep exact lookup values accessible alongside visual summaries.
- **Engineering & Legibility Baseline**:
  - Offline-first standalone HTML (zero unauthorized external CDN requests; inline SVG or `data:image/svg+xml` allowed).
  - `font-variant-numeric: tabular-nums` on KPI callouts and numeric tables.
  - Readable foreground/background contrast (`>= 4.5:1` body, `>= 3:1` large display), keyboard focus visibility, `prefers-reduced-motion` support, and clean desktop (`1440px`) + mobile (`390px`) reflow with zero horizontal overflow.

## 2. Controlled Creative Variance (Never Cookie-Cutter / Anti-AI-Slop)

Do **not** default to generic `Inter` + purple-blue gradients + uniform equal-sized rounded cards. Before writing HTML, consciously select and briefly state this report's combination along three axes (see `repo:docs/foundations/five-dimension-design-grammar.md`):

1. **Layout Spine** (choose by primary information relationship):
   - **Editorial** — conclusion headline → primary evidence → side commentary → decision/actions (executive reports).
   - **Matrix** — uniform-scale grid for rapid cross-entity scanning (regional/channel monitoring).
   - **Hierarchical** — summary → category breakdown → drilldown table (portfolio/org reviews).
   - **Flow / Mechanism** — sequential pipeline, bridge, waterfall, or conditional scenario (diagnosis & ops reviews).
   - **Spatial** — geographic/topological focal map paired with exact comparison bars.
2. **Iconic Visual World Base Layer (10 Structural Worlds across Report, Chart, Flowchart & Metaphor)**:
   - Break out of generic SaaS rounded card boxes by selecting one of **10 research-grounded visual worlds** in `visual-intelligence/report-themes.json`:
     - **Core Publication & Cartography (01–05)**: `nature-plate` (Nature/Science open L-axis multi-panel), `ft-editorial` (FT/NYT borderless salmon newsprint), `tufte-unigrid` (Tufte/Vignelli black-band & sidenote), `feltron-nocturne` (Feltron/Bloomberg calibrated noir), `imhof-atlas` (Imhof/USGS double-neatline atmospheric atlas).
     - **Award-Winning Journalism, Humanism, Topology & Instrument (06–10)**: `pandemic-ledger` (NYT/WaPo/Reuters crisis threshold & unit matrix), `scmp-cutaway` (SCMP/NatGeo isometric cutaway & radial callouts), `data-humanism` (Giorgia Lupi/Fragapane/Nadieh Bremer organic glyphs & How-to-Read legend), `beck-transit` (Henry Beck/Vignelli 45°/90° topological trunk lines), `braun-instrument` (Dieter Rams/Braun matte anodized cleanroom dial).
     ```sh
     node scripts/theme-pack.mjs --list
     node scripts/theme-pack.mjs --theme <world-id> --style-tag [--polarity international|cn-market]
     ```
   - Strong models may customize or extend the emitted structural CSS freely while preserving contrast; weaker models should embed the emitted `<style data-ig-theme="...">` directly so they escape generic boxed cards automatically.
3. **Interactive Chart Craft V6 (82 Publication Charts, 24/24 Families + 3D Exploded Assembly) & Interaction Primitives (`references/interaction-craft.md`)**:
   - Prefer the repository's zero-dependency browser+Node renderer `visual-intelligence/chart-craft.mjs` (**82 publication chart types** covering **all 24/24 catalog families F01–F24**, including `exploded-layers` & `cutaway-layers`, plus `render-chart.mjs --exploded-3d` for offline 3D exploded assemblies; run `node scripts/render-chart.mjs --help` for the live list) paired with `visual-intelligence/interaction-craft.mjs` (world-styled sliders/segmented switches, synced crosshairs, linked brushing spotlight, scenario preset pills + live Delta badges, and inline entity inspector) so reports escape plain static bars and ugly native blue browser form inputs:
   - **Honest Scales & Clean Multi-Metric Layout** (`synced-trend`): Avoid dual-axis overlays with hyper-zoomed secondary ranges (e.g., stretching a `1–2pp` margin band across the full height of a revenue chart). Prefer synchronized stacked sub-panels (`small multiples`) or clearly annotate the truncated scale band.
   - **Extreme-Ratio Variance Split** (`variance-split`): When positive and negative bars differ by `> 6×–15×` (turning the negative tail into 1-pixel slivers), split into paired **Top Gainers / Top Decliners** panels with independent scales instead of crushing one side onto a shared scale.
   - **Attached Direct Labels** (`direct-bar`, `waterfall`): Place bar value labels directly next to the bar endpoint (`barEnd + 8px`) — never stranded hundreds of pixels away across empty space (unless inside an explicit aligned data table). Use direct end-of-line series labels on multi-line charts when `<= 4` series.
   - **Semantic Color Discipline (Zero Collision)** (`heat-matrix`, stacked bars): Choose **ONE** polarity convention per report and never collide it with risk badges (e.g., if risk/loss badges are red, never paint negative decline bars green right underneath them). Keep stacked charts to `<= 4` harmonious tonal steps plus muted grey "Other" — no saturated rainbow stacks inside a calm editorial palette.
   - **Scannable Insight Cards**: Lead each takeaway card with a bold headline conclusion + crisp scannable metric callout rather than dense 5-line paragraphs.
   - **Optional Visual Metaphor**: Only introduce a Visual Metaphor (`references/metaphor-craft.md`, Route A3) when explaining a non-obvious system mechanism adds genuine comprehension — and keep qualitative vs. formula-calibrated labels strictly accurate. Consult `repo:catalog/index.html` for domain-specific representations.

## 3. Four-Step Standard Reporting Loop

1. **Brief &口径 Lock**: Confirm audience, core decision/question, metric definitions, units, and period. Ask only for blocking missing inputs.
2. **Direction, Chart Plan & Anti-Bar-Chart-Gravity (Pre-Code Step)**:
   - Run `node scripts/recommend-charts.mjs --csv <data.csv>` (or `--shape <key>`) before writing HTML so data geometry — not default habit — picks the chart family.
   - Declare a concise 5–10 line plan stating: Layout Spine, Visual World (`<world-id>`), and each section's **Data Shape → Chart Type → Why Not Plain Bar → Interaction Primitive**.
   - **Plain-Bar Quota**: In any multi-chart report (`>= 3` charts), reserve plain `direct-bar` / vertical column charts for at most **1–2 slots** (and only for genuine single-scalar category ranking); never place two plain bar sections back-to-back.
3. **Implement Standalone HTML (Monolithic or Layout-Agnostic Modular Assembly)**:
   - For simple 1–2 chart briefs, you may write one self-contained HTML file directly.
   - For multi-chart (`>= 3`) reports, prefer the **Spirit-vs-Form Modular Slot Pipeline** so attention is never diluted and individual charts or themes can be swapped with zero rework:
     1. Run `recommend-charts --brief "<outline>" --with-schema` (note each chart's `naturalRole` & `suggestedWidth`).
     2. Craft a **subject-native, non-template `shell.html`** tailored to those chart proportions, placing `<!-- @slot id="<id>" width="<px>" -->` where each visual belongs (never force a fixed card wall, and **never repeat the same single-chart horizontal band >3 times in a row** — vary visual rhythm by pairing `companion-square` charts into 2–3 column plates, elevating one high-craft Hero Visual Anchor such as a Route A3 Track B real-object plate, and introducing one subtle/inverted tonal contrast band).
     3. Author each slot independently as `slots/<id>.json` (auto-rendered at exact slot width via `chart-craft.mjs`), `slots/<id>.svg`, or `slots/<id>.html` (for A2/A3/A4 modules).
     4. Assemble & inject the Visual World + polarity + `IgInteract` runtime last:
        ```sh
        node scripts/assemble-report.mjs --shell shell.html --slots slots/ --theme <world-id> [--polarity international|cn-market] --out report.html
        ```
4. **Automated Browser Check & Visual Self-Repair**:
   Run the standalone Playwright QA script from the repository root:
   ```sh
   node scripts/check-report.mjs <report.html> --out <tmp-qa-dir>
   ```
   (Add `--strict-contrast` for high-stakes executive presentations.)
   - Fix **every blocking defect** (`document-overflow-x`, `svg-viewbox-overflow`, `svg-text-overlap`, `scroll-hidden-sections`, `countup-unfinished-kpi`, `page-errors`, `console-errors`, `blocked-external-resources`).
   - Review warnings (`low-contrast`, `chart-monotony`, `tiny-text`, `svg-tiny-text`, `non-tabular-numerals`, `heading-below-fold`) — if `chart-monotony` fires on a multi-chart report, swap redundant plain bars to the shape-matched higher-order charts recommended by `recommend-charts.mjs` — and **open the saved `desktop-fold.png`, `desktop-full.png`, `mobile-fold.png` screenshots** to inspect hierarchy, spacing, and visual coherence. Repair and re-run before handoff.
   - If Playwright/Chromium is unavailable in the host, explicitly report browser QA as untested rather than claiming visual pass.

## 4. When to Escalate to Full P1–P4 Enterprise Workflow

Stay on this 4-step route for everyday reports and standalone dashboards. Escalate to `node scripts/infograph.mjs start-workflow ...` (`repo:docs/EXECUTION-ARCHITECTURE.md`) only when:
- Redesigning an existing complex multi-page / multi-tab dashboard where regression protection across slices is critical;
- Coordinating full `QD01–QD05` specialist compilers (narrative director + choreography + concept art + motion + spatial tiers);
- Formal SHA-256 replayable receipts and `verify-handoff` delivery gating are required.
