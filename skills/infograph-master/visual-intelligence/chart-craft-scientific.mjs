// Route A1 Scientific, Statistical, Regression & Trajectory Chart Kit (#41-#50)
// Operationalizes catalog families F01, F02, F03, F04, F05, F14, F15, F24:
// 41. scatter-regression  (F04/F24) — scatter + OLS linear regression + 95% confidence band + R²
// 42. violin-dist         (F03)     — mirrored KDE violin distribution + embedded IQR & median
// 43. histogram-kde       (F03)     — frequency histogram + smooth KDE overlay + mean/median rules
// 44. hexbin-density      (F03/F04) — 2D hexagonal density binning for dense bivariate scatter
// 45. ternary-simplex     (F04/F15) — 3-component simplex / ternary composition triangle
// 46. connected-scatter   (F02/F04) — time-ordered bivariate trajectory with directional arrows
// 47. step-survival       (F02/F24) — Kaplan-Meier step retention/survival curves + median rule
// 48. tornado-sensitivity (F01/F14) — single-factor low/high sensitivity tornado sorted by swing
// 49. calibration-curve   (F24)     — predicted probability vs observed frequency + 45° diagonal
// 50. nightingale-rose    (F05/F02) — polar area / Nightingale rose (sqrt-area scaled wedges)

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

function quantile(sorted, q) {
  if (!sorted.length) return 0;
  const pos = (sorted.length - 1) * q;
  const base = Math.floor(pos);
  const rest = pos - base;
  return sorted[base + 1] !== undefined ? sorted[base] + rest * (sorted[base + 1] - sorted[base]) : sorted[base];
}

function kde(samples, xs, bw) {
  const n = samples.length || 1;
  const h = bw || Math.max(1e-3, (Math.max(...samples) - Math.min(...samples)) * 0.16);
  const coef = 1 / (n * h * Math.sqrt(2 * Math.PI));
  return xs.map(x => {
    let sum = 0;
    for (const s of samples) {
      const z = (x - s) / h;
      sum += Math.exp(-0.5 * z * z);
    }
    return coef * sum;
  });
}

