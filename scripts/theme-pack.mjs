#!/usr/bin/env node
// Curated Iconic Visual Worlds Base Layer (V3) — 10 structurally distinct visual worlds unifying
// Report layout grammar, Chart encoding, Flowchart topology, and Route A3 Visual Metaphor direction.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const themesPath = resolve(root, 'skills/infograph-master/visual-intelligence/report-themes.json');

export async function loadReportThemePack() {
  return JSON.parse(await readFile(themesPath, 'utf8'));
}

export async function loadReportThemes() {
  return (await loadReportThemePack()).themes;
}

export function lookupTheme(pack, id) {
  if (!id) return null;
  if (pack.themes[id]) return pack.themes[id];
  const alias = pack.aliases?.[id];
  return alias ? pack.themes[alias] ?? null : null;
}

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  if (!/^[0-9a-f]{6}$/i.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
}

export function luminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map(v => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(hexA, hexB) {
  const la = luminance(hexA);
  const lb = luminance(hexB);
  if (la === null || lb === null) return null;
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

export function resolveThemeTokens(theme, { polarity = 'international' } = {}) {
  const c = { ...theme.colors };
  if (polarity === 'cn-market') {
    return {
      ...theme,
      polarity,
      colors: { ...c, up: c.negative, down: c.positive, risk: c.warning }
    };
  }
  return {
    ...theme,
    polarity: 'international',
    colors: { ...c, up: c.positive, down: c.negative, risk: c.negative }
  };
}

function structuralGrammarCSS(t) {
  switch (t.id) {
    case 'nature-plate':
      return `
.ig-panel-tag { display: inline-block; font-family: var(--ig-font-display); font-size: 14px; font-weight: 800; color: var(--ig-ink); margin-right: 8px; }
.ig-fig-caption { font-size: 12.5px; line-height: 1.55; color: var(--ig-muted); border-top: 1px solid var(--ig-ink); padding-top: 10px; margin-top: 14px; }
.ig-fig-caption strong { color: var(--ig-ink); }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0; border-top: 1.5px solid var(--ig-ink); border-bottom: 1px solid var(--ig-border); margin-bottom: 20px; }
.ig-kpi { padding: 12px 16px 12px 0; border: none; background: transparent; }
.ig-kpi + .ig-kpi { border-left: 1px solid var(--ig-border); padding-left: 16px; }`;
    case 'ft-editorial':
      return `
.ig-header { position: relative; padding-top: 14px; border-bottom: 1px solid var(--ig-border); }
.ig-header::before { content: ""; position: absolute; top: 0; left: 0; width: 52px; height: 4px; background: var(--ig-ink); }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0; border-bottom: 1px solid var(--ig-border); padding-bottom: 16px; margin-bottom: 22px; }
.ig-kpi { padding: 4px 18px 4px 0; border: none; background: transparent; }
.ig-kpi + .ig-kpi { border-left: 1px solid var(--ig-border); padding-left: 18px; }
.ig-band { background: var(--ig-subtle); padding: 18px 20px; margin: 18px 0; }`;
    case 'tufte-unigrid':
      return `
.ig-unigrid-band { background: var(--ig-ink); color: var(--ig-canvas); padding: 16px 20px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 12px; }
.ig-unigrid-band .ig-h1 { color: var(--ig-canvas); }
.ig-unigrid-band .ig-kicker { color: rgba(250, 248, 242, 0.72); }
.ig-sidenote-grid { display: grid; grid-template-columns: minmax(0, 1fr) 220px; gap: 28px; align-items: start; }
.ig-sidenote { font-size: 12px; line-height: 1.55; color: var(--ig-muted); border-top: 1px solid var(--ig-border); padding-top: 8px; }
.ig-sidenote sup { color: var(--ig-series-focal); font-weight: 700; margin-right: 3px; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 18px; border-top: 2px solid var(--ig-ink); padding-top: 12px; margin-bottom: 22px; }
.ig-kpi { padding: 0; border: none; background: transparent; }
@media (max-width: 820px) { .ig-sidenote-grid { grid-template-columns: minmax(0, 1fr); gap: 12px; } }`;
    case 'feltron-nocturne':
      return `
.ig-kicker { letter-spacing: 0.14em; font-size: 10px; }
.ig-ruler { height: 1px; background: var(--ig-border); position: relative; margin: 16px 0; }
.ig-ruler::after { content: ""; position: absolute; inset: -3px 0 auto 0; height: 7px; background: repeating-linear-gradient(90deg, var(--ig-border) 0 1px, transparent 1px 24px); opacity: 0.6; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 18px; border-top: 1px solid var(--ig-border); border-bottom: 1px solid var(--ig-border); padding: 16px 0; margin-bottom: 20px; }
.ig-kpi { padding: 0; border: none; background: transparent; }
.ig-kpi-val { font-size: clamp(28px, 3.4vw, 40px); letter-spacing: -0.03em; }`;
    case 'imhof-atlas':
      return `
.ig-neatline { border: 1.5px solid var(--ig-ink); outline: 1px solid var(--ig-border); outline-offset: 4px; background: var(--ig-surface); padding: 18px 20px; margin-bottom: 18px; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0; border-top: 1.5px solid var(--ig-ink); border-bottom: 1px solid var(--ig-border); margin-bottom: 18px; background: var(--ig-surface); }
.ig-kpi { padding: 12px 16px; border: none; }
.ig-kpi + .ig-kpi { border-left: 1px solid var(--ig-border); }`;
    case 'pandemic-ledger':
      return `
.ig-counter-hero { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 16px; border-bottom: 1px solid var(--ig-border); padding-bottom: 14px; margin-bottom: 18px; }
.ig-counter-num { font-family: var(--ig-font-display); font-size: clamp(32px, 4.2vw, 48px); font-weight: 700; line-height: 1.05; color: var(--ig-accent); font-variant-numeric: tabular-nums; }
.ig-threshold-note { border-left: 3px solid var(--ig-accent); padding: 4px 0 4px 12px; font-size: 12.5px; color: var(--ig-muted); }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0; border-top: 2px solid var(--ig-ink); border-bottom: 1px solid var(--ig-border); margin-bottom: 20px; }
.ig-kpi { padding: 10px 16px 10px 0; border: none; background: transparent; }
.ig-kpi + .ig-kpi { border-left: 1px solid var(--ig-border); padding-left: 16px; }`;
    case 'scmp-cutaway':
      return `
.ig-step-rail { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; border-top: 1px solid var(--ig-ink); padding-top: 12px; margin-top: 16px; }
.ig-step-num { font-family: var(--ig-font-mono); font-size: 11px; font-weight: 700; color: var(--ig-series-focal); letter-spacing: 0.08em; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 18px; border-bottom: 1px solid var(--ig-border); padding-bottom: 14px; margin-bottom: 20px; }
.ig-kpi { padding: 0; border: none; background: transparent; }`;
    case 'data-humanism':
      return `
.ig-how-to-read { border: 1px dashed var(--ig-border); background: var(--ig-surface); padding: 12px 14px; font-size: 12px; line-height: 1.55; color: var(--ig-muted); }
.ig-how-to-read-title { font-family: var(--ig-font-display); font-size: 12px; font-weight: 700; color: var(--ig-ink); margin-bottom: 6px; letter-spacing: 0.02em; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 20px; border-top: 1px solid var(--ig-border); padding-top: 14px; margin-bottom: 22px; }
.ig-kpi { padding: 0; border: none; background: transparent; }`;
    case 'beck-transit':
      return `
.ig-line-pill { display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; border-radius: 999px; background: var(--ig-accent); color: var(--ig-on-accent); font-family: var(--ig-font-display); font-size: 12px; font-weight: 800; margin-right: 6px; }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0; border-top: 3px solid var(--ig-ink); border-bottom: 1px solid var(--ig-border); margin-bottom: 20px; }
.ig-kpi { padding: 12px 16px 12px 0; border: none; background: transparent; }
.ig-kpi + .ig-kpi { border-left: 1px solid var(--ig-border); padding-left: 16px; }`;
    case 'braun-instrument':
      return `
.ig-bezel { border: 1px solid var(--ig-border); background: var(--ig-surface); padding: 14px 16px; margin-bottom: 16px; }
.ig-led { display: inline-block; width: 8px; height: 8px; border-radius: 999px; background: var(--ig-positive); margin-right: 6px; vertical-align: middle; }
.ig-led.is-alert { background: var(--ig-accent); }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 10px; margin-bottom: 18px; }
.ig-kpi { border: 1px solid var(--ig-border); background: var(--ig-surface); padding: 12px 14px; border-radius: 2px; }`;
    default:
      return '';
  }
}

export function renderThemeCSS(theme, { polarity = 'international', wrapStyleTag = false } = {}) {
  const t = resolveThemeTokens(theme, { polarity });
  const c = t.colors;
  const css = `/* Infograph Visual Worlds Base Layer V3: ${t.id} (${t.name}) | grammar=${t.layoutGrammar} | flowchart=${t.flowchart?.nodeStyle || 'default'} | metaphor=${t.metaphor?.studio || t.trackBStudio} | polarity=${t.polarity} */
:root {
  --ig-canvas: ${c.canvas};
  --ig-surface: ${c.surface};
  --ig-subtle: ${c.subtle};
  --ig-ink: ${c.ink};
  --ig-muted: ${c.muted};
  --ig-border: ${c.border};
  --ig-accent: ${c.accent};
  --ig-on-accent: ${c.onAccent};
  --ig-positive: ${c.positive};
  --ig-negative: ${c.negative};
  --ig-up: ${c.up};
  --ig-down: ${c.down};
  --ig-risk: ${c.risk};
  --ig-warning: ${c.warning};
  --ig-info: ${c.info};
  --ig-series-1: ${t.series[0]};
  --ig-series-2: ${t.series[1]};
  --ig-series-3: ${t.series[2]};
  --ig-series-4: ${t.series[3]};
  --ig-series-other: ${t.seriesOther};
  --ig-series-focal: ${t.seriesFocal};
  --ig-radius: ${t.radius}px;
  --ig-font-display: ${t.fonts.display};
  --ig-font-body: ${t.fonts.body};
  --ig-font-mono: ${t.fonts.mono};
  color-scheme: ${t.mode};
}
* { box-sizing: border-box; }
body {
  margin: 0;
  background: var(--ig-canvas);
  color: var(--ig-ink);
  font: 14px/1.62 var(--ig-font-body);
  -webkit-font-smoothing: antialiased;
}
.ig-wrap { max-width: 1200px; margin: 0 auto; padding: clamp(18px, 3vw, 32px) clamp(14px, 3vw, 28px) 52px; }
.ig-header { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 14px; border-bottom: ${t.headerRule}; padding-bottom: 12px; margin-bottom: 20px; }
.ig-kicker { font-family: var(--ig-font-mono); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ig-muted); }
.ig-h1 { margin: 4px 0 0; font-family: var(--ig-font-display); font-size: clamp(22px, 3vw, 32px); line-height: 1.18; font-weight: 700; letter-spacing: -0.015em; }
.ig-h2 { margin: 0 0 6px; font-family: var(--ig-font-display); font-size: 17px; line-height: 1.3; font-weight: 700; }
.ig-note { font-size: 12.5px; color: var(--ig-muted); line-height: 1.55; }
.ig-card { background: var(--ig-surface); border-radius: var(--ig-radius); padding: 16px 0 18px; margin-bottom: 18px; ${t.surfaceCss} }
.ig-card.ig-assume { border-top: 1px dashed var(--ig-border); background: var(--ig-subtle); padding: 14px 16px; }
.ig-kpi-label { font-size: 11.5px; color: var(--ig-muted); }
.ig-kpi-val { font-family: var(--ig-font-display); font-size: clamp(24px, 2.6vw, 32px); font-weight: 700; line-height: 1.15; margin: 4px 0 3px; font-variant-numeric: tabular-nums lining-nums; }
.ig-kpi-delta { font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
.ig-up { color: var(--ig-up); }
.ig-down { color: var(--ig-down); }
.ig-risk { color: var(--ig-risk); }
.ig-verdict { border-left: 3px solid var(--ig-accent); padding: 6px 0 6px 14px; margin-bottom: 18px; }
.ig-verdict.is-risk { border-left-color: var(--ig-risk); }
.ig-table-wrap { overflow-x: auto; }
.ig-table { width: 100%; border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
.ig-table th, .ig-table td { padding: 7px 10px; border-bottom: 1px solid var(--ig-border); text-align: right; white-space: nowrap; }
.ig-table th:first-child, .ig-table td:first-child { text-align: left; }
.ig-table th { font-size: 11px; font-weight: 600; color: var(--ig-muted); border-bottom: 1.5px solid var(--ig-ink); position: sticky; top: 0; background: var(--ig-canvas); }
.ig-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
.ig-badge { display: inline-flex; align-items: center; gap: 5px; font-family: var(--ig-font-mono); font-size: 10.5px; padding: 2px 7px; border: 1px solid var(--ig-border); color: var(--ig-muted); }
.ig-badge.is-accent { background: var(--ig-accent); color: var(--ig-on-accent); border-color: var(--ig-accent); }
.ig-btn { appearance: none; font: inherit; font-size: 12px; font-weight: 600; padding: 6px 12px; border: 1px solid var(--ig-border); background: transparent; color: var(--ig-ink); cursor: pointer; }
.ig-btn.is-active, .ig-btn.is-primary { background: var(--ig-accent); color: var(--ig-on-accent); border-color: var(--ig-accent); }
.ig-btn:focus-visible { outline: 2px solid var(--ig-accent); outline-offset: 2px; }
svg { max-width: 100%; height: auto; display: block; }${structuralGrammarCSS(t)}
@media (max-width: 780px) { .ig-grid-2 { grid-template-columns: minmax(0, 1fr); } .ig-kpi + .ig-kpi { border-left: none; padding-left: 0; border-top: 1px solid var(--ig-border); padding-top: 10px; } }
@media (prefers-reduced-motion: reduce) { *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; scroll-behavior: auto !important; } }`;
  return wrapStyleTag ? `<style data-ig-theme="${t.id}">\n${css}\n</style>` : css;
}

export function auditThemeContrast(theme) {
  const c = theme.colors;
  const checks = [
    ['ink/canvas', c.ink, c.canvas, 4.5],
    ['ink/surface', c.ink, c.surface, 4.5],
    ['muted/canvas', c.muted, c.canvas, 4.5],
    ['muted/surface', c.muted, c.surface, 4.5],
    ['onAccent/accent', c.onAccent, c.accent, 4.5],
    ['accent/surface', c.accent, c.surface, 3.0],
    ['positive/surface', c.positive, c.surface, 3.0],
    ['negative/surface', c.negative, c.surface, 3.0],
    ['warning/surface', c.warning, c.surface, 3.0],
    ['series[0]/surface', theme.series[0], c.surface, 3.0]
  ];
  const failures = [];
  const rows = checks.map(([pair, fg, bg, min]) => {
    const ratio = Number(contrastRatio(fg, bg).toFixed(2));
    const ok = ratio >= min;
    if (!ok) failures.push({ pair, ratio, min });
    return { pair, ratio, min, ok };
  });
  return { id: theme.id, pass: failures.length === 0, failures, rows };
}

function modalityFooter(theme, borderColor, textColor) {
  const fc = theme.flowchart?.nodeStyle || 'standard';
  const er = theme.flowchart?.edgeRouting || 'orthogonal';
  const mt = theme.metaphor?.studio || theme.trackBStudio;
  return `<div class="mod-bar" style="border-top:1px solid ${borderColor};color:${textColor}">
    <span><strong>图表</strong> ${theme.axisGrammar}</span>
    <span><strong>流程图</strong> ${fc} · ${er}</span>
    <span><strong>隐喻棚</strong> ${mt}</span>
  </div>`;
}

function renderCoreSpreads(themes) {
  const n = themes['nature-plate'];
  const f = themes['ft-editorial'];
  const u = themes['tufte-unigrid'];
  const k = themes['feltron-nocturne'];
  const m = themes['imhof-atlas'];

  return `
  <!-- 01. NATURE / SCIENCE PLATE -->
  <section class="spread s-nature">
    <div class="meta-strip" style="color:#525860">
      <span>01 · ${n.id} · ${n.name}</span>
      <span>OPEN L-AXIS · OKABE-ITO · ZERO CARD BORDERS</span>
    </div>
    <div class="nat-grid">
      <div>
        <div style="margin-bottom:4px"><strong style="font-size:15px">a</strong> <span style="font-size:12px;color:#525860">预算覆盖率与渠道增速响应曲线（含 95% 置信区间带）</span></div>
        <svg viewBox="0 0 360 155" role="img" aria-label="Nature风格开放L轴曲线与置信带">
          <line x1="42" y1="16" x2="42" y2="128" stroke="#111111" stroke-width="0.9"/>
          <line x1="42" y1="128" x2="346" y2="128" stroke="#111111" stroke-width="0.9"/>
          <g stroke="#111111" stroke-width="0.8">
            <line x1="38" y1="22" x2="42" y2="22"/><line x1="38" y1="75" x2="42" y2="75"/><line x1="38" y1="128" x2="42" y2="128"/>
            <line x1="42" y1="128" x2="42" y2="132"/><line x1="143" y1="128" x2="143" y2="132"/><line x1="244" y1="128" x2="244" y2="132"/><line x1="346" y1="128" x2="346" y2="132"/>
          </g>
          <g fill="#525860" font-size="9.5" font-family="ui-monospace, monospace">
            <text x="34" y="25" text-anchor="end">30%</text><text x="34" y="78" text-anchor="end">15%</text><text x="34" y="131" text-anchor="end">0%</text>
            <text x="42" y="145" text-anchor="middle">0%</text><text x="143" y="145" text-anchor="middle">33%</text><text x="244" y="145" text-anchor="middle">67%</text><text x="346" y="145" text-anchor="middle">100%</text>
          </g>
          <path d="M42 100 L143 76 L244 48 L346 24 L346 38 L244 64 L143 92 L42 110 Z" fill="#0072B2" opacity="0.14"/>
          <path d="M42 105 L143 84 L244 56 L346 31" fill="none" stroke="#0072B2" stroke-width="1.8"/>
          <path d="M42 116 L143 108 L244 96 L346 86" fill="none" stroke="#D55E00" stroke-width="1.5" stroke-dasharray="4 3"/>
          <g fill="#FFFFFF" stroke="#0072B2" stroke-width="1.5">
            <circle cx="42" cy="105" r="3"/><circle cx="143" cy="84" r="3"/><circle cx="244" cy="56" r="3"/><circle cx="346" cy="31" r="3"/>
          </g>
          <g fill="#D55E00">
            <polygon points="42,112 46,119 38,119"/><polygon points="143,104 147,111 139,111"/><polygon points="244,92 248,99 240,99"/><polygon points="346,82 350,89 342,89"/>
          </g>
          <text x="346" y="21" text-anchor="end" fill="#0072B2" font-size="10.5" font-weight="700">重点发展 (+27.5%)</text>
          <text x="346" y="77" text-anchor="end" fill="#D55E00" font-size="10.5" font-weight="700">维持组 (+7.7%)</text>
        </svg>
      </div>
      <div>
        <div style="margin-bottom:4px"><strong style="font-size:15px">b</strong> <span style="font-size:12px;color:#525860">组间费率分布与中位线</span></div>
        <svg viewBox="0 0 250 155" role="img" aria-label="Nature风格点图与中位横线">
          <line x1="36" y1="16" x2="36" y2="128" stroke="#111111" stroke-width="0.9"/>
          <line x1="36" y1="128" x2="240" y2="128" stroke="#111111" stroke-width="0.9"/>
          <line x1="36" y1="74" x2="240" y2="74" stroke="#525860" stroke-width="0.8" stroke-dasharray="3 3"/>
          <text x="238" y="69" text-anchor="end" fill="#525860" font-size="9.5">中位 25.5%</text>
          <g fill="#525860" font-size="9.5" font-family="ui-monospace, monospace">
            <text x="30" y="24" text-anchor="end">45%</text><text x="30" y="77" text-anchor="end">25%</text><text x="30" y="131" text-anchor="end">5%</text>
          </g>
          <rect x="64" y="88" width="28" height="40" fill="#007F5C" opacity="0.22"/><line x1="60" y1="88" x2="96" y2="88" stroke="#007F5C" stroke-width="2"/>
          <rect x="124" y="54" width="28" height="74" fill="#0072B2" opacity="0.22"/><line x1="120" y1="54" x2="156" y2="54" stroke="#0072B2" stroke-width="2"/>
          <rect x="184" y="26" width="28" height="102" fill="#D55E00" opacity="0.22"/><line x1="180" y1="26" x2="216" y2="26" stroke="#D55E00" stroke-width="2"/>
          <g font-size="10" fill="#111111" text-anchor="middle">
            <text x="78" y="144">经销</text><text x="138" y="144">电商</text><text x="198" y="144">直营</text>
          </g>
        </svg>
      </div>
    </div>
    <div class="nat-cap"><strong>Fig. 1 | 多面板无框学术图版。</strong>采用 Nature 规范的纯白开放 L 型坐标轴、朝外短刻度、粗体小写面板标号与 Okabe-Ito 色盲安全色板；形状与虚线提供冗余编码，零卡片边框。</div>
    ${modalityFooter(n, '#D0D5DC', '#525860')}
  </section>

  <!-- 02. FT / NYT BORDERLESS EDITORIAL -->
  <section class="spread s-ft">
    <div class="meta-strip" style="color:#5E554F;margin-bottom:8px">
      <span>02 · ${f.id} · ${f.name}</span>
      <span>#FFF1E5 NEWSPRINT · NO CARD BOXES · DIRECT LABELS</span>
    </div>
    <div class="ft-bar"></div>
    <h2 class="ft-h2">头部三家渠道贡献过半收入，但直营门店费用率已突破 40% 警戒线</h2>
    <div style="font-size:12px;color:#5E554F">星澜影像科技 · 2025年12月–2026年11月（模拟经营简报 · 单位：人民币）</div>
    <div class="ft-kpis">
      <div class="ft-kpi">
        <div style="font-size:11px;color:#5E554F">本期净收入</div>
        <div style="font-family:Georgia,serif;font-size:26px;font-weight:700;line-height:1.15;margin:2px 0">¥29.25亿</div>
        <div style="font-size:11.5px;color:#0D7680;font-weight:700">▲ 较上期 +62.6%</div>
      </div>
      <div class="ft-kpi">
        <div style="font-size:11px;color:#5E554F">经营利润（毛利−费用）</div>
        <div style="font-family:Georgia,serif;font-size:26px;font-weight:700;line-height:1.15;margin:2px 0">¥8.08亿</div>
        <div style="font-size:11.5px;color:#990F3D;font-weight:700">▼ 利润率 −2.3pp</div>
      </div>
      <div class="ft-kpi">
        <div style="font-size:11px;color:#5E554F">前三渠道集中度 CR3</div>
        <div style="font-family:Georgia,serif;font-size:26px;font-weight:700;line-height:1.15;margin:2px 0">52.3%</div>
        <div style="font-size:11.5px;color:#5E554F">上期 47.4% · 依赖度上升</div>
      </div>
    </div>
    <svg viewBox="0 0 680 96" role="img" aria-label="FT无框鲑鱼纸直标条形图">
      <line x1="110" y1="6" x2="110" y2="90" stroke="#1D1B1A" stroke-width="1"/>
      <text x="102" y="21" text-anchor="end" fill="#1D1B1A" font-size="12" font-weight="600">授权经销商</text>
      <rect x="110" y="10" width="440" height="15" fill="#0F5499"/><text x="558" y="22" fill="#0F5499" font-size="12" font-weight="700">¥20.15亿 · 68.9%</text>
      <text x="102" y="45" text-anchor="end" fill="#1D1B1A" font-size="12">电商店铺</text>
      <rect x="110" y="34" width="142" height="15" fill="#5C8AB8"/><text x="260" y="46" fill="#1D1B1A" font-size="12" font-weight="600">¥4.34亿 · 14.8%</text>
      <text x="102" y="69" text-anchor="end" fill="#1D1B1A" font-size="12">行业集成商</text>
      <rect x="110" y="58" width="84" height="15" fill="#8EAAC6"/><text x="202" y="70" fill="#1D1B1A" font-size="12">¥2.32亿 · 7.9%</text>
      <text x="102" y="89" text-anchor="end" fill="#990F3D" font-size="12" font-weight="700">直营高费率警告</text>
      <rect x="110" y="79" width="42" height="12" fill="#990F3D"/><text x="160" y="89" fill="#990F3D" font-size="11.5" font-weight="700">¥0.94亿（费率 41.1%）</text>
    </svg>
    ${modalityFooter(f, '#DEC9B7', '#5E554F')}
  </section>

  <!-- 03. TUFTE x VIGNELLI UNIGRID -->
  <section class="spread s-tufte">
    <div class="uni-band">
      <div>
        <div style="font-family:ui-monospace,monospace;font-size:11px;letter-spacing:0.10em;opacity:0.74">03 · ${u.id} · VIGNELLI UNIGRID × TUFTE SIDENOTES</div>
        <div style="font-size:18px;font-weight:700;margin-top:2px">渠道策略分档与区间短轴对照手册</div>
      </div>
      <div style="font-family:ui-monospace,monospace;font-size:11px;opacity:0.78">0PX RADIUS · RANGE-FRAME</div>
    </div>
    <div class="uni-body">
      <div>
        <div style="font-family:'Helvetica Neue',sans-serif;font-size:12px;font-weight:700;margin-bottom:8px;letter-spacing:0.02em">四类策略 6 个月增速坡度对比（保底 → 进取）<sup style="color:#B83424">1</sup></div>
        <svg viewBox="0 0 430 142" role="img" aria-label="Tufte坡度图与区间短轴">
          <line x1="118" y1="22" x2="118" y2="122" stroke="#111111" stroke-width="1"/>
          <line x1="312" y1="16" x2="312" y2="122" stroke="#111111" stroke-width="1"/>
          <text x="118" y="12" text-anchor="middle" fill="#57554E" font-size="10" font-family="Helvetica,sans-serif">预算为 0（保底）</text>
          <text x="312" y="12" text-anchor="middle" fill="#57554E" font-size="10" font-family="Helvetica,sans-serif">覆盖 100%（进取）</text>
          <line x1="118" y1="68" x2="312" y2="20" stroke="#B83424" stroke-width="2.2"/>
          <circle cx="118" cy="68" r="3" fill="#B83424"/><circle cx="312" cy="20" r="3" fill="#B83424"/>
          <text x="110" y="72" text-anchor="end" fill="#B83424" font-size="11" font-weight="700">重点发展 +8%</text>
          <text x="320" y="24" fill="#B83424" font-size="11" font-weight="700">+30%（敏感度最高）</text>
          <line x1="118" y1="84" x2="312" y2="58" stroke="#111111" stroke-width="1.3"/>
          <text x="110" y="88" text-anchor="end" fill="#111111" font-size="10.5">重点改善 +3%</text>
          <text x="320" y="62" fill="#111111" font-size="10.5">+12%</text>
          <line x1="118" y1="76" x2="312" y2="70" stroke="#7A7870" stroke-width="1.1"/>
          <text x="320" y="74" fill="#57554E" font-size="10.5">维持 +5% → +8%</text>
          <line x1="118" y1="120" x2="312" y2="120" stroke="#57554E" stroke-width="1.1" stroke-dasharray="3 3"/>
          <text x="110" y="124" text-anchor="end" fill="#57554E" font-size="10.5">调整退出 −20%</text>
          <text x="320" y="124" fill="#57554E" font-size="10.5">−20%（不随预算变）</text>
        </svg>
      </div>
      <aside>
        <div class="sidenote"><sup>1</sup> <strong>边注（Tufte Sidenote）</strong>：坡度越陡代表预算弹性越大。仅「重点发展」9 家渠道受覆盖率拉动最显著（+22pp 弹性区间）。</div>
        <div class="sidenote"><sup>2</sup> <strong>Unigrid 纪律</strong>：顶部纯黑通栏锁死信息入口，0px 绝对直角，消除一切多余装饰框线。</div>
      </aside>
    </div>
    <div style="padding:0 20px 14px">${modalityFooter(u, '#CBC6B8', '#57554E')}</div>
  </section>

  <!-- 04. FELTRON x BLOOMBERG NOCTURNE -->
  <section class="spread s-feltron">
    <div class="meta-strip" style="color:#8F99A8">
      <span>04 · ${k.id} · FELTRON × BLOOMBERG NOCTURNE</span>
      <span style="color:#FF5A1F">MATTE CARBON · SINGLE SIGNAL #FF5A1F</span>
    </div>
    <div class="fel-ruler"></div>
    <div class="fel-nums">
      <div>
        <div style="font-size:11px;letter-spacing:0.12em;color:#8F99A8;text-transform:uppercase">TOTAL CHANNEL VOLUME</div>
        <div style="font-size:36px;font-weight:700;letter-spacing:-0.03em;line-height:1.08;margin-top:4px;font-variant-numeric:tabular-nums">¥29.25<span style="font-size:16px;color:#8F99A8;margin-left:3px">亿</span></div>
      </div>
      <div>
        <div style="font-size:11px;letter-spacing:0.12em;color:#8F99A8;text-transform:uppercase">VALUE LEAK POINTS</div>
        <div style="font-size:36px;font-weight:700;letter-spacing:-0.03em;line-height:1.08;margin-top:4px;color:#FF5A1F;font-variant-numeric:tabular-nums">06<span style="font-size:14px;color:#8F99A8;margin-left:4px">/ ACTIVE</span></div>
      </div>
      <div>
        <div style="font-size:11px;letter-spacing:0.12em;color:#8F99A8;text-transform:uppercase">COVERAGE RATIO</div>
        <div style="font-size:36px;font-weight:700;letter-spacing:-0.03em;line-height:1.08;margin-top:4px;color:#00D6A3;font-variant-numeric:tabular-nums">88.5<span style="font-size:15px">%</span></div>
      </div>
    </div>
    <div style="font-size:11px;letter-spacing:0.10em;color:#8F99A8;margin-bottom:6px">39 ACTIVE CHANNELS · EXPENSE RATIO TELEMETRY STRIP (ORANGE = ANOMALY &gt; 1.5× MEDIAN)</div>
    <svg viewBox="0 0 680 42" role="img" aria-label="Feltron精密高密度条带图">
      ${Array.from({ length: 39 }, (_, i) => {
        const x = i * 17.4;
        const h = i >= 35 ? 28 + (i - 35) * 3 : 8 + ((i * 7) % 16);
        const col = i >= 35 ? '#FF5A1F' : i >= 26 ? '#8A94A6' : '#353C49';
        return `<rect x="${x.toFixed(1)}" y="${(38 - h).toFixed(1)}" width="11" height="${h}" fill="${col}"/>`;
      }).join('')}
      <line x1="0" y1="39.5" x2="680" y2="39.5" stroke="#2A313D" stroke-width="1"/>
    </svg>
    ${modalityFooter(k, '#2A313D', '#8F99A8')}
  </section>

  <!-- 05. IMHOF x USGS SCIENTIFIC ATLAS -->
  <section class="spread s-imhof">
    <div class="imhof-frame">
      <div class="meta-strip" style="color:#565E5C;border-bottom:1px solid #C7BDA8;padding-bottom:7px;margin-bottom:10px">
        <span>05 · ${m.id} · EDUARD IMHOF × USGS CARTOGRAPHIC PLATE</span>
        <span>SOLID = OBSERVED · HATCH = FORECAST</span>
      </div>
      <div style="font-size:16px;font-weight:700;margin-bottom:4px">区域渠道规模演进：实测基数（实色）与 6 个月规划增量（USGS 斜线肌理）</div>
      <div style="font-size:11.5px;color:#565E5C;margin-bottom:10px">采用 Imhof 自然大气色阶（青灰蓝 → 橄榄灰绿 → 暖赭石），用地质图斜线纹理天然隔离“已发生事实”与“规划假设”。</div>
      <svg viewBox="0 0 660 118" role="img" aria-label="Imhof与USGS斜线纹理对比图">
        <defs>
          <pattern id="usgs-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="6" height="6" fill="#EFE7D6"/>
            <line x1="0" y1="0" x2="0" y2="6" stroke="#2B5166" stroke-width="1.3"/>
          </pattern>
          <pattern id="usgs-hatch-warn" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
            <rect width="6" height="6" fill="#F5E5DF"/>
            <line x1="0" y1="0" x2="0" y2="6" stroke="#A64431" stroke-width="1.3"/>
          </pattern>
        </defs>
        <text x="64" y="21" text-anchor="end" fill="#212A2E" font-size="12" font-weight="600">华东大区</text>
        <rect x="74" y="8" width="290" height="17" fill="#2B5166"/><rect x="364" y="8" width="106" height="17" fill="url(#usgs-hatch)" stroke="#2B5166" stroke-width="0.9"/>
        <text x="478" y="21" fill="#212A2E" font-size="11.5" font-weight="700">实测 ¥12.5亿 <tspan fill="#565E5C" font-weight="400">+ 规划 ¥3.4亿</tspan></text>
        <text x="64" y="48" text-anchor="end" fill="#212A2E" font-size="12" font-weight="600">华南大区</text>
        <rect x="74" y="35" width="228" height="17" fill="#4D7362"/><rect x="302" y="35" width="84" height="17" fill="url(#usgs-hatch)" stroke="#4D7362" stroke-width="0.9"/>
        <text x="394" y="48" fill="#212A2E" font-size="11.5" font-weight="700">实测 ¥8.7亿 <tspan fill="#565E5C" font-weight="400">+ 规划 ¥2.1亿</tspan></text>
        <text x="64" y="75" text-anchor="end" fill="#212A2E" font-size="12" font-weight="600">华北大区</text>
        <rect x="74" y="62" width="96" height="17" fill="#9E7843"/><rect x="170" y="62" width="42" height="17" fill="url(#usgs-hatch)" stroke="#9E7843" stroke-width="0.9"/>
        <text x="220" y="75" fill="#212A2E" font-size="11.5" font-weight="700">实测 ¥3.2亿 <tspan fill="#565E5C" font-weight="400">+ 规划 ¥0.9亿</tspan></text>
        <text x="64" y="102" text-anchor="end" fill="#A64431" font-size="12" font-weight="700">东北大区</text>
        <rect x="74" y="89" width="54" height="17" fill="url(#usgs-hatch-warn)" stroke="#A64431" stroke-width="1"/>
        <text x="136" y="102" fill="#A64431" font-size="11.5" font-weight="700">收缩风险区（−11.0% · 需核验口径）</text>
      </svg>
      ${modalityFooter(m, '#C7BDA8', '#565E5C')}
    </div>
  </section>`;
}

function renderAwardSpreads(themes) {
  const p = themes['pandemic-ledger'];
  const s = themes['scmp-cutaway'];
  const h = themes['data-humanism'];
  const b = themes['beck-transit'];
  const r = themes['braun-instrument'];

  // 06. NYT-style 12-month radial surge spiral (inner baseline ring -> outer crimson Q4 breach lobe)
  const spiralPts = Array.from({ length: 64 }, (_, i) => {
    const t = i / 63;
    const ang = -Math.PI / 2 + t * Math.PI * 3.1;
    const baseR = 14 + t * 21;
    const surge = t > 0.68 ? Math.pow((t - 0.68) / 0.32, 1.8) * 14 : 0;
    const w = 1.7 + (t > 0.68 ? ((t - 0.68) / 0.32) * 8.5 : Math.sin(t * Math.PI * 4) * 1.0 + 1.1);
    return { x: 68 + Math.cos(ang) * (baseR + surge), y: 65 + Math.sin(ang) * (baseR + surge), w, surge, t };
  });
  const spiralSegments = spiralPts.slice(1).map((pt, i) => {
    const prev = spiralPts[i];
    const col = pt.t > 0.72 ? '#C42026' : pt.t > 0.52 ? '#8C4A48' : '#7A7872';
    return `<line x1="${prev.x.toFixed(1)}" y1="${prev.y.toFixed(1)}" x2="${pt.x.toFixed(1)}" y2="${pt.y.toFixed(1)}" stroke="${col}" stroke-width="${pt.w.toFixed(1)}" stroke-linecap="round"/>`;
  }).join('');

  // WaPo Simulitis organic contagion swarm (42 units, deterministic hash scatter + right-hand crimson outbreak cluster)
  const swarmDots = Array.from({ length: 42 }, (_, i) => {
    const h1 = Math.abs(Math.sin((i + 1) * 12.9898) * 43758.5453) % 1;
    const h2 = Math.abs(Math.sin((i + 1) * 78.233) * 19341.231) % 1;
    const breach = i >= 33;
    const recovering = i >= 28 && i < 33;
    const x = breach ? 124 + h1 * 34 : recovering ? 94 + h1 * 24 : 8 + h1 * 106;
    const y = 6 + h2 * 26;
    const fill = breach ? '#C42026' : recovering ? '#A35A00' : '#B9B5AC';
    return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${breach ? 3.1 : 2.3}" fill="${fill}"/>`;
  }).join('');

  // 08. Data Humanism: 7 layered botanical/feather glyphs arranged on a Nadieh Bremer / Fragapane celestial fan
  const humGlyphs = [
    { name: '星辉总代', val: '7.4亿', ang: -154, len: 112, petalR: 26, col: '#5C4B73', beads: 4, alert: false },
    { name: '华东专渠', val: '5.1亿', ang: -131, len: 102, petalR: 22, col: '#466380', beads: 3, alert: false },
    { name: '京东自营', val: '4.3亿', ang: -108, len: 120, petalR: 23, col: '#3B6E5C', beads: 4, alert: false },
    { name: '天猫旗舰', val: '3.2亿', ang: -86, len: 114, petalR: 20, col: '#3B6E5C', beads: 3, alert: false },
    { name: '行业集成', val: '2.3亿', ang: -64, len: 94, petalR: 18, col: '#996515', beads: 2, alert: false },
    { name: '华南分销', val: '1.9亿', ang: -43, len: 88, petalR: 16, col: '#5C4B73', beads: 2, alert: false },
    { name: '直营门店', val: '0.9亿!', ang: -22, len: 98, petalR: 17, col: '#B34B3E', beads: 3, alert: true }
  ];
  const humOx = 222;
  const humOy = 162;
  const humSvgGlyphs = humGlyphs.map((g, idx) => {
    const rad = (g.ang * Math.PI) / 180;
    const cx = humOx + Math.cos(rad) * g.len;
    const cy = humOy + Math.sin(rad) * g.len;
    const mx = humOx + Math.cos(rad - 0.08) * (g.len * 0.56);
    const my = humOy + Math.sin(rad - 0.08) * (g.len * 0.56);
    const lx = humOx + Math.cos(rad) * (g.len + g.petalR + 18);
    const ly = humOy + Math.sin(rad) * (g.len + g.petalR + 14);
    const anchor = g.ang < -105 ? 'end' : g.ang > -75 ? 'start' : 'middle';
    const rot = g.ang + 90;
    const orbitDots = Array.from({ length: g.beads }, (_, bi) => {
      const ba = rad + (bi - (g.beads - 1) / 2) * 0.12;
      const br = g.len * 0.68 + (bi % 2) * 6;
      return `<circle cx="${(humOx + Math.cos(ba) * br).toFixed(1)}" cy="${(humOy + Math.sin(ba) * br).toFixed(1)}" r="1.9" fill="${g.col}" opacity="0.82"/>`;
    }).join('');
    // Fine internal feather barbs inside petal
    const petalGroup = `
      <g transform="translate(${cx.toFixed(1)},${cy.toFixed(1)}) rotate(${rot.toFixed(1)})">
        <ellipse cx="0" cy="${(-g.petalR * 0.35).toFixed(1)}" rx="${(g.petalR * 0.42).toFixed(1)}" ry="${(g.petalR * 0.85).toFixed(1)}" fill="${g.col}" opacity="0.18" stroke="${g.col}" stroke-width="0.9"/>
        <ellipse cx="${(-g.petalR * 0.24).toFixed(1)}" cy="${(-g.petalR * 0.15).toFixed(1)}" rx="${(g.petalR * 0.26).toFixed(1)}" ry="${(g.petalR * 0.62).toFixed(1)}" transform="rotate(-18)" fill="${g.col}" opacity="0.15" stroke="${g.col}" stroke-width="0.7"/>
        <ellipse cx="${(g.petalR * 0.24).toFixed(1)}" cy="${(-g.petalR * 0.15).toFixed(1)}" rx="${(g.petalR * 0.26).toFixed(1)}" ry="${(g.petalR * 0.62).toFixed(1)}" transform="rotate(18)" fill="${g.col}" opacity="0.15" stroke="${g.col}" stroke-width="0.7"/>
        <line x1="0" y1="4" x2="0" y2="${(-g.petalR * 1.05).toFixed(1)}" stroke="${g.col}" stroke-width="0.9"/>
        <circle cx="0" cy="0" r="${g.alert ? 3.8 : 3}" fill="${g.alert ? g.col : '#FFFDF9'}" stroke="${g.col}" stroke-width="1.4"/>
      </g>`;
    return `
      <path d="M${humOx} ${humOy} Q${mx.toFixed(1)} ${my.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)}" fill="none" stroke="${g.col}" stroke-width="${g.alert ? 1.5 : 1.15}" ${g.alert ? 'stroke-dasharray="3 2"' : ''} opacity="0.85"/>
      ${orbitDots}
      ${petalGroup}
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="${anchor}" fill="${g.alert ? '#B34B3E' : '#242026'}" font-size="9.5" font-weight="${g.alert || idx === 0 ? '700' : '600'}">${g.name}</text>`;
  }).join('');

  // 10. Braun T3 / SK4 perforated circular grille (7x11 precision holes)
  const braunGrille = Array.from({ length: 77 }, (_, i) => {
    const col = i % 7;
    const row = Math.floor(i / 7);
    const cx = 14 + col * 12;
    const cy = 14 + row * 12;
    return `<circle cx="${cx}" cy="${cy}" r="2.35" fill="#4E4D48"/><circle cx="${cx}" cy="${cy + 0.6}" r="2.1" fill="#2A2926"/>`;
  }).join('');

  // 10. Braun semicircular precision analog gauge (41 radial ticks from -150deg to -30deg)
  const dialCx = 140;
  const dialCy = 104;
  const dialTicks = Array.from({ length: 41 }, (_, i) => {
    const frac = i / 40;
    const deg = -160 + frac * 140;
    const rad = (deg * Math.PI) / 180;
    const major = i % 10 === 0;
    const mid = i % 5 === 0 && !major;
    const r1 = 76;
    const r2 = major ? 62 : mid ? 67 : 70;
    const x1 = dialCx + Math.cos(rad) * r1;
    const y1 = dialCy + Math.sin(rad) * r1;
    const x2 = dialCx + Math.cos(rad) * r2;
    const y2 = dialCy + Math.sin(rad) * r2;
    const col = frac >= 0.78 ? '#C74317' : major ? '#1A1A18' : '#7D7A72';
    return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${col}" stroke-width="${major ? 1.5 : 0.8}"/>`;
  }).join('');
  // Needle at 74% (deg = -160 + 0.74*140 = -56.4deg)
  const needleRad = (-56.4 * Math.PI) / 180;
  const nx = dialCx + Math.cos(needleRad) * 68;
  const ny = dialCy + Math.sin(needleRad) * 68;

  return `
  <!-- 06. PANDEMIC LEDGER (NYT Spiral x FT Log-Doubling Fan x WaPo Simulitis x Reuters Pace) -->
  <section class="spread s-pandemic">
    <div class="pan-masthead">
      <span>06 · ${p.id} · NYT SPIRAL × FT DOUBLING FAN × WAPO SIMULITIS</span>
      <span style="color:#C42026;font-weight:700">CRISIS JOURNALISM · DOUBLING RAYS · SWARM</span>
    </div>
    <div class="pan-layout">
      <!-- Left: NYT-style Radial Wave Spiral + Monumental Counter -->
      <div class="pan-left">
        <div style="font-size:10px;letter-spacing:0.08em;color:#555450;font-family:ui-monospace,monospace">12-MONTH SURGE SPIRAL</div>
        <svg viewBox="0 0 136 132" role="img" aria-label="NYT风格12个月风险螺旋波图">
          <circle cx="68" cy="66" r="24" fill="none" stroke="#DDD9D0" stroke-width="0.7" stroke-dasharray="2 2"/>
          <circle cx="68" cy="66" r="44" fill="none" stroke="#C42026" stroke-width="0.8" stroke-dasharray="3 2" opacity="0.6"/>
          <line x1="68" y1="12" x2="68" y2="120" stroke="#E2DFD7" stroke-width="0.6"/>
          <line x1="14" y1="66" x2="122" y2="66" stroke="#E2DFD7" stroke-width="0.6"/>
          ${spiralSegments}
          <text x="68" y="10" text-anchor="middle" fill="#555450" font-size="8.5" font-family="ui-monospace,monospace">JAN</text>
          <text x="128" y="69" text-anchor="end" fill="#555450" font-size="8.5" font-family="ui-monospace,monospace">APR</text>
          <text x="68" y="129" text-anchor="middle" fill="#555450" font-size="8.5" font-family="ui-monospace,monospace">JUL</text>
          <text x="14" y="69" fill="#C42026" font-size="8.5" font-weight="700" font-family="ui-monospace,monospace">Q4!</text>
        </svg>
        <div style="border-top:1px solid #D4D1C8;padding-top:6px;margin-top:4px">
          <div style="font-family:'Noto Serif SC',Georgia,serif;font-size:28px;font-weight:700;color:#C42026;line-height:1;font-variant-numeric:tabular-nums">41.1%</div>
          <div style="font-size:10.5px;color:#141414;font-weight:600;margin-top:3px">6 / 40 渠道击穿 35% 警戒线</div>
        </div>
      </div>
      <!-- Right: FT Doubling-Time Fan + Hairy Cohort + WaPo Simulitis Contagion Strip -->
      <div>
        <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:10px;margin-bottom:6px;flex-wrap:wrap">
          <div style="font-family:'Noto Serif SC',Georgia,serif;font-size:15.5px;font-weight:700;line-height:1.25">失控轨迹已追平“30天翻倍”斜率，须立即隔离直营费率外溢</div>
          <div style="text-align:right">
            <div style="font-size:9px;color:#555450;font-family:ui-monospace,monospace">SIMULITIS CLUSTER · 42 NODES</div>
            <svg viewBox="0 0 164 38" style="width:154px;margin-left:auto" role="img" aria-label="华盛顿邮报Simulitis粒子群分布">
              <rect x="0.5" y="0.5" width="163" height="37" fill="#FFFFFF" stroke="#D4D1C8" stroke-width="0.8"/>
              <line x1="120" y1="2" x2="120" y2="36" stroke="#C42026" stroke-width="0.9" stroke-dasharray="2 2"/>
              ${swarmDots}
            </svg>
          </div>
        </div>
        <svg viewBox="0 0 490 144" role="img" aria-label="FT对数倍增斜率扇形与群体轨迹图">
          <!-- Breach threshold band -->
          <rect x="38" y="10" width="440" height="38" fill="#C42026" opacity="0.065"/>
          <line x1="38" y1="48" x2="478" y2="48" stroke="#C42026" stroke-width="1.15" stroke-dasharray="4 3"/>
          <!-- FT Doubling-rate diagonal fan rays -->
          <line x1="38" y1="118" x2="296" y2="12" stroke="#9E9B93" stroke-width="0.8" stroke-dasharray="2 3"/>
          <text x="302" y="21" text-anchor="start" fill="#555450" font-size="8.8" font-family="ui-monospace,monospace">30天翻倍参考线</text>
          <line x1="38" y1="118" x2="478" y2="32" stroke="#9E9B93" stroke-width="0.8" stroke-dasharray="2 3"/>
          <text x="472" y="42" text-anchor="end" fill="#555450" font-size="8.8" font-family="ui-monospace,monospace">60天翻倍</text>
          <text x="44" y="22" fill="#C42026" font-size="9.5" font-weight="700">警戒红线：35% 承载上限（ICU 阈值）</text>
          <!-- Baseline & ticks -->
          <line x1="38" y1="124" x2="478" y2="124" stroke="#141414" stroke-width="1"/>
          <g fill="#555450" font-size="9" font-family="ui-monospace,monospace">
            <text x="33" y="51" text-anchor="end">35%</text><text x="33" y="88" text-anchor="end">22%</text><text x="33" y="126" text-anchor="end">10%</text>
            <text x="38" y="138">T0 起点</text><text x="184" y="138" text-anchor="middle">+30d</text><text x="330" y="138" text-anchor="middle">+60d</text><text x="478" y="138" text-anchor="end">+90d</text>
          </g>
          <!-- Hairy cohort background (10 muted neutral lines) -->
          <g fill="none" stroke="#C7C4BC" stroke-width="1.05">
            <path d="M38 112 Q160 108 290 103 T478 96"/><path d="M38 106 Q170 102 300 94 T478 86"/>
            <path d="M38 115 Q165 113 310 110 T478 106"/><path d="M38 100 Q150 95 280 88 T478 78"/>
            <path d="M38 118 Q180 112 320 104 T478 99"/><path d="M38 109 Q160 106 295 98 T478 91"/>
            <path d="M38 103 Q175 98 315 90 T478 82"/><path d="M38 114 Q165 110 305 101 T478 94"/>
          </g>
          <!-- Secondary blue watch trajectory -->
          <path d="M38 104 C140 96, 240 84, 340 72 C400 66, 440 62, 478 58" fill="none" stroke="#2C5C8A" stroke-width="1.6"/>
          <text x="472" y="69" text-anchor="end" fill="#2C5C8A" font-size="9.2" font-weight="700" paint-order="stroke" stroke="#F7F6F3" stroke-width="3">电商促销组 31.2%</text>
          <!-- Focal crimson runaway trajectory -->
          <path d="M38 102 C135 94, 215 76, 286 48 C355 24, 415 18, 478 14" fill="none" stroke="#C42026" stroke-width="2.6"/>
          <circle cx="286" cy="48" r="3.6" fill="#FFFFFF" stroke="#C42026" stroke-width="1.8"/>
          <circle cx="478" cy="14" r="4" fill="#C42026"/>
          <text x="294" y="62" fill="#C42026" font-size="9.5" font-weight="700" paint-order="stroke" stroke="#F7F6F3" stroke-width="3.5">第 45 天击穿阈值</text>
          <text x="470" y="29" text-anchor="end" fill="#C42026" font-size="10.2" font-weight="700" paint-order="stroke" stroke="#F7F6F3" stroke-width="3.5">直营门店 41.1%</text>
        </svg>
      </div>
    </div>
    ${modalityFooter(p, '#D4D1C8', '#555450')}
  </section>

  <!-- 07. SCMP x NATIONAL GEOGRAPHIC ARCHITECTURAL CUTAWAY -->
  <section class="spread s-scmp">
    <div class="meta-strip" style="color:#585D63;border-bottom:1px solid #CFC7B8;padding-bottom:6px;margin-bottom:8px">
      <span>07 · ${s.id} · SOUTH CHINA MORNING POST × NATIONAL GEOGRAPHIC</span>
      <span>ARCHITECTURAL SECTION CUTAWAY · 45° WALL HATCH · RADIAL LEADERS</span>
    </div>
    <div style="font-family:'Noto Serif SC',Georgia,serif;font-size:18px;font-weight:700;line-height:1.25;margin-bottom:3px">解剖渠道价值链：为什么“先涨 RRP”反而会让利润从底部裂口漏光</div>
    <div style="font-size:11.5px;color:#585D63;margin-bottom:6px">Malofiej 视觉新闻剖面文法：真实双层剖切壁厚（45° 建筑剖面线）+ 内部流体与调压阀腔室 + 零交叉放射引注。</div>
    <svg viewBox="0 0 680 202" role="img" aria-label="SCMP建筑工程剖面解剖图与放射引注">
      <defs>
        <pattern id="scmp-wall-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="5" height="5" fill="#E3DCCE"/>
          <line x1="0" y1="0" x2="0" y2="5" stroke="#585D63" stroke-width="0.9"/>
        </pattern>
        <linearGradient id="scmp-blue-fluid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#356D8A"/><stop offset="100%" stop-color="#1E4E68"/>
        </linearGradient>
        <linearGradient id="scmp-amber-fluid" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#C4882E"/><stop offset="100%" stop-color="#8F5710"/>
        </linearGradient>
      </defs>
      <!-- Subtle architectural elevation baseline & scale -->
      <line x1="158" y1="176" x2="522" y2="176" stroke="#CFC7B8" stroke-width="1"/>
      <text x="158" y="191" fill="#585D63" font-size="8.8" font-family="ui-monospace,monospace">ELEVATION CUT A–A · SCALE 1:100</text>
      <text x="522" y="191" text-anchor="end" fill="#585D63" font-size="8.8" font-family="ui-monospace,monospace">PRESSURE UNIT: ¥100M / CHAMBER</text>

      <!-- Architectural double-walled cutaway cross-section (center x=178..502, y=38..164) -->
      <!-- Outer structural shell with 45° section-cut hatching -->
      <path d="M178 52 L502 52 L502 162 L438 162 L430 148 L420 162 L178 162 Z" fill="url(#scmp-wall-hatch)" stroke="#1F2429" stroke-width="1.3"/>
      <!-- Top RRP intake flange chimney -->
      <rect x="316" y="28" width="48" height="24" fill="url(#scmp-wall-hatch)" stroke="#1F2429" stroke-width="1.2"/>
      <rect x="308" y="24" width="64" height="6" fill="#FAF8F3" stroke="#1F2429" stroke-width="1.1"/>
      <rect x="326" y="30" width="28" height="28" fill="#FAF8F3"/>
      <!-- Downward pressure arrow inside intake -->
      <path d="M340 34 L340 52 M334 46 L340 52 L346 46" fill="none" stroke="#B53B2A" stroke-width="1.8" stroke-linecap="round"/>

      <!-- Chamber 1: Primary Distributor Tank (left interior) -->
      <rect x="190" y="64" width="106" height="86" fill="#FAF8F3" stroke="#1F2429" stroke-width="1.1"/>
      <rect x="191" y="84" width="104" height="65" fill="url(#scmp-blue-fluid)" opacity="0.9"/>
      <line x1="191" y1="84" x2="295" y2="84" stroke="#FAF8F3" stroke-width="1.2" opacity="0.7"/>
      <!-- Sight-glass graduation ticks inside Chamber 1 -->
      <g stroke="#FAF8F3" stroke-width="0.9" opacity="0.85">
        <line x1="198" y1="96" x2="206" y2="96"/><line x1="198" y1="112" x2="210" y2="112"/><line x1="198" y1="128" x2="206" y2="128"/>
      </g>
      <text x="244" y="120" text-anchor="middle" fill="#FAF8F3" font-size="11" font-weight="700" font-family="ui-monospace,monospace">68.9%</text>
      <text x="244" y="134" text-anchor="middle" fill="#FAF8F3" font-size="8.8" opacity="0.9">经销主干流量</text>

      <!-- Connecting bolted flange pipe 1->2 -->
      <rect x="296" y="102" width="16" height="16" fill="#1E4E68" stroke="#1F2429" stroke-width="1"/>
      <line x1="304" y1="98" x2="304" y2="122" stroke="#1F2429" stroke-width="2"/>

      <!-- Chamber 2: Rebate / Margin Throttle Valve Chamber (center) -->
      <rect x="312" y="64" width="64" height="86" fill="#FAF8F3" stroke="#1F2429" stroke-width="1.1"/>
      <rect x="313" y="108" width="62" height="41" fill="url(#scmp-amber-fluid)" opacity="0.82"/>
      <!-- Mechanical butterfly baffle & spoked handwheel -->
      <circle cx="344" cy="94" r="15" fill="#FAF8F3" stroke="#1F2429" stroke-width="1.3"/>
      <circle cx="344" cy="94" r="9" fill="none" stroke="#9C6214" stroke-width="1.4"/>
      <line x1="331" y1="94" x2="357" y2="94" stroke="#1F2429" stroke-width="1.1"/>
      <line x1="344" y1="81" x2="344" y2="107" stroke="#1F2429" stroke-width="1.1"/>
      <circle cx="344" cy="94" r="3" fill="#9C6214"/>

      <!-- Connecting pipe 2->3 -->
      <rect x="376" y="114" width="16" height="14" fill="#9C6214" stroke="#1F2429" stroke-width="1"/>

      <!-- Chamber 3: Retail Margin Reservoir + Bottom Fracture Breach (right) -->
      <rect x="392" y="64" width="98" height="86" fill="#FAF8F3" stroke="#1F2429" stroke-width="1.1"/>
      <rect x="393" y="116" width="96" height="33" fill="url(#scmp-amber-fluid)" opacity="0.55"/>
      <!-- Fractured crimson breach jets piercing the hatched floor slab -->
      <path d="M424 146 L418 164 L436 164 L434 146 Z" fill="#B53B2A"/>
      <path d="M422 164 Q420 171 414 174 M428 164 L428 175 M434 164 Q438 171 444 174" fill="none" stroke="#B53B2A" stroke-width="1.6" stroke-linecap="round"/>
      <ellipse cx="429" cy="176" rx="28" ry="4.2" fill="#B53B2A" opacity="0.32"/>
      <!-- Mini pressure gauge inside Chamber 3 -->
      <circle cx="468" cy="84" r="11" fill="#FAF8F3" stroke="#1F2429" stroke-width="1"/>
      <line x1="468" y1="84" x2="475" y2="78" stroke="#B53B2A" stroke-width="1.5"/>
      <circle cx="468" cy="84" r="1.8" fill="#1F2429"/>

      <!-- 5 Non-Crossing Radial 1px Callout Leaders with Double-Ring Anchors -->
      <!-- 01 Left-top -->
      <polyline points="212,92 162,92 146,56 130,56" fill="none" stroke="#1F2429" stroke-width="0.9"/>
      <circle cx="212" cy="92" r="3.2" fill="#FAF8F3" stroke="#1E4E68" stroke-width="1.8"/>
      <text x="124" y="52" text-anchor="end" fill="#1E4E68" font-size="10.2" font-weight="700">01 供货主干腔</text>
      <text x="124" y="65" text-anchor="end" fill="#585D63" font-size="9.4">¥20.15亿核心底盘</text>

      <!-- 02 Left-bottom routed cleanly beneath tank slab (zero crossing over Chamber 1 label) -->
      <polyline points="344,110 344,170 154,170 140,136 130,136" fill="none" stroke="#1F2429" stroke-width="0.9"/>
      <circle cx="344" cy="110" r="3.2" fill="#FAF8F3" stroke="#1F2429" stroke-width="1.6"/>
      <text x="124" y="132" text-anchor="end" fill="#1F2429" font-size="10.2" font-weight="700">02 返利调压阀</text>
      <text x="124" y="145" text-anchor="end" fill="#585D63" font-size="9.4">压代理利润即降压</text>

      <!-- 03 Top-right intake -->
      <polyline points="372,30 492,30 510,20 532,20" fill="none" stroke="#B53B2A" stroke-width="0.9"/>
      <circle cx="372" cy="30" r="3" fill="#B53B2A"/>
      <text x="538" y="18" fill="#B53B2A" font-size="10.2" font-weight="700">03 RRP 涨价加压口</text>
      <text x="538" y="31" fill="#585D63" font-size="9.4">未堵漏先加压必爆裂</text>

      <!-- 04 Right-mid -->
      <polyline points="468,84 510,84 522,84 532,84" fill="none" stroke="#1F2429" stroke-width="0.9"/>
      <circle cx="468" cy="84" r="3" fill="#9C6214"/>
      <text x="538" y="81" fill="#9C6214" font-size="10.2" font-weight="700">04 终端零售毛利池</text>
      <text x="538" y="94" fill="#585D63" font-size="9.4">仅留存浅层水位</text>

      <!-- 05 Right-bottom crimson breach -->
      <polyline points="436,158 510,158 522,146 532,146" fill="none" stroke="#B53B2A" stroke-width="1"/>
      <circle cx="436" cy="158" r="3.2" fill="#B53B2A"/>
      <text x="538" y="143" fill="#B53B2A" font-size="10.2" font-weight="700">05 底部 6 处串货裂口</text>
      <text x="538" y="156" fill="#585D63" font-size="9.4">先止血封堵，再谈提价</text>
    </svg>
    ${modalityFooter(s, '#CFC7B8', '#585D63')}
  </section>

  <!-- 08. DATA HUMANISM (Giorgia Lupi x Federica Fragapane x Nadieh Bremer Tapestry) -->
  <section class="spread s-humanism">
    <div class="meta-strip" style="color:#5D5662;margin-bottom:8px">
      <span>08 · ${h.id} · GIORGIA LUPI × FRAGAPANE × NADIEH BREMER</span>
      <span>ACCURAT HOW-TO-READ KEY · CELESTIAL BOTANICAL TAPESTRY</span>
    </div>
    <div class="hum-grid">
      <!-- Authentic Accurat / Fragapane "How to Read" Decoding Card -->
      <div class="hum-legend">
        <div style="font-family:'Noto Serif SC',Georgia,serif;font-size:12.5px;font-weight:700;color:#242026;border-bottom:1px solid #DDD3C5;padding-bottom:5px;margin-bottom:6px">如何阅读 / How to Read</div>
        <svg viewBox="0 0 206 156" role="img" aria-label="Accurat风格精细符号解码图例">
          <!-- Anatomy glyph -->
          <path d="M36 116 Q30 72 56 36" fill="none" stroke="#5C4B73" stroke-width="1.3"/>
          <g transform="translate(56,36) rotate(22)">
            <ellipse cx="0" cy="-10" rx="10" ry="20" fill="#5C4B73" opacity="0.2" stroke="#5C4B73" stroke-width="0.9"/>
            <ellipse cx="-6" cy="-5" rx="6" ry="14" transform="rotate(-18)" fill="#5C4B73" opacity="0.16" stroke="#5C4B73" stroke-width="0.7"/>
            <ellipse cx="6" cy="-5" rx="6" ry="14" transform="rotate(18)" fill="#5C4B73" opacity="0.16" stroke="#5C4B73" stroke-width="0.7"/>
            <line x1="0" y1="3" x2="0" y2="-24" stroke="#5C4B73" stroke-width="0.9"/>
            <circle cx="0" cy="0" r="3" fill="#FFFDF9" stroke="#5C4B73" stroke-width="1.3"/>
          </g>
          <circle cx="42" cy="70" r="2" fill="#5C4B73"/><circle cx="48" cy="78" r="2" fill="#5C4B73"/>
          <!-- Dotted annotation lines -->
          <line x1="72" y1="26" x2="96" y2="26" stroke="#5D5662" stroke-width="0.7" stroke-dasharray="2 2"/>
          <text x="100" y="29" fill="#242026" font-size="9.2" font-weight="600">叠层花瓣 = 营收规模</text>
          <line x1="60" y1="52" x2="96" y2="52" stroke="#5D5662" stroke-width="0.7" stroke-dasharray="2 2"/>
          <text x="100" y="55" fill="#242026" font-size="9.2">弧径长度 = 同比增速</text>
          <line x1="52" y1="76" x2="96" y2="76" stroke="#5D5662" stroke-width="0.7" stroke-dasharray="2 2"/>
          <text x="100" y="79" fill="#242026" font-size="9.2">伴星微点 = 核心 SKU</text>
          <line x1="40" y1="104" x2="96" y2="104" stroke="#5D5662" stroke-width="0.7" stroke-dasharray="2 2"/>
          <text x="100" y="107" fill="#B34B3E" font-size="9.2" font-weight="600">虚茎实心 = 费率告警</text>
          <!-- Mineral palette swatches -->
          <g transform="translate(8,128)">
            <circle cx="6" cy="6" r="4" fill="#5C4B73"/><text x="14" y="9" fill="#5D5662" font-size="8.6">经销</text>
            <circle cx="52" cy="6" r="4" fill="#3B6E5C"/><text x="60" y="9" fill="#5D5662" font-size="8.6">电商</text>
            <circle cx="98" cy="6" r="4" fill="#996515"/><text x="106" y="9" fill="#5D5662" font-size="8.6">集成</text>
            <circle cx="144" cy="6" r="4" fill="#B34B3E"/><text x="152" y="9" fill="#B34B3E" font-size="8.6">直营</text>
          </g>
        </svg>
      </div>
      <!-- Celestial Botanical Tapestry (7 layered glyphs on concentric dotted orbits) -->
      <div>
        <div style="font-family:'Noto Serif SC',Georgia,serif;font-size:15.5px;font-weight:700;margin-bottom:2px">七大核心渠道的多维“生长织锦”（一图同时编码 5 个维度）</div>
        <div style="font-size:11px;color:#5D5662;margin-bottom:4px">取材 Information is Beautiful 获奖语言：用同心星轨、矿物叠瓣与伴星点阵替代冰冷柱状图。</div>
        <svg viewBox="0 0 444 176" role="img" aria-label="数据人文七大渠道放射织锦星图">
          <!-- Concentric dotted celestial reference orbits -->
          <path d="M168 162 A54 54 0 0 1 276 162" fill="none" stroke="#DDD3C5" stroke-width="0.8" stroke-dasharray="2 3"/>
          <path d="M126 162 A96 96 0 0 1 318 162" fill="none" stroke="#DDD3C5" stroke-width="0.9" stroke-dasharray="2 3"/>
          <path d="M84 162 A138 138 0 0 1 360 162" fill="none" stroke="#DDD3C5" stroke-width="0.8" stroke-dasharray="2 3"/>
          <line x1="48" y1="162" x2="396" y2="162" stroke="#CFC4B4" stroke-width="1"/>
          <text x="364" y="158" fill="#5D5662" font-size="8.2" font-family="ui-monospace,monospace">+80% 增速轨</text>
          ${humSvgGlyphs}
          <!-- Central origin medallion -->
          <circle cx="222" cy="162" r="5" fill="#FFFDF9" stroke="#242026" stroke-width="1.3"/>
          <circle cx="222" cy="162" r="2" fill="#242026"/>
        </svg>
      </div>
    </div>
    ${modalityFooter(h, '#DDD3C5', '#5D5662')}
  </section>

  <!-- 09. BECK x VIGNELLI 1972 TOPOLOGICAL TRANSIT MAP -->
  <section class="spread s-beck">
    <div class="meta-strip" style="color:#52555A;border-bottom:3px solid #111111;padding-bottom:6px;margin-bottom:8px">
      <span>09 · ${b.id} · HENRY BECK (1931) × MASSIMO VIGNELLI (1972)</span>
      <span>PARALLEL TRUNK CORRIDORS · FARE ZONES · STATION TICKS</span>
    </div>
    <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;margin-bottom:6px">
      <div style="display:flex;align-items:center;gap:5px">
        <span class="beck-badge" style="background:#0046A8">1</span>
        <span class="beck-badge" style="background:#007A4D">2</span>
        <span class="beck-badge" style="background:#9A5800">3</span>
        <span class="beck-badge" style="background:#C8102E">4</span>
        <strong style="font-size:14.5px;margin-left:4px">全渠道决策与止血多线拓扑图（平行轨道间距 + 分区带）</strong>
      </div>
      <span style="font-family:ui-monospace,monospace;font-size:10px;color:#52555A">OCTILINEAR 45° / 90°</span>
    </div>
    <svg viewBox="0 0 680 156" role="img" aria-label="Beck与Vignelli多线平行地铁拓扑图">
      <!-- Vignelli subtle fare-zone backdrop bands -->
      <rect x="0" y="4" width="218" height="146" fill="#F7F7F5"/>
      <rect x="218" y="4" width="252" height="146" fill="#FFFFFF"/>
      <rect x="470" y="4" width="210" height="146" fill="#F7F7F5"/>
      <!-- Subtle Vignelli stylized 45-deg river / risk boundary ribbon -->
      <polyline points="424,4 424,52 462,90 462,150" fill="none" stroke="#E4EEF7" stroke-width="14" stroke-linejoin="round"/>
      <text x="12" y="17" fill="#52555A" font-size="8.8" font-weight="700" font-family="ui-monospace,monospace">ZONE 1 · 供货输入区</text>
      <text x="228" y="17" fill="#52555A" font-size="8.8" font-weight="700" font-family="ui-monospace,monospace">ZONE 2 · 定价与止血中枢</text>
      <text x="668" y="17" text-anchor="end" fill="#52555A" font-size="8.8" font-weight="700" font-family="ui-monospace,monospace">ZONE 3 · 利润结算环</text>

      <!-- Parallel bundled trunk corridors (exact 6.5px centerline spacing = 2px crisp white gap) -->
      <!-- Line 1 (Blue #0046A8): Distributor main trunk -->
      <polyline points="38,44 218,44 246,72 486,72 642,72" fill="none" stroke="#0046A8" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
      <!-- Line 2 (Green #007A4D): E-commerce express -->
      <polyline points="38,118 214,118 249,83 482,83 516,49 642,49" fill="none" stroke="#007A4D" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
      <!-- Line 3 (Ochre #9A5800): B2B Integrator branch joining trunk -->
      <polyline points="38,79 182,79 208,79 246,79 486,79 522,115 642,115" fill="none" stroke="#9A5800" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>
      <!-- Line 4 (Crimson #C8102E): Leakage bypass from central interchange -->
      <polyline points="262,89 322,89 356,123 494,123" fill="none" stroke="#C8102E" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>

      <!-- Beck 1931 signature perpendicular station tick marks -->
      <line x1="128" y1="36" x2="128" y2="44" stroke="#0046A8" stroke-width="3.2"/>
      <line x1="128" y1="118" x2="128" y2="126" stroke="#007A4D" stroke-width="3.2"/>
      <line x1="392" y1="64" x2="392" y2="72" stroke="#0046A8" stroke-width="3.2"/>
      <line x1="576" y1="41" x2="576" y2="49" stroke="#007A4D" stroke-width="3.2"/>

      <!-- Multi-track Interchange Capsules (white fill, bold black ring spanning bundled tracks) -->
      <rect x="242" y="65" width="22" height="30" rx="11" fill="#FFFFFF" stroke="#111111" stroke-width="2.6"/>
      <rect x="472" y="65" width="22" height="26" rx="11" fill="#FFFFFF" stroke="#111111" stroke-width="2.6"/>

      <!-- Terminal Line Roundels at both ends -->
      <g font-size="9.5" font-weight="800" fill="#FFFFFF" text-anchor="middle">
        <circle cx="32" cy="44" r="9" fill="#0046A8"/><text x="32" y="47.5">1</text>
        <circle cx="32" cy="79" r="9" fill="#9A5800"/><text x="32" y="82.5">3</text>
        <circle cx="32" cy="118" r="9" fill="#007A4D"/><text x="32" y="121.5">2</text>
        <circle cx="648" cy="49" r="9" fill="#007A4D"/><text x="648" y="52.5">2</text>
        <circle cx="648" cy="72" r="9" fill="#0046A8"/><text x="648" y="75.5">1</text>
        <circle cx="648" cy="115" r="9" fill="#9A5800"/><text x="648" y="118.5">3</text>
        <circle cx="496" cy="123" r="8.5" fill="#C8102E" stroke="#111111" stroke-width="1.5"/><text x="496" y="126.5">4</text>
      </g>

      <!-- Crisp, zero-collision Vignelli station labels -->
      <g font-size="10" fill="#111111" font-weight="700">
        <text x="128" y="32" text-anchor="middle">价格带校准站</text>
        <text x="128" y="140" text-anchor="middle" fill="#007A4D">直连快轨站</text>
        <text x="270" y="57" text-anchor="start">中枢 · 止血闸</text>
        <text x="392" y="57" text-anchor="middle" fill="#52555A" font-weight="600">返利结算</text>
        <text x="488" y="57" text-anchor="end">Q4 合流站</text>
        <text x="576" y="36" text-anchor="middle" fill="#007A4D">电商增量终点</text>
        <text x="632" y="88" text-anchor="end" fill="#0046A8">稳态毛利池</text>
        <text x="632" y="132" text-anchor="end" fill="#9A5800">集成专项池</text>
        <text x="484" y="140" text-anchor="end" fill="#C8102E">直营失血隔离终点</text>
      </g>
    </svg>
    ${modalityFooter(b, '#D0D2D6', '#52555A')}
  </section>

  <!-- 10. BRAUN / DIETER RAMS T3 + ET66 HARDWARE INSTRUMENT -->
  <section class="spread s-braun">
    <div class="braun-faceplate">
      <div class="meta-strip" style="color:#54534E;border-bottom:1px solid #C4C0B6;padding-bottom:6px;margin-bottom:10px">
        <span>10 · ${r.id} · DIETER RAMS × BRAUN (T3 / SK4 / ET66)</span>
        <span>ANODIZED ALUMINUM · PERFORATED GRILLE · ANALOG DIAL</span>
      </div>
      <div class="braun-grid-3">
        <!-- Left: Authentic Braun T3 / SK4 Perforated Acoustic Grille -->
        <div class="braun-bay" style="display:flex;flex-direction:column;justify-content:space-between;align-items:center;padding:10px 8px">
          <svg viewBox="0 0 100 148" style="width:94px" role="img" aria-label="博朗T3标志性圆形冲孔阵列表面">
            ${braunGrille}
          </svg>
          <div style="font-family:'Helvetica Neue',Arial,sans-serif;font-size:11px;font-weight:800;letter-spacing:0.16em;color:#1A1A18;margin-top:4px">BRAUN <span style="font-weight:400;color:#54534E">IG-10</span></div>
        </div>
        <!-- Center: Recessed Semicircular Analog Precision Meter + Vernier Slider -->
        <div class="braun-bay" style="padding:10px 12px">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
            <span style="font-family:ui-monospace,monospace;font-size:9.5px;letter-spacing:0.08em;color:#54534E">ELASTICITY METER · CLASS 0.5</span>
            <span style="font-size:9.8px;font-weight:700;color:#266B47"><span style="display:inline-block;width:6.5px;height:6.5px;border-radius:999px;background:#266B47;margin-right:4px"></span>LOCKED</span>
          </div>
          <svg viewBox="0 0 280 144" role="img" aria-label="博朗半圆精密指针表盘与物理游标尺">
            <!-- Recessed cream glass meter window -->
            <rect x="6" y="4" width="268" height="106" rx="3" fill="#FAF9F4" stroke="#BDB9AF" stroke-width="1.2"/>
            <!-- Subtle glass sheen -->
            <path d="M8 6 L272 6 L272 28 Q140 16 8 28 Z" fill="#FFFFFF" opacity="0.55"/>
            <!-- Safe green arc & Braun orange danger arc -->
            <path d="M140 28 A76 76 0 0 1 196 52" fill="none" stroke="#266B47" stroke-width="3.2"/>
            <path d="M196 52 A76 76 0 0 1 212 78" fill="none" stroke="#C74317" stroke-width="3.2"/>
            ${dialTicks}
            <g fill="#54534E" font-size="8.6" font-family="ui-monospace,monospace" text-anchor="middle">
              <text x="92" y="90">0</text><text x="108" y="66">25</text><text x="140" y="55">50</text><text x="172" y="66">75</text><text x="188" y="90">100</text>
            </g>
            <!-- Needle shadow + Braun burnt-orange precision pointer -->
            <line x1="${(dialCx + 1.5).toFixed(1)}" y1="${(dialCy + 1.5).toFixed(1)}" x2="${(nx + 1.5).toFixed(1)}" y2="${(ny + 1.5).toFixed(1)}" stroke="rgba(0,0,0,0.14)" stroke-width="2.2" stroke-linecap="round"/>
            <line x1="${dialCx}" y1="${dialCy}" x2="${nx.toFixed(1)}" y2="${ny.toFixed(1)}" stroke="#C74317" stroke-width="2.1" stroke-linecap="round"/>
            <!-- Machined brass/graphite pivot screw cap -->
            <circle cx="${dialCx}" cy="${dialCy}" r="7.5" fill="#2A2926" stroke="#C4C0B6" stroke-width="1.2"/>
            <circle cx="${dialCx}" cy="${dialCy}" r="2.6" fill="#ECEAE4"/>
            <text x="16" y="102" fill="#C74317" font-size="9.2" font-weight="700" font-family="ui-monospace,monospace">SET 74.0%</text>
            <text x="264" y="102" text-anchor="end" fill="#266B47" font-size="9.2" font-weight="700" font-family="ui-monospace,monospace">SAFE ZONE</text>
            <!-- Recessed physical vernier slider track underneath -->
            <rect x="14" y="122" width="252" height="7" rx="3.5" fill="#DBD8CF" stroke="#BDB9AF" stroke-width="0.9"/>
            <rect x="14" y="122" width="186" height="7" rx="3.5" fill="#2A2926"/>
            <rect x="192" y="116" width="18" height="19" rx="2.5" fill="#1A1A18" stroke="#54534E" stroke-width="0.8"/>
            <line x1="201" y1="119" x2="201" y2="132" stroke="#C74317" stroke-width="2"/>
          </svg>
        </div>
        <!-- Right: Readout + Authentic Braun ET66 Circular Tactile Keycaps -->
        <div class="braun-bay" style="display:flex;flex-direction:column;justify-content:space-between;padding:10px 12px">
          <div style="background:#EAE8DF;border:1px solid #C4C0B6;padding:8px 10px;border-radius:2px">
            <div style="font-family:ui-monospace,monospace;font-size:9px;color:#54534E;letter-spacing:0.08em">MARGIN OUTPUT</div>
            <div style="font-size:26px;font-weight:700;letter-spacing:-0.02em;line-height:1.08;margin-top:2px;font-variant-numeric:tabular-nums">29.4<span style="font-size:13px;color:#54534E;margin-left:2px">%</span></div>
            <div style="font-size:10px;color:#266B47;font-weight:700;margin-top:2px">▲ +1.8pp VS BASELINE</div>
          </div>
          <!-- Iconic Braun ET66 tactile round keycap matrix -->
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:7px;margin-top:10px">
            <span class="braun-key is-dark">C</span>
            <span class="braun-key is-grey">M+</span>
            <span class="braun-key is-ochre">±</span>
            <span class="braun-key is-grey">1</span>
            <span class="braun-key is-green">OK</span>
            <span class="braun-key is-orange">GO</span>
          </div>
          <div style="font-family:ui-monospace,monospace;font-size:8.8px;color:#54534E;text-align:center;margin-top:6px">ET66 TACTILE KEY MATRIX</div>
        </div>
      </div>
      ${modalityFooter(r, '#C4C0B6', '#54534E')}
    </div>
  </section>`;
}

export function buildThemeGalleryHTML(themes, { group = 'all' } = {}) {
  const showCore = group === 'all' || group === 'core';
  const showAward = group === 'all' || group === 'award';
  const title =
    group === 'award'
      ? '新增五大获奖与创意流派 · 全模态底座预览（V3）'
      : group === 'core'
        ? '五大核心出版与科学制图流派（V3）'
        : '十大经典视觉流派 · 报告 / 图表 / 流程图 / 隐喻图统一底座（V3）';
  const subtitle =
    group === 'award'
      ? '取材自 COVID 获奖数据新闻（NYT / WaPo / Reuters）、南华早报 Malofiej 解剖图、Information is Beautiful 数据人文、Beck/Vignelli 地铁拓扑与 Dieter Rams 博朗实体仪表（全部通过 WCAG AA 校验）。'
      : '十套零重叠的骨架级视觉世界，每套同时定义报告排版、数据图表、流程图拓扑与 Route A3 隐喻图艺术指导（全部通过 WCAG AA 校验）。';

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${title}</title>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", system-ui, sans-serif; color: var(--foreground, #e5e9f0); }
  .gal { max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 16px; }
  .gal-top h1 { margin: 0 0 4px; font-size: 19px; }
  .gal-top p { margin: 0; font-size: 12.5px; color: var(--muted-foreground, #8b95a5); line-height: 1.5; }
  .grp-label { font-family: ui-monospace, monospace; font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted-foreground, #8b95a5); padding-top: 6px; border-bottom: 1px solid rgba(148,163,184,0.22); padding-bottom: 4px; }
  .spread { border-radius: var(--radius, 10px); overflow: hidden; border: 1px solid rgba(148,163,184,0.22); }
  svg { width: 100%; height: auto; display: block; }
  .meta-strip { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; font-family: ui-monospace, monospace; font-size: 10.5px; letter-spacing: 0.05em; text-transform: uppercase; }
  .mod-bar { display: flex; justify-content: space-between; flex-wrap: wrap; gap: 8px; margin-top: 10px; padding-top: 7px; font-family: ui-monospace, monospace; font-size: 10px; letter-spacing: 0.02em; }

  /* 01-05 CORE */
  .s-nature { background: #FFFFFF; color: #111111; padding: 16px 20px; font-family: "Helvetica Neue", Arial, "PingFang SC", sans-serif; }
  .nat-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 22px; margin-top: 10px; }
  .nat-cap { margin-top: 10px; padding-top: 8px; border-top: 1px solid #111111; font-size: 11.5px; line-height: 1.5; color: #4A5058; }

  .s-ft { background: #FFF1E5; color: #1D1B1A; padding: 18px 20px; font-family: -apple-system, "PingFang SC", sans-serif; }
  .ft-bar { width: 48px; height: 4px; background: #1D1B1A; margin-bottom: 8px; }
  .ft-h2 { margin: 0 0 6px; font-family: "Noto Serif SC", Georgia, serif; font-size: 19px; line-height: 1.25; font-weight: 700; }
  .ft-kpis { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); border-top: 1px solid #DEC9B7; border-bottom: 1px solid #DEC9B7; padding: 10px 0; margin: 10px 0 12px; }
  .ft-kpi { padding-right: 14px; }
  .ft-kpi + .ft-kpi { border-left: 1px solid #DEC9B7; padding-left: 14px; }

  .s-tufte { background: #FAF8F2; color: #111111; font-family: "Noto Serif SC", Georgia, serif; }
  .uni-band { background: #111111; color: #FAF8F2; padding: 14px 20px; display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px; font-family: "Helvetica Neue", Arial, "PingFang SC", sans-serif; }
  .uni-body { padding: 14px 20px 10px; display: grid; grid-template-columns: minmax(0, 1fr) 195px; gap: 22px; align-items: start; }
  .sidenote { font-size: 11px; line-height: 1.55; color: #57554E; border-top: 1px solid #CBC6B8; padding-top: 7px; margin-bottom: 10px; }

  .s-feltron { background: #0D0F12; color: #F2F4F8; padding: 16px 20px; font-family: "Helvetica Neue", Inter, "PingFang SC", sans-serif; }
  .fel-ruler { height: 7px; border-bottom: 1px solid #2A313D; background: repeating-linear-gradient(90deg, #2A313D 0 1px, transparent 1px 22px); margin: 8px 0 12px; }
  .fel-nums { display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: 16px; margin-bottom: 12px; }

  .s-imhof { background: #F4EFE4; color: #212A2E; padding: 16px 20px; font-family: "Noto Serif SC", Georgia, serif; }
  .imhof-frame { border: 1.5px solid #212A2E; outline: 1px solid #B5AA94; outline-offset: 3px; background: #FAF6EE; padding: 14px 16px; }

  /* 06-10 AWARD-WINNING */
  .s-pandemic { background: #F7F6F3; color: #141414; padding: 15px 18px; font-family: -apple-system, "PingFang SC", sans-serif; }
  .pan-masthead { display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 8px; font-family: ui-monospace, monospace; font-size: 10px; letter-spacing: 0.05em; color: #555450; border-top: 3px solid #141414; border-bottom: 1px solid #141414; padding: 5px 0; margin-bottom: 10px; }
  .pan-layout { display: grid; grid-template-columns: 154px minmax(0, 1fr); gap: 16px; align-items: start; }
  .pan-left { border-right: 1px solid #D4D1C8; padding-right: 14px; }

  .s-scmp { background: #F4F1EA; color: #1F2429; padding: 15px 18px; font-family: -apple-system, "PingFang SC", sans-serif; }

  .s-humanism { background: #FBF7F0; color: #242026; padding: 15px 18px; font-family: -apple-system, "PingFang SC", sans-serif; }
  .hum-grid { display: grid; grid-template-columns: 196px minmax(0, 1fr); gap: 16px; align-items: start; }
  .hum-legend { border: 1px solid #DDD3C5; outline: 1px dashed #DDD3C5; outline-offset: -4px; background: #FFFDF9; padding: 9px 11px; }

  .s-beck { background: #FFFFFF; color: #111111; padding: 15px 18px; font-family: "Helvetica Neue", Arial, "PingFang SC", sans-serif; }
  .beck-badge { display: inline-flex; align-items: center; justify-content: center; width: 19px; height: 19px; border-radius: 999px; color: #FFFFFF; font-size: 10.5px; font-weight: 800; }

  .s-braun { background: #DFDDD5; color: #1A1A18; padding: 12px; font-family: "Helvetica Neue", Arial, "PingFang SC", sans-serif; }
  .braun-faceplate { background: #ECEAE4; border: 1px solid #BDB9AF; border-radius: 4px; box-shadow: inset 0 1px 0 rgba(255,255,255,0.85); padding: 12px 14px; }
  .braun-grid-3 { display: grid; grid-template-columns: 112px minmax(0, 1fr) 168px; gap: 10px; align-items: stretch; }
  .braun-bay { background: #F6F5F0; border: 1px solid #C4C0B6; border-radius: 3px; box-shadow: inset 0 1px 2px rgba(0,0,0,0.04); }
  .braun-key { display: flex; align-items: center; justify-content: center; height: 28px; border-radius: 999px; font-family: ui-monospace, monospace; font-size: 9.5px; font-weight: 700; box-shadow: 0 2px 0 rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.28); }
  .braun-key.is-dark { background: #242320; color: #F6F5F0; }
  .braun-key.is-grey { background: #DCD9D0; color: #1A1A18; border: 1px solid #BDB9AF; }
  .braun-key.is-ochre { background: #946200; color: #FFFFFF; }
  .braun-key.is-green { background: #266B47; color: #FFFFFF; }
  .braun-key.is-orange { background: #C74317; color: #FFFFFF; }

  @media (max-width: 620px) {
    .nat-grid, .uni-body, .ft-kpis, .fel-nums, .pan-layout, .hum-grid, .braun-grid-3 { grid-template-columns: 1fr; }
    .pan-left { border-right: none; padding-right: 0; border-bottom: 1px solid #D4D1C8; padding-bottom: 10px; }
    .ft-kpi + .ft-kpi { border-left: none; padding-left: 0; border-top: 1px solid #DEC9B7; padding-top: 8px; margin-top: 8px; }
  }
</style>
</head>
<body>
<div class="gal">
  <header class="gal-top">
    <h1>${title}</h1>
    <p>${subtitle}</p>
  </header>
  ${showCore ? `${group === 'all' ? '<div class="grp-label">Part I · Core Scientific, Editorial &amp; Cartographic Worlds (01–05)</div>' : ''}${renderCoreSpreads(themes)}` : ''}
  ${showAward ? `${group === 'all' ? '<div class="grp-label">Part II · Award-Winning Crisis, Cutaway, Humanism, Transit &amp; Instrument Worlds (06–10)</div>' : ''}${renderAwardSpreads(themes)}` : ''}
</div>
</body>
</html>`;
}

export const THEME_ROUTING_RULES = [
  {
    id: 'braun-instrument',
    rationale: 'Anodized hardware/instrument precision for manufacturing, battery/semiconductor engineering, SPC yield, tolerance, and SLA telemetry.',
    keywords: ['电池', '固态', '芯片', '硬件', '制造', '量产', '良率', '公差', '产线', '工艺', '传感器', '运维', '可用性', 'sla', 'spc', 'telemetry', 'hardware', 'battery', 'semiconductor', 'manufacturing', 'tolerance', 'yield', 'instrument', 'device']
  },
  {
    id: 'scmp-cutaway',
    rationale: 'Isometric cutaway & numbered callout grammar for exploded assemblies, mechanical housings, architecture sections, and physical mechanisms.',
    keywords: ['爆炸图', '剖切', '剖面', '拆解', '装配', '发动机', '楼层', '建筑', '空间配比', '结构叠层', '光缆', 'exploded', 'cutaway', 'axonometric', 'assembly', 'floorplan', 'architecture', 'anatomy', 'mechanical']
  },
  {
    id: 'nature-plate',
    rationale: 'Open L-axis scientific plate for clinical trials, bioinformatics, statistical diagnostics, A/B experiments, and AI/ML model evaluation.',
    keywords: ['科研', '论文', '实验', '置信区间', '森林图', '火山图', '基因', '临床', '医学', '心电', '模型', '算法', 'roc', 'auc', 'shap', '校准', '混淆矩阵', 'ab实验', 'biology', 'genomics', 'clinical', 'scientific', 'experiment', 'model', 'classifier', 'benchmark']
  },
  {
    id: 'feltron-nocturne',
    rationale: 'Calibrated dark-mode precision for trading/quant markets, orderbook depth, real-time monitoring, cybersecurity, and nocturnal telemetry.',
    keywords: ['量化', '交易', 'k线', '盘口', '深度', '回撤', '有效前沿', '暗色', '深色', '暗夜', '大屏', '安全态势', '风控大屏', 'trading', 'quant', 'ohlc', 'orderbook', 'drawdown', 'crypto', 'nocturne', 'dark', 'cybersecurity', 'realtime']
  },
  {
    id: 'imhof-atlas',
    rationale: 'Cartographic atmospheric atlas for regional maps, logistics hubs, spatial flows, energy grids, climate, and environmental topography.',
    keywords: ['地理', '地图', '省市', '物流', '发运', '基地', '经纬度', '迁徙', '气候', '地形', '能源', '光伏', '风电', '流域', 'geospatial', 'map', 'cartogram', 'logistics', 'migration', 'climate', 'atlas', 'spatial', 'regional']
  },
  {
    id: 'pandemic-ledger',
    rationale: 'High-contrast crisis & accountability ledger for risk audits, fraud/incident post-mortems, compliance, public health, and defect triage.',
    keywords: ['危机', '风控', '欺诈', '审计', '事故', '故障', '警讯', '客诉', '缺陷', '公共卫生', '疫情', '合规', '停机', 'crisis', 'fraud', 'audit', 'incident', 'outage', 'risk', 'compliance', 'pandemic', 'alert']
  },
  {
    id: 'beck-transit',
    rationale: '45°/90° topological trunk-line clarity for microservices, distributed tracing, RPC sequence, network dependencies, and transit/process maps.',
    keywords: ['微服务', '链路', '追踪', '时序', '依赖矩阵', '架构', '拓扑', '协议', '网关', '流程', '泳道', '交通', '地铁', 'microservice', 'trace', 'sequence', 'dependency', 'topology', 'network', 'protocol', 'transit', 'pipeline']
  },
  {
    id: 'data-humanism',
    rationale: 'Warm editorial humanism for user research, audience cohorts, cultural/text analysis, brand sentiment, and narrative storytelling.',
    keywords: ['用户研究', '画像', '文化', '舆情', '词云', '文本', '内容', '社群', '留存', '故事', '调研', '人口', 'humanism', 'culture', 'survey', 'sentiment', 'cohort', 'narrative', 'community', 'editorial-story']
  },
  {
    id: 'tufte-unigrid',
    rationale: 'Dense Swiss Unigrid with marginalia for technical whitepapers, methodology specs, comparative handbooks, and multi-metric scorecards.',
    keywords: ['白皮书', '方法论', '手册', '技术规范', '高密度', '指标表', '对照', '评审规范', 'whitepaper', 'handbook', 'specification', 'scorecard', 'tufte', 'dense', 'methodology']
  },
  {
    id: 'ft-editorial',
    rationale: 'Borderless salmon newsprint for macroeconomics, corporate earnings, P&L bridges, channel revenue/margin briefs, and market commentary.',
    keywords: ['财报', '宏观', '财经', '营收', '毛利率', '渠道', '估值', 'npv', '利润表', '商业评论', '季度经营', 'earnings', 'macro', 'revenue', 'margin', 'valuation', 'dcf', 'financial', 'quarterly', 'commercial']
  }
];

export function recommendTheme(query, { exclude = [] } = {}) {
  const q = String(query || '').trim().toLowerCase();
  const excludeSet = new Set((exclude || []).map(x => String(x).trim().toLowerCase()).filter(Boolean));
  const scored = THEME_ROUTING_RULES
    .filter(r => !excludeSet.has(r.id))
    .map(r => {
      let score = 0;
      const matchedKeywords = [];
      for (const kw of r.keywords) {
        const k = kw.toLowerCase();
        if (q.includes(k)) {
          score += (k.length >= 3 ? 5 : 3);
          matchedKeywords.push(kw);
        }
      }
      return { id: r.id, score, matchedKeywords, rationale: r.rationale };
    })
    .sort((a, b) => b.score - a.score);

  // If zero domain keywords matched, pick tufte-unigrid (neutral high-craft) rather than defaulting everything to ft-editorial
  const top = scored[0]?.score > 0 ? scored[0] : { id: 'tufte-unigrid', score: 0, matchedKeywords: [], rationale: 'Neutral high-craft Unigrid default when no specific domain signals are present (avoids FT-Editorial gravity).' };
  const runnerUp = scored.find(s => s.id !== top.id && s.score > 0) || scored.find(s => s.id !== top.id) || null;
  return {
    recommended: top.id,
    score: top.score,
    matchedKeywords: top.matchedKeywords,
    rationale: top.rationale,
    runnerUp: runnerUp ? { id: runnerUp.id, score: runnerUp.score, matchedKeywords: runnerUp.matchedKeywords } : null,
    candidates: scored.filter(s => s.score > 0).slice(0, 4)
  };
}

function parseArgs(argv) {
  const opts = { list: false, theme: null, recommend: null, exclude: [], polarity: 'international', css: false, styleTag: false, json: false, gallery: null, group: 'all', help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--list') { opts.list = true; continue; }
    if (a === '--css') { opts.css = true; continue; }
    if (a === '--style-tag') { opts.styleTag = true; opts.css = true; continue; }
    if (a === '--json') { opts.json = true; continue; }
    if (a === '--theme' && argv[i + 1]) { opts.theme = argv[++i]; continue; }
    if (a === '--recommend' && argv[i + 1]) { opts.recommend = argv[++i]; continue; }
    if (a === '--exclude' && argv[i + 1]) { opts.exclude.push(...argv[++i].split(',').map(s => s.trim()).filter(Boolean)); continue; }
    if (a === '--polarity' && argv[i + 1]) { opts.polarity = argv[++i]; continue; }
    if (a === '--gallery' && argv[i + 1]) { opts.gallery = resolve(argv[++i]); continue; }
    if (a === '--group' && argv[i + 1]) { opts.group = argv[++i]; continue; }
  }
  return opts;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  const pack = await loadReportThemePack();
  const themes = pack.themes;
  if (opts.help || (!opts.list && !opts.theme && !opts.recommend && !opts.gallery)) {
    console.log(`Usage:
  node scripts/theme-pack.mjs --list
  node scripts/theme-pack.mjs --recommend "<topic or brief>" [--exclude ft-editorial]
  node scripts/theme-pack.mjs --theme <id> --css [--style-tag] [--polarity international|cn-market]
  node scripts/theme-pack.mjs --theme <id> --json [--polarity international|cn-market]
  node scripts/theme-pack.mjs --gallery <out.html> [--group all|core|award]

Themes (${Object.keys(themes).length}): ${Object.keys(themes).join(', ')}`);
    process.exit(opts.help ? 0 : 1);
  }
  if (opts.recommend) {
    console.log(JSON.stringify(recommendTheme(opts.recommend, { exclude: opts.exclude }), null, 2));
    process.exit(0);
  }
  if (opts.list) {
    const summary = Object.values(themes).map(t => ({
      id: t.id,
      group: t.group,
      name: t.name,
      layoutGrammar: t.layoutGrammar,
      axisGrammar: t.axisGrammar,
      flowchartNode: t.flowchart?.nodeStyle,
      flowchartRouting: t.flowchart?.edgeRouting,
      metaphorStudio: t.metaphor?.studio || t.trackBStudio,
      mode: t.mode,
      contrastPass: auditThemeContrast(t).pass
    }));
    console.log(JSON.stringify(summary, null, 2));
    process.exit(0);
  }
  if (opts.gallery) {
    await mkdir(dirname(opts.gallery), { recursive: true });
    await writeFile(opts.gallery, buildThemeGalleryHTML(themes, { group: opts.group }), 'utf8');
    console.log(JSON.stringify({ ok: true, gallery: opts.gallery, group: opts.group, themeCount: Object.keys(themes).length }, null, 2));
    process.exit(0);
  }
  const theme = lookupTheme(pack, opts.theme);
  if (!theme) {
    console.error(`Unknown theme "${opts.theme}". Available: ${Object.keys(themes).join(', ')}`);
    process.exit(1);
  }
  if (opts.css) {
    console.log(renderThemeCSS(theme, { polarity: opts.polarity, wrapStyleTag: opts.styleTag }));
  } else {
    console.log(JSON.stringify({
      ...resolveThemeTokens(theme, { polarity: opts.polarity }),
      contrast: auditThemeContrast(theme)
    }, null, 2));
  }
}
