// Route A1 Extended Publication Chart Kit (10 additional multi-family charts, #11-#20)
// Operationalizes catalog families F01-F08 & F23:
// 11. sankey-flow     (F06 Flows)        — multi-stage curved ribbon flow with node totals
// 12. marimekko       (F05 Composition)  — McKinsey/FT 2D variable-width mosaic chart
// 13. treemap         (F05 Hierarchy)    — squarified proportional hierarchy with auto WCAG ink
// 14. beeswarm-strip  (F03 Distribution) — deterministic non-overlapping sample swarm + IQR + median
// 15. ridgeline-dist  (F03 Distribution) — smooth stacked KDE density profiles (Nature / Pudding)
// 16. dumbbell-gap    (F01 Comparison)   — paired gap bridge with directed delta callout
// 17. bump-rank       (F02/F01 Ranking)  — smooth S-curve rank overtaking across periods
// 18. waffle-unit     (F05/F23 Isotype)  — 10x10 unit square/dot matrix (Otto Neurath / Reuters)
// 19. funnel-stage    (F06/F12 Funnel)   — conversion stage trapezoid with step-to-step rate bridges
// 20. upset-sets      (F08 Sets)         — Nature Methods UpSet intersection matrix + cardinality bars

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

function titleBlock(title, subtitle, x = 14, y = 22) {
  let out = '';
  let ny = y;
  if (title) { out += `<text x="${x}" y="${ny}" fill="${T.ink}" font-size="14" font-weight="700">${esc(title)}</text>`; ny += 16; }
  if (subtitle) { out += `<text x="${x}" y="${ny}" fill="${T.muted}" font-size="11">${esc(subtitle)}</text>`; ny += 14; }
  return { svg: out, y: ny };
}

