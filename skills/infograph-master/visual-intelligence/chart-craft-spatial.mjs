// Route A1 Spatial, Network, Hierarchy, Text & High-Density Monitoring Chart Kit (#51-#60)
// Operationalizes catalog families F02, F04, F05, F06, F07, F09, F15, F19, F20, F22, F23:
// 51. tile-grid-map    (F09)     — zero-GeoJSON geographic tile-grid cartogram with WCAG auto-ink
// 52. geo-flow-map     (F09/F06) — lon/lat projected hubs + proportional bubbles + directed flow arcs
// 53. arc-network      (F07)     — grouped linear arc network diagram with degree-scaled nodes
// 54. dendrogram-tree  (F04/F07) — orthogonal hierarchical cluster / taxonomy dendrogram
// 55. icicle-flame     (F22/F05) — multi-level flame graph / icicle partition with share readouts
// 56. word-weight      (F19)     — deterministic collision-free keyword weight pill/tag cloud
// 57. topic-timeline   (F19/F02) — multi-lane topic/event intensity bubble timeline
// 58. sparkline-matrix (F23/F22) — Tufte high-density sparkline table with delta & extrema dots
// 59. uptime-strip     (F22)     — Statuspage-style multi-service daily uptime & incident strip
// 60. contour-matrix   (F15/F20) — 2D scalar field response surface grid with threshold contour ring

const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const fmt = n => Number(n).toFixed(1);

const T = {
  surface: 'var(--ig-surface, #fffdf8)',
  subtle: 'var(--ig-subtle, #ebe6da)',
  ink: 'var(--ig-ink, #1e2421)',
  muted: 'var(--ig-muted, #555e59)',
  border: 'var(--ig-border, #d6cfc0)',
  accent: 'var(--ig-accent, #0F5499)',
  up: 'var(--ig-up, #0D7680)',
  down: 'var(--ig-down, #990F3D)',
  warning: 'var(--ig-warning, #9E5B08)',
  series: [
    'var(--ig-series-1, #0F5499)',
    'var(--ig-series-2, #0D7680)',
    'var(--ig-series-3, #5C8AB8)',
    'var(--ig-series-4, #A3B9CF)',
    'var(--ig-series-other, #E0CEBF)'
  ],
  fontBody: "var(--ig-font-body, -apple-system, BlinkMacSystemFont, 'PingFang SC', 'Noto Sans SC', sans-serif)",
  fontMono: "var(--ig-font-mono, ui-monospace, 'SFMono-Regular', Menlo, monospace)"
};

function defaultFmt(v, unit = '') {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  const s = v < 0 ? '−' : '';
  const body = a >= 1000 ? Math.round(a).toLocaleString('en-US') : (Number.isInteger(a) ? String(a) : a.toFixed(1));
  return s + body + unit;
}

function svgHeader(W, H, ariaLabel, id = '', chartType = '') {
  return `<svg${id ? ` id="${esc(id)}"` : ''}${chartType ? ` data-ig-chart="${esc(chartType)}"` : ''} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(ariaLabel)}" style="width:100%;height:auto;display:block;font-family:${T.fontBody}">`;
}

function titleBlock(title, subtitle, x = 14, y = 22, width = 680) {
  let out = '';
  let ny = y;
  const tSize = width < 420 ? 12.5 : 14;
  const sSize = width < 420 ? 10 : 11;
  if (title) { out += `<text x="${x}" y="${ny}" fill="${T.ink}" font-size="${tSize}" font-weight="700">${esc(title)}</text>`; ny += 16; }
  if (subtitle) { out += `<text x="${x}" y="${ny}" fill="${T.muted}" font-size="${sSize}">${esc(subtitle)}</text>`; ny += 14; }
  return { svg: out, y: ny };
}

