// Route A1 Specialized Domain Chart Kit (#61-#70)
// Closes remaining catalog families F10, F13, F16, F17, F21:
// 61. sequence-diagram  (F13) — UML interaction sequence diagram (lifelines, arrows, return dashes)
// 62. dependency-matrix (F13) — Design Structure Matrix (DSM) with circular dependency alerts
// 63. volcano-plot      (F17) — Differential expression volcano plot (log2FC vs -log10 p-value)
// 64. manhattan-plot    (F17) — GWAS chromosome-colored Manhattan plot + significance threshold
// 65. genome-tracks     (F17) — Multi-track genome browser (exons/introns + coverage + variants)
// 66. audio-waveform    (F21) — Symmetric audio amplitude envelope + highlighted region
// 67. spectrogram-grid  (F21) — Time x Frequency energy spectrogram matrix
// 68. vital-ecg-strip   (F16) — Medical ECG / physiological waveform strip on clinical grid
// 69. clinical-range    (F16) — Clinical lab biomarker reference bands + patient readout
// 70. tolerance-stack   (F10) — Engineering dimensional tolerance stack-up vs allowed limit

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
// 61. SEQUENCE-DIAGRAM (F13) — UML Interaction Sequence Diagram
// ============================================================================
export function renderSequenceDiagram(spec) {
  const {
    id = '', title = '', subtitle = '',
    actors = [], // ['Client', 'Gateway', ...] or [{ id, label }]
    messages = [], // [{ from, to, label, kind?: 'sync'|'return'|'async', note?, role? }]
    width = 680
  } = spec ?? {};
  if (actors.length < 2 || !messages.length) throw new Error('sequence-diagram requires >=2 actors and messages');

  const norm = actors.map(a => typeof a === 'string' ? { id: a, label: a } : { id: a.id || a.label, label: a.label || a.id });
  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const boxH = 26, rowH = 32;
  const padX = 58;
  const plotW = Math.max(200, width - padX * 2);
  const xOf = idx => norm.length === 1 ? width / 2 : padX + (idx / (norm.length - 1)) * plotW;
  const byId = new Map(norm.map((a, i) => [a.id, { ...a, x: xOf(i) }]));
  const bodyTop = topY + boxH + 14;
  const bodyBot = bodyTop + messages.length * rowH + 12;
  const H = bodyBot + 16;

  let s = svgHeader(width, H, title || 'UML 时序交互图', id, 'sequence-diagram');
  s += header.svg;

  // Actor header boxes & lifelines
  const boxW = Math.min(108, Math.max(66, plotW / norm.length - 14));
  norm.forEach((a, i) => {
    const cx = xOf(i);
    s += `<line x1="${fmt(cx)}" y1="${fmt(topY + boxH)}" x2="${fmt(cx)}" y2="${fmt(bodyBot)}" stroke="${T.border}" stroke-width="1.2" stroke-dasharray="4 3"/>`;
    s += `<rect x="${fmt(cx - boxW / 2)}" y="${fmt(topY)}" width="${fmt(boxW)}" height="${boxH}" rx="4" fill="${T.surface}" stroke="${T.ink}" stroke-width="1.2"/>`;
    s += `<text x="${fmt(cx)}" y="${fmt(topY + 17)}" text-anchor="middle" fill="${T.ink}" font-size="10.5" font-weight="700">${esc(a.label)}</text>`;
  });

  // Messages
  messages.forEach((m, idx) => {
    const a = byId.get(m.from), b = byId.get(m.to);
    if (!a || !b) return;
    const y = bodyTop + idx * rowH + rowH / 2;
    const isRet = m.kind === 'return';
    const col = m.role === 'risk' ? T.down : isRet ? T.muted : T.accent;
    const dir = b.x >= a.x ? 1 : -1;
    const x1 = a.x, x2 = b.x - dir * 5;
    const midX = (a.x + b.x) / 2;

    s += `<g class="ig-entity-item" data-ig-entity="msg-${idx}" data-ig-label="${esc(a.label)} → ${esc(b.label)}" data-ig-value="${esc(m.label)}" data-ig-detail="${esc(m.note || (isRet ? '响应返回' : '调用请求'))}" style="cursor:pointer">`;
    s += `<line x1="${fmt(x1)}" y1="${fmt(y)}" x2="${fmt(x2)}" y2="${fmt(y)}" stroke="${col}" stroke-width="1.5"${isRet ? ' stroke-dasharray="4 3"' : ''}/>`;
    // Arrowhead
    s += `<polygon points="${fmt(b.x)},${fmt(y)} ${fmt(b.x - dir * 7)},${fmt(y - 3.8)} ${fmt(b.x - dir * 7)},${fmt(y + 3.8)}" fill="${col}"/>`;
    s += `<text x="${fmt(midX)}" y="${fmt(y - 6)}" text-anchor="middle" fill="${col}" font-size="9.8" font-weight="${isRet ? 500 : 600}" font-family="${T.fontMono}">${idx + 1}. ${esc(m.label)}${m.note ? ` (${esc(m.note)})` : ''}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 62. DEPENDENCY-MATRIX (F13) — Design Structure Matrix (DSM)
// ============================================================================
export function renderDependencyMatrix(spec) {
  const {
    id = '', title = '', subtitle = '',
    modules = [], // ['API', 'Auth', 'Order', ...]
    matrix = [],  // matrix[row][col] > 0 means row depends on col
    width = 360
  } = spec ?? {};
  if (!modules.length || !matrix.length) throw new Error('dependency-matrix requires modules and matrix');

  const n = modules.length;
  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 30;
  const padL = 74, padR = 16, padB = 26;
  const cell = Math.max(24, Math.min(44, Math.floor((width - padL - padR) / n)));
  const gridW = cell * n;
  const H = topY + gridW + padB;
  const maxW = Math.max(...matrix.flat().map(v => Number(v) || 0), 1);

  let s = svgHeader(width, H, title || '模块依赖矩阵 (DSM)', id, 'dependency-matrix');
  s += header.svg;

  modules.forEach((m, i) => {
    s += `<text x="${fmt(padL + i * cell + cell / 2)}" y="${fmt(topY - 7)}" text-anchor="middle" fill="${T.ink}" font-size="9.5" font-weight="600">${esc(String(m).slice(0, 5))}</text>`;
    s += `<text x="${fmt(padL - 7)}" y="${fmt(topY + i * cell + cell / 2 + 3.5)}" text-anchor="end" fill="${T.ink}" font-size="9.5" font-weight="600">${esc(m)}</text>`;
  });

  let cycles = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const x = padL + j * cell, y = topY + i * cell;
      const v = Number(matrix[i]?.[j]) || 0;
      const rev = Number(matrix[j]?.[i]) || 0;
      const isDiag = i === j;
      const isCycle = !isDiag && v > 0 && rev > 0;
      if (isCycle && i < j) cycles++;
      const fill = isDiag ? T.subtle : (v > 0 ? (isCycle ? T.down : T.accent) : T.surface);
      const op = isDiag ? 0.65 : (v > 0 ? (0.3 + 0.68 * (v / maxW)).toFixed(2) : '1');
      s += `<g class="ig-entity-item" data-ig-entity="dsm-${i}-${j}" data-ig-label="${esc(modules[i])} → ${esc(modules[j])}" data-ig-value="${isDiag ? '自身' : v > 0 ? `依赖权重 ${v}` : '无依赖'}" data-ig-detail="${isCycle ? '双向循环依赖警告' : ''}" style="cursor:pointer">`;
      s += `<rect x="${fmt(x)}" y="${fmt(y)}" width="${fmt(cell - 2)}" height="${fmt(cell - 2)}" rx="2" fill="${fill}" fill-opacity="${op}" stroke="${T.border}" stroke-width="0.6"/>`;
      if (!isDiag && v > 0 && cell >= 26) {
        s += `<text x="${fmt(x + cell / 2 - 1)}" y="${fmt(y + cell / 2 + 3.5)}" text-anchor="middle" fill="#ffffff" font-size="9.5" font-weight="700" font-family="${T.fontMono}">${v}</text>`;
      }
      s += '</g>';
    }
  }
  s += `<text x="${padL}" y="${fmt(topY + gridW + 16)}" fill="${cycles > 0 ? T.down : T.muted}" font-size="9.5" font-weight="600">${cycles > 0 ? `⚠ 检出 ${cycles} 对双向循环依赖（标红）` : '✓ 无循环依赖'}</text>`;
  return s + '</svg>';
}

// ============================================================================
// 63. VOLCANO-PLOT (F17) — Differential Expression Volcano Plot
// ============================================================================
export function renderVolcanoPlot(spec) {
  const {
    id = '', title = '', subtitle = '',
    points = [], // [{ label, log2fc, negLog10p }]
    fcThreshold = 1.0, pThreshold = 1.3, // -log10(0.05) ≈ 1.3
    width = 360, height = 270
  } = spec ?? {};
  if (!Array.isArray(points) || !points.length) throw new Error('volcano-plot requires non-empty points');

  const fcs = points.map(p => Number(p.log2fc)), ps = points.map(p => Number(p.negLog10p));
  const maxFc = Math.max(fcThreshold + 1, ...fcs.map(Math.abs)) * 1.12;
  const maxP = Math.max(pThreshold + 1, ...ps) * 1.12;

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 42, padR = 16, padB = 34;
  const plotW = Math.max(160, width - padL - padR);
  const plotH = Math.max(125, height - topY - padB);
  const H = topY + plotH + padB;
  const xOf = v => padL + ((v + maxFc) / (2 * maxFc)) * plotW;
  const yOf = v => topY + plotH - (Math.max(0, v) / maxP) * plotH;

  let s = svgHeader(width, H, title || '差异表达火山图', id, 'volcano-plot');
  s += header.svg;

  s += `<rect x="${padL}" y="${topY}" width="${fmt(plotW)}" height="${fmt(plotH)}" fill="${T.surface}" stroke="${T.border}" stroke-width="0.9"/>`;
  // Threshold lines
  s += `<line x1="${padL}" y1="${fmt(yOf(pThreshold))}" x2="${fmt(padL + plotW)}" y2="${fmt(yOf(pThreshold))}" stroke="${T.muted}" stroke-width="1" stroke-dasharray="3 3"/>`;
  s += `<line x1="${fmt(xOf(-fcThreshold))}" y1="${topY}" x2="${fmt(xOf(-fcThreshold))}" y2="${fmt(topY + plotH)}" stroke="${T.muted}" stroke-width="1" stroke-dasharray="3 3"/>`;
  s += `<line x1="${fmt(xOf(fcThreshold))}" y1="${topY}" x2="${fmt(xOf(fcThreshold))}" y2="${fmt(topY + plotH)}" stroke="${T.muted}" stroke-width="1" stroke-dasharray="3 3"/>`;

  points.forEach((p, idx) => {
    const fc = Number(p.log2fc), lp = Number(p.negLog10p);
    const sigUp = fc >= fcThreshold && lp >= pThreshold;
    const sigDn = fc <= -fcThreshold && lp >= pThreshold;
    const col = sigUp ? T.down : sigDn ? T.accent : T.muted;
    const px = xOf(fc), py = yOf(lp);
    s += `<g class="ig-entity-item" data-ig-entity="${esc(p.label || `g${idx}`)}" data-ig-label="${esc(p.label || `Gene ${idx}`)}" data-ig-value="log2FC ${fc.toFixed(2)}" data-ig-detail="-log10(p) ${lp.toFixed(2)} · ${sigUp ? '显著上调' : sigDn ? '显著下调' : '不显著'}" style="cursor:pointer">`;
    s += `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="${sigUp || sigDn ? 3.8 : 2.6}" fill="${col}" fill-opacity="${sigUp || sigDn ? 0.88 : 0.45}"/>`;
    if (p.highlight && p.label) {
      s += `<text x="${fmt(px + (fc >= 0 ? -5 : 5))}" y="${fmt(py - 5)}" text-anchor="${fc >= 0 ? 'end' : 'start'}" fill="${col}" font-size="9" font-weight="700" font-family="${T.fontMono}">${esc(p.label)}</text>`;
    }
    s += '</g>';
  });

  s += `<text x="${fmt(padL + plotW / 2)}" y="${fmt(topY + plotH + 24)}" text-anchor="middle" fill="${T.muted}" font-size="9.5">log2(Fold Change)</text>`;
  s += `<text x="14" y="${fmt(topY + plotH / 2)}" text-anchor="middle" fill="${T.muted}" font-size="9.5" transform="rotate(-90 14 ${fmt(topY + plotH / 2)})">-log10(p)</text>`;
  return s + '</svg>';
}

// ============================================================================
// 64. MANHATTAN-PLOT (F17) — GWAS Chromosome Manhattan Plot
// ============================================================================
export function renderManhattanPlot(spec) {
  const {
    id = '', title = '', subtitle = '',
    points = [], // [{ chr, pos, negLog10p, label? }]
    threshold = 7.3, // genome-wide significance (-log10 5e-8)
    width = 680, height = 240
  } = spec ?? {};
  if (!Array.isArray(points) || !points.length) throw new Error('manhattan-plot requires non-empty points');

  const chrs = [...new Set(points.map(p => String(p.chr)))];
  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 44, padR = 18, padB = 30;
  const plotW = Math.max(200, width - padL - padR);
  const plotH = Math.max(115, height - topY - padB);
  const H = topY + plotH + padB;

  const maxP = Math.max(threshold + 1.5, ...points.map(p => Number(p.negLog10p) || 0)) * 1.08;
  const yOf = v => topY + plotH - (Math.max(0, v) / maxP) * plotH;
  const chrW = plotW / Math.max(1, chrs.length);

  let s = svgHeader(width, H, title || 'GWAS 曼哈顿图', id, 'manhattan-plot');
  s += header.svg;

  s += `<line x1="${padL}" y1="${fmt(topY + plotH)}" x2="${fmt(padL + plotW)}" y2="${fmt(topY + plotH)}" stroke="${T.border}" stroke-width="1"/>`;
  s += `<line x1="${padL}" y1="${fmt(yOf(threshold))}" x2="${fmt(padL + plotW)}" y2="${fmt(yOf(threshold))}" stroke="${T.down}" stroke-width="1.1" stroke-dasharray="4 3"/>`;
  s += `<text x="${fmt(padL + plotW - 4)}" y="${fmt(yOf(threshold) - 4)}" text-anchor="end" fill="${T.down}" font-size="9" font-weight="700" font-family="${T.fontMono}">显著阈值 ${threshold}</text>`;

  chrs.forEach((chr, ci) => {
    const cx0 = padL + ci * chrW;
    s += `<text x="${fmt(cx0 + chrW / 2)}" y="${fmt(topY + plotH + 15)}" text-anchor="middle" fill="${T.muted}" font-size="9" font-family="${T.fontMono}">${esc(chr)}</text>`;
    const sub = points.filter(p => String(p.chr) === chr);
    const maxPos = Math.max(...sub.map(p => Number(p.pos) || 1), 1);
    const baseCol = ci % 2 === 0 ? T.series[0] : T.series[2];
    sub.forEach((p, idx) => {
      const lp = Number(p.negLog10p) || 0;
      const sig = lp >= threshold;
      const px = cx0 + 4 + ((Number(p.pos) || idx) / maxPos) * Math.max(4, chrW - 8);
      const py = yOf(lp);
      const col = sig ? T.down : baseCol;
      s += `<g class="ig-entity-item" data-ig-entity="${esc(p.label || `${chr}-${idx}`)}" data-ig-label="${esc(p.label || `Chr${chr}:${p.pos}`)}" data-ig-value="-log10(p) ${lp.toFixed(2)}" data-ig-detail="${sig ? '全基因组显著位点' : `染色体 ${chr}`}" style="cursor:pointer">`;
      s += `<circle cx="${fmt(px)}" cy="${fmt(py)}" r="${sig ? 3.8 : 2.3}" fill="${col}" fill-opacity="${sig ? 0.95 : 0.72}"/>`;
      if (sig && p.label) {
        s += `<text x="${fmt(px)}" y="${fmt(py - 6)}" text-anchor="middle" fill="${T.down}" font-size="9" font-weight="700" font-family="${T.fontMono}">${esc(p.label)}</text>`;
      }
      s += '</g>';
    });
  });

  return s + '</svg>';
}

// ============================================================================
// 65. GENOME-TRACKS (F17) — Multi-Track Genome Browser View
// ============================================================================
export function renderGenomeTracks(spec) {
  const {
    id = '', title = '', subtitle = '',
    region = { start: 0, end: 1000, label: 'chr1:1–1000' },
    coverage = [], // number[] along region
    exons = [],    // [{ start, end, label? }]
    variants = [], // [{ pos, label, role? }]
    width = 680
  } = spec ?? {};
  const span = Math.max(1, Number(region.end) - Number(region.start));
  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 12;
  const padL = 74, padR = 18;
  const plotW = Math.max(200, width - padL - padR);
  const xOf = pos => padL + ((Number(pos) - Number(region.start)) / span) * plotW;

  const covH = 54, geneY = topY + covH + 22, varY = geneY + 34;
  const H = varY + 26;

  let s = svgHeader(width, H, title || '基因组多轨道注释图', id, 'genome-tracks');
  s += header.svg;

  // Track 1: Read coverage bars
  s += `<text x="${fmt(padL - 8)}" y="${fmt(topY + covH / 2)}" text-anchor="end" fill="${T.muted}" font-size="10" font-weight="600">覆盖深度</text>`;
  const maxC = Math.max(...coverage.map(Number), 1);
  if (coverage.length) {
    const bw = plotW / coverage.length;
    coverage.forEach((v, i) => {
      const h = (Math.max(0, Number(v)) / maxC) * covH;
      s += `<rect x="${fmt(padL + i * bw)}" y="${fmt(topY + covH - h)}" width="${fmt(Math.max(1, bw - 0.6))}" height="${fmt(h)}" fill="${T.series[1]}" opacity="0.72"/>`;
    });
  }
  s += `<line x1="${padL}" y1="${fmt(topY + covH)}" x2="${fmt(padL + plotW)}" y2="${fmt(topY + covH)}" stroke="${T.border}" stroke-width="0.9"/>`;

  // Track 2: Gene Exons/Introns
  s += `<text x="${fmt(padL - 8)}" y="${fmt(geneY + 4)}" text-anchor="end" fill="${T.muted}" font-size="10" font-weight="600">外显子结构</text>`;
  s += `<line x1="${padL}" y1="${fmt(geneY)}" x2="${fmt(padL + plotW)}" y2="${fmt(geneY)}" stroke="${T.accent}" stroke-width="1.6"/>`;
  exons.forEach((ex, i) => {
    const x0 = xOf(ex.start), w = Math.max(4, xOf(ex.end) - x0);
    s += `<rect class="ig-entity-item" x="${fmt(x0)}" y="${fmt(geneY - 7)}" width="${fmt(w)}" height="14" rx="2" fill="${T.accent}" data-ig-entity="exon-${i}" data-ig-label="${esc(ex.label || `Exon ${i + 1}`)}" data-ig-value="${ex.start}–${ex.end}" data-ig-detail="外显子区间" style="cursor:pointer"/>`;
  });

  // Track 3: Variants
  s += `<text x="${fmt(padL - 8)}" y="${fmt(varY + 4)}" text-anchor="end" fill="${T.muted}" font-size="10" font-weight="600">变异位点</text>`;
  s += `<line x1="${padL}" y1="${fmt(varY)}" x2="${fmt(padL + plotW)}" y2="${fmt(varY)}" stroke="${T.border}" stroke-width="0.8"/>`;
  variants.forEach((v, i) => {
    const vx = xOf(v.pos);
    const col = v.role === 'risk' ? T.down : T.warning;
    s += `<g class="ig-entity-item" data-ig-entity="var-${i}" data-ig-label="${esc(v.label || `SNP@${v.pos}`)}" data-ig-value="pos ${v.pos}" data-ig-detail="变异位点" style="cursor:pointer">`;
    s += `<polygon points="${fmt(vx)},${fmt(varY - 6)} ${fmt(vx + 5)},${fmt(varY)} ${fmt(vx)},${fmt(varY + 6)} ${fmt(vx - 5)},${fmt(varY)}" fill="${col}"/>`;
    if (v.label) s += `<text x="${fmt(vx + 7)}" y="${fmt(varY + 3.5)}" fill="${col}" font-size="9" font-weight="700" font-family="${T.fontMono}">${esc(v.label)}</text>`;
    s += '</g>';
  });

  s += `<text x="${fmt(padL + plotW)}" y="${fmt(topY - 3)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(region.label || `${region.start}–${region.end}`)}</text>`;
  return s + '</svg>';
}

// ============================================================================
// 66. AUDIO-WAVEFORM (F21) — Symmetric Audio Amplitude Envelope
// ============================================================================
export function renderAudioWaveform(spec) {
  const {
    id = '', title = '', subtitle = '',
    amplitudes = [], // 0..1 values
    duration = '00:30',
    highlightRange = null, // [startIdx, endIdx, label?]
    width = 680, height = 195
  } = spec ?? {};
  if (!Array.isArray(amplitudes) || !amplitudes.length) throw new Error('audio-waveform requires non-empty amplitudes');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 10;
  const padX = 16, padB = 24;
  const plotW = Math.max(200, width - padX * 2);
  const plotH = Math.max(84, height - topY - padB);
  const cy = topY + plotH / 2;
  const H = topY + plotH + padB;
  const maxA = Math.max(...amplitudes.map(v => Math.abs(Number(v) || 0)), 0.01);
  const step = plotW / amplitudes.length;
  const bw = Math.max(1.5, step * 0.68);

  let s = svgHeader(width, H, title || '音频包络波形图', id, 'audio-waveform');
  s += header.svg;

  if (Array.isArray(highlightRange) && highlightRange.length >= 2) {
    const x0 = padX + highlightRange[0] * step;
    const x1 = padX + highlightRange[1] * step;
    s += `<rect x="${fmt(x0)}" y="${topY}" width="${fmt(Math.max(4, x1 - x0))}" height="${plotH}" fill="${T.warning}" opacity="0.16"/>`;
    if (highlightRange[2]) {
      s += `<text x="${fmt(x0 + 4)}" y="${fmt(topY + 11)}" fill="${T.warning}" font-size="9.5" font-weight="700">${esc(highlightRange[2])}</text>`;
    }
  }

  s += `<line x1="${padX}" y1="${fmt(cy)}" x2="${fmt(padX + plotW)}" y2="${fmt(cy)}" stroke="${T.border}" stroke-width="0.9"/>`;
  amplitudes.forEach((a, i) => {
    const norm = Math.abs(Number(a) || 0) / maxA;
    const hh = Math.max(2, norm * (plotH / 2 - 4));
    const inHL = Array.isArray(highlightRange) && i >= highlightRange[0] && i <= highlightRange[1];
    const col = inHL ? T.down : T.accent;
    s += `<rect class="ig-entity-item" x="${fmt(padX + i * step)}" y="${fmt(cy - hh)}" width="${fmt(bw)}" height="${fmt(hh * 2)}" rx="1" fill="${col}" opacity="${inHL ? 0.92 : 0.72}" data-ig-entity="wf-${i}" data-ig-label="帧 #${i + 1}" data-ig-value="振幅 ${(norm * 100).toFixed(0)}%" data-ig-detail="音频包络" style="cursor:pointer"/>`;
  });

  s += `<text x="${padX}" y="${fmt(topY + plotH + 15)}" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">00:00</text>`;
  s += `<text x="${fmt(padX + plotW)}" y="${fmt(topY + plotH + 15)}" text-anchor="end" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">${esc(duration)}</text>`;
  return s + '</svg>';
}

// ============================================================================
// 67. SPECTROGRAM-GRID (F21) — Time x Frequency Energy Spectrogram
// ============================================================================
export function renderSpectrogramGrid(spec) {
  const {
    id = '', title = '', subtitle = '',
    freqLabels = [], timeLabels = [],
    matrix = [], // matrix[freqRow][timeCol], 0..100 dB/energy
    width = 360, height = 240
  } = spec ?? {};
  if (!matrix.length || !matrix[0]?.length) throw new Error('spectrogram-grid requires 2D energy matrix');

  const rows = matrix.length, cols = matrix[0].length;
  const flat = matrix.flat().map(Number);
  const mn = Math.min(...flat), mx = Math.max(...flat);
  const span = Math.max(1e-6, mx - mn);

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 10;
  const padL = 44, padR = 14, padB = 26;
  const plotW = Math.max(160, width - padL - padR);
  const plotH = Math.max(115, height - topY - padB);
  const H = topY + plotH + padB;
  const cw = plotW / cols, ch = plotH / rows;

  let s = svgHeader(width, H, title || '时频声谱图', id, 'spectrogram-grid');
  s += header.svg;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const v = Number(matrix[r][c]);
      const ratio = (v - mn) / span;
      const fill = ratio >= 0.72
        ? `color-mix(in srgb, ${T.down} ${Math.round(50 + (ratio - 0.72) * 170)}%, ${T.warning})`
        : `color-mix(in srgb, ${T.accent} ${Math.round(14 + ratio * 84)}%, ${T.surface})`;
      s += `<rect class="ig-entity-item" x="${fmt(padL + c * cw)}" y="${fmt(topY + r * ch)}" width="${fmt(cw + 0.3)}" height="${fmt(ch + 0.3)}" fill="${fill}" data-ig-entity="sp-${r}-${c}" data-ig-label="${esc(freqLabels[r] ?? `F${r}`)} @ ${esc(timeLabels[c] ?? `T${c}`)}" data-ig-value="${v.toFixed(1)} dB" data-ig-detail="频谱能量" style="cursor:pointer"/>`;
    }
  }
  [0, Math.floor((rows - 1) / 2), rows - 1].forEach(r => {
    s += `<text x="${fmt(padL - 5)}" y="${fmt(topY + r * ch + ch / 2 + 3)}" text-anchor="end" fill="${T.muted}" font-size="9" font-family="${T.fontMono}">${esc(freqLabels[r] ?? `${rows - r}kHz`)}</text>`;
  });
  [0, cols - 1].forEach(c => {
    s += `<text x="${fmt(padL + c * cw + cw / 2)}" y="${fmt(topY + plotH + 14)}" text-anchor="${c === 0 ? 'start' : 'end'}" fill="${T.muted}" font-size="9" font-family="${T.fontMono}">${esc(timeLabels[c] ?? `${c}s`)}</text>`;
  });

  return s + '</svg>';
}

