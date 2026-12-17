# Chart Selection & Interaction Craft Playbook (Route A1 — Operationalized from Repo Ontology & Paradigms)

Use this playbook to turn static reports into **The Pudding / Financial Times / Stripe-caliber interactive analytical artifacts**. It operationalizes the repository's representation ontology (`catalog/types.csv`, 630 types / 24 families), business paradigms (`repo:docs/research/business-channel-process-visual-paradigms.md`), interaction grammar (`visual-intelligence/interaction-grammar.json`), disclosure patterns (`visual-intelligence/disclosure-patterns.json`), and `references/contextual-focus.md`.

## 1. Break Bar-Chart Gravity & Choose the Right Chart (82 Publication Types Across All 24/24 Catalog Families)

Models default to plain bar charts because bars rarely fail mechanically — even when they hide narrow rate swings, 2D efficiency quadrants, flows, or outliers. **Before writing HTML**, run the deterministic data-shape / intent / family recommender (which also auto-escalates complex physical cutaways → Route A3, interactive 3D assemblies → Route A4, and swimlane flowcharts → Route A2):

```sh
node scripts/recommend-charts.mjs --brief "<multi-section outline>" --with-schema   # auto-deduplicated plan + runnable JSON
node scripts/recommend-charts.mjs --csv <data.csv>
node scripts/recommend-charts.mjs --intent "<analytical question>"   # bilingual CN/EN + cross-route escalation
node scripts/recommend-charts.mjs --shape <data-shape-key>           # --shapes lists all 82 geometric shapes
node scripts/recommend-charts.mjs --family <F01..F24>                # list executable charts in any of the 24 families
node scripts/render-chart.mjs --schema <chart-type>                  # minimal runnable JSON spec for any of the 82 charts
node scripts/render-chart.mjs --exploded-3d <out.html>               # zero-CDN interactive 3D exploded assembly
```

Enforce the **Bar-Chart Quota & Anti-Repetition Gate**: in any `>= 3`-chart dashboard, use plain `direct-bar` / column charts in at most **1–2 slots** (strictly for single-scalar ranking), never place two plain bar sections back-to-back, never repeat one chart type for `>= 50%` of a `>= 4`-chart report, and treat `WARN: chart-monotony` or `WARN: chart-repetition` from `check-report.mjs` as a signal to upgrade via `--brief` + `--schema`.