// ============================================================================
// 51. TILE-GRID-MAP (F09) — Zero-GeoJSON Geographic Tile Grid Cartogram
// ============================================================================
export function renderTileGridMap(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    tiles = [], // [{ code, label?, col, row, value, note? }]
    mode = 'sequential', // 'sequential' | 'diverging'
    width = 680
  } = spec ?? {};
  if (!Array.isArray(tiles) || !tiles.length) throw new Error('tile-grid-map requires non-empty tiles');

  const maxCol = Math.max(...tiles.map(t => Number(t.col) || 0), 1);
  const maxRow = Math.max(...tiles.map(t => Number(t.row) || 0), 1);
  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padX = 18, padB = 30;
  const gap = 4;
  const cell = Math.max(28, Math.min(54, Math.floor((width - padX * 2 - maxCol * gap) / (maxCol + 1))));
  const gridW = (maxCol + 1) * cell + maxCol * gap;
  const gridH = (maxRow + 1) * cell + maxRow * gap;
  const startX = Math.max(padX, (width - gridW) / 2);
  const H = topY + gridH + padB;

  const vals = tiles.map(t => Number(t.value) || 0);
  const maxPos = Math.max(...vals, 1);
  const maxAbs = Math.max(...vals.map(Math.abs), 1);

  const styleFor = v => {
    if (mode === 'diverging') {
      const r = Math.min(1, Math.abs(v) / maxAbs);
      const fill = r < 0.08 ? T.subtle : (v >= 0
        ? `color-mix(in srgb, ${T.up} ${Math.round(18 + r * 78)}%, ${T.surface})`
        : `color-mix(in srgb, ${T.down} ${Math.round(18 + r * 78)}%, ${T.surface})`);
      return { fill, ink: r >= 0.52 ? '#ffffff' : '#141a21' };
    }
    const r = Math.max(0, Math.min(1, v / maxPos));
    const fill = r <= 0.02 ? T.subtle : `color-mix(in srgb, ${T.accent} ${Math.round(16 + r * 80)}%, ${T.surface})`;
    return { fill, ink: r >= 0.52 ? '#ffffff' : '#141a21' };
  };

  let s = svgHeader(width, H, title || '地理瓦片卡托图', id, 'tile-grid-map');
  s += header.svg;

  tiles.forEach(t => {
    const x = startX + (Number(t.col) || 0) * (cell + gap);
    const y = topY + (Number(t.row) || 0) * (cell + gap);
    const v = Number(t.value) || 0;
    const { fill, ink } = styleFor(v);
    s += `<g class="ig-entity-item" data-ig-entity="${esc(t.entity || t.code)}" data-ig-label="${esc(t.label || t.code)}" data-ig-value="${esc(t.display ?? defaultFmt(v, unit))}" data-ig-detail="${esc(t.note || `网格 (${t.col},${t.row})`)}" style="cursor:pointer">`;
    s += `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(cell)}" height="${fmt(cell)}" rx="4" fill="${fill}" stroke="${T.surface}" stroke-width="1"/>`;
    s += `<text x="${fmt(x + cell / 2)}" y="${fmt(y + cell * 0.44)}" text-anchor="middle" fill="${ink}" font-size="${cell < 36 ? 9.5 : 11}" font-weight="700">${esc(t.code)}</text>`;
    s += `<text x="${fmt(x + cell / 2)}" y="${fmt(y + cell * 0.76)}" text-anchor="middle" fill="${ink}" font-size="${cell < 36 ? 8.5 : 9.5}" opacity="0.9" font-family="${T.fontMono}">${esc(t.display ?? defaultFmt(v, ''))}</text>`;
    s += '</g>';
  });

  // Compact legend
  const ly = topY + gridH + 14;
  s += `<text x="${fmt(startX)}" y="${fmt(ly + 4)}" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">地理等面积瓦片编码 · 范围 ${defaultFmt(Math.min(...vals), unit)} – ${defaultFmt(Math.max(...vals), unit)}</text>`;
  return s + '</svg>';
}

