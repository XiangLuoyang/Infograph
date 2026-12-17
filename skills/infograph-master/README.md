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
Install global links with `npm run install:local` from the repository root, or invoke any of the 11 tools directly:
- `infograph-cli <tool> [args...]`
- `node skills/infograph-master/scripts/<tool>.mjs [args...]`
- `node scripts/<tool>.mjs [args...]`

Tools: `theme-pack`, `recommend-charts`, `render-chart`, `assemble-report`, `check-report`, `check-flowchart`, `generate-metaphor-plate`, `calibrate-metaphor-plates`, `check-metaphor`, `route-scene`, `check-scene`.

## Archived Legacy Layers (Do Not Load for Standard Route A1–A4 Work)
- `engine/` and [references/enterprise-routes.md](references/enterprise-routes.md) (`Route B`, `QD01–QD05`, `scripts/infograph.mjs start-workflow`) are preserved for formal SHA-256 execution receipts, multi-page regression locks, and shared utilities (e.g. `engine/studio-contrast.mjs` used by `check-report.mjs`).
- `benchmark/` contains the synthetic/real-case evaluation harnesses and blinded review tooling (`benchmark/PROTOCOL.md`).
