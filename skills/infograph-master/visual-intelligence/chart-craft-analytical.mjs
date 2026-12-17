// Route A1 Analytical, Financial, Operational & Statistical Chart Kit (#21-#30)
// Operationalizes catalog families F01, F02, F03, F12, F18, F22, F24:
// 21. pareto-curve         (F01/F24) — 80/20 concentration bars + cumulative % curve + 80% threshold
// 22. gantt-timeline       (F02/F12) — project schedule tracks, progress fill, milestones & today line
// 23. calendar-heatmap     (F02/F22) — week x day daily activity/return/uptime calendar matrix
// 24. fan-forecast         (F03/F02) — historical line + forecast median + nested 50/80/95% fan bands
// 25. candlestick-ohlc     (F18)     — OHLC candlestick wicks/bodies + optional MA + bottom volume strip
// 26. drawdown-underwater  (F18/F02) — 2-panel equity curve + underwater drawdown % + max DD callout
// 27. box-whisker          (F03)     — Tukey Q1-Q3 box, median, 1.5xIQR whiskers & explicit outliers
// 28. forest-ci            (F24/F03) — treatment/subgroup effect estimates + 95% CI + pooled diamond
// 29. control-spc          (F24/F22) — SPC run chart with CL, +/-2σ warning, +/-3σ UCL/LCL & flags
// 30. roc-curve            (F24)     — multi-model TPR vs FPR discrimination curves + AUC callouts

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

