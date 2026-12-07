# Six Spatial Visualization Benchmarks — First-Principles Reverse Engineering

> **Visual craft reference · 2026-12-08 · BENCHMARK CANON.** Archives the six historical and contemporary spatial visualization benchmarks selected during the Post-Office medium investigation, reverse-engineers *why* they achieve genuine visual gravity ("神似"), and documents the honest post-mortem of why superficial dark-mode 2.5D prototypes fail to reach them.
>
> **Provenance & usage notice:** Images 3 and 4 are public-domain archival reproductions (Wikimedia Commons). Images 1, 2, 5, and 6 are third-party research study references (official game UI / NASA JPL public domain / Kiln & UCL / Uber deck.gl) kept solely for internal design grammar analysis; inclusion does not imply endorsement or affiliation.

---

## 1. The Six Selected Benchmarks

### 1.1 Frostpunk 2 — Terrain-Conforming Thermal Field & Etched Micro-UI
![Frostpunk 2 thermal district overlay](../../assets/benchmarks/spatial-six/01-frostpunk2-thermal-lens.jpg)
- **What carries the image:** Real sculpted topography and irregular district footprints painted directly with a 6-step mineral thermal scale (`WARM → FREEZING`), populated by hundreds of tiny moving worker specks and crisp dashed district contours.
- **Why Chrome disappears:** Top rail is a razor-thin telemetry line; on-world `+ / -` regulators are tiny (`~24px`) monochrome etched rings rather than banner pills; one monumental bottom verdict line anchors attention.

### 1.2 NASA Eyes on the Earth — Full-Bleed Real-Scale Telemetry & Single-Line Lens Rail
![NASA Eyes on the Earth real-time temperature lens](../../assets/benchmarks/spatial-six/02-nasa-eyes-earth-lens.png)
- **What carries the image:** Real NASA AIRS satellite radiometry pixels draped directly over Earth's geometry (even preserving the real orbital scan swath gap) — unretouched scientific honesty creates immediate authority.
- **Why Chrome disappears:** Bottom edge is one whisper-quiet horizontal lens switcher (`Visible Earth | Air Temperature | Carbon Dioxide | Precipitation | Sea Level ... | LIVE`); zero cards, zero sidebars.

### 1.3 Charles Joseph Minard (1869) — *Carte Figurative* (Napoleon's Russian Campaign)
![Minard 1869 Napoleon Russian Campaign](../../assets/benchmarks/spatial-six/03-minard-1869-napoleon.png)
- **What carries the image:** **Data IS the geometry.** Six variables (geography, troop attrition via ribbon width `1mm = 10,000 men`, advance vs. retreat polarity, river crossings, dates, and vertically aligned winter temperatures) occupy one austere two-color sheet.
- **Why Chrome disappears:** Zero decorative shapes; if you delete the quantitative data, *nothing remains on the page*.

### 1.4 Harold Fisk (1944) — *Ancient Courses of the Mississippi River Meander Belt*
![Harold Fisk 1944 Mississippi River Meander Belt](../../assets/benchmarks/spatial-six/04-fisk-1944-mississippi.jpg)
- **What carries the image:** **Time turned into geological strata.** Twenty historical river stages braid across a densely surveyed topographic grid (thousands of micro-labels, banklines, survey ticks, oxbow scars) in muted mineral inks.
- **Why Chrome disappears:** The legend and title block sit neatly inside fine engraved ruled boxes in the quiet western margin; 90%+ of the plate is pure micro/macro cartographic texture.

### 1.5 Shipmap.org (Kiln × UCL) — Emergent Global Fleet Flow
![Shipmap.org global commercial fleet visualization](../../assets/benchmarks/spatial-six/05-shipmap-global-fleet.png)
- **What carries the image:** Tens of thousands of real vessel positions collectively sculpt Earth's maritime arteries over a dark bathymetric relief — no manually drawn "arrows between boxes"; the **aggregate particle density IS the trade network**.
- **Why Chrome disappears:** One 1-line live counter strip at the top (`CARBON CO2 | Containers | Dry | Liquids | Gas | Vehicles`), three dropdown lens toggles top-right, one full-width `Jan → Dec` scrubber at the bottom.

