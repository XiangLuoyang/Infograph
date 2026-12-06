// Route A1 Executive Chart Craft Kit — zero-dependency deterministic SVG renderers.
// Five high-frequency business charts engineered to eliminate common LLM chart flaws:
// 1. direct-bar      — ranked bars with attached direct labels & optional benchmark rule
// 2. variance-split  — auto-splits gainers/decliners into independent scales on extreme ratios (>6x)
// 3. synced-trend    — synchronized two-panel rate + volume/stacked bars (zero misleading dual-axis)
// 4. waterfall       — bridge decomposition with stepped connectors & collision-safe target callout
// 5. heat-matrix     — sensitivity / cross-tab heatmap with automatic WCAG ink contrast switching

const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const fmt = n => Number(n).toFixed(1);

const DEFAULT_TOKENS = {
  surface: 'var(--ig-surface, #fffdf8)',
  subtle: 'var(--ig-subtle, #ebe6da)',
  ink: 'var(--ig-ink, #1e2421)',
  muted: 'var(--ig-muted, #555e59)',
  border: 'var(--ig-border, #d6cfc0)',
  accent: 'var(--ig-accent, #28594f)',
  up: 'var(--ig-up, #216655)',
  down: 'var(--ig-down, #b53d2d)',
  risk: 'var(--ig-risk, #b53d2d)',
  warning: 'var(--ig-warning, #9a610c)',
  series: [
    'var(--ig-series-1, #28594f)',
    'var(--ig-series-2, #4d7c72)',
    'var(--ig-series-3, #7e9e96)',
    'var(--ig-series-4, #aebdb7)',
    'var(--ig-series-other, #d8d3c8)'
  ],
  fontBody: 'var(--ig-font-body, -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", sans-serif)',
  fontMono: 'var(--ig-font-mono, ui-monospace, "SFMono-Regular", Menlo, monospace)'
};

function niceMax(v) {
  if (!Number.isFinite(v) || v <= 0) return 1;
  const exp = Math.floor(Math.log10(v));
  const f = v / 10 ** exp;
  const n = f <= 1 ? 1 : f <= 1.5 ? 1.5 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 3 ? 3 : f <= 4 ? 4 : f <= 5 ? 5 : f <= 6 ? 6 : f <= 8 ? 8 : 10;
  return n * 10 ** exp;
}

function defaultNumberFormat(v, unit = '') {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  const s = v < 0 ? '−' : '';
  const body = a >= 1000 ? Math.round(a).toLocaleString('en-US') : (Number.isInteger(a) ? String(a) : a.toFixed(1));
  return s + body + unit;
}

function svgHeader(W, H, ariaLabel, id = '') {
  return `<svg${id ? ` id="${esc(id)}"` : ''} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(ariaLabel)}" style="width:100%;height:auto;display:block;font-family:${DEFAULT_TOKENS.fontBody}">`;
}

function renderTitleBlock(title, subtitle, x = 16, y = 24) {
  let out = '';
  let nextY = y;
  if (title) {
    out += `<text x="${x}" y="${nextY}" fill="${DEFAULT_TOKENS.ink}" font-size="15" font-weight="700">${esc(title)}</text>`;
    nextY += 18;
  }
  if (subtitle) {
    out += `<text x="${x}" y="${nextY}" fill="${DEFAULT_TOKENS.muted}" font-size="11.5">${esc(subtitle)}</text>`;
    nextY += 16;
  }
  return { svg: out, y: nextY };
}

