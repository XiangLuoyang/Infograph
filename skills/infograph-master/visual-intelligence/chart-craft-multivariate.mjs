// Route A1 Multivariate, Composition, Flow, Monitoring & Diagnostic Chart Kit (#31-#40)
// Operationalizes catalog families F01, F02, F04, F05, F06, F07, F14, F22, F24:
// 31. confusion-matrix  (F24)     — Predicted x Actual heatmap with row-normalized %, WCAG ink & recall
// 32. lollipop-dot      (F01)     — High data-ink-ratio Cleveland stem + dot ranking plot
// 33. radar-profile     (F04/F14) — 5-8 axis capability polar radar comparing 1-3 entities
// 34. parallel-coords   (F04)     — Multi-dimensional normalized parallel coordinates with brushing
// 35. butterfly-pyramid (F01)     — Mirrored back-to-back cohort / population pyramid
// 36. sunburst-ring     (F05)     — 2-level radial hierarchical sunburst / nested donut with center KPI
// 37. chord-ribbon      (F06/F07) — Circular chord bilateral transfer / migration diagram
// 38. horizon-band      (F02/F22) — Compact multi-row layered intensity horizon bands
// 39. stream-area       (F02/F05) — Smooth organic silhouette/stacked streamgraph
// 40. gauge-dial        (F22)     — Semicircular precision instrument gauge(s) with qualitative zones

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

function niceMax(v) {
  if (!Number.isFinite(v) || v <= 0) return 1;
  const exp = Math.floor(Math.log10(v));
  const f = v / 10 ** exp;
  const n = f <= 1 ? 1 : f <= 1.5 ? 1.5 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 3 ? 3 : f <= 4 ? 4 : f <= 5 ? 5 : f <= 6 ? 6 : f <= 8 ? 8 : 10;
  return n * 10 ** exp;
}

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

function polar(cx, cy, r, rad) {
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, rOuter, rInner, a0, a1) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = polar(cx, cy, rOuter, a0);
  const [x1, y1] = polar(cx, cy, rOuter, a1);
  const [x2, y2] = polar(cx, cy, rInner, a1);
  const [x3, y3] = polar(cx, cy, rInner, a0);
  return `M ${fmt(x0)} ${fmt(y0)} A ${fmt(rOuter)} ${fmt(rOuter)} 0 ${large} 1 ${fmt(x1)} ${fmt(y1)} L ${fmt(x2)} ${fmt(y2)} A ${fmt(rInner)} ${fmt(rInner)} 0 ${large} 0 ${fmt(x3)} ${fmt(y3)} Z`;
}

// ============================================================================
// 31. CONFUSION-MATRIX (F24) — Predicted x Actual Classification Matrix
// ============================================================================
export function renderConfusionMatrix(spec) {
  const {
    id = '', title = '', subtitle = '',
    labels = [], matrix = [], // matrix[actualIdx][predIdx]
    width = 360
  } = spec ?? {};
  if (!labels.length || !matrix.length) throw new Error('confusion-matrix requires labels and matrix');

  const n = labels.length;
  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 30;
  const padL = 78, padR = 54, padB = 26;
  const cell = Math.max(42, Math.min(72, Math.floor((width - padL - padR) / n)));
  const gridW = cell * n;
  const H = topY + gridW + padB;

  const rowSums = matrix.map(r => r.reduce((a, b) => a + (Number(b) || 0), 0) || 1);
  const total = rowSums.reduce((a, b) => a + b, 0) || 1;
  let correct = 0;
  for (let i = 0; i < n; i++) correct += Number(matrix[i]?.[i]) || 0;
  const acc = (correct / total) * 100;

  let s = svgHeader(width, H, title || '分类混淆矩阵', id, 'confusion-matrix');
  s += header.svg;
  s += `<text x="${fmt(padL + gridW / 2)}" y="${fmt(topY - 18)}" text-anchor="middle" fill="${T.muted}" font-size="10" font-weight="600">预测类别 (Predicted) · 总体准确率 ${acc.toFixed(1)}%</text>`;

  labels.forEach((lbl, j) => {
    s += `<text x="${fmt(padL + j * cell + cell / 2)}" y="${fmt(topY - 5)}" text-anchor="middle" fill="${T.ink}" font-size="10.5" font-weight="600">${esc(lbl)}</text>`;
  });

  for (let i = 0; i < n; i++) {
    const cy = topY + i * cell + cell / 2;
    s += `<text x="${fmt(padL - 8)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="10.5" font-weight="600">${esc(labels[i])}</text>`;
    for (let j = 0; j < n; j++) {
      const val = Number(matrix[i]?.[j]) || 0;
      const pct = (val / rowSums[i]) * 100;
      const isDiag = i === j;
      const ratio = Math.min(1, pct / 100);
      const fill = isDiag
        ? `color-mix(in srgb, ${T.up} ${Math.round(14 + ratio * 78)}%, ${T.surface})`
        : (ratio > 0.01 ? `color-mix(in srgb, ${T.down} ${Math.round(10 + ratio * 72)}%, ${T.surface})` : T.surface);
      const ink = ratio >= 0.52 ? '#ffffff' : '#141a21';
      const x = padL + j * cell, y = topY + i * cell;

      s += `<g class="ig-entity-item" data-ig-entity="${esc(labels[i])}-${esc(labels[j])}" data-ig-label="实际 ${esc(labels[i])} → 预测 ${esc(labels[j])}" data-ig-value="${val} (${pct.toFixed(1)}%)" data-ig-detail="${isDiag ? '正确命中' : '误判样本'}" style="cursor:pointer">`;
      s += `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(cell - 2)}" height="${fmt(cell - 2)}" rx="3" fill="${fill}" stroke="${isDiag ? T.up : T.border}" stroke-width="${isDiag ? 1.5 : 0.8}"/>`;
      s += `<text x="${fmt(x + cell / 2 - 1)}" y="${fmt(y + cell / 2 - 2)}" text-anchor="middle" fill="${ink}" font-size="12" font-weight="700" font-family="${T.fontMono}">${val}</text>`;
      s += `<text x="${fmt(x + cell / 2 - 1)}" y="${fmt(y + cell / 2 + 12)}" text-anchor="middle" fill="${ink}" font-size="9.5" opacity="0.88" font-family="${T.fontMono}">${pct.toFixed(0)}%</text>`;
      s += '</g>';
    }
    // Right marginal recall
    const recall = ((Number(matrix[i]?.[i]) || 0) / rowSums[i]) * 100;
    s += `<text x="${fmt(padL + gridW + 6)}" y="${fmt(cy + 3.5)}" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">R:${recall.toFixed(0)}%</text>`;
  }

  return s + '</svg>';
}