// ============================================================================
// 41. SCATTER-REGRESSION (F04/F24) — Scatter + OLS Fit + 95% Confidence Band
// ============================================================================
export function renderScatterRegression(spec) {
  const {
    id = '', title = '', subtitle = '',
    xLabel = 'X', yLabel = 'Y', xUnit = '', yUnit = '',
    points = [], // [{ x, y, label?, group?, role? }]
    width = 680, height = 270
  } = spec ?? {};
  if (!Array.isArray(points) || points.length < 2) throw new Error('scatter-regression requires >=2 points');

  const xs = points.map(p => Number(p.x));
  const ys = points.map(p => Number(p.y));
  const n = points.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n;
  const my = ys.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0, syy = 0;
  for (let i = 0; i < n; i++) {
    sxx += (xs[i] - mx) ** 2;
    sxy += (xs[i] - mx) * (ys[i] - my);
    syy += (ys[i] - my) ** 2;
  }
  const slope = sxx > 1e-9 ? sxy / sxx : 0;
  const intercept = my - slope * mx;
  const r2 = sxx > 1e-9 && syy > 1e-9 ? (sxy * sxy) / (sxx * syy) : 0;
  const rss = points.reduce((acc, p) => acc + (Number(p.y) - (slope * Number(p.x) + intercept)) ** 2, 0);
  const se = n > 2 ? Math.sqrt(rss / (n - 2)) : 0;

  const xLo = Math.min(...xs), xHi = Math.max(...xs);
  const yLo = Math.min(...ys), yHi = Math.max(...ys);
  const xPad = Math.max((xHi - xLo) * 0.1, 0.5);
  const yPad = Math.max((yHi - yLo) * 0.15, 0.5);
  const xMin = xLo - xPad, xMax = xHi + xPad;
  const yMin = yLo - yPad, yMax = yHi + yPad;

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 14;
  const padL = 50, padR = 24, padB = 38;
  const plotW = Math.max(180, width - padL - padR);
  const plotH = Math.max(125, height - topY - padB);
  const H = topY + plotH + padB;
  const xOf = v => padL + ((v - xMin) / Math.max(1e-6, xMax - xMin)) * plotW;
  const yOf = v => topY + plotH - ((v - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;

  let s = svgHeader(width, H, title || '散点线性回归图', id, 'scatter-regression');
  s += header.svg;

  // Grid
  for (let i = 0; i <= 4; i++) {
    const xv = xMin + ((xMax - xMin) * i) / 4;
    const yv = yMin + ((yMax - yMin) * i) / 4;
    s += `<line x1="${fmt(xOf(xv))}" y1="${topY}" x2="${fmt(xOf(xv))}" y2="${fmt(topY + plotH)}" stroke="${T.border}" stroke-width="0.6" opacity="0.45"/>`;
    s += `<line x1="${padL}" y1="${fmt(yOf(yv))}" x2="${fmt(padL + plotW)}" y2="${fmt(yOf(yv))}" stroke="${T.border}" stroke-width="0.6" opacity="0.45"/>`;
    s += `<text x="${fmt(xOf(xv))}" y="${fmt(topY + plotH + 14)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(xv, xUnit))}</text>`;
    s += `<text x="${fmt(padL - 6)}" y="${fmt(yOf(yv) + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(yv, yUnit))}</text>`;
  }
  s += `<text x="${fmt(padL + plotW / 2)}" y="${fmt(topY + plotH + 30)}" text-anchor="middle" fill="${T.muted}" font-size="10">${esc(xLabel)}</text>`;
  s += `<text x="14" y="${fmt(topY + plotH / 2)}" text-anchor="middle" fill="${T.muted}" font-size="10" transform="rotate(-90 14 ${fmt(topY + plotH / 2)})">${esc(yLabel)}</text>`;

  // 95% CI band around OLS line
  const steps = 24;
  const upper = [], lower = [];
  for (let i = 0; i <= steps; i++) {
    const xv = xLo + ((xHi - xLo) * i) / steps;
    const yh = slope * xv + intercept;
    const margin = sxx > 1e-9 ? 1.96 * se * Math.sqrt(1 / n + ((xv - mx) ** 2) / sxx) : 0;
    upper.push([xOf(xv), yOf(Math.min(yMax, yh + margin))]);
    lower.push([xOf(xv), yOf(Math.max(yMin, yh - margin))]);
  }
  s += `<polygon points="${[...upper, ...lower.reverse()].map(p => `${fmt(p[0])},${fmt(p[1])}`).join(' ')}" fill="${T.accent}" opacity="0.16"/>`;

  // OLS line
  s += `<line x1="${fmt(xOf(xLo))}" y1="${fmt(yOf(slope * xLo + intercept))}" x2="${fmt(xOf(xHi))}" y2="${fmt(yOf(slope * xHi + intercept))}" stroke="${T.accent}" stroke-width="2.2"/>`;

  // Points
  points.forEach((p, idx) => {
    const col = p.role === 'risk' ? T.down : p.role === 'positive' ? T.up : T.series[0];
    const lbl = p.label || `#${idx + 1}`;
    s += `<g class="ig-entity-item" data-ig-entity="${esc(p.entity || lbl)}" data-ig-label="${esc(lbl)}" data-ig-value="(${defaultFmt(p.x, xUnit)}, ${defaultFmt(p.y, yUnit)})" data-ig-detail="拟合值 ${defaultFmt(slope * p.x + intercept, yUnit)}" style="cursor:pointer">`;
    s += `<circle cx="${fmt(xOf(p.x))}" cy="${fmt(yOf(p.y))}" r="4.2" fill="${col}" fill-opacity="0.82" stroke="${T.surface}" stroke-width="1"/>`;
    s += '</g>';
  });

  // R² + Equation readout
  s += `<text x="${fmt(padL + plotW - 4)}" y="${fmt(topY + 13)}" text-anchor="end" fill="${T.accent}" font-size="10.5" font-weight="700" font-family="${T.fontMono}">R² = ${r2.toFixed(3)} · y = ${slope.toFixed(2)}x ${intercept >= 0 ? '+' : '−'} ${Math.abs(intercept).toFixed(1)}</text>`;
  return s + '</svg>';
}

// ============================================================================
// 42. VIOLIN-DIST (F03) — Mirrored KDE Violin Plot + Embedded IQR & Median
// ============================================================================
export function renderViolinDist(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    groups = [], // [{ name, samples: number[], role? }]
    width = 360, height = 265
  } = spec ?? {};
  if (!Array.isArray(groups) || !groups.length) throw new Error('violin-dist requires non-empty groups');

  const allS = groups.flatMap(g => (g.samples || []).map(Number).filter(Number.isFinite));
  const lo = Math.min(...allS), hi = Math.max(...allS);
  const pad = Math.max((hi - lo) * 0.12, 1);
  const yMin = lo - pad, yMax = hi + pad;

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 46, padR = 16, padB = 30;
  const plotW = Math.max(160, width - padL - padR);
  const plotH = Math.max(125, height - topY - padB);
  const H = topY + plotH + padB;
  const yOf = v => topY + plotH - ((v - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;
  const step = plotW / groups.length;
  const halfMax = Math.min(34, step * 0.38);

  let s = svgHeader(width, H, title || '小提琴核密度分布图', id, 'violin-dist');
  s += header.svg;

  for (let i = 0; i <= 4; i++) {
    const v = yMin + ((yMax - yMin) * i) / 4;
    const yy = yOf(v);
    s += `<line x1="${padL}" y1="${fmt(yy)}" x2="${fmt(padL + plotW)}" y2="${fmt(yy)}" stroke="${T.border}" stroke-width="0.6" opacity="0.45"/>`;
    s += `<text x="${fmt(padL - 6)}" y="${fmt(yy + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(v, unit))}</text>`;
  }

  const gridY = Array.from({ length: 32 }, (_, i) => yMin + ((yMax - yMin) * i) / 31);
  groups.forEach((g, idx) => {
    const sorted = (g.samples || []).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
    if (!sorted.length) return;
    const dens = kde(sorted, gridY);
    const maxD = Math.max(...dens, 1e-6);
    const cx = padL + idx * step + step / 2;
    const col = g.role === 'risk' ? T.down : g.role === 'positive' ? T.up : T.series[idx % T.series.length];
    const right = gridY.map((yv, i) => [cx + (dens[i] / maxD) * halfMax, yOf(yv)]);
    const left = gridY.map((yv, i) => [cx - (dens[i] / maxD) * halfMax, yOf(yv)]).reverse();
    const poly = [...right, ...left].map(p => `${fmt(p[0])},${fmt(p[1])}`).join(' ');
    const q1 = quantile(sorted, 0.25), med = quantile(sorted, 0.5), q3 = quantile(sorted, 0.75);

    s += `<g class="ig-entity-item" data-ig-entity="${esc(g.entity || g.name)}" data-ig-label="${esc(g.name)}" data-ig-value="中位 ${defaultFmt(med, unit)}" data-ig-detail="IQR [${defaultFmt(q1, unit)}, ${defaultFmt(q3, unit)}] · n=${sorted.length}" style="cursor:pointer">`;
    s += `<polygon points="${poly}" fill="${col}" fill-opacity="0.28" stroke="${col}" stroke-width="1.4"/>`;
    s += `<line x1="${fmt(cx)}" y1="${fmt(yOf(q1))}" x2="${fmt(cx)}" y2="${fmt(yOf(q3))}" stroke="${T.ink}" stroke-width="4" stroke-linecap="round"/>`;
    s += `<circle cx="${fmt(cx)}" cy="${fmt(yOf(med))}" r="2.8" fill="${T.surface}" stroke="${T.ink}" stroke-width="1.4"/>`;
    s += `<text x="${fmt(cx)}" y="${fmt(topY + plotH + 16)}" text-anchor="middle" fill="${T.ink}" font-size="10.5" font-weight="600">${esc(g.name)}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 43. HISTOGRAM-KDE (F03) — Frequency Histogram + Smooth KDE Curve + Mean/Median
// ============================================================================
export function renderHistogramKde(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    samples = [], bins = 12,
    width = 360, height = 250
  } = spec ?? {};
  const nums = (samples || []).map(Number).filter(Number.isFinite).sort((a, b) => a - b);
  if (nums.length < 3) throw new Error('histogram-kde requires >=3 numeric samples');

  const mn = nums[0], mx = nums[nums.length - 1];
  const span = Math.max(1e-6, mx - mn);
  const binW = span / bins;
  const counts = Array(bins).fill(0);
  nums.forEach(v => {
    const bi = Math.min(bins - 1, Math.floor((v - mn) / binW));
    counts[bi]++;
  });
  const maxC = Math.max(...counts, 1);

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 16;
  const padL = 38, padR = 16, padB = 30;
  const plotW = Math.max(160, width - padL - padR);
  const plotH = Math.max(115, height - topY - padB);
  const H = topY + plotH + padB;
  const xOf = v => padL + ((v - mn) / span) * plotW;
  const yOf = c => topY + plotH - (c / (maxC * 1.12)) * plotH;

  const mean = nums.reduce((a, b) => a + b, 0) / nums.length;
  const med = quantile(nums, 0.5);

  let s = svgHeader(width, H, title || '直方图与核密度曲线', id, 'histogram-kde');
  s += header.svg;

  s += `<line x1="${padL}" y1="${fmt(topY + plotH)}" x2="${fmt(padL + plotW)}" y2="${fmt(topY + plotH)}" stroke="${T.border}" stroke-width="1"/>`;
  counts.forEach((c, i) => {
    const bx = padL + (i / bins) * plotW;
    const bw = Math.max(2, plotW / bins - 1.5);
    const by = yOf(c);
    const loB = mn + i * binW, hiB = loB + binW;
    s += `<rect class="ig-entity-item" x="${fmt(bx)}" y="${fmt(by)}" width="${fmt(bw)}" height="${fmt(Math.max(1, topY + plotH - by))}" fill="${T.series[2]}" opacity="0.55" stroke="${T.surface}" stroke-width="0.6" data-ig-entity="bin-${i}" data-ig-label="${defaultFmt(loB, unit)}–${defaultFmt(hiB, unit)}" data-ig-value="${c} 样本" data-ig-detail="占比 ${((c / nums.length) * 100).toFixed(1)}%" style="cursor:pointer"/>`;
  });

  // KDE curve scaled to histogram peak
  const xs = Array.from({ length: 48 }, (_, i) => mn + (span * i) / 47);
  const dens = kde(nums, xs);
  const maxD = Math.max(...dens, 1e-6);
  const dPath = xs.map((x, i) => `${i === 0 ? 'M' : 'L'} ${fmt(xOf(x))} ${fmt(yOf((dens[i] / maxD) * maxC))}`).join(' ');
  s += `<path d="${dPath}" fill="none" stroke="${T.accent}" stroke-width="2.2"/>`;

  // Mean & median vertical rules
  s += `<line x1="${fmt(xOf(mean))}" y1="${topY}" x2="${fmt(xOf(mean))}" y2="${fmt(topY + plotH)}" stroke="${T.down}" stroke-width="1.3" stroke-dasharray="3 2.5"/>`;
  s += `<line x1="${fmt(xOf(med))}" y1="${topY}" x2="${fmt(xOf(med))}" y2="${fmt(topY + plotH)}" stroke="${T.up}" stroke-width="1.5"/>`;
  s += `<text x="${padL}" y="${fmt(topY - 5)}" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">均值 ${defaultFmt(mean, unit)} (虚) · 中位 ${defaultFmt(med, unit)} (实)</text>`;

  for (let i = 0; i <= 4; i++) {
    const v = mn + (span * i) / 4;
    s += `<text x="${fmt(xOf(v))}" y="${fmt(topY + plotH + 15)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(v, unit))}</text>`;
  }

  return s + '</svg>';
}

// ============================================================================
// 44. HEXBIN-DENSITY (F03/F04) — 2D Hexagonal Density Binning Plot
// ============================================================================
export function renderHexbinDensity(spec) {
  const {
    id = '', title = '', subtitle = '',
    xLabel = 'X', yLabel = 'Y',
    points = [], // [{ x, y }]
    cols = 10, rows = 6,
    width = 360, height = 260
  } = spec ?? {};
  if (!Array.isArray(points) || !points.length) throw new Error('hexbin-density requires non-empty points');

  const xs = points.map(p => Number(p.x)), ys = points.map(p => Number(p.y));
  const xMin = Math.min(...xs), xMax = Math.max(...xs);
  const yMin = Math.min(...ys), yMax = Math.max(...ys);
  const xSpan = Math.max(1e-6, xMax - xMin), ySpan = Math.max(1e-6, yMax - yMin);

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 40, padR = 18, padB = 34;
  const plotW = Math.max(160, width - padL - padR);
  const plotH = Math.max(120, height - topY - padB);
  const H = topY + plotH + padB;

  const r = Math.min(plotW / ((cols + 0.5) * Math.sqrt(3)), plotH / (rows * 1.5 + 0.5));
  const dx = Math.sqrt(3) * r, dy = 1.5 * r;

  // Assign points to nearest hex cell center
  const bins = new Map();
  points.forEach(p => {
    const px = padL + ((Number(p.x) - xMin) / xSpan) * plotW;
    const py = topY + plotH - ((Number(p.y) - yMin) / ySpan) * plotH;
    const row = Math.max(0, Math.min(rows - 1, Math.round((py - topY - r) / dy)));
    const offX = (row % 2) * (dx / 2);
    const col = Math.max(0, Math.min(cols - 1, Math.round((px - padL - r - offX) / dx)));
    const key = `${row},${col}`;
    bins.set(key, (bins.get(key) || 0) + 1);
  });
  const maxCount = Math.max(...bins.values(), 1);

  const hexPoly = (cx, cy, rad) => Array.from({ length: 6 }, (_, i) => {
    const a = (Math.PI / 3) * i - Math.PI / 6;
    return `${fmt(cx + rad * Math.cos(a))},${fmt(cy + rad * Math.sin(a))}`;
  }).join(' ');

  let s = svgHeader(width, H, title || '二维六边形蜂窝密度图', id, 'hexbin-density');
  s += header.svg;
  s += `<rect x="${padL}" y="${topY}" width="${fmt(plotW)}" height="${fmt(plotH)}" fill="${T.subtle}" opacity="0.22" stroke="${T.border}" stroke-width="0.8"/>`;

  for (const [key, count] of bins.entries()) {
    const [row, col] = key.split(',').map(Number);
    const cx = padL + r + col * dx + (row % 2) * (dx / 2);
    const cy = topY + r + row * dy;
    const ratio = count / maxCount;
    const fill = `color-mix(in srgb, ${T.accent} ${Math.round(18 + ratio * 80)}%, ${T.surface})`;
    s += `<polygon class="ig-entity-item" points="${hexPoly(cx, cy, r * 0.94)}" fill="${fill}" stroke="${T.surface}" stroke-width="0.9" data-ig-entity="hex-${key}" data-ig-label="网格 (${col + 1},${row + 1})" data-ig-value="${count} 样本" data-ig-detail="密度占比 ${((count / points.length) * 100).toFixed(1)}%" style="cursor:pointer"/>`;
  }

  s += `<text x="${fmt(padL + plotW / 2)}" y="${fmt(topY + plotH + 24)}" text-anchor="middle" fill="${T.muted}" font-size="10">${esc(xLabel)} · 总样本 ${points.length}（最密单格 ${maxCount}）</text>`;
  s += `<text x="14" y="${fmt(topY + plotH / 2)}" text-anchor="middle" fill="${T.muted}" font-size="10" transform="rotate(-90 14 ${fmt(topY + plotH / 2)})">${esc(yLabel)}</text>`;
  return s + '</svg>';
}

// ============================================================================
// 45. TERNARY-SIMPLEX (F04/F15) — 3-Component Ternary Composition Triangle
// ============================================================================
export function renderTernarySimplex(spec) {
  const {
    id = '', title = '', subtitle = '',
    axes = ['A', 'B', 'C'], // [top, bottomLeft, bottomRight]
    items = [], // [{ label, a, b, c, size?, role? }]
    width = 360, height = 300
  } = spec ?? {};
  if (!Array.isArray(items) || !items.length) throw new Error('ternary-simplex requires non-empty items');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 18;
  const side = Math.min(width - 90, (height - topY - 40) / 0.866);
  const triH = side * 0.866;
  const cx = width / 2;
  const vA = [cx, topY];
  const vB = [cx - side / 2, topY + triH];
  const vC = [cx + side / 2, topY + triH];
  const H = topY + triH + 34;

  const toXY = (a, b, c) => {
    const sum = (Number(a) || 0) + (Number(b) || 0) + (Number(c) || 0) || 1;
    const na = (Number(a) || 0) / sum, nb = (Number(b) || 0) / sum, nc = (Number(c) || 0) / sum;
    return [na * vA[0] + nb * vB[0] + nc * vC[0], na * vA[1] + nb * vB[1] + nc * vC[1], na, nb, nc];
  };

  let s = svgHeader(width, H, title || '三元配比相图', id, 'ternary-simplex');
  s += header.svg;

  s += `<polygon points="${vA.map(fmt).join(',')} ${vB.map(fmt).join(',')} ${vC.map(fmt).join(',')}" fill="${T.subtle}" opacity="0.24" stroke="${T.ink}" stroke-width="1.3"/>`;
  // Internal 25/50/75% grid lines
  for (const f of [0.25, 0.5, 0.75]) {
    const p1 = toXY(f, 1 - f, 0), p2 = toXY(f, 0, 1 - f);
    const q1 = toXY(1 - f, f, 0), q2 = toXY(0, f, 1 - f);
    const r1 = toXY(1 - f, 0, f), r2 = toXY(0, 1 - f, f);
    s += `<line x1="${fmt(p1[0])}" y1="${fmt(p1[1])}" x2="${fmt(p2[0])}" y2="${fmt(p2[1])}" stroke="${T.border}" stroke-width="0.7" opacity="0.6"/>`;
    s += `<line x1="${fmt(q1[0])}" y1="${fmt(q1[1])}" x2="${fmt(q2[0])}" y2="${fmt(q2[1])}" stroke="${T.border}" stroke-width="0.7" opacity="0.6"/>`;
    s += `<line x1="${fmt(r1[0])}" y1="${fmt(r1[1])}" x2="${fmt(r2[0])}" y2="${fmt(r2[1])}" stroke="${T.border}" stroke-width="0.7" opacity="0.6"/>`;
  }

  // Vertex labels
  s += `<text x="${fmt(vA[0])}" y="${fmt(vA[1] - 7)}" text-anchor="middle" fill="${T.ink}" font-size="11" font-weight="700">${esc(axes[0] || 'A')}</text>`;
  s += `<text x="${fmt(vB[0] - 4)}" y="${fmt(vB[1] + 15)}" text-anchor="end" fill="${T.ink}" font-size="11" font-weight="700">${esc(axes[1] || 'B')}</text>`;
  s += `<text x="${fmt(vC[0] + 4)}" y="${fmt(vC[1] + 15)}" text-anchor="start" fill="${T.ink}" font-size="11" font-weight="700">${esc(axes[2] || 'C')}</text>`;

  items.forEach((it, idx) => {
    const [x, y, na, nb, nc] = toXY(it.a, it.b, it.c);
    const col = it.role === 'risk' ? T.down : it.highlight ? T.accent : T.series[idx % T.series.length];
    const rad = it.size ? Math.max(4, Math.min(11, Math.sqrt(Number(it.size)) * 1.2)) : 5.2;
    s += `<g class="ig-entity-item" data-ig-entity="${esc(it.entity || it.label)}" data-ig-label="${esc(it.label)}" data-ig-value="${Math.round(na * 100)}/${Math.round(nb * 100)}/${Math.round(nc * 100)}%" data-ig-detail="${esc(axes[0])}:${(na * 100).toFixed(0)}% · ${esc(axes[1])}:${(nb * 100).toFixed(0)}% · ${esc(axes[2])}:${(nc * 100).toFixed(0)}%" style="cursor:pointer">`;
    s += `<circle cx="${fmt(x)}" cy="${fmt(y)}" r="${fmt(rad)}" fill="${col}" fill-opacity="0.82" stroke="${T.surface}" stroke-width="1.2"/>`;
    s += `<text x="${fmt(x + rad + 4)}" y="${fmt(y + 3.5)}" fill="${T.ink}" font-size="9.5" font-weight="${it.highlight ? 700 : 500}">${esc(it.label)}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 46. CONNECTED-SCATTER (F02/F04) — Time-Ordered Bivariate Trajectory
// ============================================================================
export function renderConnectedScatter(spec) {
  const {
    id = '', title = '', subtitle = '',
    xLabel = 'X', yLabel = 'Y', xUnit = '', yUnit = '',
    points = [], // [{ label, x, y }] ordered in time
    width = 680, height = 265
  } = spec ?? {};
  if (!Array.isArray(points) || points.length < 2) throw new Error('connected-scatter requires >=2 ordered points');

  const xs = points.map(p => Number(p.x)), ys = points.map(p => Number(p.y));
  const xMin = Math.min(...xs) - Math.max((Math.max(...xs) - Math.min(...xs)) * 0.14, 0.5);
  const xMax = Math.max(...xs) + Math.max((Math.max(...xs) - Math.min(...xs)) * 0.14, 0.5);
  const yMin = Math.min(...ys) - Math.max((Math.max(...ys) - Math.min(...ys)) * 0.16, 0.5);
  const yMax = Math.max(...ys) + Math.max((Math.max(...ys) - Math.min(...ys)) * 0.16, 0.5);

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 50, padR = 24, padB = 36;
  const plotW = Math.max(180, width - padL - padR);
  const plotH = Math.max(125, height - topY - padB);
  const H = topY + plotH + padB;
  const xOf = v => padL + ((v - xMin) / Math.max(1e-6, xMax - xMin)) * plotW;
  const yOf = v => topY + plotH - ((v - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;

  let s = svgHeader(width, H, title || '时间连接散点轨迹图', id, 'connected-scatter');
  s += header.svg;

  for (let i = 0; i <= 4; i++) {
    const xv = xMin + ((xMax - xMin) * i) / 4;
    const yv = yMin + ((yMax - yMin) * i) / 4;
    s += `<line x1="${fmt(xOf(xv))}" y1="${topY}" x2="${fmt(xOf(xv))}" y2="${fmt(topY + plotH)}" stroke="${T.border}" stroke-width="0.6" opacity="0.45"/>`;
    s += `<line x1="${padL}" y1="${fmt(yOf(yv))}" x2="${fmt(padL + plotW)}" y2="${fmt(yOf(yv))}" stroke="${T.border}" stroke-width="0.6" opacity="0.45"/>`;
    s += `<text x="${fmt(xOf(xv))}" y="${fmt(topY + plotH + 14)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(xv, xUnit))}</text>`;
    s += `<text x="${fmt(padL - 6)}" y="${fmt(yOf(yv) + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(yv, yUnit))}</text>`;
  }
  s += `<text x="${fmt(padL + plotW / 2)}" y="${fmt(topY + plotH + 29)}" text-anchor="middle" fill="${T.muted}" font-size="10">${esc(xLabel)}</text>`;
  s += `<text x="14" y="${fmt(topY + plotH / 2)}" text-anchor="middle" fill="${T.muted}" font-size="10" transform="rotate(-90 14 ${fmt(topY + plotH / 2)})">${esc(yLabel)}</text>`;

  // Trajectory path
  const pts = points.map(p => [xOf(Number(p.x)), yOf(Number(p.y))]);
  s += `<path d="${pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(p[0])} ${fmt(p[1])}`).join(' ')}" fill="none" stroke="${T.accent}" stroke-width="2"/>`;

  // Points + endpoint labels
  points.forEach((p, i) => {
    const [px, py] = pts[i];
    const isFirst = i === 0, isLast = i === points.length - 1;
    const col = isLast ? T.down : isFirst ? T.up : T.accent;
    s += `<g class="ig-entity-item" data-ig-entity="${esc(p.label)}" data-ig-label="${esc(p.label)}" data-ig-value="(${defaultFmt(p.x, xUnit)}, ${defaultFmt(p.y, yUnit)})" data-ig-detail="序列节点 ${i + 1}/${points.length}" style="cursor:pointer">`;
    s += `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="${isFirst || isLast ? 5 : 3.4}" fill="${col}" stroke="${T.surface}" stroke-width="1.3"/>`;
    if (isFirst || isLast || i % Math.max(1, Math.ceil(points.length / 5)) === 0) {
      s += `<text x="${fmt(px + 6)}" y="${fmt(py - 5)}" fill="${isLast ? T.down : T.ink}" font-size="9.5" font-weight="${isFirst || isLast ? 700 : 500}" font-family="${T.fontMono}">${esc(p.label)}</text>`;
    }
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 47. STEP-SURVIVAL (F02/F24) — Kaplan-Meier Step Retention / Survival Curve
// ============================================================================
export function renderStepSurvival(spec) {
  const {
    id = '', title = '', subtitle = '', xUnit = '月',
    cohorts = [], // [{ name, points: [[t, pct], ...], highlight?, role? }]
    width = 680, height = 255
  } = spec ?? {};
  if (!Array.isArray(cohorts) || !cohorts.length) throw new Error('step-survival requires non-empty cohorts');

  const maxT = Math.max(...cohorts.flatMap(c => (c.points || []).map(p => Number(p[0]))), 1);
  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 46, padR = 112, padB = 30;
  const plotW = Math.max(180, width - padL - padR);
  const plotH = Math.max(120, height - topY - padB);
  const H = topY + plotH + padB;
  const xOf = t => padL + (Math.max(0, Number(t)) / maxT) * plotW;
  const yOf = pct => topY + plotH - (Math.max(0, Math.min(100, Number(pct))) / 100) * plotH;

  let s = svgHeader(width, H, title || '阶梯留存与生存曲线', id, 'step-survival');
  s += header.svg;

  for (const pct of [0, 25, 50, 75, 100]) {
    const yy = yOf(pct);
    const isMed = pct === 50;
    s += `<line x1="${padL}" y1="${fmt(yy)}" x2="${fmt(padL + plotW)}" y2="${fmt(yy)}" stroke="${isMed ? T.muted : T.border}" stroke-width="${isMed ? 1.1 : 0.6}"${isMed ? ' stroke-dasharray="4 3"' : ''} opacity="${isMed ? 0.85 : 0.45}"/>`;
    s += `<text x="${fmt(padL - 6)}" y="${fmt(yy + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${pct}%</text>`;
  }

  cohorts.forEach((c, ci) => {
    const pts = (c.points || []).map(p => [Number(p[0]), Number(p[1])]).sort((a, b) => a[0] - b[0]);
    if (!pts.length) return;
    let d = `M ${fmt(xOf(pts[0][0]))} ${fmt(yOf(pts[0][1]))}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` H ${fmt(xOf(pts[i][0]))} V ${fmt(yOf(pts[i][1]))}`;
    }
    const col = c.role === 'risk' ? T.down : c.highlight ? T.accent : T.series[ci % T.series.length];
    const last = pts[pts.length - 1];
    s += `<g class="ig-entity-item" data-ig-entity="${esc(c.entity || c.name)}" data-ig-label="${esc(c.name)}" data-ig-value="末期留存 ${last[1].toFixed(1)}%" data-ig-detail="观测跨度 ${last[0]}${esc(xUnit)}" style="cursor:pointer">`;
    s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${c.highlight || ci === 0 ? 2.4 : 1.7}"/>`;
    s += `<circle cx="${fmt(xOf(last[0]))}" cy="${fmt(yOf(last[1]))}" r="3.2" fill="${col}"/>`;
    s += `<text x="${fmt(xOf(last[0]) + 7)}" y="${fmt(yOf(last[1]) + 3.5)}" fill="${col}" font-size="10" font-weight="${c.highlight ? 700 : 600}" font-family="${T.fontMono}">${esc(c.name)} ${last[1].toFixed(0)}%</text>`;
    s += '</g>';
  });

  for (let i = 0; i <= 4; i++) {
    const t = (maxT * i) / 4;
    s += `<text x="${fmt(xOf(t))}" y="${fmt(topY + plotH + 16)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${t.toFixed(0)}${esc(xUnit)}</text>`;
  }

  return s + '</svg>';
}

// ============================================================================
// 48. TORNADO-SENSITIVITY (F01/F14) — Single-Factor Low/High Tornado Chart
// ============================================================================
export function renderTornadoSensitivity(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    baseline = 0, baselineLabel = '基准估值',
    factors = [], // [{ label, low, high, lowNote?, highNote? }]
    width = 680
  } = spec ?? {};
  if (!Array.isArray(factors) || !factors.length) throw new Error('tornado-sensitivity requires non-empty factors');

  const ordered = [...factors].sort((a, b) => Math.abs(Number(b.high) - Number(b.low)) - Math.abs(Number(a.high) - Number(a.low)));
  const allV = [Number(baseline), ...ordered.flatMap(f => [Number(f.low), Number(f.high)])];
  const minV = Math.min(...allV), maxV = Math.max(...allV);
  const padV = Math.max((maxV - minV) * 0.14, 1);
  const xMin = minV - padV, xMax = maxV + padV;

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 22;
  const padL = 14, padR = 24;
  const labelW = Math.min(150, Math.max(92, Math.max(...ordered.map(f => String(f.label).length)) * 11));
  const plotX = padL + labelW;
  const plotW = Math.max(180, width - plotX - padR);
  const rowH = 30;
  const H = topY + ordered.length * rowH + 22;
  const xOf = v => plotX + ((v - xMin) / Math.max(1e-6, xMax - xMin)) * plotW;
  const bx = xOf(Number(baseline));

  let s = svgHeader(width, H, title || '单因素龙卷风敏感度图', id, 'tornado-sensitivity');
  s += header.svg;

  s += `<line x1="${fmt(bx)}" y1="${fmt(topY - 6)}" x2="${fmt(bx)}" y2="${fmt(topY + ordered.length * rowH)}" stroke="${T.ink}" stroke-width="1.5"/>`;
  s += `<text x="${fmt(bx)}" y="${fmt(topY - 10)}" text-anchor="middle" fill="${T.ink}" font-size="10" font-weight="700" font-family="${T.fontMono}">${esc(baselineLabel)} ${esc(defaultFmt(Number(baseline), unit))}</text>`;

  ordered.forEach((f, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    const lo = Number(f.low), hi = Number(f.high);
    const lx = xOf(Math.min(lo, Number(baseline))), lxEnd = xOf(Math.max(lo, Number(baseline)));
    const hx = xOf(Math.min(hi, Number(baseline))), hxEnd = xOf(Math.max(hi, Number(baseline)));
    const swing = Math.abs(hi - lo);

    s += `<g class="ig-entity-item" data-ig-entity="${esc(f.entity || f.label)}" data-ig-label="${esc(f.label)}" data-ig-value="波动幅度 ${defaultFmt(swing, unit)}" data-ig-detail="悲观 ${defaultFmt(lo, unit)} · 乐观 ${defaultFmt(hi, unit)}" style="cursor:pointer">`;
    s += `<text x="${fmt(plotX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11" font-weight="600">${esc(f.label)}</text>`;
    s += `<rect x="${fmt(lx)}" y="${fmt(cy - 8)}" width="${fmt(Math.max(2, lxEnd - lx))}" height="16" rx="1.5" fill="${T.down}" opacity="0.82"/>`;
    s += `<rect x="${fmt(hx)}" y="${fmt(cy - 8)}" width="${fmt(Math.max(2, hxEnd - hx))}" height="16" rx="1.5" fill="${T.up}" opacity="0.82"/>`;
    s += `<text x="${fmt(Math.min(lx, hx) - 5)}" y="${fmt(cy + 3.5)}" text-anchor="end" fill="${T.down}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(Math.min(lo, hi), unit))}</text>`;
    s += `<text x="${fmt(Math.max(lxEnd, hxEnd) + 5)}" y="${fmt(cy + 3.5)}" text-anchor="start" fill="${T.up}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(Math.max(lo, hi), unit))}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 49. CALIBRATION-CURVE (F24) — Model Probability Calibration Plot
// ============================================================================
export function renderCalibrationCurve(spec) {
  const {
    id = '', title = '', subtitle = '',
    models = [], // [{ name, points: [[predProb, obsFreq], ...], brier?, highlight? }]
    width = 360, height = 300
  } = spec ?? {};
  if (!Array.isArray(models) || !models.length) throw new Error('calibration-curve requires non-empty models');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 46, padR = 18, padB = 38;
  const side = Math.max(150, Math.min(width - padL - padR, height - topY - padB));
  const H = topY + side + padB;
  const xOf = v => padL + Math.max(0, Math.min(1, Number(v))) * side;
  const yOf = v => topY + side - Math.max(0, Math.min(1, Number(v))) * side;

  let s = svgHeader(width, H, title || '概率校准曲线', id, 'calibration-curve');
  s += header.svg;

  s += `<rect x="${padL}" y="${topY}" width="${fmt(side)}" height="${fmt(side)}" fill="${T.surface}" stroke="${T.border}" stroke-width="1"/>`;
  for (const t of [0.25, 0.5, 0.75, 1.0]) {
    s += `<line x1="${fmt(xOf(t))}" y1="${topY}" x2="${fmt(xOf(t))}" y2="${fmt(topY + side)}" stroke="${T.border}" stroke-width="0.6" opacity="0.45"/>`;
    s += `<line x1="${padL}" y1="${fmt(yOf(t))}" x2="${fmt(padL + side)}" y2="${fmt(yOf(t))}" stroke="${T.border}" stroke-width="0.6" opacity="0.45"/>`;
    s += `<text x="${fmt(xOf(t))}" y="${fmt(topY + side + 14)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${t.toFixed(2)}</text>`;
    s += `<text x="${fmt(padL - 6)}" y="${fmt(yOf(t) + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${t.toFixed(2)}</text>`;
  }
  s += `<line x1="${padL}" y1="${fmt(topY + side)}" x2="${fmt(padL + side)}" y2="${topY}" stroke="${T.muted}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
  s += `<text x="${fmt(padL + side / 2)}" y="${fmt(topY + side + 30)}" text-anchor="middle" fill="${T.muted}" font-size="10">预测概率 (Predicted) →</text>`;
  s += `<text x="14" y="${fmt(topY + side / 2)}" text-anchor="middle" fill="${T.muted}" font-size="10" transform="rotate(-90 14 ${fmt(topY + side / 2)})">实测命中率 (Observed) ↑</text>`;

  models.forEach((m, idx) => {
    const pts = (m.points || []).map(p => [Number(p[0]), Number(p[1])]).sort((a, b) => a[0] - b[0]);
    if (!pts.length) return;
    const col = m.role === 'risk' ? T.down : m.highlight ? T.accent : T.series[idx % T.series.length];
    const ece = pts.reduce((a, p) => a + Math.abs(p[0] - p[1]), 0) / pts.length;
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(xOf(p[0]))} ${fmt(yOf(p[1]))}`).join(' ');
    s += `<g class="ig-entity-item" data-ig-entity="${esc(m.entity || m.name)}" data-ig-label="${esc(m.name)}" data-ig-value="平均偏差 ${(ece * 100).toFixed(1)}pp" data-ig-detail="${m.brier != null ? `Brier ${m.brier}` : '越贴近对角线校准越准'}" style="cursor:pointer">`;
    s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${m.highlight || idx === 0 ? 2.3 : 1.6}"/>`;
    pts.forEach(p => { s += `<circle cx="${fmt(xOf(p[0]))}" cy="${fmt(yOf(p[1]))}" r="3.2" fill="${col}" stroke="${T.surface}" stroke-width="1"/>`; });
    const ly = topY + 14 + idx * 15;
    s += `<line x1="${fmt(padL + 8)}" y1="${fmt(ly - 3)}" x2="${fmt(padL + 22)}" y2="${fmt(ly - 3)}" stroke="${col}" stroke-width="2.2"/>`;
    s += `<text x="${fmt(padL + 26)}" y="${fmt(ly)}" fill="${T.ink}" font-size="9.5" font-weight="${m.highlight ? 700 : 500}" font-family="${T.fontMono}">${esc(m.name)} (ECE ${(ece * 100).toFixed(1)}%)</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 50. NIGHTINGALE-ROSE (F05/F02) — Polar Area / Nightingale Rose (sqrt-scaled)
// ============================================================================
export function renderNightingaleRose(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    items = [], // [{ label, value, role?, highlight? }]
    width = 360, height = 310
  } = spec ?? {};
  if (!Array.isArray(items) || items.length < 3) throw new Error('nightingale-rose requires >=3 items');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 8;
  const cx = width / 2;
  const maxR = Math.max(66, Math.min((width - 96) / 2, (height - topY - 46) / 2));
  const cy = topY + maxR + 22;
  const H = cy + maxR + 28;

  const maxV = Math.max(...items.map(i => Math.max(0, Number(i.value) || 0)), 1);
  const step = (Math.PI * 2) / items.length;

  let s = svgHeader(width, H, title || '南丁格尔极坐标玫瑰图', id, 'nightingale-rose');
  s += header.svg;

  for (const frac of [0.33, 0.66, 1]) {
    s += `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${fmt(maxR * frac)}" fill="none" stroke="${T.border}" stroke-width="0.7" stroke-dasharray="2 2"/>`;
  }

  items.forEach((it, idx) => {
    const val = Math.max(0, Number(it.value) || 0);
    // Area proportional to value => radius proportional to sqrt(value)
    const r = Math.max(8, Math.sqrt(val / maxV) * maxR);
    const a0 = -Math.PI / 2 + idx * step + 0.02;
    const a1 = -Math.PI / 2 + (idx + 1) * step - 0.02;
    const mid = (a0 + a1) / 2;
    const x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0);
    const x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
    const col = it.role === 'risk' ? T.down : it.highlight ? T.accent : T.series[idx % T.series.length];
    const d = `M ${fmt(cx)} ${fmt(cy)} L ${fmt(x0)} ${fmt(y0)} A ${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x1)} ${fmt(y1)} Z`;

    const lx = cx + (maxR + 14) * Math.cos(mid), ly = cy + (maxR + 14) * Math.sin(mid);
    const anchor = Math.cos(mid) > 0.25 ? 'start' : Math.cos(mid) < -0.25 ? 'end' : 'middle';

    s += `<g class="ig-entity-item" data-ig-entity="${esc(it.entity || it.label)}" data-ig-label="${esc(it.label)}" data-ig-value="${esc(it.display ?? defaultFmt(val, unit))}" data-ig-detail="按面积平方根比例编码" style="cursor:pointer">`;
    s += `<path d="${d}" fill="${col}" fill-opacity="${it.highlight ? 0.88 : 0.72}" stroke="${T.surface}" stroke-width="1"/>`;
    s += `<text x="${fmt(lx)}" y="${fmt(ly + 3.5)}" text-anchor="${anchor}" fill="${T.ink}" font-size="9.5" font-weight="${it.highlight ? 700 : 500}">${esc(it.label)}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

export const SCIENTIFIC_CHART_RENDERERS = {
  'scatter-regression': renderScatterRegression,
  'violin-dist': renderViolinDist,
  'histogram-kde': renderHistogramKde,
  'hexbin-density': renderHexbinDensity,
  'ternary-simplex': renderTernarySimplex,
  'connected-scatter': renderConnectedScatter,
  'step-survival': renderStepSurvival,
  'tornado-sensitivity': renderTornadoSensitivity,
  'calibration-curve': renderCalibrationCurve,
  'nightingale-rose': renderNightingaleRose
};