### 1.6 Deck.gl TripsLayer — 3D Urban Massing & Street-Level Luminous Trajectories
![Deck.gl 3D Manhattan buildings and luminous taxi trajectories](../../assets/benchmarks/spatial-six/06-deckgl-manhattan-trips.png)
- **What carries the image:** Real high-granularity scale — `3,900` extruded Manhattan buildings + `10,000` street-level cab traces in matte asphalt black and warm sodium-amber. No blurred cartoon halos; crisp architectural silhouettes carry depth.
- **Why Chrome disappears:** One compact, restrained metric readout card floating cleanly in empty upper-right negative space.

---

## 2. The "Kept vs. Rejected" Taste Boundary

During the visual curation round, the following categories were explicitly **rejected** while these six survived:

| Rejected Category | Examples Rejected | Why They Failed the Bar |
|---|---|---|
| Technical blogs with inline widgets | Bartosz Ciechanowski, Red Blob Games, Sam Rose | Still fundamentally **HTML-ized Word** (white-background prose with boxed widgets pasted in). |
| Cute / toy / doodle aesthetics | Mini Motorways, Nicky Case LOOPY, Into the Breach | Pastel/pixel/cartoon charm lowers perceived analytical gravity; feels like a toy, not an authoritative spatial world. |
| Heavy multi-panel game/app UI | Victoria 3, TensorFlow Playground | Multiple nested drawers, portraits, and form dropdowns recreate **BI dashboard / Excel** visual clutter. |
| Disguised 2.5D flowcharts | Our own Sample 1 `spatial-stage.html` (6 cubes) | Tilting 6 schematic boxes 30° into dark mode with glowing pills is still **PowerPoint SmartArt**, not a living spatial field. |

