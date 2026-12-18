# Route A4 — M4 Information Scene Runbook (Self-Contained 5-Step Contract)

Load this file ONLY when **M4 (Dynamic Scene, Spatio-Temporal World, or Counterfactual Simulation)** triggers. It replaces scattered reading with one ordered checklist, separating **HARD GATES (Mandatory)** from **TAILORABLE CRAFT (Adapt by Subject)**.

> **Path Note:** Every tool below works identically via `infograph-cli <tool>` (global CLI), `node <skill-dir>/scripts/<tool>.mjs` (skill-local forwarder), or `node <repo>/scripts/<tool>.mjs` (repository root) — zero path hunting required.

---

## Step 1 — Deterministic Routing & Subject-Native Materiality

1. **[HARD] Run the deterministic CLI router first** (do not guess libraries or force GSAP for plain state-scrubbing):
   ```bash
   node <repo>/scripts/route-scene.mjs --entities <N> --spatial <2d-diagram|2.5d-world|3d-geometry> --flow <true|false> --timeline <true|false> --choreography <none|basic|complex>
   ```
   Read **only** the single tier doc returned in `decision.loadOnly` (`scene-tier1.md` | `scene-tier2.md` | `scene-tier3.md`). Plain state sliders / step timelines with `<= 250` entities route cleanly to zero-dependency `tier1a-svg`.
   - **Optional Fast Scaffold (`scaffold-scene`)**: Run `infograph-cli scaffold-scene --tier <1a|1b|2|3> --world <world-id> --title "<title>" --out <dir>` to generate a truth-kernel starter already wired with pure JS `model.js`, Dual Clocks, `snapshot`/`restore`, `__SCENE_INSPECT__`, `__SCENE_API__`, and conservation `invariants` (passes `check-scene` + `check-report` out of the box), then **reshape the stage layout, controls, and spatial geometry** to fit the subject rather than shipping the default top-bar + bottom-slider shell verbatim.
2. **[TAILORABLE] Pick a subject-native palette or one Iconic Visual World (`node <repo>/scripts/theme-pack.mjs --theme <id> --style-tag`) matched to subject temperament:**
   - Finance, economics, history, policy, healthcare, and architectural dossiers → prefer **subject-native archival/drafting tones or warm paper worlds** (`tufte-unigrid`, `braun-instrument`, `imhof-atlas`, `pandemic-ledger`, `ft-editorial` — never force every business/policy scene onto salmon newsprint).
   - Nocturnal telemetry, orbital/maritime radiance, or dense luminous trajectory fields → matte dark instrument (`feltron-nocturne` or deep mineral basalt). Never default every sandbox to dark Grafana monitoring chrome.

## Step 2 — Pure JS Truth Kernel (`model.js`) & Claim-Evidence Audit

1. **[HARD] Pure JS `model.js` (zero DOM/Canvas/WebGL):**
   - Exposes deterministic `init/evaluate`, `snapshot()`, and `restore(snap)`. Animations never mutate domain truth.
   - **Dual Clocks:** Separate simulation state progression from presentation playback. Seeking, scrubbing, or reversing **must restore exact model state**, never merely reverse visual tweens.
   - **Persistent Entity IDs:** Every actor, node, compartment, or landmark keeps a stable `id` across chapters and counterfactuals; clicking opens/updates a compact Entity Inspector showing live metrics and R0/R1/R2 boundaries.
   - **Evidence Stratification (R0 / R1 / R2):** Explicitly tag **R0** (observed facts / exact conservation math), **R1** (conditional dynamic rules / explicit proxies), and **R2** (counterfactual or teaching assumptions — never presented as empirical certainty).
   - **Domain Invariant Assertions & Single Source of Derived Truth:** Every simulation `model.js` must verify **>= 2 falsifiable domain invariants** at init/evaluation time (e.g., single-lane non-collision ordering `0 < gap < roadLength / 2`, equilibrium initialization without artificial shock, claimed wave propagation direction matching actual `d(waveX)/dt`, power/mass/cash conservation). Aggregate KPIs (such as mean distance, total flow, or net balance) **must be derived directly** from subsystem flows/states — never authored as independent hardcoded `smoothstep` curves that contradict the map or table.
2. **[HARD for mechanism/story explanations] Run Truth & Claim Audit (`skills/narrative-design/tests/protocol.md`):**
   - Verify every visible prose number and chart metric reads from the **exact same model/data source** (zero hardcoded stale numbers that contradict charts across views; verify formulas, units, and counterintuitive behaviors).

## Step 3 — Viewport-First Stage & "Spirit vs. Form" Grammar (神似不固化)

Backed by `docs/foundations/six-spatial-benchmarks-reverse-engineering.md`. Strictly separate **Invariant Laws (神)** from **Swappable Encoding Primitives (形)**:

1. **[HARD] Viewport-First Unified Stage (Anti-Card-Wall):**
   - Keep the primary spatial stage + core timeline/lens controls visible inside the **first `1440×900` desktop viewport** (header + compact controls ≤ `180px` above stage; never push the main canvas below the fold with `500px+` of stacked hero prose and slider cards).
   - Never satisfy M4 by stacking `>3` bordered vertical BI report cards or falling back to a 4-box PPT arrow diagram (`A → B → C → D`) to connect separated stages — keep the causal chain connected in **one unified spatial stage** and place extended R0/R1/R2 notes in a compact footer or drawer.