function svgHeader(W, H, ariaLabel, id = '', chartType = '', extraAttrs = '') {
  return `<svg${id ? ` id="${esc(id)}"` : ''}${chartType ? ` data-ig-chart="${esc(chartType)}"` : ''}${extraAttrs ? ` ${extraAttrs}` : ''} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="${esc(ariaLabel)}" style="width:100%;height:auto;display:block;font-family:${T.fontBody}">`;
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

// ============================================================================
// 21. PARETO-CURVE (F01/F24) — 80/20 Concentration Bars + Cumulative % Curve
// ============================================================================
export function renderParetoCurve(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    items = [], threshold = 80, sort = true,
    width = 680, height = 270
  } = spec ?? {};
  if (!Array.isArray(items) || !items.length) throw new Error('pareto-curve requires non-empty items');

  const ordered = sort ? [...items].sort((a, b) => (Number(b.value) || 0) - (Number(a.value) || 0)) : [...items];
  const total = ordered.reduce((a, b) => a + Math.max(0, Number(b.value) || 0), 0) || 1;
  let running = 0;
  const enriched = ordered.map(it => {
    const v = Math.max(0, Number(it.value) || 0);
    running += v;
    return { ...it, value: v, share: (v / total) * 100, cumPct: (running / total) * 100 };
  });

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 18;
  const padL = 50, padR = 46, padB = 42;
  const plotW = Math.max(200, width - padL - padR);
  const plotH = Math.max(130, height - topY - padB);
  const H = topY + plotH + padB;

  const maxV = niceMax(Math.max(...enriched.map(i => i.value), 1));
  const yBar = v => topY + plotH - (v / maxV) * plotH;
  const yPct = p => topY + plotH - (Math.min(100, Math.max(0, p)) / 100) * plotH;
  const step = plotW / enriched.length;
  const barW = Math.min(44, Math.max(12, step * 0.62));

  // First index crossing threshold
  const vitalIdx = enriched.findIndex(e => e.cumPct >= threshold);

  let s = svgHeader(width, H, title || '帕累托80/20集中度图', id, 'pareto-curve');
  s += header.svg;

  // Grid lines (0, 50, 100% on right axis)
  for (const pct of [0, 25, 50, 75, 100]) {
    const yy = yPct(pct);
    s += `<line x1="${padL}" y1="${fmt(yy)}" x2="${fmt(padL + plotW)}" y2="${fmt(yy)}" stroke="${T.border}" stroke-width="${pct === 0 ? 1 : 0.7}" opacity="${pct === 0 ? 0.9 : 0.45}"/>`;
    if (pct % 50 === 0) {
      s += `<text x="${fmt(padL + plotW + 6)}" y="${fmt(yy + 3.5)}" fill="${T.muted}" font-size="10" font-family="${T.fontMono}">${pct}%</text>`;
      const lv = (maxV * pct) / 100;
      s += `<text x="${fmt(padL - 6)}" y="${fmt(yy + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="10" font-family="${T.fontMono}">${esc(defaultFmt(lv, unit))}</text>`;
    }
  }

  // 80% threshold rule
  const ty = yPct(threshold);
  s += `<line x1="${padL}" y1="${fmt(ty)}" x2="${fmt(padL + plotW)}" y2="${fmt(ty)}" stroke="${T.down}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
  s += `<text x="${fmt(padL + plotW - 4)}" y="${fmt(ty - 5)}" text-anchor="end" fill="${T.down}" font-size="10" font-weight="700" font-family="${T.fontMono}">${threshold}% 关键少数阈值</text>`;

  // Bars
  const pts = [];
  enriched.forEach((it, idx) => {
    const cx = padL + idx * step + step / 2;
    const bx = cx - barW / 2;
    const by = yBar(it.value);
    const bh = Math.max(1.5, topY + plotH - by);
    const isVital = vitalIdx < 0 || idx <= vitalIdx;
    const fill = it.role === 'risk' ? T.down : (isVital ? T.accent : T.series[3]);
    const entityId = it.entity || it.id || it.label;

    pts.push({ x: cx, y: yPct(it.cumPct), it });
    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(it.label)}" data-ig-value="${esc(it.display ?? defaultFmt(it.value, unit))}" data-ig-detail="占比 ${it.share.toFixed(1)}% · 累计 ${it.cumPct.toFixed(1)}%" style="cursor:pointer">`;
    s += `<rect x="${fmt(bx)}" y="${fmt(by)}" width="${fmt(barW)}" height="${fmt(bh)}" fill="${fill}" opacity="${isVital ? 0.9 : 0.55}" rx="1.5"/>`;
    if (bh >= 14) {
      s += `<text x="${fmt(cx)}" y="${fmt(by - 4)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(it.display ?? defaultFmt(it.value, ''))}</text>`;
    }
    const shortLbl = String(it.label).length > 7 ? String(it.label).slice(0, 6) + '…' : String(it.label);
    s += `<text x="${fmt(cx)}" y="${fmt(topY + plotH + 16)}" text-anchor="middle" fill="${T.ink}" font-size="10.5" font-weight="${isVital ? 600 : 400}">${esc(shortLbl)}</text>`;
    s += '</g>';
  });

  // Cumulative curve
  const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(p.x)} ${fmt(p.y)}`).join(' ');
  s += `<path d="${pathD}" fill="none" stroke="${T.down}" stroke-width="2.2" stroke-linejoin="round"/>`;
  pts.forEach((p, idx) => {
    const isVitalEdge = idx === vitalIdx;
    s += `<circle cx="${fmt(p.x)}" cy="${fmt(p.y)}" r="${isVitalEdge ? 4.5 : 3}" fill="${isVitalEdge ? T.down : T.surface}" stroke="${T.down}" stroke-width="1.8"/>`;
    if (isVitalEdge || idx === pts.length - 1 || idx === 0) {
      s += `<text x="${fmt(p.x)}" y="${fmt(p.y - 8)}" text-anchor="middle" fill="${T.down}" font-size="10" font-weight="700" font-family="${T.fontMono}">${p.it.cumPct.toFixed(0)}%</text>`;
    }
  });

  // Legend
  s += `<text x="${padL}" y="${fmt(topY - 6)}" fill="${T.muted}" font-size="10">■ 深色 = 前 ${vitalIdx >= 0 ? vitalIdx + 1 : enriched.length} 项贡献 ${vitalIdx >= 0 ? enriched[vitalIdx].cumPct.toFixed(1) : '100'}%</text>`;
  return s + '</svg>';
}

// ============================================================================
// 22. GANTT-TIMELINE (F02/F12) — Multi-Track Project Schedule & Milestones
// ============================================================================
export function renderGanttTimeline(spec) {
  const {
    id = '', title = '', subtitle = '',
    tasks = [], ticks = [], today = null,
    minStart = null, maxEnd = null,
    width = 680
  } = spec ?? {};
  if (!Array.isArray(tasks) || !tasks.length) throw new Error('gantt-timeline requires non-empty tasks');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 24;
  const padL = 14, padR = 24;
  const labelW = Math.min(168, Math.max(104, Math.max(...tasks.map(t => String(t.label).length)) * 11));
  const rowH = 30;
  const plotX = padL + labelW;
  const plotW = Math.max(220, width - plotX - padR);
  const H = topY + tasks.length * rowH + 22;

  const starts = tasks.map(t => Number(t.start) || 0);
  const ends = tasks.map(t => Number(t.end ?? t.start) || 0);
  const lo = minStart != null ? Number(minStart) : Math.min(...starts);
  const hi = maxEnd != null ? Number(maxEnd) : Math.max(...ends, lo + 1);
  const span = Math.max(1e-6, hi - lo);
  const xOf = v => plotX + ((Number(v) - lo) / span) * plotW;

  let s = svgHeader(width, H, title || '项目甘特排期图', id, 'gantt-timeline');
  s += header.svg;

  // Time grid ticks
  const tickList = ticks.length ? ticks : Array.from({ length: 5 }, (_, i) => {
    const val = lo + (span * i) / 4;
    return { value: val, label: Number.isInteger(val) ? `W${val}` : val.toFixed(1) };
  });
  tickList.forEach(tk => {
    const v = typeof tk === 'object' ? Number(tk.value) : Number(tk);
    const lbl = typeof tk === 'object' ? tk.label : String(tk);
    const tx = xOf(v);
    s += `<line x1="${fmt(tx)}" y1="${fmt(topY - 6)}" x2="${fmt(tx)}" y2="${fmt(topY + tasks.length * rowH)}" stroke="${T.border}" stroke-width="0.8" opacity="0.6"/>`;
    s += `<text x="${fmt(tx)}" y="${fmt(topY - 10)}" text-anchor="middle" fill="${T.muted}" font-size="10" font-family="${T.fontMono}">${esc(lbl)}</text>`;
  });

  // Group palette map
  const groups = [...new Set(tasks.map(t => t.group || 'default'))];
  const gColor = g => T.series[groups.indexOf(g) % T.series.length];

  tasks.forEach((tk, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    if (idx % 2 === 1) {
      s += `<rect x="${padL}" y="${fmt(topY + idx * rowH)}" width="${fmt(width - padL - padR)}" height="${rowH}" fill="${T.subtle}" opacity="0.35"/>`;
    }
    const entityId = tk.entity || tk.id || tk.label;
    const st = Number(tk.start) || 0;
    const en = Number(tk.end ?? tk.start) || st;
    const prog = Math.max(0, Math.min(1, Number(tk.progress ?? 0)));
    const isMilestone = tk.milestone || Math.abs(en - st) < 1e-6;
    const col = tk.role === 'risk' ? T.down : tk.role === 'positive' ? T.up : tk.role === 'warning' ? T.warning : gColor(tk.group || 'default');

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(tk.label)}" data-ig-value="${isMilestone ? `里程碑 @ ${st}` : `${st} → ${en}`}" data-ig-detail="${esc(tk.note || (prog > 0 ? `进度 ${Math.round(prog * 100)}%` : (tk.group || '')))}" style="cursor:pointer">`;
    s += `<text x="${fmt(plotX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11.5" font-weight="${isMilestone ? 700 : 600}">${esc(tk.label)}</text>`;

    if (isMilestone) {
      const mx = xOf(st);
      const r = 6.5;
      s += `<polygon points="${fmt(mx)},${fmt(cy - r)} ${fmt(mx + r)},${fmt(cy)} ${fmt(mx)},${fmt(cy + r)} ${fmt(mx - r)},${fmt(cy)}" fill="${col}" stroke="${T.surface}" stroke-width="1.4"/>`;
      if (tk.note) {
        s += `<text x="${fmt(mx + 11)}" y="${fmt(cy + 3.5)}" fill="${col}" font-size="10" font-weight="700">${esc(tk.note)}</text>`;
      }
    } else {
      const bx = xOf(st);
      const bw = Math.max(4, xOf(en) - bx);
      const bh = 14;
      s += `<rect x="${fmt(bx)}" y="${fmt(cy - bh / 2)}" width="${fmt(bw)}" height="${bh}" rx="3" fill="${col}" opacity="0.28" stroke="${col}" stroke-width="1"/>`;
      if (prog > 0) {
        s += `<rect x="${fmt(bx)}" y="${fmt(cy - bh / 2)}" width="${fmt(Math.max(2, bw * prog))}" height="${bh}" rx="3" fill="${col}" opacity="0.92"/>`;
      }
      const lblText = tk.note || (prog > 0 ? `${Math.round(prog * 100)}%` : '');
      if (lblText) {
        s += `<text x="${fmt(bx + bw + 6)}" y="${fmt(cy + 3.5)}" fill="${T.muted}" font-size="10" font-family="${T.fontMono}">${esc(lblText)}</text>`;
      }
    }
    s += '</g>';
  });

  // Today marker line
  if (today != null && Number.isFinite(Number(today))) {
    const tx = xOf(Number(today));
    s += `<line x1="${fmt(tx)}" y1="${fmt(topY - 6)}" x2="${fmt(tx)}" y2="${fmt(topY + tasks.length * rowH)}" stroke="${T.down}" stroke-width="1.6" stroke-dasharray="3 2.5"/>`;
    s += `<text x="${fmt(tx + 4)}" y="${fmt(topY + tasks.length * rowH + 12)}" fill="${T.down}" font-size="10" font-weight="700" font-family="${T.fontMono}">当前基准</text>`;
  }

  return s + '</svg>';
}

