# Phase 0 — Content Decomposition & Multi-Route Synthesis Playbook

Use this playbook **before selecting charts or writing HTML** whenever the user supplies raw or rich source material (strategy doc, PRD, business brief, meeting notes, research report, SOP, or prose + data) without restricting the output to a single narrow chart/diagram type.

**Core Philosophy:** Never force the user to manually remind you to "extract the core insights, analyze the business structure with a metaphor, identify the core workflow with a flowchart, and chart the metrics." Scan all four semantic dimensions automatically, render **every triggered module** inside one unified Visual World, and skip any dimension that lacks real evidence (never invent pseudo-metaphors or fake flowcharts).

## 1. Execution Rhythm (Blueprint-First Approval Gate — Default)

1. **Default mode — Present Blueprint & Wait for Approval:** Automatically execute Step 1 (Essence Extraction) and Step 2 (Four-Dimension Scan), output the compact **Decomposition Blueprint** (`<= 12` lines) to the user, and **STOP — wait for the user's explicit go-ahead (or adjustments to modules, metaphor concept, process scope, or Visual World) before writing HTML, compiling flowcharts, or generating metaphor plates.**
2. **When to build directly without pausing:** Skip the approval pause **only** when the user explicitly opts out in the current request (e.g., *"直接生成"*, *"不用确认"*, *"skip blueprint approval"*).
3. **Narrow-task bypass:** If the user explicitly asks for one single narrow artifact (e.g., *"only draw a waterfall chart from this CSV"* or *"just compile this approval SOP into a flowchart"*), skip multi-route synthesis and go straight to the matching Route A1/A2/A3 playbook.

## 2. Step 1 — Core Essence Extraction (Strip Noise, Lock Truth)

Before deciding any visual form, distill the raw source into a concise **Evidence-Grounded Core Brief**:
1. **One-Sentence Thesis (核心总论断):** The primary conclusion, shift, or decision the reader must grasp in 5 seconds.
2. **3–5 Load-Bearing Pillars (核心内容支柱):** Distinct, non-overlapping points that carry the argument; drop filler, boilerplate, and repetition.
3. **Hard Numbers & Boundaries (关键量化证据与口径):** Exact metrics, deltas, baselines, period, units, and explicit separation of **Observed Facts** vs. **Assumptions / Unknowns**. Never fabricate missing figures.

## 3. Step 2 — Four-Dimension Semantic Scan (Scan All, Trigger by Evidence)

Scan the distilled brief against all four dimensions. Every dimension is **mandatory to evaluate**, and **conditional to render** based on evidence:

| Dimension | Trigger Condition (Evidence-Gated) | Target Route & Craft Action | Skip Guard (Anti-Forcing) |
| --- | --- | --- | --- |
| **D1. Core Thesis & Quantitative Evidence** (核心论点与量化指标) | Source contains KPIs, rankings, comparisons, time trends, breakdowns, distributions, or variance vs. target. | **Route A1** (`references/standard-reporting.md`): Conclusion-first hero + tabular KPI strip + `recommend-charts.mjs` + `chart-craft.mjs` interactive charts (enforce plain-bar quota). | If source is purely qualitative with zero verifiable metrics, keep a crisp typographic Essence Hero without inventing numbers or fake charts. |
| **D2. Business Structure & Mechanism** (业务结构与底层机理) | Source explains *how* a business model, value chain, system architecture, bottleneck, resource constraint, trade-off, conversion dynamic, or incentive loop operates. | **Route A3** (`references/metaphor-craft.md` + `visual-metaphor-intelligence/GUIDE.md` P1–P3): Abstract mechanism → compare `>= 2` physical analogies vs. plain view → check anti-deception gates & limits → render one unified physical/architectural stage (Track B1/B2 preferred; honest qualitative vs. calibrated badge). | Skip if source is flat tabular reporting or a simple category list where an analogy adds distortion rather than comprehension. |
| **D3. Core Process & Operational Flow** (核心流程与协作链路) | Source describes ordered stages, cross-role/department handoffs, approval/routing gates, state transitions, exception/retry loops, or operational SOPs. | **Route A2** (`references/flowchart-craft.md`): Author semantic `ProcessIR` JSON (`14–28` nodes for standalone SOPs, or concise `6–14` nodes when embedded as a chapter; explicit `"role": "return"` for feedback loops; differentiated node types) → compile with `node scripts/check-flowchart.mjs <ir.json> --theme <world-id> --direction auto --embed --svg <out.svg>`. | Skip if there is no genuine sequence, handoff, or branching logic (never turn a static bullet list into a fake linear flowchart). |
| **D4. Exact Lookup, Risks & Decisions** (细节查表、风险与行动项) | Source contains parameter/definition matrices, risk registers, pain-point comparisons, owner/RACI tables, or concrete next-step decisions. | **Structured Table / Decision Strip** (no forced artwork): Clean typographic comparison/lookup table, scannable risk badges, or decision cards stating options, owners, constraints, and caveats. | Omit if no dense lookup data, risk boundaries, or actionable decisions exist in the source. |

