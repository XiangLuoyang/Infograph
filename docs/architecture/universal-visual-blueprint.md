# Infograph Universal Visual Expression Blueprint (V2 Architecture Direction)

> **Architecture blueprint · 2026-12-07 · ALIGNED / PRE-IMPLEMENTATION.** Consolidates the cross-domain positioning, five-mode cognitive routing, code-driven renderer tiering (zero LLM context bloat), and M4 Information Scene Contract. Experimental A/B verification runs in an isolated sandbox before any core Skill or dependency change.

## 1. Positioning

**Infograph is a cross-domain, evidence-grounded universal visual expression Skill.** It compiles complex information—data, mechanisms, workflows, systems, history, geography, science, education, and business decisions—into structurally accurate, aesthetically restrained, interactive, and auditable visual artifacts.

- **Not** a BI dashboard generator or PPT-to-HTML converter (business reporting is one high-frequency slice, not the ceiling).
- **Not** a static encyclopedia of 630 hardcoded templates (107+ open-world domains cannot be covered by per-domain templates).
- **Not** a custom general-purpose game engine (rendering runtimes are replaceable adapters).
- **Core enduring asset:** finite cognitive expression modes × unified aesthetic worlds × deterministic IR/contract compilers × closed-loop browser QA.

## 2. Five-Layer Orthogonal Architecture

Domains are open-ended; cognitive modes and rendering tiers are finite and orthogonal:

```text
L0 · Domain-Agnostic Intake & Evidence Core (generalized Phase 0)
     Raw source (paper / report / PRD / code / textbook / history / CSV)
       → Core Thesis + Entities & Relations + Observed Facts vs. Assumptions (R0/R1/R2)
       → Blueprint confirmation (triggers only evidence-backed modes)
                                    │
L1 · Five Canonical Expression Modes (composable, domain-agnostic)
     [M1] Quantitative & Analytical   → Route A1 (chart-craft, 20+ publication chart types)
     [M2] Topology & Process          → Route A2 (ProcessIR deterministic compiler)
     [M3] Structure & Metaphor        → Route A3 (VMI physical stage, cutaways, exploded/domain anatomy)
     [M4] Dynamic Scene & Simulation  → Route A4 (Scene Contract: persistent world, camera, dual clocks)
     [M5] Reference & Precision       → Structured tables, formulas, caveats, decision/risk matrices
                                    │
L2 · Shared Craft & Visual World Spine
     - 10 WCAG-verified Iconic Visual Worlds shared identically across M1–M5
     - 6-Dimension Aesthetic Grammar (Color, Typography, Layout, Material, Motion, Representation)
     - Single Source of Truth (entity IDs, metric definitions, R0/R1/R2 badges)
                                    │
L3 · Code-Routed Tiered Renderers (pluggable, zero LLM runtime-selection bloat)
     - Tier 0:  Pure HTML/CSS (typography, tables, evidence drawers, parameter controls)
     - Tier 1a: SVG + HTML + native JS (0 KB runtime; A1 charts, A2 flows, light M4 click/slider scenes)
     - Tier 1b: SVG + HTML + GSAP (~72 KB; sweet spot for cinematic M4 camera choreography, timeline scrub/reverse, crisp text, <=250 moving objects)
     - Tier 2:  PixiJS + GSAP (~528 KB local vendor) / Canvas 2D / Clean-plate compositing (A3 Track B, >250 concurrent particles/agents, 2.5D worlds, GPU blend/fog)
     - Tier 3:  Three.js / WebGL (only when true 3D occlusion, orbit, or elevation carries core semantics)
                                    │
L4 · Closed-Loop Verification & Delivery
     - P0 Truth & conservation (pure JS model unit-checked; no fabricated causality)
     - P1 Interaction & state parity (uniform window.__SCENE_INSPECT__ QA hook even for Canvas/WebGL)
     - P2/P3 Visual & responsive QA (Playwright desktop + mobile key-state screenshots)
     - Delivery: single-file offline HTML for light modes; self-contained local directory (local vendor, zero CDN gamble) + desktop/mobile screenshots for heavy M4 scenes
```

## 3. Solving the LLM Context & Decision Bottleneck (Code-Driven Routing)

