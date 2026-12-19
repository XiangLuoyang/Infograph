// Route A1 Executive Chart Craft Kit V2 — zero-dependency, browser+Node interactive SVG renderers.
// Ten publication-grade charts grounded in the repository's representation ontology & business paradigms:
// 1. direct-bar      — ranked bars with attached direct labels & optional benchmark rule
// 2. variance-split  — auto-splits gainers/decliners into independent scales on extreme ratios (>6x)
// 3. synced-trend    — synchronized two-panel rate + volume bars + callout pins + synced crosshair hooks
// 4. waterfall       — bridge decomposition with stepped connectors & collision-safe target callout
// 5. heat-matrix     — sensitivity / cross-tab heatmap with automatic WCAG ink contrast switching
// 6. deviation-bar   — baseline-centered +/-pp diverging bars (kills flat 0%-origin rate fences)
// 7. small-multiples — uniform-scale micro-trend grid for honest side-by-side entity comparison
// 8. slopegraph      — Tufte/FT two-period transition chart with automatic label collision spreading
// 9. quadrant-bubble — 4-quadrant diagnostic bubble map with greedy collision-free labels & leader ticks
// 10. bullet-range   — Stephen Few precision bullet chart (qualitative bands + actual bar + target tick)
// Plus 10 extended multi-family charts (#11-#20) from ./chart-craft-extended.mjs
// Plus 10 analytical/financial/operational/statistical charts (#21-#30) from ./chart-craft-analytical.mjs
// Plus 10 multivariate/composition/flow/monitoring charts (#31-#40) from ./chart-craft-multivariate.mjs
// Plus 10 scientific/regression/distribution/trajectory charts (#41-#50) from ./chart-craft-scientific.mjs
// Plus 10 spatial/network/hierarchy/text/monitoring charts (#51-#60) from ./chart-craft-spatial.mjs
// Plus 10 specialized domain charts F10/F13/F16/F17/F21 (#61-#70) from ./chart-craft-domains.mjs
// Plus 10 architecture/BOM/finance/observability/strategy/XAI charts (#71-#80) from ./chart-craft-enterprise.mjs
import { EXTENDED_CHART_RENDERERS } from './chart-craft-extended.mjs';
import { ANALYTICAL_CHART_RENDERERS } from './chart-craft-analytical.mjs';
import { MULTIVARIATE_CHART_RENDERERS } from './chart-craft-multivariate.mjs';
import { SCIENTIFIC_CHART_RENDERERS } from './chart-craft-scientific.mjs';
import { SPATIAL_CHART_RENDERERS } from './chart-craft-spatial.mjs';
import { DOMAIN_CHART_RENDERERS } from './chart-craft-domains.mjs';
import { ENTERPRISE_CHART_RENDERERS } from './chart-craft-enterprise.mjs';
export * from './chart-craft-extended.mjs';
export * from './chart-craft-analytical.mjs';
export * from './chart-craft-multivariate.mjs';
export * from './chart-craft-scientific.mjs';
export * from './chart-craft-spatial.mjs';
export * from './chart-craft-domains.mjs';
export * from './chart-craft-enterprise.mjs';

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

function defaultNumberFormat(v, unit = '') {
  if (!Number.isFinite(v)) return '—';
  const a = Math.abs(v);
  const s = v < 0 ? '−' : '';
  const body = a >= 1000 ? Math.round(a).toLocaleString('en-US') : (Number.isInteger(a) ? String(a) : a.toFixed(1));
  return s + body + unit;
}

