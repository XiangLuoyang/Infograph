# Phase 0 — Universal Five-Mode Decomposition & Multi-Route Synthesis

Use before choosing charts, runtimes, or HTML whenever raw/multi-faceted material (papers, PRDs, reports, RFCs, SOPs, historical/scientific docs) arrives without restricting output to one narrow graphic.

## 1. Execution Rhythm
- **Default (open-ended ask)**: Run Steps 1–2, output the `<= 12`-line Blueprint in the user's language, and **STOP for confirmation** before building HTML/plates/scenes.
- **Direct build**: Skip the pause only when the user explicitly opts out (*"直接生成"* / *"skip confirmation"*) or gave a complete unambiguous spec.
- **Narrow-task bypass**: If the user asked for one single chart or diagram, skip Phase 0 and go straight to Route A1–A4.

## 2. Step 1 — Core Essence Extraction
Distill raw input before selecting any visual form:
1. **One-Sentence Thesis**: Primary insight, mechanism, or decision graspable in 5 seconds.
2. **3–5 Load-Bearing Pillars**: Distinct, non-overlapping points; cut filler.
3. **Evidence Stratification**: Tag exact figures, units, formulas, and boundaries into **R0** (Observed Facts / Exact Math), **R1** (Conditional Dynamics / Rules), and **R2** (Assumptions / Counterfactual Hypotheses). Never fabricate missing data.

## 3. Step 2 — Five-Mode Evidence-Gated Scan
Evaluate all five modes; include **only** modes backed by real source evidence:

| Mode | Trigger (Evidence-Gated) | Route & Action | Skip Guard (Anti-Forcing) |
|---|---|---|---|
| **M1 Quantitative** | Metrics, KPIs, experiments, comparisons, trends, variance. | **Route A1** (`references/standard-reporting.md`): Hero + `recommend-charts` + `chart-craft.mjs` (respect plain-bar quota). | Purely qualitative → crisp Essence Hero only; never invent numbers. |
| **M2 Process / Topology** | Stages, swimlanes, system architecture, protocols, decision/retry loops. | **Route A2** (`references/flowchart-craft.md`): `ProcessIR` JSON (`6–14` embedded / `14–28` standalone) → `check-flowchart --embed`. | No real sequence/handoff/branching → skip (never flowchart static bullets). |
| **M3 Structure / Metaphor** | Internal mechanism, cutaway, bottleneck, constraint, or trade-off. | **Route A3** (`references/metaphor-craft.md` + VMI P1–P3): Compare `>= 2` physical views vs. plain view → unified physical stage (Track B preferred). | Flat table or simple sequence where analogy distorts → skip. |
| **M4 Dynamic Scene** | Persistent space/map, multi-actor time evolution, counterfactual sandbox. | **Route A4** (`references/scene-contract.md`): `route-scene` → subject-native viewport-first stage + pure JS `model.js` + Dual Clocks + `check-scene` & `check-report`. | Static views already explain clearly without time/space continuity → skip. |
| **M5 Reference / Decisions** | Lookup tables, equations, parameter matrices, risk registers, action items. | Clean typographic table, formula callout, or decision cards (no forced artwork). | No dense lookup/formal rules/decisions → omit. |

## 4. Step 3 — Multi-Route Unified Synthesis
When `>= 2` modes trigger, merge them into **ONE cohesive artifact** (single-file offline HTML by default; local directory with pinned `vendor/*` for M4 Tier 1b/2/3):
1. **One Shared Visual World**: Apply the exact same `<world-id>` (`theme-pack`) across page chrome, M1 charts, M2 embedded SVG, M3 plates, and M4 stage.
2. **Adaptive Reading Spine**: Act 1 Core Essence → Act 2 Focal Stage (M4 viewport-first or M3 stage, if active) → Act 3 Flow/Topology (M2) → Act 4 Quantitative Proof (M1) → Act 5 Exact Reference & Decisions (M5). When M4 is primary, keep the M4 stage above the desktop fold (`stageTop <= 480px`) and tuck extended context into quiet drawers/sections below.
3. **Single Source of Truth**: Keep entity IDs, labels, metrics, and color polarity 100% identical across modules; never repeat prose verbatim across sections.
4. **Unified QA**: Run every active gate (`check-flowchart`, `check-metaphor`, `check-scene`, `check-report`) and inspect desktop + mobile screenshots.

## 5. Compact Blueprint Template (`<= 12` lines)
```text
[Phase 0 五模态拆解蓝图 / Decomposition Blueprint]
- 核心总论断 (Core Thesis): <1-sentence takeaway & audience/goal>
- 核心支柱 (3–5 Pillars): <concise bullets>
- 视觉风格与骨架 (Visual World & Layout) — <world-id> · <opening evidence and placement>
- M1 量化证据与图表 (Route A1): <纳入: Hero + 拟用图表 | 仅摘录: 纯定性资料>
- M2 拓扑与流程图 (Route A2): <纳入: 核心链路/架构、节点数 (--embed) | 跳过: 原因>
- M3 结构与物理隐喻 (Route A3): <纳入: 拆解的机理 + 隐喻方向 (Track B/A) | 跳过: 原因>
- M4 动态场景与推演 (Route A4): <纳入: 持久空间/章节/反事实 + route-scene 拟判档位 | 跳过: 原因>
- M5 查表 / 公式 / 边界与决策: <纳入: 查表 / 公式 / 风险与行动卡 | 跳过: 原因>

确认后我就按此蓝图开始生成（可随时增删模态、调整推演/隐喻方向或切换视觉风格）。
```