**The unbroken common denominator of all 6 kept benchmarks:**
Every single one renders a **real-scale, non-cartoon, high-density spatial world** with **scientific/editorial gravity**, where **macro order emerges immediately at 1 meter while micro-precision rewards inspection at 10 cm** (Tufte's *Micro/Macro Readings*).

---

## 3. Five Deep Laws Behind "神似" (Spirit, Not Superficial Skin)

Our first attempt at a "Spatial Stage" copied only the **surface skin** (dark background + top rail + bottom bar + blurred glow) and missed the **five structural laws** that actually make these six works extraordinary:

### Law 1 · Data *Generates* the Geometry (数据即几何，绝非“方块上贴数字标签”)
- **In all 6 benchmarks:** Delete the underlying dataset and the visual form collapses to nothing. Minard's ribbon width *is* army size; Fisk's braided polygons *are* 20 river epochs; Shipmap's glowing arteries *are* real ship coordinates; Deck.gl's amber lines *are* 10,000 real cab paths; Frostpunk 2's thermal strata *are* district survival states; NASA's globe skin *is* measured radiometry.
- **Anti-pattern:** Drawing 6 identical boxes (`mfg`, `warehouse`, `distributor`, `retail`, `ecom`, `customer`) and printing `成交 ≈78` as text on top of them.

### Law 2 · True Micro/Macro Density (远观宏阔态势，近看极密真实肌理)
- **In all 6 benchmarks:** Each frame contains **hundreds to tens of thousands of fine, non-repeating data-bearing micro-elements** — survey ticks, real coastlines, thousands of buildings/vessels/trips, dense topographic isolines, tiny worker figures, or fine calligraphic annotations.
- **Anti-pattern:** A sparse scene with 6 giant geometric primitives floating in vast empty dark space. Sparse schematic objects look cheap and empty the moment you look past the color palette.

### Law 3 · Conforming Fields & Emergent Flows (依附真实边界的连续场，而非模糊圆斑)
- **In all 6 benchmarks:** Thermal zones hug jagged district/terrain geometry (Frostpunk 2); flows emerge from real constrained paths (streets in Deck.gl, sea lanes in Shipmap, river valleys in Fisk).
- **Anti-pattern:** Dropping circular radial gradients behind arbitrary boxes, or scattering random jittering dots ("ants") along a single line.

### Law 4 · Dry, Etched, Mineral Precision (干爽克制的矿物/仪器美学，拒绝廉价霓虹发光)
- **In all 6 benchmarks:** Color palettes are deeply disciplined and low-glare:
  - *Archival light:* parchment + muted sage / ochre / terracotta / iron ink (Minard, Fisk).
  - *Deep instrument dark:* bathymetric navy / matte asphalt / petrol charcoal + **one** restrained luminous data hue (amber-gold in Deck.gl, incandescent pale yellow in Shipmap, oxidized copper vs. glacier cyan in Frostpunk 2).
- **Anti-pattern:** Heavy `feGaussianBlur` neon tubes combined with 4–5 saturated web-CSS rainbow colors (`#ff5b3e` + `#34d399` + `#48b8e8` + `#f2b144`) simultaneously.

### Law 5 · Whisper-Quiet Edge Chrome (边缘仪器标尺，绝不把硕大胶囊按钮盖在画面上)
- **In all 6 benchmarks:** Typography inside the scene is crisp, small (`9–11px`), and architecturally restrained. Controls stay pinned to razor-thin outer edges (`1px` borders, low-contrast text, zero fat rounded yellow pills sitting on top of the subject). Even Frostpunk 2's on-world `+ / -` markers are tiny, high-precision monochrome rings.

---

## 4. Honest Post-Mortem: Why Our First Business 2.5D Prototype Failed

Reviewing `experiments/scene-engine-ab/sample1-channel/spatial-stage.html` against the 5 laws above explains exactly why it achieved neither *神似* nor true *形似*:

1. **Schematic disguise:** Underneath the 30° isometric tilt, it was still a **7-node textbook flowchart** (`6` uniform cubes + `1` flat basin), not a high-density spatial world.
2. **Label-driven instead of geometry-driven:** Almost all meaning lived in text labels (`供给 230 件`, `履约 86.7%`, `成交 ≈78`) rather than emergent spatial form.
3. **Zero micro-layer:** Only 7 coarse entities existed — zero real micro-granularity (unlike 39+ distinct channels, individual store cohorts, SKU matrices, or real spatial territories).
4. **Loud chrome & rainbow palette:** Giant yellow/blue rounded pill buttons (`错配 200/30 ⇄ 点此切协同`, `触发需求冲击 (-30%)`) visually overpowered the stage itself, paired with 4 competing saturated CSS hues.
5. **Artificial blob overlay:** The thermal canvas drew smooth mathematical ellipses over an empty flat diamond rather than conforming to dense sub-units or real spatial boundaries.

---

## 5. Strategic Design Consequence for Infograph

This reverse engineering reveals a critical **data-to-form law** for Infograph's architecture:

> **You cannot fake "Shipmap / Deck.gl / Frostpunk / Fisk" density on top of a 6-node toy diagram.**

1. **Match spatial ambition to real data granularity:**
   - **High-granularity spatial/multi-entity data** (real GeoJSON geography, dozens-to-thousands of stores/channels/SKUs/trajectories/packets, or dense time-stepped matrices) → unlock the **Micro/Macro Spatial Landscape** grammar (real vector basemaps/boundaries, conforming continuous fields, dense emergent flows, whisper-quiet edge HUD).
   - **Low-granularity conceptual/mechanism models (5–10 macro variables)** → do **NOT** fake a 6-cube isometric game world! Instead, study **Minard (1869)**: use austere, proportion-exact **Data-IS-Geometry** graphic encoding (exact scaled ribbons, aligned synchronous profile curves, zero fake 3D boxes, zero bloated HUD pills).
2. **Every future Spatial Stage prototype must pass a 4-question "神似不固化" audit before shipping:**
   - *Gate A · Delete-the-Labels Test:* If all text captions disappear, does the geometry/field/flow still communicate the core insight?
   - *Gate B · Domain-Native Glyph Fit Test:* Does every geometric primitive belong naturally to *this* domain, with zero jarring props (e.g., do not force 3D skyscraper prisms onto non-urban subjects when flat etched micro-cells, Minard ribbons, or radial gauges fit better)?
   - *Gate C · 10cm Micro-Detail Test:* If you lean close to the screen, is there genuine finer-grained data texture, or just empty solid-filled boxes?
   - *Gate D · Zero-Pill Chrome & Anti-Clone Test:* Are controls quieter than the data itself, and is the visual language freshly composed for the subject rather than cloned from an earlier prototype?

---

## 6. Empirical Proof & Anti-Fossilization Boundary (神与形的严格分离)

Following the failed first 2.5D attempt (removed from the sandbox after this post-mortem), we built and verified two cross-domain proofs using these 5 laws:

- **Geographic/Historical Proof:** `experiments/scene-engine-ab/sample2-chishui/spatial-stage.html` — real WGS84 terrain relief, organic isolines, smooth Frostpunk thermal contours, numbered `①②③④` crossings, and inline SVG vector pulses.
- **Abstract Business System Proof:** `experiments/scene-engine-ab/sample1-channel/channel-landscape.html` — 2 stratified production units → 12 warehouse bays filled with 25 etched micro-cells each → 4 regional fulfillment rings → 36 individual outlets + 150 bundled hairline order trajectories, verified across Dark Instrument, Frostpunk Stepped Thermal, and Archival Fisk/Minard Copperplate lenses with 30-day R0 sum conservation.

### Crucial Review Finding: Keep "形" (Primitives) Strictly Swappable

During user review of `channel-landscape.html`, two critical architectural guardrails emerged and were codified directly into `skills/infograph-master/references/scene-contract.md`:

1. **Swappable Glyphs (Replacing Jarring Primitives):** The 3D extruded isometric prisms used for outlets/production in `channel-landscape.html` proved "Data IS the Geometry", but 3D skyscraper-like pillars can feel slightly out-of-place (*出戏*) on a non-urban business canvas. **3D prisms are strictly one optional encoding primitive, never a default.**
2. **Preventing Template Fossilization (只做到形似、丢了神似):** If an AI copies `channel-landscape.html`'s surface skin (dark basalt + 4-column Bezier + 3D blocks) onto every future prompt, it merely trades the Office/PPT cliché for a new "dark cyber-flow" cliché.

| Subject Archetype | Recommended Domain-Native Primitives (**形**, Swappable) | Avoid Forcing |
|---|---|---|
| **Supply Chain / Inventory / Capacity** | 2D etched micro-cell bays (waffle/grid strata), proportional Minard/Fisk braided ribbons, radial fill gauges, hairline profit scales | Arbitrary 3D skyscrapers when physical height isn't spatial |
| **Urban / Real Estate / Mobility / Fleet** | Deck.gl extruded parcels, real street/coastline vector basemaps, Shipmap additive trajectory bundles | Flat org-chart boxes |
| **History / Campaigns / Geopolitics** | Real WGS84 shaded-relief terrain, Imhof isolines, Fisk palimpsest historical overlays, Minard tapering troop/resource bands | Generic schematic arrows over blank rectangles |
| **Finance / Budget / Macro Systems** | Archival copperplate or Swiss vellum drafting sheets, synchronized Minard time-profiles, stacked proportion strata, dual-state ghost overlays | Sci-fi dark neon HUDs |
| **Engineering / Queues / Pipelines / Science** | Continuous pressure/thermal stepped fields, real instrument crosshairs, deterministic waveform/phase plots, cutaway mechanisms | Decorative icons or fake floating particles |

> **Core Discipline:** Codify the **5 Invariant Laws (神)** and the **4 Falsifiable Gates (A–D)** — never freeze one layout, one 3D glyph, or one dark color palette as "the Infograph look".
