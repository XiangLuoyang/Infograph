# Information Scene Engine — lightweight Web runtime option

> **Public research extract · 2026-12-07 · PARKED / OPTIONAL / UNVERIFIED.** This is a technology watch item, not an approved roadmap milestone, new Skill, dependency, or release claim. Public examples below are anonymized or synthetic. No internal operating reports, real business metrics, or private screenshots are included.

## 1. Research question and decision

HTML replacing PPT may be a transitional file-format change; interactive, exploratory and simulation-driven information expression is the more durable hypothesis. Borrow game-engine concepts (persistent scene, scene graph, camera, timeline, state and reusable objects) without adopting an entire game engine. The target is an **Information Scene Engine** as an optional rendering/runtime route, not a new general-purpose game engine or a replacement for Infograph's core.

The value proposition is **complexity management and reproducibility**, not prettier output. The user's review of the first prototype was that its attractiveness could be explained by the base model's design and coding ability. That observation is the central unresolved attribution question. A good-looking demo alone cannot establish an engine advantage.

Related prior work: [Business mechanism workbench](channel-business-mechanism-workbench.md), [map/simulation layering](map-simulation-layering.md), [research map](research-map.md), [five-dimensional design grammar](../foundations/five-dimension-design-grammar.md), [HTML acceptance](../engineering/html-dashboard-generation-qa.md). Preserve P0 business/data correctness → P1 interaction correctness → P2 complexity → P3 aesthetics.

## 2. Candidate technologies and boundaries