Layered rendering (Tier 1 / 2 / 3) fails if the Skill stuffs multi-engine rules and APIs into the LLM prompt. Infograph keeps the Skill prompt minimal by delegating runtime selection to deterministic code (matching `recommend-charts.mjs` and `check-flowchart.mjs`):

1. **Minimal Prompt Footprint (~5 lines):** For M4 scenes, the LLM does **not** select a rendering library. It emits only four factual properties of the phenomenon:
   - `entityCount` (approximate count of simultaneous dynamic/interactive objects)
   - `spatialMode` (`"2d-diagram"` | `"2.5d-world"` | `"3d-geometry"`)
   - `needsContinuousFlow` (`true` | `false` — particle/agent swarms, continuous trajectories, fluid/traffic/troop flows)
   - `needsScrubTimeline` (`true` | `false` — multi-beat synchronized camera choreography with timeline scrub/reverse)
2. **Deterministic CLI Router (`scripts/route-scene.mjs`):** Evaluates those factual fields and returns:
   - Selected tier (`tier1a-svg` | `tier1b-svg-gsap` | `tier2-pixi-gsap` | `tier3-three`)
   - The **single** tier-specific contract doc to load (`references/scene-tier1.md` | `references/scene-tier2.md` | `references/scene-tier3.md`).
3. **Single-Path Lazy Context Loading:** The agent reads **only** the selected tier's short contract alongside `references/scene-contract.md`, never all rendering engines at once. Domain knowledge (geology, medicine, military cartography, distributed systems) likewise loads lazily as Domain Packs rather than permanently occupying base Skill context.

## 4. M4 Information Scene Contract (Renderer-Agnostic Core)

Every M4 artifact—whether a business supply-chain world, a historical campaign map, a distributed system queue, or a biological simulation—shares five renderer-independent primitives:

| Primitive | Contract & Invariant |
|---|---|
| `Model` | Pure JS deterministic kernel (`init(params)`, `step(dt)`, `snapshot()`, `restore(state)`). Never touches DOM/Canvas/WebGL. Preserves R0 (deterministic math) / R1 (conditional dynamics) / R2 (behavioral/counterfactual hypotheses). |
| `Entities` | Stable IDs across all narrative beats and views, with semantic state and clickable evidence/definition payload. |
| `Dual Clocks` | **Simulation Clock** (discrete deterministic steps) strictly separated from **Narrative Clock** (chapters/beats, play/pause/seek/reverse). Seeking or reversing restores exact model state rather than only reversing pixel tweens. |
| `Camera` | Unified viewport commands (`focus(targetId \| bounds)`, `zoom`, `reset`) mapped to SVG `viewBox`, Canvas transform, PixiJS world container, or Three.js camera. |
| `InspectHook` | Mandatory `window.__SCENE_INSPECT__()` returning `{ engine, engineVersion, rendererType, beatIndex, simStep, scenarioId, metrics, entitiesCount, errors }`. Keeps Playwright QA effective even when pixels render inside `<canvas>`. |

## 5. Delivery & Visual Verification Contract

- **Offline-first guarantee:** No live CDN dependency required to execute or verify. Heavy M4 artifacts ship as a **self-contained local directory** (`index.html`, `model.js`, `app.js`, `vendor/*`) with an optional bundler path when a portable single-file copy is requested.
- **Mobile & visual verification:** Automated Playwright captures **desktop + mobile screenshots across key narrative beats and counterfactual states** so the user can immediately inspect results without manually hosting a server.
- **No silent fallback claimed as engine success:** If a Tier 2/3 runtime fails to initialize, `window.__SCENE_INSPECT__()` must report failure explicitly; fallback Canvas output must never be counted as verified PixiJS/Three.js execution.

## 6. Empirical Calibration Plan (Route 3 Sandbox Experiments)

Before modifying core Skill prompts or `package.json`, validate the M4 architecture and Tier 1 vs. Tier 2 boundary via two cross-domain controlled A/B experiments in an isolated sandbox (`experiments/scene-engine-ab/`), using real locally vendored PixiJS + GSAP and Playwright benchmarks:

1. **Sample 1 (Business mechanism — synthetic reproduction of Prototype B in [lightweight-information-scene-engine.md](../research/lightweight-information-scene-engine.md)):**
   - Persistent `Manufacturer → Distributor → Retail/E-commerce → Customer` operating world, shared capital pool & warehouse, 8 narrative beats with camera choreography + seek/reverse, and 30-day two-SKU conservation experiment (`A=100, B=50` demand vs. `200/30` and `100/50` supply).
   - **A/B arms:** Same `model.js`, comparing **Arm A (SVG + HTML + lightweight native timeline)** vs. **Arm B (real local PixiJS + GSAP)**.
2. **Sample 2 (Non-business spatio-temporal & counterfactual — Four Crossings of the Chishui River / 四渡赤水沙盘推演, Jan–May 1935):**
   - Imhof-inspired cartographic terrain (Chishui River, Wujiang River, Jinsha River, Loushan Pass, Zunyi, Tucheng, Zhaxi, Maotai, Guiyang, Kunming), 8 historical campaign beats with persistent troop identities (Central Red Army, decoy 9th Corps, Sichuan/Guizhou/Central/Yunnan armies), dynamic movement trails, camera pan/zoom, and interactive counterfactual sandbox (e.g., *Direct Yangtze Crossing at Tucheng* vs. *No Guiyang Feint* vs. *Historical Maneuver*, explicitly labeled Historical Fact vs. Illustrative Pedagogical Rule).
   - **A/B arms:** Same `model.js` + cartographic data, comparing **Arm A (SVG Imhof Cartography + HTML + native timeline)** vs. **Arm B (real local PixiJS + GSAP terrain/trails/particles/camera)**.

Compare both pairs on: (1) hard-gate model & state-restoration parity, (2) real engine initialization & zero-error Playwright checks, (3) desktop & mobile visual craft via side-by-side screenshots, (4) frame-time p50/p95 & scale behavior, and (5) authored LOC & modification resilience.

## 7. Empirical Sandbox Calibration Findings (2026-12-07)

Both cross-domain experiments were executed in headless Chromium (Playwright 1.51.1, SwiftShader WebGL) with **real locally vendored `PixiJS 7.4.3` (456 KB) + `GSAP 3.12.5` (72 KB)** under `experiments/scene-engine-ab/`:

- **Hard gates passed 100%:** Zero page/console/network errors, zero desktop (1400×900) or mobile (390×844) overflow, exact `sample1ParityMatch: true` and `sample2ParityMatch: true` across beats and counterfactuals, `restorePassed: true` on all 4 arms, and `conservedAll30Days: true` on Sample 1.
- **Visual attribution confirmed:** Side-by-side desktop and mobile screenshots look virtually identical in craft between Arm A (SVG) and Arm B (PixiJS) because visual quality came from shared `FT Editorial` / `Imhof Atlas` tokens and the `Scene Contract`, not from WebGL.
- **Decoupling GSAP from PixiJS:** Cinematic camera choreography, easing, and timeline scrubbing/reverse come primarily from **GSAP (72 KB)**, which directly animates SVG/HTML without needing PixiJS. Meanwhile SVG retains crisp zoom typography and native DOM hit-testing/accessibility.
- **Measured scaling inflection (`50 → 250 → 800` concurrent moving objects):**
  - At `50–250` objects: SVG outperformed software-WebGL PixiJS on both frame time (`16.7–33.3 ms` vs `33.3–40.2 ms`) and cold load (`72–116 ms` vs `134–156 ms`), with `0 KB` vendor overhead.
  - At `800` objects: SVG frame time degraded sharply (`16.7 → 33.4 ms` in Sample 1; `33.3 → 50.0 ms` / 20 FPS in Sample 2), while PixiJS remained nearly flat (`33.3 → 34.3 ms` and `40.2 → 41.6 ms`, overtaking SVG on Sample 2).
- **Routing rule calibrated:** Default M4 to **Tier 1a (`SVG + HTML`)** or **Tier 1b (`SVG + GSAP`)** for `<= 250` concurrent moving objects; escalate to **Tier 2 (`PixiJS + GSAP`)** only when concurrent moving entities exceed `250`, continuous dense particle/agent simulation is required, or 2.5D/GPU compositing is needed.