// ============================================================================
// 1. DIRECT-BAR — Ranked Horizontal Bar with Attached Direct Labels & Benchmark
// ============================================================================
export function renderDirectBar(spec) {
  const {
    id = '',
    title = '',
    subtitle = '',
    unit = '',
    items = [],
    benchmark = null,
    width = 760
  } = spec ?? {};
  if (!Array.isArray(items) || items.length === 0) throw new Error('direct-bar requires non-empty items');

  const padL = 16, padR = 16;
  const header = renderTitleBlock(title, subtitle, padL, 24);
  const topY = header.y + (benchmark ? 24 : 8);
  const rowH = 34;
  const barH = 16;
  const rankW = 28;
  const labelW = Math.min(185, Math.max(105, Math.max(...items.map(i => String(i.label).length)) * 13));
  const valueSpace = 118;
  const barX = padL + rankW + labelW;
  const barW = Math.max(180, width - barX - valueSpace - padR);
  const H = topY + items.length * rowH + 18;

  const maxVal = niceMax(Math.max(
    ...items.map(i => Math.abs(Number(i.value) || 0)),
    benchmark ? Math.abs(Number(benchmark.value) || 0) : 0
  ));
  const hasHighlight = items.some(i => i.highlight);

  let s = svgHeader(width, H, title || '直标排名条形图', id);
  s += header.svg;

  // Baseline vertical rule at x = barX
  s += `<line x1="${barX}" y1="${topY - 6}" x2="${barX}" y2="${topY + items.length * rowH - 6}" stroke="${DEFAULT_TOKENS.border}" stroke-width="1"/>`;

  // Rows
  items.forEach((item, idx) => {
    const val = Number(item.value) || 0;
    const cy = topY + idx * rowH + rowH / 2;
    const by = cy - barH / 2;
    const w = Math.max(2, (Math.abs(val) / maxVal) * barW);
    const fill = item.role === 'risk' || item.role === 'negative'
      ? DEFAULT_TOKENS.down
      : item.role === 'warning'
        ? DEFAULT_TOKENS.warning
        : (hasHighlight && !item.highlight)
          ? DEFAULT_TOKENS.series[2]
          : DEFAULT_TOKENS.series[0];
    const disp = item.display ?? defaultNumberFormat(val, unit);
    const rankStr = String(idx + 1).padStart(2, '0');

    // Subtle track
    s += `<rect x="${barX}" y="${fmt(by)}" width="${fmt(barW)}" height="${barH}" rx="2" fill="${DEFAULT_TOKENS.subtle}" opacity="0.55"/>`;
    // Rank + Label
    s += `<text x="${padL}" y="${fmt(cy + 4)}" fill="${DEFAULT_TOKENS.muted}" font-size="11" font-family="${DEFAULT_TOKENS.fontMono}">${rankStr}</text>`;
    s += `<text x="${barX - 10}" y="${fmt(cy + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.ink}" font-size="12.5" font-weight="${item.highlight ? '700' : '500'}">${esc(item.label)}</text>`;
    // Bar
    s += `<rect x="${barX}" y="${fmt(by)}" width="${fmt(w)}" height="${barH}" rx="2" fill="${fill}"/>`;
    // Attached direct label (barEnd + 8px)
    const lx = barX + w + 8;
    const labelFill = item.role === 'risk' || item.role === 'negative' ? DEFAULT_TOKENS.down : DEFAULT_TOKENS.ink;
    s += `<text x="${fmt(lx)}" y="${fmt(cy + 4)}" fill="${labelFill}" font-size="12.5" font-weight="700" style="font-variant-numeric:tabular-nums;paint-order:stroke;stroke:${DEFAULT_TOKENS.surface};stroke-width:4px;stroke-linejoin:round">${esc(disp)}${item.note ? `<tspan fill="${DEFAULT_TOKENS.muted}" font-weight="400" font-size="11"> · ${esc(item.note)}</tspan>` : ''}</text>`;
  });

  // Optional benchmark reference line drawn cleanly above bars with top callout
  if (benchmark && Number.isFinite(Number(benchmark.value))) {
    const bx = barX + (Math.abs(Number(benchmark.value)) / maxVal) * barW;
    s += `<line x1="${fmt(bx)}" y1="${topY - 8}" x2="${fmt(bx)}" y2="${topY + items.length * rowH - 4}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    const align = bx > barX + barW * 0.72 ? 'end' : 'middle';
    const tx = align === 'end' ? bx - 4 : bx;
    s += `<text x="${fmt(tx)}" y="${topY - 12}" text-anchor="${align}" fill="${DEFAULT_TOKENS.ink}" font-size="11" font-weight="600">${esc(benchmark.label ?? '基准')} ${esc(benchmark.display ?? defaultNumberFormat(benchmark.value, unit))}</text>`;
  }

  return s + '</svg>';
}

// ============================================================================
// 2. VARIANCE-SPLIT — Paired Independent-Scale Gainers vs Decliners (or Centered Diverging)
// ============================================================================
export function renderVarianceSplit(spec) {
  const {
    id = '',
    title = '',
    subtitle = '',
    unit = '',
    gainers = [],
    decliners = [],
    gainerTitle = '正向贡献（增长）',
    declinerTitle = '负向拖累（下滑）',
    splitThreshold = 6,
    width = 760
  } = spec ?? {};
  if (!gainers.length && !decliners.length) throw new Error('variance-split requires gainers or decliners');

  const maxGain = Math.max(0, ...gainers.map(x => Math.abs(Number(x.value) || 0)));
  const maxDecl = Math.max(0, ...decliners.map(x => Math.abs(Number(x.value) || 0)));
  const ratio = (maxGain > 0 && maxDecl > 0) ? Math.max(maxGain, maxDecl) / Math.min(maxGain, maxDecl) : 1;
  const shouldSplit = (gainers.length > 0 && decliners.length > 0) && (spec.forceSplit || ratio >= splitThreshold);

  const padL = 16, padR = 16;
  const header = renderTitleBlock(title, subtitle, padL, 24);
  const topY = header.y + 12;
  const rowH = 30, barH = 14;

  if (shouldSplit) {
    const gap = 24;
    const colW = (width - padL - padR - gap) / 2;
    const rows = Math.max(gainers.length, decliners.length);
    const panelTop = topY + 28;
    const H = panelTop + rows * rowH + 18;
    const gMax = niceMax(maxGain);
    const dMax = niceMax(maxDecl);

    let s = svgHeader(width, H, title || '正负贡献拆分对比图', id);
    s += header.svg;

    const renderHalf = (list, originX, heading, scaleNote, maxV, color, signPrefix) => {
      let out = '';
      out += `<text x="${fmt(originX)}" y="${topY + 12}" fill="${color}" font-size="12.5" font-weight="700">${esc(heading)}</text>`;
      out += `<text x="${fmt(originX + colW)}" y="${topY + 12}" text-anchor="end" fill="${DEFAULT_TOKENS.muted}" font-size="10.5" font-family="${DEFAULT_TOKENS.fontMono}">${esc(scaleNote)}</text>`;
      out += `<line x1="${fmt(originX)}" y1="${topY + 18}" x2="${fmt(originX + colW)}" y2="${topY + 18}" stroke="${DEFAULT_TOKENS.border}" stroke-width="1"/>`;
      const lblW = 112;
      const valW = 84;
      const bx = originX + lblW;
      const bw = Math.max(70, colW - lblW - valW);
      list.forEach((item, i) => {
        const cy = panelTop + i * rowH + rowH / 2;
        const w = Math.max(3, (Math.abs(Number(item.value) || 0) / maxV) * bw);
        const disp = item.display ?? (signPrefix + defaultNumberFormat(Math.abs(Number(item.value) || 0), unit));
        out += `<text x="${fmt(bx - 8)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.ink}" font-size="12">${esc(item.label)}</text>`;
        out += `<rect x="${fmt(bx)}" y="${fmt(cy - barH / 2)}" width="${fmt(bw)}" height="${barH}" rx="2" fill="${DEFAULT_TOKENS.subtle}" opacity="0.5"/>`;
        out += `<rect x="${fmt(bx)}" y="${fmt(cy - barH / 2)}" width="${fmt(w)}" height="${barH}" rx="2" fill="${color}"/>`;
        out += `<text x="${fmt(bx + w + 6)}" y="${fmt(cy + 4)}" fill="${color}" font-size="12" font-weight="700" style="font-variant-numeric:tabular-nums">${esc(disp)}</text>`;
      });
      return out;
    };

    s += renderHalf(gainers, padL, gainerTitle, `刻度上限 ${defaultNumberFormat(gMax, unit)}`, gMax, DEFAULT_TOKENS.up, '+');
    s += renderHalf(decliners, padL + colW + gap, declinerTitle, `独立刻度 · 上限 ${defaultNumberFormat(dMax, unit)}`, dMax, DEFAULT_TOKENS.down, '−');
    return s + '</svg>';
  }

  // Balanced scale: crisp centered diverging bar chart with attached labels
  const all = [
    ...gainers.map(x => ({ ...x, value: Math.abs(Number(x.value) || 0) })),
    ...decliners.map(x => ({ ...x, value: -Math.abs(Number(x.value) || 0) }))
  ];
  const maxAbs = niceMax(Math.max(maxGain, maxDecl));
  const H = topY + all.length * rowH + 22;
  const labelW = 128;
  const plotL = padL + labelW;
  const plotW = width - plotL - padR;
  const zeroX = plotL + plotW / 2;
  const halfW = plotW / 2 - 74;

  let s = svgHeader(width, H, title || '正负偏差对比图', id);
  s += header.svg;
  s += `<line x1="${fmt(zeroX)}" y1="${topY - 4}" x2="${fmt(zeroX)}" y2="${topY + all.length * rowH}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="1.2"/>`;
  all.forEach((item, i) => {
    const cy = topY + i * rowH + rowH / 2;
    const pos = item.value >= 0;
    const w = Math.max(3, (Math.abs(item.value) / maxAbs) * halfW);
    const bx = pos ? zeroX : zeroX - w;
    const fill = pos ? DEFAULT_TOKENS.up : DEFAULT_TOKENS.down;
    const disp = item.display ?? ((pos ? '+' : '−') + defaultNumberFormat(Math.abs(item.value), unit));
    s += `<text x="${fmt(plotL - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.ink}" font-size="12">${esc(item.label)}</text>`;
    s += `<rect x="${fmt(bx)}" y="${fmt(cy - barH / 2)}" width="${fmt(w)}" height="${barH}" rx="2" fill="${fill}"/>`;
    const tx = pos ? bx + w + 6 : bx - 6;
    s += `<text x="${fmt(tx)}" y="${fmt(cy + 4)}" text-anchor="${pos ? 'start' : 'end'}" fill="${fill}" font-size="12" font-weight="700" style="font-variant-numeric:tabular-nums">${esc(disp)}</text>`;
  });
  return s + '</svg>';
}

// ============================================================================
// 3. SYNCED-TREND — Two Synchronized Panels (Rate Line Top + Stacked/Single Bars Bottom)
// ============================================================================
export function renderSyncedTrend(spec) {
  const {
    id = '',
    title = '',
    subtitle = '',
    categories = [],
    bars = [],
    barUnit = '',
    barFormat = null,
    rate = null,
    width = 760
  } = spec ?? {};
  if (!categories.length || !bars.length) throw new Error('synced-trend requires categories and bars');

  const n = categories.length;
  const padL = 58, padR = 24;
  const header = renderTitleBlock(title, subtitle, 16, 24);
  const legendY = header.y + 8;

  const hasRate = Boolean(rate && Array.isArray(rate.values) && rate.values.length === n);
  const rateTop = legendY + 32;
  const rateH = hasRate ? 96 : 0;
  const panelGap = hasRate ? 30 : 8;
  const barTop = rateTop + rateH + panelGap;
  const barH = 180;
  const H = barTop + barH + 34;

  const plotW = width - padL - padR;
  const slotW = plotW / n;
  const colW = Math.min(34, Math.max(10, slotW * 0.56));
  const xAt = i => padL + (i + 0.5) * slotW;

  const fmtBar = barFormat ?? (v => defaultNumberFormat(v, barUnit));
  const fmtRate = rate?.format ?? (v => `${Number(v).toFixed(1)}%`);

  // Cap visible stacked series to 4 harmonious steps + 1 muted "Other"
  const normBars = bars.slice(0, 5);
  const totals = categories.map((_, i) => normBars.reduce((acc, b) => acc + Math.max(0, Number(b.values[i]) || 0), 0));
  const barMax = niceMax(Math.max(...totals));

  let s = svgHeader(width, H, title || '同步分面趋势与结构图', id);
  s += header.svg;

  // Compact top legend
  let lx = 16;
  normBars.forEach((b, idx) => {
    const col = DEFAULT_TOKENS.series[Math.min(idx, DEFAULT_TOKENS.series.length - 1)];
    s += `<rect x="${fmt(lx)}" y="${legendY - 8}" width="10" height="10" rx="2" fill="${col}"/>`;
    s += `<text x="${fmt(lx + 14)}" y="${legendY + 1}" fill="${DEFAULT_TOKENS.muted}" font-size="11">${esc(b.name)}</text>`;
    lx += 24 + String(b.name).length * 11.5;
  });

  // UPPER SYNCHRONIZED PANEL: Rate Line (Zero dual-axis confusion!)
  if (hasRate) {
    const rVals = rate.values.map(Number);
    const rMinRaw = Math.min(...rVals, ...(Number.isFinite(rate.target) ? [rate.target] : []));
    const rMaxRaw = Math.max(...rVals, ...(Number.isFinite(rate.target) ? [rate.target] : []));
    const padSpan = Math.max(0.5, (rMaxRaw - rMinRaw) * 0.28);
    const rMin = rMinRaw - padSpan;
    const rMax = rMaxRaw + padSpan;
    const ry = v => rateTop + rateH - ((v - rMin) / Math.max(1e-6, rMax - rMin)) * rateH;

    s += `<text x="${padL}" y="${rateTop - 6}" fill="${DEFAULT_TOKENS.ink}" font-size="11.5" font-weight="700">${esc(rate.name || '比率指标')} <tspan fill="${DEFAULT_TOKENS.muted}" font-weight="400" font-size="10.5">（独立纵轴 · 非零基线区间 ${esc(fmtRate(rMinRaw))}–${esc(fmtRate(rMaxRaw))}）</tspan></text>`;
    // Subtle top/bottom range ticks
    [rMaxRaw, rMinRaw].forEach(rv => {
      const y = ry(rv);
      s += `<line x1="${padL}" y1="${fmt(y)}" x2="${width - padR}" y2="${fmt(y)}" stroke="${DEFAULT_TOKENS.border}" stroke-width="0.8" stroke-dasharray="3 3"/>`;
      s += `<text x="${padL - 8}" y="${fmt(y + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.muted}" font-size="10.5" font-family="${DEFAULT_TOKENS.fontMono}">${esc(fmtRate(rv))}</text>`;
    });

    if (Number.isFinite(rate.target)) {
      const ty = ry(rate.target);
      s += `<line x1="${padL}" y1="${fmt(ty)}" x2="${width - padR}" y2="${fmt(ty)}" stroke="${DEFAULT_TOKENS.warning}" stroke-width="1.2" stroke-dasharray="5 3"/>`;
    }

    // Area + Line
    const pts = rVals.map((v, i) => [xAt(i), ry(v)]);
    const lineD = pts.map((p, i) => `${i ? 'L' : 'M'}${fmt(p[0])} ${fmt(p[1])}`).join(' ');
    const areaD = `${lineD} L${fmt(pts[pts.length - 1][0])} ${fmt(rateTop + rateH)} L${fmt(pts[0][0])} ${fmt(rateTop + rateH)} Z`;
    s += `<path d="${areaD}" fill="${DEFAULT_TOKENS.accent}" opacity="0.09"/>`;
    s += `<path d="${lineD}" fill="none" stroke="${DEFAULT_TOKENS.ink}" stroke-width="2"/>`;

    // Annotate only key points (first, last, max, min) to guarantee 0 label collision!
    const peakIdx = rVals.indexOf(Math.max(...rVals));
    const troughIdx = rVals.indexOf(Math.min(...rVals));
    const annotateSet = new Set([0, n - 1, peakIdx, troughIdx]);
    const placedLabels = [];
    pts.forEach(([px, py], i) => {
      const key = annotateSet.has(i);
      s += `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="${key ? 3.8 : 2.5}" fill="${DEFAULT_TOKENS.surface}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="1.8"/>`;
      if (key) {
        const below = i === troughIdx && troughIdx !== peakIdx;
        const ly = below ? Math.min(rateTop + rateH - 2, py + 15) : Math.max(rateTop + 10, py - 9);
        const tooClose = placedLabels.some(prev => Math.abs(prev[0] - px) < 58 && Math.abs(prev[1] - ly) < 18);
        if (!tooClose) {
          placedLabels.push([px, ly]);
          const anchor = i === 0 ? 'start' : i === n - 1 ? 'end' : 'middle';
          s += `<text x="${fmt(px)}" y="${fmt(ly)}" text-anchor="${anchor}" fill="${DEFAULT_TOKENS.ink}" font-size="10.5" font-weight="700" font-family="${DEFAULT_TOKENS.fontMono}">${esc(fmtRate(rVals[i]))}</text>`;
        }
      }
    });

    // Clean horizontal panel separator
    s += `<line x1="${padL}" y1="${fmt(rateTop + rateH + 10)}" x2="${width - padR}" y2="${fmt(rateTop + rateH + 10)}" stroke="${DEFAULT_TOKENS.border}" stroke-width="1"/>`;
  }

  // LOWER SYNCHRONIZED PANEL: Stacked / Single Volume Bars
  const by = v => barTop + barH - (v / barMax) * barH;
  [0, 0.5, 1].forEach(k => {
    const v = barMax * k;
    const y = by(v);
    s += `<line x1="${padL}" y1="${fmt(y)}" x2="${width - padR}" y2="${fmt(y)}" stroke="${k === 0 ? DEFAULT_TOKENS.ink : DEFAULT_TOKENS.border}" stroke-width="${k === 0 ? 1.2 : 0.8}"/>`;
    s += `<text x="${padL - 8}" y="${fmt(y + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.muted}" font-size="10.5" font-family="${DEFAULT_TOKENS.fontMono}">${esc(fmtBar(v))}</text>`;
  });

  for (let i = 0; i < n; i++) {
    let acc = 0;
    const cx = xAt(i);
    normBars.forEach((b, sIdx) => {
      const v = Math.max(0, Number(b.values[i]) || 0);
      if (v <= 0) return;
      const y1 = by(acc);
      const y2 = by(acc + v);
      acc += v;
      const col = DEFAULT_TOKENS.series[Math.min(sIdx, DEFAULT_TOKENS.series.length - 1)];
      s += `<rect x="${fmt(cx - colW / 2)}" y="${fmt(y2)}" width="${fmt(colW)}" height="${fmt(Math.max(1, y1 - y2))}" fill="${col}"/>`;
    });
    // Shared X-axis tick (auto-thin if >10 categories)
    const stride = n > 14 ? 2 : 1;
    if (i % stride === 0 || i === n - 1) {
      s += `<text x="${fmt(cx)}" y="${fmt(barTop + barH + 18)}" text-anchor="middle" fill="${DEFAULT_TOKENS.muted}" font-size="10.5" font-family="${DEFAULT_TOKENS.fontMono}">${esc(categories[i])}</text>`;
    }
  }

  return s + '</svg>';
}

// ============================================================================
// 4. WATERFALL — Bridge Decomposition with Stepped Hairlines & Safe Target Callout
// ============================================================================
export function renderWaterfall(spec) {
  const {
    id = '',
    title = '',
    subtitle = '',
    unit = '',
    steps = [],
    target = null,
    width = 760
  } = spec ?? {};
  if (!Array.isArray(steps) || steps.length < 2) throw new Error('waterfall requires at least 2 steps');

  const padL = 56, padR = target ? 118 : 24;
  const header = renderTitleBlock(title, subtitle, 16, 24);
  const topY = header.y + 18;
  const chartH = 210;
  const H = topY + chartH + 40;
  const plotW = width - padL - padR;

  // Compute running intervals
  let running = 0;
  const bars = steps.map(st => {
    const v = Number(st.value) || 0;
    if (st.kind === 'start') {
      running = v;
      return { ...st, y0: 0, y1: v, end: v };
    }
    if (st.kind === 'total') {
      return { ...st, y0: 0, y1: v, end: v };
    }
    const y0 = running;
    running += v;
    return { ...st, y0, y1: running, end: running };
  });

  const allY = [0, ...bars.flatMap(b => [b.y0, b.y1]), ...(target ? [Number(target.value) || 0] : [])];
  const minY = Math.min(0, ...allY);
  const maxY = niceMax(Math.max(...allY) * 1.12);
  const span = Math.max(1e-6, maxY - minY);
  const py = v => topY + chartH - ((v - minY) / span) * chartH;

  const slotW = plotW / bars.length;
  const colW = Math.min(64, slotW * 0.56);

  let s = svgHeader(width, H, title || '瀑布拆解桥图', id);
  s += header.svg;

  // Clean horizontal guides
  [0, maxY * 0.5, maxY].forEach(v => {
    const y = py(v);
    s += `<line x1="${padL}" y1="${fmt(y)}" x2="${width - padR}" y2="${fmt(y)}" stroke="${v === 0 ? DEFAULT_TOKENS.ink : DEFAULT_TOKENS.border}" stroke-width="${v === 0 ? 1.2 : 0.8}"/>`;
    s += `<text x="${padL - 8}" y="${fmt(y + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.muted}" font-size="10.5" font-family="${DEFAULT_TOKENS.fontMono}">${esc(defaultNumberFormat(v, unit))}</text>`;
  });

  bars.forEach((b, i) => {
    const cx = padL + (i + 0.5) * slotW;
    const x = cx - colW / 2;
    const top = Math.min(py(b.y0), py(b.y1));
    const bot = Math.max(py(b.y0), py(b.y1));
    const h = Math.max(2, bot - top);
    const isTotal = b.kind === 'start' || b.kind === 'total';
    const isNeg = !isTotal && (Number(b.value) || 0) < 0;
    const fill = isTotal ? DEFAULT_TOKENS.accent : (isNeg ? DEFAULT_TOKENS.down : DEFAULT_TOKENS.up);

    // Connector line to next step
    if (i < bars.length - 1) {
      const nextX = padL + (i + 1.5) * slotW - colW / 2;
      const connY = py(b.end);
      s += `<line x1="${fmt(x + colW)}" y1="${fmt(connY)}" x2="${fmt(nextX)}" y2="${fmt(connY)}" stroke="${DEFAULT_TOKENS.muted}" stroke-width="0.9" stroke-dasharray="3 2"/>`;
    }

    s += `<rect x="${fmt(x)}" y="${fmt(top)}" width="${fmt(colW)}" height="${fmt(h)}" rx="2" fill="${fill}"/>`;
    const disp = b.display ?? ((isTotal ? '' : (isNeg ? '−' : '+')) + defaultNumberFormat(Math.abs(Number(b.value) || 0), unit));
    const labelY = isNeg ? Math.min(topY + chartH - 4, bot + 15) : Math.max(topY - 4, top - 7);
    s += `<text x="${fmt(cx)}" y="${fmt(labelY)}" text-anchor="middle" fill="${isNeg ? DEFAULT_TOKENS.down : DEFAULT_TOKENS.ink}" font-size="11.5" font-weight="700" style="font-variant-numeric:tabular-nums;paint-order:stroke;stroke:${DEFAULT_TOKENS.surface};stroke-width:4px;stroke-linejoin:round">${esc(disp)}</text>`;
    s += `<text x="${fmt(cx)}" y="${fmt(topY + chartH + 20)}" text-anchor="middle" fill="${DEFAULT_TOKENS.ink}" font-size="11.5" font-weight="${isTotal ? '700' : '500'}">${esc(b.label)}</text>`;
  });

  if (target && Number.isFinite(Number(target.value))) {
    const ty = py(Number(target.value));
    s += `<line x1="${padL}" y1="${fmt(ty)}" x2="${width - padR}" y2="${fmt(ty)}" stroke="${DEFAULT_TOKENS.risk}" stroke-width="1.5" stroke-dasharray="6 4"/>`;
    s += `<text x="${width - padR + 8}" y="${fmt(ty + 3)}" fill="${DEFAULT_TOKENS.risk}" font-size="11.5" font-weight="700">${esc(target.label ?? '目标')}</text>`;
    s += `<text x="${width - padR + 8}" y="${fmt(ty + 17)}" fill="${DEFAULT_TOKENS.risk}" font-size="11" font-family="${DEFAULT_TOKENS.fontMono}">${esc(target.display ?? defaultNumberFormat(target.value, unit))}</text>`;
  }

  return s + '</svg>';
}

// ============================================================================
// 5. HEAT-MATRIX — Sensitivity / Cross-Tab Matrix with Auto WCAG Ink Switching
// ============================================================================
function blendHex(hexA, hexB, t) {
  const parse = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
  const a = parse(hexA), b = parse(hexB);
  const c = a.map((v, i) => Math.round(v + (b[i] - v) * Math.max(0, Math.min(1, t))));
  return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('');
}

function hexLum(hex) {
  const [r, g, b] = [1, 3, 5].map(i => {
    const s = parseInt(hex.slice(i, i + 2), 16) / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function renderHeatMatrix(spec) {
  const {
    id = '',
    title = '',
    subtitle = '',
    rows = [],
    cols = [],
    values = [],
    format = null,
    unit = '',
    mode = 'diverging',
    zeroCenter = 0,
    highlight = null,
    positiveHex = '#216655',
    negativeHex = '#b53d2d',
    neutralHex = '#f7f5f0',
    width = 760
  } = spec ?? {};
  if (!rows.length || !cols.length || values.length !== rows.length) throw new Error('heat-matrix requires matching rows, cols, and values');

  const padL = 16, padR = 16;
  const header = renderTitleBlock(title, subtitle, padL, 24);
  const topY = header.y + 24;
  const rowLabelW = Math.min(130, Math.max(78, Math.max(...rows.map(r => String(r).length)) * 12));
  const cellH = 34;
  const gridX = padL + rowLabelW;
  const gridW = width - gridX - padR;
  const cellW = gridW / cols.length;
  const H = topY + rows.length * cellH + 18;

  const flat = values.flat().map(Number).filter(Number.isFinite);
  const maxDist = Math.max(1e-6, ...flat.map(v => Math.abs(v - zeroCenter)));
  const minSeq = Math.min(...flat);
  const maxSeq = Math.max(...flat);
  const fmtVal = format ?? (v => defaultNumberFormat(v, unit));

  let s = svgHeader(width, H, title || '热力敏感度矩阵', id);
  s += header.svg;

  // Column headers
  cols.forEach((col, cIdx) => {
    const cx = gridX + (cIdx + 0.5) * cellW;
    s += `<text x="${fmt(cx)}" y="${topY - 8}" text-anchor="middle" fill="${DEFAULT_TOKENS.muted}" font-size="11.5" font-weight="600">${esc(col)}</text>`;
  });

  // Matrix cells
  rows.forEach((row, rIdx) => {
    const ry = topY + rIdx * cellH;
    s += `<text x="${fmt(gridX - 10)}" y="${fmt(ry + cellH / 2 + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.ink}" font-size="11.5" font-weight="600">${esc(row)}</text>`;
    cols.forEach((_, cIdx) => {
      const v = Number(values[rIdx][cIdx]);
      const cx = gridX + cIdx * cellW;
      let fill = neutralHex;
      if (Number.isFinite(v)) {
        if (mode === 'diverging') {
          const k = Math.min(1, Math.abs(v - zeroCenter) / maxDist);
          fill = v >= zeroCenter ? blendHex(neutralHex, positiveHex, 0.12 + k * 0.72) : blendHex(neutralHex, negativeHex, 0.12 + k * 0.72);
        } else {
          const k = (v - minSeq) / Math.max(1e-6, maxSeq - minSeq);
          fill = blendHex(neutralHex, positiveHex, 0.10 + k * 0.75);
        }
      }
      // Automatic WCAG ink switching based on cell luminance
      const textColor = hexLum(fill) < 0.36 ? '#ffffff' : '#141a21';
      const isCur = Array.isArray(highlight) && highlight[0] === rIdx && highlight[1] === cIdx;

      s += `<rect x="${fmt(cx + 1.5)}" y="${fmt(ry + 1.5)}" width="${fmt(cellW - 3)}" height="${fmt(cellH - 3)}" rx="3" fill="${fill}" stroke="${isCur ? '#141a21' : 'none'}" stroke-width="${isCur ? 2.2 : 0}"/>`;
      s += `<text x="${fmt(cx + cellW / 2)}" y="${fmt(ry + cellH / 2 + 4)}" text-anchor="middle" fill="${textColor}" font-size="11.5" font-weight="${isCur ? '700' : '600'}" style="font-variant-numeric:tabular-nums">${esc(fmtVal(v))}</text>`;
    });
  });

  return s + '</svg>';
}

export function renderChart(type, spec) {
  switch (type) {
    case 'direct-bar': return renderDirectBar(spec);
    case 'variance-split': return renderVarianceSplit(spec);
    case 'synced-trend': return renderSyncedTrend(spec);
    case 'waterfall': return renderWaterfall(spec);
    case 'heat-matrix': return renderHeatMatrix(spec);
    default: throw new Error(`Unknown chart type "${type}". Supported: direct-bar, variance-split, synced-trend, waterfall, heat-matrix`);
  }
}