// ============================================================================
// 23. CALENDAR-HEATMAP (F02/F22) — Week x Day Daily Activity / Uptime Grid
// ============================================================================
export function renderCalendarHeatmap(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    days = [], // [{ date: '2026-01-01', value: 12, note? }]
    mode = 'sequential', // 'sequential' | 'diverging'
    width = 680
  } = spec ?? {};
  if (!Array.isArray(days) || !days.length) throw new Error('calendar-heatmap requires non-empty days');

  const parsed = days.map(d => {
    const dt = new Date(String(d.date) + (String(d.date).length <= 10 ? 'T00:00:00Z' : ''));
    return { ...d, dt, dow: dt.getUTCDay(), val: Number(d.value) || 0 };
  }).filter(d => !Number.isNaN(d.dt.getTime())).sort((a, b) => a.dt - b.dt);
  if (!parsed.length) throw new Error('calendar-heatmap requires valid ISO dates');

  const first = parsed[0].dt;
  const startSunday = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth(), first.getUTCDate() - first.getUTCDay()));
  const weekOf = dt => Math.floor((dt - startSunday) / (7 * 86400000));
  const maxWeek = Math.max(...parsed.map(p => weekOf(p.dt)), 1);

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 20;
  const padL = 34, padR = 16;
  const availW = Math.max(200, width - padL - padR);
  const gap = 2.5;
  const cell = Math.max(8, Math.min(18, (availW - maxWeek * gap) / (maxWeek + 1)));
  const gridH = 7 * (cell + gap);
  const H = topY + gridH + 30;

  const vals = parsed.map(p => p.val);
  const maxAbs = Math.max(...vals.map(Math.abs), 1);
  const maxPos = Math.max(...vals, 1);

  const fillFor = v => {
    if (mode === 'diverging') {
      const ratio = Math.min(1, Math.abs(v) / maxAbs);
      if (ratio < 0.08) return T.subtle;
      return v >= 0 ? `color-mix(in srgb, ${T.up} ${Math.round(22 + ratio * 75)}%, ${T.surface})` : `color-mix(in srgb, ${T.down} ${Math.round(22 + ratio * 75)}%, ${T.surface})`;
    }
    const ratio = Math.max(0, Math.min(1, v / maxPos));
    if (ratio <= 0.01) return T.subtle;
    return `color-mix(in srgb, ${T.accent} ${Math.round(18 + ratio * 80)}%, ${T.surface})`;
  };

  let s = svgHeader(width, H, title || '日历热力图', id, 'calendar-heatmap');
  s += header.svg;

  // Day-of-week labels
  const dowLbls = ['日', '一', '二', '三', '四', '五', '六'];
  [1, 3, 5].forEach(d => {
    s += `<text x="${padL - 6}" y="${fmt(topY + d * (cell + gap) + cell * 0.78)}" text-anchor="end" fill="${T.muted}" font-size="9.5">${dowLbls[d]}</text>`;
  });

  // Month labels
  const seenMonths = new Set();
  parsed.forEach(p => {
    const mk = `${p.dt.getUTCFullYear()}-${p.dt.getUTCMonth() + 1}`;
    if (!seenMonths.has(mk)) {
      seenMonths.add(mk);
      const wx = padL + weekOf(p.dt) * (cell + gap);
      s += `<text x="${fmt(wx)}" y="${fmt(topY - 6)}" fill="${T.muted}" font-size="10" font-family="${T.fontMono}">${p.dt.getUTCMonth() + 1}月</text>`;
    }
  });

  // Cells
  parsed.forEach(p => {
    const w = weekOf(p.dt);
    const x = padL + w * (cell + gap);
    const y = topY + p.dow * (cell + gap);
    const entityId = p.entity || p.date;
    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(p.date)}" data-ig-value="${esc(p.display ?? defaultFmt(p.val, unit))}" data-ig-detail="${esc(p.note || '')}" style="cursor:pointer">`;
    s += `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(cell)}" height="${fmt(cell)}" rx="2" fill="${fillFor(p.val)}" stroke="${T.surface}" stroke-width="0.6"/>`;
    s += '</g>';
  });

  // Compact legend
  const ly = topY + gridH + 14;
  s += `<text x="${padL}" y="${fmt(ly + 8)}" fill="${T.muted}" font-size="10">低</text>`;
  const sw = [0, 0.25, 0.5, 0.75, 1];
  sw.forEach((r, i) => {
    const v = mode === 'diverging' ? (r - 0.5) * 2 * maxAbs : r * maxPos;
    s += `<rect x="${fmt(padL + 18 + i * 14)}" y="${fmt(ly)}" width="11" height="11" rx="2" fill="${fillFor(v)}" stroke="${T.border}" stroke-width="0.5"/>`;
  });
  s += `<text x="${fmt(padL + 18 + sw.length * 14 + 4)}" y="${fmt(ly + 8)}" fill="${T.muted}" font-size="10">高 (${esc(defaultFmt(maxPos, unit))})</text>`;

  return s + '</svg>';
}

