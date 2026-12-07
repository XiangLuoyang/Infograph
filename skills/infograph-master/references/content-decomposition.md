# Phase 0 — Universal Five-Mode Decomposition & Multi-Route Synthesis Playbook

Use this playbook **before selecting charts, runtimes, or writing HTML** whenever the user supplies raw or rich source material across **any domain** (scientific paper, textbook/explainer, technical RFC/architecture doc, historical/geographical study, business brief, strategy deck, PRD, SOP, or prose + data) without restricting output to one narrow chart or diagram type.

**Core Philosophy:** Never force the user to manually remind you to "distill the thesis, chart the data, map the process, visualize the mechanism, or build an interactive simulation." Evaluate all **five domain-agnostic cognitive modes (M1–M5)** automatically, render **every evidence-backed module** inside one unified Visual World, and skip any mode that lacks real source evidence (never invent fake metaphors, pseudo-flowcharts, or ungrounded simulations).

## 1. Execution Rhythm (Blueprint-First Approval Gate — Default)

1. **Default mode — Present Blueprint & Wait for Approval:** Automatically execute Step 1 (Essence Extraction) and Step 2 (Five-Mode Scan), output the compact **Decomposition Blueprint** (`<= 12` lines) in the user's language, and **STOP — wait for the user's explicit go-ahead (or adjustments to modules, metaphor concept, scene scope, or Visual World) before building HTML, compiling flowcharts, generating metaphor plates, or scaffolding M4 scenes.**
2. **When to build directly without pausing:** Skip the approval pause **only** when the user explicitly opts out in the current request (e.g., *"直接生成"*, *"不用确认"*, *"skip blueprint approval"*).
3. **Narrow-task bypass:** If the user explicitly asks for one single narrow artifact (e.g., *"only draw a waterfall chart from this CSV"* or *"just compile this approval SOP into a flowchart"*), skip multi-route synthesis and go straight to the matching Route A1/A2/A3/A4 playbook.

## 2. Step 1 — Core Essence Extraction (Strip Noise, Lock Truth)

Before choosing any visual form, distill the raw source into a concise **Evidence-Grounded Core Brief**:
1. **One-Sentence Thesis (核心总论断):** The primary insight, mechanism, shift, or decision the reader must grasp in 5 seconds.
2. **3–5 Load-Bearing Pillars (核心内容支柱):** Distinct, non-overlapping points carrying the argument; drop filler and repetition.
3. **Hard Facts, Rules & Boundaries (事实、规则与假设分层):** Exact figures, dates, formulas, entities, units, and explicit separation of **R0 Observed Facts / Exact Math**, **R1 Conditional Dynamics**, and **R2 Assumptions / Counterfactual Hypotheses**. Never fabricate missing observations.

## 3. Step 2 — Five-Mode Semantic Scan (Domain-Agnostic, Evidence-Gated)

Scan the distilled brief against all five cognitive modes. Every mode is **mandatory to evaluate**, and **conditional to render** based on evidence:

| Mode | Trigger Condition (Evidence-Gated, Any Domain) | Target Route & Craft Action | Skip Guard (Anti-Forcing) |
| --- | --- | --- | --- |
| **M1. Quantitative & Analytical Evidence** (量化证据与分析) | Source contains measurements, KPIs, experimental results, rankings, comparisons, trends, distributions, or variance vs. baseline. | **Route A1** (`references/standard-reporting.md`): Conclusion-first hero + tabular KPI/stat strip + `recommend-charts.mjs` + `chart-craft.mjs` interactive charts (enforce plain-bar quota). | If purely qualitative with zero verifiable metrics, keep a crisp typographic Essence Hero without inventing numbers or fake charts. |
| **M2. Topology, Process & Architecture** (拓扑、流程与架构) | Source describes ordered stages, cross-role swimlanes, software/system architecture, protocols, decision trees, causal chains, or exception/retry loops. | **Route A2** (`references/flowchart-craft.md`): Author semantic `ProcessIR` JSON (`14–28` nodes standalone, or `6–14` nodes embedded; explicit `"role": "return"` for feedback loops) → compile with `node scripts/check-flowchart.mjs <ir.json> --theme <world-id> --direction auto --embed --svg <out.svg>`. | Skip if there is no genuine sequence, handoff, dependency, or branching logic (never turn static bullets into a fake linear flowchart). |
| **M3. Structure, Anatomy & Physical Metaphor** (结构解剖与物理隐喻) | Source explains *how* a mechanism, physical/biological/engineering structure, business model, bottleneck, constraint, or trade-off works internally. | **Route A3** (`references/metaphor-craft.md` + `visual-metaphor-intelligence/GUIDE.md` P1–P3): Abstract mechanism → compare `>= 2` physical/structural views vs. plain view → enforce anti-deception gates & limits → render one unified physical/architectural stage (Track B1/B2 preferred; honest qualitative vs. calibrated badge). | Skip if flat tabular data or straightforward sequence where an analogy adds distortion rather than comprehension. |
| **M4. Dynamic Scene, Spatio-Temporal World & Simulation** (动态场景、时空世界与推演) | Source involves persistent spatial/geographic context, multiple interacting actors evolving across time/chapters, camera focus beats, or interactive "what-if" counterfactual exploration (e.g., historical campaigns, queue/network backpressure, biological/physical simulations, business sandboxes). | **Route A4** (`references/scene-contract.md`): Run `node scripts/route-scene.mjs --entities <N> --spatial <mode> --flow <bool> --timeline <bool>` → load **only** the single returned tier contract (`scene-tier1/2/3.md`) → isolate pure JS `model.js` + Dual Clocks + Camera + `window.__SCENE_INSPECT__()`. | Skip if static charts/diagrams already communicate the message clearly without temporal playback, spatial continuity, or interactive counterfactuals. |
| **M5. Exact Lookup, Equations, Risks & Decisions** (查表、公式、风险与决策) | Source contains parameter/definition matrices, equations, historical/evidence tables, risk registers, RACI/owners, or concrete action items. | **Structured Table / Formula / Decision Strip** (no forced artwork): Clean typographic lookup table, equation/caveat callouts, or decision cards stating options, constraints, and evidence boundaries. | Omit if no dense lookup data, formal constraints, or actionable decisions exist in the source. |