// ============================================================================
// 52. GEO-FLOW-MAP (F09/F06) — Lon/Lat Projected Hubs + Directed Flow Arcs
// ============================================================================
export function renderGeoFlowMap(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    nodes = [], // [{ id, label, lon, lat, value?, role? }]
    flows = [], // [{ source, target, value, role? }]
    width = 680, height = 285
  } = spec ?? {};
  if (!nodes.length || !flows.length) throw new Error('geo-flow-map requires nodes and flows');

  const lons = nodes.map(n => Number(n.lon)), lats = nodes.map(n => Number(n.lat));
  const lonMin = Math.min(...lons), lonMax = Math.max(...lons);
  const latMin = Math.min(...lats), latMax = Math.max(...lats);
  const lonPad = Math.max((lonMax - lonMin) * 0.14, 1);
  const latPad = Math.max((latMax - latMin) * 0.18, 1);

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 10;
  const padL = 46, padR = 24, padB = 26;
  const plotW = Math.max(200, width - padL - padR);
  const plotH = Math.max(150, height - topY - padB);
  const H = topY + plotH + padB;

  const lonLo = lonMin - lonPad, lonHi = lonMax + lonPad;
  const latLo = latMin - latPad, latHi = latMax + latPad;
  const xOf = lon => padL + ((lon - lonLo) / Math.max(1e-6, lonHi - lonLo)) * plotW;
  const yOf = lat => topY + plotH - ((lat - latLo) / Math.max(1e-6, latHi - latLo)) * plotH;

  const byId = new Map(nodes.map(n => [n.id, { ...n, x: xOf(Number(n.lon)), y: yOf(Number(n.lat)) }]));
  const maxFlow = Math.max(...flows.map(f => Number(f.value) || 0), 1);
  const maxNode = Math.max(...nodes.map(n => Number(n.value) || 1), 1);

  let s = svgHeader(width, H, title || '地理枢纽流向弧线图', id, 'geo-flow-map');
  s += header.svg;

  // Cartographic graticule frame + lon/lat coordinate ticks
  s += `<rect x="${padL}" y="${topY}" width="${fmt(plotW)}" height="${fmt(plotH)}" rx="2" fill="${T.subtle}" opacity="0.24" stroke="${T.border}" stroke-width="1"/>`;
  for (let i = 0; i <= 4; i++) {
    const gx = padL + (plotW * i) / 4;
    const gy = topY + (plotH * i) / 4;
    const lonTick = lonLo + ((lonHi - lonLo) * i) / 4;
    const latTick = latHi - ((latHi - latLo) * i) / 4;
    if (i > 0 && i < 4) {
      s += `<line x1="${fmt(gx)}" y1="${topY}" x2="${fmt(gx)}" y2="${fmt(topY + plotH)}" stroke="${T.border}" stroke-width="0.6" stroke-dasharray="2 3" opacity="0.55"/>`;
      s += `<line x1="${padL}" y1="${fmt(gy)}" x2="${fmt(padL + plotW)}" y2="${fmt(gy)}" stroke="${T.border}" stroke-width="0.6" stroke-dasharray="2 3" opacity="0.55"/>`;
    }
    if (i % 2 === 0) {
      s += `<text x="${fmt(gx)}" y="${fmt(topY + plotH + 14)}" text-anchor="middle" fill="${T.muted}" font-size="9" font-family="${T.fontMono}">${lonTick.toFixed(0)}°E</text>`;
      s += `<text x="${fmt(padL - 6)}" y="${fmt(gy + 3)}" text-anchor="end" fill="${T.muted}" font-size="9" font-family="${T.fontMono}">${latTick.toFixed(0)}°N</text>`;
    }
  }

  // Curved flow arcs with directional midpoint chevrons
  flows.forEach(f => {
    const a = byId.get(f.source), b = byId.get(f.target);
    if (!a || !b) return;
    const v = Math.max(0, Number(f.value) || 0);
    const sw = 1.6 + (v / maxFlow) * 5.0;
    const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
    const dx = b.x - a.x, dy = b.y - a.y;
    const dist = Math.hypot(dx, dy) || 1;
    const bend = Math.min(36, dist * 0.22);
    const cx = mx - (dy / dist) * bend;
    const cy = my + (dx / dist) * bend;
    const col = f.role === 'risk' ? T.down : T.accent;
    // Quadratic midpoint (t=0.5) & tangent for directional chevron
    const qx = 0.25 * a.x + 0.5 * cx + 0.25 * b.x;
    const qy = 0.25 * a.y + 0.5 * cy + 0.25 * b.y;
    const ang = Math.atan2(b.y - a.y, b.x - a.x);
    const ah = 5.5;
    const p1 = `${fmt(qx + ah * Math.cos(ang))},${fmt(qy + ah * Math.sin(ang))}`;
    const p2 = `${fmt(qx - ah * Math.cos(ang - 0.55))},${fmt(qy - ah * Math.sin(ang - 0.55))}`;
    const p3 = `${fmt(qx - ah * Math.cos(ang + 0.55))},${fmt(qy - ah * Math.sin(ang + 0.55))}`;
    s += `<g class="ig-entity-item" data-ig-entity="${esc(f.source)}-${esc(f.target)}" data-ig-label="${esc(a.label)} → ${esc(b.label)}" data-ig-value="${esc(defaultFmt(v, unit))}" data-ig-detail="空间流向弧" style="cursor:pointer">`;
    s += `<path d="M ${fmt(a.x)} ${fmt(a.y)} Q ${fmt(cx)} ${fmt(cy)} ${fmt(b.x)} ${fmt(b.y)}" fill="none" stroke="${col}" stroke-width="${fmt(sw)}" stroke-linecap="round" opacity="0.52"/>`;
    s += `<polygon points="${p1} ${p2} ${p3}" fill="${col}" opacity="0.9"/>`;
    s += '</g>';
  });

  // Hub bubbles
  for (const n of byId.values()) {
    const rad = 4.5 + Math.sqrt((Number(n.value) || 1) / maxNode) * 8;
    const col = n.role === 'risk' ? T.down : n.role === 'positive' ? T.up : T.series[0];
    s += `<g class="ig-entity-item" data-ig-entity="${esc(n.id)}" data-ig-label="${esc(n.label)}" data-ig-value="${n.value != null ? esc(defaultFmt(Number(n.value), unit)) : '枢纽节点'}" data-ig-detail="${Number(n.lon).toFixed(1)}°E, ${Number(n.lat).toFixed(1)}°N" style="cursor:pointer">`;
    s += `<circle cx="${fmt(n.x)}" cy="${fmt(n.y)}" r="${fmt(rad)}" fill="${col}" fill-opacity="0.88" stroke="${T.surface}" stroke-width="1.4"/>`;
    s += `<text x="${fmt(n.x + rad + 4)}" y="${fmt(n.y + 3.5)}" fill="${T.ink}" font-size="10" font-weight="600">${esc(n.label)}</text>`;
    s += '</g>';
  }

  return s + '</svg>';
}