// ============================================================================
// 32. LOLLIPOP-DOT (F01) — High Data-Ink-Ratio Cleveland Stem + Dot Ranking
// ============================================================================
export function renderLollipopDot(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    items = [], benchmark = null,
    width = 680
  } = spec ?? {};
  if (!Array.isArray(items) || !items.length) throw new Error('lollipop-dot requires non-empty items');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + (benchmark ? 22 : 10);
  const padL = 14, padR = 88;
  const labelW = Math.min(168, Math.max(94, Math.max(...items.map(i => String(i.label).length)) * 11.5));
  const plotX = padL + labelW;
  const plotW = Math.max(180, width - plotX - padR);
  const rowH = 26;
  const H = topY + items.length * rowH + 18;

  const maxV = niceMax(Math.max(...items.map(i => Math.abs(Number(i.value) || 0)), benchmark ? Math.abs(Number(benchmark.value) || 0) : 0, 1));
  const xOf = v => plotX + (Math.max(0, Number(v) || 0) / maxV) * plotW;

  let s = svgHeader(width, H, title || '克利夫兰棒棒糖排名图', id, 'lollipop-dot');
  s += header.svg;

  s += `<line x1="${fmt(plotX)}" y1="${fmt(topY - 4)}" x2="${fmt(plotX)}" y2="${fmt(topY + items.length * rowH - 4)}" stroke="${T.border}" stroke-width="1"/>`;
  if (benchmark && Number.isFinite(Number(benchmark.value))) {
    const bx = xOf(Number(benchmark.value));
    s += `<line x1="${fmt(bx)}" y1="${fmt(topY - 6)}" x2="${fmt(bx)}" y2="${fmt(topY + items.length * rowH - 4)}" stroke="${T.muted}" stroke-width="1.2" stroke-dasharray="3 3"/>`;
    s += `<text x="${fmt(bx)}" y="${fmt(topY - 10)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-weight="600" font-family="${T.fontMono}">${esc(benchmark.label || '基准')} ${esc(benchmark.display ?? defaultFmt(Number(benchmark.value), unit))}</text>`;
  }

  items.forEach((it, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    const val = Number(it.value) || 0;
    const ex = xOf(val);
    const col = it.role === 'risk' ? T.down : it.role === 'positive' ? T.up : it.highlight ? T.accent : T.series[0];
    const entityId = it.entity || it.id || it.label;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(it.label)}" data-ig-value="${esc(it.display ?? defaultFmt(val, unit))}" data-ig-detail="${esc(it.note || '')}" style="cursor:pointer">`;
    s += `<text x="${fmt(plotX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11.5" font-weight="${it.highlight ? 700 : 500}">${esc(it.label)}</text>`;
    s += `<line x1="${fmt(plotX)}" y1="${fmt(cy)}" x2="${fmt(ex)}" y2="${fmt(cy)}" stroke="${col}" stroke-width="${it.highlight ? 2.4 : 1.6}" opacity="0.72"/>`;
    s += `<circle cx="${fmt(ex)}" cy="${fmt(cy)}" r="${it.highlight ? 5.5 : 4.4}" fill="${col}" stroke="${T.surface}" stroke-width="1.2"/>`;
    s += `<text x="${fmt(ex + 9)}" y="${fmt(cy + 4)}" fill="${it.highlight ? col : T.ink}" font-size="10.5" font-weight="${it.highlight ? 700 : 600}" font-family="${T.fontMono}" style="paint-order:stroke;stroke:${T.surface};stroke-width:4px;stroke-linejoin:round">${esc(it.display ?? defaultFmt(val, unit))}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 33. RADAR-PROFILE (F04/F14) — Multi-Axis Capability Polar Radar
// ============================================================================
export function renderRadarProfile(spec) {
  const {
    id = '', title = '', subtitle = '',
    axes = [], // ['速度', '精度', ...] or [{ label, max }]
    series = [], // [{ name, values: number[], highlight?, role? }]
    maxValue = 100,
    width = 360, height = 310
  } = spec ?? {};
  if (axes.length < 3 || !series.length) throw new Error('radar-profile requires >=3 axes and non-empty series');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 10;
  const cx = width / 2;
  const r = Math.max(66, Math.min((width - 110) / 2, (height - topY - 52) / 2));
  const cy = topY + r + 24;
  const H = cy + r + 42;
  const n = axes.length;
  const angle = i => -Math.PI / 2 + (i * 2 * Math.PI) / n;

  let s = svgHeader(width, H, title || '多维能力雷达图', id, 'radar-profile');
  s += header.svg;

  // Concentric polygon webs (25%, 50%, 75%, 100%)
  for (const frac of [0.25, 0.5, 0.75, 1]) {
    const pts = Array.from({ length: n }, (_, i) => polar(cx, cy, r * frac, angle(i)).map(fmt).join(',')).join(' ');
    s += `<polygon points="${pts}" fill="none" stroke="${T.border}" stroke-width="${frac === 1 ? 1.1 : 0.7}" opacity="${frac === 1 ? 0.9 : 0.55}"/>`;
  }

  // Axis spokes + labels
  axes.forEach((ax, i) => {
    const a = angle(i);
    const [x1, y1] = polar(cx, cy, r, a);
    const [lx, ly] = polar(cx, cy, r + 16, a);
    const lbl = typeof ax === 'object' ? ax.label : String(ax);
    const anchor = Math.cos(a) > 0.25 ? 'start' : Math.cos(a) < -0.25 ? 'end' : 'middle';
    s += `<line x1="${fmt(cx)}" y1="${fmt(cy)}" x2="${fmt(x1)}" y2="${fmt(y1)}" stroke="${T.border}" stroke-width="0.8"/>`;
    s += `<text x="${fmt(lx)}" y="${fmt(ly + 3.5)}" text-anchor="${anchor}" fill="${T.ink}" font-size="10.5" font-weight="600">${esc(lbl)}</text>`;
  });

  // Series polygons
  series.forEach((sr, si) => {
    const col = sr.role === 'risk' ? T.down : sr.highlight ? T.accent : T.series[si % T.series.length];
    const pts = axes.map((ax, i) => {
      const mx = (typeof ax === 'object' && ax.max) ? Number(ax.max) : maxValue;
      const frac = Math.max(0, Math.min(1, (Number(sr.values?.[i]) || 0) / Math.max(1e-6, mx)));
      return polar(cx, cy, r * frac, angle(i));
    });
    const poly = pts.map(p => `${fmt(p[0])},${fmt(p[1])}`).join(' ');
    const entityId = sr.entity || sr.id || sr.name;
    const avg = (sr.values || []).reduce((a, b) => a + (Number(b) || 0), 0) / Math.max(1, n);

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(sr.name)}" data-ig-value="均值 ${avg.toFixed(1)}" data-ig-detail="${axes.map((ax, i) => `${typeof ax === 'object' ? ax.label : ax}:${sr.values?.[i] ?? 0}`).join(' · ')}" style="cursor:pointer">`;
    s += `<polygon points="${poly}" fill="${col}" fill-opacity="${sr.highlight || si === 0 ? 0.22 : 0.12}" stroke="${col}" stroke-width="${sr.highlight || si === 0 ? 2.2 : 1.6}"/>`;
    pts.forEach(p => {
      s += `<circle cx="${fmt(p[0])}" cy="${fmt(p[1])}" r="3" fill="${col}" stroke="${T.surface}" stroke-width="1"/>`;
    });
    s += '</g>';
  });

  // Bottom legend
  const legY = cy + r + 30;
  const legStep = Math.min(115, (width - 28) / series.length);
  const startX = cx - ((series.length - 1) * legStep) / 2;
  series.forEach((sr, si) => {
    const col = sr.role === 'risk' ? T.down : sr.highlight ? T.accent : T.series[si % T.series.length];
    const lx = startX + si * legStep;
    s += `<rect x="${fmt(lx - 36)}" y="${fmt(legY - 7)}" width="10" height="8" rx="1.5" fill="${col}"/>`;
    s += `<text x="${fmt(lx - 22)}" y="${fmt(legY)}" fill="${T.ink}" font-size="10.5" font-weight="600">${esc(sr.name)}</text>`;
  });

  return s + '</svg>';
}