2. **[HARD] Climactic First Frame (No Cold-Start Idle Landing):**
   - Default landing step/timestamp must open on the **peak contradiction / crisis / bottleneck frame** (e.g., evening peak congestion, active memory preemption, or peak stress day) rather than an empty Step 0 or quiet morning frame.
3. **[HARD] Five Invariant Laws (神 — Must Hold Across All Domains):**
   - **Data IS the Geometry:** Core quantities directly drive area, ribbon width, micro-cell count, elevation, or contour — never uniform boxes with pasted numbers.
   - **Micro/Macro Reading Density:** Clear system structure at 1m + real data-bearing micro-units at 10cm (individual loans, beds, memory blocks, warehouse cells, or trajectories — zero fake decorative noise).
   - **Space Carries Meaning:** Continuous terrain, stepped thermal/density field, architectural plan, coordinate plane, or naturally bundled trajectories — never isolated boxes on blank voids or random ant-dots.
   - **Restrained Material Palette (2–3 Mineral/Ink Tones):** Crisp hairlines, coherent materiality, zero neon rainbow soup.
   - **Whisper-Quiet Edge Instrument Chrome:** ≤10–12% perimeter rails (`9–11px` tabular numerals, `1px` rules) — zero oversized rounded pill buttons or heavy cards covering the data stage.
4. **[TAILORABLE] Swappable Encoding Primitives (形 — Must Vary by Subject, NEVER Hardcode):**
   - **No single glyph, layout, or dark/light theme is mandatory.** 3D extruded prisms (`Deck.gl` massing) fit urban/building contexts, but feel out-of-place (*出戏*) on non-urban subjects — freely swap to **2D etched micro-cell matrices**, **architectural floorplans/bed grids**, **concentric radial instruments**, **proportional braided rivers/ribbons**, **stepped isoline fields**, or **domain-native silhouettes**. Never clone a previous prototype's skin.
5. **[HARD] Four Falsifiable Visual Gates (Self-Check on Screenshots):**
   - **Gate A (Delete-the-Labels):** Mentally strip all text/numbers — does the geometry still convey the core contradiction?
   - **Gate B (Domain-Native Glyph Fit):** Does every primitive belong naturally to *this* subject (zero jarring props)?
   - **Gate C (1m Macro + 10cm Micro):** Clear hierarchy from afar + authentic fine-grained data units up close?
   - **Gate D (Anti-Office & Anti-Clone):** Neither an HTML-ized Word/PPT/Excel grid nor a mechanical copy-paste of another scene's template?

## Step 4 — Automated Model, Dual-Clock & Truth QA (`check-scene.mjs`)

1. **[HARD] Expose QA Bridge:**
   - `window.__SCENE_INSPECT__()` returning `{ engine, engineVersion, rendererType, beatIndex, scenarioId, metrics, errors }`.
   - `window.__SCENE_API__` exposing `{ setBeat, snapshot, restore }` (plus optional scenario setters).
2. **[HARD] Run Automated Scene QA:**
   ```bash
   node <repo>/scripts/check-scene.mjs <out/index.html> --out <out/qa/scene-report.json>
   ```
   Must pass `0 blocking` (zero page/console errors, zero `NaN`/`Infinity`/`undefined` in metrics or DOM, bit-identical `snapshot → perturb → restore` parity, responsive counterfactual controls, non-idle first frame, and R0/R1/R2 disclosure).

## Step 5 — Visual Layout QA (`check-report.mjs`) & Offline Delivery

1. **[HARD] Offline & Responsive Hygiene (Physics Floor, Zero Layout Lock):**
   - Tier 1a ships as one zero-dependency offline HTML file. Tier 1b/2/3 ships as a self-contained local directory (`index.html`, `model.js`, `styles.css`, `vendor/*`) loaded via classic `<script src="...">` (never `<script type="module">` across local files, which triggers browser `file://` CORS blocks) with zero live CDN gamble.
   - Give every vector stage a proper `viewBox` and `svg { width: 100%; max-width: 100%; height: auto; display: block; }` so mobile (`390px`) scales cleanly without clipping text — while keeping page composition 100% free to match the subject (never clone a fixed sidebar shell).
2. **[HARD] Run Visual QA & Inspect Screenshots:**
   ```bash
   node <repo>/scripts/check-report.mjs <out/index.html> --out <out/qa>
   ```
   Fix all blocking items (`document-overflow-x`, `clipped-table-overflow`, `svg-viewbox-overflow`, `svg-text-overlap`, `svg-text-clipped`, `scroll-hidden-sections`, `countup-unfinished-kpi`, `m4-stage-below-fold`) and review warnings (`m4-stage-low-on-fold`, `svg-text-occluded-by-shape`, `scrollable-desktop-table`), then visually inspect desktop (`1440×900`) and mobile (`390×844`) screenshots against Gates A–D before handoff.
