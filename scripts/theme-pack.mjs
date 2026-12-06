#!/usr/bin/env node
// Curated Iconic Design Theme Pack CLI (V2) — emits structural-grammar CSS (borderless newsprint,
// Nature multi-panel, Tufte/Vignelli Unigrid + Sidenotes, Feltron calibrated noir, Imhof/USGS neatline atlas)
// + WCAG contrast auditing + bespoke 5-world visual gallery.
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
    default:
      return '';
  }
}

export function renderThemeCSS(theme, { polarity = 'international', wrapStyleTag = false } = {}) {
  const t = resolveThemeTokens(theme, { polarity });
  const c = t.colors;
  const css = `/* Infograph Iconic Theme Pack V2: ${t.id} (${t.name}) | grammar=${t.layoutGrammar} | polarity=${t.polarity} | trackB=${t.trackBStudio} */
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

export function buildThemeGalleryHTML(themes) {
  // Five genuinely bespoke mini-spreads — NOT the same 3-KPI SaaS card repeated with 5 hex swaps!
  const n = themes['nature-plate'];
  const f = themes['ft-editorial'];
  const u = themes['tufte-unigrid'];
  const k = themes['feltron-nocturne'];
  const m = themes['imhof-atlas'];

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Infograph 五大经典视觉流派总览（去卡片化骨架级主题）</title>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", system-ui, sans-serif; color: var(--foreground, #e5e9f0); }
  .gal { max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 18px; }
  .gal-top h1 { margin: 0 0 4px; font-size: 20px; }
  .gal-top p { margin: 0; font-size: 12.5px; color: var(--muted-foreground, #8b95a5); line-height: 1.5; }
  .spread { border-radius: var(--radius, 10px); overflow: hidden; border: 1px solid rgba(148,163,184,0.22); }
  svg { width: 100%; height: auto; display: block; }
  .meta-strip { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; font-family: ui-monospace, monospace; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; }

  /* 1. NATURE PLATE */
  .s-nature { background: #FFFFFF; color: #111111; padding: 18px 20px; font-family: "Helvetica Neue", Arial, "PingFang SC", sans-serif; }
  .nat-grid { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: 22px; margin-top: 12px; }
  .nat-cap { margin-top: 12px; padding-top: 8px; border-top: 1px solid #111111; font-size: 11.5px; line-height: 1.5; color: #4A5058; }

  /* 2. FT EDITORIAL */
  .s-ft { background: #FFF1E5; color: #1D1B1A; padding: 20px 22px; font-family: -apple-system, "PingFang SC", sans-serif; }
  .ft-bar { width: 48px; height: 4px; background: #1D1B1A; margin-bottom: 8px; }
  .ft-h2 { margin: 0 0 6px; font-family: "Noto Serif SC", Georgia, serif; font-size: 20px; line-height: 1.25; font-weight: 700; }
  .ft-kpis { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); border-top: 1px solid #DEC9B7; border-bottom: 1px solid #DEC9B7; padding: 10px 0; margin: 12px 0 14px; }
  .ft-kpi { padding-right: 14px; }
  .ft-kpi + .ft-kpi { border-left: 1px solid #DEC9B7; padding-left: 14px; }

  /* 3. TUFTE x VIGNELLI UNIGRID */
  .s-tufte { background: #FAF8F2; color: #111111; font-family: "Noto Serif SC", Georgia, serif; }
  .uni-band { background: #111111; color: #FAF8F2; padding: 14px 20px; display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px; font-family: "Helvetica Neue", Arial, "PingFang SC", sans-serif; }
  .uni-body { padding: 16px 20px 18px; display: grid; grid-template-columns: minmax(0, 1fr) 195px; gap: 22px; align-items: start; }
  .sidenote { font-size: 11px; line-height: 1.55; color: #57554E; border-top: 1px solid #CBC6B8; padding-top: 7px; margin-bottom: 12px; }

  /* 4. FELTRON NOCTURNE */
  .s-feltron { background: #0D0F12; color: #F2F4F8; padding: 18px 20px; font-family: "Helvetica Neue", Inter, "PingFang SC", sans-serif; }
  .fel-ruler { height: 7px; border-bottom: 1px solid #2A313D; background: repeating-linear-gradient(90deg, #2A313D 0 1px, transparent 1px 22px); margin: 10px 0 14px; }
  .fel-nums { display: grid; grid-template-columns: 1.3fr 1fr 1fr; gap: 16px; margin-bottom: 14px; }

  /* 5. IMHOF x USGS ATLAS */
  .s-imhof { background: #F4EFE4; color: #212A2E; padding: 18px 20px; font-family: "Noto Serif SC", Georgia, serif; }
  .imhof-frame { border: 1.5px solid #212A2E; outline: 1px solid #B5AA94; outline-offset: 3px; background: #FAF6EE; padding: 14px 16px; }

  @media (max-width: 600px) {
    .nat-grid, .uni-body, .ft-kpis, .fel-nums { grid-template-columns: 1fr; }
    .ft-kpi + .ft-kpi { border-left: none; padding-left: 0; border-top: 1px solid #DEC9B7; padding-top: 8px; margin-top: 8px; }
  }
</style>
</head>
<body>
<div class="gal">
  <header class="gal-top">
    <h1>五大经典视觉流派 · 骨架级主题总览（V2）</h1>
    <p>彻底告别“圆角卡片盒换色”：每一套都切换了真实的版面骨架、轴线语法、标注方式与色板哲学（全部通过 WCAG AA 校验）。</p>
  </header>

  <!-- 1. NATURE / SCIENCE PLATE -->
  <section class="spread s-nature">
    <div class="meta-strip" style="color:#525860">
      <span>01 · ${n.id} · ${n.name}</span>
      <span>OPEN L-AXIS · OKABE-ITO · ZERO CARD BORDERS</span>
    </div>
    <div class="nat-grid">
      <div>
        <div style="margin-bottom:4px"><strong style="font-size:15px">a</strong> <span style="font-size:12px;color:#525860">预算覆盖率与渠道增速响应曲线（含 95% 置信区间带）</span></div>
        <svg viewBox="0 0 360 155" role="img" aria-label="Nature风格开放L轴曲线与置信带">
          <!-- Open L-axis with outward ticks -->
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
          <!-- Confidence band (Okabe-Ito Cobalt) -->
          <path d="M42 100 L143 76 L244 48 L346 24 L346 38 L244 64 L143 92 L42 110 Z" fill="#0072B2" opacity="0.14"/>
          <path d="M42 105 L143 84 L244 56 L346 31" fill="none" stroke="#0072B2" stroke-width="1.8"/>
          <!-- Second series: Okabe-Ito Vermillion dashed + triangle markers -->
          <path d="M42 116 L143 108 L244 96 L346 86" fill="none" stroke="#D55E00" stroke-width="1.5" stroke-dasharray="4 3"/>
          <g fill="#FFFFFF" stroke="#0072B2" stroke-width="1.5">
            <circle cx="42" cy="105" r="3"/><circle cx="143" cy="84" r="3"/><circle cx="244" cy="56" r="3"/><circle cx="346" cy="31" r="3"/>
          </g>
          <g fill="#D55E00">
            <polygon points="42,112 46,119 38,119"/><polygon points="143,104 147,111 139,111"/><polygon points="244,92 248,99 240,99"/><polygon points="346,82 350,89 342,89"/>
          </g>
          <!-- Direct labels (no legend box, safely inside 360px viewBox) -->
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
          <!-- Jittered scientific dot-bars -->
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
  </section>

  <!-- 2. FT / NYT BORDERLESS EDITORIAL -->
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
    <!-- Borderless FT direct-labeled bar graphic directly on salmon paper -->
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
  </section>

  <!-- 3. TUFTE x VIGNELLI UNIGRID -->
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
        <!-- Tufte Slopegraph + Range-Frame -->
        <svg viewBox="0 0 430 142" role="img" aria-label="Tufte坡度图与区间短轴">
          <!-- Range-frame vertical segments ONLY over observed data span -->
          <line x1="118" y1="22" x2="118" y2="122" stroke="#111111" stroke-width="1"/>
          <line x1="312" y1="16" x2="312" y2="122" stroke="#111111" stroke-width="1"/>
          <text x="118" y="12" text-anchor="middle" fill="#57554E" font-size="10" font-family="Helvetica,sans-serif">预算为 0（保底）</text>
          <text x="312" y="12" text-anchor="middle" fill="#57554E" font-size="10" font-family="Helvetica,sans-serif">覆盖 100%（进取）</text>
          <!-- Slope lines -->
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
  </section>

  <!-- 4. FELTRON x BLOOMBERG NOCTURNE -->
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
    <!-- Feltron high-density calibrated strip barcode -->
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
  </section>

  <!-- 5. IMHOF x USGS SCIENTIFIC ATLAS -->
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
        <!-- Observed solid + Forecast USGS hatch bars -->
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
    </div>
  </section>
</div>
</body>
</html>`;
}

