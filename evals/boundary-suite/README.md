# Infograph V2 — 15-Case Adversarial Boundary Evaluation Suite

This suite operationalizes the 11 canonical adversarial stress boundaries in [boundary-acceptance.md](../../skills/infograph-master/references/boundary-acceptance.md) (`B01–B11`) plus 4 V2.1–V2.3 domain/multi-modal boundary cases (`B12` geospatial normalization, `B13` Mermaid-to-ProcessIR, `B14` dual-width responsive single-source reports, `B15` `IgStateBus` cross-modal linkage) into a repeatable, model-agnostic regression benchmark.

## Quick Start

### 1. Inspect all 15 canonical stress cases
```sh
node scripts/run-boundary-eval.mjs --list
```

### 2. Initialize a multi-model evaluation workspace
```sh
node scripts/run-boundary-eval.mjs --init-run qa-output/eval-2026-12 \
  --models gemini-4-neon,claude-sonnet-4,minimax-m2 \
  --arms baseline,infograph
```
This creates `<run-dir>/<model>/<arm>/<caseId>/prompt.md` for every selected cell. Run each model/arm in a fresh isolated context and save its generated HTML output as `index.html` (plus optional `ir.json` for `B03-peer-review-loop`) inside that cell folder.

### 3. Score all runs objectively & generate a comparison scorecard
```sh
# Full Playwright + Scene + Metaphor + Flowchart + Semantic Boundary scoring:
node scripts/run-boundary-eval.mjs --score qa-output/eval-2026-12 --out qa-output/eval-2026-12/scorecard

# Fast static-only scoring (no Chromium required — semantic boundaries + metaphor + flowchart IR):
node scripts/run-boundary-eval.mjs --score qa-output/eval-2026-12 --static-only --out qa-output/eval-2026-12/scorecard
```

Outputs:
- `scorecard.json` — per-cell gate breakdown, blocking/warning counts, semantic check pass/fail, and model×arm aggregates.
- `scorecard.md` — Markdown comparison matrix showing pass rates, blocking defect counts, Infograph vs. Baseline deltas, and boundary-category breakdown.

## What Is Automated vs. Human-Judged
- **Automated**: `check-report.mjs` (layout, overflow, SVG collisions, contrast, static visibility, `word-report-collapse`), `check-scene.mjs` (dual clocks, `snapshot`/`restore`, `invariants`, `stageTop <= 480px`), `check-metaphor.mjs` (Track A/B craft linter), `check-flowchart.mjs` (`ProcessIR` geometry/loop audit when `ir.json` is supplied), and per-case **semantic boundary checks** (Simpson's Paradox headline inversion, causal-metaphor refusal, `R0/R2` separation, forbidden fake sliders/mediation formulas).
- **Human / Blinded Judge (`humanRubric`)**: Aesthetic originality, subject-native visual craft, and reader comprehension remain outside automated scoring and are recorded separately using each case's `humanRubric`.