// ============================================================================
// 68. VITAL-ECG-STRIP (F16) — Medical Physiological / ECG Waveform Strip
// ============================================================================
export function renderVitalEcgStrip(spec) {
  const {
    id = '', title = '', subtitle = '', unit = 'mV',
    leadLabel = 'Lead II', bpm = null,
    samples = [], // number[]
    width = 680, height = 190
  } = spec ?? {};
  if (!Array.isArray(samples) || samples.length < 4) throw new Error('vital-ecg-strip requires >=4 samples');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 10;
  const padX = 16, padB = 20;
  const plotW = Math.max(200, width - padX * 2);
  const plotH = Math.max(92, height - topY - padB);
  const H = topY + plotH + padB;

  const nums = samples.map(Number);
  const mn = Math.min(...nums) - 0.15, mx = Math.max(...nums) + 0.15;
  const xOf = i => padX + (i / (nums.length - 1)) * plotW;
  const yOf = v => topY + plotH - ((v - mn) / Math.max(1e-6, mx - mn)) * plotH;

  let s = svgHeader(width, H, title || '医学心电生理信号波形带', id, 'vital-ecg-strip');
  s += header.svg;

  // Clinical millimeter paper grid
  s += `<rect x="${padX}" y="${topY}" width="${fmt(plotW)}" height="${plotH}" fill="${T.surface}" stroke="${T.down}" stroke-opacity="0.35" stroke-width="1"/>`;
  const gridStep = 18;
  for (let gx = padX + gridStep; gx < padX + plotW; gx += gridStep) {
    s += `<line x1="${fmt(gx)}" y1="${topY}" x2="${fmt(gx)}" y2="${fmt(topY + plotH)}" stroke="${T.down}" stroke-opacity="0.14" stroke-width="0.7"/>`;
  }
  for (let gy = topY + gridStep; gy < topY + plotH; gy += gridStep) {
    s += `<line x1="${padX}" y1="${fmt(gy)}" x2="${fmt(padX + plotW)}" y2="${fmt(gy)}" stroke="${T.down}" stroke-opacity="0.14" stroke-width="0.7"/>`;
  }

  // Signal trace
  const d = nums.map((v, i) => `${i === 0 ? 'M' : 'L'} ${fmt(xOf(i))} ${fmt(yOf(v))}`).join(' ');
  s += `<path class="ig-entity-item" d="${d}" fill="none" stroke="${T.up}" stroke-width="1.9" stroke-linejoin="round" data-ig-entity="${esc(leadLabel)}" data-ig-label="${esc(leadLabel)}" data-ig-value="${bpm != null ? `${bpm} BPM` : `峰值 ${Math.max(...nums).toFixed(2)}${unit}`}" data-ig-detail="采样点数 ${nums.length}" style="cursor:pointer"/>`;
  s += `<text x="${fmt(padX + 8)}" y="${fmt(topY + 14)}" fill="${T.ink}" font-size="10" font-weight="700" font-family="${T.fontMono}">${esc(leadLabel)}${bpm != null ? ` · HR ${bpm} BPM` : ''}</text>`;
  return s + '</svg>';
}