function hexLum(hex) {
  const clean = String(hex || '').replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(clean)) return 0.5;
  const [r, g, b] = [0, 2, 4].map(i => {
    const c = parseInt(clean.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// ============================================================================
// 11. SANKEY-FLOW (F06) — Multi-Stage Curved Proportional Ribbon Flow
// ============================================================================
export function renderSankeyFlow(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    nodes = [], links = [], stageLabels = [],
    width = 680, height = 236
  } = spec ?? {};
  if (!nodes.length || !links.length) throw new Error('sankey-flow requires nodes and links');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + (stageLabels.length ? 22 : 10);
  const padX = 112;
  const nodeW = 14;
  const plotH = Math.max(130, height - topY - 14);
  const H = topY + plotH + 14;

  const maxStage = Math.max(...nodes.map(n => Number(n.stage) || 0));
  const stageX = st => maxStage === 0 ? padX : padX + (st / maxStage) * (width - padX * 2 - nodeW);

  // Compute node totals from incoming / outgoing links
  const inSum = new Map(nodes.map(n => [n.id, 0]));
  const outSum = new Map(nodes.map(n => [n.id, 0]));
  for (const lk of links) {
    const v = Math.max(0, Number(lk.value) || 0);
    outSum.set(lk.source, (outSum.get(lk.source) || 0) + v);
    inSum.set(lk.target, (inSum.get(lk.target) || 0) + v);
  }
  const nodeVal = new Map(nodes.map(n => [n.id, Math.max(inSum.get(n.id) || 0, outSum.get(n.id) || 0, Number(n.value) || 1)]));

  // Group nodes by stage and compute shared vertical scale
  const byStage = new Map();
  for (const n of nodes) {
    const st = Number(n.stage) || 0;
    if (!byStage.has(st)) byStage.set(st, []);
    byStage.get(st).push(n);
  }
  const gap = 12;
  let pxPerUnit = Infinity;
  for (const list of byStage.values()) {
    const sum = list.reduce((a, n) => a + nodeVal.get(n.id), 0);
    const avail = Math.max(40, plotH - gap * Math.max(0, list.length - 1));
    pxPerUnit = Math.min(pxPerUnit, avail / Math.max(1e-6, sum));
  }

  const layout = new Map();
  for (const [st, list] of byStage.entries()) {
    const totalH = list.reduce((a, n) => a + nodeVal.get(n.id) * pxPerUnit, 0) + gap * Math.max(0, list.length - 1);
    let y = topY + (plotH - totalH) / 2;
    list.forEach((n, idx) => {
      const h = Math.max(6, nodeVal.get(n.id) * pxPerUnit);
      const col = n.role === 'risk' ? T.down : n.role === 'positive' ? T.up : n.role === 'warning' ? T.warning : T.series[idx % 4];
      layout.set(n.id, { ...n, x: stageX(st), y, h, col, outOff: 0, inOff: 0, val: nodeVal.get(n.id) });
      y += h + gap;
    });
  }

  let s = svgHeader(width, H, title || '多阶段桑基流向图', id, 'sankey-flow');
  s += header.svg;

  stageLabels.forEach((lbl, st) => {
    const x = stageX(st) + nodeW / 2;
    s += `<text x="${fmt(x)}" y="${fmt(topY - 8)}" text-anchor="middle" fill="${T.muted}" font-size="10.5" font-weight="700" font-family="${T.fontMono}">${esc(lbl)}</text>`;
  });

  // Curved Bezier ribbons
  for (const lk of links) {
    const src = layout.get(lk.source);
    const dst = layout.get(lk.target);
    if (!src || !dst) continue;
    const v = Math.max(0, Number(lk.value) || 0);
    const t = Math.max(2, v * pxPerUnit);
    const y0 = src.y + src.outOff + t / 2;
    const y1 = dst.y + dst.inOff + t / 2;
    src.outOff += t;
    dst.inOff += t;
    const x0 = src.x + nodeW;
    const x1 = dst.x;
    const mx = (x0 + x1) / 2;
    const col = lk.role === 'risk' ? T.down : src.col;
    s += `<path class="ig-entity-item" data-ig-entity="${esc(src.entity || src.id)}" data-ig-label="${esc(src.label)} → ${esc(dst.label)}" data-ig-value="${esc(defaultFmt(v, unit))}" data-ig-detail="流向占比 ${((v / Math.max(1e-6, src.val)) * 100).toFixed(1)}%" d="M${fmt(x0)} ${fmt(y0)} C${fmt(mx)} ${fmt(y0)}, ${fmt(mx)} ${fmt(y1)}, ${fmt(x1)} ${fmt(y1)}" fill="none" stroke="${col}" stroke-width="${fmt(t)}" stroke-opacity="0.32" style="cursor:pointer"/>`;
  }

  // Node bars & crisp outside/adjacent labels
  for (const nd of layout.values()) {
    const isLeft = (Number(nd.stage) || 0) === 0;
    const isRight = (Number(nd.stage) || 0) === maxStage;
    const lx = isLeft ? nd.x - 8 : isRight ? nd.x + nodeW + 8 : nd.x + nodeW / 2;
    const anchor = isLeft ? 'end' : isRight ? 'start' : 'middle';
    const ly = isLeft || isRight ? nd.y + nd.h / 2 + 4 : nd.y - 5;
    s += `<g class="ig-entity-item" data-ig-entity="${esc(nd.entity || nd.id)}" data-ig-label="${esc(nd.label)}" data-ig-value="${esc(nd.display ?? defaultFmt(nd.val, unit))}" data-ig-detail="流量守恒节点" style="cursor:pointer">`;
    s += `<rect x="${fmt(nd.x)}" y="${fmt(nd.y)}" width="${nodeW}" height="${fmt(nd.h)}" fill="${nd.col}"/>`;
    s += `<text x="${fmt(lx)}" y="${fmt(ly)}" text-anchor="${anchor}" fill="${T.ink}" font-size="10.8" font-weight="600" paint-order="stroke" stroke="${T.surface}" stroke-width="3">${esc(nd.label)} <tspan fill="${T.muted}" font-family="${T.fontMono}" font-size="10">${esc(nd.display ?? defaultFmt(nd.val, unit))}</tspan></text>`;
    s += '</g>';
  }
  return s + '</svg>';
}

// ============================================================================
// 12. MARIMEKKO (F05) — 2D Variable-Width Composition Mosaic (McKinsey / FT)
// ============================================================================
export function renderMarimekko(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    columns = [], seriesNames = [], palette = ['#0F5499', '#0D7680', '#9E5B08', '#990F3D'],
    width = 680, height = 248
  } = spec ?? {};
  if (!columns.length) throw new Error('marimekko requires non-empty columns');

  const header = titleBlock(title, subtitle, 14, 22);
  const legendY = header.y + 8;
  const topY = legendY + 20;
  const padL = 38, padR = 16;
  const plotW = width - padL - padR;
  const plotH = Math.max(120, height - topY - 38);
  const H = topY + plotH + 38;

  const colTotals = columns.map(c => (c.segments || []).reduce((a, v) => a + Math.max(0, Number(v) || 0), 0));
  const grand = Math.max(1e-6, colTotals.reduce((a, b) => a + b, 0));
  const gap = 3;
  const usableW = plotW - gap * Math.max(0, columns.length - 1);

  let s = svgHeader(width, H, title || '二维比例面积梅克图', id, 'marimekko');
  s += header.svg;

  // Compact top legend
  let lx = padL;
  seriesNames.forEach((nm, i) => {
    const col = palette[i % palette.length];
    s += `<rect x="${fmt(lx)}" y="${fmt(legendY - 8)}" width="9" height="9" fill="${col}"/>`;
    s += `<text x="${fmt(lx + 13)}" y="${fmt(legendY)}" fill="${T.muted}" font-size="10.5">${esc(nm)}</text>`;
    lx += 24 + String(nm).length * 11;
  });

  // Left % axis
  [0, 50, 100].forEach(pct => {
    const y = topY + plotH - (pct / 100) * plotH;
    s += `<text x="${padL - 6}" y="${fmt(y + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${pct}%</text>`;
  });

  let cx = padL;
  columns.forEach((col, cIdx) => {
    const tot = colTotals[cIdx];
    const cw = Math.max(14, (tot / grand) * usableW);
    const sharePct = (tot / grand) * 100;
    let cy = topY;
    (col.segments || []).forEach((segVal, sIdx) => {
      const v = Math.max(0, Number(segVal) || 0);
      const segPct = tot > 0 ? (v / tot) * 100 : 0;
      const sh = (segPct / 100) * plotH;
      const fill = palette[sIdx % palette.length];
      const ink = hexLum(fill) < 0.36 ? '#FFFFFF' : '#141A21';
      const sName = seriesNames[sIdx] || `项 ${sIdx + 1}`;
      s += `<g class="ig-entity-item" data-ig-entity="${esc(col.entity || col.label)}" data-ig-label="${esc(col.label)} · ${esc(sName)}" data-ig-value="${esc(defaultFmt(v, unit))}（占该栏 ${segPct.toFixed(1)}%）" data-ig-detail="${esc(col.label)} 占总盘 ${sharePct.toFixed(1)}%" style="cursor:pointer">`;
      s += `<rect x="${fmt(cx)}" y="${fmt(cy)}" width="${fmt(cw)}" height="${fmt(Math.max(1, sh - 1))}" fill="${fill}"/>`;
      if (cw >= 46 && sh >= 18) {
        s += `<text x="${fmt(cx + cw / 2)}" y="${fmt(cy + sh / 2 + 4)}" text-anchor="middle" fill="${ink}" font-size="10" font-weight="700" font-family="${T.fontMono}">${segPct.toFixed(0)}%</text>`;
      }
      s += '</g>';
      cy += sh;
    });
    // Column bottom label + total share
    if (cw >= 20) {
      s += `<text x="${fmt(cx + cw / 2)}" y="${fmt(topY + plotH + 15)}" text-anchor="middle" fill="${T.ink}" font-size="${cw >= 36 ? 10.5 : 9}" font-weight="700">${esc(col.label)}</text>`;
      s += `<text x="${fmt(cx + cw / 2)}" y="${fmt(topY + plotH + 28)}" text-anchor="middle" fill="${T.muted}" font-size="${cw >= 36 ? 9.5 : 8.5}" font-family="${T.fontMono}">${sharePct.toFixed(0)}%</text>`;
    }
    cx += cw + gap;
  });

  return s + '</svg>';
}

// ============================================================================
// 13. TREEMAP (F05) — Slice-and-Dice Balanced Proportional Treemap (Auto WCAG Ink)
// ============================================================================
function layoutTreemapRects(items, x, y, w, h, out = []) {
  if (!items.length || w <= 0 || h <= 0) return out;
  if (items.length === 1) {
    out.push({ ...items[0], x, y, w, h });
    return out;
  }
  const total = items.reduce((a, b) => a + b.value, 0);
  let acc = 0, split = 1;
  for (let i = 0; i < items.length - 1; i++) {
    acc += items[i].value;
    split = i + 1;
    if (acc >= total * 0.45) break;
  }
  const first = items.slice(0, split);
  const rest = items.slice(split);
  const frac = first.reduce((a, b) => a + b.value, 0) / Math.max(1e-6, total);
  if (w >= h) {
    const w1 = w * frac;
    layoutTreemapRects(first, x, y, w1, h, out);
    layoutTreemapRects(rest, x + w1, y, w - w1, h, out);
  } else {
    const h1 = h * frac;
    layoutTreemapRects(first, x, y, w, h1, out);
    layoutTreemapRects(rest, x, y + h1, w, h - h1, out);
  }
  return out;
}

export function renderTreemap(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    items = [], palette = ['#0F5499', '#0D7680', '#5C8AB8', '#9E5B08', '#990F3D', '#6E7F91'],
    width = 680, height = 228
  } = spec ?? {};
  if (!items.length) throw new Error('treemap requires non-empty items');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 8;
  const padX = 14;
  const plotW = width - padX * 2;
  const plotH = Math.max(120, height - topY - 12);
  const H = topY + plotH + 12;

  const sorted = [...items].map((it, idx) => ({ ...it, value: Math.max(1, Number(it.value) || 0), _idx: idx }))
    .sort((a, b) => b.value - a.value);
  const grand = sorted.reduce((a, b) => a + b.value, 0);
  const rects = layoutTreemapRects(sorted, padX, topY, plotW, plotH, []);

  let s = svgHeader(width, H, title || '层级矩形树图', id, 'treemap');
  s += header.svg;

  rects.forEach((rc, i) => {
    const fill = rc.color || (rc.role === 'risk' ? '#990F3D' : palette[i % palette.length]);
    const ink = hexLum(fill) < 0.36 ? '#FFFFFF' : '#141A21';
    const pct = (rc.value / Math.max(1e-6, grand)) * 100;
    const rw = Math.max(2, rc.w - 2.5);
    const rh = Math.max(2, rc.h - 2.5);
    s += `<g class="ig-entity-item" data-ig-entity="${esc(rc.entity || rc.id || rc.label)}" data-ig-label="${esc(rc.label)}" data-ig-value="${esc(rc.display ?? defaultFmt(rc.value, unit))}（${pct.toFixed(1)}%）" data-ig-detail="${esc(rc.group || '层级占比')}" style="cursor:pointer">`;
    s += `<rect x="${fmt(rc.x + 1.25)}" y="${fmt(rc.y + 1.25)}" width="${fmt(rw)}" height="${fmt(rh)}" fill="${fill}"/>`;
    if (rw >= 102 && rh >= 36) {
      s += `<text x="${fmt(rc.x + 8)}" y="${fmt(rc.y + 18)}" fill="${ink}" font-size="11" font-weight="700">${esc(rc.label)}</text>`;
      s += `<text x="${fmt(rc.x + 8)}" y="${fmt(rc.y + 32)}" fill="${ink}" font-size="9.8" opacity="0.9" font-family="${T.fontMono}">${esc(rc.display ?? defaultFmt(rc.value, unit))} · ${pct.toFixed(1)}%</text>`;
    } else if (rw >= 52 && rh >= 34) {
      s += `<text x="${fmt(rc.x + 6)}" y="${fmt(rc.y + 17)}" fill="${ink}" font-size="10.2" font-weight="700">${esc(rc.label)}</text>`;
      s += `<text x="${fmt(rc.x + 6)}" y="${fmt(rc.y + 30)}" fill="${ink}" font-size="9.5" opacity="0.9" font-family="${T.fontMono}">${pct.toFixed(1)}%</text>`;
    } else if (rw >= 32 && rh >= 18) {
      s += `<text x="${fmt(rc.x + 5)}" y="${fmt(rc.y + 14)}" fill="${ink}" font-size="9.2" font-weight="700">${pct.toFixed(0)}%</text>`;
    }
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 14. BEESWARM-STRIP (F03) — Non-Overlapping Sample Swarm + IQR + Median
// ============================================================================
export function renderBeeswarmStrip(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '%',
    groups = [], threshold = null,
    width = 680
  } = spec ?? {};
  if (!groups.length) throw new Error('beeswarm-strip requires non-empty groups');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 20;
  const rowH = 46;
  const padL = Math.min(92, Math.round(width * 0.25)), padR = 24;
  const plotW = width - padL - padR;
  const H = topY + groups.length * rowH + 26;

  const allVals = groups.flatMap(g => (g.points || []).map(p => Number(typeof p === 'object' ? p.value : p))).filter(Number.isFinite);
  if (threshold && Number.isFinite(threshold.value)) allVals.push(Number(threshold.value));
  const vMin = Math.min(0, Math.min(...allVals));
  const vMax = Math.max(...allVals) * 1.08;
  const px = v => padL + ((v - vMin) / Math.max(1e-6, vMax - vMin)) * plotW;

  let s = svgHeader(width, H, title || '蜂群分布与四分位图', id, 'beeswarm-strip');
  s += header.svg;

  // Vertical grid ticks
  [0, 0.25, 0.5, 0.75, 1].forEach(k => {
    const v = vMin + (vMax - vMin) * k;
    const x = px(v);
    s += `<line x1="${fmt(x)}" y1="${topY - 4}" x2="${fmt(x)}" y2="${fmt(topY + groups.length * rowH - 4)}" stroke="${T.border}" stroke-width="0.7" stroke-dasharray="2 3"/>`;
    s += `<text x="${fmt(x)}" y="${fmt(topY + groups.length * rowH + 12)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${v.toFixed(0)}${esc(unit)}</text>`;
  });

  if (threshold && Number.isFinite(threshold.value)) {
    const tx = px(Number(threshold.value));
    s += `<line x1="${fmt(tx)}" y1="${topY - 8}" x2="${fmt(tx)}" y2="${fmt(topY + groups.length * rowH - 2)}" stroke="${T.down}" stroke-width="1.3" stroke-dasharray="4 3"/>`;
    s += `<text x="${fmt(tx - 5)}" y="${topY - 4}" text-anchor="end" fill="${T.down}" font-size="9.8" font-weight="700">${esc(threshold.label || '警戒线')} ${threshold.value}${esc(unit)}</text>`;
  }

  const dotR = 3.8;
  groups.forEach((grp, gIdx) => {
    const cy = topY + gIdx * rowH + rowH / 2;
    const pts = (grp.points || []).map((p, i) => typeof p === 'object' ? p : { label: `${grp.name}#${i + 1}`, value: Number(p) })
      .filter(p => Number.isFinite(Number(p.value)))
      .sort((a, b) => Number(a.value) - Number(b.value));
    const vals = pts.map(p => Number(p.value));
    const q1 = vals[Math.floor(vals.length * 0.25)] ?? 0;
    const med = vals[Math.floor(vals.length * 0.5)] ?? 0;
    const q3 = vals[Math.floor(vals.length * 0.75)] ?? 0;

    s += `<text x="${padL - 10}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11.5" font-weight="600">${esc(grp.name)}</text>`;
    // Subtle IQR band + median tick
    s += `<rect x="${fmt(px(q1))}" y="${fmt(cy - 11)}" width="${fmt(Math.max(2, px(q3) - px(q1)))}" height="22" fill="${T.subtle}" opacity="0.8"/>`;
    s += `<line x1="${fmt(px(med))}" y1="${fmt(cy - 14)}" x2="${fmt(px(med))}" y2="${fmt(cy + 14)}" stroke="${T.ink}" stroke-width="2"/>`;

    // Deterministic beeswarm vertical packing (zero overlapping dots!)
    const placed = [];
    for (const pt of pts) {
      const x = px(Number(pt.value));
      let bestDy = 0;
      const candidates = [0, -8, 8, -15, 15, -21, 21];
      for (const dy of candidates) {
        const hit = placed.some(o => Math.hypot(o.x - x, o.dy - dy) < dotR * 2.15);
        if (!hit) { bestDy = dy; break; }
      }
      placed.push({ x, dy: bestDy });
      const over = threshold && Number(pt.value) >= Number(threshold.value);
      const fill = over ? T.down : T.series[gIdx % 3];
      s += `<circle class="ig-entity-item" cx="${fmt(x)}" cy="${fmt(cy + bestDy)}" r="${dotR}" fill="${fill}" stroke="${T.surface}" stroke-width="1" data-ig-entity="${esc(pt.entity || pt.label)}" data-ig-label="${esc(pt.label)}" data-ig-value="${Number(pt.value).toFixed(1)}${esc(unit)}" data-ig-detail="${esc(grp.name)} · 中位 ${med.toFixed(1)}${esc(unit)}" style="cursor:pointer"/>`;
    }
  });

  return s + '</svg>';
}

// ============================================================================
// 15. RIDGELINE-DIST (F03) — Stacked Smooth Density Ridges (Nature / Pudding)
// ============================================================================
export function renderRidgelineDist(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '%',
    xMin = 0, xMax = 50,
    series = [],
    width = 680
  } = spec ?? {};
  if (!series.length) throw new Error('ridgeline-dist requires non-empty series');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 18;
  const stepY = 34;
  const peakH = 44;
  const padL = 88, padR = 24;
  const plotW = width - padL - padR;
  const H = topY + series.length * stepY + 34;
  const px = v => padL + ((v - xMin) / Math.max(1e-6, xMax - xMin)) * plotW;

  let s = svgHeader(width, H, title || '山脊密度分布图', id, 'ridgeline-dist');
  s += header.svg;

  // Compute Gaussian KDE curve for each series
  const bins = 44;
  const xs = Array.from({ length: bins }, (_, i) => xMin + (i / (bins - 1)) * (xMax - xMin));
  const curves = series.map(sr => {
    const samples = (sr.samples || []).map(Number).filter(Number.isFinite);
    const bw = Math.max(1.5, (xMax - xMin) * 0.085);
    const ys = xs.map(x => samples.reduce((acc, v) => acc + Math.exp(-0.5 * ((x - v) / bw) ** 2), 0));
    const maxD = Math.max(1e-6, ...ys);
    const mean = samples.reduce((a, b) => a + b, 0) / Math.max(1, samples.length);
    return { sr, ys: ys.map(d => d / maxD), mean };
  });

  curves.forEach(({ sr, ys, mean }, idx) => {
    const baseY = topY + (idx + 1) * stepY;
    const col = sr.role === 'risk' ? T.down : T.series[idx % 4];
    const pts = xs.map((x, i) => `${fmt(px(x))},${fmt(baseY - ys[i] * peakH)}`);
    const lineD = 'M' + pts.join(' L');
    const areaD = `${lineD} L${fmt(px(xMax))},${fmt(baseY)} L${fmt(px(xMin))},${fmt(baseY)} Z`;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(sr.entity || sr.name)}" data-ig-label="${esc(sr.name)}" data-ig-value="均值 ${mean.toFixed(1)}${esc(unit)}" data-ig-detail="样本数 ${(sr.samples || []).length}" style="cursor:pointer">`;
    s += `<path d="${areaD}" fill="${col}" fill-opacity="0.22"/>`;
    s += `<path d="${lineD}" fill="none" stroke="${col}" stroke-width="1.8"/>`;
    s += `<line x1="${padL}" y1="${fmt(baseY)}" x2="${width - padR}" y2="${fmt(baseY)}" stroke="${T.border}" stroke-width="0.9"/>`;
    s += `<line x1="${fmt(px(mean))}" y1="${fmt(baseY - 12)}" x2="${fmt(px(mean))}" y2="${fmt(baseY)}" stroke="${T.ink}" stroke-width="1.6"/>`;
    s += `<text x="${padL - 10}" y="${fmt(baseY - 2)}" text-anchor="end" fill="${T.ink}" font-size="11" font-weight="600">${esc(sr.name)}</text>`;
    s += '</g>';
  });

  // Bottom X ticks
  [0, 0.25, 0.5, 0.75, 1].forEach(k => {
    const v = xMin + (xMax - xMin) * k;
    s += `<text x="${fmt(px(v))}" y="${fmt(H - 10)}" text-anchor="middle" fill="${T.muted}" font-size="9.8" font-family="${T.fontMono}">${v.toFixed(0)}${esc(unit)}</text>`;
  });

  return s + '</svg>';
}