| Technology | Role | Selection boundary |
|---|---|---|
| [PixiJS](https://pixijs.com/) | 2D GPU-backed scene graph, containers, graphics, textures, filters and pointer interactions | Candidate for dense dynamic scenes; unnecessary for ordinary charts |
| [GSAP](https://gsap.com/) | Timelines, camera choreography, synchronized tweens, seek/reverse | Can also be used with HTML/SVG independently |
| HTML/CSS/SVG | Accessible text, precise charts/tables, controls, evidence and export | Default for standard reporting and static presentation |
| Plain JavaScript / optional Canvas 2D | Independent business state and baseline renderer | Control arm; not evidence of GPU or third-party timeline execution |
| [Phaser](https://phaser.io/) | Full browser game loop, scenes, cameras and input | Reserve for genuinely complex simulation; avoid adding game subsystems by default |
| [Rive](https://rive.app/) / [Konva](https://konvajs.org/) | Interactive vector state assets / 2D scene and manipulation | Consider for specific visual metaphor or editor tasks |
| [Three.js](https://threejs.org/) / [LittleJS](https://killedbyapixel.github.io/LittleJS/) | True 3D / minimal game runtime | Only when spatial semantics or deployment constraints justify it |

Unity/Unreal/Godot are not the default: their broader game runtime and deployment overhead are usually unnecessary for report delivery. These are qualitative technology-fit judgments, not comparative benchmark results. Review official docs, bundle sizes and licenses at adoption time. Prototype versions are historical pins, not recommendations to use those versions in production.

## 3. Proposed architecture (not implemented as an Infograph module)

```text
Business evidence + model (immutable baseline, rules, scenario, time)
             |
Narrative intent / attention / layout (existing Infograph responsibilities)
             |
Scene specification (objects with stable IDs, relationships, layers,
                    camera targets, timeline cues, state bindings)
             |
   +---------+----------+
   |                    |
PixiJS scene adapter   HTML/SVG adapter (text, tables, evidence, controls)
   |                    |
   +--- GSAP optional timeline / camera choreography
             |
Browser delivery + explicit static fallback + acceptance evidence
```

Business calculations stay outside the renderer. Renderers consume derived state; animations must not mutate business truth. Separate simulation clock (deterministic discrete steps) from narrative clock (presentation playback). A seek/reverse operation must restore the correct scenario state, not just move pixels. Retain R0 deterministic rules / R1 conditional dynamic rules / R2 behavioral hypotheses from the workbench; a particle path is not empirical causal evidence. Preserve accessibility, reduced motion, keyboard interaction and a readable static/export representation. Use scene/camera/prefab ideas only where they improve the reader's task.

## 4. Two exploratory prototypes (2026-12-07)

The following records summarize actual prototype source inspection and prior reported checks. They are not independent review, a reproducible benchmark, or assets checked into this repository.

| | A — channel portfolio reconstruction | B — regional channel operating-world prototype |
|---|---|---|
| Input | Synthetic 24-month channel dashboard, 39 fictional channels, original calculation logic retained according to prior review | Existing private operating-analysis narrative; public description is generalized; explicit scenario assumptions |
| Output | Six scenes: overview, historical playback, portfolio, channel inspection, planning, evidence | One persistent world, eight narrative beats: overview, demand shock, cost/investment, stock mismatch, returns, coordination, operating advice, pilot |
| Interactions | 2.5D buildings, zoom/pan/reset, pick, historical playback, parameter-controlled budget gate and growth scenario | Shared objects, camera focus, particles/flows, timeline seek/pause/reverse, object inspection, 30-day two-SKU experiment, efficiency-gain sharing |
| Source-inspected implementation | `PIXI.Application/Container/Graphics/Text`, `gsap.to`/killTweensOf optional online adapter; native Canvas 2D fallback | `PIXI.Application/Container/Graphics/Text`, persistent viewport/world, `gsap.timeline` with eight 4-second chapters, `gsap.to` for 30-day replay; no native Canvas 2D animation substitute |
| Versions | PixiJS 7.4.3 + GSAP 3.12.5, CDN loading | Same pinned versions, CDN mirrors and manual library import |
| HTML size | 65,076 bytes excluding external libraries | 40,332 bytes excluding external libraries |
| Evidence | Prior reported offline functional checks; original data/metrics reconciliation and mobile checks, not rerun here | Prior reported model, navigation, controls and mobile checks, not rerun here; static preview is not engine-rendered evidence |
| Critical limitation | Actual PixiJS/GSAP path not verified because dependencies could not be loaded; offline Canvas result cannot establish engine value | Real libraries could not be loaded in authoring environment; dynamic engine path remains unverified, offline preview only |
| Interpretation | Demonstrated scene-based design, not third-party runtime advantage | Stronger experimental design for engine responsibilities, still no proof of comparative value |

Original private-session filenames: `channel-simulation-demo.html` and `thailand-engine-demo.html`. They are provenance identifiers only, not links to repository files. Do not publish the private source or images. A public reproduction should use fully synthetic objects, names, data and scenarios.

### Reproduction brief for B (synthetic, not a business prediction)

Model a manufacturer → distributor → retail / e-commerce → customer network with a shared capital pool, warehouse and profit view. Story transitions keep object identities stable. A policy/demand shock reduces assumed demand; fixed-cost coverage and inventory respond only through explicit model rules. A two-SKU experiment uses demand A=100, B=50 and initial supply A=200, B=30; compare to supply A=100, B=50. Calculate served demand = min(supply, demand), residual stock = max(0, supply − demand), unmet demand = max(0, demand − supply). The two plans are not equal-budget alternatives unless prices and a budget constraint are supplied. For a 30-day replay specify daily demand and receipt schedule, conservation and reset behavior; do not invent historical daily observations. An independent gain-sharing exercise uses a hypothetical capital base and incremental operating profit, varying the share without claiming that efficiency gains are empirically guaranteed. All synthetic parameters, formula definitions and model limitations must be visible.

## 5. When to route to this runtime

Use conventional HTML/SVG/chart libraries if the goal is precise comparison, table lookup, monitoring, static narrative, printable delivery, or a few independent interactions. Consider the optional scene runtime only if persistent space, stable object identity, camera continuity, simultaneous motion, time evolution, multi-object dependencies or a counterfactual experiment materially improves understanding. A diagram that can be expressed more clearly as a conventional chart should stay a conventional chart. Treat visual metaphor as a separate semantic decision; do not use 3D/particles to bypass VMI selection or evidence rules.

## 6. Adoption gate — controlled A/B experiment (proposed, not executed)

Hold data, narrative, visual design, object positions, target devices, browser, interaction requirements and generation model/prompt budget constant. Build A: native Canvas/HTML/SVG; B: PixiJS + GSAP. Test each against the same explicit reference behavior; no silent fallback counted as success. Use a synthetic reproduction of B and scale visible objects/edges/active animations (e.g., 50/250/1,000 objects, matched workloads, proposed levels).

| Dimension | Measurement |
|---|---|
| Business and semantic equivalence (hard gate) | Same deterministic results, conserved inventory, identical inputs and scenario outputs; no fabricated causality |
| Interaction (hard gate) | Real engine initialization/version and renderer evidence; object pick, pan/zoom, scene seek/reverse, reset, state restoration, keyboard and mobile parity |
| Performance | Cold/warm startup, transferred bytes and bundle size, p50/p95 frame time, long tasks, memory on matched desktop/mobile; record device and renderer |
| AI engineering cost | Actual wall time, attempts, tool/token usage where available, authored LOC excluding vendor code, failed tests and repairs; repeat on multiple runs |
| Change resilience | Add an actor, reroute flow, insert a historical event, reorder narrative; compare diff, regressions and time to revalidate |
| Reader value | Blind comprehension tasks, time to correct answer, decision error and feedback; same visuals, no renderer-brand cues |
| Delivery | Offline/self-contained bundling, version and license review, dependency integrity/CSP, blocked CDN behavior, print/export, reduced motion |

Before running, pre-register thresholds and number of repeated runs, target devices and acceptance cases. Pass business and interaction gates first. Only consider adoption if the measured improvement in performance, maintainability or comprehension is meaningful after dependency/deployment costs. Record actual engine runtime and failure evidence; distinguish source present from executed behavior. If native techniques remain cheaper and adequate, retain them. No test results or threshold success is asserted here.

## 7. Roadmap disposition

**Parked / research backlog.** Do not add packages, runtime adapters, schemas, manifest changes, mandatory renderers, or release gates now. No change to the existing Skill or core workflow. If a future real use case crosses the complexity threshold, first run the matched experiment and review the results independently. Possible outcome: an opt-in renderer adapter, not an Information Scene Engine rewrite. A separate approved engineering proposal is required before integration.

The enduring asset is the media-independent narrative → attention → layout workflow, chart/representation library, evidence and production QA. The runtime is replaceable.

## 8. Sandbox A/B Calibration Addendum (2026-12-07)

Following the adoption gate in Section 6, an isolated cross-domain sandbox (`experiments/scene-engine-ab/`) executed controlled A/B runs in Playwright Chromium with locally vendored **PixiJS 7.4.3 (WebGL) + GSAP 3.12.5** (zero CDN dependency, no silent fallback) across two domains sharing pure JS `model.js` kernels and `window.__SCENE_INSPECT__`:
1. **Sample 1 (Synthetic Channel Operating World B):** 8 beats, 30-day two-SKU conservation, gain-sharing.
2. **Sample 2 (Non-business — Four Crossings of the Chishui River / 四渡赤水沙盘推演):** 8 historical campaign chapters + 2 counterfactual scenarios on Imhof cartography.

**Observed outcomes (headless Chromium / SwiftShader WebGL):**
- **Equivalence & QA gates:** 100% parity between SVG and PixiJS+GSAP arms (`0` errors, `0` desktop/mobile overflow, exact state restoration on seek/reverse, verified `PixiJS 7.4.3 WebGL` + `GSAP 3.12.5` runtime).
- **Attribution resolved:** Static and normal-density visual quality came from the shared visual world and `Scene Contract`, not PixiJS. Smooth camera/timeline scrubbing came from **GSAP (72 KB)**, which can drive SVG directly without PixiJS (456 KB).
- **Measured scaling crossover:** SVG beat or matched PixiJS at `50` and `250` concurrent moving particles (`16.7–33.3 ms` p50 vs `33.3–40.2 ms`) with `0 KB` vendor payload; at `800` particles SVG degraded sharply (`33.4–50.0 ms`, dropping to 20 FPS on Sample 2) while PixiJS stayed nearly flat (`34.3–41.6 ms`, +3% slope).
- **Updated disposition:** Retain core zero-dependency hygiene (`package.json` unchanged). Adopt the renderer-agnostic **M4 Scene Contract** + deterministic CLI router (`scripts/route-scene.mjs`, see [Universal Visual Blueprint](../architecture/universal-visual-blueprint.md)), defaulting to SVG/HTML (+ optional GSAP for scrub timelines) and reserving PixiJS strictly for `> 250` concurrent moving entities or 2.5D/GPU-heavy scenes.