// ============================================================================
// 69. CLINICAL-RANGE (F16) — Lab Biomarker Reference Range Strip
// ============================================================================
export function renderClinicalRange(spec) {
  const {
    id = '', title = '', subtitle = '',
    tests = [], // [{ label, value, refLow, refHigh, min?, max?, unit? }]
    width = 680
  } = spec ?? {};
  if (!Array.isArray(tests) || !tests.length) throw new Error('clinical-range requires non-empty tests');

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 14;
  const padL = 14, padR = 112;
  const labelW = Math.min(156, Math.max(96, Math.max(...tests.map(t => String(t.label).length)) * 11));
  const plotX = padL + labelW;
  const plotW = Math.max(180, width - plotX - padR);
  const rowH = 34;
  const H = topY + tests.length * rowH + 16;

  let s = svgHeader(width, H, title || '临床检验参考区间图', id, 'clinical-range');
  s += header.svg;

  tests.forEach((t, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    const val = Number(t.value), rLo = Number(t.refLow), rHi = Number(t.refHigh);
    const spanRef = Math.max(1e-6, rHi - rLo);
    const mn = t.min != null ? Number(t.min) : Math.min(val, rLo) - spanRef * 0.45;
    const mx = t.max != null ? Number(t.max) : Math.max(val, rHi) + spanRef * 0.45;
    const xOf = v => plotX + ((Math.max(mn, Math.min(mx, v)) - mn) / Math.max(1e-6, mx - mn)) * plotW;
    const abnormal = val < rLo || val > rHi;
    const col = abnormal ? T.down : T.up;
    const unit = t.unit || '';

    s += `<g class="ig-entity-item" data-ig-entity="${esc(t.entity || t.label)}" data-ig-label="${esc(t.label)}" data-ig-value="${val}${esc(unit)}" data-ig-detail="参考区间 [${rLo}, ${rHi}] ${esc(unit)} · ${abnormal ? '异常偏离' : '正常区间'}" style="cursor:pointer">`;
    s += `<text x="${fmt(plotX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="11" font-weight="600">${esc(t.label)}</text>`;
    // Full track + green reference band
    s += `<rect x="${fmt(plotX)}" y="${fmt(cy - 6)}" width="${fmt(plotW)}" height="12" rx="6" fill="${T.subtle}" opacity="0.65"/>`;
    s += `<rect x="${fmt(xOf(rLo))}" y="${fmt(cy - 6)}" width="${fmt(Math.max(4, xOf(rHi) - xOf(rLo)))}" height="12" rx="2" fill="${T.up}" opacity="0.28"/>`;
    // Patient marker
    const vx = xOf(val);
    s += `<polygon points="${fmt(vx)},${fmt(cy - 8)} ${fmt(vx + 6)},${fmt(cy)} ${fmt(vx)},${fmt(cy + 8)} ${fmt(vx - 6)},${fmt(cy)}" fill="${col}" stroke="${T.surface}" stroke-width="1.3"/>`;
    s += `<text x="${fmt(plotX + plotW + 8)}" y="${fmt(cy + 4)}" fill="${col}" font-size="10.5" font-weight="700" font-family="${T.fontMono}">${val}${esc(unit)} ${abnormal ? (val > rHi ? '↑' : '↓') : '✓'}</text>`;
    s += '</g>';
  });

  return s + '</svg>';
}

