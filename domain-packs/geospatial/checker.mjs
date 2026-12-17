// Geospatial Domain Semantic Checker — enforces cartographic normalization, projection, area-scaling, and offline laws.

const RAW_TOTAL_UNIT_RE = /(亿元|万元|美元|USD|RMB|人|户|家|台|辆|件|tons?|count|total|人口|门店数)/i;
const NORMALIZED_UNIT_RE = /(%|‰|pp|\/km|\/万|每百|每千|每万|人均|per\s*capita|per\s*100k|rate|ratio|index|密度|占比|率)/i;

export function checkGeospatialSpec(spec) {
  const blocking = [];
  const warnings = [];
  const kind = spec?.type || (spec?.points ? 'proportional-symbol-map' : 'choropleth-map');

  if (kind === 'choropleth-map') {
    const unit = String(spec?.unit || '');
    const title = String(spec?.title || '');
    const looksRaw = RAW_TOTAL_UNIT_RE.test(unit) || (RAW_TOTAL_UNIT_RE.test(title) && !NORMALIZED_UNIT_RE.test(unit + ' ' + title));
    if (spec?.normalized === false || (spec?.normalized !== true && looksRaw)) {
      blocking.push({
        id: 'choropleth-unnormalized-total',
        message: `Choropleth map encodes raw absolute totals (unit="${unit}") instead of a normalized rate/density; switch to proportional-symbol-map or normalize per capita / per km².`
      });
    }
    if (spec?.projection === 'mercator') {
      warnings.push({
        id: 'mercator-thematic-distortion',
        message: 'Mercator exaggerates high-latitude area on thematic choropleths; prefer equalEarth or albersChina.'
      });
    }
  }

  if (kind === 'proportional-symbol-map') {
    if (!Array.isArray(spec?.points) || spec.points.length === 0) {
      blocking.push({ id: 'empty-symbol-points', message: 'proportional-symbol-map requires non-empty points with lon/lat/value.' });
    } else {
      const badCoord = spec.points.find((p) => !Number.isFinite(Number(p.lon)) || !Number.isFinite(Number(p.lat)) || Math.abs(Number(p.lon)) > 180 || Math.abs(Number(p.lat)) > 90);
      if (badCoord) {
        blocking.push({ id: 'invalid-lon-lat', message: `Point "${badCoord.label}" has out-of-range lon/lat coordinates.` });
      }
    }
  }

  return {
    status: blocking.length === 0 ? 'pass' : 'fail',
    blockingCount: blocking.length,
    warningCount: warnings.length,
    blocking,
    warnings
  };
}

export function checkGeospatialSvg(svg) {
  const blocking = [];
  const warnings = [];
  const text = String(svg || '');

  if (!/data-ig-projection=/.test(text) && !/Projection:/i.test(text)) {
    blocking.push({ id: 'missing-projection-declaration', message: 'Map SVG must declare its map projection.' });
  }
  if (/https?:\/\/[^\s"'<>]+(?:tile|openstreetmap|mapbox|arcgis|geojson)/i.test(text)) {
    blocking.push({ id: 'external-map-tile-url', message: 'Offline map SVG must not reference external tile or GeoJSON URLs.' });
  }
  if (/data-ig-chart="choropleth-map"/.test(text) && /data-ig-normalized="false"/.test(text)) {
    blocking.push({ id: 'choropleth-unnormalized-total', message: 'Rendered choropleth is marked normalized="false"; switch to proportional-symbol-map.' });
  }
  if (/data-ig-chart="proportional-symbol-map"/.test(text) && !/data-ig-area-scaled="true"/.test(text)) {
    blocking.push({ id: 'missing-area-scaling-contract', message: 'Proportional symbol map must enforce r ∝ sqrt(value) area scaling.' });
  }

  return {
    status: blocking.length === 0 ? 'pass' : 'fail',
    blockingCount: blocking.length,
    warningCount: warnings.length,
    blocking,
    warnings
  };
}
