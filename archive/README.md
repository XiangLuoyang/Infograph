# Infograph V1 Archived Layer (`archive/`)

This directory holds the **archived V1 research, enterprise governance, and legacy benchmark layers** extracted from `skills/infograph-master/` in V2.0 so the active production skill stays lean and noise-free for Agent hosts.

## Contents
- `archive/engine/` — V1 SHA-256 contract validators, specialist compilers (`QD01–QD05`), reference WebGL/raster renderers, and legacy studio QA runners. (Shared WCAG contrast math was extracted to `scripts/lib/contrast.mjs` so active V2 `scripts/check-report.mjs` has zero runtime coupling to `archive/`.)
- `archive/references/` — V1 Route B / enterprise contract specs, legacy `modes.md` / `router.md` / `context-guide.md`, and provenance indexes (`context-index.json`, `knowledge-units.json`, `execution-gates.json`, `critique-rubric.json`).
- `archive/benchmark/` — V1 synthetic & real-case evaluation harnesses (`REAL-001`–`REAL-004`, `business-validation/`, `PROTOCOL.md`). For the active V2 11-case adversarial stress evaluation suite, see `evals/boundary-suite/`.

## When to Use
Do **not** load files in `archive/` for standard V2 Route A1–A4 production tasks. Only consult `skills/infograph-master/references/enterprise-routes.md` when a user explicitly requests formal SHA-256 execution receipts (`scripts/infograph.mjs start-workflow`) or multi-page `QD01–QD05` contract audits.