// ============================================================================
// 34. PARALLEL-COORDS (F04) — Multi-Dimensional Parallel Coordinates
// ============================================================================
export function renderParallelCoords(spec) {
  const {
    id = '', title = '', subtitle = '',
    dimensions = [], // [{ key, label, min?, max?, unit? }]
    items = [],      // [{ label, values: { [key]: num } or number[], highlight?, role? }]
    width = 680, height = 260
  } = spec ?? {};
  if (dimensions.length < 3 || !items.length) throw new Error('parallel-coords requires >=3 dimensions and items');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 24;
  const padL = 44, padR = 96, padB = 26;
  const plotW = Math.max(220, width - padL - padR);
  const plotH = Math.max(125, height - topY - padB);
  const H = topY + plotH + padB;

  const getVal = (it, dim, di) => Array.isArray(it.values) ? Number(it.values[di]) : Number(it.values?.[dim.key]);
  const ranges = dimensions.map((dim, di) => {
    const vs = items.map(it => getVal(it, dim, di)).filter(Number.isFinite);
    const mn = dim.min != null ? Number(dim.min) : Math.min(...vs);
    const mx = dim.max != null ? Number(dim.max) : Math.max(...vs);
    return { mn, mx: mx === mn ? mn + 1 : mx };
  });

  const xOf = di => padL + (di / (dimensions.length - 1)) * plotW;
  const yOf = (di, v) => {
    const { mn, mx } = ranges[di];
    return topY + plotH - ((v - mn) / (mx - mn)) * plotH;
  };

  let s = svgHeader(width, H, title || '多维平行坐标图', id, 'parallel-coords');
  s += header.svg;

  // Vertical axes
  dimensions.forEach((dim, di) => {
    const xx = xOf(di);
    const isLast = di === dimensions.length - 1;
    const tickAnchor = isLast ? 'end' : 'middle';
    const tickX = isLast ? xx - 4 : xx;
    s += `<line x1="${fmt(xx)}" y1="${topY}" x2="${fmt(xx)}" y2="${fmt(topY + plotH)}" stroke="${T.border}" stroke-width="1.4"/>`;
    s += `<text x="${fmt(xx)}" y="${fmt(topY - 12)}" text-anchor="middle" fill="${T.ink}" font-size="10.5" font-weight="700">${esc(dim.label || dim.key)}</text>`;
    s += `<text x="${fmt(tickX)}" y="${fmt(topY - 2)}" text-anchor="${tickAnchor}" fill="${T.muted}" font-size="8.5" font-family="${T.fontMono}">${esc(defaultFmt(ranges[di].mx, dim.unit || ''))}</text>`;
    s += `<text x="${fmt(tickX)}" y="${fmt(topY + plotH + 13)}" text-anchor="${tickAnchor}" fill="${T.muted}" font-size="8.5" font-family="${T.fontMono}">${esc(defaultFmt(ranges[di].mn, dim.unit || ''))}</text>`;
  });

  // Sort so highlighted lines draw on top
  const ordered = [...items].sort((a, b) => (a.highlight ? 1 : 0) - (b.highlight ? 1 : 0));
  const hasHL = items.some(i => i.highlight);

  ordered.forEach((it, idx) => {
    const pts = dimensions.map((dim, di) => [xOf(di), yOf(di, getVal(it, dim, di))]);
    const col = it.role === 'risk' ? T.down : it.highlight ? T.accent : (hasHL ? T.muted : T.series[idx % T.series.length]);
    const opacity = hasHL && !it.highlight && it.role !== 'risk' ? 0.35 : 0.9;
    const sw = it.highlight || it.role === 'risk' ? 2.4 : 1.5;
    const entityId = it.entity || it.id || it.label;
    const detail = dimensions.map((dim, di) => `${dim.label || dim.key}:${defaultFmt(getVal(it, dim, di), dim.unit || '')}`).join(' · ');

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(it.label)}" data-ig-value="${esc(it.label)}" data-ig-detail="${esc(detail)}" style="cursor:pointer">`;
    s += `<path d="${pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(p[0])} ${fmt(p[1])}`).join(' ')}" fill="none" stroke="${col}" stroke-width="${sw}" opacity="${opacity}"/>`;
    const last = pts[pts.length - 1];
    if (it.highlight || it.role === 'risk' || items.length <= 6) {
      s += `<circle cx="${fmt(last[0])}" cy="${fmt(last[1])}" r="3" fill="${col}"/>`;
      s += `<text x="${fmt(last[0] + 7)}" y="${fmt(last[1] + 3.5)}" fill="${col}" font-size="10" font-weight="${it.highlight ? 700 : 500}">${esc(it.label)}</text>`;
    }
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 35. BUTTERFLY-PYRAMID (F01) — Mirrored Cohort / Population Pyramid
// ============================================================================
export function renderButterflyPyramid(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    leftLabel = '左侧群体', rightLabel = '右侧群体',
    items = [], // [{ label, left, right, highlight? }]
    width = 680
  } = spec ?? {};
  if (!Array.isArray(items) || !items.length) throw new Error('butterfly-pyramid requires non-empty items');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 24;
  const padX = 56;
  const spineW = Math.min(116, Math.max(72, Math.max(...items.map(i => String(i.label).length)) * 11));
  const halfW = Math.max(100, (width - padX * 2 - spineW) / 2);
  const leftEdge = padX + halfW;
  const rightEdge = leftEdge + spineW;
  const rowH = 28;
  const H = topY + items.length * rowH + 18;

  const maxV = niceMax(Math.max(...items.flatMap(i => [Math.abs(Number(i.left) || 0), Math.abs(Number(i.right) || 0)]), 1));

  let s = svgHeader(width, H, title || '双侧镜像对比金字塔图', id, 'butterfly-pyramid');
  s += header.svg;

  s += `<text x="${fmt(leftEdge - 6)}" y="${fmt(topY - 8)}" text-anchor="end" fill="${T.series[0]}" font-size="11" font-weight="700">← ${esc(leftLabel)}</text>`;
  s += `<text x="${fmt(rightEdge + 6)}" y="${fmt(topY - 8)}" text-anchor="start" fill="${T.up}" font-size="11" font-weight="700">${esc(rightLabel)} →</text>`;
  s += `<line x1="${fmt(leftEdge)}" y1="${fmt(topY - 2)}" x2="${fmt(leftEdge)}" y2="${fmt(topY + items.length * rowH)}" stroke="${T.border}" stroke-width="1"/>`;
  s += `<line x1="${fmt(rightEdge)}" y1="${fmt(topY - 2)}" x2="${fmt(rightEdge)}" y2="${fmt(topY + items.length * rowH)}" stroke="${T.border}" stroke-width="1"/>`;

  items.forEach((it, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    const lv = Math.abs(Number(it.left) || 0);
    const rv = Math.abs(Number(it.right) || 0);
    const lw = Math.max(2, (lv / maxV) * halfW);
    const rw = Math.max(2, (rv / maxV) * halfW);
    const entityId = it.entity || it.id || it.label;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(it.label)}" data-ig-value="${esc(leftLabel)} ${defaultFmt(lv, unit)} vs ${esc(rightLabel)} ${defaultFmt(rv, unit)}" data-ig-detail="差值 ${(rv - lv >= 0 ? '+' : '−') + defaultFmt(Math.abs(rv - lv), unit)}" style="cursor:pointer">`;
    s += `<rect x="${fmt(leftEdge - lw)}" y="${fmt(cy - 8)}" width="${fmt(lw)}" height="16" rx="1.5" fill="${T.series[0]}" opacity="${it.highlight ? 0.96 : 0.82}"/>`;
    s += `<rect x="${fmt(rightEdge)}" y="${fmt(cy - 8)}" width="${fmt(rw)}" height="16" rx="1.5" fill="${T.up}" opacity="${it.highlight ? 0.96 : 0.82}"/>`;
    s += `<text x="${fmt((leftEdge + rightEdge) / 2)}" y="${fmt(cy + 4)}" text-anchor="middle" fill="${T.ink}" font-size="11" font-weight="${it.highlight ? 700 : 600}">${esc(it.label)}</text>`;
    s += `<text x="${fmt(leftEdge - lw - 5)}" y="${fmt(cy + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(lv, unit))}</text>`;
    s += `<text x="${fmt(rightEdge + rw + 5)}" y="${fmt(cy + 3.5)}" text-anchor="start" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(rv, unit))}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 36. SUNBURST-RING (F05) — 2-Level Hierarchical Radial Sunburst / Nested Donut
// ============================================================================
export function renderSunburstRing(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    centerLabel = '总计',
    groups = [], // [{ name, value?, children: [{ label, value, role? }] }]
    width = 360, height = 300
  } = spec ?? {};
  if (!Array.isArray(groups) || !groups.length) throw new Error('sunburst-ring requires non-empty groups');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 8;
  const cx = Math.min(130, width * 0.36);
  const rOuter = Math.max(70, Math.min(104, (height - topY - 24) / 2));
  const rMid = rOuter * 0.68;
  const rInner = rOuter * 0.38;
  const cy = topY + rOuter + 12;
  const H = Math.max(cy + rOuter + 16, topY + groups.length * 24 + 30);

  const gTotals = groups.map(g => (g.children?.length ? g.children.reduce((a, c) => a + Math.max(0, Number(c.value) || 0), 0) : Math.max(0, Number(g.value) || 0)));
  const grandTotal = gTotals.reduce((a, b) => a + b, 0) || 1;

  let s = svgHeader(width, H, title || '双层旭日占比图', id, 'sunburst-ring');
  s += header.svg;

  let cursor = -Math.PI / 2;
  const legX = cx + rOuter + 22;

  groups.forEach((g, gi) => {
    const gVal = gTotals[gi];
    const gSpan = (gVal / grandTotal) * Math.PI * 2;
    const gCol = g.role === 'risk' ? T.down : T.series[gi % T.series.length];
    const gEnd = cursor + Math.max(0.02, gSpan - 0.015);

    s += `<g class="ig-entity-item" data-ig-entity="${esc(g.entity || g.name)}" data-ig-label="${esc(g.name)}" data-ig-value="${esc(defaultFmt(gVal, unit))}" data-ig-detail="占比 ${((gVal / grandTotal) * 100).toFixed(1)}%" style="cursor:pointer">`;
    s += `<path d="${arcPath(cx, cy, rMid - 1.5, rInner, cursor, gEnd)}" fill="${gCol}" stroke="${T.surface}" stroke-width="1"/>`;
    s += '</g>';

    // Outer child ring
    if (Array.isArray(g.children) && g.children.length) {
      let cCur = cursor;
      g.children.forEach((ch, ci) => {
        const cv = Math.max(0, Number(ch.value) || 0);
        const cSpan = (cv / grandTotal) * Math.PI * 2;
        const cEnd = cCur + Math.max(0.015, cSpan - 0.01);
        const cCol = ch.role === 'risk' ? T.down : gCol;
        const op = Math.max(0.42, 0.92 - ci * 0.16);
        s += `<g class="ig-entity-item" data-ig-entity="${esc(ch.entity || ch.label)}" data-ig-label="${esc(g.name)} · ${esc(ch.label)}" data-ig-value="${esc(defaultFmt(cv, unit))}" data-ig-detail="总占比 ${((cv / grandTotal) * 100).toFixed(1)}%" style="cursor:pointer">`;
        s += `<path d="${arcPath(cx, cy, rOuter, rMid + 1.5, cCur, cEnd)}" fill="${cCol}" fill-opacity="${op.toFixed(2)}" stroke="${T.surface}" stroke-width="0.8"/>`;
        s += '</g>';
        cCur += cSpan;
      });
    }

    // Right legend
    const ly = topY + 26 + gi * 26;
    s += `<rect x="${fmt(legX)}" y="${fmt(ly - 8)}" width="10" height="10" rx="2" fill="${gCol}"/>`;
    s += `<text x="${fmt(legX + 15)}" y="${fmt(ly)}" fill="${T.ink}" font-size="11" font-weight="600">${esc(g.name)}</text>`;
    s += `<text x="${fmt(legX + 15)}" y="${fmt(ly + 12)}" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(gVal, unit))} · ${((gVal / grandTotal) * 100).toFixed(1)}%</text>`;

    cursor += gSpan;
  });

  // Center total KPI
  s += `<text x="${fmt(cx)}" y="${fmt(cy - 3)}" text-anchor="middle" fill="${T.muted}" font-size="9.5">${esc(centerLabel)}</text>`;
  s += `<text x="${fmt(cx)}" y="${fmt(cy + 13)}" text-anchor="middle" fill="${T.ink}" font-size="13.5" font-weight="700" font-family="${T.fontMono}">${esc(defaultFmt(grandTotal, unit))}</text>`;

  return s + '</svg>';
}

// ============================================================================
// 37. CHORD-RIBBON (F06/F07) — Circular Chord Bilateral Transfer Diagram
// ============================================================================
export function renderChordRibbon(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    nodes = [], // ['华东', '华南', ...] or [{ id, label, role? }]
    links = [], // [{ source, target, value }]
    width = 360, height = 320
  } = spec ?? {};
  if (nodes.length < 2 || !links.length) throw new Error('chord-ribbon requires >=2 nodes and links');

  const normNodes = nodes.map(n => typeof n === 'string' ? { id: n, label: n } : { id: n.id || n.label, label: n.label || n.id, role: n.role });
  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 10;
  const cx = width / 2;
  const r = Math.max(76, Math.min((width - 110) / 2, (height - topY - 46) / 2));
  const cy = topY + r + 24;
  const H = cy + r + 28;

  // Node totals
  const totals = new Map(normNodes.map(n => [n.id, 0]));
  links.forEach(lk => {
    const v = Math.max(0, Number(lk.value) || 0);
    totals.set(lk.source, (totals.get(lk.source) || 0) + v);
    totals.set(lk.target, (totals.get(lk.target) || 0) + v);
  });
  const sumAll = [...totals.values()].reduce((a, b) => a + b, 0) || 1;
  const gap = 0.08;
  const avail = Math.PI * 2 - gap * normNodes.length;

  let cur = -Math.PI / 2;
  const arcs = new Map();
  normNodes.forEach((n, idx) => {
    const span = Math.max(0.06, ((totals.get(n.id) || 1) / sumAll) * avail);
    const col = n.role === 'risk' ? T.down : T.series[idx % T.series.length];
    arcs.set(n.id, { ...n, start: cur, end: cur + span, mid: cur + span / 2, cursor: cur, col });
    cur += span + gap;
  });

  let s = svgHeader(width, H, title || '双边流向弦图', id, 'chord-ribbon');
  s += header.svg;

  const rIn = r - 10;
  // Ribbons
  links.forEach(lk => {
    const a = arcs.get(lk.source), b = arcs.get(lk.target);
    if (!a || !b) return;
    const v = Math.max(0, Number(lk.value) || 0);
    const wA = (v / Math.max(1, totals.get(a.id))) * (a.end - a.start);
    const wB = (v / Math.max(1, totals.get(b.id))) * (b.end - b.start);
    const a0 = a.cursor, a1 = a.cursor + wA; a.cursor = a1;
    const b0 = b.cursor, b1 = b.cursor + wB; b.cursor = b1;
    const [ax0, ay0] = polar(cx, cy, rIn, a0);
    const [ax1, ay1] = polar(cx, cy, rIn, a1);
    const [bx0, by0] = polar(cx, cy, rIn, b0);
    const [bx1, by1] = polar(cx, cy, rIn, b1);

    const d = `M ${fmt(ax0)} ${fmt(ay0)} A ${fmt(rIn)} ${fmt(rIn)} 0 0 1 ${fmt(ax1)} ${fmt(ay1)} Q ${fmt(cx)} ${fmt(cy)} ${fmt(bx0)} ${fmt(by0)} A ${fmt(rIn)} ${fmt(rIn)} 0 0 1 ${fmt(bx1)} ${fmt(by1)} Q ${fmt(cx)} ${fmt(cy)} ${fmt(ax0)} ${fmt(ay0)} Z`;
    s += `<path class="ig-entity-item" d="${d}" fill="${a.col}" fill-opacity="0.34" stroke="${a.col}" stroke-opacity="0.55" stroke-width="0.6" data-ig-entity="${esc(a.id)}" data-ig-label="${esc(a.label)} → ${esc(b.label)}" data-ig-value="${esc(defaultFmt(v, unit))}" data-ig-detail="占 ${esc(a.label)} 总流向 ${((v / Math.max(1, totals.get(a.id))) * 100).toFixed(1)}%" style="cursor:pointer"/>`;
  });

  // Outer arcs + labels
  for (const a of arcs.values()) {
    s += `<path class="ig-entity-item" d="${arcPath(cx, cy, r, rIn, a.start, a.end)}" fill="${a.col}" data-ig-entity="${esc(a.id)}" data-ig-label="${esc(a.label)}" data-ig-value="${esc(defaultFmt(totals.get(a.id), unit))}" data-ig-detail="双向吞吐总量" style="cursor:pointer"/>`;
    const [lx, ly] = polar(cx, cy, r + 13, a.mid);
    const anchor = Math.cos(a.mid) > 0.2 ? 'start' : Math.cos(a.mid) < -0.2 ? 'end' : 'middle';
    s += `<text x="${fmt(lx)}" y="${fmt(ly + 3.5)}" text-anchor="${anchor}" fill="${T.ink}" font-size="10.5" font-weight="600">${esc(a.label)}</text>`;
  }

  return s + '</svg>';
}

// ============================================================================
// 38. HORIZON-BAND (F02/F22) — Compact Multi-Row Layered Horizon Chart
// ============================================================================
export function renderHorizonBand(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    categories = [],
    series = [], // [{ name, values: number[], entity? }]
    bands = 2,
    width = 680
  } = spec ?? {};
  if (!series.length) throw new Error('horizon-band requires non-empty series');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 12;
  const padL = 14, padR = 54, padB = 24;
  const labelW = Math.min(130, Math.max(82, Math.max(...series.map(sr => String(sr.name).length)) * 11));
  const plotX = padL + labelW;
  const plotW = Math.max(200, width - plotX - padR);
  const rowH = 26;
  const rowGap = 6;
  const H = topY + series.length * (rowH + rowGap) + padB;

  const maxAbs = Math.max(...series.flatMap(sr => sr.values.map(v => Math.abs(Number(v) || 0))), 1);
  const bandStep = maxAbs / Math.max(1, bands);

  let s = svgHeader(width, H, title || '紧凑多行地平线图', id, 'horizon-band');
  s += header.svg;

  series.forEach((sr, si) => {
    const ry = topY + si * (rowH + rowGap);
    const vals = sr.values.map(Number);
    const xOf = i => vals.length === 1 ? plotX + plotW / 2 : plotX + (i / (vals.length - 1)) * plotW;
    const entityId = sr.entity || sr.id || sr.name;
    const lastV = vals[vals.length - 1] ?? 0;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(sr.name)}" data-ig-value="${esc(defaultFmt(lastV, unit))}" data-ig-detail="峰值 ${defaultFmt(Math.max(...vals), unit)} · 谷值 ${defaultFmt(Math.min(...vals), unit)}" style="cursor:pointer">`;
    s += `<rect x="${fmt(plotX)}" y="${fmt(ry)}" width="${fmt(plotW)}" height="${rowH}" fill="${T.subtle}" opacity="0.35"/>`;
    s += `<text x="${fmt(plotX - 8)}" y="${fmt(ry + rowH / 2 + 4)}" text-anchor="end" fill="${T.ink}" font-size="11" font-weight="600">${esc(sr.name)}</text>`;

    // Layered positive & negative bands
    for (let b = 0; b < bands; b++) {
      const lo = b * bandStep;
      const op = (0.34 + (b / Math.max(1, bands)) * 0.5).toFixed(2);
      const posPts = vals.map((v, i) => {
        const h = v > lo ? Math.min(1, (v - lo) / bandStep) * rowH : 0;
        return `${fmt(xOf(i))},${fmt(ry + rowH - h)}`;
      });
      s += `<polygon points="${fmt(plotX)},${fmt(ry + rowH)} ${posPts.join(' ')} ${fmt(plotX + plotW)},${fmt(ry + rowH)}" fill="${T.up}" fill-opacity="${op}"/>`;

      const negPts = vals.map((v, i) => {
        const av = v < -lo ? Math.min(1, (-v - lo) / bandStep) * rowH : 0;
        return `${fmt(xOf(i))},${fmt(ry + av)}`;
      });
      s += `<polygon points="${fmt(plotX)},${fmt(ry)} ${negPts.join(' ')} ${fmt(plotX + plotW)},${fmt(ry)}" fill="${T.down}" fill-opacity="${op}"/>`;
    }

    s += `<text x="${fmt(plotX + plotW + 6)}" y="${fmt(ry + rowH / 2 + 4)}" fill="${lastV >= 0 ? T.up : T.down}" font-size="10" font-weight="700" font-family="${T.fontMono}">${lastV >= 0 ? '+' : ''}${defaultFmt(lastV, unit)}</text>`;
    s += '</g>';
  });

  // Bottom x labels
  if (categories.length) {
    const idxs = [0, Math.floor((categories.length - 1) / 2), categories.length - 1];
    idxs.forEach(i => {
      const xx = plotX + (i / Math.max(1, categories.length - 1)) * plotW;
      s += `<text x="${fmt(xx)}" y="${fmt(H - 6)}" text-anchor="${i === 0 ? 'start' : i === categories.length - 1 ? 'end' : 'middle'}" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(categories[i])}</text>`;
    });
  }

  return s + '</svg>';
}