// ============================================================================
// 53. ARC-NETWORK (F07) — Grouped Linear Arc Association Network
// ============================================================================
export function renderArcNetwork(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    nodes = [], // [{ id, label, group? }]
    links = [], // [{ source, target, value? }]
    width = 680, height = 250
  } = spec ?? {};
  if (nodes.length < 2 || !links.length) throw new Error('arc-network requires >=2 nodes and links');

  const groups = [...new Set(nodes.map(n => n.group || 'default'))];
  const ordered = [...nodes].sort((a, b) => groups.indexOf(a.group || 'default') - groups.indexOf(b.group || 'default'));
  const header = titleBlock(title, subtitle, 14, 22, width);
  const padX = 36, padB = 42;
  const plotW = Math.max(200, width - padX * 2);
  const baseY = Math.max(header.y + 115, height - padB);
  const H = baseY + padB;

  const pos = new Map();
  const deg = new Map(ordered.map(n => [n.id, 0]));
  links.forEach(l => {
    deg.set(l.source, (deg.get(l.source) || 0) + (Number(l.value) || 1));
    deg.set(l.target, (deg.get(l.target) || 0) + (Number(l.value) || 1));
  });
  const maxDeg = Math.max(...deg.values(), 1);
  const maxW = Math.max(...links.map(l => Number(l.value) || 1), 1);

  ordered.forEach((n, i) => {
    const x = ordered.length === 1 ? padX + plotW / 2 : padX + (i / (ordered.length - 1)) * plotW;
    const col = T.series[groups.indexOf(n.group || 'default') % T.series.length];
    pos.set(n.id, { ...n, x, col });
  });

  let s = svgHeader(width, H, title || '线性弧线关联网络图', id, 'arc-network');
  s += header.svg;
  s += `<line x1="${padX}" y1="${fmt(baseY)}" x2="${fmt(padX + plotW)}" y2="${fmt(baseY)}" stroke="${T.border}" stroke-width="1"/>`;

  const maxArcH = Math.max(60, baseY - header.y - 16);
  links.forEach(l => {
    const a = pos.get(l.source), b = pos.get(l.target);
    if (!a || !b) return;
    const span = Math.abs(b.x - a.x);
    const ry = Math.min(maxArcH, span * 0.45);
    const x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x);
    const sw = 1 + ((Number(l.value) || 1) / maxW) * 3.4;
    s += `<path class="ig-entity-item" d="M ${fmt(x0)} ${fmt(baseY)} A ${fmt(span / 2)} ${fmt(ry)} 0 0 1 ${fmt(x1)} ${fmt(baseY)}" fill="none" stroke="${a.col}" stroke-width="${fmt(sw)}" opacity="0.46" data-ig-entity="${esc(a.id)}-${esc(b.id)}" data-ig-label="${esc(a.label)} ↔ ${esc(b.label)}" data-ig-value="${esc(defaultFmt(Number(l.value) || 1, unit))}" data-ig-detail="网络关联强度" style="cursor:pointer"/>`;
  });

  for (const n of pos.values()) {
    const r = 4 + Math.sqrt((deg.get(n.id) || 0) / maxDeg) * 5;
    s += `<g class="ig-entity-item" data-ig-entity="${esc(n.id)}" data-ig-label="${esc(n.label)}" data-ig-value="关联度 ${defaultFmt(deg.get(n.id), unit)}" data-ig-detail="${esc(n.group || '')}" style="cursor:pointer">`;
    s += `<circle cx="${fmt(n.x)}" cy="${fmt(baseY)}" r="${fmt(r)}" fill="${n.col}" stroke="${T.surface}" stroke-width="1.3"/>`;
    s += `<text x="${fmt(n.x)}" y="${fmt(baseY + 18)}" text-anchor="middle" fill="${T.ink}" font-size="9.5" font-weight="600">${esc(n.label)}</text>`;
    s += '</g>';
  }

  return s + '</svg>';
}

// ============================================================================
// 54. DENDROGRAM-TREE (F04/F07) — Orthogonal Hierarchical Cluster / Taxonomy Tree
// ============================================================================
export function renderDendrogramTree(spec) {
  const {
    id = '', title = '', subtitle = '',
    root = null, // { label, children?: [...] }
    width = 360
  } = spec ?? {};
  if (!root || !root.label) throw new Error('dendrogram-tree requires a root node with label');

  // Measure leaves and depth
  const leaves = [];
  let maxDepth = 0;
  function walk(node, depth) {
    maxDepth = Math.max(maxDepth, depth);
    const kids = Array.isArray(node.children) ? node.children : [];
    if (!kids.length) {
      const idx = leaves.length;
      leaves.push(node);
      return { node, depth, yIdx: idx, children: [] };
    }
    const sub = kids.map(k => walk(k, depth + 1));
    const yIdx = sub.reduce((a, c) => a + c.yIdx, 0) / sub.length;
    return { node, depth, yIdx, children: sub };
  }
  const tree = walk(root, 0);

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 62, padR = 96;
  const rowH = 24;
  const plotW = Math.max(120, width - padL - padR);
  const H = topY + Math.max(1, leaves.length) * rowH + 16;
  const xOf = d => maxDepth === 0 ? padL : padL + (d / maxDepth) * plotW;
  const yOf = yi => topY + yi * rowH + rowH / 2;

  let s = svgHeader(width, H, title || '层次谱系树图', id, 'dendrogram-tree');
  s += header.svg;

  function draw(item) {
    const px = xOf(item.depth), py = yOf(item.yIdx);
    item.children.forEach(ch => {
      const cx = xOf(ch.depth), cy = yOf(ch.yIdx);
      const midX = (px + cx) / 2;
      s += `<path d="M ${fmt(px)} ${fmt(py)} H ${fmt(midX)} V ${fmt(cy)} H ${fmt(cx)}" fill="none" stroke="${T.border}" stroke-width="1.4"/>`;
      draw(ch);
    });
    const isLeaf = !item.children.length;
    const col = item.node.role === 'risk' ? T.down : isLeaf ? T.up : T.accent;
    s += `<g class="ig-entity-item" data-ig-entity="${esc(item.node.id || item.node.label)}" data-ig-label="${esc(item.node.label)}" data-ig-value="层级 L${item.depth}" data-ig-detail="${esc(item.node.note || (isLeaf ? '叶节点' : `${item.children.length} 个分支`))}" style="cursor:pointer">`;
    s += `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="${isLeaf ? 3.6 : 4.2}" fill="${col}" stroke="${T.surface}" stroke-width="1.2"/>`;
    if (isLeaf) {
      s += `<text x="${fmt(px + 8)}" y="${fmt(py + 3.5)}" fill="${T.ink}" font-size="10.5" font-weight="600">${esc(item.node.label)}</text>`;
    } else if (item.depth === 0) {
      s += `<text x="${fmt(px - 8)}" y="${fmt(py + 3.5)}" text-anchor="end" fill="${T.ink}" font-size="10.5" font-weight="700">${esc(item.node.label)}</text>`;
    } else {
      s += `<text x="${fmt(px)}" y="${fmt(py - 7)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-weight="600">${esc(item.node.label)}</text>`;
    }
    s += '</g>';
  }
  draw(tree);

  return s + '</svg>';
}

