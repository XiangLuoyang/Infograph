# Scene Engine Controlled A/B Sandbox (2026-12-07)

Isolated cross-domain calibration experiment comparing **Arm A (SVG + HTML + Native)** vs. **Arm B (Real local PixiJS 7.4.3 WebGL + GSAP 3.12.5)** across two domains sharing pure JS `model.js` kernels and `window.__SCENE_INSPECT__`:

- `sample1-channel/` — Synthetic Channel Operating World (Prototype B reproduction: 8 beats, 30-day two-SKU conservation, R0/R1/R2 boundaries) + `channel-landscape.html` (Micro/Macro Data-as-Geometry proof across Dark Instrument, Frostpunk Thermal, and Archival Fisk/Minard Copperplate lenses)
- `sample2-chishui/` — Four Crossings of the Chishui River / 四渡赤水沙盘推演 (1935 Imhof cartography: 8 historical chapters + 2 counterfactual scenarios) + `spatial-stage.html` (WGS84 shaded-relief terrain + smooth Frostpunk thermal contours + inline vector pulses)

## Reproducing Locally (Zero Root Dependency Changes)

Third-party minified vendor files are intentionally excluded from git (`experiments/scene-engine-ab/vendor/` is gitignored). Fetch pinned versions locally before running Arm B or `benchmark.mjs`:

```bash
mkdir -p experiments/scene-engine-ab/vendor
curl -fsSL https://cdn.jsdelivr.net/npm/pixi.js@7.4.3/dist/pixi.min.js -o experiments/scene-engine-ab/vendor/pixi.min.js
curl -fsSL https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js -o experiments/scene-engine-ab/vendor/gsap.min.js
node experiments/scene-engine-ab/benchmark.mjs
```

Benchmark JSON and desktop/mobile screenshots write to `qa-output/scene-engine-ab/`.