// ============================================================================
// 70. TOLERANCE-STACK (F10) — Engineering Dimensional Tolerance Stack-Up
// ============================================================================
export function renderToleranceStack(spec) {
  const {
    id = '', title = '', subtitle = '', unit = 'mm',
    parts = [], // [{ label, nominal, tol }]
    allowedTol = null,
    width = 680
  } = spec ?? {};
  if (!Array.isArray(parts) || !parts.length) throw new Error('tolerance-stack requires non-empty parts');

  const wcTol = parts.reduce((a, p) => a + Math.abs(Number(p.tol) || 0), 0);
  const rssTol = Math.sqrt(parts.reduce((a, p) => a + (Number(p.tol) || 0) ** 2, 0));
  const maxBar = Math.max(wcTol, Number(allowedTol) || 0, 0.01) * 1.15;

  const header = titleBlock(title, subtitle, 14, 22, width);
  const topY = header.y + 18;
  const padL = 14, padR = 96;
  const labelW = Math.min(150, Math.max(92, Math.max(...parts.map(p => String(p.label).length)) * 11));
  const plotX = padL + labelW;
  const plotW = Math.max(180, width - plotX - padR);
  const rowH = 26;
  const totalRows = parts.length + 2; // + RSS + Worst-Case
  const H = topY + totalRows * rowH + 18;
  const wOf = t => (Math.abs(Number(t) || 0) / maxBar) * plotW;

  let s = svgHeader(width, H, title || '工程公差链堆叠图', id, 'tolerance-stack');
  s += header.svg;

  // Allowed tolerance vertical limit line
  if (allowedTol != null) {
    const ax = plotX + wOf(allowedTol);
    s += `<line x1="${fmt(ax)}" y1="${fmt(topY - 6)}" x2="${fmt(ax)}" y2="${fmt(topY + totalRows * rowH)}" stroke="${T.down}" stroke-width="1.4" stroke-dasharray="4 3"/>`;
    s += `<text x="${fmt(ax)}" y="${fmt(topY - 9)}" text-anchor="middle" fill="${T.down}" font-size="9.5" font-weight="700" font-family="${T.fontMono}">允许上限 ±${allowedTol}${esc(unit)}</text>`;
  }

  let acc = 0;
  parts.forEach((p, idx) => {
    const cy = topY + idx * rowH + rowH / 2;
    const t = Math.abs(Number(p.tol) || 0);
    const x0 = plotX + wOf(acc);
    const bw = Math.max(3, wOf(t));
    acc += t;
    s += `<g class="ig-entity-item" data-ig-entity="part-${idx}" data-ig-label="${esc(p.label)}" data-ig-value="±${t.toFixed(3)}${esc(unit)}" data-ig-detail="标称 ${p.nominal ?? '—'}${esc(unit)} · 占比 ${((t / Math.max(1e-6, wcTol)) * 100).toFixed(0)}%" style="cursor:pointer">`;
    s += `<text x="${fmt(plotX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="10.5" font-weight="600">${esc(p.label)}</text>`;
    s += `<rect x="${fmt(x0)}" y="${fmt(cy - 7)}" width="${fmt(bw)}" height="14" rx="2" fill="${T.series[idx % 4]}" opacity="0.88"/>`;
    s += `<text x="${fmt(x0 + bw + 6)}" y="${fmt(cy + 3.5)}" fill="${T.muted}" font-size="9.5" font-family="${T.fontMono}">±${t.toFixed(2)}${esc(unit)}</text>`;
    s += '</g>';
  });

  // RSS & Worst-Case summary bars
  const summaries = [
    { label: 'RSS 统计累积 (3σ)', val: rssTol, col: allowedTol != null && rssTol > allowedTol ? T.down : T.up },
    { label: '最坏情况累积 (WC)', val: wcTol, col: allowedTol != null && wcTol > allowedTol ? T.down : T.accent }
  ];
  summaries.forEach((sm, si) => {
    const idx = parts.length + si;
    const cy = topY + idx * rowH + rowH / 2;
    const bw = Math.max(4, wOf(sm.val));
    s += `<text x="${fmt(plotX - 10)}" y="${fmt(cy + 4)}" text-anchor="end" fill="${T.ink}" font-size="10.5" font-weight="700">${esc(sm.label)}</text>`;
    s += `<rect x="${fmt(plotX)}" y="${fmt(cy - 7)}" width="${fmt(bw)}" height="14" rx="2" fill="${sm.col}"/>`;
    s += `<text x="${fmt(plotX + bw + 6)}" y="${fmt(cy + 3.5)}" fill="${sm.col}" font-size="10" font-weight="700" font-family="${T.fontMono}">±${sm.val.toFixed(2)}${esc(unit)}</text>`;
  });

  return s + '</svg>';
}

export const DOMAIN_CHART_RENDERERS = {
  'sequence-diagram': renderSequenceDiagram,
  'dependency-matrix': renderDependencyMatrix,
  'volcano-plot': renderVolcanoPlot,
  'manhattan-plot': renderManhattanPlot,
  'genome-tracks': renderGenomeTracks,
  'audio-waveform': renderAudioWaveform,
  'spectrogram-grid': renderSpectrogramGrid,
  'vital-ecg-strip': renderVitalEcgStrip,
  'clinical-range': renderClinicalRange,
  'tolerance-stack': renderToleranceStack
};