// ============================================================================
// 55. ICICLE-FLAME (F22/F05) — Multi-Level Flame Graph / Icicle Partition
// ============================================================================
export function renderIcicleFlame(spec) {
  const {
    id = '', title = '', subtitle = '', unit = 'ms',
    root = null, // { label, value, children?: [...] }
    width = 680
  } = spec ?? {};
  if (!root || !root.label) throw new Error('icicle-flame requires a root node');

  const nodeVal = n => {
    const kids = Array.isArray(n.children) ? n.children : [];
    const kSum = kids.reduce((a, c) => a + nodeVal(c), 0);
    return Math.max(Number(n.value) || 0, kSum, 0.001);
  };
  const total = nodeVal(root);

  const rects = [];
  let maxDepth = 0;
  function layout(node, depth, x0, span) {
    maxDepth = Math.max(maxDepth, depth);
    const val = nodeVal(node);
    rects.push({ node, depth, x0, span, val });
    let cur = x0;
    for (const ch of (node.children || [])) {
      const cw = (nodeVal(ch) / val) * span;
      layout(ch, depth + 1, cur, cw);
      cur += cw;
    }
  }
  layout(root, 0, 0, 1);

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 10;
  const padX = 14, rowH = 26, gapY = 3;
  const plotW = Math.max(200, width - padX * 2);
  const H = topY + (maxDepth + 1) * (rowH + gapY) + 16;

  let s = svgHeader(width, H, title || '冰柱与性能火焰剖析图', id, 'icicle-flame');
  s += header.svg;

  rects.forEach((r, idx) => {
    const x = padX + r.x0 * plotW;
    const w = Math.max(2, r.span * plotW - 1.5);
    const y = topY + r.depth * (rowH + gapY);
    const pct = (r.val / total) * 100;
    const col = r.node.role === 'risk' ? T.down : T.series[(r.depth + idx) % 4];
    const ink = (r.depth + idx) % 4 <= 1 || r.node.role === 'risk' ? '#ffffff' : '#141a21';

    s += `<g class="ig-entity-item" data-ig-entity="${esc(r.node.id || r.node.label)}" data-ig-label="${esc(r.node.label)}" data-ig-value="${esc(defaultFmt(r.val, unit))} (${pct.toFixed(1)}%)" data-ig-detail="调用深度 L${r.depth}" style="cursor:pointer">`;
    s += `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(w)}" height="${rowH}" rx="2" fill="${col}" stroke="${T.surface}" stroke-width="0.8"/>`;
    if (w >= 44) {
      const txt = w >= 115 ? `${r.node.label} (${pct.toFixed(0)}%)` : r.node.label;
      s += `<text x="${fmt(x + 6)}" y="${fmt(y + rowH / 2 + 3.5)}" fill="${ink}" font-size="10" font-weight="600">${esc(txt.slice(0, Math.floor(w / 7.5)))}</text>`;
    }
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 56. WORD-WEIGHT (F19) — Deterministic Collision-Free Keyword Weight Cloud
// ============================================================================
export function renderWordWeight(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '次',
    words = [], // [{ text, weight, role? }]
    width = 360
  } = spec ?? {};
  if (!Array.isArray(words) || !words.length) throw new Error('word-weight requires non-empty words');

  const ordered = [...words].sort((a, b) => (Number(b.weight) || 0) - (Number(a.weight) || 0));
  const maxW = Math.max(...ordered.map(w => Number(w.weight) || 1), 1);
  const minW = Math.min(...ordered.map(w => Number(w.weight) || 1), maxW);

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 10;
  const padX = 14, gapX = 7, gapY = 7;
  const maxRowW = width - padX * 2;

  // Deterministic row packing (zero text overlap guaranteed)
  const placed = [];
  let curX = padX, curY = topY, rowH = 0;
  ordered.forEach((w, idx) => {
    const ratio = maxW === minW ? 1 : (Number(w.weight) - minW) / (maxW - minW);
    const fs = 10 + ratio * 8.5;
    const isCjk = /[\u4e00-\u9fff]/.test(String(w.text));
    const textW = String(w.text).length * fs * (isCjk ? 1.05 : 0.62);
    const pillW = Math.min(maxRowW, Math.ceil(textW + 18));
    const pillH = Math.ceil(fs + 11);
    if (curX + pillW > padX + maxRowW && curX > padX) {
      curX = padX;
      curY += rowH + gapY;
      rowH = 0;
    }
    placed.push({ ...w, x: curX, y: curY, w: pillW, h: pillH, fs, ratio, idx });
    curX += pillW + gapX;
    rowH = Math.max(rowH, pillH);
  });
  const H = curY + rowH + 18;

  let s = svgHeader(width, H, title || '无重叠词频权重图', id, 'word-weight');
  s += header.svg;

  placed.forEach(p => {
    const col = p.role === 'risk' ? T.down : p.role === 'positive' ? T.up : p.ratio >= 0.65 ? T.accent : T.series[1];
    const fillOp = (0.12 + p.ratio * 0.24).toFixed(2);
    s += `<g class="ig-entity-item" data-ig-entity="${esc(p.entity || p.text)}" data-ig-label="${esc(p.text)}" data-ig-value="${esc(defaultFmt(Number(p.weight), unit))}" data-ig-detail="权重排位 #${p.idx + 1}" style="cursor:pointer">`;
    s += `<rect x="${fmt(p.x)}" y="${fmt(p.y)}" width="${fmt(p.w)}" height="${fmt(p.h)}" rx="4" fill="${col}" fill-opacity="${fillOp}" stroke="${col}" stroke-opacity="0.45" stroke-width="0.9"/>`;
    s += `<text x="${fmt(p.x + p.w / 2)}" y="${fmt(p.y + p.h / 2 + p.fs * 0.34)}" text-anchor="middle" fill="${col}" font-size="${fmt(p.fs)}" font-weight="${p.ratio >= 0.5 ? 700 : 600}">${esc(p.text)}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 57. TOPIC-TIMELINE (F19/F02) — Multi-Lane Topic / Event Burst Timeline
// ============================================================================
export function renderTopicTimeline(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '篇',
    periods = [],
    topics = [], // [{ name, values: number[], role? }]
    width = 680
  } = spec ?? {};
  if (!periods.length || !topics.length) throw new Error('topic-timeline requires periods and topics');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 18;
  const padL = 14, padR = 24, padB = 26;
  const labelW = Math.min(130, Math.max(84, Math.max(...topics.map(t => String(t.name).length)) * 11));
  const plotX = padL + labelW;
  const plotW = Math.max(200, width - plotX - padR);
  const rowH = 32;
  const H = topY + topics.length * rowH + padB;

  const maxV = Math.max(...topics.flatMap(t => (t.values || []).map(v => Math.max(0, Number(v) || 0))), 1);
  const xOf = i => periods.length === 1 ? plotX + plotW / 2 : plotX + (i / (periods.length - 1)) * plotW;

  let s = svgHeader(width, H, title || '主题演化时间带图', id, 'topic-timeline');
  s += header.svg;

  periods.forEach((p, i) => {
    const xx = xOf(i);
    s += `<line x1="${fmt(xx)}" y1="${fmt(topY - 4)}" x2="${fmt(xx)}" y2="${fmt(topY + topics.length * rowH)}" stroke="${T.border}" stroke-width="0.6" opacity="0.45"/>`;
    s += `<text x="${fmt(xx)}" y="${fmt(topY + topics.length * rowH + 16)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(p)}</text>`;
  });

  topics.forEach((tp, ti) => {
    const cy = topY + ti * rowH + rowH / 2;
    const col = tp.role === 'risk' ? T.down : tp.role === 'positive' ? T.up : T.series[ti % T.series.length];
    s += `<line x1="${fmt(plotX)}" y1="${fmt(cy)}" x2="${fmt(plotX + plotW)}" y2="${fmt(cy)}" stroke="${T.border}" stroke-width="1"/>`;
    s += `<text x="${fmt(plotX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11" font-weight="600">${esc(tp.name)}</text>`;

    (tp.values || []).forEach((val, pi) => {
      const v = Math.max(0, Number(val) || 0);
      if (v <= 0) return;
      const r = 3 + Math.sqrt(v / maxV) * 10.5;
      s += `<circle class="ig-entity-item" cx="${fmt(xOf(pi))}" cy="${fmt(cy)}" r="${fmt(r)}" fill="${col}" fill-opacity="0.72" stroke="${T.surface}" stroke-width="1.1" data-ig-entity="${esc(tp.name)}-${pi}" data-ig-label="${esc(tp.name)} · ${esc(periods[pi])}" data-ig-value="${esc(defaultFmt(v, unit))}" data-ig-detail="周期声量/频次" style="cursor:pointer"/>`;
    });
  });

  return s + '</svg>';
}

// ============================================================================
// 58. SPARKLINE-MATRIX (F23/F22) — Tufte High-Density Sparkline Table
// ============================================================================
export function renderSparklineMatrix(spec) {
  const {
    id = '', title = '', subtitle = '',
    rows = [], // [{ label, values: number[], unit?, deltaDisplay?, role? }]
    width = 680
  } = spec ?? {};
  if (!Array.isArray(rows) || !rows.length) throw new Error('sparkline-matrix requires non-empty rows');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 18;
  const padL = 14, padR = 14;
  const rowH = 30;
  const labelW = Math.min(165, Math.max(105, Math.max(...rows.map(r => String(r.label).length)) * 11));
  const valW = 82, deltaW = 76;
  const sparkX = padL + labelW + valW + deltaW;
  const sparkW = Math.max(120, width - sparkX - padR);
  const H = topY + rows.length * rowH + 14;

  let s = svgHeader(width, H, title || '嵌入式迷你趋势表', id, 'sparkline-matrix');
  s += header.svg;

  // Column headers
  s += `<text x="${padL}" y="${fmt(topY - 6)}" fill="${T.muted}" font-size="9.5" font-weight="600">指标 / 主体</text>`;
  s += `<text x="${fmt(padL + labelW + valW - 8)}" y="${fmt(topY - 6)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-weight="600">最新值</text>`;
  s += `<text x="${fmt(padL + labelW + valW + deltaW - 10)}" y="${fmt(topY - 6)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-weight="600">期初→末期</text>`;
  s += `<text x="${fmt(sparkX)}" y="${fmt(topY - 6)}" fill="${T.muted}" font-size="9.5" font-weight="600">趋势轨迹（红=谷 / 绿=峰）</text>`;
  s += `<line x1="${padL}" y1="${fmt(topY)}" x2="${fmt(width - padR)}" y2="${fmt(topY)}" stroke="${T.ink}" stroke-width="1"/>`;

  rows.forEach((r, idx) => {
    const ry = topY + idx * rowH;
    const cy = ry + rowH / 2;
    const vals = (r.values || []).map(Number).filter(Number.isFinite);
    const first = vals[0] ?? 0, last = vals[vals.length - 1] ?? 0;
    const delta = first !== 0 ? ((last - first) / Math.abs(first)) * 100 : 0;
    const up = delta >= 0;
    const col = r.role === 'risk' ? T.down : up ? T.up : T.down;
    const mn = Math.min(...vals), mx = Math.max(...vals);
    const span = Math.max(1e-6, mx - mn);

    s += `<g class="ig-entity-item" data-ig-entity="${esc(r.entity || r.label)}" data-ig-label="${esc(r.label)}" data-ig-value="${esc(r.display ?? defaultFmt(last, r.unit || ''))}" data-ig-detail="区间 [${esc(defaultFmt(mn, r.unit || ''))}, ${esc(defaultFmt(mx, r.unit || ''))}]" style="cursor:pointer">`;
    if (idx % 2 === 1) s += `<rect x="${padL}" y="${fmt(ry)}" width="${fmt(width - padL - padR)}" height="${rowH}" fill="${T.subtle}" opacity="0.32"/>`;
    s += `<text x="${padL + 2}" y="${fmt(cy + 4)}" fill="${T.ink}" font-size="11.5" font-weight="600">${esc(r.label)}</text>`;
    s += `<text x="${fmt(padL + labelW + valW - 8)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11.5" font-weight="700" font-family="${T.fontMono}">${esc(r.display ?? defaultFmt(last, r.unit || ''))}</text>`;
    s += `<text x="${fmt(padL + labelW + valW + deltaW - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${col}" font-size="10.5" font-weight="700" font-family="${T.fontMono}">${esc(r.deltaDisplay ?? `${up ? '+' : '−'}${Math.abs(delta).toFixed(1)}%`)}</text>`;

    if (vals.length >= 2) {
      const pts = vals.map((v, i) => [sparkX + (i / (vals.length - 1)) * sparkW, ry + rowH - 6 - ((v - mn) / span) * (rowH - 12)]);
      s += `<path d="${pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(p[0])} ${fmt(p[1])}`).join(' ')}" fill="none" stroke="${T.ink}" stroke-width="1.5"/>`;
      const minI = vals.indexOf(mn), maxI = vals.indexOf(mx);
      s += `<circle cx="${fmt(pts[minI][0])}" cy="${fmt(pts[minI][1])}" r="2.4" fill="${T.down}"/>`;
      s += `<circle cx="${fmt(pts[maxI][0])}" cy="${fmt(pts[maxI][1])}" r="2.4" fill="${T.up}"/>`;
      s += `<circle cx="${fmt(pts[pts.length - 1][0])}" cy="${fmt(pts[pts.length - 1][1])}" r="2.8" fill="${T.accent}"/>`;
    }
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 59. UPTIME-STRIP (F22) — Multi-Service Daily Uptime / Incident Strip
// ============================================================================
export function renderUptimeStrip(spec) {
  const {
    id = '', title = '', subtitle = '',
    services = [], // [{ name, statuses: ('ok'|'warn'|'down')[], sla? }]
    width = 680
  } = spec ?? {};
  if (!Array.isArray(services) || !services.length) throw new Error('uptime-strip requires non-empty services');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 14, padR = 72;
  const labelW = Math.min(145, Math.max(90, Math.max(...services.map(sv => String(sv.name).length)) * 11));
  const plotX = padL + labelW;
  const plotW = Math.max(200, width - plotX - padR);
  const rowH = 30;
  const H = topY + services.length * rowH + 20;

  let s = svgHeader(width, H, title || '服务可用性状态条带图', id, 'uptime-strip');
  s += header.svg;

  services.forEach((sv, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    const arr = sv.statuses || [];
    const okCount = arr.filter(x => x === 'ok' || x === 1).length;
    const sla = sv.sla != null ? Number(sv.sla) : (arr.length ? (okCount / arr.length) * 100 : 100);
    const barGap = 2;
    const bw = Math.max(3, (plotW - Math.max(0, arr.length - 1) * barGap) / Math.max(1, arr.length));

    s += `<g class="ig-entity-item" data-ig-entity="${esc(sv.entity || sv.name)}" data-ig-label="${esc(sv.name)}" data-ig-value="SLA ${sla.toFixed(2)}%" data-ig-detail="正常 ${okCount}/${arr.length} 周期" style="cursor:pointer">`;
    s += `<text x="${fmt(plotX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11" font-weight="600">${esc(sv.name)}</text>`;
    arr.forEach((st, i) => {
      const col = (st === 'down' || st === 0) ? T.down : (st === 'warn' || st === 0.5) ? T.warning : T.up;
      s += `<rect x="${fmt(plotX + i * (bw + barGap))}" y="${fmt(cy - 9)}" width="${fmt(bw)}" height="18" rx="1.5" fill="${col}" opacity="${st === 'ok' || st === 1 ? 0.78 : 0.96}"/>`;
    });
    const slaCol = sla >= 99 ? T.up : sla >= 95 ? T.warning : T.down;
    s += `<text x="${fmt(plotX + plotW + 8)}" y="${fmt(cy + 4)}" fill="${slaCol}" font-size="10.5" font-weight="700" font-family="${T.fontMono}">${sla.toFixed(1)}%</text>`;
    s += '</g>';
  });

  s += `<text x="${fmt(plotX)}" y="${fmt(H - 5)}" fill="${T.muted}" font-size="9.5">■ 绿=正常 · ■ 黄=降级 · ■ 红=中断</text>`;
  return s + '</svg>';
}

// ============================================================================
// 60. CONTOUR-MATRIX (F15/F20) — 2D Scalar Field Response Surface + Threshold
// ============================================================================
export function renderContourMatrix(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    xLabels = [], yLabels = [], grid = [], // grid[row][col]
    threshold = null,
    width = 360, height = 275
  } = spec ?? {};
  if (!grid.length || !grid[0]?.length) throw new Error('contour-matrix requires 2D grid');

  const rows = grid.length, cols = grid[0].length;
  const flat = grid.flat().map(Number).filter(Number.isFinite);
  const mn = Math.min(...flat), mx = Math.max(...flat);
  const span = Math.max(1e-6, mx - mn);

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 44, padR = 16, padB = 34;
  const plotW = Math.max(160, width - padL - padR);
  const plotH = Math.max(130, height - topY - padB);
  const H = topY + plotH + padB;
  const cw = plotW / cols, ch = plotH / rows;

  let s = svgHeader(width, H, title || '二维标量场等值网格图', id, 'contour-matrix');
  s += header.svg;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = Number(grid[r][c]);
      const ratio = (v - mn) / span;
      const fill = ratio >= 0.5
        ? `color-mix(in srgb, ${T.up} ${Math.round(15 + (ratio - 0.5) * 165)}%, ${T.surface})`
        : `color-mix(in srgb, ${T.accent} ${Math.round(15 + (0.5 - ratio) * 150)}%, ${T.surface})`;
      const x = padL + c * cw, y = topY + r * ch;
      const above = threshold != null && v >= Number(threshold);
      s += `<rect class="ig-entity-item" x="${fmt(x)}" y="${fmt(y)}" width="${fmt(cw)}" height="${fmt(ch)}" fill="${fill}" stroke="${above ? T.ink : T.surface}" stroke-width="${above ? 1.4 : 0.4}" data-ig-entity="c-${r}-${c}" data-ig-label="(${xLabels[c] ?? c}, ${yLabels[r] ?? r})" data-ig-value="${esc(defaultFmt(v, unit))}" data-ig-detail="${above ? '≥ 等值阈值区' : '标量场强度'}" style="cursor:pointer"/>`;
    }
  }

  // Axis ticks
  [0, Math.floor((cols - 1) / 2), cols - 1].forEach(c => {
    s += `<text x="${fmt(padL + c * cw + cw / 2)}" y="${fmt(topY + plotH + 14)}" text-anchor="middle" fill="${T.muted}" font-size="9" font-family="${T.fontMono}">${esc(xLabels[c] ?? c)}</text>`;
  });
  [0, Math.floor((rows - 1) / 2), rows - 1].forEach(r => {
    s += `<text x="${fmt(padL - 6)}" y="${fmt(topY + r * ch + ch / 2 + 3)}" text-anchor="end" fill="${T.muted}" font-size="9" font-family="${T.fontMono}">${esc(yLabels[r] ?? r)}</text>`;
  });
  s += `<text x="${padL}" y="${fmt(topY + plotH + 28)}" fill="${T.muted}" font-size="9" font-family="${T.fontMono}">场强 [${defaultFmt(mn, unit)}, ${defaultFmt(mx, unit)}]${threshold != null ? ` · 黑框 ≥ ${defaultFmt(Number(threshold), unit)}` : ''}</text>`;

  return s + '</svg>';
}

export const SPATIAL_CHART_RENDERERS = {
  'tile-grid-map': renderTileGridMap,
  'geo-flow-map': renderGeoFlowMap,
  'arc-network': renderArcNetwork,
  'dendrogram-tree': renderDendrogramTree,
  'icicle-flame': renderIcicleFlame,
  'word-weight': renderWordWeight,
  'topic-timeline': renderTopicTimeline,
  'sparkline-matrix': renderSparklineMatrix,
  'uptime-strip': renderUptimeStrip,
  'contour-matrix': renderContourMatrix
};