// ============================================================================
// 24. FAN-FORECAST (F03/F02) — Historical Line + Multi-Band Uncertainty Fan
// ============================================================================
export function renderFanForecast(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    categories = [], // all x labels
    actual = [],     // values for historical periods (null for future)
    forecast = [],   // [{ median, lo50, hi50, lo80, hi80, lo95, hi95 }] aligned to categories (or null for historical)
    syncGroup = '',
    width = 680, height = 260
  } = spec ?? {};
  if (!categories.length || !forecast.length) throw new Error('fan-forecast requires categories and forecast');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 18;
  const padL = 52, padR = 64, padB = 34;
  const plotW = Math.max(200, width - padL - padR);
  const plotH = Math.max(130, height - topY - padB);
  const H = topY + plotH + padB;

  const allVals = [];
  actual.forEach(v => { if (v != null && Number.isFinite(Number(v))) allVals.push(Number(v)); });
  forecast.forEach(f => {
    if (!f) return;
    for (const k of ['median', 'lo50', 'hi50', 'lo80', 'hi80', 'lo95', 'hi95']) {
      if (f[k] != null && Number.isFinite(Number(f[k]))) allVals.push(Number(f[k]));
    }
  });
  const rawMin = Math.min(...allVals);
  const rawMax = Math.max(...allVals);
  const pad = Math.max((rawMax - rawMin) * 0.12, 1);
  const yMin = rawMin >= 0 ? Math.max(0, rawMin - pad) : rawMin - pad;
  const yMax = rawMax + pad;
  const xOf = i => categories.length === 1 ? padL + plotW / 2 : padL + (i / (categories.length - 1)) * plotW;
  const yOf = v => topY + plotH - ((v - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;

  let s = svgHeader(width, H, title || '扇形预测置信区间图', id, 'fan-forecast', syncGroup ? `data-ig-sync-group="${esc(syncGroup)}"` : '');
  s += header.svg;

  // Horizontal grid
  for (let i = 0; i <= 4; i++) {
    const v = yMin + ((yMax - yMin) * i) / 4;
    const yy = yOf(v);
    s += `<line x1="${padL}" y1="${fmt(yy)}" x2="${fmt(padL + plotW)}" y2="${fmt(yy)}" stroke="${T.border}" stroke-width="0.7" opacity="0.5"/>`;
    s += `<text x="${fmt(padL - 6)}" y="${fmt(yy + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="10" font-family="${T.fontMono}">${esc(defaultFmt(v, unit))}</text>`;
  }

  // Find forecast split index
  const lastActualIdx = actual.reduce((acc, v, i) => (v != null ? i : acc), -1);
  if (lastActualIdx >= 0 && lastActualIdx < categories.length - 1) {
    const sx = xOf(lastActualIdx);
    s += `<rect x="${fmt(sx)}" y="${topY}" width="${fmt(padL + plotW - sx)}" height="${plotH}" fill="${T.subtle}" opacity="0.28"/>`;
    s += `<line x1="${fmt(sx)}" y1="${topY}" x2="${fmt(sx)}" y2="${fmt(topY + plotH)}" stroke="${T.muted}" stroke-width="1" stroke-dasharray="3 3"/>`;
    s += `<text x="${fmt(sx + 5)}" y="${fmt(topY + 12)}" fill="${T.muted}" font-size="9.5" font-weight="600">预测区间 →</text>`;
  }

  // Helper to build closed ribbon polygon from forecast band
  const drawBand = (loKey, hiKey, opacity) => {
    const upper = [], lower = [];
    categories.forEach((_, i) => {
      const f = forecast[i];
      if (f && f[loKey] != null && f[hiKey] != null) {
        upper.push([xOf(i), yOf(Number(f[hiKey]))]);
        lower.push([xOf(i), yOf(Number(f[loKey]))]);
      } else if (i === lastActualIdx && actual[i] != null) {
        upper.push([xOf(i), yOf(Number(actual[i]))]);
        lower.push([xOf(i), yOf(Number(actual[i]))]);
      }
    });
    if (upper.length < 2) return '';
    const poly = [...upper, ...lower.reverse()].map(([x, y]) => `${fmt(x)},${fmt(y)}`).join(' ');
    return `<polygon points="${poly}" fill="${T.accent}" opacity="${opacity}"/>`;
  };

  s += drawBand('lo95', 'hi95', 0.13);
  s += drawBand('lo80', 'hi80', 0.22);
  s += drawBand('lo50', 'hi50', 0.34);

  // Actual line
  const actPts = actual.map((v, i) => v != null ? [xOf(i), yOf(Number(v))] : null).filter(Boolean);
  if (actPts.length) {
    s += `<path d="${actPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(p[0])} ${fmt(p[1])}`).join(' ')}" fill="none" stroke="${T.ink}" stroke-width="2.2"/>`;
  }

  // Forecast median line
  const medPts = [];
  if (lastActualIdx >= 0 && actual[lastActualIdx] != null) medPts.push([xOf(lastActualIdx), yOf(Number(actual[lastActualIdx]))]);
  forecast.forEach((f, i) => { if (f && f.median != null) medPts.push([xOf(i), yOf(Number(f.median))]); });
  if (medPts.length >= 2) {
    s += `<path d="${medPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(p[0])} ${fmt(p[1])}`).join(' ')}" fill="none" stroke="${T.accent}" stroke-width="2.2" stroke-dasharray="5 3"/>`;
    const lastM = medPts[medPts.length - 1];
    const lastF = [...forecast].reverse().find(f => f && f.median != null);
    s += `<text x="${fmt(lastM[0] + 6)}" y="${fmt(lastM[1] + 4)}" fill="${T.accent}" font-size="10.5" font-weight="700" font-family="${T.fontMono}">${esc(defaultFmt(Number(lastF.median), unit))}</text>`;
  }

  // X labels + sync hover hit strips
  const stepN = Math.max(1, Math.ceil(categories.length / 8));
  categories.forEach((cat, i) => {
    const cx = xOf(i);
    if (i % stepN === 0 || i === categories.length - 1) {
      s += `<text x="${fmt(cx)}" y="${fmt(topY + plotH + 16)}" text-anchor="middle" fill="${T.muted}" font-size="10" font-family="${T.fontMono}">${esc(cat)}</text>`;
    }
    const f = forecast[i];
    const valStr = actual[i] != null ? `实测 ${defaultFmt(Number(actual[i]), unit)}` : (f ? `中位 ${defaultFmt(Number(f.median), unit)}` : '—');
    const detStr = f && f.lo80 != null ? `80% 区间 [${defaultFmt(Number(f.lo80), unit)}, ${defaultFmt(Number(f.hi80), unit)}]` : '';
    const hw = plotW / Math.max(1, categories.length);
    s += `<rect class="ig-sync-hit" x="${fmt(cx - hw / 2)}" y="${topY}" width="${fmt(hw)}" height="${plotH}" fill="transparent" data-ig-sync-idx="${i}" data-ig-label="${esc(cat)}" data-ig-value="${esc(valStr)}" data-ig-detail="${esc(detStr)}"/>`;
  });

  // Legend
  s += `<text x="${padL}" y="${fmt(topY - 6)}" fill="${T.muted}" font-size="10">— 历史实测 · ┄ 预测中位 · 阴影 = 50% / 80% / 95% 置信带</text>`;
  return s + '</svg>';
}

// ============================================================================
// 25. CANDLESTICK-OHLC (F18) — Financial K-Line Candlestick + Volume Strip
// ============================================================================
export function renderCandlestickOhlc(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    candles = [], // [{ date, open, high, low, close, volume? }]
    maPeriod = 0,
    width = 680, height = 280
  } = spec ?? {};
  if (!Array.isArray(candles) || !candles.length) throw new Error('candlestick-ohlc requires non-empty candles');

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 16;
  const padL = 52, padR = 20, padB = 28;
  const hasVol = candles.some(c => c.volume != null && Number(c.volume) > 0);
  const plotW = Math.max(200, width - padL - padR);
  const volH = hasVol ? 44 : 0;
  const gapY = hasVol ? 14 : 0;
  const priceH = Math.max(120, height - topY - padB - volH - gapY);
  const H = topY + priceH + gapY + volH + padB;

  const loP = Math.min(...candles.map(c => Number(c.low)));
  const hiP = Math.max(...candles.map(c => Number(c.high)));
  const padP = Math.max((hiP - loP) * 0.08, 0.5);
  const yMin = loP - padP, yMax = hiP + padP;
  const yOf = v => topY + priceH - ((v - yMin) / Math.max(1e-6, yMax - yMin)) * priceH;
  const step = plotW / candles.length;
  const bodyW = Math.max(3, Math.min(18, step * 0.62));
  const maxVol = hasVol ? Math.max(...candles.map(c => Number(c.volume) || 0), 1) : 1;

  let s = svgHeader(width, H, title || '金融K线蜡烛图', id, 'candlestick-ohlc');
  s += header.svg;

  // Price grid
  for (let i = 0; i <= 4; i++) {
    const v = yMin + ((yMax - yMin) * i) / 4;
    const yy = yOf(v);
    s += `<line x1="${padL}" y1="${fmt(yy)}" x2="${fmt(padL + plotW)}" y2="${fmt(yy)}" stroke="${T.border}" stroke-width="0.7" opacity="0.5"/>`;
    s += `<text x="${fmt(padL - 6)}" y="${fmt(yy + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="10" font-family="${T.fontMono}">${esc(defaultFmt(v, unit))}</text>`;
  }

  // Candles + volume
  const stepLbl = Math.max(1, Math.ceil(candles.length / 7));
  candles.forEach((c, i) => {
    const o = Number(c.open), h = Number(c.high), l = Number(c.low), cl = Number(c.close);
    const up = cl >= o;
    const col = up ? T.up : T.down;
    const cx = padL + i * step + step / 2;
    const topBody = yOf(Math.max(o, cl));
    const botBody = yOf(Math.min(o, cl));
    const bh = Math.max(1.5, botBody - topBody);

    s += `<g class="ig-entity-item" data-ig-entity="${esc(c.date)}" data-ig-label="${esc(c.date)}" data-ig-value="收 ${esc(defaultFmt(cl, unit))}" data-ig-detail="开 ${defaultFmt(o, '')} · 高 ${defaultFmt(h, '')} · 低 ${defaultFmt(l, '')}${c.volume != null ? ` · 量 ${defaultFmt(c.volume, '')}` : ''}" style="cursor:pointer">`;
    s += `<line x1="${fmt(cx)}" y1="${fmt(yOf(h))}" x2="${fmt(cx)}" y2="${fmt(yOf(l))}" stroke="${col}" stroke-width="1.3"/>`;
    s += `<rect x="${fmt(cx - bodyW / 2)}" y="${fmt(topBody)}" width="${fmt(bodyW)}" height="${fmt(bh)}" fill="${up ? col : col}" fill-opacity="${up ? 0.88 : 0.95}" stroke="${col}" stroke-width="0.8"/>`;

    if (hasVol) {
      const vh = ((Number(c.volume) || 0) / maxVol) * (volH - 4);
      const vy = topY + priceH + gapY + volH - vh;
      s += `<rect x="${fmt(cx - bodyW / 2)}" y="${fmt(vy)}" width="${fmt(bodyW)}" height="${fmt(Math.max(1, vh))}" fill="${col}" opacity="0.45"/>`;
    }
    if (i % stepLbl === 0 || i === candles.length - 1) {
      s += `<text x="${fmt(cx)}" y="${fmt(topY + priceH + gapY + volH + 15)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(c.date)}</text>`;
    }
    s += '</g>';
  });

  // Optional simple moving average overlay
  if (maPeriod >= 2 && candles.length >= maPeriod) {
    const maPts = [];
    for (let i = maPeriod - 1; i < candles.length; i++) {
      let sum = 0;
      for (let j = i - maPeriod + 1; j <= i; j++) sum += Number(candles[j].close);
      maPts.push([padL + i * step + step / 2, yOf(sum / maPeriod)]);
    }
    s += `<path d="${maPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(p[0])} ${fmt(p[1])}`).join(' ')}" fill="none" stroke="${T.warning}" stroke-width="1.6"/>`;
    s += `<text x="${fmt(padL + plotW)}" y="${fmt(topY - 5)}" text-anchor="end" fill="${T.warning}" font-size="10" font-weight="600" font-family="${T.fontMono}">— MA${maPeriod}</text>`;
  }

  return s + '</svg>';
}