// ============================================================================
// 16. DUMBBELL-GAP (F01) — Paired Gap Bridge (FT / Pew Research / Economist)
// ============================================================================
export function renderDumbbellGap(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '%',
    startLabel = '基期/基准', endLabel = '本期/实际',
    items = [],
    width = 680
  } = spec ?? {};
  if (!items.length) throw new Error('dumbbell-gap requires non-empty items');

  const header = titleBlock(title, subtitle, 14, 22);
  const legendY = header.y + 9;
  const topY = legendY + 16;
  const rowH = 34;
  const padL = Math.min(104, Math.round(width * 0.25));
  const padR = 62;
  const plotW = Math.max(110, width - padL - padR);
  const H = topY + items.length * rowH + 22;

  const vals = items.flatMap(it => [Number(it.start), Number(it.end)]).filter(Number.isFinite);
  const rawMin = Math.min(...vals);
  const rawMax = Math.max(...vals);
  const rawSpan = Math.max(1, rawMax - rawMin);
  // Zoom cleanly onto non-zero band when values sit in a tight upper range (e.g. 36%–50%) so dumbbells never collapse into tiny dots
  const vMin = rawMin > 0 && rawSpan < rawMax * 0.45 ? Math.max(0, Math.floor((rawMin - rawSpan * 0.25) / 5) * 5) : Math.min(0, rawMin);
  const rawVMax = Math.ceil((rawMax + rawSpan * 0.2) / 5) * 5;
  const vMax = unit === '%' && rawMax <= 100 ? Math.min(100, rawVMax) : rawVMax;
  const px = v => padL + ((v - vMin) / Math.max(1e-6, vMax - vMin)) * plotW;

  let s = svgHeader(width, H, title || '哑铃差距对比图', id, 'dumbbell-gap');
  s += header.svg;

  // Compact dot legend safely inside any width >= 300px
  const lx0 = 18;
  const lx1 = lx0 + 68;
  const lx2 = lx1 + 112;
  s += `<circle cx="${lx0}" cy="${legendY - 3}" r="3.8" fill="${T.surface}" stroke="${T.muted}" stroke-width="1.7"/><text x="${lx0 + 8}" y="${legendY + 1}" fill="${T.muted}" font-size="10">${esc(startLabel)}</text>`;
  s += `<circle cx="${lx1}" cy="${legendY - 3}" r="4.2" fill="${T.up}"/><text x="${lx1 + 8}" y="${legendY + 1}" fill="${T.muted}" font-size="10">${esc(endLabel)}（改善）</text>`;
  s += `<circle cx="${lx2}" cy="${legendY - 3}" r="4.2" fill="${T.down}"/><text x="${lx2 + 8}" y="${legendY + 1}" fill="${T.muted}" font-size="10">回落</text>`;

  [0, 0.5, 1].forEach(k => {
    const v = vMin + (vMax - vMin) * k;
    const x = px(v);
    s += `<line x1="${fmt(x)}" y1="${topY - 4}" x2="${fmt(x)}" y2="${fmt(topY + items.length * rowH - 4)}" stroke="${T.border}" stroke-width="0.7" stroke-dasharray="2 3"/>`;
    s += `<text x="${fmt(x)}" y="${fmt(topY + items.length * rowH + 12)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${v.toFixed(0)}${esc(unit)}</text>`;
  });

  items.forEach((it, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    const x1 = px(Number(it.start));
    const x2 = px(Number(it.end));
    const diff = Number(it.end) - Number(it.start);
    const positive = it.invertPolarity ? diff <= 0 : diff >= 0;
    const col = positive ? T.up : T.down;
    const sign = diff >= 0 ? '+' : '−';
    const deltaUnit = spec?.deltaUnit ?? (unit === '%' ? 'pp' : unit);
    const gapDisp = `${sign}${Math.abs(diff).toFixed(1)}${deltaUnit}`;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(it.entity || it.label)}" data-ig-label="${esc(it.label)}" data-ig-value="${Number(it.start).toFixed(1)}${esc(unit)} → ${Number(it.end).toFixed(1)}${esc(unit)}（${esc(gapDisp)}）" data-ig-detail="${esc(it.note || `${startLabel} vs ${endLabel}`)}" style="cursor:pointer">`;
    s += `<text x="${padL - 10}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11.5" font-weight="600">${esc(it.label)}</text>`;
    s += `<line x1="${fmt(x1)}" y1="${fmt(cy)}" x2="${fmt(x2)}" y2="${fmt(cy)}" stroke="${col}" stroke-width="3" stroke-linecap="round"/>`;
    s += `<circle cx="${fmt(x1)}" cy="${fmt(cy)}" r="4.2" fill="${T.surface}" stroke="${T.muted}" stroke-width="1.8"/>`;
    s += `<circle cx="${fmt(x2)}" cy="${fmt(cy)}" r="4.8" fill="${col}"/>`;
    s += `<text x="${width - padR + 10}" y="${fmt(cy + 4)}" fill="${col}" font-size="11" font-weight="700" font-family="${T.fontMono}">${esc(gapDisp)}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 17. BUMP-RANK (F02/F01) — Smooth S-Curve Multi-Period Ranking Chart
// ============================================================================
export function renderBumpRank(spec) {
  const {
    id = '', title = '', subtitle = '',
    periods = [], series = [],
    width = 680, height = 228
  } = spec ?? {};
  if (!periods.length || !series.length) throw new Error('bump-rank requires periods and series');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 22;
  const padL = 104, padR = 104;
  const plotW = width - padL - padR;
  const maxRank = Math.max(...series.flatMap(sr => sr.ranks || [1]), series.length);
  const plotH = Math.max(120, height - topY - 18);
  const H = topY + plotH + 18;
  const n = periods.length;
  const xAt = i => padL + (n > 1 ? (i / (n - 1)) * plotW : plotW / 2);
  const yAt = rk => topY + ((rk - 1) / Math.max(1, maxRank - 1)) * plotH;

  let s = svgHeader(width, H, title || '多期排名跃迁凹凸图', id, 'bump-rank');
  s += header.svg;

  periods.forEach((p, i) => {
    const x = xAt(i);
    s += `<line x1="${fmt(x)}" y1="${topY - 6}" x2="${fmt(x)}" y2="${fmt(topY + plotH + 6)}" stroke="${T.border}" stroke-width="0.7" stroke-dasharray="2 3"/>`;
    s += `<text x="${fmt(x)}" y="${topY - 11}" text-anchor="middle" fill="${T.muted}" font-size="10.5" font-weight="700" font-family="${T.fontMono}">${esc(p)}</text>`;
  });

  series.forEach((sr, idx) => {
    const ranks = sr.ranks || [];
    const col = sr.role === 'risk' ? T.down : sr.highlight ? T.accent : T.series[idx % 4];
    const bold = Boolean(sr.highlight || sr.role === 'risk');
    let d = '';
    ranks.forEach((rk, i) => {
      const x = xAt(i), y = yAt(rk);
      if (i === 0) d = `M${fmt(x)} ${fmt(y)}`;
      else {
        const px = xAt(i - 1), py = yAt(ranks[i - 1]);
        const mx = (px + x) / 2;
        d += ` C${fmt(mx)} ${fmt(py)}, ${fmt(mx)} ${fmt(y)}, ${fmt(x)} ${fmt(y)}`;
      }
    });
    const firstR = ranks[0], lastR = ranks[ranks.length - 1];
    const shift = firstR - lastR;
    const shiftText = shift === 0 ? '持平' : (shift > 0 ? `升 ${shift} 位` : `降 ${Math.abs(shift)} 位`);

    s += `<g class="ig-entity-item" data-ig-entity="${esc(sr.entity || sr.name)}" data-ig-label="${esc(sr.name)}" data-ig-value="#${firstR} → #${lastR}（${esc(shiftText)}）" data-ig-detail="${esc(periods[0])} 至 ${esc(periods[n - 1])} 排名轨迹" style="cursor:pointer">`;
    s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${bold ? 2.8 : 1.7}" stroke-linecap="round"/>`;
    ranks.forEach((rk, i) => {
      s += `<circle cx="${fmt(xAt(i))}" cy="${fmt(yAt(rk))}" r="${bold ? 4 : 3}" fill="${T.surface}" stroke="${col}" stroke-width="2"/>`;
    });
    s += `<text x="${padL - 10}" y="${fmt(yAt(firstR) + 4)}" text-anchor="end" fill="${bold ? col : T.ink}" font-size="10.8" font-weight="${bold ? '700' : '500'}">#${firstR} ${esc(sr.name)}</text>`;
    s += `<text x="${width - padR + 10}" y="${fmt(yAt(lastR) + 4)}" fill="${bold ? col : T.ink}" font-size="10.8" font-weight="${bold ? '700' : '500'}">${esc(sr.name)} #${lastR}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 18. WAFFLE-UNIT (F05/F23) — 10x10 Isotype / Unit Square Matrix
// ============================================================================
export function renderWaffleUnit(spec) {
  const {
    id = '', title = '', subtitle = '',
    segments = [], totalUnits = 100, unitMeaning = '1 格 = 1%',
    width = 340
  } = spec ?? {};
  if (!segments.length) throw new Error('waffle-unit requires non-empty segments');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 10;
  const cols = 10;
  const rows = Math.ceil(totalUnits / cols);
  const cell = 15, gap = 3;
  const gridX = 14;
  const gridW = cols * (cell + gap);
  const gridH = rows * (cell + gap);
  const legX = gridX + gridW + 18;
  const H = Math.max(topY + gridH + 16, topY + segments.length * 26 + 34);

  const sumVal = Math.max(1e-6, segments.reduce((a, s) => a + Math.max(0, Number(s.value) || 0), 0));
  const counts = segments.map(seg => Math.round((Math.max(0, Number(seg.value) || 0) / sumVal) * totalUnits));
  const diff = totalUnits - counts.reduce((a, b) => a + b, 0);
  if (counts.length) counts[0] = Math.max(0, counts[0] + diff);

  const cells = [];
  segments.forEach((seg, sIdx) => {
    const col = seg.role === 'risk' ? T.down : seg.role === 'positive' ? T.up : T.series[sIdx % 5];
    for (let k = 0; k < counts[sIdx]; k++) cells.push({ seg, col });
  });

  let s = svgHeader(width, H, title || '华夫饼单位方阵', id, 'waffle-unit');
  s += header.svg;

  cells.slice(0, totalUnits).forEach((cObj, i) => {
    const col = i % cols;
    const row = rows - 1 - Math.floor(i / cols);
    const x = gridX + col * (cell + gap);
    const y = topY + row * (cell + gap);
    s += `<rect class="ig-entity-item" data-ig-entity="${esc(cObj.seg.entity || cObj.seg.label)}" data-ig-label="${esc(cObj.seg.label)}" data-ig-value="${counts[segments.indexOf(cObj.seg)]}%" data-ig-detail="${esc(unitMeaning)}" x="${fmt(x)}" y="${fmt(y)}" width="${cell}" height="${cell}" rx="2" fill="${cObj.col}" style="cursor:pointer"/>`;
  });

  // Right aligned legend
  segments.forEach((seg, idx) => {
    const ly = topY + idx * 24 + 12;
    const col = seg.role === 'risk' ? T.down : seg.role === 'positive' ? T.up : T.series[idx % 5];
    s += `<g class="ig-entity-item" data-ig-entity="${esc(seg.entity || seg.label)}" style="cursor:pointer">`;
    s += `<rect x="${fmt(legX)}" y="${fmt(ly - 9)}" width="10" height="10" rx="1.5" fill="${col}"/>`;
    s += `<text x="${fmt(legX + 15)}" y="${fmt(ly)}" fill="${T.ink}" font-size="11" font-weight="600">${esc(seg.label)}</text>`;
    s += `<text x="${width - 14}" y="${fmt(ly)}" text-anchor="end" fill="${T.muted}" font-size="11" font-weight="700" font-family="${T.fontMono}">${counts[idx]}%</text>`;
    s += '</g>';
  });
  s += `<text x="${fmt(legX)}" y="${fmt(topY + gridH - 2)}" fill="${T.muted}" font-size="9.8" font-family="${T.fontMono}">${esc(unitMeaning)}</text>`;

  return s + '</svg>';
}

// ============================================================================
// 19. FUNNEL-STAGE (F06/F12) — Conversion Stage Trapezoid with Rate Bridges
// ============================================================================
export function renderFunnelStage(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    stages = [],
    width = 340
  } = spec ?? {};
  if (!stages.length) throw new Error('funnel-stage requires non-empty stages');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 10;
  const stageH = 26, gap = 14;
  const padL = 86, padR = 78;
  const maxBarW = Math.max(90, width - padL - padR);
  const centerX = padL + maxBarW / 2;
  const H = topY + stages.length * (stageH + gap) + 6;
  const topVal = Math.max(1e-6, Number(stages[0].value) || 1);

  let s = svgHeader(width, H, title || '转化漏斗图', id, 'funnel-stage');
  s += header.svg;

  stages.forEach((st, idx) => {
    const val = Math.max(0, Number(st.value) || 0);
    const nextVal = idx < stages.length - 1 ? Math.max(0, Number(stages[idx + 1].value) || 0) : val * 0.78;
    const wTop = Math.max(18, (val / topVal) * maxBarW);
    const wBot = Math.max(14, (nextVal / topVal) * maxBarW);
    const y0 = topY + idx * (stageH + gap);
    const y1 = y0 + stageH;
    const fill = st.role === 'risk' ? T.down : T.series[Math.min(idx, 3)];
    const convFromPrev = idx === 0 ? 100 : (val / Math.max(1e-6, Number(stages[idx - 1].value) || 1)) * 100;
    const totalPct = (val / topVal) * 100;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(st.entity || st.label)}" data-ig-label="${esc(st.label)}" data-ig-value="${esc(st.display ?? defaultFmt(val, unit))}（总转化 ${totalPct.toFixed(1)}%）" data-ig-detail="${idx > 0 ? `较上一步转化 ${convFromPrev.toFixed(1)}%` : '漏斗入口 100%'}" style="cursor:pointer">`;
    s += `<polygon points="${fmt(centerX - wTop / 2)},${fmt(y0)} ${fmt(centerX + wTop / 2)},${fmt(y0)} ${fmt(centerX + wBot / 2)},${fmt(y1)} ${fmt(centerX - wBot / 2)},${fmt(y1)}" fill="${fill}"/>`;
    s += `<text x="${padL - 8}" y="${fmt(y0 + stageH / 2 + 4)}" text-anchor="end" fill="${T.ink}" font-size="11" font-weight="600">${esc(st.label)}</text>`;
    s += `<text x="${width - padR + 8}" y="${fmt(y0 + stageH / 2 + 4)}" fill="${T.ink}" font-size="10.8" font-weight="700" font-family="${T.fontMono}">${esc(st.display ?? defaultFmt(val, unit))}</text>`;
    if (idx > 0) {
      s += `<text x="${fmt(centerX)}" y="${fmt(y0 - 3)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">▼ ${convFromPrev.toFixed(1)}%</text>`;
    }
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 20. UPSET-SETS (F08) — Nature Methods UpSet Intersection Matrix + Bars
// ============================================================================
export function renderUpSetSets(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '家',
    sets = [], intersections = [],
    width = 680
  } = spec ?? {};
  if (!sets.length || !intersections.length) throw new Error('upset-sets requires sets and intersections');

  const header = titleBlock(title, subtitle, 14, 22);
  const barTop = header.y + 18;
  const barH = 92;
  const matTop = barTop + barH + 18;
  const rowH = 22;
  const padL = 116, padR = 24;
  const plotW = width - padL - padR;
  const slotW = plotW / intersections.length;
  const colW = Math.min(28, Math.max(12, slotW * 0.54));
  const H = matTop + sets.length * rowH + 16;
  const maxCard = Math.max(1, ...intersections.map(it => Number(it.count) || 0));

  let s = svgHeader(width, H, title || 'UpSet 多集合交集矩阵图', id, 'upset-sets');
  s += header.svg;

  // Baseline for intersection bars
  s += `<line x1="${padL}" y1="${fmt(barTop + barH)}" x2="${width - padR}" y2="${fmt(barTop + barH)}" stroke="${T.ink}" stroke-width="1"/>`;

  // Set labels + subtle alternating stripes in matrix
  sets.forEach((st, rIdx) => {
    const cy = matTop + rIdx * rowH + rowH / 2;
    if (rIdx % 2 === 1) s += `<rect x="${padL}" y="${fmt(matTop + rIdx * rowH)}" width="${fmt(plotW)}" height="${rowH}" fill="${T.subtle}" opacity="0.5"/>`;
    s += `<text x="${padL - 10}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11" font-weight="600">${esc(st)}</text>`;
  });

  // Columns: cardinality bar + connected intersection dots
  intersections.forEach((it, cIdx) => {
    const cx = padL + (cIdx + 0.5) * slotW;
    const cnt = Math.max(0, Number(it.count) || 0);
    const h = Math.max(2, (cnt / maxCard) * (barH - 16));
    const members = Array.isArray(it.sets) ? it.sets : [];
    const activeRows = sets.map((nm, rIdx) => members.includes(nm) ? rIdx : -1).filter(r => r >= 0);
    const isFocal = Boolean(it.highlight || activeRows.length >= 3);
    const col = isFocal ? T.down : T.accent;
    const comboLabel = members.join(' ∩ ') || '空集';

    s += `<g class="ig-entity-item" data-ig-entity="${esc(it.id || comboLabel)}" data-ig-label="${esc(comboLabel)}" data-ig-value="${cnt} ${esc(unit)}" data-ig-detail="同时满足 ${activeRows.length} 个条件" style="cursor:pointer">`;
    s += `<rect x="${fmt(cx - colW / 2)}" y="${fmt(barTop + barH - h)}" width="${fmt(colW)}" height="${fmt(h)}" fill="${col}"/>`;
    s += `<text x="${fmt(cx)}" y="${fmt(barTop + barH - h - 5)}" text-anchor="middle" fill="${isFocal ? T.down : T.ink}" font-size="10.5" font-weight="700" font-family="${T.fontMono}">${cnt}</text>`;
    if (activeRows.length >= 2) {
      const yMin = matTop + Math.min(...activeRows) * rowH + rowH / 2;
      const yMax = matTop + Math.max(...activeRows) * rowH + rowH / 2;
      s += `<line x1="${fmt(cx)}" y1="${fmt(yMin)}" x2="${fmt(cx)}" y2="${fmt(yMax)}" stroke="${col}" stroke-width="2.4"/>`;
    }
    sets.forEach((_, rIdx) => {
      const cy = matTop + rIdx * rowH + rowH / 2;
      const on = activeRows.includes(rIdx);
      s += `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${on ? 5 : 3.6}" fill="${on ? col : T.border}"/>`;
    });
    s += '</g>';
  });

  return s + '</svg>';
}

export const EXTENDED_CHART_RENDERERS = {
  'sankey-flow': renderSankeyFlow,
  'marimekko': renderMarimekko,
  'treemap': renderTreemap,
  'beeswarm-strip': renderBeeswarmStrip,
  'ridgeline-dist': renderRidgelineDist,
  'dumbbell-gap': renderDumbbellGap,
  'bump-rank': renderBumpRank,
  'waffle-unit': renderWaffleUnit,
  'funnel-stage': renderFunnelStage,
  'upset-sets': renderUpSetSets
};
