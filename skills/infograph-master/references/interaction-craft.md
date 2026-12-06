# Chart Selection & Interaction Craft Playbook (Route A1 — Operationalized from Repo Ontology & Paradigms)

Use this playbook to turn static reports into **The Pudding / Financial Times / Stripe-caliber interactive analytical artifacts**. It operationalizes the repository's representation ontology (`catalog/types.csv`, 630 types / 24 families), business paradigms (`repo:docs/research/business-channel-process-visual-paradigms.md`), interaction grammar (`visual-intelligence/interaction-grammar.json`), disclosure patterns (`visual-intelligence/disclosure-patterns.json`), and `references/contextual-focus.md`.

## 1. Break Bar-Chart Gravity & Choose the Right Chart (20 Publication Types Across F01–F08)

Models default to plain bar charts because bars rarely fail mechanically — even when they hide narrow rate swings, 2D efficiency quadrants, flows, or outliers. **Before writing HTML**, run the deterministic data-shape recommender:

```sh
node scripts/recommend-charts.mjs --csv <data.csv>
node scripts/recommend-charts.mjs --shape <data-shape-key>   # --shapes lists all 19 geometric shapes
```

Enforce the **Bar-Chart Quota**: in any `>= 3`-chart dashboard, use plain `direct-bar` / column charts in at most **1–2 slots** (strictly for single-scalar ranking), never place two plain bar sections back-to-back, and treat `WARN: chart-monotony` from `check-report.mjs` as a signal to upgrade redundant bars.

All **20 chart types** below dispatch through `renderChart(type, spec)` in `visual-intelligence/chart-craft.mjs` (backed by `chart-craft-extended.mjs`, zero-dependency, Node + Browser universal, inheriting all 10 Visual World CSS tokens):

| Reader Question | Anti-Pattern to Ban | Use This `chart-craft.mjs` Renderer |
|---|---|---|
| Volume + narrow rate over time (`36%–38%`) | Stretched dual-axis overlay | **`synced-trend`** (synchronized 2-panel + inflection pins + crosshair) |
| Narrow rate fluctuation vs mean (`44%–46%`) | 0%–65% flat-fence column chart | **`deviation-bar`** (baseline-centered `+/-pp` diverging bars) |
| Compare trajectories across 4–8 regions/channels | Spaghetti 8-line overlay | **`small-multiples`** (uniform-scale micro-trend grid) |
| Rank or metric shift across two periods/scenarios | Grouped double bar clutter | **`slopegraph`** (Tufte range-frame + automatic label spreading) |
| Diagnose efficiency vs return across entities | Unlabeled scatter / colliding labels | **`quadrant-bubble`** (4-quadrant zones + median rules + collision-free labels) |
| Actual vs target across KPIs/regions | Plain bar ignoring target zone | **`bullet-range`** (Stephen Few bands + actual bar + bold target tick) |
| Top gainers vs decliners with `>= 6×` ratio | 1px crushed negative slivers | **`variance-split`** (auto independent-scale split) |
| Ranked comparison with benchmark | Distant floating values | **`direct-bar`** (attached direct labels + benchmark line) |
| Additive bridge from base to target | Stacked bar hiding negative drag | **`waterfall`** (stepped connectors + halo-safe target rule) |
| 2D scenario sensitivity grid | Raw uncolored table | **`heat-matrix`** (automatic WCAG ink switching) |
| Multi-stage resource/revenue conservation flow (F06) | Unweighted arrow diagram | **`sankey-flow`** (curved cubic Bezier proportional ribbons) |
| Two compositional dimensions at once (F05) | Multiple disconnected pies | **`marimekko`** (McKinsey/FT variable-width mosaic) |
| Hierarchical part-to-whole shares (F05) | >6-slice pie chart | **`treemap`** (proportional rectangles + auto WCAG ink) |
| Individual sample distribution & outliers (F03) | Hiding spread behind one average | **`beeswarm-strip`** (non-overlapping dot swarm + IQR + median) |
| Compare distribution shapes across groups (F03) | Overlapping opaque histograms | **`ridgeline-dist`** (stacked smooth KDE density profiles) |
| Before/after or actual-vs-benchmark gap (F01) | Clustered paired bar noise | **`dumbbell-gap`** (auto-zoomed gap bridge + direct delta) |
| Multi-period rank overtaking (F02/F01) | Tangled rank line plot | **`bump-rank`** (smooth S-curve rank trajectories) |
| Intuitive part-to-whole unit storytelling (F05/F23) | Decorative 3D donut | **`waffle-unit`** (10×10 Isotype/Reuters unit square matrix) |
| Stage-by-stage conversion drop-off (F06/F12) | Unconnected stage bars | **`funnel-stage`** (trapezoid funnel + step conversion rates) |
| Multi-condition set overlaps (`>= 3` sets, F08) | Unreadable 4-circle Venn diagram | **`upset-sets`** (Nature Methods UpSet dot matrix + cardinality bars) |

## 2. Six High-Craft Interaction Primitives (`visual-intelligence/interaction-craft.mjs`)

Never stop at ugly native `<select>` boxes + browser-default blue `<input type="range">` sliders + dead charts. Embed `renderInteractionCSS()` and `renderInteractionRuntimeScript()` from `visual-intelligence/interaction-craft.mjs` to unlock:

1. **Synced Crosshair & Rich Tooltip (`link`)**: Add `syncGroup: 'monthly'` on sibling time charts (`synced-trend` + `deviation-bar`) so hovering any month aligns a vertical hairline across both charts with a high-contrast floating readout.
2. **Linked Brushing & Contextual Spotlight (`focus`)**: Tag matching marks across charts and table rows with `data-ig-entity="<id>"`. Hovering/clicking smoothly dims non-focal peers (`opacity: 0.22`) while preserving factual scope (`references/contextual-focus.md`).
3. **Inline / Drawer Entity Inspector (`drill-down` + `contextual-reveal`)**: Clicking any entity opens a reversible diagnostic panel (micro-trend, benchmark comparison, recommended action); pressing `Esc` or clicking Clear restores the full view.
4. **Scenario Preset Pills + Live Delta Badge (`compare` + `simulate`)**: Pair parameter sliders with 3 one-click preset buttons (e.g. 保守防守 / 稳健达成 / 激进扩张) and show live `+Δ vs 基线` pills right next to KPI totals.
5. **In-Place Segmented View Toggles (`manipulate`)**: Let readers toggle `绝对值 / 占比 / 偏离均值` or `按规模 / 按增速` inside one chart slot using `.ig-seg` buttons (`aria-pressed`).
6. **Visual-World-Styled Controls**: Use `.ig-range`, `.ig-seg`, and `.ig-preset` instead of unstyled browser controls so every interactive knob matches `ft-editorial`, `braun-instrument`, `feltron-nocturne`, `nature-plate`, etc.

## 3. Executive Brief vs. Analytical Workbench Discipline

- **Executive Brief**: Verdict first (`verdict-first`); every essential conclusion and number must be readable **before clicking anything**. Interactions enhance verification (`link` / `focus`), never hide the answer.
- **Analytical Workbench**: Share one authoritative state & metric model across filters, scenario presets, linked charts, and table drill-down; always provide a one-click `Reset / Restore` control and keyboard accessibility (`Escape` to clear focus, `prefers-reduced-motion` respected).
