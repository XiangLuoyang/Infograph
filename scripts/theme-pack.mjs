#!/usr/bin/env node
// Curated Design Theme Pack CLI — emits contrast-verified CSS tokens, base editorial layout/table/KPI rules,
// harmonious 4-step chart series palettes, and optional interactive 5-theme gallery HTML.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const themesPath = resolve(root, 'skills/infograph-master/visual-intelligence/report-themes.json');

export async function loadReportThemes() {
  return JSON.parse(await readFile(themesPath, 'utf8')).themes;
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
    // Chinese financial polarity (Red = Up, Green = Down) while keeping risk/alert cleanly separated as warning amber
    const up = c.negative;
    const down = c.positive;
    return {
      ...theme,
      polarity,
      colors: { ...c, up, down, risk: c.warning }
    };
  }
  return {
    ...theme,
    polarity: 'international',
    colors: { ...c, up: c.positive, down: c.negative, risk: c.negative }
  };
}

export function renderThemeCSS(theme, { polarity = 'international', wrapStyleTag = false } = {}) {
  const t = resolveThemeTokens(theme, { polarity });
  const c = t.colors;
  const css = `/* Infograph Theme Pack: ${t.id} (${t.name}) | polarity=${t.polarity} | trackB=${t.trackBStudio} */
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
  font: 14px/1.6 var(--ig-font-body);
  -webkit-font-smoothing: antialiased;
}
.ig-wrap { max-width: 1240px; margin: 0 auto; padding: clamp(16px, 3vw, 28px) clamp(14px, 3vw, 24px) 48px; }
.ig-header { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 14px; border-bottom: ${t.headerRule}; padding-bottom: 12px; margin-bottom: 18px; }
.ig-kicker { font-family: var(--ig-font-mono); font-size: 11px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--ig-muted); }
.ig-h1 { margin: 4px 0 0; font-family: var(--ig-font-display); font-size: clamp(22px, 3vw, 30px); line-height: 1.2; font-weight: 700; letter-spacing: -0.01em; }
.ig-h2 { margin: 0 0 6px; font-family: var(--ig-font-display); font-size: 17px; line-height: 1.3; font-weight: 700; }
.ig-note { font-size: 12.5px; color: var(--ig-muted); line-height: 1.5; }
.ig-card { background: var(--ig-surface); border-radius: var(--ig-radius); padding: 16px 18px; margin-bottom: 14px; ${t.surfaceCss} }
.ig-card.ig-assume { border-style: dashed; background: var(--ig-subtle); }
.ig-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(190px, 1fr)); gap: 12px; margin-bottom: 16px; }
.ig-kpi { background: var(--ig-surface); border-radius: var(--ig-radius); padding: 13px 15px; ${t.surfaceCss} }
.ig-kpi-label { font-size: 12px; color: var(--ig-muted); }
.ig-kpi-val { font-family: var(--ig-font-display); font-size: clamp(22px, 2.4vw, 28px); font-weight: 700; line-height: 1.2; margin: 4px 0 2px; font-variant-numeric: tabular-nums lining-nums; }
.ig-kpi-delta { font-size: 12.5px; font-weight: 600; font-variant-numeric: tabular-nums; }
.ig-up { color: var(--ig-up); }
.ig-down { color: var(--ig-down); }
.ig-risk { color: var(--ig-risk); }
.ig-verdict { background: var(--ig-surface); border: 1px solid var(--ig-border); border-left: 4px solid var(--ig-accent); border-radius: var(--ig-radius); padding: 12px 16px; margin-bottom: 14px; }
.ig-verdict.is-risk { border-left-color: var(--ig-risk); }
.ig-table-wrap { overflow-x: auto; }
.ig-table { width: 100%; border-collapse: collapse; font-size: 13px; font-variant-numeric: tabular-nums; }
.ig-table th, .ig-table td { padding: 7px 10px; border-bottom: 1px solid var(--ig-border); text-align: right; white-space: nowrap; }
.ig-table th:first-child, .ig-table td:first-child { text-align: left; }
.ig-table th { font-size: 11.5px; font-weight: 600; color: var(--ig-muted); background: var(--ig-surface); position: sticky; top: 0; }
.ig-grid-2 { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; }
.ig-badge { display: inline-flex; align-items: center; gap: 5px; font-family: var(--ig-font-mono); font-size: 11px; padding: 2px 8px; border-radius: 999px; border: 1px solid var(--ig-border); color: var(--ig-muted); }
.ig-badge.is-accent { background: var(--ig-accent); color: var(--ig-on-accent); border-color: var(--ig-accent); }
.ig-btn { appearance: none; font: inherit; font-size: 12.5px; font-weight: 600; padding: 6px 12px; border-radius: var(--ig-radius); border: 1px solid var(--ig-border); background: var(--ig-surface); color: var(--ig-ink); cursor: pointer; }
.ig-btn.is-active, .ig-btn.is-primary { background: var(--ig-accent); color: var(--ig-on-accent); border-color: var(--ig-accent); }
.ig-btn:focus-visible { outline: 2px solid var(--ig-accent); outline-offset: 2px; }
svg { max-width: 100%; height: auto; display: block; }
@media (max-width: 780px) { .ig-grid-2 { grid-template-columns: minmax(0, 1fr); } }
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
  const list = Object.values(themes);
  const cards = list.map(t => {
    const c = t.colors;
    const swatches = [
      ['Canvas', c.canvas], ['Surface', c.surface], ['Ink', c.ink],
      ['Accent', c.accent], ['S1', t.series[0]], ['S2', t.series[1]],
      ['S3', t.series[2]], ['Focal', t.seriesFocal]
    ].map(([lbl, hex]) => `<span class="sw"><i style="background:${hex};border-color:${c.border}"></i><small>${lbl}</small></span>`).join('');

    return `<article class="preview" style="background:${c.canvas};color:${c.ink};font-family:${t.fonts.body};border-color:${c.border}">
      <div class="p-head" style="border-bottom:${t.headerRule.replace(/var\(--ig-ink\)/g, c.ink).replace(/var\(--ig-accent\)/g, c.accent).replace(/var\(--ig-border\)/g, c.border)}">
        <div>
          <div class="p-kicker" style="color:${c.muted};font-family:${t.fonts.mono}">${t.id} · ${t.trackBStudio}</div>
          <h2 class="p-title" style="font-family:${t.fonts.display}">${t.name}</h2>
          <div class="p-sub" style="color:${c.muted}">${t.lineage} — ${t.bestFor}</div>
        </div>
        <span class="p-pill" style="background:${c.accent};color:${c.onAccent};border-radius:${t.radius}px">${t.mode.toUpperCase()}</span>
      </div>
      <div class="p-kpis">
        <div class="p-kpi" style="background:${c.surface};border:1px solid ${c.border};border-radius:${t.radius}px">
          <div style="color:${c.muted};font-size:11px">渠道净收入（6个月）</div>
          <div class="p-num" style="font-family:${t.fonts.display}">¥29.25亿</div>
          <div style="color:${c.positive};font-size:11.5px;font-weight:600">▲ +18.4% YoY</div>
        </div>
        <div class="p-kpi" style="background:${c.surface};border:1px solid ${c.border};border-radius:${t.radius}px">
          <div style="color:${c.muted};font-size:11px">预算覆盖率</div>
          <div class="p-num" style="font-family:${t.fonts.display}">88.5%</div>
          <div style="color:${c.warning};font-size:11.5px;font-weight:600">● 差额 ¥2,082万</div>
        </div>
        <div class="p-kpi" style="background:${c.surface};border:1px solid ${c.border};border-radius:${t.radius}px">
          <div style="color:${c.muted};font-size:11px">高费用率预警渠道</div>
          <div class="p-num" style="font-family:${t.fonts.display}">4 家</div>
          <div style="color:${c.negative};font-size:11.5px;font-weight:600">▼ 需 3 个月改善</div>
        </div>
      </div>
      <div class="p-chart" style="background:${c.surface};border:1px solid ${c.border};border-radius:${t.radius}px">
        <div style="font-size:12px;font-weight:700;margin-bottom:8px">4 阶同系色板直标示意（零彩虹堆叠）</div>
        <svg viewBox="0 0 560 92" role="img" aria-label="${t.name} 4阶色板条形示意">
          <text x="0" y="16" fill="${c.ink}" font-size="11.5">授权经销商</text>
          <rect x="92" y="5" width="350" height="14" rx="2" fill="${t.series[0]}"/><text x="448" y="16" fill="${c.ink}" font-size="11.5" font-weight="700">¥20.15亿</text>
          <text x="0" y="38" fill="${c.ink}" font-size="11.5">电商店铺</text>
          <rect x="92" y="27" width="168" height="14" rx="2" fill="${t.series[1]}"/><text x="266" y="38" fill="${c.ink}" font-size="11.5" font-weight="700">¥4.34亿</text>
          <text x="0" y="60" fill="${c.ink}" font-size="11.5">行业集成商</text>
          <rect x="92" y="49" width="112" height="14" rx="2" fill="${t.series[2]}"/><text x="210" y="60" fill="${c.ink}" font-size="11.5" font-weight="700">¥2.32亿</text>
          <text x="0" y="82" fill="${c.muted}" font-size="11.5">低效待改善</text>
          <rect x="92" y="71" width="76" height="14" rx="2" fill="${c.negative}"/><text x="174" y="82" fill="${c.negative}" font-size="11.5" font-weight="700">−¥1,238万</text>
        </svg>
      </div>
      <div class="sw-row" style="color:${c.muted}">${swatches}</div>
    </article>`;
  }).join('\n');

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Infograph 整页美学主题包 · 5 套高对比谱系总览</title>
<style>
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", system-ui, sans-serif; color: var(--foreground, #e5e9f0); }
  .gal { max-width: 960px; margin: 0 auto; display: flex; flex-direction: column; gap: 12px; }
  .gal-head h1 { margin: 0 0 4px; font-size: 19px; }
  .gal-head p { margin: 0; font-size: 12.5px; color: var(--muted-foreground, #8b95a5); }
  .preview { border: 1px solid; border-radius: var(--radius, 12px); padding: 13px 15px; display: flex; flex-direction: column; gap: 9px; }
  .p-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 10px; padding-bottom: 8px; flex-wrap: wrap; }
  .p-kicker { font-size: 10px; letter-spacing: 0.06em; text-transform: uppercase; }
  .p-title { margin: 1px 0 2px; font-size: 16.5px; line-height: 1.2; }
  .p-sub { font-size: 11.5px; line-height: 1.4; }
  .p-pill { font-size: 10px; font-weight: 700; padding: 2px 8px; letter-spacing: 0.06em; }
  .p-kpis { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .p-kpi { padding: 8px 10px; }
  .p-num { font-size: 18px; font-weight: 700; margin: 1px 0; font-variant-numeric: tabular-nums; }
  .p-chart { padding: 10px 12px; }
  .p-chart svg { width: 100%; height: auto; display: block; }
  .sw-row { display: flex; flex-wrap: wrap; gap: 10px; font-size: 10.5px; }
  .sw { display: inline-flex; align-items: center; gap: 5px; }
  .sw i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; border: 1px solid; }
  @media (max-width: 560px) { .p-kpis { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<div class="gal">
  <header class="gal-head">
    <h1>Infograph 整页美学主题包（Design Theme Pack · 5 套谱系）</h1>
    <p>每套均通过 WCAG AA 对比度数学校验（正文 ≥ 4.5:1、图表主色 ≥ 3.0:1），并绑定 4 阶同系图表色板与 Track B 无影棚底色。</p>
  </header>
  ${cards}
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
  const themes = await loadReportThemes();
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
  const theme = themes[opts.theme];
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