// ============================================================================
// 26. DRAWDOWN-UNDERWATER (F18/F02) — Equity Curve + Underwater Drawdown Panel
// ============================================================================
export function renderDrawdownUnderwater(spec) {
  const {
    id = '', title = '', subtitle = '',
    categories = [], equity = [], benchmark = [],
    syncGroup = '',
    width = 680, height = 275
  } = spec ?? {};
  if (!categories.length || !equity.length) throw new Error('drawdown-underwater requires categories and equity');

  // Compute underwater drawdown (%) from running peak
  let peak = -Infinity;
  let maxDD = 0, maxDDIdx = 0;
  const dd = equity.map((v, i) => {
    const n = Number(v) || 0;
    if (n > peak) peak = n;
    const d = peak > 0 ? ((n - peak) / peak) * 100 : 0;
    if (d < maxDD) { maxDD = d; maxDDIdx = i; }
    return d;
  });

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 14;
  const padL = 50, padR = 24, padB = 28;
  const plotW = Math.max(200, width - padL - padR);
  const topH = Math.round((height - topY - padB - 24) * 0.6);
  const botH = Math.max(66, height - topY - padB - 24 - topH);
  const botY = topY + topH + 22;
  const H = botY + botH + padB;

  const eqVals = [...equity.map(Number), ...benchmark.map(Number)].filter(Number.isFinite);
  const eqMin = Math.min(...eqVals), eqMax = Math.max(...eqVals);
  const eqPad = Math.max((eqMax - eqMin) * 0.1, 0.05);
  const xOf = i => categories.length === 1 ? padL + plotW / 2 : padL + (i / (categories.length - 1)) * plotW;
  const yEq = v => topY + topH - ((v - (eqMin - eqPad)) / Math.max(1e-6, (eqMax + eqPad) - (eqMin - eqPad))) * topH;
  const ddFloor = Math.min(-5, Math.floor(maxDD / 5) * 5 - 2);
  const yDd = v => botY + (v / ddFloor) * botH;

  let s = svgHeader(width, H, title || '净值曲线与水下回撤图', id, 'drawdown-underwater', syncGroup ? `data-ig-sync-group="${esc(syncGroup)}"` : '');
  s += header.svg;

  // Top panel: Equity & Benchmark
  for (let i = 0; i <= 2; i++) {
    const v = (eqMin - eqPad) + (((eqMax + eqPad) - (eqMin - eqPad)) * i) / 2;
    const yy = yEq(v);
    s += `<line x1="${padL}" y1="${fmt(yy)}" x2="${fmt(padL + plotW)}" y2="${fmt(yy)}" stroke="${T.border}" stroke-width="0.7" opacity="0.5"/>`;
    s += `<text x="${fmt(padL - 6)}" y="${fmt(yy + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${v.toFixed(2)}</text>`;
  }
  if (benchmark.length === categories.length) {
    s += `<path d="${benchmark.map((v, i) => `${i === 0 ? 'M' : 'L'} ${fmt(xOf(i))} ${fmt(yEq(Number(v)))}`).join(' ')}" fill="none" stroke="${T.muted}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
  }
  s += `<path d="${equity.map((v, i) => `${i === 0 ? 'M' : 'L'} ${fmt(xOf(i))} ${fmt(yEq(Number(v)))}`).join(' ')}" fill="none" stroke="${T.accent}" stroke-width="2.2"/>`;
  s += `<text x="${padL}" y="${fmt(topY - 4)}" fill="${T.accent}" font-size="10" font-weight="700">净值走势${benchmark.length ? ' (虚线=基准)' : ''}</text>`;

  // Bottom panel: Underwater drawdown area
  s += `<line x1="${padL}" y1="${botY}" x2="${fmt(padL + plotW)}" y2="${botY}" stroke="${T.ink}" stroke-width="1"/>`;
  s += `<line x1="${padL}" y1="${fmt(botY + botH)}" x2="${fmt(padL + plotW)}" y2="${fmt(botY + botH)}" stroke="${T.border}" stroke-width="0.7" opacity="0.5"/>`;
  s += `<text x="${fmt(padL - 6)}" y="${fmt(botY + 3)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">0%</text>`;
  s += `<text x="${fmt(padL - 6)}" y="${fmt(botY + botH + 3)}" text-anchor="end" fill="${T.down}" font-size="9.5" font-family="${T.fontMono}">${ddFloor.toFixed(0)}%</text>`;

  const ddArea = `M ${fmt(xOf(0))} ${fmt(botY)} ` + dd.map((d, i) => `L ${fmt(xOf(i))} ${fmt(yDd(d))}`).join(' ') + ` L ${fmt(xOf(dd.length - 1))} ${fmt(botY)} Z`;
  s += `<path d="${ddArea}" fill="${T.down}" opacity="0.22"/>`;
  s += `<path d="${dd.map((d, i) => `${i === 0 ? 'M' : 'L'} ${fmt(xOf(i))} ${fmt(yDd(d))}`).join(' ')}" fill="none" stroke="${T.down}" stroke-width="1.6"/>`;

  // Max drawdown callout pin
  const mx = xOf(maxDDIdx), my = yDd(maxDD);
  s += `<circle cx="${fmt(mx)}" cy="${fmt(my)}" r="3.8" fill="${T.down}" stroke="${T.surface}" stroke-width="1.2"/>`;
  s += `<text x="${fmt(Math.min(padL + plotW - 4, Math.max(padL + 60, mx + 6)))}" y="${fmt(Math.min(botY + botH - 4, my + 4))}" fill="${T.down}" font-size="10" font-weight="700" font-family="${T.fontMono}">最大回撤 ${maxDD.toFixed(1)}%</text>`;

  // X labels + sync hit strips
  const stepLbl = Math.max(1, Math.ceil(categories.length / 7));
  categories.forEach((cat, i) => {
    const cx = xOf(i);
    if (i % stepLbl === 0 || i === categories.length - 1) {
      s += `<text x="${fmt(cx)}" y="${fmt(botY + botH + 16)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(cat)}</text>`;
    }
    const hw = plotW / Math.max(1, categories.length);
    s += `<rect class="ig-sync-hit" x="${fmt(cx - hw / 2)}" y="${topY}" width="${fmt(hw)}" height="${botY + botH - topY}" fill="transparent" data-ig-sync-idx="${i}" data-ig-label="${esc(cat)}" data-ig-value="净值 ${Number(equity[i]).toFixed(2)}" data-ig-detail="回撤 ${dd[i].toFixed(1)}%"/>`;
  });

  return s + '</svg>';
}

