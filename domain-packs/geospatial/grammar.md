# Geospatial & Cartography Domain Grammar (`domain-packs/geospatial`)

Load only when rendering geographic maps (choropleths, proportional symbol maps, flow corridors, or external GeoJSON datasets).

## Six Non-Negotiable Cartographic Laws
1. **Normalization Law (No Raw-Total Choropleths)**: Never encode raw un-normalized totals (population count, total revenue, store count) as choropleth fill color — larger land areas visually dominate regardless of density. Use a **normalized rate/ratio** (`%`, `/km²`, `per 100k`, `人均`) for `choropleth-map`, or switch to `proportional-symbol-map` for raw totals.
2. **Area-Proportional Symbol Law**: Circle sizes on `proportional-symbol-map` MUST scale by **area** (`r ∝ sqrt(value)`), never radius (`r ∝ value`), and include a nested reference circle legend.
3. **Explicit Projection & Graticule**: State the map projection (`Equal Earth`, `Albers Equal-Area`, or `Mercator`) on the plate; prefer equal-area projections (`equalEarth` / `albersChina`) for thematic choropleths so polar/high-latitude distortion never biases visual weight.
4. **Honest Simplified Geometry Disclosure**: Whenever using bundled simplified offline polygons rather than official high-resolution cadastral boundaries, explicitly disclose `Simplified thematic geometry — not for legal/boundary demarcation`.
5. **Restrained Tonal Ramps & WCAG Auto-Ink**: Use a 5-step monochrome/sequential ramp inheriting the active Visual World (`--ig-series-*` / `--ig-accent`) rather than a rainbow scale; automatically flip label ink (`#ffffff` vs `#141a21`) against filled polygons.
6. **Offline Integrity**: Embed geometry inline; zero external tile server or live CDN fetches.
