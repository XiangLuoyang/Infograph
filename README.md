# Infograph
### Full-spectrum visual representation research & HTML gallery · 全领域可视化图形语言研究

**Infograph** consolidates reusable knowledge, design principles, chart/diagram vocabulary, interactive HTML demos and visual assets. It is **not limited to statistical charts**: industrial exploded views, engineering drawings, flow/systems modeling, geospatial views and scientific imagery all belong to its intended research scope.

> **Current maturity: research baseline / 研究性资源库。** 24 families and 630 named catalog entries are searchable, but domain breadth remains **incomplete** and only 185 entries have direct name evidence from consulted source directories. This is not a 630-component rendering library.

## V2.0.0 — Open Source Production Release / 开源生产版

**Infograph V2.0** transitions from a research/contract candidate into a streamlined, cross-domain visual production system built around **Route A1–A4 + layout-agnostic Playwright QA gates**:

- **Phase 0 Five-Mode Intake (M1–M5)** with automatic evidence-gated routing and `-51.5%` leaner `SKILL.md` routing overhead.
- **Route A1 (Dashboards & Reports)**: 10 WCAG-verified Iconic Visual Worlds (`theme-pack.mjs`), anti-bar-chart-gravity & cross-route recommender (`recommend-charts.mjs`, 82 shapes + `--csv`/`--intent`/`--family`), 82 zero-dependency publication charts (`chart-craft.mjs`, all 24/24 catalog families + `--exploded-3d` offline 3D assembly), and synchronized interaction primitives (`interaction-craft.mjs`).
- **Route A2 (Flowcharts & Architecture)**: Deterministic `ProcessIR` compiler (`flowchart-compiler.mjs`) with 6 native SVG visual grammars, 4 connector geometries, 5 swimlane layouts, and mobile Step-Flow fallback.
- **Route A3 (Visual Metaphors)**: VMI P1–P3 mechanism brain + Track B1/B2 orthographic clean-plate + `<canvas>` compositing + `check-metaphor.mjs`.
- **Route A4 (Dynamic Spatial Scenes & Simulations)**: Deterministic tier router (`route-scene.mjs`), "Spirit vs. Form" grammar (5 invariant laws, 4 visual gates, zero forced layout shell), pure JS `model.js` + Dual Clocks, and blocking `check-scene.mjs` + `check-report.mjs` gates.
- **Global CLI & Multi-Harness Sync**: `npm run install:local` links all three discoverable skills ([infograph-master](skills/infograph-master/SKILL.md), [narrative-design](skills/narrative-design/SKILL.md), [visual-metaphor-intelligence](skills/visual-metaphor-intelligence/SKILL.md)) and installs `~/.local/bin/infograph-cli`.
- **11-Case Adversarial Boundary Eval Suite**: [evals/boundary-suite/](evals/boundary-suite/README.md) (`node scripts/run-boundary-eval.mjs`) operationalizes all 11 canonical stress cases from `boundary-acceptance.md` for repeatable multi-model regression scoring.
- **Pluggable Domain Packs & Data Profiler (V2.2)**: [domain-packs/](domain-packs/README.md) adds offline projected geospatial cartography (`geospatial`: Equal Earth / Albers choropleths, area-proportional symbols, external GeoJSON) and `Mermaid`/`DOT`/`OpenAPI` → `ProcessIR` converters (`architecture`), paired with `infograph-cli profile-data` (automatic Simpson's Paradox & conservation pre-checks).
- **V1 Archive Separation**: Legacy `engine/`, `benchmark/`, and V1 enterprise contract references live under [archive/](archive/README.md) so `skills/infograph-master/` stays lean and noise-free.
- **Release Notes & Evidence**: [V2.0.0 Release Notes](docs/consolidation/V2.0-RELEASE-NOTES.md) · [Legacy V1.3 notes](docs/consolidation/V1.3-RELEASE-NOTES.md) · [Registry](skills/manifest.json).

## Browse / 快速入口

| Section | What is inside |
|---|---|
| **[Interactive workbench / 统一工作台](index.html)** | Unified offline hub: Catalog Recommender, Golden Six, Studios, Run Review & 15 HTML demos |
| **[Visual Representation Hub / 选型与全库](catalog/index.html)** | Unified 764-entry recommender + catalog (630 baseline + 134 net-new seeds + Golden Six) |
| **[Run Review Workbench / 人工审阅台](examples/run-review/index.html)** | Offline P3b inspector for CLI `run-dir` screenshots and `critique-submit` JSON export |
| **[Standard reporting / 日常标准化汇报](docs/EXPRESS-MODE.md)** | 4-step standardized-floor / varied-style reporting loop + one-command `check-report.mjs` browser QA |
| **[Professional types / 专业图型增量](catalog/extensions/index.html)** | Search 155 professional candidates across 18 disciplines (134 new exact-name candidates) |
| **[107-domain coverage map / 学科覆盖地图](docs/research/open-domain-coverage-map.md)** | 10 domain clusters; 18 seeded, 12 baseline-partial, 77 still unaudited |
| **[Agent Skills / Skills与引擎](docs/engineering/agent-skills-and-renderers.md)** | 20 researched Skill links, maturity caveats, and renderer selection |
| **[Domain → Skill / 领域对应技能](docs/engineering/domain-to-skill-routing.md)** | 18 domains, transferable skills and specialist gaps |
| **[Visual Atlas / 全领域图型目录](catalog/README.md)** | [Searchable HTML](catalog/visual_representation_atlas.html), [630-item JSON](catalog/visual_representation_atlas.json), Excel-friendly CSV exports |
| **[Design & research / 方法论](docs/INDEX.md)** | Five dimensions, visual grammar, domain coverage, use cases, design experiments |
| **[HTML examples / 可运行原型](examples/README.md)** | 15 standalone HTML files: dashboards, 3D maps, variants, interactive storytelling |
| **[Six Golden Types / 六个跨领域图型](examples/golden-six/index.html)** | Offline SVG views: exploded, circuit, geology, H–R, ATT&CK matrix, train timetable; semantic CI |
| **[SVG & PNG assets / 视觉素材](assets/README.md)** | 8 SVG diagrams and 4 PNG style studies |
| **[Migration & provenance](MIGRATION_MANIFEST.md)** | Original source mapping, exact-copy evidence, adaptation rules, excluded sensitive assets |
| **[Integrity & QA audit](QUALITY_AUDIT.md)** | 27/27 byte-matched assets, Markdown path checks and outstanding verification gates |

![Six map style overview](assets/diagrams/sea-six-style-overview.svg)

## Core design workflow

```text
Audience + Information Intent + Domain
         ↓
Objects / Relationships / Tasks / Evidence
         ↓
Basic visual encoding + domain-specific representation
         ↓
Layout / Material / Color / Projection / Interaction
         ↓
SVG | Canvas | D3 | ECharts | WebGL | Three.js
         ↓
Semantic QA + Visual QA + Interaction QA + Evidence audit
```

**Important distinction:** exploded view is a structural representation, isometric projection is a camera/projection convention, glass material is a rendering choice, and expand/explode animation is an interaction mode. They can be combined, but should not be counted as four independent chart types.

## Golden Six progress

Six source-backed, dependency-free SVG prototype renderers are now available in [Golden Six](examples/golden-six/README.md). This phase advances professional **definitions, minimal semantic constraints, interactions and executable smoke checks**. The [Chromium CI acceptance run #45040682399](https://github.com/XiangLuoyang/Infograph/actions/runs/45040682399) passed on the final renderer revision. It **does not** establish industry-standard compliance or human-expert visual approval. See the [evidence dossier](docs/research/golden-six-evidence.md) and [API](docs/engineering/golden-six-api.md).

## Current inventory

- **17** adapted research and methodology documents
- **15** byte-identical migrated HTML demos plus **2** new directory viewers (`index.html`, `catalog/extensions/index.html`)
- **8** byte-identical SVG diagrams
- **4** byte-identical PNG style studies
- **630** named V0.1 baseline entries across **24** provisional families; **155** second-round discipline seeds across 18 domains (**134** do not exact-match the baseline; **not** 134 verified independent new graph grammars)
- **20** linked Agent Skills with maturity/use-case notes and a proposed HTML visual-routing contract
- **107** registered research domains in 10 clusters; 18 seeded, 12 legacy-partial, and 77 not yet audited
- **1** brand-specific original HTML intentionally withheld from this public repo pending content review

## Quality / publication boundaries

- No false completeness claims: see [initial breadth audit](docs/research/full-spectrum-breadth-audit.md) and [second-round domain expansion](docs/research/cross-domain-expansion-2026-11-22.md).
- All dashboard metrics and operating examples are illustrative/synthetic; *do not infer actual company performance*.
- 3D renderers may use approximate geometry, procedural textures, or simplified territory shapes rather than real DEM/satellite assets.
- Demos may be exploratory and have **not been individually browser-regression-tested after migration**.
- Source Nebula knowledge base is private and was **not modified or deleted** during this extraction.
- No third-party installed Skills are bundled without license review. This repository is licensed under the **GNU General Public License v3.0**; see [LICENSE](LICENSE) for details.

## Next steps

Complete missing discipline coverage → normalize canonical graph types vs. variants/modifiers → add authoritative examples and verification levels → create portable reusable HTML components → run browser QA and maintain a tested gallery.

Created from a curated extraction on **2026-11-22**; cross-domain research and skills shortlist expanded on the same date.

## License

Copyright (C) 2026 XiangLuoyang. Licensed under the [GNU General Public License v3.0](LICENSE) (`GPL-3.0-only`).