// ============================================================================
// 27. BOX-WHISKER (F03) — Tukey Box Plot (Q1-Q3, Median, 1.5xIQR & Outliers)
// ============================================================================
export function renderBoxWhisker(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    groups = [], // [{ name, samples: number[], role? }] or [{ name, min, q1, median, q3, max, outliers? }]
    width = 680
  } = spec ?? {};
  if (!Array.isArray(groups) || !groups.length) throw new Error('box-whisker requires non-empty groups');

  const stats = groups.map(g => {
    if (Array.isArray(g.samples) && g.samples.length) {
      const sorted = [...g.samples].map(Number).filter(Number.isFinite).sort((a, b) => a - b);
      const q1 = quantile(sorted, 0.25);
      const med = quantile(sorted, 0.5);
      const q3 = quantile(sorted, 0.75);
      const iqr = q3 - q1;
      const loFence = q1 - 1.5 * iqr;
      const hiFence = q3 + 1.5 * iqr;
      const inliers = sorted.filter(v => v >= loFence && v <= hiFence);
      const outliers = sorted.filter(v => v < loFence || v > hiFence);
      return { ...g, q1, median: med, q3, wMin: inliers[0] ?? sorted[0], wMax: inliers[inliers.length - 1] ?? sorted[sorted.length - 1], outliers };
    }
    return { ...g, wMin: Number(g.min), q1: Number(g.q1), median: Number(g.median), q3: Number(g.q3), wMax: Number(g.max), outliers: g.outliers || [] };
  });

  const allV = stats.flatMap(g => [g.wMin, g.q1, g.median, g.q3, g.wMax, ...g.outliers]);
  const rawMin = Math.min(...allV), rawMax = Math.max(...allV);
  const padV = Math.max((rawMax - rawMin) * 0.1, 1);
  const xMin = rawMin - padV, xMax = rawMax + padV;

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 12;
  const padL = 14, padR = 26, padB = 28;
  const labelW = Math.min(130, Math.max(82, Math.max(...stats.map(g => String(g.name).length)) * 12));
  const plotX = padL + labelW;
  const plotW = Math.max(200, width - plotX - padR);
  const rowH = 38;
  const H = topY + stats.length * rowH + padB;
  const xOf = v => plotX + ((v - xMin) / Math.max(1e-6, xMax - xMin)) * plotW;

  let s = svgHeader(width, H, title || '箱线分布图', id, 'box-whisker');
  s += header.svg;

  // Vertical grid ticks
  for (let i = 0; i <= 4; i++) {
    const v = xMin + ((xMax - xMin) * i) / 4;
    const xx = xOf(v);
    s += `<line x1="${fmt(xx)}" y1="${topY}" x2="${fmt(xx)}" y2="${fmt(topY + stats.length * rowH)}" stroke="${T.border}" stroke-width="0.7" opacity="0.5"/>`;
    s += `<text x="${fmt(xx)}" y="${fmt(topY + stats.length * rowH + 16)}" text-anchor="middle" fill="${T.muted}" font-size="10" font-family="${T.fontMono}">${esc(defaultFmt(v, unit))}</text>`;
  }

  stats.forEach((g, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    const col = g.role === 'risk' ? T.down : g.role === 'positive' ? T.up : T.series[idx % T.series.length];
    const entityId = g.entity || g.id || g.name;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(g.name)}" data-ig-value="中位 ${esc(defaultFmt(g.median, unit))}" data-ig-detail="IQR [${esc(defaultFmt(g.q1, unit))}, ${esc(defaultFmt(g.q3, unit))}] · 离群点 ${g.outliers.length} 个" style="cursor:pointer">`;
    s += `<text x="${fmt(plotX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11.5" font-weight="600">${esc(g.name)}</text>`;
    // Whisker line + caps
    s += `<line x1="${fmt(xOf(g.wMin))}" y1="${fmt(cy)}" x2="${fmt(xOf(g.wMax))}" y2="${fmt(cy)}" stroke="${col}" stroke-width="1.5"/>`;
    s += `<line x1="${fmt(xOf(g.wMin))}" y1="${fmt(cy - 6)}" x2="${fmt(xOf(g.wMin))}" y2="${fmt(cy + 6)}" stroke="${col}" stroke-width="1.5"/>`;
    s += `<line x1="${fmt(xOf(g.wMax))}" y1="${fmt(cy - 6)}" x2="${fmt(xOf(g.wMax))}" y2="${fmt(cy + 6)}" stroke="${col}" stroke-width="1.5"/>`;
    // IQR Box
    const bx = xOf(g.q1), bw = Math.max(3, xOf(g.q3) - bx);
    s += `<rect x="${fmt(bx)}" y="${fmt(cy - 10)}" width="${fmt(bw)}" height="20" rx="2" fill="${col}" fill-opacity="0.26" stroke="${col}" stroke-width="1.6"/>`;
    // Median tick
    s += `<line x1="${fmt(xOf(g.median))}" y1="${fmt(cy - 10)}" x2="${fmt(xOf(g.median))}" y2="${fmt(cy + 10)}" stroke="${T.ink}" stroke-width="2.4"/>`;
    // Outliers
    g.outliers.forEach(o => {
      s += `<circle cx="${fmt(xOf(o))}" cy="${fmt(cy)}" r="3.4" fill="${T.down}" stroke="${T.surface}" stroke-width="1"/>`;
    });
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 28. FOREST-CI (F24/F03) — Experiment / Meta-Analysis Forest Plot (95% CI)
// ============================================================================
export function renderForestCi(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    items = [], // [{ label, estimate, ciLow, ciHigh, weight?, pooled?, role? }]
    nullValue = 0, nullLabel = '零效应线',
    width = 680
  } = spec ?? {};
  if (!Array.isArray(items) || !items.length) throw new Error('forest-ci requires non-empty items');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 18;
  const compact = width < 440;
  const padL = 12, padR = compact ? 104 : 122, padB = 28;
  const labelW = Math.min(compact ? 84 : 156, Math.max(compact ? 68 : 96, Math.max(...items.map(i => String(i.label).length)) * (compact ? 10 : 11)));
  const plotX = padL + labelW;
  const plotW = Math.max(76, width - plotX - padR);
  const rowH = 30;
  const H = topY + items.length * rowH + padB;

  const allV = [nullValue, ...items.flatMap(i => [Number(i.ciLow), Number(i.estimate), Number(i.ciHigh)])].filter(Number.isFinite);
  const lo = Math.min(...allV), hi = Math.max(...allV);
  const pad = Math.max((hi - lo) * 0.14, 0.2);
  const xMin = lo - pad, xMax = hi + pad;
  const xOf = v => plotX + ((v - xMin) / Math.max(1e-6, xMax - xMin)) * plotW;

  let s = svgHeader(width, H, title || '实验效应森林图', id, 'forest-ci');
  s += header.svg;

  // Null reference vertical line
  const nx = xOf(nullValue);
  s += `<line x1="${fmt(nx)}" y1="${fmt(topY - 4)}" x2="${fmt(nx)}" y2="${fmt(topY + items.length * rowH)}" stroke="${T.ink}" stroke-width="1.3" stroke-dasharray="4 3"/>`;
  s += `<text x="${fmt(nx)}" y="${fmt(topY - 8)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(nullLabel)} (${nullValue})</text>`;

  // X ticks
  for (let i = 0; i <= 4; i++) {
    const v = xMin + ((xMax - xMin) * i) / 4;
    const xx = xOf(v);
    s += `<text x="${fmt(xx)}" y="${fmt(topY + items.length * rowH + 16)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${v.toFixed(1)}${esc(unit)}</text>`;
  }

  const maxW = Math.max(...items.map(i => Number(i.weight) || 1), 1);
  items.forEach((it, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    const est = Number(it.estimate), cLo = Number(it.ciLow), cHi = Number(it.ciHigh);
    const sigPos = cLo > nullValue;
    const sigNeg = cHi < nullValue;
    const col = it.role === 'risk' ? T.down : sigPos ? T.up : sigNeg ? T.down : T.muted;
    const entityId = it.entity || it.id || it.label;

    if (it.pooled) {
      s += `<line x1="${padL}" y1="${fmt(topY + idx * rowH)}" x2="${fmt(width - 14)}" y2="${fmt(topY + idx * rowH)}" stroke="${T.border}" stroke-width="1"/>`;
    }

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(it.label)}" data-ig-value="${est.toFixed(2)}${esc(unit)}" data-ig-detail="95% CI [${cLo.toFixed(2)}, ${cHi.toFixed(2)}]${sigPos || sigNeg ? ' · 统计显著' : ' · 跨零不显著'}" style="cursor:pointer">`;
    s += `<text x="${fmt(plotX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11.5" font-weight="${it.pooled ? 700 : 600}">${esc(it.label)}</text>`;

    if (it.pooled) {
      const mx = xOf(est), lx = xOf(cLo), rx = xOf(cHi);
      s += `<polygon points="${fmt(lx)},${fmt(cy)} ${fmt(mx)},${fmt(cy - 7)} ${fmt(rx)},${fmt(cy)} ${fmt(mx)},${fmt(cy + 7)}" fill="${col}" opacity="0.88"/>`;
    } else {
      s += `<line x1="${fmt(xOf(cLo))}" y1="${fmt(cy)}" x2="${fmt(xOf(cHi))}" y2="${fmt(cy)}" stroke="${col}" stroke-width="1.8"/>`;
      s += `<line x1="${fmt(xOf(cLo))}" y1="${fmt(cy - 4)}" x2="${fmt(xOf(cLo))}" y2="${fmt(cy + 4)}" stroke="${col}" stroke-width="1.5"/>`;
      s += `<line x1="${fmt(xOf(cHi))}" y1="${fmt(cy - 4)}" x2="${fmt(xOf(cHi))}" y2="${fmt(cy + 4)}" stroke="${col}" stroke-width="1.5"/>`;
      const sz = 5 + (Math.sqrt((Number(it.weight) || 1) / maxW)) * 6;
      s += `<rect x="${fmt(xOf(est) - sz / 2)}" y="${fmt(cy - sz / 2)}" width="${fmt(sz)}" height="${fmt(sz)}" fill="${col}" stroke="${T.surface}" stroke-width="1"/>`;
    }
    s += `<text x="${fmt(plotX + plotW + 6)}" y="${fmt(cy + 3.5)}" fill="${col}" font-size="${compact ? 9.2 : 10}" font-weight="${it.pooled ? 700 : 600}" font-family="${T.fontMono}">${est >= 0 && nullValue === 0 ? '+' : ''}${est.toFixed(1)} [${cLo.toFixed(1)},${cHi.toFixed(1)}]</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 29. CONTROL-SPC (F24/F22) — Statistical Process Control (+/-2σ, +/-3σ)
// ============================================================================
export function renderControlSpc(spec) {
  const {
    id = '', title = '', subtitle = '', unit = '',
    categories = [], values = [],
    cl = null, ucl = null, lcl = null,
    syncGroup = '',
    width = 680, height = 255
  } = spec ?? {};
  if (!values.length) throw new Error('control-spc requires non-empty values');

  const nums = values.map(Number);
  const mean = cl != null ? Number(cl) : nums.reduce((a, b) => a + b, 0) / nums.length;
  const sd = Math.sqrt(nums.reduce((a, b) => a + (b - mean) ** 2, 0) / Math.max(1, nums.length - 1)) || 1;
  const upper = ucl != null ? Number(ucl) : mean + 3 * sd;
  const lower = lcl != null ? Number(lcl) : mean - 3 * sd;
  const warnHi = mean + ((upper - mean) * 2) / 3;
  const warnLo = mean - ((mean - lower) * 2) / 3;

  const header = titleBlock(title, subtitle, 14, 22);
  const topY = header.y + 14;
  const padL = 50, padR = 64, padB = 30;
  const plotW = Math.max(200, width - padL - padR);
  const plotH = Math.max(125, height - topY - padB);
  const H = topY + plotH + padB;

  const yMin = Math.min(lower, ...nums) - (upper - lower) * 0.1;
  const yMax = Math.max(upper, ...nums) + (upper - lower) * 0.1;
  const xOf = i => nums.length === 1 ? padL + plotW / 2 : padL + (i / (nums.length - 1)) * plotW;
  const yOf = v => topY + plotH - ((v - yMin) / Math.max(1e-6, yMax - yMin)) * plotH;

  let s = svgHeader(width, H, title || 'SPC过程统计控制图', id, 'control-spc', syncGroup ? `data-ig-sync-group="${esc(syncGroup)}"` : '');
  s += header.svg;

  // ±2σ and ±3σ zones
  s += `<rect x="${padL}" y="${fmt(yOf(upper))}" width="${fmt(plotW)}" height="${fmt(yOf(lower) - yOf(upper))}" fill="${T.subtle}" opacity="0.35"/>`;
  s += `<rect x="${padL}" y="${fmt(yOf(warnHi))}" width="${fmt(plotW)}" height="${fmt(yOf(warnLo) - yOf(warnHi))}" fill="${T.up}" opacity="0.06"/>`;

  // Control lines
  const drawRule = (v, lbl, col, dash = '') => {
    const yy = yOf(v);
    s += `<line x1="${padL}" y1="${fmt(yy)}" x2="${fmt(padL + plotW)}" y2="${fmt(yy)}" stroke="${col}" stroke-width="1.2"${dash ? ` stroke-dasharray="${dash}"` : ''}/>`;
    s += `<text x="${fmt(padL + plotW + 6)}" y="${fmt(yy + 3.5)}" fill="${col}" font-size="9.5" font-weight="700" font-family="${T.fontMono}">${lbl} ${defaultFmt(v, unit)}</text>`;
  };
  drawRule(upper, 'UCL', T.down, '4 3');
  drawRule(mean, 'CL', T.ink);
  drawRule(lower, 'LCL', T.down, '4 3');

  // Series line
  s += `<path d="${nums.map((v, i) => `${i === 0 ? 'M' : 'L'} ${fmt(xOf(i))} ${fmt(yOf(v))}`).join(' ')}" fill="none" stroke="${T.accent}" stroke-width="1.8"/>`;

  // Points + automatic out-of-control flags
  const stepLbl = Math.max(1, Math.ceil(nums.length / 8));
  nums.forEach((v, i) => {
    const cx = xOf(i), cy = yOf(v);
    const ooc = v > upper || v < lower;
    const warn = !ooc && (v > warnHi || v < warnLo);
    const col = ooc ? T.down : warn ? T.warning : T.accent;
    const cat = categories[i] ?? `#${i + 1}`;

    s += `<g class="ig-entity-item" data-ig-entity="${esc(cat)}" data-ig-label="${esc(cat)}" data-ig-value="${esc(defaultFmt(v, unit))}" data-ig-detail="${ooc ? '越界失控 (>3σ)' : warn ? '警戒区 (>2σ)' : '受控正常'}" style="cursor:pointer">`;
    s += `<circle cx="${fmt(cx)}" cy="${fmt(cy)}" r="${ooc ? 4.8 : 3.2}" fill="${col}" stroke="${T.surface}" stroke-width="1.2"/>`;
    if (ooc) {
      s += `<text x="${fmt(cx)}" y="${fmt(cy - 8)}" text-anchor="middle" fill="${T.down}" font-size="9.5" font-weight="700" font-family="${T.fontMono}">${esc(defaultFmt(v, unit))}</text>`;
    }
    if (i % stepLbl === 0 || i === nums.length - 1) {
      s += `<text x="${fmt(cx)}" y="${fmt(topY + plotH + 16)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(cat)}</text>`;
    }
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 30. ROC-CURVE (F24) — Multi-Model Discrimination Curve (TPR vs FPR + AUC)
// ============================================================================
export function renderRocCurve(spec) {
  const {
    id = '', title = '', subtitle = '',
    models = [], // [{ name, auc?, points: [[fpr, tpr], ...], highlight?, role? }]
    width = 360, height = 310
  } = spec ?? {};
  if (!Array.isArray(models) || !models.length) throw new Error('roc-curve requires non-empty models');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 54, padR = 20, padB = 38;
  const side = Math.max(150, Math.min(width - padL - padR, height - topY - padB));
  const H = topY + side + padB;
  const xOf = v => padL + Math.max(0, Math.min(1, Number(v))) * side;
  const yOf = v => topY + side - Math.max(0, Math.min(1, Number(v))) * side;

  // Compute trapezoidal AUC if omitted
  const calcAuc = pts => {
    const sPts = [...pts].sort((a, b) => a[0] - b[0]);
    let area = 0;
    for (let i = 1; i < sPts.length; i++) {
      area += (sPts[i][0] - sPts[i - 1][0]) * (sPts[i][1] + sPts[i - 1][1]) / 2;
    }
    return area;
  };

  let s = svgHeader(width, H, title || 'ROC 模型区分度曲线', id, 'roc-curve');
  s += header.svg;

  // Square plot frame + grid
  s += `<rect x="${padL}" y="${topY}" width="${fmt(side)}" height="${fmt(side)}" fill="${T.surface}" stroke="${T.border}" stroke-width="1"/>`;
  for (const t of [0.25, 0.5, 0.75, 1.0]) {
    const xx = xOf(t), yy = yOf(t);
    s += `<line x1="${fmt(xx)}" y1="${topY}" x2="${fmt(xx)}" y2="${fmt(topY + side)}" stroke="${T.border}" stroke-width="0.6" opacity="0.45"/>`;
    s += `<line x1="${padL}" y1="${fmt(yy)}" x2="${fmt(padL + side)}" y2="${fmt(yy)}" stroke="${T.border}" stroke-width="0.6" opacity="0.45"/>`;
    s += `<text x="${fmt(xx)}" y="${fmt(topY + side + 14)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${t.toFixed(2)}</text>`;
    s += `<text x="${fmt(padL - 6)}" y="${fmt(yy + 3.5)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${t.toFixed(2)}</text>`;
  }
  s += `<text x="${fmt(padL + side / 2)}" y="${fmt(topY + side + 30)}" text-anchor="middle" fill="${T.muted}" font-size="10">False Positive Rate (FPR) →</text>`;
  s += `<text x="14" y="${fmt(topY + side / 2)}" text-anchor="middle" fill="${T.muted}" font-size="10" transform="rotate(-90 14 ${fmt(topY + side / 2)})">True Positive Rate (TPR) ↑</text>`;

  // Random chance diagonal
  s += `<line x1="${padL}" y1="${fmt(topY + side)}" x2="${fmt(padL + side)}" y2="${topY}" stroke="${T.muted}" stroke-width="1.1" stroke-dasharray="4 3"/>`;

  // Models
  models.forEach((m, idx) => {
    const pts = (m.points || []).map(p => [Number(p[0]), Number(p[1])]).sort((a, b) => a[0] - b[0]);
    if (!pts.length) return;
    const auc = m.auc != null ? Number(m.auc) : calcAuc(pts);
    const col = m.role === 'risk' ? T.down : m.highlight ? T.accent : T.series[idx % T.series.length];
    const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${fmt(xOf(p[0]))} ${fmt(yOf(p[1]))}`).join(' ');
    const entityId = m.entity || m.id || m.name;

    // Best Youden J point (max tpr - fpr)
    let best = pts[0];
    for (const p of pts) { if (p[1] - p[0] > best[1] - best[0]) best = p; }

    s += `<g class="ig-entity-item" data-ig-entity="${esc(entityId)}" data-ig-label="${esc(m.name)}" data-ig-value="AUC ${auc.toFixed(3)}" data-ig-detail="最优工作点 FPR ${best[0].toFixed(2)} / TPR ${best[1].toFixed(2)}" style="cursor:pointer">`;
    if (m.highlight || idx === 0) {
      const areaD = d + ` L ${fmt(xOf(1))} ${fmt(yOf(0))} L ${fmt(xOf(0))} ${fmt(yOf(0))} Z`;
      s += `<path d="${areaD}" fill="${col}" opacity="0.08"/>`;
    }
    s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${m.highlight || idx === 0 ? 2.4 : 1.7}"/>`;
    s += `<circle cx="${fmt(xOf(best[0]))}" cy="${fmt(yOf(best[1]))}" r="3.6" fill="${col}" stroke="${T.surface}" stroke-width="1.2"/>`;
    // Legend entry inside lower-right corner
    const ly = topY + side - 12 - (models.length - 1 - idx) * 16;
    s += `<line x1="${fmt(padL + side - 128)}" y1="${fmt(ly - 3)}" x2="${fmt(padL + side - 114)}" y2="${fmt(ly - 3)}" stroke="${col}" stroke-width="2.2"/>`;
    s += `<text x="${fmt(padL + side - 110)}" y="${fmt(ly)}" fill="${T.ink}" font-size="10" font-weight="${m.highlight || idx === 0 ? 700 : 500}" font-family="${T.fontMono}">${esc(m.name)} (${auc.toFixed(2)})</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

export const ANALYTICAL_CHART_RENDERERS = {
  'pareto-curve': renderParetoCurve,
  'gantt-timeline': renderGanttTimeline,
  'calendar-heatmap': renderCalendarHeatmap,
  'fan-forecast': renderFanForecast,
  'candlestick-ohlc': renderCandlestickOhlc,
  'drawdown-underwater': renderDrawdownUnderwater,
  'box-whisker': renderBoxWhisker,
  'forest-ci': renderForestCi,
  'control-spc': renderControlSpc,
  'roc-curve': renderRocCurve
};
