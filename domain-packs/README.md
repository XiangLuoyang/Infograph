# Infograph Domain Packs (`domain-packs/`)

Domain Packs extend Infograph into specialized disciplines **without bloating `skills/infograph-master/SKILL.md`** or cramming hundreds of shallow prototype charts into `chart-craft.mjs`.

## Standard 4-Asset Contract
Every pack under `domain-packs/<id>/` implements:
1. **`grammar.md`** (≤ 1 page): The non-negotiable domain laws that must never be violated (e.g., choropleth normalization, area-proportional symbols, topology cycle preservation).
2. **`adapter.mjs`**: Zero-dependency input/rendering adapter accepting real domain formats (`GeoJSON`, `Mermaid`, `DOT`, `OpenAPI`, etc.) and emitting Visual-World-styled SVG or `ProcessIR` JSON.
3. **`checker.mjs`**: Deterministic domain semantic gate returning `{ status, blockingCount, warningCount, blocking, warnings }`.
4. **`fixtures/`**: Canonical valid and adversarial test cases.

## Registered Packs (V2.2)
- **`geospatial`** (`domain-packs/geospatial/`): Offline Equal Earth / Mercator / Albers projections, simplified offline World & China regional basemaps, external GeoJSON ingestion, true `choropleth-map` & area-proportional `proportional-symbol-map`, plus cartographic normalization checker.
- **`architecture`** (`domain-packs/architecture/`): Deterministic `Mermaid` flowchart, Graphviz `DOT`, and `OpenAPI 3.x` → `ProcessIR` converters wired into `flowchart-compiler.mjs`, plus topology integrity checker.
- Companion tabular intake CLI: `scripts/profile-data.mjs` (`.csv`/`.tsv`/`.json` profiling + automatic Simpson's Paradox reversal & conservation pre-check).