// ============================================================================
// 39. STREAM-AREA (F02/F05) — Organic Silhouette / Stacked Streamgraph
// ============================================================================
export function renderStreamArea(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    categories = [],
    series = [], // [{ name, values: number[], role? }]
    offset = 'silhouette', // 'silhouette' | 'zero'
    width = 680, height = 250
  } = spec ?? {};
  if (!categories.length || !series.length) throw new Error('stream-area requires categories and series');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 14;
  const padL = 20, padR = 96, padB = 28;
  const plotW = Math.max(220, width - padL - padR);
  const plotH = Math.max(125, height - topY - padB);
  const H = topY + plotH + padB;

  const n = categories.length;
  const colTotals = Array.from({ length: n }, (_, i) => series.reduce((a, sr) => a + Math.max(0, Number(sr.values[i]) || 0), 0));
  const maxTot = Math.max(...colTotals, 1);

  // Build stacked y0/y1 per series
  const layers = series.map(() => ({ y0: [], y1: [] }));
  for (let i = 0; i < n; i++) {
    let cur = offset === 'silhouette' ? (maxTot - colTotals[i]) / 2 : 0;
    series.forEach((sr, si) => {
      const v = Math.max(0, Number(sr.values[i]) || 0);
      layers[si].y0.push(cur);
      layers[si].y1.push(cur + v);
      cur += v;
    });
  }

  const xOf = i => n === 1 ? padL + plotW / 2 : padL + (i / (n - 1)) * plotW;
  const yOf = v => topY + plotH - (v / maxTot) * plotH;

  const smoothLine = pts => {
    if (pts.length < 2) return '';
    let d = `M ${fmt(pts[0][0])} ${fmt(pts[0][1])}`;
    for (let i = 1; i < pts.length; i++) {
      const mx = (pts[i - 1][0] + pts[i][0]) / 2;
      d += ` C ${fmt(mx)} ${fmt(pts[i - 1][1])}, ${fmt(mx)} ${fmt(pts[i][1])}, ${fmt(pts[i][0])} ${fmt(pts[i][1])}`;
    }
    return d;
  };

  let s = svgHeader(width, H, title || '主题河流面积图', id, 'stream-area');
  s += header.svg;

  series.forEach((sr, si) => {
    const col = sr.role === 'risk' ? T.down : T.series[si % T.series.length];
    const upper = layers[si].y1.map((v, i) => [xOf(i), yOf(v)]);
    const lower = layers[si].y0.map((v, i) => [xOf(i), yOf(v)]).reverse();
    let d = smoothLine(upper);
    d += ` L ${fmt(lower[0][0])} ${fmt(lower[0][1])}`;
    for (let i = 1; i < lower.length; i++) {
      const mx = (lower[i - 1][0] + lower[i][0]) / 2;
      d += ` C ${fmt(mx)} ${fmt(lower[i - 1][1])}, ${fmt(mx)} ${fmt(lower[i][1])}, ${fmt(lower[i][0])} ${fmt(lower[i][1])}`;
    }
    d += ' Z';

    const lastVal = Number(sr.values[n - 1]) || 0;
    const midY = (yOf(layers[si].y0[n - 1]) + yOf(layers[si].y1[n - 1])) / 2;
    const entityId = sr.entity || sr.id || sr.name;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(sr.name)}" data-ig-value="末期 ${esc(defaultFmt(lastVal, unit))}" data-ig-detail="全周期累计 ${defaultFmt(sr.values.reduce((a, b) => a + (Number(b) || 0), 0), unit)}" style="cursor:pointer">`;
    s += `<path d="${d}" fill="${col}" fill-opacity="0.82" stroke="${T.surface}" stroke-width="0.9"/>`;
    s += `<text x="${fmt(padL + plotW + 8)}" y="${fmt(midY + 3.5)}" fill="${T.ink}" font-size="10.5" font-weight="600">${esc(sr.name)}</text>`;
    s += '</g>';
  });

  // X ticks
  const stepLbl = Math.max(1, Math.ceil(n / 7));
  categories.forEach((cat, i) => {
    if (i % stepLbl === 0 || i === n - 1) {
      s += `<text x="${fmt(xOf(i))}" y="${fmt(topY + plotH + 16)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(cat)}</text>`;
    }
  });

  return s + '</svg>';
}