function parseArgs(argv) {
  const opts = { list: false, theme: null, polarity: 'international', css: false, styleTag: false, json: false, gallery: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--list') { opts.list = true; continue; }
    if (a === '--css') { opts.css = true; continue; }
    if (a === '--style-tag') { opts.styleTag = true; opts.css = true; continue; }
    if (a === '--json') { opts.json = true; continue; }
    if (a === '--theme' && argv[i + 1]) { opts.theme = argv[++i]; continue; }
    if (a === '--polarity' && argv[i + 1]) { opts.polarity = argv[++i]; continue; }
    if (a === '--gallery' && argv[i + 1]) { opts.gallery = resolve(argv[++i]); continue; }
  }
  return opts;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  const pack = await loadReportThemePack();
  const themes = pack.themes;
  if (opts.help || (!opts.list && !opts.theme && !opts.gallery)) {
    console.log(`Usage:
  node scripts/theme-pack.mjs --list
  node scripts/theme-pack.mjs --theme <id> --css [--style-tag] [--polarity international|cn-market]
  node scripts/theme-pack.mjs --theme <id> --json [--polarity international|cn-market]
  node scripts/theme-pack.mjs --gallery <out.html>

Themes: ${Object.keys(themes).join(', ')}`);
    process.exit(opts.help ? 0 : 1);
  }
  if (opts.list) {
    const summary = Object.values(themes).map(t => ({
      id: t.id,
      name: t.name,
      layoutGrammar: t.layoutGrammar,
      axisGrammar: t.axisGrammar,
      mode: t.mode,
      trackBStudio: t.trackBStudio,
      bestFor: t.bestFor,
      contrastPass: auditThemeContrast(t).pass
    }));
    console.log(JSON.stringify(summary, null, 2));
    process.exit(0);
  }
  if (opts.gallery) {
    await mkdir(dirname(opts.gallery), { recursive: true });
    await writeFile(opts.gallery, buildThemeGalleryHTML(themes), 'utf8');
    console.log(JSON.stringify({ ok: true, gallery: opts.gallery, themeCount: Object.keys(themes).length }, null, 2));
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
