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

## 2. Composition, Theme, and Chart Encoding

1. **Page composition.** Identify the evidence that changes the reader's decision and what they must see together to understand it. If averages hide a difference between groups, place the aggregate and the group comparisons next to one another with aligned scales. If the reader is tracing a bottleneck, connect the stages in the order they occur and annotate the delay where it starts. A KPI strip fits a recurring status scan. Follow the exploration step in §3 before choosing styles. `--layout custom` loads theme tokens and base styles for any shell. Three optional CSS layouts cover common reading tasks.

   | Layout | Reading task | Direct children of the layout root |
   |---|---|---|
   | `comparison` | Compare evidence on aligned, equal-width panels. | `panel` for each comparison panel, `wide` for a shared heading or note. |
   | `visual-first` | See a map, diagram, or other spatial context before reading the details. | `stage` for the full-width visual, `detail` for narrower supporting text and evidence. |
   | `monitor` | Read a primary view alongside recurring status or controls. | `primary`, `rail`, and optional `wide` rows. |

   Set `data-ig-layout="<id>"` on the shell's layout root and `data-ig-region="<region>"` on its direct children. Put regions in reading order in the HTML so they make sense when stacked on mobile. Use `--list-layouts` to see the supported IDs. Existing `.ig-*` shells can use `--layout legacy`, the compatibility default when the flag is omitted.
2. **Visual Language (Subject-Native or Iconic Visual World).** Choose palette, typography, and data styling independently of page composition. When the subject carries clear domain or brand identity (e.g., EV supercharging, aviation, medical, hardware), derive a **subject-native custom world** (WCAG AA audited) or pick a domain-aligned preset from the **10 visual worlds** (`visual-intelligence/report-themes.json`); reserve `ft-editorial` for financial/macro commentary rather than defaulting every executive brief to salmon paper.

   ```sh
   node scripts/theme-pack.mjs --list
   node scripts/theme-pack.mjs --list-layouts
   node scripts/theme-pack.mjs --theme <world-id> --style-tag --layout custom
   ```

   The theme exposes `--ig-*` tokens. Selecting a named layout emits its own `<style data-ig-layout-css="…">` block. Change the theme without editing the layout CSS or rearranging the shell.
3. **Interactive Chart Craft V6 (82 Publication Charts, 24/24 Families + 3D Exploded Assembly) & Interaction Primitives (`references/interaction-craft.md`)**:
   - When it fits the composition, use the repository's zero-dependency browser+Node renderer `visual-intelligence/chart-craft.mjs` (**82 publication chart types** covering **all 24/24 catalog families F01–F24**, including `exploded-layers` & `cutaway-layers`, plus `render-chart.mjs --exploded-3d` for offline 3D exploded assemblies; run `node scripts/render-chart.mjs --help` for the live list) paired with `visual-intelligence/interaction-craft.mjs` (world-styled sliders/segmented switches, synced crosshairs, linked brushing spotlight, scenario preset pills + live Delta badges, and inline entity inspector) so reports escape plain static bars and ugly native blue browser form inputs:
   - **Honest Scales & Clean Multi-Metric Layout** (`synced-trend`): Avoid dual-axis overlays with hyper-zoomed secondary ranges (e.g., stretching a `1–2pp` margin band across the full height of a revenue chart). Prefer synchronized stacked sub-panels (`small multiples`) or clearly annotate the truncated scale band.
   - **Extreme-Ratio Variance Split** (`variance-split`): When positive and negative bars differ by `> 6×–15×` (turning the negative tail into 1-pixel slivers), split into paired **Top Gainers / Top Decliners** panels with independent scales instead of crushing one side onto a shared scale.
   - **Attached Direct Labels** (`direct-bar`, `waterfall`): Place bar value labels directly next to the bar endpoint (`barEnd + 8px`) — never stranded hundreds of pixels away across empty space (unless inside an explicit aligned data table). Use direct end-of-line series labels on multi-line charts when `<= 4` series.
   - **Semantic Color Discipline (Zero Collision)** (`heat-matrix`, stacked bars): Choose **ONE** polarity convention per report and never collide it with risk badges (e.g., if risk/loss badges are red, never paint negative decline bars green right underneath them). Keep stacked charts to `<= 4` harmonious tonal steps plus muted grey "Other" — no saturated rainbow stacks inside a calm editorial palette.
   - **Scannable takeaways.** Place the relevant number and its interpretation together where readers encounter the evidence.
   - **Optional Visual Metaphor**: Only introduce a Visual Metaphor (`references/metaphor-craft.md`, Route A3) when explaining a non-obvious system mechanism adds genuine comprehension — and keep qualitative vs. formula-calibrated labels strictly accurate. Consult `repo:catalog/index.html` for domain-specific representations.
