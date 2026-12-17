// Offline Geospatial Adapter — True Projected Choropleth & Area-Proportional Symbol Maps.
// Accepts built-in simplified offline basemaps OR external GeoJSON FeatureCollections.
import { BASEMAPS, PROJECTIONS } from './basemaps.mjs';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const fmt = (n) => Number(n).toFixed(1);

// 5-step restrained sequential tonal ramp (WCAG contrast verified pairs)
const RAMP_HEX = ['#E8EEF2', '#B7CBD9', '#7EA4BE', '#3F769E', '#184A73'];

function luminance(hex) {
  const c = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => {
    const s = parseInt(c.slice(i, i + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function autoInk(hex) {
  return luminance(hex) < 0.34 ? '#FFFFFF' : '#141A21';
}

function extractRings(geom) {
  if (!geom) return [];
  if (geom.type === 'Polygon') return geom.coordinates || [];
  if (geom.type === 'MultiPolygon') return (geom.coordinates || []).flat();
  return [];
}

function projectFeatureCollection(fc, projFn, padL, padT, innerW, innerH) {
  const projected = [];
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;

  for (const f of fc.features || []) {
    const rings = extractRings(f.geometry).map((ring) =>
      ring.map(([lon, lat]) => {
        const [px, py] = projFn(lon, lat);
        if (px < minX) minX = px;
        if (px > maxX) maxX = px;
        if (py < minY) minY = py;
        if (py > maxY) maxY = py;
        return [px, py];
      })
    );
    let centroid = null;
    if (Array.isArray(f.properties?.centroid)) {
      centroid = projFn(f.properties.centroid[0], f.properties.centroid[1]);
    } else if (rings[0]?.length) {
      const pts = rings[0];
      const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length;
      const cy = pts.reduce((a, p) => a + p[1], 0) / pts.length;
      centroid = [cx, cy];
    }
    projected.push({ feature: f, rings, centroid });
  }

  const spanX = Math.max(1e-6, maxX - minX);
  const spanY = Math.max(1e-6, maxY - minY);
  const scale = Math.min(innerW / spanX, innerH / spanY);
  const offsetX = padL + (innerW - spanX * scale) / 2;
  const offsetY = padT + (innerH - spanY * scale) / 2;

  const toScreen = ([px, py]) => [offsetX + (px - minX) * scale, offsetY + (py - minY) * scale];
  return { projected, toScreen, bounds: { minX, maxX, minY, maxY, scale, offsetX, offsetY } };
}

function resolveCollection(spec) {
  if (spec.geojson && spec.geojson.type === 'FeatureCollection') {
    return { fc: spec.geojson, simplified: Boolean(spec.simplified ?? false) };
  }
  const key = spec.basemap || 'world-regions';
  const bm = BASEMAPS[key];
  if (!bm) throw new Error(`Unknown basemap "${key}". Available: ${Object.keys(BASEMAPS).join(', ')}`);
  return { fc: bm, simplified: true };
}

function resolveProjection(spec, fc) {
  const key = spec.projection || fc.meta?.defaultProjection || 'equalEarth';
  const proj = PROJECTIONS[key];
  if (!proj) throw new Error(`Unknown projection "${key}". Available: ${Object.keys(PROJECTIONS).join(', ')}`);
  return proj;
}

export function renderChoroplethMap(spec) {
  const {
    id = 'geo-choropleth',
    title = '',
    subtitle = '',
    unit = '%',
    values = {},
    width = 760,
    height = 430,
    normalized = true,
    palette = RAMP_HEX
  } = spec ?? {};

  const { fc, simplified } = resolveCollection(spec);
  const proj = resolveProjection(spec, fc);
  const padL = 18, padR = 18, padT = title ? (subtitle ? 58 : 42) : 20, padB = 56;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const { projected, toScreen } = projectFeatureCollection(fc, proj.fn, padL, padT, innerW, innerH);
  const nums = Object.values(values).map(Number).filter(Number.isFinite);
  const minV = nums.length ? Math.min(...nums) : 0;
  const maxV = nums.length ? Math.max(...nums) : 100;
  const spanV = Math.max(1e-6, maxV - minV);

  const binColor = (v) => {
    if (!Number.isFinite(v)) return '#ECE8DF';
    const ratio = (v - minV) / spanV;
    const idx = Math.min(palette.length - 1, Math.max(0, Math.floor(ratio * palette.length)));
    return palette[idx];
  };

  let s = `<svg xmlns="http://www.w3.org/2000/svg" id="${esc(id)}" data-ig-chart="choropleth-map" data-ig-projection="${esc(proj.id)}" data-ig-normalized="${normalized ? 'true' : 'false'}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title || '分色地图')}" style="width:100%;max-width:100%;height:auto;display:block;font-family:var(--ig-font-body,-apple-system,sans-serif)">`;
  s += `<rect x="0" y="0" width="${width}" height="${height}" fill="var(--ig-surface,#fffdf8)"/>`;
  if (title) s += `<text x="${padL}" y="24" font-size="14.5" font-weight="700" fill="var(--ig-ink,#1e2421)">${esc(title)}</text>`;
  if (subtitle) s += `<text x="${padL}" y="42" font-size="11.5" fill="var(--ig-muted,#555e59)">${esc(subtitle)}</text>`;

  // Subtle cartographic frame & graticule guides
  s += `<rect x="${padL}" y="${padT}" width="${innerW}" height="${innerH}" fill="var(--ig-canvas,#f6f3ec)" stroke="var(--ig-border,#d6cfc0)" stroke-width="1"/>`;
  for (let gx = 1; gx <= 3; gx++) {
    const x = padL + (innerW * gx) / 4;
    s += `<line x1="${fmt(x)}" y1="${padT}" x2="${fmt(x)}" y2="${padT + innerH}" stroke="var(--ig-border,#d6cfc0)" stroke-width="0.6" stroke-dasharray="2 4" opacity="0.7"/>`;
  }
  for (let gy = 1; gy <= 2; gy++) {
    const y = padT + (innerH * gy) / 3;
    s += `<line x1="${padL}" y1="${fmt(y)}" x2="${padL + innerW}" y2="${fmt(y)}" stroke="var(--ig-border,#d6cfc0)" stroke-width="0.6" stroke-dasharray="2 4" opacity="0.7"/>`;
  }

  for (const item of projected) {
    const fid = item.feature.id ?? item.feature.properties?.id ?? item.feature.properties?.name;
    const label = item.feature.properties?.labelZh || item.feature.properties?.name || String(fid);
    const val = Object.prototype.hasOwnProperty.call(values, fid) ? Number(values[fid]) : NaN;
    const fill = binColor(val);
    const ink = autoInk(fill);
    const valText = Number.isFinite(val) ? `${val}${unit}` : 'N/A';

    const d = item.rings.map((ring) =>
      'M ' + ring.map((pt) => toScreen(pt).map(fmt).join(',')).join(' L ') + ' Z'
    ).join(' ');

    s += `<g class="ig-entity-item" data-ig-entity="${esc(fid)}" data-ig-label="${esc(label)}" data-ig-value="${esc(valText)}">`;
    s += `<path d="${d}" fill="${fill}" stroke="var(--ig-surface,#fffdf8)" stroke-width="1.2"/>`;
    if (item.centroid) {
      const [cx, cy] = toScreen(item.centroid);
      s += `<text x="${fmt(cx)}" y="${fmt(cy - 2)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="${ink}">${esc(label)}</text>`;
      s += `<text x="${fmt(cx)}" y="${fmt(cy + 11)}" text-anchor="middle" font-size="10" font-family="var(--ig-font-mono,monospace)" fill="${ink}" style="font-variant-numeric:tabular-nums">${esc(valText)}</text>`;
    }
    s += '</g>';
  }

  // Sequential legend + projection & simplified-geometry disclosure
  const legY = height - 34;
  const swW = 28;
  palette.forEach((hex, idx) => {
    const sx = padL + idx * (swW + 2);
    s += `<rect x="${sx}" y="${legY}" width="${swW}" height="9" fill="${hex}" stroke="var(--ig-border,#d6cfc0)" stroke-width="0.6"/>`;
  });
  s += `<text x="${padL}" y="${legY + 21}" font-size="10" font-family="var(--ig-font-mono,monospace)" fill="var(--ig-muted,#555e59)">${fmt(minV)}${esc(unit)}</text>`;
  s += `<text x="${padL + palette.length * (swW + 2) - 2}" y="${legY + 21}" text-anchor="end" font-size="10" font-family="var(--ig-font-mono,monospace)" fill="var(--ig-muted,#555e59)">${fmt(maxV)}${esc(unit)}</text>`;

  const note = `Projection: ${proj.label}${simplified ? ' · Simplified thematic geometry' : ''}`;
  s += `<text x="${width - padR}" y="${legY + 14}" text-anchor="end" font-size="10" fill="var(--ig-muted,#555e59)">${esc(note)}</text>`;
  return s + '</svg>';
}

export function renderProportionalSymbolMap(spec) {
  const {
    id = 'geo-prop-symbol',
    title = '',
    subtitle = '',
    unit = '',
    points = [],
    width = 760,
    height = 430,
    minRadius = 6,
    maxRadius = 26
  } = spec ?? {};

  const { fc, simplified } = resolveCollection(spec);
  const proj = resolveProjection(spec, fc);
  const padL = 18, padR = 18, padT = title ? (subtitle ? 58 : 42) : 20, padB = 56;
  const innerW = width - padL - padR;
  const innerH = height - padT - padB;

  const { projected, toScreen } = projectFeatureCollection(fc, proj.fn, padL, padT, innerW, innerH);
  const maxVal = Math.max(1e-6, ...points.map((p) => Math.abs(Number(p.value) || 0)));

  // Strictly area-proportional radius: r ∝ sqrt(value / maxVal)
  const radiusFor = (v) => {
    const ratio = Math.max(0, Math.abs(Number(v) || 0) / maxVal);
    return minRadius + (maxRadius - minRadius) * Math.sqrt(ratio);
  };

  let s = `<svg xmlns="http://www.w3.org/2000/svg" id="${esc(id)}" data-ig-chart="proportional-symbol-map" data-ig-projection="${esc(proj.id)}" data-ig-area-scaled="true" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(title || '比例符号地图')}" style="width:100%;max-width:100%;height:auto;display:block;font-family:var(--ig-font-body,-apple-system,sans-serif)">`;
  s += `<rect x="0" y="0" width="${width}" height="${height}" fill="var(--ig-surface,#fffdf8)"/>`;
  if (title) s += `<text x="${padL}" y="24" font-size="14.5" font-weight="700" fill="var(--ig-ink,#1e2421)">${esc(title)}</text>`;
  if (subtitle) s += `<text x="${padL}" y="42" font-size="11.5" fill="var(--ig-muted,#555e59)">${esc(subtitle)}</text>`;
  s += `<rect x="${padL}" y="${padT}" width="${innerW}" height="${innerH}" fill="var(--ig-canvas,#f6f3ec)" stroke="var(--ig-border,#d6cfc0)" stroke-width="1"/>`;

  // Quiet neutral land polygons
  for (const item of projected) {
    const d = item.rings.map((ring) =>
      'M ' + ring.map((pt) => toScreen(pt).map(fmt).join(',')).join(' L ') + ' Z'
    ).join(' ');
    s += `<path d="${d}" fill="var(--ig-subtle,#ebe6da)" stroke="var(--ig-surface,#fffdf8)" stroke-width="1.1"/>`;
  }

  // Area-proportional circles sorted largest-first so smaller symbols stay clickable
  const sorted = [...points].sort((a, b) => (Number(b.value) || 0) - (Number(a.value) || 0));
  for (const pt of sorted) {
    const [px, py] = toScreen(proj.fn(pt.lon, pt.lat));
    const r = radiusFor(pt.value);
    const entity = pt.entity || pt.id || pt.label;
    const fill = pt.role === 'risk' ? 'var(--ig-down,#b53d2d)' : 'var(--ig-accent,#0F5499)';
    const disp = `${pt.value}${unit}`;
    s += `<g class="ig-entity-item" data-ig-entity="${esc(entity)}" data-ig-label="${esc(pt.label)}" data-ig-value="${esc(disp)}">`;
    s += `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="${fmt(r)}" fill="${fill}" fill-opacity="0.72" stroke="var(--ig-surface,#fffdf8)" stroke-width="1.2"/>`;
    s += `<text x="${fmt(px)}" y="${fmt(py - r - 4)}" text-anchor="middle" font-size="10.5" font-weight="700" fill="var(--ig-ink,#1e2421)">${esc(pt.label)} ${esc(disp)}</text>`;
    s += '</g>';
  }

  // Area-proportional circle legend + projection note
  const legY = height - 24;
  const rBig = maxRadius * 0.55;
  const rSmall = minRadius + (rBig - minRadius) * Math.sqrt(0.25);
  s += `<circle cx="${padL + rBig}" cy="${fmt(legY)}" r="${fmt(rBig)}" fill="none" stroke="var(--ig-muted,#555e59)" stroke-width="1"/>`;
  s += `<circle cx="${padL + rBig}" cy="${fmt(legY + rBig - rSmall)}" r="${fmt(rSmall)}" fill="none" stroke="var(--ig-muted,#555e59)" stroke-width="1"/>`;
  s += `<text x="${fmt(padL + rBig * 2 + 8)}" y="${fmt(legY + 4)}" font-size="10" fill="var(--ig-muted,#555e59)">面积比例缩放 (r ∝ √值) · 最大值 ${maxVal}${esc(unit)}</text>`;

  const note = `Projection: ${proj.label}${simplified ? ' · Simplified thematic geometry' : ''}`;
  s += `<text x="${width - padR}" y="${fmt(legY + 4)}" text-anchor="end" font-size="10" fill="var(--ig-muted,#555e59)">${esc(note)}</text>`;
  return s + '</svg>';
}