## 4. Step 3 — Multi-Route Unified Synthesis Rules

Whenever **2 or more routes trigger** (the default outcome for rich business documents, PRDs, strategy decks, and system briefs), compose them into **ONE cohesive standalone interactive HTML artifact**:

1. **One Shared Iconic Visual World (`theme-pack.mjs`):**
   Select **one** of the 10 WCAG-verified Iconic Visual Worlds (`nature-plate`, `ft-editorial`, `tufte-unigrid`, `feltron-nocturne`, `imhof-atlas`, `pandemic-ledger`, `scmp-cutaway`, `data-humanism`, `beck-transit`, `braun-instrument`) and apply the **exact same `<world-id>`** across every active route:
   - Page shell, typography, KPIs & A1 charts: `node scripts/theme-pack.mjs --theme <world-id> --style-tag` + `chart-craft.mjs` + `interaction-craft.mjs`
   - Embedded A2 flowchart: `node scripts/check-flowchart.mjs <ir.json> --theme <world-id> --direction auto --embed --svg <out.svg>` (always pass `--embed` so the flowchart inherits the page without duplicate headers/legends)
   - A3 visual metaphor: `node scripts/generate-metaphor-plate.mjs --world <world-id>` (or world-matched Track A hardware/fluid palette if image generation is unavailable, after explicit disclosure)
2. **Cohesive Cognitive Reading Spine (Default Act Order):**
   - **Act 1 — Executive Essence (核心摘录):** Conclusion-first headline, 1-sentence thesis, 3–5 pillar summary or KPI strip, scope/evidence boundary badge.
   - **Act 2 — Business Structure & Mechanism (业务结构隐喻图, if D2 triggered):** Focal visual metaphor explaining how the system works + explicit entity mapping, interaction/state switch (when meaningful), and analogy limits.
   - **Act 3 — Core Execution Flow (核心流程图, if D3 triggered):** Embedded `ProcessIR` swimlane/process SVG + crisp bottleneck/gate callouts (and role/path highlight if interactive).
   - **Act 4 — Quantitative Proof & Diagnostics (核心数据图表, if D1 charts triggered):** Shape-matched interactive charts (`chart-craft.mjs`) with linked hover/brushing/scenario controls backing up the thesis and structural bottlenecks.
   - **Act 5 — Risks, Exact Lookup & Action Matrix (风险、查表与行动建议, if D4 triggered):** Exact lookup table, caveats/assumptions, and concrete decision/next-step cards.
   *(Adapt act order when the narrative spine demands it — e.g., lead with Act 4 data shock before Act 2 mechanism diagnosis in an incident or quarterly variance post-mortem.)*
3. **Single Source of Truth Across Modules:**
   - Keep entity names, stage labels, KPI numbers, and semantic polarity **100% identical** across the hero summary, metaphor labels, flowchart nodes, chart legends, and tables.
   - Never repeat the same paragraph verbatim across sections; let each visual module carry its own distinct explanatory job.
4. **Unified Verification Gate:**
   - Verify A2 geometry via `node scripts/check-flowchart.mjs` (`0` node overlaps, `0` edge-node piercings, `0` label overlaps).
   - Verify A3 metaphor via `node scripts/check-metaphor.mjs` (when A3 is present).
   - Verify the final integrated HTML via `node scripts/check-report.mjs <final.html> --out <qa-dir>` and visually inspect desktop + mobile screenshots before handoff.

## 5. Compact Decomposition Blueprint Template (Present & Pause for Approval)

Output this crisp blueprint (`<= 12` lines) in the user's language, then **wait for confirmation before building** so the user can approve, add/remove modules, tweak the metaphor analogy, or change the Visual World:

```text
[Phase 0 拆解蓝图 / Decomposition Blueprint]
- 核心总论断 (Core Thesis): <1-sentence takeaway & audience/decision>
- 核心支柱 (3–5 Pillars): <concise bullets>
- 视觉风格与骨架 (Visual World & Spine): <world-id> · <Layout Spine>
- D1 核心摘录与数据图表 (Route A1): <纳入: Hero + 拟用图表类型 | 仅摘录: 纯定性资料>
- D2 业务结构隐喻图 (Route A3): <纳入: 拆解的机制 + 拟用物理隐喻方向 (Track B/A) | 跳过: 原因>
- D3 核心流程图 (Route A2): <纳入: 拟梳理的核心链路、泳道/节点数 (--embed) | 跳过: 原因>
- D4 查表 / 风险与行动项: <纳入: 表格 / 风险条 / 决策卡 | 跳过: 原因>

确认后我就按此蓝图开始生成（可随时增删模块、调整隐喻方向或切换视觉风格）。
```