All **82 chart types** below dispatch through `renderChart(type, spec)` in `visual-intelligence/chart-craft.mjs` (zero-dependency, Node + Browser universal, inheriting all 10 Visual World CSS tokens):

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
| 80/20 vital-few cause concentration (F01/F24) | Unsorted bars hiding cumulative share | **`pareto-curve`** (sorted bars + cumulative % curve + 80% cutoff) |
| Project schedule, overlap & milestones (F02/F12) | Plain duration bars without dates | **`gantt-timeline`** (multi-track bars + progress fill + milestone diamonds) |
| Daily activity / incident / return calendar (F02/F22) | 90-day barcode bar chart | **`calendar-heatmap`** (week × day matrix with month headers) |
| Forecast trajectory & widening uncertainty (F03/F02) | False-precision point bar | **`fan-forecast`** (historical line + 50%/80%/95% confidence ribbons) |
| Financial OHLC price action + volume (F18) | Close-only line hiding volatility | **`candlestick-ohlc`** (K-line wicks/bodies + optional MA + volume strip) |
| Cumulative return & peak-to-trough risk (F18/F02) | Annual return bar hiding drawdown | **`drawdown-underwater`** (2-panel equity vs benchmark + underwater DD) |
| Quartile spread, median skew & outliers (F03) | Mean-only bar chart | **`box-whisker`** (Tukey Q1–Q3 box, median tick, 1.5×IQR whiskers & outliers) |
| A/B test / subgroup effect significance (F24/F03) | Lift bar without uncertainty | **`forest-ci`** (point estimates + 95% CI whiskers + null rule + pooled diamond) |
| Process stability & `>3σ` anomaly control (F24/F22) | Plain time bar ignoring limits | **`control-spc`** (CL, ±2σ warning, ±3σ UCL/LCL + automatic anomaly flags) |
| Classifier sensitivity vs FPR tradeoff (F24) | Single-threshold accuracy bar | **`roc-curve`** (multi-model TPR/FPR curves + AUC callouts + optimal point) |
| Per-class prediction confusion diagnosis (F24) | Aggregate accuracy headline | **`confusion-matrix`** (count + row-% heatmap + recall + WCAG ink) |
| Clean ranking across 10–20 categories (F01) | Thick Moiré bar clutter | **`lollipop-dot`** (high data-ink-ratio Cleveland stem + dot plot) |
| Multi-axis capability profile vs benchmark (F04/F14) | Disconnected metric bars | **`radar-profile`** (5–8 axis polar polygon profile with direct readouts) |
| Multi-dimensional numeric tradeoff (4–7 vars, F04) | Separate unlinked bar charts | **`parallel-coords`** (normalized parallel axes with entity brushing) |
| Two opposing cohorts across strata (F01) | Grouped double bars | **`butterfly-pyramid`** (mirrored horizontal bars around central spine) |
| 2-level radial hierarchy around KPI total (F05) | Nested pie clutter | **`sunburst-ring`** (inner parent + outer child arcs + center KPI) |
| Bilateral transfer / migration in closed group (F06/F07) | Unidirectional bar list | **`chord-ribbon`** (circular arcs + weighted quadratic Bezier ribbons) |
| Dense 6–12 concurrent time-series monitoring (F02/F22) | Tall scrolling chart stack | **`horizon-band`** (compact multi-row layered intensity bands) |
| Organic evolving category volume over time (F02/F05) | Choppy stacked columns | **`stream-area`** (smooth silhouette / stacked streamgraph) |
| 1–4 executive SLA / KPI threshold dials (F22) | Plain bar lacking zone bands | **`gauge-dial`** (semicircular precision dials + R/A/G zones + target tick) |
| Continuous X-Y correlation & linear fit (F04/F24) | Unfitted scatter or summary bars | **`scatter-regression`** (scatter + OLS fit + 95% confidence band + R²) |
| Bimodal or multi-group density shape (F03) | Mean-only bar hiding peaks | **`violin-dist`** (mirrored KDE violin + embedded IQR & median) |
| Single-variable frequency & skew check (F03) | Unbinned category bar | **`histogram-kde`** (frequency bins + smooth KDE + mean/median rules) |
| Dense bivariate scatter overplotting (F03/F04) | Solid blob of overlapping dots | **`hexbin-density`** (2D hexagonal density binning) |
| 3-part constrained mixture (`A+B+C=100%`, F15) | 3 separate disconnected bars | **`ternary-simplex`** (equilateral 3-component phase triangle) |
| Co-evolving 2-metric time trajectory (F02/F04) | Separate trend bars hiding loops | **`connected-scatter`** (time-ordered bivariate path + start/end pins) |
| Cohort retention / survival decay (F02/F24) | Snapshot retention bar | **`step-survival`** (Kaplan-Meier step curves + 50% median rule) |
| Single-factor DCF / valuation sensitivity (F01/F14) | Unordered sensitivity bars | **`tornado-sensitivity`** (low/high swing bars sorted by impact around base) |
| Predicted probability vs actual frequency (F24) | Aggregate accuracy headline | **`calibration-curve`** (reliability curve vs 45° diagonal + ECE readout) |
| Cyclical / 12-month polar magnitude (F05/F02) | Linear bar breaking wrap-around | **`nightingale-rose`** (sqrt-area scaled polar wedges) |
| Equal-area regional choropleth without GeoJSON (F09) | Ranked region bar erasing geography | **`tile-grid-map`** (zero-GeoJSON tile cartogram + WCAG auto-ink) |
| Hub-to-hub geographic logistics / migration (F09/F06) | Origin-destination table/bar | **`geo-flow-map`** (lon/lat projected hubs + weighted Bezier flow arcs) |
| Grouped entity co-occurrence / service calls (F07) | Node-degree bar hiding pairs | **`arc-network`** (grouped linear baseline + weighted arcs) |
| Hierarchical clustering or taxonomy lineage (F04/F07) | Flat category bars | **`dendrogram-tree`** (orthogonal branching tree + depth/leaf labels) |
| Call-stack latency / hierarchical breakdown (F22/F05) | Flat latency bar hiding nesting | **`icicle-flame`** (multi-level flame/icicle partition + % readouts) |
| Weighted keyword / sentiment scan (F19) | Tall bar list of 20+ terms | **`word-weight`** (deterministic collision-free weighted tag pills) |
| Multi-topic event bursts over time (F19/F02) | Stacked bars hiding dormancy | **`topic-timeline`** (multi-lane proportional burst bubble timeline) |
| High-density KPI scorecard with trends (F23/F22) | Separate charts & tables | **`sparkline-matrix`** (Tufte inline sparkline + latest + delta + extrema) |
| Multi-service daily uptime & outages (F22) | Monthly SLA % bar hiding outages | **`uptime-strip`** (Statuspage daily health strips + SLA %) |
| 2D continuous scientific scalar field (F15/F20) | 1D cross-section bar | **`contour-matrix`** (2D response surface grid + threshold contour ring) |
| Chronological RPC / protocol message exchanges (F13) | Static component list | **`sequence-diagram`** (UML lifelines, sync/async arrows & return dashes) |
| Module coupling & circular dependency audit (F13) | Flat dependency count bar | **`dependency-matrix`** (DSM matrix with red circular dependency flags) |
| Differential gene expression fold-change vs p-value (F17) | Separate fold/p-value bars | **`volcano-plot`** (log2FC vs −log10 p + threshold rules + hit labels) |
| Genome-wide chromosome association scan (F17) | Unordered SNP bar list | **`manhattan-plot`** (alternating chromosome colors + significance line) |
| Aligned read coverage, exons & SNP loci (F17) | Disconnected summary charts | **`genome-tracks`** (multi-track genome browser with synchronized coordinates) |
| Audio amplitude envelope & segment highlight (F21) | Asymmetric positive bar | **`audio-waveform`** (symmetric acoustic waveform + highlight window) |
| Time-frequency acoustic spectrum energy (F21) | 1D volume bar | **`spectrogram-grid`** (time × frequency energy heatmap) |
| Continuous ECG / physiological signal rhythm (F16) | Discrete sample bars | **`vital-ecg-strip`** (clinical millimeter grid + waveform + BPM header) |
| Lab biomarker values vs physiological reference (F16) | Raw value bar without bands | **`clinical-range`** (normal green reference band + high/low alert diamond) |
| Engineering tolerance chain RSS vs worst-case (F10) | Unstacked part bars | **`tolerance-stack`** (stepped tolerance stack-up vs engineering limit) |
| Indented assembly BOM cost/mass breakdown (F10) | Flat part cost bars | **`bom-explosion`** (multi-level indented BOM tree + quantity + share bars) |
| Multi-story building functional section stack (F11) | Horizontal category bars | **`floor-stack`** (vertical floor stack + ground datum + zone mix) |
| Proportional architectural space zoning plan (F11) | Disconnected area bars | **`space-zoning`** (binary floorplan area blocks + WCAG auto-ink) |
| Market orderbook bid/ask liquidity walls (F18) | Separate price bars | **`orderbook-depth`** (cumulative green bid / red ask steps + spread) |
| Risk-return portfolio frontier & max Sharpe (F18) | Separate return/risk bars | **`efficient-frontier`** (Markowitz curve + tangency portfolio highlight) |
| Distributed tracing latency spans & errors (F22) | Flat latency bar | **`trace-waterfall`** (indented OpenTelemetry span bars + error highlight) |
| Strategic value chain vs commodity evolution (F14) | Static capability bars | **`wardley-map`** (Visibility × Genesis-to-Commodity map + evolution arrows) |
| Structured root-cause taxonomy for a defect (F14/F24) | Unstructured bullet list | **`ishikawa-fishbone`** (main spine + 4–6 cause bones + sub-causes) |
| Explainable AI feature value vs prediction push (F24) | Mean importance bar | **`shap-beeswarm`** (SHAP attribution swarm colored by high/low feature value) |
| Multi-year seasonal sub-series comparison (F02) | Single long trend hiding season | **`cycle-plot`** (per-period sub-trends + multi-year period mean bars) |
| Parametric hardware/chip/building layer stack (F10/F11) | Flat stacked bar | **`exploded-layers`** (2.5D isometric exploded slabs + assembly axis + numbered callouts) |
| Concentric cable/cell/organ cross-section (F10/F16) | Separate thickness bars | **`cutaway-layers`** (3/4 concentric cutaway shells + thickness ratio + radial pins) |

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

