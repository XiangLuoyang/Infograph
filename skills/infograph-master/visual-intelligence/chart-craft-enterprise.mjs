// Route A1 Architecture, Engineering BOM, Finance, Observability, Strategy & XAI Kit (#71-#80)
// Completes 24/24 full catalog family coverage (adds F11 & deepens F02, F10, F14, F18, F22, F24):
// 71. bom-explosion      (F10)     — Engineering BOM indented assembly cost/mass breakdown
// 72. floor-stack        (F11)     — Architectural floor section stack + functional zone mix
// 73. space-zoning       (F11)     — Architectural space program zoning block plan + WCAG auto-ink
// 74. orderbook-depth    (F18)     — Bid/Ask cumulative orderbook depth + spread indicator
// 75. efficient-frontier (F18)     — Markowitz risk-return efficient frontier + max-Sharpe pin
// 76. trace-waterfall    (F22)     — Distributed tracing span waterfall + error span alert
// 77. wardley-map        (F14)     — Wardley value-chain evolution map (Visibility x Evolution)
// 78. ishikawa-fishbone  (F14/F24) — Ishikawa root-cause fishbone diagram
// 79. shap-beeswarm      (F24)     — Explainable AI SHAP feature attribution beeswarm
// 80. cycle-plot         (F02)     — Seasonal cycle subseries plot with per-period mean bars
// 81. exploded-layers    (F10/F11) — Isometric 2.5D exploded layer stack with assembly axis & callouts
// 82. cutaway-layers     (F10/F16) — Concentric 3/4 cutaway cross-section with shell thickness & callouts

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
// 71. BOM-EXPLOSION (F10) — Engineering BOM Assembly Breakdown
// ============================================================================
export function renderBomExplosion(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '元',
    items = [], // [{ label, level: 0|1|2, qty?, value, role? }]
    width = 680
  } = spec ?? {};
  if (!Array.isArray(items) || !items.length) throw new Error('bom-explosion requires non-empty items');

  const maxV = Math.max(...items.map(i => Math.abs(Number(i.value) || 0)), 1);
  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 14;
  const padL = 14, padR = 96;
  const labelW = 210;
  const plotX = padL + labelW;
  const plotW = Math.max(160, width - plotX - padR);
  const rowH = 26;
  const H = topY + items.length * rowH + 14;

  let s = svgHeader(width, H, title || '工程 BOM 装配分解图', id, 'bom-explosion');
  s += header.svg;

  items.forEach((it, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    const lvl = Math.max(0, Math.min(3, Number(it.level) || 0));
    const indent = padL + lvl * 16;
    const val = Math.max(0, Number(it.value) || 0);
    const bw = Math.max(3, (val / maxV) * plotW);
    const col = it.role === 'risk' ? T.down : T.series[lvl % 4];

    s += `<g class="ig-entity-item" data-ig-entity="bom-${idx}" data-ig-label="${esc(it.label)}" data-ig-value="${esc(defaultFmt(val, unit))}" data-ig-detail="层级 L${lvl}${it.qty != null ? ` · 数量 ×${it.qty}` : ''}" style="cursor:pointer">`;
    if (lvl > 0) {
      s += `<path d="M ${fmt(indent - 10)} ${fmt(cy - 10)} V ${fmt(cy)} H ${fmt(indent - 2)}" fill="none" stroke="${T.border}" stroke-width="1.1"/>`;
    }
    s += `<text x="${fmt(indent)}" y="${fmt(cy + 4)}" fill="${T.ink}" font-size="${lvl === 0 ? 11.5 : 10.5}" font-weight="${lvl === 0 ? 700 : 500}">${esc(it.label)}${it.qty != null ? ` ×${it.qty}` : ''}</text>`;
    s += `<rect x="${fmt(plotX)}" y="${fmt(cy - 7)}" width="${fmt(bw)}" height="14" rx="2" fill="${col}" opacity="${lvl === 0 ? 0.92 : 0.78}"/>`;
    s += `<text x="${fmt(plotX + bw + 6)}" y="${fmt(cy + 3.5)}" fill="${T.ink}" font-size="10" font-weight="${lvl === 0 ? 700 : 500}" font-family="${T.fontMono}">${esc(defaultFmt(val, unit))}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 72. FLOOR-STACK (F11) — Architectural Floor Section Functional Stack
// ============================================================================
export function renderFloorStack(spec) {
  const {
    id = '', title = '', subtitle = '', unit = 'm²',
    floors = [], // top-to-bottom: [{ level: 'F5', elevation: '+18m', zones: [{ name, area, role? }] }]
    width = 680
  } = spec ?? {};
  if (!Array.isArray(floors) || !floors.length) throw new Error('floor-stack requires non-empty floors');

  const zoneNames = [...new Set(floors.flatMap(f => (f.zones || []).map(z => z.name)))];
  const zColor = name => T.series[zoneNames.indexOf(name) % T.series.length];
  const maxFloorArea = Math.max(...floors.map(f => (f.zones || []).reduce((a, z) => a + (Number(z.area) || 0), 0)), 1);

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 74, padR = 66, padB = 26;
  const plotW = Math.max(200, width - padL - padR);
  const rowH = 30;
  const H = topY + floors.length * rowH + padB;

  let s = svgHeader(width, H, title || '建筑楼层剖面功能堆叠图', id, 'floor-stack');
  s += header.svg;

  floors.forEach((fl, fi) => {
    const ry = topY + fi * rowH;
    const fTotal = (fl.zones || []).reduce((a, z) => a + (Number(z.area) || 0), 0);
    s += `<text x="${fmt(padL - 8)}" y="${fmt(ry + rowH / 2 + 4)}" text-anchor="end" fill="${T.ink}" font-size="10.5" font-weight="700" font-family="${T.fontMono}">${esc(fl.level)}</text>`;
    let cx = padL;
    (fl.zones || []).forEach(z => {
      const a = Math.max(0, Number(z.area) || 0);
      const w = (a / maxFloorArea) * plotW;
      const col = z.role === 'risk' ? T.down : zColor(z.name);
      s += `<g class="ig-entity-item" data-ig-entity="${esc(fl.level)}-${esc(z.name)}" data-ig-label="${esc(fl.level)} · ${esc(z.name)}" data-ig-value="${esc(defaultFmt(a, unit))}" data-ig-detail="本层占比 ${((a / Math.max(1, fTotal)) * 100).toFixed(0)}%" style="cursor:pointer">`;
      s += `<rect x="${fmt(cx)}" y="${fmt(ry + 3)}" width="${fmt(Math.max(2, w - 1))}" height="${rowH - 6}" rx="1.5" fill="${col}" opacity="0.86" stroke="${T.surface}" stroke-width="0.8"/>`;
      if (w >= 46) {
        s += `<text x="${fmt(cx + w / 2)}" y="${fmt(ry + rowH / 2 + 3.5)}" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="600">${esc(z.name)}</text>`;
      }
      s += '</g>';
      cx += w;
    });
    s += `<text x="${fmt(padL + plotW + 8)}" y="${fmt(ry + rowH / 2 + 4)}" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(fl.elevation || defaultFmt(fTotal, unit))}</text>`;
    // Ground datum line if level starts with B1
    if (String(fl.level).toUpperCase() === 'B1') {
      s += `<line x1="${padL - 36}" y1="${fmt(ry)}" x2="${fmt(padL + plotW + 52)}" y2="${fmt(ry)}" stroke="${T.ink}" stroke-width="1.6" stroke-dasharray="5 3"/>`;
    }
  });

  // Legend
  const ly = topY + floors.length * rowH + 16;
  let lx = padL;
  zoneNames.slice(0, 5).forEach(zn => {
    s += `<rect x="${fmt(lx)}" y="${fmt(ly - 8)}" width="9" height="9" rx="1.5" fill="${zColor(zn)}"/>`;
    s += `<text x="${fmt(lx + 13)}" y="${fmt(ly)}" fill="${T.muted}" font-size="9.5">${esc(zn)}</text>`;
    lx += 13 + zn.length * 10 + 14;
  });

  return s + '</svg>';
}

// ============================================================================
// 73. SPACE-ZONING (F11) — Architectural Space Program Zoning Plan
// ============================================================================
export function renderSpaceZoning(spec) {
  const {
    id = '', title = '', subtitle = '', unit = 'm²',
    zones = [], // [{ label, area, group?, role? }]
    width = 360, height = 250
  } = spec ?? {};
  if (!Array.isArray(zones) || !zones.length) throw new Error('space-zoning requires non-empty zones');

  const ordered = [...zones].sort((a, b) => (Number(b.area) || 0) - (Number(a.area) || 0));
  const total = ordered.reduce((a, z) => a + Math.max(0, Number(z.area) || 0), 0) || 1;
  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 10;
  const padX = 14, padB = 18;
  const plotW = Math.max(180, width - padX * 2);
  const plotH = Math.max(130, height - topY - padB);
  const H = topY + plotH + padB;

  // Binary slice-and-dice proportional floorplan partition
  const rects = [];
  function split(list, x, y, w, h) {
    if (!list.length) return;
    if (list.length === 1) { rects.push({ item: list[0], x, y, w, h }); return; }
    const sum = list.reduce((a, z) => a + Math.max(0, Number(z.area) || 0), 0) || 1;
    let acc = 0, cut = 0;
    for (let i = 0; i < list.length - 1; i++) {
      acc += Math.max(0, Number(list[i].area) || 0);
      cut = i + 1;
      if (acc >= sum * 0.45) break;
    }
    const frac = acc / sum;
    if (w >= h) {
      split(list.slice(0, cut), x, y, w * frac, h);
      split(list.slice(cut), x + w * frac, y, w * (1 - frac), h);
    } else {
      split(list.slice(0, cut), x, y, w, h * frac);
      split(list.slice(cut), x, y + h * frac, w, h * (1 - frac));
    }
  }
  split(ordered, padX, topY, plotW, plotH);

  let s = svgHeader(width, H, title || '建筑空间面积配比图', id, 'space-zoning');
  s += header.svg;

  rects.forEach((r, idx) => {
    const col = r.item.role === 'risk' ? T.down : T.series[idx % 4];
    const ink = (idx % 4 <= 1 || r.item.role === 'risk') ? '#ffffff' : '#141a21';
    const pct = ((Number(r.item.area) || 0) / total) * 100;
    s += `<g class="ig-entity-item" data-ig-entity="zone-${idx}" data-ig-label="${esc(r.item.label)}" data-ig-value="${esc(defaultFmt(Number(r.item.area), unit))}" data-ig-detail="空间占比 ${pct.toFixed(1)}%" style="cursor:pointer">`;
    s += `<rect x="${fmt(r.x + 1)}" y="${fmt(r.y + 1)}" width="${fmt(Math.max(2, r.w - 2))}" height="${fmt(Math.max(2, r.h - 2))}" rx="2" fill="${col}" stroke="${T.ink}" stroke-opacity="0.35" stroke-width="1"/>`;
    if (r.w >= 54 && r.h >= 34) {
      s += `<text x="${fmt(r.x + r.w / 2)}" y="${fmt(r.y + r.h / 2 - 2)}" text-anchor="middle" fill="${ink}" font-size="10.5" font-weight="700">${esc(r.item.label)}</text>`;
      s += `<text x="${fmt(r.x + r.w / 2)}" y="${fmt(r.y + r.h / 2 + 12)}" text-anchor="middle" fill="${ink}" font-size="9" opacity="0.9" font-family="${T.fontMono}">${defaultFmt(Number(r.item.area), unit)} (${pct.toFixed(0)}%)</text>`;
    }
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 74. ORDERBOOK-DEPTH (F18) — Market Bid/Ask Cumulative Depth Chart
// ============================================================================
export function renderOrderbookDepth(spec) {
  const {
    id = '', title = '', subtitle = '', priceUnit = '', qtyUnit = '',
    bids = [], // [{ price, size }] sorted descending or unsorted
    asks = [], // [{ price, size }] sorted ascending or unsorted
    width = 360, height = 245
  } = spec ?? {};
  if (!bids.length || !asks.length) throw new Error('orderbook-depth requires bids and asks');

  const sBids = [...bids].sort((a, b) => Number(b.price) - Number(a.price));
  const sAsks = [...asks].sort((a, b) => Number(a.price) - Number(b.price));
  let bAcc = 0, aAcc = 0;
  const bidCum = sBids.map(b => ({ price: Number(b.price), cum: (bAcc += Number(b.size) || 0) })).reverse();
  const askCum = sAsks.map(a => ({ price: Number(a.price), cum: (aAcc += Number(a.size) || 0) }));

  const minP = bidCum[0].price, maxP = askCum[askCum.length - 1].price;
  const maxC = Math.max(bAcc, aAcc, 1);
  const bestBid = sBids[0].price, bestAsk = sAsks[0].price;
  const mid = (bestBid + bestAsk) / 2;
  const spread = bestAsk - bestBid;

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 14;
  const padL = 44, padR = 16, padB = 30;
  const plotW = Math.max(160, width - padL - padR);
  const plotH = Math.max(115, height - topY - padB);
  const H = topY + plotH + padB;
  const xOf = p => padL + ((p - minP) / Math.max(1e-6, maxP - minP)) * plotW;
  const yOf = c => topY + plotH - (c / (maxC * 1.08)) * plotH;

  const stepArea = (pts, base) => {
    if (!pts.length) return '';
    let d = `M ${fmt(xOf(pts[0].price))} ${fmt(base)} L ${fmt(xOf(pts[0].price))} ${fmt(yOf(pts[0].cum))}`;
    for (let i = 1; i < pts.length; i++) {
      d += ` H ${fmt(xOf(pts[i].price))} V ${fmt(yOf(pts[i].cum))}`;
    }
    return d + ` L ${fmt(xOf(pts[pts.length - 1].price))} ${fmt(base)} Z`;
  };

  let s = svgHeader(width, H, title || '盘口买卖深度图', id, 'orderbook-depth');
  s += header.svg;

  s += `<path d="${stepArea(bidCum, topY + plotH)}" fill="${T.up}" fill-opacity="0.28" stroke="${T.up}" stroke-width="1.8"/>`;
  s += `<path d="${stepArea(askCum, topY + plotH)}" fill="${T.down}" fill-opacity="0.26" stroke="${T.down}" stroke-width="1.8"/>`;
  s += `<line x1="${fmt(xOf(mid))}" y1="${topY}" x2="${fmt(xOf(mid))}" y2="${fmt(topY + plotH)}" stroke="${T.ink}" stroke-width="1.1" stroke-dasharray="3 3"/>`;
  s += `<text x="${fmt(xOf(mid))}" y="${fmt(topY - 3)}" text-anchor="middle" fill="${T.ink}" font-size="9.5" font-weight="700" font-family="${T.fontMono}">Mid ${mid.toFixed(2)} (Spread ${spread.toFixed(2)})</text>`;

  for (const p of [minP, mid, maxP]) {
    s += `<text x="${fmt(xOf(p))}" y="${fmt(topY + plotH + 15)}" text-anchor="middle" fill="${T.muted}" font-size="9" font-family="${T.fontMono}">${p.toFixed(1)}${esc(priceUnit)}</text>`;
  }
  s += `<text x="${fmt(padL - 5)}" y="${fmt(yOf(maxC) + 3)}" text-anchor="end" fill="${T.muted}" font-size="9" font-family="${T.fontMono}">${esc(defaultFmt(maxC, qtyUnit))}</text>`;
  return s + '</svg>';
}

// ============================================================================
// 75. EFFICIENT-FRONTIER (F18) — Markowitz Risk-Return Efficient Frontier
// ============================================================================
export function renderEfficientFrontier(spec) {
  const {
    id = '', title = '', subtitle = '',
    frontier = [], // [[riskPct, returnPct], ...] ordered by risk
    portfolios = [], // [{ label, risk, ret, highlight?, role? }]
    width = 360, height = 260
  } = spec ?? {};
  if (frontier.length < 2) throw new Error('efficient-frontier requires >=2 frontier points');

  const allX = [...frontier.map(p => Number(p[0])), ...portfolios.map(p => Number(p.risk))];
  const allY = [...frontier.map(p => Number(p[1])), ...portfolios.map(p => Number(p.ret))];
  const xMin = Math.max(0, Math.min(...allX) * 0.85), xMax = Math.max(...allX) * 1.12;
  const yMin = Math.min(...allY) * 0.85, yMax = Math.max(...allY) * 1.12;

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 44, padR = 20, padB = 34;
  const plotW = Math.max(160, width - padL - padR);
  const plotH = Math.max(120, height - topY - padB);
  const H = topY + plotH + padB;
  const xOf = v => padL + ((v - xMin) / Math.max(1e-6, xMax - xMin)) * plotW;
  const yOf = v => topY + plotH - ((v - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;

  let s = svgHeader(width, H, title || '马科维茨有效前沿图', id, 'efficient-frontier');
  s += header.svg;

  s += `<rect x="${padL}" y="${topY}" width="${fmt(plotW)}" height="${fmt(plotH)}" fill="${T.surface}" stroke="${T.border}" stroke-width="0.9"/>`;
  const fPts = frontier.map(p => [xOf(Number(p[0])), yOf(Number(p[1]))]);
  s += `<path d="${fPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(p[0])} ${fmt(p[1])}`).join(' ')}" fill="none" stroke="${T.accent}" stroke-width="2.4"/>`;

  portfolios.forEach((pf, idx) => {
    const px = xOf(Number(pf.risk)), py = yOf(Number(pf.ret));
    const col = pf.role === 'risk' ? T.down : pf.highlight ? T.up : T.series[idx % 4];
    s += `<g class="ig-entity-item" data-ig-entity="${esc(pf.label)}" data-ig-label="${esc(pf.label)}" data-ig-value="收益 ${pf.ret}% / 波动 ${pf.risk}%" data-ig-detail="${pf.highlight ? '最优夏普组合' : '候选资产组合'}" style="cursor:pointer">`;
    s += `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="${pf.highlight ? 5.5 : 4}" fill="${col}" stroke="${T.surface}" stroke-width="1.3"/>`;
    s += `<text x="${fmt(px + 7)}" y="${fmt(py + 3.5)}" fill="${pf.highlight ? col : T.ink}" font-size="9.5" font-weight="${pf.highlight ? 700 : 500}">${esc(pf.label)}</text>`;
    s += '</g>';
  });

  s += `<text x="${fmt(padL + plotW / 2)}" y="${fmt(topY + plotH + 24)}" text-anchor="middle" fill="${T.muted}" font-size="9.5">年化波动率 / 风险 (%) →</text>`;
  s += `<text x="14" y="${fmt(topY + plotH / 2)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" transform="rotate(-90 14 ${fmt(topY + plotH / 2)})">预期收益 (%) ↑</text>`;
  return s + '</svg>';
}

// ============================================================================
// 76. TRACE-WATERFALL (F22) — Distributed Tracing Span Waterfall
// ============================================================================
export function renderTraceWaterfall(spec) {
  const {
    id = '', title = '', subtitle = '', unit = 'ms',
    spans = [], // [{ label, service?, depth?, start, duration, error? }]
    width = 680
  } = spec ?? {};
  if (!Array.isArray(spans) || !spans.length) throw new Error('trace-waterfall requires non-empty spans');

  const totalDur = Math.max(...spans.map(sp => (Number(sp.start) || 0) + (Number(sp.duration) || 0)), 1);
  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 18;
  const padL = 14, padR = 54;
  const labelW = 195;
  const plotX = padL + labelW;
  const plotW = Math.max(180, width - plotX - padR);
  const rowH = 26;
  const H = topY + spans.length * rowH + 16;
  const xOf = t => plotX + (Math.max(0, Number(t) || 0) / totalDur) * plotW;

  let s = svgHeader(width, H, title || '分布式链路追踪瀑布图', id, 'trace-waterfall');
  s += header.svg;

  for (let i = 0; i <= 4; i++) {
    const t = (totalDur * i) / 4;
    const xx = xOf(t);
    s += `<line x1="${fmt(xx)}" y1="${fmt(topY - 4)}" x2="${fmt(xx)}" y2="${fmt(topY + spans.length * rowH)}" stroke="${T.border}" stroke-width="0.6" opacity="0.5"/>`;
    s += `<text x="${fmt(xx)}" y="${fmt(topY - 8)}" text-anchor="middle" fill="${T.muted}" font-size="9" font-family="${T.fontMono}">${t.toFixed(0)}${esc(unit)}</text>`;
  }

  spans.forEach((sp, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    const depth = Math.max(0, Math.min(4, Number(sp.depth) || 0));
    const bx = xOf(sp.start);
    const bw = Math.max(3, (Math.max(0, Number(sp.duration) || 0) / totalDur) * plotW);
    const col = sp.error ? T.down : T.series[depth % 4];
    s += `<g class="ig-entity-item" data-ig-entity="span-${idx}" data-ig-label="${esc(sp.label)}" data-ig-value="${Number(sp.duration).toFixed(1)}${esc(unit)}" data-ig-detail="起点 +${Number(sp.start).toFixed(1)}${esc(unit)}${sp.error ? ' · 错误 Span' : ''}" style="cursor:pointer">`;
    s += `<text x="${fmt(padL + depth * 12)}" y="${fmt(cy + 4)}" fill="${sp.error ? T.down : T.ink}" font-size="10.5" font-weight="${depth === 0 || sp.error ? 700 : 500}">${esc(sp.label)}</text>`;
    s += `<rect x="${fmt(bx)}" y="${fmt(cy - 6.5)}" width="${fmt(bw)}" height="13" rx="2" fill="${col}" opacity="0.88"/>`;
    s += `<text x="${fmt(bx + bw + 5)}" y="${fmt(cy + 3.5)}" fill="${sp.error ? T.down : T.muted}" font-size="9.5" font-family="${T.fontMono}">${Number(sp.duration).toFixed(0)}${esc(unit)}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 77. WARDLEY-MAP (F14) — Wardley Value-Chain Evolution Map
// ============================================================================
export function renderWardleyMap(spec) {
  const {
    id = '', title = '', subtitle = '',
    nodes = [], // [{ id, label, evolution: 0..100, visibility: 0..100, evolveTo? }]
    links = [], // [{ source, target }]
    width = 680, height = 270
  } = spec ?? {};
  if (!nodes.length) throw new Error('wardley-map requires non-empty nodes');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 44, padR = 24, padB = 34;
  const plotW = Math.max(200, width - padL - padR);
  const plotH = Math.max(135, height - topY - padB);
  const H = topY + plotH + padB;
  const xOf = e => padL + (Math.max(0, Math.min(100, Number(e))) / 100) * plotW;
  const yOf = v => topY + plotH - (Math.max(0, Math.min(100, Number(v))) / 100) * plotH;

  let s = svgHeader(width, H, title || 'Wardley 价值链演进地图', id, 'wardley-map');
  s += header.svg;

  s += `<rect x="${padL}" y="${topY}" width="${fmt(plotW)}" height="${fmt(plotH)}" fill="${T.surface}" stroke="${T.border}" stroke-width="1"/>`;
  const stages = ['Ⅰ 萌芽 Genesis', 'Ⅱ 定制 Custom', 'Ⅲ 产品 Product', 'Ⅳ 商品 Commodity'];
  for (let i = 0; i < 4; i++) {
    if (i > 0) s += `<line x1="${fmt(padL + (plotW * i) / 4)}" y1="${topY}" x2="${fmt(padL + (plotW * i) / 4)}" y2="${fmt(topY + plotH)}" stroke="${T.border}" stroke-width="0.9" stroke-dasharray="3 3"/>`;
    s += `<text x="${fmt(padL + (plotW * (i + 0.5)) / 4)}" y="${fmt(topY + plotH + 16)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-weight="600">${stages[i]}</text>`;
  }
  s += `<text x="14" y="${fmt(topY + plotH / 2)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" transform="rotate(-90 14 ${fmt(topY + plotH / 2)})">用户可见度 (Value Chain) ↑</text>`;

  const byId = new Map(nodes.map(n => [n.id, { ...n, x: xOf(n.evolution), y: yOf(n.visibility) }]));
  links.forEach(l => {
    const a = byId.get(l.source), b = byId.get(l.target);
    if (!a || !b) return;
    s += `<line x1="${fmt(a.x)}" y1="${fmt(a.y)}" x2="${fmt(b.x)}" y2="${fmt(b.y)}" stroke="${T.muted}" stroke-width="1.2" opacity="0.65"/>`;
  });

  for (const n of byId.values()) {
    if (n.evolveTo != null) {
      const tx = xOf(n.evolveTo);
      s += `<line x1="${fmt(n.x)}" y1="${fmt(n.y)}" x2="${fmt(tx - 6)}" y2="${fmt(n.y)}" stroke="${T.down}" stroke-width="1.6" stroke-dasharray="3 2"/>`;
      s += `<polygon points="${fmt(tx)},${fmt(n.y)} ${fmt(tx - 7)},${fmt(n.y - 3.5)} ${fmt(tx - 7)},${fmt(n.y + 3.5)}" fill="${T.down}"/>`;
    }
    s += `<g class="ig-entity-item" data-ig-entity="${esc(n.id)}" data-ig-label="${esc(n.label)}" data-ig-value="演进 ${n.evolution}% · 可见度 ${n.visibility}%" data-ig-detail="${n.evolveTo != null ? `向右商品化演进至 ${n.evolveTo}%` : '价值链组件'}" style="cursor:pointer">`;
    s += `<circle cx="${fmt(n.x)}" cy="${fmt(n.y)}" r="5" fill="${n.evolveTo != null ? T.down : T.surface}" stroke="${T.ink}" stroke-width="1.8"/>`;
    s += `<text x="${fmt(n.x + 8)}" y="${fmt(n.y - 5)}" fill="${T.ink}" font-size="10" font-weight="700">${esc(n.label)}</text>`;
    s += '</g>';
  }

  return s + '</svg>';
}

// ============================================================================
// 78. ISHIKAWA-FISHBONE (F14/F24) — Root-Cause Fishbone Diagram
// ============================================================================
export function renderIshikawaFishbone(spec) {
  const {
    id = '', title = '', subtitle = '',
    effect = '核心问题',
    categories = [], // [{ name, causes: string[] }] (up to 6)
    width = 680, height = 270
  } = spec ?? {};
  if (!categories.length) throw new Error('ishikawa-fishbone requires non-empty categories');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 14;
  const padL = 24, headW = 112;
  const spineEndX = width - padL - headW;
  const plotH = Math.max(175, height - topY - 16);
  const midY = topY + plotH / 2;
  const H = topY + plotH + 16;

  let s = svgHeader(width, H, title || '鱼骨根因分析图', id, 'ishikawa-fishbone');
  s += header.svg;

  // Main spine + Effect head box
  s += `<line x1="${padL}" y1="${fmt(midY)}" x2="${fmt(spineEndX)}" y2="${fmt(midY)}" stroke="${T.ink}" stroke-width="2.4"/>`;
  s += `<polygon points="${fmt(spineEndX)},${fmt(midY)} ${fmt(spineEndX - 9)},${fmt(midY - 5)} ${fmt(spineEndX - 9)},${fmt(midY + 5)}" fill="${T.ink}"/>`;
  s += `<rect x="${fmt(spineEndX + 2)}" y="${fmt(midY - 22)}" width="${headW - 4}" height="44" rx="5" fill="${T.down}" opacity="0.92"/>`;
  s += `<text x="${fmt(spineEndX + headW / 2)}" y="${fmt(midY + 4)}" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="700">${esc(effect)}</text>`;

  const cols = Math.ceil(Math.min(6, categories.length) / 2);
  const startBaseX = padL + 78;
  const colStep = (spineEndX - startBaseX - 36) / Math.max(1, cols);
  categories.slice(0, 6).forEach((cat, idx) => {
    const isTop = idx % 2 === 0;
    const colIdx = Math.floor(idx / 2);
    const baseX = startBaseX + colIdx * colStep + (isTop ? 14 : 0);
    const tipX = baseX - 38;
    const tipY = isTop ? topY + 20 : topY + plotH - 20;
    const col = T.series[idx % 4];

    s += `<g class="ig-entity-item" data-ig-entity="cat-${idx}" data-ig-label="${esc(cat.name)}" data-ig-value="${(cat.causes || []).length} 项原因" data-ig-detail="${esc((cat.causes || []).join(' · '))}" style="cursor:pointer">`;
    s += `<line x1="${fmt(baseX)}" y1="${fmt(midY)}" x2="${fmt(tipX)}" y2="${fmt(tipY)}" stroke="${col}" stroke-width="2.1"/>`;
    s += `<rect x="${fmt(tipX - 38)}" y="${fmt(isTop ? tipY - 20 : tipY + 2)}" width="82" height="20" rx="3" fill="${col}"/>`;
    s += `<text x="${fmt(tipX + 3)}" y="${fmt(isTop ? tipY - 6.5 : tipY + 15.5)}" text-anchor="middle" fill="#ffffff" font-size="10.5" font-weight="700">${esc(cat.name)}</text>`;

    (cat.causes || []).slice(0, 3).forEach((c, ci) => {
      const frac = 0.28 + ci * 0.26;
      const sx = baseX + (tipX - baseX) * frac;
      const sy = midY + (tipY - midY) * frac;
      s += `<line x1="${fmt(sx)}" y1="${fmt(sy)}" x2="${fmt(sx + 18)}" y2="${fmt(sy)}" stroke="${T.muted}" stroke-width="1.1"/>`;
      s += `<text x="${fmt(sx + 22)}" y="${fmt(sy + 3.5)}" fill="${T.ink}" font-size="10.5" font-weight="500">${esc(c)}</text>`;
    });
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 79. SHAP-BEESWARM (F24) — Explainable AI SHAP Feature Attribution Beeswarm
// ============================================================================
export function renderShapBeeswarm(spec) {
  const {
    id = '', title = '', subtitle = '',
    features = [], // [{ name, points: [{ shap, featNorm: 0..1 }] }]
    width = 680
  } = spec ?? {};
  if (!features.length) throw new Error('shap-beeswarm requires non-empty features');

  const allShap = features.flatMap(f => (f.points || []).map(p => Number(p.shap) || 0));
  const maxAbs = Math.max(...allShap.map(Math.abs), 0.1) * 1.12;

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 14;
  const padL = 14, padR = 24, padB = 28;
  const labelW = Math.min(148, Math.max(92, Math.max(...features.map(f => String(f.name).length)) * 11));
  const plotX = padL + labelW;
  const plotW = Math.max(200, width - plotX - padR);
  const rowH = 30;
  const H = topY + features.length * rowH + padB;
  const xOf = v => plotX + ((v + maxAbs) / (2 * maxAbs)) * plotW;

  let s = svgHeader(width, H, title || 'SHAP 特征贡献蜂群图', id, 'shap-beeswarm');
  s += header.svg;

  s += `<line x1="${fmt(xOf(0))}" y1="${fmt(topY - 4)}" x2="${fmt(xOf(0))}" y2="${fmt(topY + features.length * rowH)}" stroke="${T.ink}" stroke-width="1.2"/>`;
  features.forEach((f, fi) => {
    const cy = topY + fi * rowH + rowH / 2;
    const meanAbs = (f.points || []).reduce((a, p) => a + Math.abs(Number(p.shap) || 0), 0) / Math.max(1, (f.points || []).length);
    s += `<g class="ig-entity-item" data-ig-entity="shap-${fi}" data-ig-label="${esc(f.name)}" data-ig-value="平均 |SHAP| ${meanAbs.toFixed(2)}" data-ig-detail="红=高特征值 · 蓝=低特征值" style="cursor:pointer">`;
    s += `<line x1="${plotX}" y1="${fmt(cy)}" x2="${fmt(plotX + plotW)}" y2="${fmt(cy)}" stroke="${T.border}" stroke-width="0.6" opacity="0.5"/>`;
    s += `<text x="${fmt(plotX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="10.5" font-weight="600">${esc(f.name)}</text>`;
    (f.points || []).forEach((p, pi) => {
      const jitter = ((pi % 5) - 2) * 2.6;
      const fn = Math.max(0, Math.min(1, Number(p.featNorm ?? 0.5)));
      const col = fn >= 0.55 ? T.down : T.accent;
      s += `<circle cx="${fmt(xOf(Number(p.shap) || 0))}" cy="${fmt(cy + jitter)}" r="3.4" fill="${col}" fill-opacity="0.78" stroke="${T.surface}" stroke-width="0.7"/>`;
    });
    s += '</g>';
  });

  s += `<text x="${fmt(xOf(0))}" y="${fmt(topY + features.length * rowH + 16)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">SHAP 值（负向抑制 ← 0 → 正向拉升 · 红=高特征值 / 蓝=低特征值）</text>`;
  return s + '</svg>';
}

// ============================================================================
// 80. CYCLE-PLOT (F02) — Seasonal Cycle Subseries Plot
// ============================================================================
export function renderCyclePlot(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    cycles = [], // [{ label: 'Q1', values: [12, 14, 16, 19] }, ...]
    width = 680, height = 235
  } = spec ?? {};
  if (!cycles.length) throw new Error('cycle-plot requires non-empty cycles');

  const allV = cycles.flatMap(c => (c.values || []).map(Number).filter(Number.isFinite));
  const mn = Math.min(...allV), mx = Math.max(...allV);
  const padV = Math.max((mx - mn) * 0.14, 1);
  const yMin = mn >= 0 ? Math.max(0, mn - padV) : mn - padV, yMax = mx + padV;

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 46, padR = 16, padB = 28;
  const plotW = Math.max(200, width - padL - padR);
  const plotH = Math.max(115, height - topY - padB);
  const H = topY + plotH + padB;
  const yOf = v => topY + plotH - ((v - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;
  const cellW = plotW / cycles.length;

  let s = svgHeader(width, H, title || '季节周期子序列图', id, 'cycle-plot');
  s += header.svg;

  for (let i = 0; i <= 3; i++) {
    const v = yMin + ((yMax - yMin) * i) / 3;
    s += `<line x1="${padL}" y1="${fmt(yOf(v))}" x2="${fmt(padL + plotW)}" y2="${fmt(yOf(v))}" stroke="${T.border}" stroke-width="0.6" opacity="0.45"/>`;
    s += `<text x="${fmt(padL - 6)}" y="${fmt(yOf(v) + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(defaultFmt(v, unit))}</text>`;
  }

  cycles.forEach((cy, ci) => {
    const x0 = padL + ci * cellW;
    const innerL = x0 + 6, innerW = Math.max(10, cellW - 12);
    const vals = (cy.values || []).map(Number).filter(Number.isFinite);
    const mean = vals.reduce((a, b) => a + b, 0) / Math.max(1, vals.length);

    if (ci > 0) s += `<line x1="${fmt(x0)}" y1="${topY}" x2="${fmt(x0)}" y2="${fmt(topY + plotH)}" stroke="${T.border}" stroke-width="0.8"/>`;
    s += `<g class="ig-entity-item" data-ig-entity="cyc-${ci}" data-ig-label="${esc(cy.label)}" data-ig-value="多年均值 ${defaultFmt(mean, unit)}" data-ig-detail="最新 ${defaultFmt(vals[vals.length - 1], unit)}" style="cursor:pointer">`;
    s += `<line x1="${fmt(innerL)}" y1="${fmt(yOf(mean))}" x2="${fmt(innerL + innerW)}" y2="${fmt(yOf(mean))}" stroke="${T.down}" stroke-width="1.6"/>`;
    if (vals.length >= 2) {
      const pts = vals.map((v, i) => [innerL + (i / (vals.length - 1)) * innerW, yOf(v)]);
      s += `<path d="${pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(p[0])} ${fmt(p[1])}`).join(' ')}" fill="none" stroke="${T.accent}" stroke-width="1.8"/>`;
      s += `<circle cx="${fmt(pts[pts.length - 1][0])}" cy="${fmt(pts[pts.length - 1][1])}" r="2.8" fill="${T.accent}"/>`;
    }
    s += `<text x="${fmt(x0 + cellW / 2)}" y="${fmt(topY + plotH + 16)}" text-anchor="middle" fill="${T.ink}" font-size="9.5" font-weight="600" font-family="${T.fontMono}">${esc(cy.label)}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 81. EXPLODED-LAYERS (F10/F11/F13) — Isometric 2.5D Exploded Layer Stack
// ============================================================================
export function renderExplodedLayers(spec) {
  const {
    id = '', title = '', subtitle = '',
    layers = [], // top-to-bottom: [{ label, spec?, thickness?, role?, highlight? }]
    width = 680
  } = spec ?? {};
  if (!Array.isArray(layers) || layers.length < 2) throw new Error('exploded-layers requires >=2 layers');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 18;
  const cx = Math.min(220, width * 0.34);
  const rx = Math.min(138, width * 0.21);
  const ry = Math.round(rx * 0.38);
  const gapY = 44;
  const H = topY + ry + layers.length * gapY + 26;
  const calloutX = cx + rx + 42;

  let s = svgHeader(width, H, title || '等距分层爆炸图', id, 'exploded-layers');
  s += header.svg;

  // Vertical dashed assembly centerline
  const firstY = topY + ry;
  const lastY = firstY + (layers.length - 1) * gapY;
  s += `<line x1="${fmt(cx)}" y1="${fmt(firstY - ry - 8)}" x2="${fmt(cx)}" y2="${fmt(lastY + ry + 14)}" stroke="${T.muted}" stroke-width="1.1" stroke-dasharray="4 3" opacity="0.65"/>`;

  // Draw bottom-to-top so upper layers naturally occlude lower layers
  for (let i = layers.length - 1; i >= 0; i--) {
    const l = layers[i];
    const cy = firstY + i * gapY;
    const thick = Math.max(7, Math.min(18, Number(l.thickness) || 10));
    const col = l.role === 'risk' ? T.down : l.highlight ? T.accent : T.series[i % 4];

    // Isometric diamond corners: top, right, bottom, left
    const topP = [cx, cy - ry];
    const rightP = [cx + rx, cy];
    const botP = [cx, cy + ry];
    const leftP = [cx - rx, cy];

    const topFace = `${fmt(topP[0])},${fmt(topP[1])} ${fmt(rightP[0])},${fmt(rightP[1])} ${fmt(botP[0])},${fmt(botP[1])} ${fmt(leftP[0])},${fmt(leftP[1])}`;
    const leftSide = `${fmt(leftP[0])},${fmt(leftP[1])} ${fmt(botP[0])},${fmt(botP[1])} ${fmt(botP[0])},${fmt(botP[1] + thick)} ${fmt(leftP[0])},${fmt(leftP[1] + thick)}`;
    const rightSide = `${fmt(botP[0])},${fmt(botP[1])} ${fmt(rightP[0])},${fmt(rightP[1])} ${fmt(rightP[0])},${fmt(rightP[1] + thick)} ${fmt(botP[0])},${fmt(botP[1] + thick)}`;

    s += `<g class="ig-entity-item" data-ig-entity="layer-${i}" data-ig-label="${esc(l.label)}" data-ig-value="L${i + 1}" data-ig-detail="${esc(l.spec || '')}" style="cursor:pointer">`;
    // Side walls (darker shaded depth)
    s += `<polygon points="${leftSide}" fill="${col}" fill-opacity="0.92" stroke="${T.surface}" stroke-width="0.7"/>`;
    s += `<polygon points="${rightSide}" fill="${col}" fill-opacity="0.72" stroke="${T.surface}" stroke-width="0.7"/>`;
    // Top isometric slab
    s += `<polygon points="${topFace}" fill="${col}" fill-opacity="0.34" stroke="${col}" stroke-width="1.3"/>`;
    // Leader line + callout badge
    s += `<circle cx="${fmt(rightP[0] - 4)}" cy="${fmt(cy)}" r="2.6" fill="${col}"/>`;
    s += `<line x1="${fmt(rightP[0] - 2)}" y1="${fmt(cy)}" x2="${fmt(calloutX - 8)}" y2="${fmt(cy)}" stroke="${T.muted}" stroke-width="1" stroke-dasharray="2 2"/>`;
    s += `<rect x="${fmt(calloutX - 6)}" y="${fmt(cy - 9)}" width="22" height="16" rx="3" fill="${col}"/>`;
    s += `<text x="${fmt(calloutX + 5)}" y="${fmt(cy + 2.5)}" text-anchor="middle" fill="#ffffff" font-size="9" font-weight="700" font-family="${T.fontMono}">0${i + 1}</text>`;
    s += `<text x="${fmt(calloutX + 22)}" y="${fmt(cy + 3.5)}" fill="${T.ink}" font-size="11" font-weight="${l.highlight ? 700 : 600}">${esc(l.label)}</text>`;
    if (l.spec) {
      s += `<text x="${fmt(calloutX + 22)}" y="${fmt(cy + 16)}" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(l.spec)}</text>`;
    }
    s += '</g>';
  }

  return s + '</svg>';
}

// ============================================================================
// 82. CUTAWAY-LAYERS (F10/F15/F16) — Concentric 3/4 Cutaway Cross-Section
// ============================================================================
export function renderCutawayLayers(spec) {
  const {
    id = '', title = '', subtitle = '', unit = 'mm',
    shells = [], // outer-to-inner: [{ label, thickness, note?, role? }]
    width = 680, height = 275
  } = spec ?? {};
  if (!Array.isArray(shells) || shells.length < 2) throw new Error('cutaway-layers requires >=2 shells');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const maxR = Math.min(96, (height - topY - 26) / 2);
  const cx = Math.min(165, width * 0.28);
  const cy = topY + maxR + 10;
  const H = Math.max(cy + maxR + 20, topY + shells.length * 36 + 24);
  const totalT = shells.reduce((a, sh) => a + Math.max(1, Number(sh.thickness) || 1), 0);

  let s = svgHeader(width, H, title || '同心层状剖切截面图', id, 'cutaway-layers');
  s += header.svg;

  // Draw outer-to-inner concentric 270-degree cutaway arcs (missing upper-right quadrant exposes interior)
  let rem = totalT;
  const radii = shells.map(sh => {
    const rOuter = (rem / totalT) * maxR;
    rem -= Math.max(1, Number(sh.thickness) || 1);
    const rInner = Math.max(0, (rem / totalT) * maxR);
    return { rOuter, rInner, rMid: (rOuter + rInner) / 2 };
  });

  const calloutX = cx + maxR + 54;
  shells.forEach((sh, idx) => {
    const { rOuter, rMid } = radii[idx];
    const col = sh.role === 'risk' ? T.down : sh.highlight ? T.accent : T.series[idx % 4];
    // 270° pie wedge from 0 rad (3 o'clock) clockwise to 1.5*PI (12 o'clock), leaving upper-right quadrant cut open
    const d = `M ${fmt(cx)} ${fmt(cy)} L ${fmt(cx + rOuter)} ${fmt(cy)} A ${fmt(rOuter)} ${fmt(rOuter)} 0 1 1 ${fmt(cx)} ${fmt(cy - rOuter)} Z`;
    const ly = topY + 22 + idx * Math.min(38, (maxR * 2) / shells.length);
    // Pin point along the exposed 45° cutaway edge (vertical cut at cx, cy - rMid)
    const pinX = cx;
    const pinY = cy - rMid;

    s += `<g class="ig-entity-item" data-ig-entity="shell-${idx}" data-ig-label="${esc(sh.label)}" data-ig-value="厚度 ${defaultFmt(Number(sh.thickness), unit)}" data-ig-detail="${esc(sh.note || `占比 ${((Number(sh.thickness) / totalT) * 100).toFixed(0)}%`)}" style="cursor:pointer">`;
    s += `<path d="${d}" fill="${col}" fill-opacity="${idx === shells.length - 1 ? 0.92 : 0.78}" stroke="${T.surface}" stroke-width="1.2"/>`;
    // Exposed cutaway cross-section wall lines
    s += `<line x1="${fmt(pinX)}" y1="${fmt(pinY)}" x2="${fmt(calloutX - 10)}" y2="${fmt(ly)}" stroke="${col}" stroke-width="1.1" stroke-dasharray="2 2"/>`;
    s += `<circle cx="${fmt(pinX)}" cy="${fmt(pinY)}" r="3" fill="${col}" stroke="${T.surface}" stroke-width="1.1"/>`;
    s += `<text x="${fmt(calloutX)}" y="${fmt(ly + 3.5)}" fill="${T.ink}" font-size="11" font-weight="700">${esc(sh.label)} <tspan fill="${T.muted}" font-size="9.5" font-weight="500" font-family="${T.fontMono}">(${defaultFmt(Number(sh.thickness), unit)})</tspan></text>`;
    if (sh.note) {
      s += `<text x="${fmt(calloutX)}" y="${fmt(ly + 16)}" fill="${T.muted}" font-size="9.5">${esc(sh.note)}</text>`;
    }
    s += '</g>';
  });

  // Cutaway datum axes
  s += `<line x1="${fmt(cx)}" y1="${fmt(cy)}" x2="${fmt(cx)}" y2="${fmt(cy - maxR - 6)}" stroke="${T.ink}" stroke-width="1.2"/>`;
  s += `<line x1="${fmt(cx)}" y1="${fmt(cy)}" x2="${fmt(cx + maxR + 6)}" y2="${fmt(cy)}" stroke="${T.ink}" stroke-width="1.2"/>`;
  return s + '</svg>';
}

export const ENTERPRISE_CHART_RENDERERS = {
  'bom-explosion': renderBomExplosion,
  'floor-stack': renderFloorStack,
  'space-zoning': renderSpaceZoning,
  'orderbook-depth': renderOrderbookDepth,
  'efficient-frontier': renderEfficientFrontier,
  'trace-waterfall': renderTraceWaterfall,
  'wardley-map': renderWardleyMap,
  'ishikawa-fishbone': renderIshikawaFishbone,
  'shap-beeswarm': renderShapBeeswarm,
  'cycle-plot': renderCyclePlot,
  'exploded-layers': renderExplodedLayers,
  'cutaway-layers': renderCutawayLayers
};