// ============================================================================
// 40. GAUGE-DIAL (F22) — Semicircular Precision Instrument Gauge / Multi-Dial
// ============================================================================
export function renderGaugeDial(spec) {
  const {
    id = '', title = '', subtitle = '',
    gauges = [], // [{ label, value, min=0, max=100, target?, unit='%', zones?: [0.5, 0.8] }]
    width = 680
  } = spec ?? {};
  const list = gauges.length ? gauges : (spec?.value != null ? [spec] : []);
  if (!list.length) throw new Error('gauge-dial requires non-empty gauges');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 10;
  const cols = Math.min(list.length, 4);
  const cellW = (width - 28) / cols;
  const r = Math.max(42, Math.min(68, cellW * 0.38));
  const rIn = r * 0.72;
  const cy = topY + r + 14;
  const H = cy + 38;

  let s = svgHeader(width, H, title || '精密仪表监控盘', id, 'gauge-dial');
  s += header.svg;

  list.slice(0, 4).forEach((g, idx) => {
    const cx = 14 + idx * cellW + cellW / 2;
    const mn = Number(g.min ?? 0), mx = Number(g.max ?? 100);
    const val = Math.max(mn, Math.min(mx, Number(g.value) || 0));
    const frac = (val - mn) / Math.max(1e-6, mx - mn);
    const ang = f => Math.PI + f * Math.PI;
    const zones = Array.isArray(g.zones) && g.zones.length === 2 ? g.zones : [0.55, 0.8];
    const z1 = zones[0], z2 = zones[1];
    const col = frac >= z2 ? T.up : frac >= z1 ? T.warning : T.down;
    const unit = g.unit ?? '%';
    const entityId = g.entity || g.id || g.label || `g${idx}`;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(g.label || '指标')}" data-ig-value="${esc(g.display ?? defaultFmt(val, unit))}" data-ig-detail="${g.target != null ? `目标 ${defaultFmt(Number(g.target), unit)}` : `量程 ${mn}–${mx}${unit}`}" style="cursor:pointer">`;
    // Background zone track
    s += `<path d="${arcPath(cx, cy, r, rIn, ang(0), ang(z1))}" fill="${T.down}" opacity="0.18"/>`;
    s += `<path d="${arcPath(cx, cy, r, rIn, ang(z1), ang(z2))}" fill="${T.warning}" opacity="0.22"/>`;
    s += `<path d="${arcPath(cx, cy, r, rIn, ang(z2), ang(1))}" fill="${T.up}" opacity="0.22"/>`;
    // Active progress arc
    if (frac > 0.005) {
      s += `<path d="${arcPath(cx, cy, r, rIn, ang(0), ang(frac))}" fill="${col}"/>`;
    }
    // Target tick
    if (g.target != null && Number.isFinite(Number(g.target))) {
      const tf = Math.max(0, Math.min(1, (Number(g.target) - mn) / Math.max(1e-6, mx - mn)));
      const [tx0, ty0] = polar(cx, cy, rIn - 3, ang(tf));
      const [tx1, ty1] = polar(cx, cy, r + 4, ang(tf));
      s += `<line x1="${fmt(tx0)}" y1="${fmt(ty0)}" x2="${fmt(tx1)}" y2="${fmt(ty1)}" stroke="${T.ink}" stroke-width="2.2"/>`;
    }
    // Needle tip dot
    const [nx, ny] = polar(cx, cy, (r + rIn) / 2, ang(frac));
    s += `<circle cx="${fmt(nx)}" cy="${fmt(ny)}" r="3.5" fill="${T.surface}" stroke="${T.ink}" stroke-width="1.6"/>`;
    // Center readout & label
    s += `<text x="${fmt(cx)}" y="${fmt(cy - 4)}" text-anchor="middle" fill="${T.ink}" font-size="16" font-weight="700" font-family="${T.fontMono}">${esc(g.display ?? defaultFmt(val, unit))}</text>`;
    s += `<text x="${fmt(cx)}" y="${fmt(cy + 16)}" text-anchor="middle" fill="${T.muted}" font-size="11" font-weight="600">${esc(g.label || '')}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

export const MULTIVARIATE_CHART_RENDERERS = {
  'confusion-matrix': renderConfusionMatrix,
  'lollipop-dot': renderLollipopDot,
  'radar-profile': renderRadarProfile,
  'parallel-coords': renderParallelCoords,
  'butterfly-pyramid': renderButterflyPyramid,
  'sunburst-ring': renderSunburstRing,
  'chord-ribbon': renderChordRibbon,
  'horizon-band': renderHorizonBand,
  'stream-area': renderStreamArea,
  'gauge-dial': renderGaugeDial
};