function svgHeader(W, H, ariaLabel, id = '', extraAttrs = '') {
  return `<svg${id ? ` id="${esc(id)}"` : ''}${extraAttrs ? ` ${extraAttrs}` : ''} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(ariaLabel)}" style="width:100%;height:auto;display:block;font-family:${DEFAULT_TOKENS.fontBody}">`;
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

  const padL = width <= 420 ? 10 : 16, padR = width <= 420 ? 10 : 16;
  const header = renderTitleBlock(title, subtitle, padL, 24);
  const topY = header.y + (benchmark ? 24 : 8);
  const rowH = 34;
  const barH = 16;
  const rankW = width <= 420 ? 22 : 28;
  const maxLabelW = width <= 420 ? Math.min(110, Math.round(width * 0.30)) : 185;
  const labelW = Math.min(maxLabelW, Math.max(width <= 420 ? 68 : 105, Math.max(...items.map(i => String(i.label).length)) * (width <= 420 ? 11.5 : 13)));
  const valueSpace = width <= 420 ? 74 : 118;
  const barX = padL + rankW + labelW;
  const barW = Math.max(width <= 420 ? 90 : 180, width - barX - valueSpace - padR);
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

  // Optional benchmark reference line drawn behind direct-value labels so text halos cleanly knock out dashes
  const hasBenchmark = Boolean(benchmark && Number.isFinite(Number(benchmark.value)));
  const benchX = hasBenchmark ? barX + (Math.abs(Number(benchmark.value)) / maxVal) * barW : null;
  if (hasBenchmark) {
    s += `<line x1="${fmt(benchX)}" y1="${topY - 8}" x2="${fmt(benchX)}" y2="${topY + items.length * rowH - 4}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    const align = benchX > barX + barW * 0.72 ? 'end' : 'middle';
    const tx = align === 'end' ? benchX - 4 : benchX;
    s += `<text x="${fmt(tx)}" y="${topY - 12}" text-anchor="${align}" fill="${DEFAULT_TOKENS.ink}" font-size="11" font-weight="600">${esc(benchmark.label ?? '基准')} ${esc(benchmark.display ?? defaultNumberFormat(benchmark.value, unit))}</text>`;
  }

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
    const entityKey = item.entity ?? item.id ?? null;
    const entityAttrs = entityKey
      ? ` class="ig-entity-item" data-ig-entity="${esc(entityKey)}" data-ig-label="${esc(item.label)}" data-ig-value="${esc(disp)}"${item.note ? ` data-ig-detail="${esc(item.note)}"` : ''}`
      : '';

    s += `<g${entityAttrs}>`;
    // Subtle track
    s += `<rect x="${barX}" y="${fmt(by)}" width="${fmt(barW)}" height="${barH}" rx="2" fill="${DEFAULT_TOKENS.subtle}" opacity="0.55"/>`;
    // Rank + Label
    s += `<text x="${padL}" y="${fmt(cy + 4)}" fill="${DEFAULT_TOKENS.muted}" font-size="11" font-family="${DEFAULT_TOKENS.fontMono}">${rankStr}</text>`;
    s += `<text x="${barX - 10}" y="${fmt(cy + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.ink}" font-size="${width <= 420 ? '11.5' : '12.5'}" font-weight="${item.highlight ? '700' : '500'}">${esc(item.label)}</text>`;
    // Bar
    s += `<rect x="${barX}" y="${fmt(by)}" width="${fmt(w)}" height="${barH}" rx="2" fill="${fill}"/>`;
    // Crisp benchmark notch across bars that exceed the benchmark threshold
    if (hasBenchmark && barX + w > benchX + 1) {
      s += `<line x1="${fmt(benchX)}" y1="${fmt(by)}" x2="${fmt(benchX)}" y2="${fmt(by + barH)}" stroke="${DEFAULT_TOKENS.surface}" stroke-width="1.6" stroke-dasharray="3 2" opacity="0.92"/>`;
    }
    // Attached direct label (barEnd + 8px) with paper halo so dashed lines never slice through text
    const lx = barX + w + 8;
    const labelFill = item.role === 'risk' || item.role === 'negative' ? DEFAULT_TOKENS.down : DEFAULT_TOKENS.ink;
    s += `<text x="${fmt(lx)}" y="${fmt(cy + 4)}" fill="${labelFill}" font-size="${width <= 420 ? '11.5' : '12.5'}" font-weight="700" style="font-variant-numeric:tabular-nums;paint-order:stroke;stroke:${DEFAULT_TOKENS.surface};stroke-width:5px;stroke-linejoin:round">${esc(disp)}${item.note ? `<tspan fill="${DEFAULT_TOKENS.muted}" font-weight="400" font-size="11"> · ${esc(item.note)}</tspan>` : ''}</text>`;
    s += '</g>';
  });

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
    annotations = [],
    syncGroup = '',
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

  let s = svgHeader(width, H, title || '同步分面趋势与结构图', id, `data-ig-chart="synced-trend"${syncGroup ? ` data-ig-sync-group="${esc(syncGroup)}"` : ''}`);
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

  // Optional editorial inflection annotations
  if (Array.isArray(annotations) && annotations.length) {
    for (const ann of annotations) {
      const idx = Number(ann.index);
      if (!Number.isInteger(idx) || idx < 0 || idx >= n) continue;
      const cx = xAt(idx);
      const topBarY = by(totals[idx]);
      const pinY = Math.max(barTop + 12, topBarY - 18);
      const col = ann.role === 'risk' ? DEFAULT_TOKENS.down : DEFAULT_TOKENS.accent;
      const anchor = idx <= 1 ? 'start' : idx >= n - 2 ? 'end' : 'middle';
      s += `<line x1="${fmt(cx)}" y1="${fmt(topBarY - 2)}" x2="${fmt(cx)}" y2="${fmt(pinY + 3)}" stroke="${col}" stroke-width="1" stroke-dasharray="2 2"/>`;
      s += `<text x="${fmt(cx)}" y="${fmt(pinY)}" text-anchor="${anchor}" fill="${col}" font-size="10.5" font-weight="700" paint-order="stroke" stroke="${DEFAULT_TOKENS.surface}" stroke-width="4">${esc(ann.text)}</text>`;
    }
  }

  // Synced crosshair + interactive hit columns (dormant in static mode, live when interaction-craft.mjs mounts)
  const hitTop = hasRate ? rateTop : barTop;
  const hitBottom = barTop + barH;
  s += `<line class="ig-crosshair" x1="0" y1="${fmt(hitTop)}" x2="0" y2="${fmt(hitBottom)}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="1" stroke-dasharray="3 3" opacity="0" pointer-events="none"/>`;
  for (let i = 0; i < n; i++) {
    const cx = xAt(i);
    const breakdown = normBars.map(b => `${b.name} ${fmtBar(Number(b.values[i]) || 0)}`).join(' · ');
    const ratePart = hasRate ? ` ｜ ${rate.name || '比率'} ${fmtRate(rate.values[i])}` : '';
    s += `<rect class="ig-hit" x="${fmt(padL + i * slotW)}" y="${fmt(hitTop)}" width="${fmt(slotW)}" height="${fmt(hitBottom - hitTop)}" fill="transparent" data-ig-index="${i}" data-ig-cx="${fmt(cx)}" data-ig-label="${esc(categories[i])}" data-ig-value="合计 ${esc(fmtBar(totals[i]))}${esc(ratePart)}" data-ig-detail="${esc(breakdown)}"/>`;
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
    deltaUnit = null,
    steps = [],
    target = null,
    yMin: customYMin = null,
    yMax: customYMax = null,
    width = 760
  } = spec ?? {};
  if (!Array.isArray(steps) || steps.length < 2) throw new Error('waterfall requires at least 2 steps');

  const resolvedDeltaUnit = deltaUnit ?? (unit === '%' ? 'pp' : unit);
  const padL = 56, padR = target ? 118 : 24;
  const header = renderTitleBlock(title, subtitle, 16, 24);
  const topY = header.y + 18;
  const chartH = 210;
  const H = topY + chartH + 40;
  const plotW = width - padL - padR;

  // Compute running intervals
  let running = 0;
  const rawBars = steps.map(st => {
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

  const allY = [0, ...rawBars.flatMap(b => [b.y0, b.y1]), ...(target ? [Number(target.value) || 0] : [])];
  const rawMin = Math.min(0, ...allY);
  const rawMax = Math.max(...allY);
  const minY = Number.isFinite(customYMin) ? Number(customYMin) : rawMin;
  const maxY = Number.isFinite(customYMax)
    ? Number(customYMax)
    : (unit === '%' && minY >= 0 && rawMax <= 100
      ? (rawMax >= 70 ? 100 : Math.min(100, niceMax(rawMax * 1.08)))
      : niceMax(rawMax * 1.12));
  const bars = rawBars.map(b => (b.kind === 'start' || b.kind === 'total') ? { ...b, y0: minY } : b);
  const span = Math.max(1e-6, maxY - minY);
  const py = v => topY + chartH - ((v - minY) / span) * chartH;

  const slotW = plotW / bars.length;
  const colW = Math.min(64, slotW * 0.56);

  let s = svgHeader(width, H, title || '瀑布拆解桥图', id);
  s += header.svg;

  // Clean horizontal guides
  [minY, minY + (maxY - minY) * 0.5, maxY].forEach((v, idx) => {
    const y = py(v);
    s += `<line x1="${padL}" y1="${fmt(y)}" x2="${width - padR}" y2="${fmt(y)}" stroke="${idx === 0 ? DEFAULT_TOKENS.ink : DEFAULT_TOKENS.border}" stroke-width="${idx === 0 ? 1.2 : 0.8}"/>`;
    s += `<text x="${padL - 8}" y="${fmt(y + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.muted}" font-size="10.5" font-family="${DEFAULT_TOKENS.fontMono}">${esc(defaultNumberFormat(v, unit))}</text>`;
  });

  let targetY = null;
  if (target && Number.isFinite(Number(target.value))) {
    targetY = py(Number(target.value));
    s += `<line x1="${padL}" y1="${fmt(targetY)}" x2="${width - padR}" y2="${fmt(targetY)}" stroke="${DEFAULT_TOKENS.risk}" stroke-width="1.4" stroke-dasharray="6 4" opacity="0.85"/>`;
    s += `<text x="${width - padR + 8}" y="${fmt(targetY + 3)}" fill="${DEFAULT_TOKENS.risk}" font-size="11.5" font-weight="700">${esc(target.label ?? '目标')}</text>`;
    s += `<text x="${width - padR + 8}" y="${fmt(targetY + 17)}" fill="${DEFAULT_TOKENS.risk}" font-size="11" font-family="${DEFAULT_TOKENS.fontMono}">${esc(target.display ?? defaultNumberFormat(target.value, unit))}</text>`;
  }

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
    const disp = b.display ?? ((isTotal ? '' : (isNeg ? '−' : '+')) + defaultNumberFormat(Math.abs(Number(b.value) || 0), isTotal ? unit : resolvedDeltaUnit));
    let labelY = isNeg ? Math.min(topY + chartH - 4, bot + 15) : Math.max(topY - 4, top - 7);
    if (targetY !== null && Math.abs(labelY - targetY) < 11) {
      labelY = isNeg ? Math.min(topY + chartH - 4, targetY + 14) : Math.max(topY - 6, targetY - 10);
    }
    s += `<text x="${fmt(cx)}" y="${fmt(labelY)}" text-anchor="middle" fill="${isNeg ? DEFAULT_TOKENS.down : DEFAULT_TOKENS.ink}" font-size="11.5" font-weight="700" style="font-variant-numeric:tabular-nums;paint-order:stroke;stroke:${DEFAULT_TOKENS.surface};stroke-width:5px;stroke-linejoin:round">${esc(disp)}</text>`;
    s += `<text x="${fmt(cx)}" y="${fmt(topY + chartH + 20)}" text-anchor="middle" fill="${DEFAULT_TOKENS.ink}" font-size="11.5" font-weight="${isTotal ? '700' : '500'}">${esc(b.label)}</text>`;
  });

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

// ============================================================================
// 6. DEVIATION-BAR — Baseline-Centered +/- Deviation Bars (Kills Flat Rate Fences)
// ============================================================================
export function renderDeviationBar(spec) {
  const {
    id = '',
    title = '',
    subtitle = '',
    categories = [],
    values = [],
    baseline = null,
    baselineLabel = '期间均值',
    unit = '%',
    deltaUnit = 'pp',
    syncGroup = '',
    width = 760
  } = spec ?? {};
  if (!categories.length || categories.length !== values.length) {
    throw new Error('deviation-bar requires matching non-empty categories and values');
  }
  const nums = values.map(Number);
  const base = Number.isFinite(baseline)
    ? Number(baseline)
    : nums.reduce((a, b) => a + b, 0) / nums.length;
  const devs = nums.map(v => v - base);
  const maxDev = Math.max(0.5, niceMax(Math.max(...devs.map(Math.abs))));

  const padL = 56, padR = 24;
  const header = renderTitleBlock(title, subtitle, 16, 24);
  const topY = header.y + 22;
  const plotH = 166;
  const zeroY = topY + plotH / 2;
  const H = topY + plotH + 34;
  const plotW = width - padL - padR;
  const n = categories.length;
  const slotW = plotW / n;
  const colW = Math.min(32, Math.max(10, slotW * 0.56));
  const xAt = i => padL + (i + 0.5) * slotW;
  const yAt = d => zeroY - (d / maxDev) * (plotH / 2 - 14);

  let s = svgHeader(width, H, title || '偏离基准双向柱图', id, `data-ig-chart="deviation-bar"${syncGroup ? ` data-ig-sync-group="${esc(syncGroup)}"` : ''}`);
  s += header.svg;

  // +/- max reference lines
  [maxDev, -maxDev].forEach(dv => {
    const y = yAt(dv);
    s += `<line x1="${padL}" y1="${fmt(y)}" x2="${width - padR}" y2="${fmt(y)}" stroke="${DEFAULT_TOKENS.border}" stroke-width="0.8" stroke-dasharray="3 3"/>`;
    s += `<text x="${padL - 8}" y="${fmt(y + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.muted}" font-size="10" font-family="${DEFAULT_TOKENS.fontMono}">${dv > 0 ? '+' : '−'}${Math.abs(dv).toFixed(1)}${esc(deltaUnit)}</text>`;
  });

  // Strong baseline rule
  s += `<line x1="${padL}" y1="${fmt(zeroY)}" x2="${width - padR}" y2="${fmt(zeroY)}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="1.3"/>`;
  s += `<text x="${padL - 8}" y="${fmt(zeroY + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.ink}" font-size="10.5" font-weight="700" font-family="${DEFAULT_TOKENS.fontMono}">${base.toFixed(1)}${esc(unit)}</text>`;
  s += `<text x="${width - padR}" y="${topY - 6}" text-anchor="end" fill="${DEFAULT_TOKENS.muted}" font-size="10.5">${esc(baselineLabel)} ${base.toFixed(1)}${esc(unit)}（红/绿显示偏离方向与幅度）</text>`;

  // Bars + direct deviation callouts on notable bars
  const maxPosIdx = devs.indexOf(Math.max(...devs));
  const maxNegIdx = devs.indexOf(Math.min(...devs));
  for (let i = 0; i < n; i++) {
    const d = devs[i];
    const cx = xAt(i);
    const yEnd = yAt(d);
    const yTop = Math.min(zeroY, yEnd);
    const h = Math.max(2, Math.abs(yEnd - zeroY));
    const fill = d >= 0 ? DEFAULT_TOKENS.up : DEFAULT_TOKENS.down;
    s += `<rect x="${fmt(cx - colW / 2)}" y="${fmt(yTop)}" width="${fmt(colW)}" height="${fmt(h)}" rx="1.5" fill="${fill}"/>`;
    if (i === maxPosIdx || i === maxNegIdx || Math.abs(d) >= maxDev * 0.55) {
      const ly = d >= 0 ? yTop - 6 : yTop + h + 12;
      const sign = d >= 0 ? '+' : '−';
      s += `<text x="${fmt(cx)}" y="${fmt(ly)}" text-anchor="middle" fill="${fill}" font-size="10" font-weight="700" font-family="${DEFAULT_TOKENS.fontMono}" paint-order="stroke" stroke="${DEFAULT_TOKENS.surface}" stroke-width="3">${sign}${Math.abs(d).toFixed(1)}</text>`;
    }
    const stride = n > 14 ? 2 : 1;
    if (i % stride === 0 || i === n - 1) {
      s += `<text x="${fmt(cx)}" y="${fmt(topY + plotH + 18)}" text-anchor="middle" fill="${DEFAULT_TOKENS.muted}" font-size="10.5" font-family="${DEFAULT_TOKENS.fontMono}">${esc(categories[i])}</text>`;
    }
  }

  // Synced crosshair + interactive hit columns
  s += `<line class="ig-crosshair" x1="0" y1="${fmt(topY)}" x2="0" y2="${fmt(topY + plotH)}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="1" stroke-dasharray="3 3" opacity="0" pointer-events="none"/>`;
  for (let i = 0; i < n; i++) {
    const cx = xAt(i);
    const d = devs[i];
    const sign = d >= 0 ? '+' : '−';
    s += `<rect class="ig-hit" x="${fmt(padL + i * slotW)}" y="${fmt(topY)}" width="${fmt(slotW)}" height="${fmt(plotH)}" fill="transparent" data-ig-index="${i}" data-ig-cx="${fmt(cx)}" data-ig-label="${esc(categories[i])}" data-ig-value="${nums[i].toFixed(1)}${esc(unit)}（${sign}${Math.abs(d).toFixed(1)}${esc(deltaUnit)}）" data-ig-detail="基准 ${esc(baselineLabel)} ${base.toFixed(1)}${esc(unit)}"/>`;
  }

  return s + '</svg>';
}

// ============================================================================
// 7. SMALL-MULTIPLES — Uniform-Scale Synchronized Micro-Trend Grid (NYT / FT)
// ============================================================================
export function renderSmallMultiples(spec) {
  const {
    id = '',
    title = '',
    subtitle = '',
    categories = [],
    series = [],
    unit = '',
    columns = 2,
    width = 760
  } = spec ?? {};
  if (!series.length) throw new Error('small-multiples requires non-empty series');

  const cols = Math.max(1, Math.min(4, Number(columns) || 2));
  const rows = Math.ceil(series.length / cols);
  const padL = 16, padR = 16, gapX = 20, gapY = 16;
  const header = renderTitleBlock(title, subtitle, padL, 24);
  const topY = header.y + 8;
  const cardW = (width - padL - padR - gapX * (cols - 1)) / cols;
  const stackedHeader = cardW < 235;
  const cardH = stackedHeader ? 118 : 108;
  const H = topY + rows * cardH + (rows - 1) * gapY + 12;

  const allVals = series.flatMap(sr => (sr.values || []).map(Number)).filter(Number.isFinite);
  const yMax = niceMax(Math.max(...allVals, 1));

  let s = svgHeader(width, H, title || '同尺小多图微趋势', id, 'data-ig-chart="small-multiples"');
  s += header.svg;

  series.forEach((sr, idx) => {
    const r = Math.floor(idx / cols);
    const c = idx % cols;
    const x0 = padL + c * (cardW + gapX);
    const y0 = topY + r * (cardH + gapY);
    const vals = (sr.values || []).map(Number);
    const n = vals.length;
    const first = vals[0] ?? 0;
    const last = vals[n - 1] ?? 0;
    const deltaPct = first > 0 ? ((last - first) / first) * 100 : 0;
    const isRisk = sr.role === 'risk' || deltaPct < 0;
    const strokeCol = isRisk ? DEFAULT_TOKENS.down : DEFAULT_TOKENS.series[Math.min(idx % 3, 2)];
    const entityId = sr.entity || sr.id || sr.name;

    const plotX = x0 + 2;
    const plotY = y0 + (stackedHeader ? 42 : 28);
    const plotW = cardW - 6;
    const plotH = cardH - (stackedHeader ? 58 : 44);
    const px = i => plotX + (n > 1 ? (i / (n - 1)) * plotW : plotW / 2);
    const py = v => plotY + plotH - (Math.max(0, v) / yMax) * plotH;

    const pts = vals.map((v, i) => [px(i), py(v)]);
    const lineD = pts.map((p, i) => `${i ? 'L' : 'M'}${fmt(p[0])} ${fmt(p[1])}`).join(' ');
    const areaD = `${lineD} L${fmt(pts[n - 1][0])} ${fmt(plotY + plotH)} L${fmt(pts[0][0])} ${fmt(plotY + plotH)} Z`;
    const deltaDisp = sr.deltaDisplay ?? `${deltaPct >= 0 ? '+' : '−'}${Math.abs(deltaPct).toFixed(1)}%`;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(sr.name)}" data-ig-value="${esc(sr.display ?? defaultNumberFormat(last, unit))}（${esc(deltaDisp)}）" data-ig-detail="共享统一纵轴上限 ${esc(defaultNumberFormat(yMax, unit))}${sr.note ? ' · ' + esc(sr.note) : ''}" style="cursor:pointer">`;
    // Editorial top rule instead of heavy box
    s += `<rect x="${fmt(x0)}" y="${fmt(y0)}" width="${fmt(cardW)}" height="${fmt(cardH)}" fill="transparent"/>`;
    s += `<line x1="${fmt(x0)}" y1="${fmt(y0)}" x2="${fmt(x0 + cardW)}" y2="${fmt(y0)}" stroke="${DEFAULT_TOKENS.border}" stroke-width="1"/>`;
    s += `<text x="${fmt(x0)}" y="${fmt(y0 + 16)}" fill="${DEFAULT_TOKENS.ink}" font-size="12" font-weight="700">${esc(sr.name)}</text>`;
    if (stackedHeader) {
      s += `<text x="${fmt(x0)}" y="${fmt(y0 + 31)}" fill="${isRisk ? DEFAULT_TOKENS.down : DEFAULT_TOKENS.up}" font-size="10.8" font-weight="700" font-family="${DEFAULT_TOKENS.fontMono}">${esc(sr.display ?? defaultNumberFormat(last, unit))} · ${esc(deltaDisp)}</text>`;
    } else {
      s += `<text x="${fmt(x0 + cardW)}" y="${fmt(y0 + 16)}" text-anchor="end" fill="${isRisk ? DEFAULT_TOKENS.down : DEFAULT_TOKENS.up}" font-size="11.5" font-weight="700" font-family="${DEFAULT_TOKENS.fontMono}">${esc(sr.display ?? defaultNumberFormat(last, unit))} · ${esc(deltaDisp)}</text>`;
    }

    // Shared baseline & faint top reference
    s += `<line x1="${fmt(plotX)}" y1="${fmt(plotY + plotH)}" x2="${fmt(plotX + plotW)}" y2="${fmt(plotY + plotH)}" stroke="${DEFAULT_TOKENS.border}" stroke-width="1"/>`;
    s += `<line x1="${fmt(plotX)}" y1="${fmt(plotY)}" x2="${fmt(plotX + plotW)}" y2="${fmt(plotY)}" stroke="${DEFAULT_TOKENS.border}" stroke-width="0.6" stroke-dasharray="2 3"/>`;
    s += `<path d="${areaD}" fill="${strokeCol}" opacity="0.12"/>`;
    s += `<path d="${lineD}" fill="none" stroke="${strokeCol}" stroke-width="2"/>`;
    s += `<circle cx="${fmt(pts[0][0])}" cy="${fmt(pts[0][1])}" r="2.6" fill="${DEFAULT_TOKENS.surface}" stroke="${strokeCol}" stroke-width="1.5"/>`;
    s += `<circle cx="${fmt(pts[n - 1][0])}" cy="${fmt(pts[n - 1][1])}" r="3.4" fill="${strokeCol}"/>`;

    // Start & end period ticks
    if (categories.length >= 2) {
      s += `<text x="${fmt(plotX)}" y="${fmt(y0 + cardH - 3)}" fill="${DEFAULT_TOKENS.muted}" font-size="9.5" font-family="${DEFAULT_TOKENS.fontMono}">${esc(categories[0])}</text>`;
      s += `<text x="${fmt(plotX + plotW)}" y="${fmt(y0 + cardH - 3)}" text-anchor="end" fill="${DEFAULT_TOKENS.muted}" font-size="9.5" font-family="${DEFAULT_TOKENS.fontMono}">${esc(categories[categories.length - 1])}</text>`;
    }
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 8. SLOPEGRAPH — Tufte / FT Two-Period Transition with Label Spreading
// ============================================================================
function spreadLabels(entries, minY, maxY, minGap = 17) {
  const sorted = [...entries].sort((a, b) => a.rawY - b.rawY).map(e => ({ ...e, y: e.rawY }));
  for (let i = 1; i < sorted.length; i++) {
    if (sorted[i].y < sorted[i - 1].y + minGap) sorted[i].y = sorted[i - 1].y + minGap;
  }
  const over = sorted.length ? sorted[sorted.length - 1].y - maxY : 0;
  if (over > 0) {
    for (const item of sorted) item.y -= over;
    for (let i = sorted.length - 2; i >= 0; i--) {
      if (sorted[i].y > sorted[i + 1].y - minGap) sorted[i].y = sorted[i + 1].y - minGap;
    }
  }
  for (const item of sorted) item.y = Math.max(minY, Math.min(maxY, item.y));
  return new Map(sorted.map(e => [e.idx, e.y]));
}

export function renderSlopegraph(spec) {
  const {
    id = '',
    title = '',
    subtitle = '',
    leftTitle = '基期',
    rightTitle = '本期',
    unit = '%',
    items = [],
    width = 680
  } = spec ?? {};
  if (!items.length) throw new Error('slopegraph requires non-empty items');

  const padL = 16, padR = 16;
  const header = renderTitleBlock(title, subtitle, padL, 24);
  const topY = header.y + 28;
  const plotH = Math.max(150, items.length * 28);
  const H = topY + plotH + 22;

  const leftX = Math.round(width * 0.34);
  const rightX = Math.round(width * 0.66);
  const vals = items.flatMap(it => [Number(it.start), Number(it.end)]).filter(Number.isFinite);
  const vMin = Math.min(...vals);
  const vMax = Math.max(...vals);
  const span = Math.max(1e-6, vMax - vMin);
  const yAt = v => topY + plotH - ((v - vMin) / span) * plotH;

  const leftYs = spreadLabels(items.map((it, idx) => ({ idx, rawY: yAt(Number(it.start)) })), topY, topY + plotH, 18);
  const rightYs = spreadLabels(items.map((it, idx) => ({ idx, rawY: yAt(Number(it.end)) })), topY, topY + plotH, 18);

  let s = svgHeader(width, H, title || '两期跃迁斜率图', id, 'data-ig-chart="slopegraph"');
  s += header.svg;

  // Tufte Range-Frame vertical axes (strictly spanning observed min..max)
  s += `<line x1="${leftX}" y1="${fmt(topY - 6)}" x2="${leftX}" y2="${fmt(topY + plotH + 6)}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="1"/>`;
  s += `<line x1="${rightX}" y1="${fmt(topY - 6)}" x2="${rightX}" y2="${fmt(topY + plotH + 6)}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="1"/>`;
  s += `<text x="${leftX}" y="${fmt(topY - 14)}" text-anchor="middle" fill="${DEFAULT_TOKENS.muted}" font-size="11.5" font-weight="700">${esc(leftTitle)}</text>`;
  s += `<text x="${rightX}" y="${fmt(topY - 14)}" text-anchor="middle" fill="${DEFAULT_TOKENS.muted}" font-size="11.5" font-weight="700">${esc(rightTitle)}</text>`;

  items.forEach((it, idx) => {
    const y1 = yAt(Number(it.start));
    const y2 = yAt(Number(it.end));
    const ly1 = leftYs.get(idx);
    const ly2 = rightYs.get(idx);
    const diff = Number(it.end) - Number(it.start);
    const isHighlight = Boolean(it.highlight || it.role === 'risk' || it.role === 'focal');
    const col = it.role === 'risk'
      ? DEFAULT_TOKENS.down
      : it.highlight
        ? DEFAULT_TOKENS.accent
        : DEFAULT_TOKENS.muted;
    const entityId = it.entity || it.id || it.label;
    const d1 = it.startDisplay ?? defaultNumberFormat(it.start, unit);
    const d2 = it.endDisplay ?? defaultNumberFormat(it.end, unit);
    const deltaUnit = spec?.deltaUnit ?? (unit === '%' ? 'pp' : unit);
    const diffDisp = `${diff >= 0 ? '+' : '−'}${Math.abs(diff).toFixed(1)}${deltaUnit}`;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(it.label)}" data-ig-value="${esc(d1)} → ${esc(d2)}（${esc(diffDisp)}）" data-ig-detail="${esc(it.note || `${leftTitle}至${rightTitle}变化`)}" style="cursor:pointer">`;
    s += `<line x1="${leftX}" y1="${fmt(y1)}" x2="${rightX}" y2="${fmt(y2)}" stroke="${col}" stroke-width="${isHighlight ? 2.4 : 1.4}" ${it.dashed ? 'stroke-dasharray="4 3"' : ''}/>`;
    s += `<circle cx="${leftX}" cy="${fmt(y1)}" r="${isHighlight ? 3.8 : 2.8}" fill="${col}"/>`;
    s += `<circle cx="${rightX}" cy="${fmt(y2)}" r="${isHighlight ? 3.8 : 2.8}" fill="${col}"/>`;
    // Faint leader ticks when labels were spread to avoid collisions
    if (Math.abs(ly1 - y1) > 3) s += `<line x1="${leftX - 4}" y1="${fmt(y1)}" x2="${leftX - 11}" y2="${fmt(ly1)}" stroke="${DEFAULT_TOKENS.border}" stroke-width="0.8"/>`;
    if (Math.abs(ly2 - y2) > 3) s += `<line x1="${rightX + 4}" y1="${fmt(y2)}" x2="${rightX + 11}" y2="${fmt(ly2)}" stroke="${DEFAULT_TOKENS.border}" stroke-width="0.8"/>`;
    s += `<text x="${leftX - 14}" y="${fmt(ly1 + 4)}" text-anchor="end" fill="${isHighlight ? col : DEFAULT_TOKENS.ink}" font-size="11.5" font-weight="${isHighlight ? '700' : '500'}">${esc(it.label)} <tspan font-family="${DEFAULT_TOKENS.fontMono}">${esc(d1)}</tspan></text>`;
    s += `<text x="${rightX + 14}" y="${fmt(ly2 + 4)}" fill="${isHighlight ? col : DEFAULT_TOKENS.ink}" font-size="11.5" font-weight="${isHighlight ? '700' : '500'}" font-family="${DEFAULT_TOKENS.fontMono}">${esc(d2)} <tspan fill="${DEFAULT_TOKENS.muted}" font-size="10.5">(${esc(diffDisp)})</tspan></text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 9. QUADRANT-BUBBLE — 4-Quadrant Diagnostic Bubble Map (Collision-Free Labels)
// ============================================================================
export function renderQuadrantBubble(spec) {
  const {
    id = '',
    title = '',
    subtitle = '',
    xLabel = '费用率 →',
    yLabel = '投入产出 ↑',
    xUnit = '%',
    yUnit = '×',
    xMedian = null,
    yMedian = null,
    quadrants = ['低费高产 · 守住复制', '高费高产 · 控费扩量', '低费低产 · 查清短板', '高费低产 · 优先整改'],
    quadrantPolarity = 'top-left-good',
    goodQuadrant = null,
    riskQuadrant = null,
    items = [],
    width = 760,
    height = 360
  } = spec ?? {};
  if (!items.length) throw new Error('quadrant-bubble requires non-empty items');

  const padL = 56, padR = 26;
  const header = renderTitleBlock(title, subtitle, 16, 24);
  const topY = header.y + 14;
  const plotW = width - padL - padR;
  const plotH = Math.max(210, height - topY - 42);
  const H = topY + plotH + 42;

  const xs = items.map(it => Number(it.x));
  const ys = items.map(it => Number(it.y));
  const rs = items.map(it => Math.max(1, Number(it.size) || 1));
  const xMin = Math.min(0, Math.min(...xs));
  const xMax = niceMax(Math.max(...xs) * 1.12);
  const yMin = Math.min(0, Math.min(...ys));
  const yMax = niceMax(Math.max(...ys) * 1.14);
  const rMax = Math.max(...rs);

  const px = v => padL + ((v - xMin) / Math.max(1e-6, xMax - xMin)) * plotW;
  const py = v => topY + plotH - ((v - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;
  const pr = v => 6 + Math.sqrt(Math.max(1, v) / rMax) * 18;

  const sortedX = [...xs].sort((a, b) => a - b);
  const sortedY = [...ys].sort((a, b) => a - b);
  const medianOf = arr => {
    const mid = Math.floor(arr.length / 2);
    return arr.length % 2 === 0 ? (arr[mid - 1] + arr[mid]) / 2 : arr[mid];
  };
  const mx = Number.isFinite(xMedian) ? Number(xMedian) : medianOf(sortedX);
  const my = Number.isFinite(yMedian) ? Number(yMedian) : medianOf(sortedY);
  const mxPx = px(mx), myPx = py(my);
  const fmtAxis = v => (Math.abs(v - Math.round(v)) < 0.05 ? String(Math.round(v)) : v.toFixed(1));

  let s = svgHeader(width, H, title || '四象限诊断气泡图', id, 'data-ig-chart="quadrant-bubble"');
  s += header.svg;

  // Resolve quadrant labels: supports [topLeft, topRight, bottomLeft, bottomRight] or explicit { topLeft, topRight, bottomLeft, bottomRight }
  const qLabels = Array.isArray(quadrants)
    ? { topLeft: quadrants[0] ?? '', topRight: quadrants[1] ?? '', bottomLeft: quadrants[2] ?? '', bottomRight: quadrants[3] ?? '' }
    : { topLeft: quadrants?.topLeft ?? '', topRight: quadrants?.topRight ?? '', bottomLeft: quadrants?.bottomLeft ?? '', bottomRight: quadrants?.bottomRight ?? '' };

  // Quadrant geometry map (SVG y grows downward: top = high Y, bottom = low Y)
  const qRects = {
    topLeft: { x: padL, y: topY, w: mxPx - padL, h: myPx - topY },
    topRight: { x: mxPx, y: topY, w: padL + plotW - mxPx, h: myPx - topY },
    bottomLeft: { x: padL, y: myPx, w: mxPx - padL, h: topY + plotH - myPx },
    bottomRight: { x: mxPx, y: myPx, w: padL + plotW - mxPx, h: topY + plotH - myPx }
  };
  const polarityPairs = {
    'top-left-good': { good: 'topLeft', risk: 'bottomRight' },
    'top-right-good': { good: 'topRight', risk: 'bottomLeft' },
    'bottom-left-good': { good: 'bottomLeft', risk: 'topRight' },
    'bottom-right-good': { good: 'bottomRight', risk: 'topLeft' },
    neutral: { good: null, risk: null }
  };
  const basePol = polarityPairs[quadrantPolarity] ?? polarityPairs['top-left-good'];
  const pol = {
    good: goodQuadrant !== null ? goodQuadrant : basePol.good,
    risk: riskQuadrant !== null ? riskQuadrant : basePol.risk
  };

  // Subtle quadrant zone tints matched to configured polarity
  if (pol.good) {
    const gr = qRects[pol.good];
    s += `<rect x="${fmt(gr.x)}" y="${fmt(gr.y)}" width="${fmt(gr.w)}" height="${fmt(gr.h)}" fill="${DEFAULT_TOKENS.up}" opacity="0.045"/>`;
  }
  if (pol.risk) {
    const rr = qRects[pol.risk];
    s += `<rect x="${fmt(rr.x)}" y="${fmt(rr.y)}" width="${fmt(rr.w)}" height="${fmt(rr.h)}" fill="${DEFAULT_TOKENS.down}" opacity="0.05"/>`;
  }

  // Open L-axis + dashed median crosshairs
  s += `<line x1="${padL}" y1="${topY}" x2="${padL}" y2="${fmt(topY + plotH)}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="1"/>`;
  s += `<line x1="${padL}" y1="${fmt(topY + plotH)}" x2="${fmt(padL + plotW)}" y2="${fmt(topY + plotH)}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="1"/>`;
  s += `<line x1="${fmt(mxPx)}" y1="${topY}" x2="${fmt(mxPx)}" y2="${fmt(topY + plotH)}" stroke="${DEFAULT_TOKENS.muted}" stroke-width="1" stroke-dasharray="4 3"/>`;
  s += `<line x1="${padL}" y1="${fmt(myPx)}" x2="${fmt(padL + plotW)}" y2="${fmt(myPx)}" stroke="${DEFAULT_TOKENS.muted}" stroke-width="1" stroke-dasharray="4 3"/>`;

  // Quadrant corner labels (colored by configured polarity)
  const qStyle = key => (key === pol.good ? { fill: DEFAULT_TOKENS.up, weight: 700 } : key === pol.risk ? { fill: DEFAULT_TOKENS.down, weight: 700 } : { fill: DEFAULT_TOKENS.muted, weight: 600 });
  const tlSt = qStyle('topLeft'), trSt = qStyle('topRight'), blSt = qStyle('bottomLeft'), brSt = qStyle('bottomRight');
  s += `<text x="${padL + 8}" y="${topY + 14}" fill="${tlSt.fill}" font-size="10.5" font-weight="${tlSt.weight}">${esc(qLabels.topLeft)}</text>`;
  s += `<text x="${fmt(padL + plotW - 8)}" y="${topY + 14}" text-anchor="end" fill="${trSt.fill}" font-size="10.5" font-weight="${trSt.weight}">${esc(qLabels.topRight)}</text>`;
  s += `<text x="${padL + 8}" y="${fmt(topY + plotH - 8)}" fill="${blSt.fill}" font-size="10.5" font-weight="${blSt.weight}">${esc(qLabels.bottomLeft)}</text>`;
  s += `<text x="${fmt(padL + plotW - 8)}" y="${fmt(topY + plotH - 8)}" text-anchor="end" fill="${brSt.fill}" font-size="10.5" font-weight="${brSt.weight}">${esc(qLabels.bottomRight)}</text>`;

  // Axis ticks & titles
  [0, 0.5, 1].forEach(k => {
    const xv = xMin + (xMax - xMin) * k;
    const yv = yMin + (yMax - yMin) * k;
    s += `<text x="${fmt(px(xv))}" y="${fmt(topY + plotH + 16)}" text-anchor="${k === 0 ? 'start' : k === 1 ? 'end' : 'middle'}" fill="${DEFAULT_TOKENS.muted}" font-size="10" font-family="${DEFAULT_TOKENS.fontMono}">${fmtAxis(xv)}${esc(xUnit)}</text>`;
    s += `<text x="${padL - 8}" y="${fmt(py(yv) + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.muted}" font-size="10" font-family="${DEFAULT_TOKENS.fontMono}">${fmtAxis(yv)}${esc(yUnit)}</text>`;
  });
  s += `<text x="${fmt(padL + plotW / 2)}" y="${fmt(H - 6)}" text-anchor="middle" fill="${DEFAULT_TOKENS.muted}" font-size="11">${esc(xLabel)}（中位 ${fmtAxis(mx)}${esc(xUnit)}）</text>`;
  s += `<text x="14" y="${fmt(topY + plotH / 2)}" text-anchor="middle" fill="${DEFAULT_TOKENS.muted}" font-size="11" transform="rotate(-90 14 ${fmt(topY + plotH / 2)})">${esc(yLabel)}</text>`;

  // Draw bubbles sorted largest-first so small bubbles remain clickable on top
  const placedBoxes = [
    { x1: padL, y1: topY, x2: padL + 150, y2: topY + 20 },
    { x1: padL + plotW - 150, y1: topY, x2: padL + plotW, y2: topY + 20 },
    { x1: padL, y1: topY + plotH - 20, x2: padL + 150, y2: topY + plotH },
    { x1: padL + plotW - 150, y1: topY + plotH - 20, x2: padL + plotW, y2: topY + plotH }
  ];
  const nodes = items.map((it, idx) => ({
    ...it,
    idx,
    cx: px(Number(it.x)),
    cy: py(Number(it.y)),
    r: pr(Number(it.size) || 1)
  })).sort((a, b) => b.r - a.r);

  const inQuadrant = (qKey, xVal, yVal) => {
    // Points resting directly on the median crosshair are boundary anchors, not extreme risk/good outliers
    if (Math.abs(xVal - mx) < 1e-9 && Math.abs(yVal - my) < 1e-9) return false;
    if (qKey === 'topLeft') return xVal <= mx && yVal >= my;
    if (qKey === 'topRight') return xVal > mx && yVal >= my;
    if (qKey === 'bottomLeft') return xVal <= mx && yVal < my;
    if (qKey === 'bottomRight') return xVal > mx && yVal < my;
    return false;
  };
  const labelMarks = [];
  for (const nd of nodes) {
    const isRisk = nd.role === 'risk' || (!nd.role && pol.risk && inQuadrant(pol.risk, Number(nd.x), Number(nd.y)));
    const isHealthy = nd.role === 'positive' || (!nd.role && pol.good && inQuadrant(pol.good, Number(nd.x), Number(nd.y)));
    const fill = isRisk ? DEFAULT_TOKENS.down : isHealthy ? DEFAULT_TOKENS.up : DEFAULT_TOKENS.series[0];
    const entityId = nd.entity || nd.id || nd.label;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(nd.label)}" data-ig-value="${fmtAxis(Number(nd.x))}${esc(xUnit)} · ${fmtAxis(Number(nd.y))}${esc(yUnit)}" data-ig-detail="${esc(nd.note || `规模 ${defaultNumberFormat(nd.size)}` )}" style="cursor:pointer">`;
    s += `<circle cx="${fmt(nd.cx)}" cy="${fmt(nd.cy)}" r="${fmt(nd.r)}" fill="${fill}" fill-opacity="0.72" stroke="${DEFAULT_TOKENS.surface}" stroke-width="1.5"/>`;

    // Greedy collision-free label placement (8 candidate offsets around bubble)
    if (nd.showLabel !== false) {
      const textW = String(nd.label).length * 10.5 + 8;
      const textH = 14;
      const candidates = [
        { dx: nd.r + 6, dy: 4, anchor: 'start' },
        { dx: -(nd.r + 6), dy: 4, anchor: 'end' },
        { dx: 0, dy: -(nd.r + 6), anchor: 'middle' },
        { dx: 0, dy: nd.r + 13, anchor: 'middle' },
        { dx: nd.r + 10, dy: -(nd.r + 6), anchor: 'start', leader: true },
        { dx: -(nd.r + 10), dy: -(nd.r + 6), anchor: 'end', leader: true },
        { dx: nd.r + 10, dy: nd.r + 14, anchor: 'start', leader: true },
        { dx: -(nd.r + 10), dy: nd.r + 14, anchor: 'end', leader: true }
      ];
      for (const cand of candidates) {
        const lx = nd.cx + cand.dx;
        const ly = nd.cy + cand.dy;
        const x1 = cand.anchor === 'start' ? lx : cand.anchor === 'end' ? lx - textW : lx - textW / 2;
        const x2 = x1 + textW;
        const y1 = ly - textH + 2;
        const y2 = ly + 2;
        if (x1 < padL + 2 || x2 > padL + plotW - 2 || y1 < topY + 2 || y2 > topY + plotH - 2) continue;
        const overlaps = placedBoxes.some(b => !(x2 + 3 < b.x1 || x1 - 3 > b.x2 || y2 + 2 < b.y1 || y1 - 2 > b.y2));
        if (!overlaps) {
          placedBoxes.push({ x1, y1, x2, y2 });
          labelMarks.push({ nd, lx, ly, anchor: cand.anchor, leader: cand.leader, fill: isRisk ? DEFAULT_TOKENS.down : DEFAULT_TOKENS.ink });
          break;
        }
      }
    }
    s += '</g>';
  }

  // Render collision-free labels on top layer so bubbles never occlude text
  for (const lm of labelMarks) {
    const entityId = lm.nd.entity || lm.nd.id || lm.nd.label;
    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" pointer-events="none">`;
    if (lm.leader) {
      s += `<line x1="${fmt(lm.nd.cx)}" y1="${fmt(lm.nd.cy)}" x2="${fmt(lm.lx)}" y2="${fmt(lm.ly - 4)}" stroke="${DEFAULT_TOKENS.border}" stroke-width="0.9"/>`;
    }
    s += `<text x="${fmt(lm.lx)}" y="${fmt(lm.ly)}" text-anchor="${lm.anchor}" fill="${lm.fill}" font-size="10.5" font-weight="600" paint-order="stroke" stroke="${DEFAULT_TOKENS.surface}" stroke-width="3.5">${esc(lm.nd.label)}</text>`;
    s += '</g>';
  }

  return s + '</svg>';
}

// ============================================================================
// 10. BULLET-RANGE — Stephen Few Precision Bullet Chart (Bands + Actual + Target)
// ============================================================================
export function renderBulletRange(spec) {
  const {
    id = '',
    title = '',
    subtitle = '',
    unit = '',
    items = [],
    width = 760
  } = spec ?? {};
  if (!items.length) throw new Error('bullet-range requires non-empty items');

  const narrow = width <= 420;
  const padL = narrow ? 10 : 16, padR = narrow ? 10 : 16;
  const header = renderTitleBlock(title, subtitle, padL, 24);
  const topY = header.y + 12;
  const rowH = narrow ? 50 : 38;
  const estTextW = (str, px = 11.5) => {
    let w = 0;
    for (const ch of String(str)) w += /[\u4e00-\u9fff\u3000-\u303f\uff00-\uffef]/.test(ch) ? px : px * 0.62;
    return w;
  };
  const maxReadoutPx = Math.max(...items.map(it => {
    const actual = Number(it.actual) || 0;
    const target = Number(it.target) || 0;
    const ratio = target > 0 ? (actual / target) * 100 : 0;
    const txt = `${it.display ?? defaultNumberFormat(actual, unit)} (${ratio.toFixed(0)}%)`;
    return estTextW(txt, 11.5) + 18;
  }));
  const labelW = narrow ? 0 : Math.min(168, Math.max(96, Math.max(...items.map(i => estTextW(i.label, 12.2))) + 14));
  const readoutW = narrow ? 0 : Math.max(136, Math.min(220, Math.ceil(maxReadoutPx)));
  const barX = narrow ? padL : padL + labelW;
  const barW = narrow
    ? Math.max(120, width - padL - padR)
    : Math.max(140, width - barX - readoutW - padR);
  const H = topY + items.length * rowH + 14;

  let s = svgHeader(width, H, title || '目标子弹区间图', id, 'data-ig-chart="bullet-range"');
  s += header.svg;

  items.forEach((it, idx) => {
    const rowTop = topY + idx * rowH;
    const cy = narrow ? rowTop + 31 : rowTop + rowH / 2;
    const maxV = niceMax(Math.max(Number(it.max) || 0, Number(it.actual) || 0, Number(it.target) || 0, 1));
    const bands = Array.isArray(it.bands) && it.bands.length === 3 ? it.bands : [maxV * 0.55, maxV * 0.82, maxV];
    const xOf = v => barX + (Math.max(0, Math.min(maxV, Number(v) || 0)) / maxV) * barW;
    const actual = Number(it.actual) || 0;
    const target = Number(it.target) || 0;
    const ratio = target > 0 ? (actual / target) * 100 : 0;
    const hit = actual >= target;
    const barCol = hit ? DEFAULT_TOKENS.up : DEFAULT_TOKENS.down;
    const entityId = it.entity || it.id || it.label;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(it.label)}" data-ig-value="实际 ${esc(it.display ?? defaultNumberFormat(actual, unit))} / 目标 ${esc(it.targetDisplay ?? defaultNumberFormat(target, unit))}" data-ig-detail="达成率 ${ratio.toFixed(1)}%" style="cursor:pointer">`;
    if (narrow) {
      s += `<text x="${fmt(padL)}" y="${fmt(rowTop + 13)}" text-anchor="start" fill="${DEFAULT_TOKENS.ink}" font-size="11.5" font-weight="600">${esc(it.label)}</text>`;
      s += `<text x="${fmt(width - padR)}" y="${fmt(rowTop + 13)}" text-anchor="end" fill="${DEFAULT_TOKENS.ink}" font-size="11" font-weight="700" font-family="${DEFAULT_TOKENS.fontMono}">${esc(it.display ?? defaultNumberFormat(actual, unit))} <tspan fill="${barCol}" font-size="10">(${ratio.toFixed(0)}%)</tspan></text>`;
    } else {
      s += `<text x="${fmt(barX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${DEFAULT_TOKENS.ink}" font-size="12" font-weight="600">${esc(it.label)}</text>`;
    }
    // 3 qualitative Stephen Few range bands
    s += `<rect x="${fmt(barX)}" y="${fmt(cy - 10)}" width="${fmt(xOf(bands[2]) - barX)}" height="20" fill="${DEFAULT_TOKENS.subtle}" opacity="0.55"/>`;
    s += `<rect x="${fmt(barX)}" y="${fmt(cy - 10)}" width="${fmt(xOf(bands[1]) - barX)}" height="20" fill="${DEFAULT_TOKENS.border}" opacity="0.45"/>`;
    s += `<rect x="${fmt(barX)}" y="${fmt(cy - 10)}" width="${fmt(xOf(bands[0]) - barX)}" height="20" fill="${DEFAULT_TOKENS.border}" opacity="0.72"/>`;
    // Actual performance inner bar
    s += `<rect x="${fmt(barX)}" y="${fmt(cy - 4.5)}" width="${fmt(Math.max(2, xOf(actual) - barX))}" height="9" fill="${barCol}"/>`;
    // Target vertical marker tick
    const tx = xOf(target);
    s += `<line x1="${fmt(tx)}" y1="${fmt(cy - 11)}" x2="${fmt(tx)}" y2="${fmt(cy + 11)}" stroke="${DEFAULT_TOKENS.ink}" stroke-width="2.4"/>`;
    // Direct readout on right (desktop)
    if (!narrow) {
      s += `<text x="${fmt(barX + barW + 10)}" y="${fmt(cy + 4)}" fill="${DEFAULT_TOKENS.ink}" font-size="11.5" font-weight="700" font-family="${DEFAULT_TOKENS.fontMono}">${esc(it.display ?? defaultNumberFormat(actual, unit))} <tspan fill="${barCol}" font-size="10.5">(${ratio.toFixed(0)}%)</tspan></text>`;
    }
    s += '</g>';
  });

  return s + '</svg>';
}

const EXTRA_RENDERERS = {
  ...EXTENDED_CHART_RENDERERS,
  ...ANALYTICAL_CHART_RENDERERS,
  ...MULTIVARIATE_CHART_RENDERERS,
  ...SCIENTIFIC_CHART_RENDERERS,
  ...SPATIAL_CHART_RENDERERS,
  ...DOMAIN_CHART_RENDERERS,
  ...ENTERPRISE_CHART_RENDERERS
};

export const CHART_TYPES = [
  'direct-bar', 'variance-split', 'synced-trend', 'waterfall', 'heat-matrix',
  'deviation-bar', 'small-multiples', 'slopegraph', 'quadrant-bubble', 'bullet-range',
  ...Object.keys(EXTRA_RENDERERS)
];

export function renderChart(type, spec) {
  switch (type) {
    case 'direct-bar': return renderDirectBar(spec);
    case 'variance-split': return renderVarianceSplit(spec);
    case 'synced-trend': return renderSyncedTrend(spec);
    case 'waterfall': return renderWaterfall(spec);
    case 'heat-matrix': return renderHeatMatrix(spec);
    case 'deviation-bar': return renderDeviationBar(spec);
    case 'small-multiples': return renderSmallMultiples(spec);
    case 'slopegraph': return renderSlopegraph(spec);
    case 'quadrant-bubble': return renderQuadrantBubble(spec);
    case 'bullet-range': return renderBulletRange(spec);
    default:
      if (EXTRA_RENDERERS[type]) return EXTRA_RENDERERS[type](spec);
      throw new Error(`Unknown chart type "${type}". Supported (${CHART_TYPES.length}): ${CHART_TYPES.join(', ')}`);
  }
}