4. **Shared-State Portfolio Cockpits (`Mode P` / Annual BP / Multi-View Dashboards)**:
   - When a portfolio matrix, side inspector, and synchronized monthly trend share one live JS state, either wire `data-ig-entity` / `.ig-hit` / `.ig-seg` to `IgInteract` or pass `--no-interact` to `assemble-report.mjs`.
   - When using the theme injector, place `<!-- @theme -->` at the top of `<head>` (before author `<style>`) and consume `--ig-*` tokens (`var(--ig-canvas)`, `var(--ig-accent)`, `var(--ig-font-sans)`) instead of redefining colliding fonts or radii.
   - Render quantitative monthly/resource bar or line trends as **true scaled SVGs with axis ticks and budget/cap threshold lines** — never bare `<div>` bars lacking a scale.
   - Tuck lengthy row-by-row governance or due-diligence audit tables inside `<details>` accordions so mobile scroll length stays disciplined.

## 3. Four-Step Standard Reporting Loop

1. **Brief &口径 Lock**: Confirm audience, core decision/question, metric definitions, units, and period. Ask only for blocking missing inputs.
2. **Choose the composition once**. Follow the A1 entry in SKILL.md and `references/creative-exploration.md` when applicable. Reuse the chosen direction in the existing blueprint. Name the opening evidence, its spatial relationship and the mobile adaptation. Keep repeated charts when a common scale helps comparison. Remove duplicate views that add no insight.
3. **Implement standalone HTML**. Any chart count can use a custom composition with semantic HTML, SVG or accessible canvas. Supply equivalent text and keyboard access, and preserve requested editable exports. For custom process drawings, compare rendered node ownership, branches and return paths with the verified process model at both widths.
   - If independently replaceable visuals help, use modular assembly:
     1. Optionally query `recommend-charts --brief "<outline>" --with-schema` for encodings that fit the chosen composition.
     2. Author `shell.html` using CSS that reflects the relationships in the report. Use `<!-- @slot id="<id>" width="<px>" -->` where each visual belongs. Check that the most important evidence has enough space and that adjacent visuals invite the intended comparison.
     3. Author each slot independently as `slots/<id>.json` (auto-rendered at exact slot width via `chart-craft.mjs`), `slots/<id>.svg`, or `slots/<id>.html` (for A2/A3/A4 modules).
     4. Assemble the shell with the selected theme, layout, optional `--mode deck` (16:9 keyboard-navigable presentation slides), single-source `--data` (for `{{metric}}` interpolation, build-time conservation assertions, and `--data-drawer` offline CSV export), and `--responsive-slots` (auto-renders both desktop and `360px` mobile SVGs for `.json` chart slots):
        ```sh
        node scripts/assemble-report.mjs --shell shell.html --slots slots/ --theme <world-id> --layout <id> [--mode scroll|deck] [--data data.json --data-drawer] [--responsive-slots] --out report.html
        ```
        For print/paper or presentation handoff, export high-DPI PNGs, landscape PDF, standalone theme-embedded SVGs, or M4 beat keyframes via `node scripts/export-artifact.mjs <report.html> --out <export-dir> --png --pdf --svg-dir`.
4. **Automated Browser Check & Visual Self-Repair**:
   Run the standalone Playwright QA script from the repository root:
   ```sh
   node scripts/check-report.mjs <report.html> --out <tmp-qa-dir>
   ```
   (Add `--strict-contrast` for high-stakes executive presentations.)
   - Fix **every blocking defect** (`document-overflow-x`, `svg-viewbox-overflow`, `svg-text-overlap`, `scroll-hidden-sections`, `countup-unfinished-kpi`, `page-errors`, `console-errors`, `blocked-external-resources`).
   - Review warnings (`low-contrast`, `chart-monotony`, `tiny-text`, `svg-tiny-text`, `non-tabular-numerals`, `heading-below-fold`) — if `chart-monotony` fires, check whether repetition supports comparison or wastes space — and **open the saved `desktop-fold.png`, `desktop-full.png`, `mobile-fold.png` screenshots** to inspect hierarchy, spacing, and visual coherence. Apply the composition review in `references/visual-design.md` to new designs. Repair and re-run before handoff.
   - If Playwright/Chromium is unavailable in the host, explicitly report browser QA as untested rather than claiming visual pass.

## 4. When to Escalate to Full P1–P4 Enterprise Workflow

Stay on this 4-step route for everyday reports and standalone dashboards. Escalate to `node scripts/infograph.mjs start-workflow ...` (`repo:docs/EXECUTION-ARCHITECTURE.md`) only when:
- Redesigning an existing complex multi-page / multi-tab dashboard where regression protection across slices is critical;
- Coordinating full `QD01–QD05` specialist compilers (narrative director + choreography + concept art + motion + spatial tiers);
- Formal SHA-256 replayable receipts and `verify-handoff` delivery gating are required.
