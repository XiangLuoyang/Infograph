# Infograph Master V2.0

Open [SKILL.md](SKILL.md) as the single production entry point with the full repository accessible (do not copy `SKILL.md` in isolation).

## Active V2.0 Production Core
- **Phase 0 Five-Mode Intake**: [references/content-decomposition.md](references/content-decomposition.md) (evidence-gated M1–M5 scan; optional external `brief-director` handoff supported without being required).
- **Route A1 (Dashboards & Reports)**: [references/standard-reporting.md](references/standard-reporting.md) + [references/interaction-craft.md](references/interaction-craft.md) (`theme-pack`, `recommend-charts`, `render-chart`, `assemble-report`, `check-report`).
- **Route A2 (Flowcharts & Architecture)**: [references/flowchart-craft.md](references/flowchart-craft.md) (`check-flowchart`).
- **Route A3 (Visual Metaphors & Physical Cutaways)**: [references/metaphor-craft.md](references/metaphor-craft.md) + [visual-metaphor-intelligence/GUIDE.md](visual-metaphor-intelligence/GUIDE.md) (`generate-metaphor-plate`, `calibrate-metaphor-plates`, `check-metaphor`).
- **Route A4 (Dynamic Scenes & Simulations)**: [references/scene-contract.md](references/scene-contract.md) (`route-scene`, `check-scene`, `check-report`).
- **Acceptance & Adversarial Boundaries**: [references/acceptance.md](references/acceptance.md), [references/design-principles.md](references/design-principles.md), and [references/boundary-acceptance.md](references/boundary-acceptance.md).

## CLI Invocation (Equivalent Anywhere)
Install global links with `npm run install:local` from the repository root, or invoke any of the 15 tools directly:
- `infograph-cli <tool> [args...]`
- `node skills/infograph-master/scripts/<tool>.mjs [args...]`
- `node scripts/<tool>.mjs [args...]`

Tools: `theme-pack`, `profile-data`, `recommend-charts`, `render-chart`, `assemble-report`, `export-artifact`, `check-report`, `check-flowchart`, `generate-metaphor-plate`, `calibrate-metaphor-plates`, `check-metaphor`, `route-scene`, `scaffold-scene`, `vendor-sync`, `check-scene`.

## Pluggable Domain Packs & Evaluation Layers (Outside Active Skill Surface)
- **Domain Packs** (`repo:domain-packs/`): Opt-in specialized discipline packs (`geospatial` offline Equal Earth / Albers choropleth & area-proportional symbol maps + GeoJSON; `architecture` Mermaid / DOT / OpenAPI → `ProcessIR` converters) with zero cold-start prompt bloat.
- **Archived V1 Enterprise Layer** (`repo:archive/engine/`, `repo:archive/references/`, `repo:archive/benchmark/`): extracted out of `skills/infograph-master/` to keep the active production skill lean and noise-free. See [references/enterprise-routes.md](references/enterprise-routes.md) only when formal SHA-256 receipts or `QD01–QD05` contract audits are explicitly requested.
- **V2 11-Case Adversarial Eval Suite**: `repo:evals/boundary-suite/` (`node scripts/run-boundary-eval.mjs`).