## 4. Step 3 — Multi-Route Unified Synthesis Rules

Whenever **2 or more modes trigger**, compose them into **ONE cohesive interactive artifact** (single-file offline HTML by default; self-contained local directory with pinned local `vendor/*` + Playwright desktop/mobile screenshots when M4 Tier 1b/2/3 loads local libraries):

1. **One Shared Iconic Visual World (`theme-pack.mjs`):**
   Select **one** of the 10 WCAG-verified Iconic Visual Worlds (`nature-plate`, `ft-editorial`, `tufte-unigrid`, `feltron-nocturne`, `imhof-atlas`, `pandemic-ledger`, `scmp-cutaway`, `data-humanism`, `beck-transit`, `braun-instrument`) and apply the **exact same `<world-id>`** across every active route:
   - Page shell, typography & M1 charts: `node scripts/theme-pack.mjs --theme <world-id> --style-tag` + `chart-craft.mjs` + `interaction-craft.mjs`
   - Embedded M2 flowchart: `node scripts/check-flowchart.mjs <ir.json> --theme <world-id> --direction auto --embed --svg <out.svg>`
   - M3 visual metaphor: `node scripts/generate-metaphor-plate.mjs --world <world-id>` (or world-matched Track A with explicit disclosure)
   - M4 interactive scene: inherit the exact same world palette, typography, and semantic polarity (never revert to generic neon game UI).
2. **Cohesive Cognitive Reading Spine (Adapt Order to Domain):**
   - **Act 1 — Core Essence (核心摘录):** Conclusion-first headline, 1-sentence thesis, 3–5 pillar summary or key stat strip, R0/R1/R2 boundary badge.
   - **Act 2 — Spatial World / Mechanism Focal Stage (动态沙盘 M4 或 结构隐喻 M3, if triggered):** Interactive spatio-temporal stage or unified structural/metaphor plate carrying the main mental model.
   - **Act 3 — Topology & Execution Flow (核心流程/架构图 M2, if triggered):** Embedded `ProcessIR` SVG + bottleneck/gate callouts.
   - **Act 4 — Quantitative Proof & Diagnostics (量化图表 M1, if triggered):** Shape-matched interactive charts (`chart-craft.mjs`) with linked brushing/inspection.
   - **Act 5 — Exact Reference, Equations, Risks & Actions (精确查表与边界 M5, if triggered):** Lookup tables, formulas, caveats, and decision cards.
3. **Single Source of Truth Across Modules:**
   - Keep entity IDs, names, stage labels, numbers, and semantic polarity **100% identical** across hero, scene, metaphor, flowchart, charts, and tables.
   - Never repeat the same prose verbatim across sections; each visual mode carries its own distinct explanatory job.
4. **Unified Verification Gate:**
   - M2 geometry via `node scripts/check-flowchart.mjs`; M3 metaphor via `node scripts/check-metaphor.mjs`; M4 parity & state restoration via `window.__SCENE_INSPECT__()` + Playwright; final layout/contrast/overflow via `node scripts/check-report.mjs <final.html> --out <qa-dir>` and visual inspection of desktop + mobile screenshots.

## 5. Compact Decomposition Blueprint Template (Present & Pause for Approval)

Output this crisp blueprint (`<= 12` lines) in the user's language, then **wait for confirmation before building** so the user can approve, add/remove modes, tweak analogies/scenarios, or change the Visual World:

```text
[Phase 0 五模态拆解蓝图 / Decomposition Blueprint]
- 核心总论断 (Core Thesis): <1-sentence takeaway & audience/goal>
- 核心支柱 (3–5 Pillars): <concise bullets>
- 视觉风格与骨架 (Visual World & Spine): <world-id> · <Layout Spine>
- M1 量化证据与图表 (Route A1): <纳入: Hero + 拟用图表 | 仅摘录: 纯定性资料>
- M2 拓扑与流程图 (Route A2): <纳入: 核心链路/架构、节点数 (--embed) | 跳过: 原因>
- M3 结构与物理隐喻 (Route A3): <纳入: 拆解的机理 + 拟用结构/隐喻方向 (Track B/A) | 跳过: 原因>
- M4 动态场景与推演 (Route A4): <纳入: 持久空间/章节/反事实 + route-scene 拟判档位 | 跳过: 原因>
- M5 查表 / 公式 / 边界与决策: <纳入: 查表 / 公式 / 风险与行动卡 | 跳过: 原因>

确认后我就按此蓝图开始生成（可随时增删模态、调整推演/隐喻方向或切换视觉风格）。
```
