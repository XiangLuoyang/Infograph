#!/usr/bin/env node
// CLI wrapper for Route A1 Executive Chart Craft Kit (5 high-craft business charts).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { renderChart } from '../skills/infograph-master/visual-intelligence/chart-craft.mjs';
import { loadReportThemePack, lookupTheme, renderThemeCSS } from './theme-pack.mjs';

function parseArgs(argv) {
  const opts = { file: null, out: null, showcase: null, theme: 'ft-editorial', help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--out' && argv[i + 1]) { opts.out = resolve(argv[++i]); continue; }
    if (a === '--showcase' && argv[i + 1]) { opts.showcase = resolve(argv[++i]); continue; }
    if (a === '--theme' && argv[i + 1]) { opts.theme = argv[++i]; continue; }
    if (!a.startsWith('-') && !opts.file) { opts.file = resolve(a); continue; }
  }
  return opts;
}

export async function buildShowcaseHTML(themeId = 'ft-editorial') {
  const pack = await loadReportThemePack();
  const theme = lookupTheme(pack, themeId) ?? pack.themes['ft-editorial'];
  const styleTag = renderThemeCSS(theme, { wrapStyleTag: true });

  const c1 = renderChart('synced-trend', {
    id: 'chart-synced-trend',
    title: '01 · 同步上下分面：月度渠道收入结构 + 综合毛利率（零双轴扭曲）',
    subtitle: '上方独立展现 36.8%–37.4% 毛利率波动区间，下方 4 阶同系色板呈现收入规模，共享同一时间轴',
    categories: ['25-12', '26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10', '26-11'],
    bars: [
      { name: '授权经销商', values: [1.1, 1.35, 1.52, 1.68, 1.72, 1.85, 1.55, 1.62, 1.74, 1.98, 2.25, 2.48] },
      { name: '电商店铺', values: [0.24, 0.28, 0.30, 0.34, 0.36, 0.42, 0.35, 0.38, 0.41, 0.46, 0.54, 0.62] },
      { name: '行业集成商', values: [0.16, 0.19, 0.21, 0.22, 0.24, 0.27, 0.22, 0.24, 0.25, 0.28, 0.33, 0.38] },
      { name: '其余渠道', values: [0.14, 0.16, 0.18, 0.19, 0.21, 0.24, 0.19, 0.20, 0.22, 0.25, 0.28, 0.34] }
    ],
    barUnit: '亿',
    rate: {
      name: '综合毛利率',
      values: [37.2, 37.4, 37.3, 37.2, 37.2, 37.4, 37.1, 37.3, 37.2, 37.2, 37.1, 37.0]
    },
    width: 720
  });

  const c2 = renderChart('variance-split', {
    id: 'chart-variance-split',
    title: '02 · 正负贡献自动拆分对比（消灭 1px 负向细条与悬空标签）',
    subtitle: '当最大增幅（+¥3.15亿）与最大跌幅（−¥331万）相差超 6 倍时，自动切为独立刻度双栏',
    unit: '万',
    gainers: [
      { label: '星瀚数码', value: 31500, display: '+¥3.15亿' },
      { label: '凌云智联', value: 25800, display: '+¥2.58亿' },
      { label: '星舰天猫旗舰店', value: 10600, display: '+¥1.06亿' },
      { label: '星舰抖音旗舰店', value: 7298, display: '+¥7,298万' },
      { label: '钱塘影像', value: 6694, display: '+¥6,694万' }
    ],
    decliners: [
      { label: '燕山器材', value: -331, display: '−¥331万' },
      { label: '北国航拍', value: -310, display: '−¥310万' },
      { label: '广百数码KA', value: -303, display: '−¥303万' },
      { label: '齐鲁安防', value: -174, display: '−¥174万' },
      { label: '滇西航服', value: -120, display: '−¥120万' }
    ],
    width: 720
  });

  const c3 = renderChart('direct-bar', {
    id: 'chart-direct-bar',
    title: '03 · 直标排名条形图 + 基准中位参考线',
    subtitle: '条形末端紧贴数值与辅助口径，虚线基准清晰区分高费用率异常渠道',
    unit: '%',
    benchmark: { value: 25.5, label: '同类中位', display: '25.5%' },
    items: [
      { label: '直营体验店·北京', value: 41.1, display: '41.1%', note: '费用 ¥642万', role: 'risk', highlight: true },
      { label: '直营体验店·成都', value: 35.4, display: '35.4%', note: '费用 ¥646万', role: 'risk', highlight: true },
      { label: '星舰拼多多店', value: 31.3, display: '31.3%', note: '费用 ¥569万', role: 'warning' },
      { label: '星舰抖音旗舰店', value: 26.4, display: '26.4%', note: '费用 ¥2,088万', role: 'warning' },
      { label: '授权经销商均值', value: 14.8, display: '14.8%', note: '健康区间' }
    ],
    width: 720
  });

  const c4 = renderChart('waterfall', {
    id: 'chart-waterfall',
    title: '04 · 目标达成瀑布桥图（含阶梯引线与防碰撞目标标尺）',
    subtitle: '从 6 个月基数出发，逐项拆解存量增长、新增渠道与效率提升对最终可达目标的贡献',
    unit: '亿',
    steps: [
      { label: '6月基数', value: 14.62, display: '¥14.62亿', kind: 'start' },
      { label: '存量增长', value: 2.87, display: '+¥2.87亿', kind: 'delta' },
      { label: '退出收缩', value: -0.12, display: '−¥0.12亿', kind: 'delta' },
      { label: '新增渠道', value: 0.48, display: '+¥0.48亿', kind: 'delta' },
      { label: '效率提升', value: 0.26, display: '+¥0.26亿', kind: 'delta' },
      { label: '测算可达', value: 18.11, display: '¥18.11亿', kind: 'total' }
    ],
    target: { value: 16.82, label: '规划目标', display: '¥16.82亿' },
    width: 720
  });

  const c5 = renderChart('heat-matrix', {
    id: 'chart-heat-matrix',
    title: '05 · 预算 × 新增渠道敏感度热力矩阵（WCAG 自动反白字色）',
    subtitle: '正值为达成富余（绿），负值为目标缺口（红）；黑框标出当前模拟参数组合',
    rows: ['预算 1.0亿', '预算 1.5亿', '预算 2.0亿', '预算 2.5亿'],
    cols: ['新增 0 家', '新增 2 家', '新增 4 家', '新增 6 家', '新增 8 家'],
    values: [
      [-1.42, -1.18, -0.94, -0.70, -0.46],
      [-0.25, -0.01, 0.23, 0.47, 0.71],
      [0.82, 1.06, 1.30, 1.54, 1.78],
      [1.15, 1.39, 1.63, 1.87, 2.11]
    ],
    unit: '亿',
    mode: 'diverging',
    zeroCenter: 0,
    highlight: [1, 2],
    width: 720
  });

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Route A1 高频商业图表精工库（5 类标准图总览）</title>
${styleTag}
<style>
  html, body { background: transparent; }
  .showcase { max-width: 760px; margin: 0 auto; display: flex; flex-direction: column; gap: 14px; }
  .sc-head { border-bottom: 2px solid var(--ig-ink); padding-bottom: 10px; }
  .sc-card { background: var(--ig-surface); border: 1px solid var(--ig-border); border-radius: var(--ig-radius); padding: 14px 16px; }
</style>
</head>
<body>
<div class="showcase">
  <header class="sc-head">
    <div class="ig-kicker">ROUTE A1 · EXECUTIVE CHART CRAFT KIT</div>
    <h1 class="ig-h1">高频商业图表精工库（零外部依赖确定性 SVG）</h1>
    <p class="ig-note" style="margin:4px 0 0">直接解决弱模型手写统计图常见的 5 大通病：双轴夸大波动、极端比例压扁负条、标签悬空碰撞、彩虹堆叠、深底文字不可读。</p>
  </header>
  <section class="sc-card">${c1}</section>
  <section class="sc-card">${c2}</section>
  <section class="sc-card">${c3}</section>
  <section class="sc-card">${c4}</section>
  <section class="sc-card">${c5}</section>
</div>
</body>
</html>`;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.file && !opts.showcase)) {
    console.log(`Usage:
  node scripts/render-chart.mjs <spec.json> [--out <chart.svg>]
  node scripts/render-chart.mjs --showcase <out.html> [--theme editorial-print]

Supported chart types in spec.json: direct-bar, variance-split, synced-trend, waterfall, heat-matrix`);
    process.exit(opts.help ? 0 : 1);
  }
  if (opts.showcase) {
    const html = await buildShowcaseHTML(opts.theme);
    await mkdir(dirname(opts.showcase), { recursive: true });
    await writeFile(opts.showcase, html, 'utf8');
    console.log(JSON.stringify({ ok: true, showcase: opts.showcase, theme: opts.theme }, null, 2));
    process.exit(0);
  }
  const spec = JSON.parse(await readFile(opts.file, 'utf8'));
  const svg = renderChart(spec.type, spec);
  if (opts.out) {
    await mkdir(dirname(opts.out), { recursive: true });
    await writeFile(opts.out, svg, 'utf8');
    console.log(JSON.stringify({ ok: true, type: spec.type, out: opts.out, bytes: Buffer.byteLength(svg) }, null, 2));
  } else {
    console.log(svg);
  }
}