## 6. Cross-Modal State Bus (`window.IgStateBus` — M1–M5 Unified Linkage)

When a report combines multiple modalities (M1 charts, M2 `ProcessIR` flowcharts, M3 cutaway parts, M4 dynamic scenes, M5 evidence tables), reuse the built-in `window.IgStateBus` bundled by `interaction-craft.mjs` instead of writing bespoke cross-panel glue:
- **Shared Entity Key**: Use matching IDs across `[data-ig-entity="<id>"]` (M1/M5), `.fc-node[data-node-id="<id>"]` (M2), and `[data-ig-part="<id>"]` (M3). Clicking or hovering any mark highlights peers across all modalities simultaneously.
- **M4 Scene & Scenario Bridge**: Add `data-ig-beat="<n>"` to any node/card or `data-ig-scenario="<id>"` to preset buttons to automatically drive `window.__SCENE_API__.setBeat(n)` and `setScenario(id)`.
- **Programmatic API & Drawer**: Subscribe via `window.IgStateBus.subscribe(state => ...)` or emit via `window.IgStateBus.emit({ entityId, timeIndex, scenarioId })`; add `[data-ig-inspector]` (`[data-ig-inspector-title]`, `[data-ig-inspector-meta]`, `[data-ig-clear-inspect]`) for zero-JS inspector updates with automatic `Escape` reset.
