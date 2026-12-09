#!/usr/bin/env node
// CLI wrapper for Route A1 Executive Chart Craft Kit (5 high-craft business charts).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { renderChart, CHART_TYPES } from '../skills/infograph-master/visual-intelligence/chart-craft.mjs';
import { getChartSchema } from '../skills/infograph-master/visual-intelligence/chart-schemas.mjs';
import { renderExploded3DDocument } from '../skills/infograph-master/visual-intelligence/exploded-3d.mjs';
import { renderInteractionCSS, renderInteractionRuntimeScript } from '../skills/infograph-master/visual-intelligence/interaction-craft.mjs';
import { loadReportThemePack, lookupTheme, renderThemeCSS, resolveThemeTokens } from './theme-pack.mjs';

function parseArgs(argv) {
  const opts = { file: null, out: null, showcase: null, workbench: null, atlas: null, atlasV4: null, atlasV5: null, atlasV6: null, exploded3d: null, schema: null, theme: 'ft-editorial', help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--out' && argv[i + 1]) { opts.out = resolve(argv[++i]); continue; }
    if (a === '--showcase' && argv[i + 1]) { opts.showcase = resolve(argv[++i]); continue; }
    if (a === '--workbench' && argv[i + 1]) { opts.workbench = resolve(argv[++i]); continue; }
    if (a === '--atlas' && argv[i + 1]) { opts.atlas = resolve(argv[++i]); continue; }
    if (a === '--atlas-v4' && argv[i + 1]) { opts.atlasV4 = resolve(argv[++i]); continue; }
    if (a === '--atlas-v5' && argv[i + 1]) { opts.atlasV5 = resolve(argv[++i]); continue; }
    if (a === '--atlas-v6' && argv[i + 1]) { opts.atlasV6 = resolve(argv[++i]); continue; }
    if (a === '--exploded-3d' && argv[i + 1]) { opts.exploded3d = resolve(argv[++i]); continue; }
    if (a === '--schema' && argv[i + 1]) { opts.schema = argv[++i]; continue; }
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

export async function buildInteractiveWorkbenchHTML(defaultThemeId = 'ft-editorial') {
  const pack = await loadReportThemePack();
  const baseTheme = lookupTheme(pack, defaultThemeId) ?? pack.themes['ft-editorial'];
  const styleTag = renderThemeCSS(baseTheme, { wrapStyleTag: true });
  const interactCss = renderInteractionCSS({ wrapStyleTag: true });
  const interactJs = renderInteractionRuntimeScript({ wrapScriptTag: true });

  // World token map for instant live visual-world switching in the workbench
  const switchableIds = ['ft-editorial', 'nature-plate', 'braun-instrument', 'feltron-nocturne'];
  const worldTokens = Object.fromEntries(
    switchableIds.map(id => {
      const t = resolveThemeTokens(pack.themes[id], { polarity: 'international' });
      return [id, {
        name: t.name.split(' / ')[0],
        mode: t.mode,
        radius: `${t.radius}px`,
        c: t.colors,
        series: t.series,
        other: t.seriesOther,
        focal: t.seriesFocal,
        fonts: t.fonts
      }];
    })
  );

  const months = ['26-01', '26-02', '26-03', '26-04', '26-05', '26-06', '26-07', '26-08', '26-09', '26-10', '26-11', '26-12'];
  const syncedRevenue = renderChart('synced-trend', {
    id: 'wb-trend',
    title: '01 · 跨图联动趋势：月收入结构 + 综合毛利率（悬停同步十字准线）',
    subtitle: '鼠标移过任意月份，下方「利润率偏离图」同步出现垂直准线与明细浮窗',
    syncGroup: 'monthly',
    categories: months,
    bars: [
      { name: '电商平台', values: [220, 212, 248, 255, 268, 274, 282, 279, 294, 318, 368, 326] },
      { name: '区域经销', values: [142, 138, 156, 162, 166, 170, 174, 171, 178, 184, 196, 162] },
      { name: '直营门店', values: [128, 122, 144, 150, 154, 156, 158, 152, 160, 168, 182, 168] },
      { name: '企业团购', values: [72, 70, 86, 92, 98, 102, 106, 104, 112, 118, 128, 114] }
    ],
    barUnit: '万',
    rate: {
      name: '综合贡献率',
      values: [45.8, 45.6, 46.1, 45.9, 45.5, 45.7, 45.4, 45.6, 45.3, 44.6, 44.1, 45.2],
      target: 45.4
    },
    annotations: [{ index: 10, text: '双11放量但利润率承压', role: 'risk' }],
    width: 690
  });

  const devMargin = renderChart('deviation-bar', {
    id: 'wb-deviation',
    title: '02 · 偏离均值双向柱：贡献率逐月波动（告别 0%–65% 齐平栅栏）',
    subtitle: '以全年均值 45.4% 为零基准线，立刻看清 10–11 月促销拉低利润率 −1.3pp',
    syncGroup: 'monthly',
    categories: months,
    values: [45.8, 45.6, 46.1, 45.9, 45.5, 45.7, 45.4, 45.6, 45.3, 44.6, 44.1, 45.2],
    baseline: 45.4,
    baselineLabel: '全年均值',
    unit: '%',
    deltaUnit: 'pp',
    width: 690
  });

  const quadrant = renderChart('quadrant-bubble', {
    id: 'wb-quadrant',
    title: '03 · 四象限渠道效率诊断（防碰撞标签 + 点击联动钻取）',
    subtitle: '悬停或点击任意气泡，下方小多图、斜率图与目标子弹图同步聚焦该渠道',
    xLabel: '渠道费用率 →',
    yLabel: '投入产出比 ↑',
    xUnit: '%',
    yUnit: '×',
    xMedian: 11.2,
    yMedian: 4.1,
    items: [
      { id: 'tmall', entity: 'tmall', label: '天猫旗舰店', x: 11.5, y: 4.0, size: 1291, note: '规模最大，控费扩量' },
      { id: 'sh-direct', entity: 'sh-direct', label: '上海直营', x: 10.3, y: 4.6, size: 785, role: 'positive', note: '高产标杆，可复制' },
      { id: 'jd-self', entity: 'jd-self', label: '京东自营', x: 12.5, y: 3.6, size: 760, note: '费率略高，优化返点' },
      { id: 'ec-dealer', entity: 'ec-dealer', label: '华东经销', x: 7.1, y: 6.8, size: 725, role: 'positive', note: '低费高产现金牛' },
      { id: 'douyin', entity: 'douyin', label: '抖音精选', x: 18.6, y: 2.0, size: 714, role: 'risk', note: '费率 18.6% 显著偏高' },
      { id: 'b2b-hotel', entity: 'b2b-hotel', label: '连锁酒店', x: 6.8, y: 7.3, size: 364, role: 'positive', note: '高毛利团购种子' },
      { id: 'pdd-brand', entity: 'pdd-brand', label: '拼多多店', x: 19.4, y: 1.8, size: 106, role: 'risk', note: '持续亏损，先止血' }
    ],
    width: 690,
    height: 276
  });

  const smallMult = renderChart('small-multiples', {
    id: 'wb-small-mult',
    title: '04 · 同尺小多图：四类主力渠道 6 季增速轨迹',
    subtitle: '共享统一纵轴标尺，悬停/点击面板联动全页聚焦',
    categories: ['25Q3', '25Q4', '26Q1', '26Q2', '26Q3', '26Q4'],
    columns: 2,
    unit: '万',
    series: [
      { entity: 'tmall', name: '天猫旗舰店', values: [260, 295, 282, 310, 336, 368], display: '¥1,292万', deltaDisplay: '+24.0%', note: '电商主力' },
      { entity: 'ec-dealer', name: '华东经销', values: [152, 164, 168, 174, 185, 196], display: '¥725万', deltaDisplay: '+12.0%', note: '低费现金牛' },
      { entity: 'sh-direct', name: '上海直营', values: [178, 184, 188, 192, 202, 210], display: '¥785万', deltaDisplay: '+11.0%', note: '高转标杆' },
      { entity: 'douyin', name: '抖音精选', values: [110, 148, 166, 178, 192, 184], display: '¥714万', deltaDisplay: '+48% 费率警', role: 'risk', note: '高增高耗' }
    ],
    width: 340
  });

  const slope = renderChart('slopegraph', {
    id: 'wb-slope',
    title: '05 · 贡献率跃迁斜率图',
    subtitle: '2025 → 2026 质量分化（自动防碰撞排布）',
    leftTitle: '2025',
    rightTitle: '2026',
    unit: '%',
    items: [
      { entity: 'b2b-hotel', label: '连锁酒店', start: 46.2, end: 49.8, highlight: true, note: '提质 +3.6pp' },
      { entity: 'ec-dealer', label: '华东经销', start: 47.0, end: 48.3, note: '稳健抬升' },
      { entity: 'sh-direct', label: '上海直营', start: 46.8, end: 47.8, note: '门店提效' },
      { entity: 'tmall', label: '天猫旗舰店', start: 46.5, end: 46.0, note: '小幅让利' },
      { entity: 'douyin', label: '抖音精选', start: 41.5, end: 36.9, role: 'risk', dashed: true, note: '投放稀释 −4.6pp' },
      { entity: 'pdd-brand', label: '拼多多店', start: 38.4, end: 34.2, role: 'risk', dashed: true, note: '低价承压 −4.2pp' }
    ],
    width: 340
  });

  const bulletInitial = renderChart('bullet-range', {
    id: 'wb-bullet',
    title: '06 · 目标子弹区间图（随上方情景预设与滑块实时联动）',
    subtitle: '浅灰底带 = 保底 / 稳健 / 进取区间；黑竖线 = 年度目标；实心条 = 当前推演可达',
    unit: '万',
    items: [
      { entity: 'tmall', label: '天猫旗舰店', actual: 1495, target: 1450, max: 1800, display: '¥1,495万', targetDisplay: '¥1,450万' },
      { entity: 'sh-direct', label: '上海直营', actual: 878, target: 860, max: 1100, display: '¥878万', targetDisplay: '¥860万' },
      { entity: 'ec-dealer', label: '华东经销', actual: 842, target: 810, max: 1050, display: '¥842万', targetDisplay: '¥810万' },
      { entity: 'douyin', label: '抖音精选', actual: 760, target: 820, max: 1050, display: '¥760万', targetDisplay: '¥820万' }
    ],
    width: 690
  });

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>高阶出版图表 × 交互工艺样板（可实时悬停联动）</title>
${styleTag}
${interactCss}
<style>
  html, body { background: transparent; margin: 0; padding: 0; }
  .wb-shell {
    max-width: 740px;
    margin: 0 auto;
    background: var(--ig-canvas);
    color: var(--ig-ink);
    padding: 12px 16px 14px;
    border: 1px solid var(--ig-border);
    transition: background-color 180ms ease, color 180ms ease;
  }
  .wb-top { display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 8px; border-bottom: 1.5px solid var(--ig-ink); padding-bottom: 8px; margin-bottom: 10px; }
  .wb-controls { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: var(--ig-surface); border-top: 1px solid var(--ig-border); border-bottom: 1px solid var(--ig-border); padding: 9px 12px; margin-bottom: 10px; }
  .wb-kpis { display: grid; grid-template-columns: repeat(3, minmax(0,1fr)); gap: 0; border-bottom: 1px solid var(--ig-border); padding-bottom: 8px; margin-bottom: 10px; }
  .wb-kpi { padding-right: 12px; }
  .wb-kpi + .wb-kpi { border-left: 1px solid var(--ig-border); padding-left: 12px; }
  .wb-kpi-v { font-family: var(--ig-font-display); font-size: 21px; font-weight: 700; line-height: 1.15; font-variant-numeric: tabular-nums; }
  .wb-panel { border-top: 1px solid var(--ig-border); padding-top: 6px; margin-top: 6px; }
  .wb-grid-2 { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; }
  @media (max-width: 620px) {
    .wb-controls, .wb-kpis, .wb-grid-2 { grid-template-columns: 1fr; }
    .wb-kpi + .wb-kpi { border-left: none; padding-left: 0; border-top: 1px solid var(--ig-border); padding-top: 8px; margin-top: 8px; }
  }
</style>
</head>
<body>
<div class="wb-shell" id="wb-root">
  <header class="wb-top">
    <div>
      <div class="ig-kicker">CHART CRAFT V2 × INTERACTION CRAFT · 十大流派实时联动样板</div>
      <h1 class="ig-h1" style="font-size:20px;margin-top:2px">高阶出版图表与交互原语实验台（可直接悬停 / 点击 / 切流派）</h1>
    </div>
    <div class="ig-seg" role="group" aria-label="切换视觉流派">
      ${switchableIds.map((id, i) => `<button type="button" data-wb-world="${id}" aria-pressed="${i === 0 ? 'true' : 'false'}">${worldTokens[id].name}</button>`).join('')}
    </div>
  </header>

  <!-- Scenario Presets + World-Styled Hairline Sliders + Live Delta KPIs -->
  <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px">
    <div class="ig-preset-bar" role="group" aria-label="情景预设">
      <span style="font-size:11.5px;color:var(--ig-muted);font-weight:600">情景预设：</span>
      <button type="button" class="ig-preset" data-wb-preset="defend" aria-pressed="false">保守防守</button>
      <button type="button" class="ig-preset" data-wb-preset="steady" aria-pressed="true">稳健达成</button>
      <button type="button" class="ig-preset" data-wb-preset="expand" aria-pressed="false">进取扩张</button>
    </div>
    <span style="font-family:var(--ig-font-mono);font-size:10.5px;color:var(--ig-muted)">提示：悬停趋势图看同步准线 · 点击气泡/曲线看钻取抽屉 · ESC 恢复</span>
  </div>

  <div class="wb-controls">
    <div class="ig-slider-row">
      <div class="ig-slider-head"><label class="ig-slider-label" for="sl-budget">年度渠道预算投入</label><span class="ig-slider-val" id="val-budget">¥1,000万</span></div>
      <input class="ig-range" id="sl-budget" type="range" min="600" max="1600" step="50" value="1000" />
    </div>
    <div class="ig-slider-row">
      <div class="ig-slider-head"><label class="ig-slider-label" for="sl-eff">低效渠道控费提效</label><span class="ig-slider-val" id="val-eff">+10.0%</span></div>
      <input class="ig-range" id="sl-eff" type="range" min="0" max="25" step="1" value="10" />
    </div>
  </div>

  <div class="wb-kpis">
    <div class="wb-kpi">
      <div class="ig-kpi-label">推演可达营收（相对基线 ¥8,289万）</div>
      <div class="wb-kpi-v"><span id="kpi-rev">¥9,532万</span><span class="ig-delta-pill is-up" id="kpi-rev-d">+15.0%</span></div>
    </div>
    <div class="wb-kpi">
      <div class="ig-kpi-label">推演贡献利润率</div>
      <div class="wb-kpi-v"><span id="kpi-margin">46.2%</span><span class="ig-delta-pill is-up" id="kpi-margin-d">+0.8pp</span></div>
    </div>
    <div class="wb-kpi">
      <div class="ig-kpi-label">目标达成度（目标 ¥9,400万）</div>
      <div class="wb-kpi-v"><span id="kpi-hit">101.4%</span><span class="ig-delta-pill is-up" id="kpi-hit-d">可达成</span></div>
    </div>
  </div>

  <!-- Contextual Inspector Bar (hidden until any entity is clicked) -->
  <div class="ig-inspector" id="wb-inspector" hidden>
    <div>
      <div class="ig-inspector-title" id="ins-title">—</div>
      <div class="ig-inspector-meta" id="ins-meta">—</div>
    </div>
    <button type="button" class="ig-btn" data-ig-clear-inspect="true">清除聚焦（ESC）</button>
  </div>

  <!-- Synced Crosshair Pair -->
  <section class="wb-panel" style="border-top:0;padding-top:0;margin-top:0">${syncedRevenue}</section>
  <section class="wb-panel">${devMargin}</section>

  <!-- Linked Brushing & Click-to-Inspect Trio -->
  <section class="wb-panel">${quadrant}</section>
  <section class="wb-panel wb-grid-2">
    <div>${smallMult}</div>
    <div>${slope}</div>
  </section>
  <section class="wb-panel" id="wb-bullet-slot">${bulletInitial}</section>
</div>
${interactJs}
<script>
(function(){
  var WORLDS = ${JSON.stringify(worldTokens)};
  var root = document.getElementById('wb-root');
  var ins = document.getElementById('wb-inspector');
  var insTitle = document.getElementById('ins-title');
  var insMeta = document.getElementById('ins-meta');

  var ENTITY_NOTES = {
    tmall: '天猫旗舰店 · 营收 ¥1,292万（占比 15.6%）· 费率 11.5% · 建议：稳住爆品转化，严控双11满减稀释。',
    'sh-direct': '上海直营 · 营收 ¥785万 · 投入产出 4.6× · 建议：低费高产标杆，提炼标准化坪效打法复制到华南。',
    'jd-self': '京东自营 · 营收 ¥760万 · 费率 12.5% · 建议：重谈年度阶梯返点，优化高毛利配件搭售。',
    'ec-dealer': '华东经销 · 营收 ¥725万 · 费率仅 7.1%（投入产出 6.8×）· 建议：核心现金牛底盘，优先保供货与价盘。',
    douyin: '抖音精选 · 营收 ¥714万（同比 +48%）但费率高达 18.6% · 建议：先拆投流 ROI 与退货率，设费用率硬红线再加码。',
    'b2b-hotel': '连锁酒店 · 营收 ¥364万 · 贡献率跃升至 49.8% · 建议：高价值 B2B 种子渠道，2027 重点复制 3 家同类型客户。',
    'pdd-brand': '拼多多店 · 营收 ¥106万 · 费率 19.4% · 建议：先止血限价，评估是否仅保留清尾货定位。'
  };

  window.IgInteract.init(root, {
    onInspect: function(entityId, meta) {
      if (!entityId) { ins.hidden = true; return; }
      ins.hidden = false;
      insTitle.textContent = '单主体诊断抽屉 · ' + (meta.label || entityId) + (meta.value ? '（' + meta.value + '）' : '');
      insMeta.textContent = ENTITY_NOTES[entityId] || meta.detail || '';
    }
  });

  // Live Visual World Switcher
  root.querySelectorAll('[data-wb-world]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var wid = btn.getAttribute('data-wb-world');
      var w = WORLDS[wid];
      if (!w) return;
      root.querySelectorAll('[data-wb-world]').forEach(function(b){ b.setAttribute('aria-pressed', String(b === btn)); });
      var s = root.style;
      s.setProperty('--ig-canvas', w.c.canvas);
      s.setProperty('--ig-surface', w.c.surface);
      s.setProperty('--ig-subtle', w.c.subtle);
      s.setProperty('--ig-ink', w.c.ink);
      s.setProperty('--ig-muted', w.c.muted);
      s.setProperty('--ig-border', w.c.border);
      s.setProperty('--ig-accent', w.c.accent);
      s.setProperty('--ig-on-accent', w.c.onAccent);
      s.setProperty('--ig-up', w.c.up);
      s.setProperty('--ig-down', w.c.down);
      s.setProperty('--ig-warning', w.c.warning);
      s.setProperty('--ig-series-1', w.series[0]);
      s.setProperty('--ig-series-2', w.series[1]);
      s.setProperty('--ig-series-3', w.series[2]);
      s.setProperty('--ig-series-4', w.series[3]);
      s.setProperty('--ig-series-other', w.other);
      s.setProperty('--ig-radius', w.radius);
      s.setProperty('--ig-font-display', w.fonts.display);
      s.setProperty('--ig-font-body', w.fonts.body);
      document.documentElement.style.colorScheme = w.mode;
    });
  });

  // Scenario Presets + Live Slider Simulation updating KPIs & Delta pills
  var PRESETS = {
    defend: { budget: 750, eff: 16 },
    steady: { budget: 1000, eff: 10 },
    expand: { budget: 1450, eff: 6 }
  };
  var slB = document.getElementById('sl-budget');
  var slE = document.getElementById('sl-eff');
  var valB = document.getElementById('val-budget');
  var valE = document.getElementById('val-eff');

  var BULLET_BASE = [
    { entity: 'tmall', base: 1495, target: 1450, max: 1800, sens: 1.05 },
    { entity: 'sh-direct', base: 878, target: 860, max: 1100, sens: 0.72 },
    { entity: 'ec-dealer', base: 842, target: 810, max: 1050, sens: 0.85 },
    { entity: 'douyin', base: 760, target: 820, max: 1050, sens: 1.35 }
  ];

  function recompute() {
    var b = Number(slB.value);
    var e = Number(slE.value);
    valB.textContent = '¥' + b.toLocaleString('en-US') + '万';
    valE.textContent = '+' + e.toFixed(1) + '%';
    var baseRev = 8289;
    var factor = 1 + (b - 1000) / 3400 * 0.45 + (e - 10) * 0.0045;
    var rev = Math.round(9532 * factor);
    var revDelta = ((rev - baseRev) / baseRev * 100);
    var margin = 45.4 + e * 0.11 - Math.max(0, (b - 1000) / 500) * 0.55;
    var mDelta = margin - 45.4;
    var hit = (rev / 9400) * 100;

    document.getElementById('kpi-rev').textContent = '¥' + rev.toLocaleString('en-US') + '万';
    document.getElementById('kpi-rev-d').textContent = '+' + revDelta.toFixed(1) + '%';
    document.getElementById('kpi-margin').textContent = margin.toFixed(1) + '%';
    var mdEl = document.getElementById('kpi-margin-d');
    mdEl.textContent = (mDelta >= 0 ? '+' : '−') + Math.abs(mDelta).toFixed(1) + 'pp';
    mdEl.className = 'ig-delta-pill ' + (mDelta >= 0 ? 'is-up' : 'is-down');
    document.getElementById('kpi-hit').textContent = hit.toFixed(1) + '%';
    var hdEl = document.getElementById('kpi-hit-d');
    hdEl.textContent = hit >= 100 ? '可达成' : '缺口 ¥' + (9400 - rev) + '万';
    hdEl.className = 'ig-delta-pill ' + (hit >= 100 ? 'is-up' : 'is-down');

    // Live-update Bullet Range chart bars & percentage readouts
    var bulletSvg = document.getElementById('wb-bullet');
    if (bulletSvg) {
      BULLET_BASE.forEach(function(row){
        var g = bulletSvg.querySelector('[data-ig-entity="' + row.entity + '"]');
        if (!g) return;
        var actual = Math.round(row.base * (1 + (factor - 1) * row.sens));
        var ratio = Math.round((actual / row.target) * 100);
        var rects = g.querySelectorAll('rect');
        var bgBand = rects[0];
        var barRect = rects[3];
        if (bgBand && barRect) {
          var maxW = Number(bgBand.getAttribute('width'));
          var w = Math.max(2, Math.min(maxW, (actual / row.max) * maxW));
          barRect.setAttribute('width', w.toFixed(1));
          barRect.setAttribute('fill', actual >= row.target ? 'var(--ig-up, #0D7680)' : 'var(--ig-down, #990F3D)');
        }
        var texts = g.querySelectorAll('text');
        var valText = texts[1];
        if (valText) {
          valText.innerHTML = '¥' + actual.toLocaleString('en-US') + '万 <tspan fill="' + (actual >= row.target ? 'var(--ig-up, #0D7680)' : 'var(--ig-down, #990F3D)') + '" font-size="10.5">(' + ratio + '%)</tspan>';
        }
        g.setAttribute('data-ig-value', '实际 ¥' + actual.toLocaleString('en-US') + '万 / 目标 ¥' + row.target.toLocaleString('en-US') + '万');
        g.setAttribute('data-ig-detail', '达成率 ' + ratio + '%');
      });
    }
  }

  root.querySelectorAll('[data-wb-preset]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var p = PRESETS[btn.getAttribute('data-wb-preset')];
      if (!p) return;
      root.querySelectorAll('[data-wb-preset]').forEach(function(b){ b.setAttribute('aria-pressed', String(b === btn)); });
      slB.value = p.budget;
      slE.value = p.eff;
      recompute();
    });
  });
  slB.addEventListener('input', function(){
    root.querySelectorAll('[data-wb-preset]').forEach(function(b){ b.setAttribute('aria-pressed', 'false'); });
    recompute();
  });
  slE.addEventListener('input', function(){
    root.querySelectorAll('[data-wb-preset]').forEach(function(b){ b.setAttribute('aria-pressed', 'false'); });
    recompute();
  });
  recompute();
})();
</script>
</body>
</html>`;
}

export async function buildExtendedAtlasHTML(defaultThemeId = 'ft-editorial') {
  const pack = await loadReportThemePack();
  const theme = lookupTheme(pack, defaultThemeId) ?? pack.themes['ft-editorial'];
  const styleTag = renderThemeCSS(theme, { wrapStyleTag: true });
  const interactCss = renderInteractionCSS({ wrapStyleTag: true });
  const interactJs = renderInteractionRuntimeScript({ wrapScriptTag: true });

  const c11 = renderChart('sankey-flow', {
    id: 'ext-sankey',
    title: '11 · F06 桑基流向图（sankey-flow）',
    subtitle: '渠道收入 → 业务去向守恒流（悬停流带查看占比）',
    unit: '万',
    stageLabels: ['渠道来源', '收入总池', '会计去向'],
    nodes: [
      { id: 'ec', stage: 0, label: '电商平台' },
      { id: 'dl', stage: 0, label: '区域经销' },
      { id: 'dr', stage: 0, label: '直营门店' },
      { id: 'b2b', stage: 0, label: '企业团购' },
      { id: 'pool', stage: 1, label: '总收入' },
      { id: 'cogs', stage: 2, label: '商品成本', role: 'warning' },
      { id: 'exp', stage: 2, label: '渠道费用', role: 'risk' },
      { id: 'prof', stage: 2, label: '贡献利润', role: 'positive' }
    ],
    links: [
      { source: 'ec', target: 'pool', value: 3245 },
      { source: 'dl', target: 'pool', value: 1999 },
      { source: 'dr', target: 'pool', value: 1842 },
      { source: 'b2b', target: 'pool', value: 1202 },
      { source: 'pool', target: 'cogs', value: 3618 },
      { source: 'pool', target: 'exp', value: 909, role: 'risk' },
      { source: 'pool', target: 'prof', value: 3761 }
    ],
    width: 690,
    height: 196
  });

  const c12 = renderChart('marimekko', {
    id: 'ext-mekko',
    title: '12 · F05 二维梅克图（marimekko）',
    subtitle: '栏宽 = 区域体量 · 栏高 = 产品线结构',
    unit: '万',
    seriesNames: ['多表面', '洗衣', '空气'],
    columns: [
      { label: '华东', segments: [1760, 1520, 864] },
      { label: '华南', segments: [840, 760, 429] },
      { label: '华北', segments: [560, 610, 316] },
      { label: '西部', segments: [213, 257, 159] }
    ],
    width: 340,
    height: 200
  });

  const c13 = renderChart('treemap', {
    id: 'ext-treemap',
    title: '13 · F05 层级矩形树图（treemap）',
    subtitle: '面积比例 + WCAG 自动反白字色',
    unit: '万',
    items: [
      { label: '天猫旗舰', value: 1292, group: '电商' },
      { label: '上海直营', value: 785, group: '直营' },
      { label: '京东自营', value: 761, group: '电商' },
      { label: '华东集采', value: 725, group: '经销' },
      { label: '抖音精选', value: 714, group: '电商', role: 'risk' },
      { label: '杭州中心', value: 458, group: '直营' },
      { label: '连锁酒店', value: 364, group: '团购' }
    ],
    width: 340,
    height: 200
  });

  const c14 = renderChart('beeswarm-strip', {
    id: 'ext-beeswarm',
    title: '14 · F03 蜂群样本分布图（beeswarm-strip）',
    subtitle: '每个点 = 真实个体样本（中位竖线 + 四分位带 + 警戒线）',
    unit: '%',
    threshold: { value: 18, label: '费用率警戒线' },
    groups: [
      { name: '授权经销', points: [5.4, 6.2, 6.8, 7.1, 7.8, 8.2, 8.9, 9.4] },
      { name: '电商店铺', points: [11.5, 12.5, 14.2, 17.5, 18.6, 19.4] },
      { name: '直营门店', points: [10.3, 10.6, 12.0, 15.5, 18.8, 21.2] }
    ],
    width: 340
  });

  const c15 = renderChart('ridgeline-dist', {
    id: 'ext-ridge',
    title: '15 · F03 山脊密度分布（ridgeline-dist）',
    subtitle: '平滑核密度估计（Nature / The Pudding 经典分布语言）',
    unit: '%',
    xMin: 25,
    xMax: 58,
    series: [
      { name: '企业团购', samples: [46, 48, 49, 50, 51, 52, 49.5] },
      { name: '区域经销', samples: [44, 45, 46, 47, 48, 46.5, 47.2] },
      { name: '直营门店', samples: [41, 43, 45, 46, 47, 44.5] },
      { name: '抖音/拼多多', samples: [32, 34, 35, 36.9, 38, 34.2], role: 'risk' }
    ],
    width: 340
  });

  const c16 = renderChart('dumbbell-gap', {
    id: 'ext-dumbbell',
    title: '16 · F01 哑铃差距桥（dumbbell-gap）',
    subtitle: '2025 基期 → 2026 实测贡献率变化',
    unit: '%',
    startLabel: '2025',
    endLabel: '2026',
    items: [
      { label: '企业团购', start: 46.2, end: 49.8 },
      { label: '华东经销', start: 46.9, end: 48.3 },
      { label: '上海直营', start: 46.6, end: 47.8 },
      { label: '抖音精选', start: 41.5, end: 36.9 }
    ],
    width: 340
  });

  const c17 = renderChart('bump-rank', {
    id: 'ext-bump',
    title: '17 · F02 排名跃迁凹凸图（bump-rank）',
    subtitle: '连续 4 季度渠道收入名次更替',
    periods: ['Q1', 'Q2', 'Q3', 'Q4'],
    series: [
      { name: '天猫旗舰', ranks: [1, 1, 1, 1], highlight: true },
      { name: '抖音精选', ranks: [5, 4, 3, 2], role: 'risk' },
      { name: '上海直营', ranks: [2, 2, 2, 3] },
      { name: '京东自营', ranks: [3, 3, 4, 4] },
      { name: '华东集采', ranks: [4, 5, 5, 5] }
    ],
    width: 340,
    height: 205
  });

  const c18 = renderChart('waffle-unit', {
    id: 'ext-waffle',
    title: '18 · F05 华夫饼方阵（waffle-unit）',
    subtitle: 'Otto Neurath / Reuters 单位叙事',
    unitMeaning: '1 格 = 1% 总营收',
    segments: [
      { label: '电商平台', value: 39 },
      { label: '区域经销', value: 24 },
      { label: '直营门店', value: 22 },
      { label: '企业团购', value: 15, role: 'positive' }
    ],
    width: 340
  });

  const c19 = renderChart('funnel-stage', {
    id: 'ext-funnel',
    title: '19 · F06 转化漏斗（funnel-stage）',
    subtitle: '线索 → 首购 → 复购逐级转化率',
    unit: '万',
    stages: [
      { label: '有效线索', value: 86.4, display: '86.4万' },
      { label: '商机跟进', value: 31.2, display: '31.2万' },
      { label: '首购成交', value: 10.2, display: '10.2万' },
      { label: '年度复购', value: 4.1, display: '4.1万', role: 'risk' }
    ],
    width: 340
  });

  const c20 = renderChart('upset-sets', {
    id: 'ext-upset',
    title: '20 · F08 UpSet 多集合交集图（upset-sets — 取代凌乱 4 圆维恩图）',
    subtitle: '同时诊断 20 家渠道触发「高费用率 / 低转化 / 负增长 / 串货预警」的精准交集人数',
    unit: '家',
    sets: ['高费用率(>15%)', '低转化(<10%)', '同比负增长', '串货预警'],
    intersections: [
      { sets: ['高费用率(>15%)'], count: 5 },
      { sets: ['高费用率(>15%)', '低转化(<10%)'], count: 4 },
      { sets: ['高费用率(>15%)', '低转化(<10%)', '串货预警'], count: 3, highlight: true },
      { sets: ['高费用率(>15%)', '低转化(<10%)', '同比负增长', '串货预警'], count: 2, highlight: true },
      { sets: ['低转化(<10%)'], count: 3 },
      { sets: ['同比负增长'], count: 2 },
      { sets: ['串货预警'], count: 1 }
    ],
    width: 690
  });

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Chart Craft V3 · 新增十大跨家族高阶图表图鉴（#11–#20）</title>
${styleTag}
${interactCss}
<style>
  html, body { background: transparent; margin: 0; padding: 0; }
  .atlas { max-width: 740px; margin: 0 auto; background: var(--ig-canvas); color: var(--ig-ink); padding: 12px 16px 14px; border: 1px solid var(--ig-border); }
  .at-head { border-bottom: 1.5px solid var(--ig-ink); padding-bottom: 8px; margin-bottom: 10px; }
  .at-row { border-top: 1px solid var(--ig-border); padding-top: 8px; margin-top: 8px; }
  .at-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; }
  @media (max-width: 620px) { .at-grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<div class="atlas" id="at-root">
  <header class="at-head">
    <div class="ig-kicker">CHART CRAFT V3 · 20 PUBLICATION CHARTS ACROSS CATALOG FAMILIES F01–F08</div>
    <h1 class="ig-h1" style="font-size:19px;margin-top:2px">新增十大跨家族高阶图表图鉴（#11–#20 · 零依赖可悬停）</h1>
    <p class="ig-note" style="margin:3px 0 0">从你的 630 种图表辞典蒸馏出流向、梅克、树图、蜂群、山脊、哑铃、凹凸排名、华夫饼、漏斗与 UpSet 交集（与前 10 类合计 20 种）。</p>
  </header>
  <section class="at-row" style="border-top:0;padding-top:0;margin-top:0">${c11}</section>
  <section class="at-row at-grid"><div>${c12}</div><div>${c13}</div></section>
  <section class="at-row at-grid"><div>${c14}</div><div>${c15}</div></section>
  <section class="at-row at-grid"><div>${c16}</div><div>${c17}</div></section>
  <section class="at-row at-grid"><div>${c18}</div><div>${c19}</div></section>
  <section class="at-row">${c20}</section>
</div>
${interactJs}
<script>window.IgInteract.init(document.getElementById('at-root'));</script>
</body>
</html>`;
}

export async function buildV4AtlasHTML(defaultThemeId = 'ft-editorial') {
  const pack = await loadReportThemePack();
  const theme = lookupTheme(pack, defaultThemeId) ?? pack.themes['ft-editorial'];
  const styleTag = renderThemeCSS(theme, { wrapStyleTag: true });
  const interactCss = renderInteractionCSS({ wrapStyleTag: true });
  const interactJs = renderInteractionRuntimeScript({ wrapScriptTag: true });

  const c21 = renderChart('pareto-curve', {
    id: 'v4-pareto', title: '21 · F01/F24 帕累托 80/20 集中度图（pareto-curve）',
    subtitle: '前 3 类缺陷贡献 82% 客诉，红虚线标记 80% 关键少数边界', unit: '单',
    items: [
      { label: '物流破损', value: 420 }, { label: '电池续航', value: 295 }, { label: '固件断连', value: 185 },
      { label: '配件缺漏', value: 92 }, { label: '外观划痕', value: 58 }, { label: '说明书错印', value: 30 }, { label: '其余', value: 18 }
    ], width: 690
  });

  const c22 = renderChart('gantt-timeline', {
    id: 'v4-gantt', title: '22 · F02/F12 项目排期与里程碑甘特图（gantt-timeline）',
    subtitle: '多泳道任务进度条 + 菱形里程碑 + 当前基准竖线', today: 6.5,
    ticks: [{ value: 0, label: 'W1' }, { value: 4, label: 'W5' }, { value: 8, label: 'W9' }, { value: 12, label: 'W13' }],
    tasks: [
      { label: '需求与数据建模', start: 0, end: 3.5, progress: 1, group: '规划' },
      { label: '核心引擎重构', start: 2.5, end: 8.5, progress: 0.72, group: '研发' },
      { label: '视觉主题系统', start: 4, end: 9, progress: 0.55, group: '设计' },
      { label: 'Beta 验收节点', start: 9, milestone: true, role: 'warning', note: 'W10 冻结' },
      { label: '灰度发布与监控', start: 9, end: 12, progress: 0.1, group: '上线', role: 'positive' }
    ], width: 690
  });

  const calDays = Array.from({ length: 84 }, (_, i) => {
    const dt = new Date(Date.UTC(2026, 0, 5 + i));
    const iso = dt.toISOString().slice(0, 10);
    const val = ((i * 7 + (i % 5) * 4) % 19) + (dt.getUTCDay() === 0 || dt.getUTCDay() === 6 ? 1 : 6);
    return { date: iso, value: val };
  });
  const c23 = renderChart('calendar-heatmap', {
    id: 'v4-cal', title: '23 · F02/F22 日历热力图（calendar-heatmap）',
    subtitle: '12 周 × 7 天每日发布频次矩阵，一眼看清工作日节奏', unit: '次', days: calDays, width: 690
  });

  const c24 = renderChart('fan-forecast', {
    id: 'v4-fan', title: '24 · F03/F02 扇形预测置信区间图（fan-forecast）',
    subtitle: '历史实测 + 未来 6 季中位预测与 50% / 80% / 95% 置信带', unit: '亿',
    categories: ['25Q1', '25Q2', '25Q3', '25Q4', '26Q1', '26Q2', '26Q3', '26Q4', '27Q1', '27Q2'],
    actual: [12.4, 13.1, 14.0, 15.2, null, null, null, null, null, null],
    forecast: [
      null, null, null, null,
      { median: 16.0, lo50: 15.5, hi50: 16.5, lo80: 15.1, hi80: 16.9, lo95: 14.7, hi95: 17.3 },
      { median: 16.9, lo50: 16.1, hi50: 17.7, lo80: 15.5, hi80: 18.3, lo95: 14.8, hi95: 19.0 },
      { median: 17.8, lo50: 16.8, hi50: 18.9, lo80: 16.0, hi80: 19.8, lo95: 15.1, hi95: 20.7 },
      { median: 18.9, lo50: 17.6, hi50: 20.2, lo80: 16.6, hi80: 21.3, lo95: 15.5, hi95: 22.5 },
      { median: 19.8, lo50: 18.2, hi50: 21.4, lo80: 17.0, hi80: 22.7, lo95: 15.8, hi95: 24.0 },
      { median: 20.9, lo50: 19.0, hi50: 22.8, lo80: 17.6, hi80: 24.3, lo95: 16.1, hi95: 25.9 }
    ], width: 690
  });

  const c25 = renderChart('candlestick-ohlc', {
    id: 'v4-ohlc', title: '25 · F18 金融 K 线蜡烛图（candlestick-ohlc）',
    subtitle: '含 MA5 均线与底部成交量柱', maPeriod: 5,
    candles: [
      { date: '03-02', open: 102, high: 106, low: 100, close: 105, volume: 120 },
      { date: '03-03', open: 105, high: 109, low: 104, close: 108, volume: 145 },
      { date: '03-04', open: 108, high: 110, low: 104, close: 105, volume: 132 },
      { date: '03-05', open: 105, high: 107, low: 101, close: 102, volume: 160 },
      { date: '03-06', open: 102, high: 106, low: 101, close: 105, volume: 118 },
      { date: '03-09', open: 105, high: 112, low: 105, close: 111, volume: 188 },
      { date: '03-10', open: 111, high: 115, low: 109, close: 114, volume: 210 },
      { date: '03-11', open: 114, high: 116, low: 110, close: 112, volume: 154 },
      { date: '03-12', open: 112, high: 118, low: 111, close: 117, volume: 202 },
      { date: '03-13', open: 117, high: 121, low: 115, close: 120, volume: 225 }
    ], width: 340
  });

  const c26 = renderChart('drawdown-underwater', {
    id: 'v4-dd', title: '26 · F18 净值与水下回撤（drawdown）',
    subtitle: '上方净值 vs 基准，下方同步回撤深度',
    categories: ['M1', 'M2', 'M3', 'M4', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10'],
    equity: [1.0, 1.06, 1.12, 1.08, 1.01, 1.05, 1.14, 1.19, 1.16, 1.24],
    benchmark: [1.0, 1.02, 1.05, 1.03, 0.99, 1.01, 1.06, 1.08, 1.07, 1.11],
    width: 340
  });

  const c27 = renderChart('box-whisker', {
    id: 'v4-box', title: '27 · F03 箱线分布图（box-whisker）',
    subtitle: 'Q1–Q3 箱体 + 中位线 + 1.5×IQR 须与离群红点', unit: 'ms',
    groups: [
      { name: '华东集群', samples: [18, 21, 22, 24, 25, 27, 29, 31, 48] },
      { name: '华南集群', samples: [24, 26, 28, 30, 32, 34, 36, 39] },
      { name: '海外节点', samples: [42, 46, 50, 54, 58, 63, 72, 105], role: 'risk' }
    ], width: 340
  });

  const c28 = renderChart('forest-ci', {
    id: 'v4-forest', title: '28 · F24 实验效应森林图（forest-ci）',
    subtitle: '95% 置信区间 + 零效应虚线 + 汇总菱形', unit: 'pp', nullValue: 0,
    items: [
      { label: '新客首购组', estimate: 3.4, ciLow: 1.8, ciHigh: 5.0, weight: 32 },
      { label: '复购会员组', estimate: 1.6, ciLow: 0.4, ciHigh: 2.8, weight: 45 },
      { label: '沉睡召回组', estimate: -0.4, ciLow: -1.9, ciHigh: 1.1, weight: 18 },
      { label: '综合汇总效应', estimate: 1.9, ciLow: 1.1, ciHigh: 2.7, pooled: true }
    ], width: 340
  });

  const c29 = renderChart('control-spc', {
    id: 'v4-spc', title: '29 · F24/F22 SPC 统计过程控制图（control-spc）',
    subtitle: '自动计算 CL / ±2σ 警戒带 / ±3σ 控制限并标红失控批次', unit: '%',
    categories: ['B1', 'B2', 'B3', 'B4', 'B5', 'B6', 'B7', 'B8', 'B9', 'B10', 'B11', 'B12'],
    values: [98.2, 98.4, 98.1, 98.5, 98.3, 98.0, 96.1, 98.4, 98.2, 98.6, 98.3, 98.5],
    cl: 98.3, ucl: 99.1, lcl: 97.5, width: 690
  });

  const c30 = renderChart('roc-curve', {
    id: 'v4-roc', title: '30 · F24 ROC 区分度曲线（roc-curve）',
    subtitle: '多模型 TPR vs FPR 权衡与最优工作点',
    models: [
      { name: 'XGBoost v3', highlight: true, points: [[0, 0], [0.05, 0.58], [0.12, 0.81], [0.25, 0.92], [0.5, 0.97], [1, 1]] },
      { name: 'Logistic', points: [[0, 0], [0.1, 0.42], [0.25, 0.68], [0.5, 0.85], [1, 1]] }
    ], width: 340
  });

  const c31 = renderChart('confusion-matrix', {
    id: 'v4-cm', title: '31 · F24 分类混淆矩阵（confusion-matrix）',
    subtitle: '行归一化百分比 + 右侧召回率 + WCAG 反白',
    labels: ['正常', '预警', '欺诈'],
    matrix: [[412, 18, 4], [22, 146, 12], [3, 9, 88]], width: 340
  });

  const c32 = renderChart('lollipop-dot', {
    id: 'v4-lolli', title: '32 · F01 棒棒糖极简排行图（lollipop-dot）',
    subtitle: '高数据墨水比，适合 8–20 项长清单排行', unit: '分',
    benchmark: { value: 78, label: '行业均值' },
    items: [
      { label: '供应链韧性', value: 92, highlight: true }, { label: '客户留存', value: 87 },
      { label: '履约时效', value: 84 }, { label: '毛利质量', value: 81 },
      { label: '渠道健康度', value: 76 }, { label: '库存周转', value: 64, role: 'risk' }
    ], width: 340
  });

  const c33 = renderChart('radar-profile', {
    id: 'v4-radar', title: '33 · F04 多维能力雷达图（radar-profile）',
    subtitle: '6 维产品能力与行业标杆对比',
    axes: ['性能', '可靠性', '成本', '生态', '安全', '易用性'],
    series: [
      { name: '本品 V2', values: [92, 88, 76, 84, 94, 86], highlight: true },
      { name: '行业标杆', values: [80, 82, 85, 78, 80, 79] }
    ], width: 340
  });

  const c34 = renderChart('parallel-coords', {
    id: 'v4-parallel', title: '34 · F04 多维平行坐标图（parallel-coords）',
    subtitle: '同时审视 5 个不同量纲的连续指标权衡',
    dimensions: [
      { key: 'rev', label: '营收(万)' }, { key: 'margin', label: '毛利率', unit: '%' },
      { key: 'roi', label: 'ROI', unit: '×' }, { key: 'nps', label: 'NPS' }, { key: 'churn', label: '流失率', unit: '%' }
    ],
    items: [
      { label: '华东标杆', values: { rev: 1290, margin: 48, roi: 6.4, nps: 72, churn: 4.1 }, highlight: true },
      { label: '华南主力', values: { rev: 940, margin: 45, roi: 5.1, nps: 65, churn: 6.2 } },
      { label: '华北经销', values: { rev: 760, margin: 43, roi: 4.6, nps: 58, churn: 7.5 } },
      { label: '低效投放', values: { rev: 520, margin: 34, roi: 2.1, nps: 41, churn: 15.8 }, role: 'risk' }
    ], width: 690
  });

  const c35 = renderChart('butterfly-pyramid', {
    id: 'v4-butterfly', title: '35 · F01 双侧镜像金字塔图（butterfly-pyramid）',
    subtitle: '会员年龄结构：2025 vs 2026 客群迁移', unit: '万',
    leftLabel: '2025 存量', rightLabel: '2026 存量',
    items: [
      { label: '18–24岁', left: 18, right: 26, highlight: true },
      { label: '25–34岁', left: 46, right: 54 },
      { label: '35–44岁', left: 38, right: 40 },
      { label: '45岁+', left: 22, right: 20 }
    ], width: 690
  });

  const c36 = renderChart('sunburst-ring', {
    id: 'v4-sunburst', title: '36 · F05 双层旭日占比图（sunburst-ring）',
    subtitle: '内环一级品类 + 外环子品类', unit: '亿', centerLabel: '总营收',
    groups: [
      { name: '智能硬件', children: [{ label: '旗舰机', value: 18.4 }, { label: '配件', value: 6.2 }] },
      { name: 'SaaS 订阅', children: [{ label: '企业版', value: 9.8 }, { label: '专业版', value: 4.6 }] },
      { name: '增值服务', children: [{ label: '运维', value: 3.4 }, { label: '培训', value: 1.6 }] }
    ], width: 340
  });

  const c37 = renderChart('chord-ribbon', {
    id: 'v4-chord', title: '37 · F06/F07 双边流向弦图（chord-ribbon）',
    subtitle: '四大区域间调拨与货流互转', unit: '万',
    nodes: ['华东', '华南', '华北', '西部'],
    links: [
      { source: '华东', target: '华南', value: 420 }, { source: '华东', target: '华北', value: 310 },
      { source: '华南', target: '西部', value: 240 }, { source: '华北', target: '华东', value: 190 },
      { source: '西部', target: '华东', value: 130 }
    ], width: 340
  });

  const c38 = renderChart('horizon-band', {
    id: 'v4-horizon', title: '38 · F02/F22 紧凑地平线图（horizon-band）',
    subtitle: '高密度同屏监控 4 条核心业务偏离序列（绿正 / 红负）', unit: '%',
    categories: ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12'],
    series: [
      { name: '订单增速', values: [4, 7, 12, 15, 11, 8, 14, 18, 22, 19, 16, 20] },
      { name: '客单价偏离', values: [2, 1, -3, -6, -4, 1, 3, 5, 4, 2, -1, 3] },
      { name: '退货率偏离', values: [-2, -3, -1, 4, 8, 12, 9, 5, 2, -2, -4, -3] },
      { name: '毛利偏离', values: [3, 5, 6, 4, 2, -2, 1, 4, 7, 9, 8, 10] }
    ], width: 690
  });

  const c39 = renderChart('stream-area', {
    id: 'v4-stream', title: '39 · F02/F05 主题河流图（stream-area）',
    subtitle: '4 大内容/渠道生态连续 8 季体量演变', unit: '万',
    categories: ['24Q3', '24Q4', '25Q1', '25Q2', '25Q3', '25Q4', '26Q1', '26Q2'],
    series: [
      { name: '私域复购', values: [80, 95, 110, 130, 155, 180, 210, 240] },
      { name: '搜索自然流', values: [140, 150, 145, 160, 165, 170, 175, 182] },
      { name: '短视频种草', values: [60, 110, 140, 175, 200, 230, 210, 225] },
      { name: '传统投放', values: [120, 115, 100, 88, 76, 68, 60, 52], role: 'risk' }
    ], width: 690
  });

  const c40 = renderChart('gauge-dial', {
    id: 'v4-gauge', title: '40 · F22 精密仪表监控盘（gauge-dial）',
    subtitle: '红/黄/绿三段阈值区 + 黑线目标刻度',
    gauges: [
      { label: '系统可用性 SLA', value: 99.6, min: 95, max: 100, target: 99.5, unit: '%' },
      { label: '年度营收达成', value: 86.4, min: 0, max: 100, target: 85, unit: '%' },
      { label: '交付准时率', value: 74.2, min: 0, max: 100, target: 88, unit: '%' },
      { label: '净推荐值 NPS', value: 68, min: 0, max: 100, target: 65, unit: '分' }
    ], width: 690
  });

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Chart Craft V4 · 新增二十大跨家族高阶图表图鉴（#21–#40）</title>
${styleTag}
${interactCss}
<style>
  html, body { background: transparent; margin: 0; padding: 0; }
  .atlas { max-width: 740px; margin: 0 auto; background: var(--ig-canvas); color: var(--ig-ink); padding: 12px 16px 14px; border: 1px solid var(--ig-border); }
  .at-head { border-bottom: 1.5px solid var(--ig-ink); padding-bottom: 8px; margin-bottom: 10px; }
  .at-row { border-top: 1px solid var(--ig-border); padding-top: 8px; margin-top: 8px; }
  .at-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; }
  @media (max-width: 620px) { .at-grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<div class="atlas" id="at-v4-root">
  <header class="at-head">
    <div class="ig-kicker">CHART CRAFT V4 · 40 PUBLICATION CHARTS ACROSS 14 CATALOG FAMILIES</div>
    <h1 class="ig-h1" style="font-size:19px;margin-top:2px">新增二十大跨家族高阶图表图鉴（#21–#40 · 零依赖可悬停）</h1>
    <p class="ig-note" style="margin:3px 0 0">覆盖帕累托、甘特排期、日历热力、扇形预测、K线、水下回撤、箱线、森林图、SPC质控、ROC、混淆矩阵、棒棒糖、雷达、平行坐标、金字塔、旭日环、弦图、地平线、河流图与仪表盘（全库合计 40 种）。</p>
  </header>
  <section class="at-row" style="border-top:0;padding-top:0;margin-top:0">${c21}</section>
  <section class="at-row">${c22}</section>
  <section class="at-row">${c23}</section>
  <section class="at-row">${c24}</section>
  <section class="at-row at-grid"><div>${c25}</div><div>${c26}</div></section>
  <section class="at-row at-grid"><div>${c27}</div><div>${c28}</div></section>
  <section class="at-row">${c29}</section>
  <section class="at-row at-grid"><div>${c30}</div><div>${c31}</div></section>
  <section class="at-row at-grid"><div>${c32}</div><div>${c33}</div></section>
  <section class="at-row">${c34}</section>
  <section class="at-row">${c35}</section>
  <section class="at-row at-grid"><div>${c36}</div><div>${c37}</div></section>
  <section class="at-row">${c38}</section>
  <section class="at-row">${c39}</section>
  <section class="at-row">${c40}</section>
</div>
${interactJs}
<script>window.IgInteract.init(document.getElementById('at-v4-root'));</script>
</body>
</html>`;
}

export async function buildV5AtlasHTML(defaultThemeId = 'ft-editorial') {
  const pack = await loadReportThemePack();
  const theme = lookupTheme(pack, defaultThemeId) ?? pack.themes['ft-editorial'];
  const styleTag = renderThemeCSS(theme, { wrapStyleTag: true });
  const interactCss = renderInteractionCSS({ wrapStyleTag: true });
  const interactJs = renderInteractionRuntimeScript({ wrapScriptTag: true });

  const c41 = renderChart('scatter-regression', {
    id: 'v5-reg', title: '41 · F04/F24 散点线性回归与 95% 置信带（scatter-regression）',
    subtitle: '自动 OLS 拟合 + R² 与回归方程直标', xLabel: '研发投入占比 (%)', yLabel: '毛利率 (%)', xUnit: '%', yUnit: '%',
    points: [
      { label: 'A', x: 4.2, y: 31 }, { label: 'B', x: 5.5, y: 34 }, { label: 'C', x: 6.8, y: 36 },
      { label: 'D', x: 8.1, y: 40 }, { label: 'E', x: 9.4, y: 42 }, { label: 'F', x: 11.2, y: 46 },
      { label: 'G', x: 12.6, y: 48, role: 'positive' }, { label: 'H', x: 14.0, y: 52, role: 'positive' }
    ], width: 690
  });

  const c42 = renderChart('violin-dist', {
    id: 'v5-violin', title: '42 · F03 小提琴密度图（violin-dist）',
    subtitle: '对称核密度 + 内嵌 IQR 与中位点', unit: 'ms',
    groups: [
      { name: 'V1 引擎', samples: [42, 46, 51, 55, 58, 62, 74, 80, 82] },
      { name: 'V2 引擎', samples: [24, 27, 29, 31, 33, 35, 38, 42], role: 'positive' },
      { name: '边缘节点', samples: [55, 60, 66, 72, 84, 92, 96], role: 'risk' }
    ], width: 340
  });

  const c43 = renderChart('histogram-kde', {
    id: 'v5-hist', title: '43 · F03 直方图 + KDE（histogram-kde）',
    subtitle: '频数分箱 + 核密度 + 均值/中位线', unit: '元',
    samples: [82, 88, 92, 95, 98, 102, 105, 108, 112, 115, 118, 120, 124, 128, 136, 145, 158, 172],
    bins: 9, width: 340
  });

  const hexPts = Array.from({ length: 72 }, (_, i) => ({
    x: ((i * 17) % 100) * 0.6 + ((i % 7) * 5),
    y: ((i * 23) % 100) * 0.5 + ((i % 5) * 8)
  }));
  const c44 = renderChart('hexbin-density', {
    id: 'v5-hex', title: '44 · F03/F04 六边形蜂窝密度（hexbin）',
    subtitle: '高密度散点自动分箱防过绘', xLabel: '活跃天数', yLabel: '客单价',
    points: hexPts, cols: 9, rows: 6, width: 340
  });

  const c45 = renderChart('ternary-simplex', {
    id: 'v5-ternary', title: '45 · F04/F15 三元配比相图（ternary）',
    subtitle: 'A+B+C = 100% 能源结构配比', axes: ['光伏', '风电', '储能'],
    items: [
      { label: '青海基地', a: 55, b: 30, c: 15, highlight: true },
      { label: '内蒙基地', a: 25, b: 60, c: 15 },
      { label: '江苏海上', a: 20, b: 50, c: 30 },
      { label: '新疆园区', a: 45, b: 25, c: 30, role: 'risk' }
    ], width: 340
  });

  const c46 = renderChart('connected-scatter', {
    id: 'v5-cscatter', title: '46 · F02/F04 时间连接散点轨迹图（connected-scatter）',
    subtitle: '2020–2026 客单价与复购率协同演化轨迹', xLabel: '复购率 (%)', yLabel: '客单价 (元)', xUnit: '%', yUnit: '元',
    points: [
      { label: '2020', x: 24, y: 180 }, { label: '2021', x: 28, y: 195 },
      { label: '2022', x: 31, y: 190 }, { label: '2023', x: 36, y: 215 },
      { label: '2024', x: 41, y: 238 }, { label: '2025', x: 45, y: 256 }, { label: '2026', x: 49, y: 274 }
    ], width: 690
  });

  const c47 = renderChart('step-survival', {
    id: 'v5-surv', title: '47 · F02/F24 阶梯留存与生存曲线（step-survival）',
    subtitle: '三类订阅队列 12 个月 Kaplan-Meier 阶梯留存对比（虚线=50% 中位留存）', xUnit: '月',
    cohorts: [
      { name: '年付企业版', highlight: true, points: [[0, 100], [2, 96], [4, 93], [6, 90], [9, 86], [12, 83]] },
      { name: '季付专业版', points: [[0, 100], [2, 88], [4, 78], [6, 70], [9, 62], [12, 56]] },
      { name: '月付基础版', role: 'risk', points: [[0, 100], [1, 76], [3, 58], [6, 42], [9, 34], [12, 28]] }
    ], width: 690
  });

  const c48 = renderChart('tornado-sensitivity', {
    id: 'v5-tornado', title: '48 · F01/F14 单因素龙卷风敏感度图（tornado-sensitivity）',
    subtitle: '围绕基准估值 ¥12.0亿，按各核心假设的悲观/乐观波动幅度降序排列', unit: '亿',
    baseline: 12.0, baselineLabel: '基准估值',
    factors: [
      { label: '核心产品毛利率 (±4pp)', low: 9.2, high: 15.1 },
      { label: '年度营收增速 (±6pp)', low: 9.8, high: 14.4 },
      { label: '折现率 WACC (±1pp)', low: 10.6, high: 13.7 },
      { label: '渠道费用率 (±2pp)', low: 11.1, high: 12.9 },
      { label: '资本开支占比 (±1.5pp)', low: 11.5, high: 12.5 }
    ], width: 690
  });

  const c49 = renderChart('calibration-curve', {
    id: 'v5-cal', title: '49 · F24 概率校准曲线（calibration）',
    subtitle: '预测概率 vs 实测命中率（越贴近对角线越准）',
    models: [
      { name: 'Platt 校准后', highlight: true, points: [[0.1, 0.11], [0.3, 0.29], [0.5, 0.52], [0.7, 0.69], [0.9, 0.89]] },
      { name: '原始树模型', role: 'risk', points: [[0.1, 0.04], [0.3, 0.19], [0.5, 0.44], [0.7, 0.78], [0.9, 0.96]] }
    ], width: 340
  });

  const c50 = renderChart('nightingale-rose', {
    id: 'v5-rose', title: '50 · F05 南丁格尔玫瑰（rose）',
    subtitle: '8 大季节/品类周期面积占比（平方根比例）', unit: '万',
    items: [
      { label: '1月', value: 42 }, { label: '2月', value: 36 }, { label: '3月', value: 58 }, { label: '4月', value: 64 },
      { label: '5月', value: 78, highlight: true }, { label: '6月', value: 92, highlight: true }, { label: '7月', value: 70 }, { label: '8月', value: 52 }
    ], width: 340
  });

  const c51 = renderChart('tile-grid-map', {
    id: 'v5-tilemap', title: '51 · F09 地理瓦片卡托图（tile-grid-map）',
    subtitle: '零 GeoJSON 依赖的等面积区域热力网格（中国核心省市示意）', unit: '%', mode: 'diverging',
    tiles: [
      { code: '黑', label: '黑龙江', col: 7, row: 0, value: -3.2 },
      { code: '京', label: '北京', col: 5, row: 1, value: 14.5 }, { code: '津', label: '天津', col: 6, row: 1, value: 6.2 }, { code: '辽', label: '辽宁', col: 7, row: 1, value: -1.8 },
      { code: '陕', label: '陕西', col: 3, row: 2, value: 8.4 }, { code: '豫', label: '河南', col: 4, row: 2, value: 5.1 }, { code: '鲁', label: '山东', col: 5, row: 2, value: 11.2 }, { code: '苏', label: '江苏', col: 6, row: 2, value: 18.6 }, { code: '沪', label: '上海', col: 7, row: 2, value: 21.4 },
      { code: '川', label: '四川', col: 2, row: 3, value: 13.8 }, { code: '鄂', label: '湖北', col: 4, row: 3, value: 9.7 }, { code: '皖', label: '安徽', col: 5, row: 3, value: 12.1 }, { code: '浙', label: '浙江', col: 6, row: 3, value: 19.2 },
      { code: '粤', label: '广东', col: 5, row: 4, value: 17.5 }, { code: '闽', label: '福建', col: 6, row: 4, value: 10.4 }
    ], width: 690
  });

  const c52 = renderChart('geo-flow-map', {
    id: 'v5-geoflow', title: '52 · F09/F06 地理枢纽流向弧线图（geo-flow-map）',
    subtitle: '经纬度投影枢纽节点 + 干线货流贝塞尔弧', unit: '万吨',
    nodes: [
      { id: 'bj', label: '北京', lon: 116.4, lat: 39.9, value: 420 },
      { id: 'sh', label: '上海', lon: 121.5, lat: 31.2, value: 680, role: 'positive' },
      { id: 'gz', label: '广州', lon: 113.3, lat: 23.1, value: 540 },
      { id: 'cd', label: '成都', lon: 104.1, lat: 30.7, value: 360 },
      { id: 'wh', label: '武汉', lon: 114.3, lat: 30.6, value: 310 }
    ],
    flows: [
      { source: 'sh', target: 'bj', value: 240 }, { source: 'sh', target: 'gz', value: 310 },
      { source: 'gz', target: 'cd', value: 180 }, { source: 'bj', target: 'wh', value: 150 },
      { source: 'wh', target: 'sh', value: 210 }
    ], width: 690
  });

  const c53 = renderChart('arc-network', {
    id: 'v5-arc', title: '53 · F07 线性弧线关联网络图（arc-network）',
    subtitle: '按模块分组排列，弧线粗细编码服务间调用频次', unit: 'k次',
    nodes: [
      { id: 'gw', label: '网关', group: '接入' }, { id: 'auth', label: '鉴权', group: '接入' },
      { id: 'ord', label: '订单', group: '核心' }, { id: 'pay', label: '支付', group: '核心' }, { id: 'inv', label: '库存', group: '核心' },
      { id: 'log', label: '风控', group: '支撑' }, { id: 'msg', label: '通知', group: '支撑' }
    ],
    links: [
      { source: 'gw', target: 'auth', value: 95 }, { source: 'gw', target: 'ord', value: 88 },
      { source: 'ord', target: 'pay', value: 76 }, { source: 'ord', target: 'inv', value: 82 },
      { source: 'pay', target: 'log', value: 64 }, { source: 'pay', target: 'msg', value: 58 },
      { source: 'inv', target: 'msg', value: 34 }
    ], width: 690
  });

  const c54 = renderChart('dendrogram-tree', {
    id: 'v5-dendro', title: '54 · F07 层次谱系树图（dendrogram）',
    subtitle: '客户分群层次聚类结构',
    root: {
      label: '全量客群',
      children: [
        { label: '高价值', children: [{ label: '核心大客' }, { label: '高频复购' }] },
        { label: '成长型', children: [{ label: '潜力新客' }, { label: '跨类尝鲜' }] },
        { label: '预警群', role: 'risk', children: [{ label: '低频流失', role: 'risk' }] }
      ]
    }, width: 340
  });

  const c55 = renderChart('icicle-flame', {
    id: 'v5-flame', title: '55 · F22/F05 性能剖析火焰/冰柱图（icicle-flame）',
    subtitle: '单次核心 API 请求 480ms 端到端耗时调用栈分解', unit: 'ms',
    root: {
      label: 'handleCheckout', value: 480,
      children: [
        { label: 'validateAuth', value: 64 },
        {
          label: 'pricingEngine', value: 246,
          children: [{ label: 'loadPromos', value: 112 }, { label: 'taxCalc', value: 134, role: 'risk' }]
        },
        {
          label: 'persistOrder', value: 170,
          children: [{ label: 'pgWrite', value: 108 }, { label: 'emitKafka', value: 62 }]
        }
      ]
    }, width: 690
  });

  const c56 = renderChart('word-weight', {
    id: 'v5-words', title: '56 · F19 无重叠词频权重（word-weight）',
    subtitle: '确定性行排布，零文本碰撞', unit: '次',
    words: [
      { text: '续航持久', weight: 96, role: 'positive' }, { text: '静音体验', weight: 84, role: 'positive' },
      { text: '物流延迟', weight: 78, role: 'risk' }, { text: '轻量化', weight: 72 },
      { text: '售后服务', weight: 65 }, { text: '固件升级', weight: 58 },
      { text: '包装破损', weight: 52, role: 'risk' }, { text: '性价比高', weight: 48, role: 'positive' },
      { text: '配件丰富', weight: 40 }, { text: 'APP 易用', weight: 35 }
    ], width: 340
  });

  const c57 = renderChart('topic-timeline', {
    id: 'v5-topic', title: '57 · F19/F02 主题演化时间带图（topic-timeline）',
    subtitle: '4 大舆情与产品议题在 6 个月内的声量爆发节奏', unit: '篇',
    periods: ['26-01', '26-02', '26-03', '26-04', '26-05', '26-06'],
    topics: [
      { name: 'AI 智能体', values: [42, 68, 95, 140, 185, 220], role: 'positive' },
      { name: '新品发布', values: [15, 22, 160, 110, 48, 30] },
      { name: '价格争议', values: [18, 25, 40, 125, 62, 24], role: 'risk' },
      { name: '渠道合作', values: [30, 34, 42, 50, 66, 78] }
    ], width: 690
  });

  const c58 = renderChart('sparkline-matrix', {
    id: 'v5-spark', title: '58 · F23/F22 Tufte 嵌入式迷你趋势表（sparkline-matrix）',
    subtitle: '一行同时呈现最新值、期初到末期涨跌幅与极值点迷你折线',
    rows: [
      { label: '月度活跃设备 (MAU)', values: [124, 130, 136, 142, 151, 164, 178], unit: '万' },
      { label: '综合毛利率', values: [45.2, 45.6, 45.4, 46.1, 46.5, 46.8, 47.2], unit: '%' },
      { label: '平均获客成本 (CAC)', values: [182, 176, 171, 165, 162, 158, 152], unit: '元' },
      { label: '7 日退货率', values: [3.1, 3.3, 3.5, 4.2, 4.8, 4.6, 5.1], unit: '%', role: 'risk' }
    ], width: 690
  });

  const c59 = renderChart('uptime-strip', {
    id: 'v5-uptime', title: '59 · F22 服务可用性状态条带（uptime-strip）',
    subtitle: '过去 20 天核心微服务每日健康状态与 SLA 统计',
    services: [
      { name: '支付网关 API', statuses: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok'] },
      { name: '订单履约中心', statuses: ['ok', 'ok', 'ok', 'ok', 'warn', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok'] },
      { name: '搜索推荐引擎', statuses: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok', 'warn', 'down', 'ok', 'ok', 'ok', 'ok', 'ok', 'warn', 'ok', 'ok', 'ok', 'ok', 'ok', 'ok'] }
    ], width: 690
  });

  const c60 = renderChart('contour-matrix', {
    id: 'v5-contour', title: '60 · F15/F20 标量场等值网格（contour）',
    subtitle: '温度 × 压力工艺良率响应面（黑框 ≥ 92%）', unit: '%',
    xLabels: ['180°', '200°', '220°', '240°', '260°', '280°'],
    yLabels: ['1.0bar', '1.5bar', '2.0bar', '2.5bar', '3.0bar'],
    grid: [
      [78, 82, 86, 88, 84, 79],
      [81, 87, 92, 94, 90, 83],
      [83, 90, 95, 97, 93, 86],
      [80, 86, 91, 93, 89, 82],
      [75, 80, 84, 86, 82, 76]
    ], threshold: 92, width: 340
  });

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Chart Craft V5 · 科学、空间、网络、文本与监控二十大图鉴（#41–#60）</title>
${styleTag}
${interactCss}
<style>
  html, body { background: transparent; margin: 0; padding: 0; }
  .atlas { max-width: 740px; margin: 0 auto; background: var(--ig-canvas); color: var(--ig-ink); padding: 12px 16px 14px; border: 1px solid var(--ig-border); }
  .at-head { border-bottom: 1.5px solid var(--ig-ink); padding-bottom: 8px; margin-bottom: 10px; }
  .at-row { border-top: 1px solid var(--ig-border); padding-top: 8px; margin-top: 8px; }
  .at-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; }
  @media (max-width: 620px) { .at-grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<div class="atlas" id="at-v5-root">
  <header class="at-head">
    <div class="ig-kicker">CHART CRAFT V5 · 60 PUBLICATION CHARTS ACROSS 18 CATALOG FAMILIES</div>
    <h1 class="ig-h1" style="font-size:19px;margin-top:2px">科学、地理空间、网络、文本与监控二十大图鉴（#41–#60 · 零依赖可悬停）</h1>
    <p class="ig-note" style="margin:3px 0 0">新增散点回归、小提琴、直方图+KDE、蜂窝密度、三元相图、连接散点、阶梯留存、龙卷风、校准曲线、南丁格尔玫瑰、地理瓦片图、地理流向、弧线网络、谱系树、火焰图、无重叠词云、主题时间带、迷你趋势表、SLA 条带与标量场等值网格（全库合计 60 种）。</p>
  </header>
  <section class="at-row" style="border-top:0;padding-top:0;margin-top:0">${c41}</section>
  <section class="at-row at-grid"><div>${c42}</div><div>${c43}</div></section>
  <section class="at-row at-grid"><div>${c44}</div><div>${c45}</div></section>
  <section class="at-row">${c46}</section>
  <section class="at-row">${c47}</section>
  <section class="at-row">${c48}</section>
  <section class="at-row at-grid"><div>${c49}</div><div>${c50}</div></section>
  <section class="at-row">${c51}</section>
  <section class="at-row">${c52}</section>
  <section class="at-row">${c53}</section>
  <section class="at-row at-grid"><div>${c54}</div><div>${c56}</div></section>
  <section class="at-row">${c55}</section>
  <section class="at-row">${c57}</section>
  <section class="at-row">${c58}</section>
  <section class="at-row">${c59}</section>
  <section class="at-row">${c60}</section>
</div>
${interactJs}
<script>window.IgInteract.init(document.getElementById('at-v5-root'));</script>
</body>
</html>`;
}

export async function buildV6AtlasHTML(defaultThemeId = 'ft-editorial') {
  const pack = await loadReportThemePack();
  const theme = lookupTheme(pack, defaultThemeId) ?? pack.themes['ft-editorial'];
  const styleTag = renderThemeCSS(theme, { wrapStyleTag: true });
  const interactCss = renderInteractionCSS({ wrapStyleTag: true });
  const interactJs = renderInteractionRuntimeScript({ wrapScriptTag: true });

  const c61 = renderChart('sequence-diagram', {
    id: 'v6-seq', title: '61 · F13 UML 时序交互图（sequence-diagram）',
    subtitle: '支付结算全链路同步请求与异步响应',
    actors: ['Client', 'Gateway', 'OrderSvc', 'PayCore'],
    messages: [
      { from: 'Client', to: 'Gateway', label: 'POST /checkout', note: '12ms' },
      { from: 'Gateway', to: 'OrderSvc', label: 'createOrder', note: '28ms' },
      { from: 'OrderSvc', to: 'PayCore', label: 'authorize', note: '65ms' },
      { from: 'PayCore', to: 'OrderSvc', label: '200 OK', kind: 'return' },
      { from: 'Gateway', to: 'Client', label: 'Receipt JSON', kind: 'return' }
    ], width: 690
  });

  const c62 = renderChart('dependency-matrix', {
    id: 'v6-dsm', title: '62 · F13 模块依赖矩阵（DSM）',
    subtitle: '自动检出双向循环依赖并标红',
    modules: ['API', 'Auth', 'Order', 'Pay', 'Log'],
    matrix: [
      [0, 3, 5, 0, 1],
      [0, 0, 0, 0, 2],
      [0, 2, 0, 4, 2],
      [0, 1, 2, 0, 3],
      [0, 0, 0, 0, 0]
    ], width: 340
  });

  const c63 = renderChart('volcano-plot', {
    id: 'v6-volcano', title: '63 · F17 差异表达火山图（volcano）',
    subtitle: 'log2FC vs −log10(p) 显著基因筛查',
    points: [
      { label: 'TP53', log2fc: 2.8, negLog10p: 4.5, highlight: true },
      { label: 'EGFR', log2fc: 1.9, negLog10p: 3.1, highlight: true },
      { label: 'BRCA1', log2fc: -2.4, negLog10p: 3.8, highlight: true },
      { label: 'MYC', log2fc: -1.6, negLog10p: 2.2 },
      { label: 'G1', log2fc: 0.4, negLog10p: 0.9 }, { label: 'G2', log2fc: -0.5, negLog10p: 1.1 },
      { label: 'G3', log2fc: 0.2, negLog10p: 0.5 }, { label: 'G4', log2fc: -0.8, negLog10p: 0.8 },
      { label: 'G5', log2fc: 1.3, negLog10p: 0.9 }, { label: 'G6', log2fc: -0.3, negLog10p: 2.0 }
    ], width: 340
  });

  const manPts = [];
  for (let c = 1; c <= 8; c++) {
    for (let k = 1; k <= 10; k++) {
      const lp = (c === 3 && k === 6) ? 9.2 : (c === 6 && k === 4) ? 8.1 : (1 + ((c * 7 + k * 3) % 5) * 0.9);
      manPts.push({ chr: `C${c}`, pos: k * 10, negLog10p: lp, label: lp >= 7.3 ? `rs${c}0${k}` : '' });
    }
  }
  const c64 = renderChart('manhattan-plot', {
    id: 'v6-manhattan', title: '64 · F17 GWAS 曼哈顿图（manhattan-plot）',
    subtitle: '8 条染色体交替着色 + 全基因组显著阈值线（−log10 5e-8 = 7.3）',
    points: manPts, threshold: 7.3, width: 690
  });

  const c65 = renderChart('genome-tracks', {
    id: 'v6-genome', title: '65 · F17 基因组多轨道注释图（genome-tracks）',
    subtitle: '测序覆盖深度 + 外显子结构 + 关键变异位点同步对齐',
    region: { start: 0, end: 1000, label: 'chr17:7,668,402–7,687,538 (TP53)' },
    coverage: [12, 18, 45, 72, 68, 22, 14, 16, 58, 86, 92, 64, 18, 12, 42, 76, 80, 50, 16, 10],
    exons: [{ start: 100, end: 260, label: 'Exon 1' }, { start: 420, end: 610, label: 'Exon 2' }, { start: 740, end: 890, label: 'Exon 3' }],
    variants: [{ pos: 515, label: 'R175H', role: 'risk' }, { pos: 820, label: 'R273C', role: 'risk' }],
    width: 690
  });

  const c66 = renderChart('audio-waveform', {
    id: 'v6-audio', title: '66 · F21 音频包络波形图（audio-waveform）',
    subtitle: '对称声波振幅包络 + 语音高潮/异常片段高亮',
    amplitudes: [0.1, 0.2, 0.35, 0.28, 0.45, 0.62, 0.5, 0.3, 0.22, 0.78, 0.95, 0.88, 0.92, 0.82, 0.68, 0.44, 0.36, 0.52, 0.4, 0.25, 0.18, 0.3, 0.48, 0.32, 0.15, 0.1],
    duration: '00:26', highlightRange: [9, 14, '峰值人声段'], width: 690
  });

  const c67 = renderChart('spectrogram-grid', {
    id: 'v6-spec', title: '67 · F21 时频声谱图（spectrogram）',
    subtitle: '时间 × 频率声学能量分布',
    freqLabels: ['8kHz', '4kHz', '2kHz', '1kHz', '500Hz', '250Hz'],
    timeLabels: ['0s', '2s', '4s', '6s', '8s', '10s', '12s', '14s'],
    matrix: [
      [12, 18, 22, 30, 26, 20, 15, 10],
      [20, 32, 48, 62, 55, 42, 30, 22],
      [35, 54, 78, 92, 84, 65, 46, 32],
      [42, 68, 88, 96, 90, 74, 58, 40],
      [50, 62, 72, 78, 70, 64, 52, 45],
      [38, 44, 50, 54, 48, 42, 36, 30]
    ], width: 340
  });

  const c68 = renderChart('vital-ecg-strip', {
    id: 'v6-ecg', title: '68 · F16 医学心电生理波形带（vital-ecg-strip）',
    subtitle: '标准医用方格背景 + 窦性心律 PQRST 形态监测', leadLabel: 'Lead II', bpm: 72,
    samples: [0, 0, 0.1, 0.16, 0.1, 0, -0.15, 1.15, -0.35, 0, 0.05, 0.24, 0.3, 0.18, 0, 0, 0, 0.1, 0.15, 0.08, 0, -0.14, 1.12, -0.32, 0, 0.06, 0.25, 0.28, 0.15, 0, 0, 0],
    width: 690
  });

  const c69 = renderChart('clinical-range', {
    id: 'v6-clinical', title: '69 · F16 临床检验参考区间图（clinical-range）',
    subtitle: '绿带 = 生理正常参考区间；菱形标出患者实测值及高低预警',
    tests: [
      { label: '空腹血糖 (GLU)', value: 6.8, refLow: 3.9, refHigh: 6.1, unit: ' mmol/L' },
      { label: '血红蛋白 (HGB)', value: 142, refLow: 130, refHigh: 175, unit: ' g/L' },
      { label: '低密度脂蛋白', value: 3.7, refLow: 1.5, refHigh: 3.4, unit: ' mmol/L' },
      { label: '白细胞计数', value: 6.4, refLow: 3.5, refHigh: 9.5, unit: ' ×10⁹/L' }
    ], width: 690
  });

  const c70 = renderChart('tolerance-stack', {
    id: 'v6-tol', title: '70 · F10 工程公差链堆叠图（tolerance-stack）',
    subtitle: '逐件尺寸公差串联累积，对比 RSS 统计公差、最坏情况与允许上限', unit: 'mm',
    allowedTol: 0.35,
    parts: [
      { label: '壳体基座 A', nominal: 40.0, tol: 0.12 },
      { label: '轴承衬套 B', nominal: 12.5, tol: 0.08 },
      { label: '主轴垫片 C', nominal: 3.2, tol: 0.06 },
      { label: '端盖压板 D', nominal: 8.0, tol: 0.14 }
    ], width: 690
  });

  const c71 = renderChart('bom-explosion', {
    id: 'v6-bom', title: '71 · F10 工程 BOM 装配成本分解（bom-explosion）',
    subtitle: '总成 → 子系统 → 核心零部件三级缩进分解与数量标注', unit: '元',
    items: [
      { label: '整机总成 (BOM)', level: 0, value: 1480 },
      { label: '动力与电控模组', level: 1, value: 680 },
      { label: '无刷直流电机', level: 2, qty: 2, value: 360 },
      { label: '主控 PCB 板', level: 2, qty: 1, value: 320, role: 'risk' },
      { label: '电池包组件', level: 1, value: 520 },
      { label: '结构壳体与包装', level: 1, value: 280 }
    ], width: 690
  });

  const c72 = renderChart('floor-stack', {
    id: 'v6-floor', title: '72 · F11 建筑楼层剖面功能堆叠（floor-stack）',
    subtitle: '虚线为 ±0.00 地坪标高，清晰呈现各层功能面积配比', unit: 'm²',
    floors: [
      { level: 'F4', elevation: '+16m', zones: [{ name: '研发办公', area: 920 }, { name: '会议共享', area: 280 }] },
      { level: 'F3', elevation: '+12m', zones: [{ name: '研发办公', area: 840 }, { name: '实验室', area: 360 }] },
      { level: 'F2', elevation: '+8m', zones: [{ name: '实验室', area: 620 }, { name: '会议共享', area: 580 }] },
      { level: 'F1', elevation: '±0m', zones: [{ name: '展厅大堂', area: 720 }, { name: '商业配套', area: 480 }] },
      { level: 'B1', elevation: '-4.5m', zones: [{ name: '设备停车', area: 1200 }] }
    ], width: 690
  });

  const c73 = renderChart('space-zoning', {
    id: 'v6-zoning', title: '73 · F11 建筑空间面积配比（space-zoning）',
    subtitle: '比例分区块图 + 自动 WCAG 反白', unit: 'm²',
    zones: [
      { label: '开放办公区', area: 480 }, { label: '硬件实验室', area: 260 },
      { label: '会议培训区', area: 180 }, { label: '展厅接待', area: 140 },
      { label: '茶水休闲', area: 90 }, { label: '机房库房', area: 70, role: 'risk' }
    ], width: 340
  });

  const c74 = renderChart('orderbook-depth', {
    id: 'v6-depth', title: '74 · F18 盘口买卖深度图（orderbook）',
    subtitle: '买盘绿阶梯 vs 卖盘红阶梯 + 价差',
    bids: [{ price: 99.8, size: 120 }, { price: 99.6, size: 180 }, { price: 99.3, size: 260 }, { price: 99.0, size: 340 }],
    asks: [{ price: 100.1, size: 110 }, { price: 100.4, size: 210 }, { price: 100.7, size: 290 }, { price: 101.0, size: 380 }],
    width: 340
  });

  const c75 = renderChart('efficient-frontier', {
    id: 'v6-frontier', title: '75 · F18 有效前沿图（frontier）',
    subtitle: '风险-收益前沿曲线与最优夏普组合',
    frontier: [[6, 5.2], [9, 8.4], [12, 10.8], [16, 12.9], [21, 14.5]],
    portfolios: [
      { label: '纯债组合', risk: 6.4, ret: 5.1 },
      { label: '最优夏普', risk: 12.0, ret: 10.8, highlight: true },
      { label: '全权益组合', risk: 20.5, ret: 13.8, role: 'risk' }
    ], width: 340
  });

  const c76 = renderChart('trace-waterfall', {
    id: 'v6-trace', title: '76 · F22 分布式链路追踪瀑布图（trace-waterfall）',
    subtitle: '端到端 320ms 请求的并发子 Span 耗时与错误定位', unit: 'ms',
    spans: [
      { label: 'GET /api/v2/report', depth: 0, start: 0, duration: 320 },
      { label: 'auth.verifyToken', depth: 1, start: 6, duration: 28 },
      { label: 'query.fetchMetrics', depth: 1, start: 38, duration: 190 },
      { label: 'redis.getCache (MISS)', depth: 2, start: 42, duration: 18, error: true },
      { label: 'pg.aggregateSQL', depth: 2, start: 64, duration: 158 },
      { label: 'render.buildSVG', depth: 1, start: 232, duration: 78 }
    ], width: 690
  });

  const c77 = renderChart('wardley-map', {
    id: 'v6-wardley', title: '77 · F14 Wardley 价值链演进地图（wardley-map）',
    subtitle: '纵轴=用户可见度，横轴=萌芽→定制→产品→商品化，红虚箭标出战略演进方向',
    nodes: [
      { id: 'u', label: '客户洞察报告', evolution: 62, visibility: 92 },
      { id: 'ai', label: '智能图表路由', evolution: 28, visibility: 72, evolveTo: 58 },
      { id: 'svg', label: '零依赖渲染引擎', evolution: 52, visibility: 52, evolveTo: 76 },
      { id: 'qa', label: '浏览器自动化 QA', evolution: 68, visibility: 36 },
      { id: 'cld', label: '云端算力底座', evolution: 90, visibility: 16 }
    ],
    links: [
      { source: 'u', target: 'ai' }, { source: 'u', target: 'svg' },
      { source: 'ai', target: 'svg' }, { source: 'svg', target: 'qa' }, { source: 'qa', target: 'cld' }
    ], width: 690
  });

  const c78 = renderChart('ishikawa-fishbone', {
    id: 'v6-fishbone', title: '78 · F14/F24 鱼骨根因分析图（ishikawa-fishbone）',
    subtitle: '结构化拆解「交付延期」的四大类 12 项底层根因', effect: '交付延期',
    categories: [
      { name: '人员', causes: ['关键岗位瓶颈', '交接文档缺失'] },
      { name: '流程', causes: ['需求频繁变更', '评审门禁过晚'] },
      { name: '技术', causes: ['测试环境不稳', '依赖耦合过重'] },
      { name: '数据', causes: ['口径未对齐', '上游字段变更'] }
    ], width: 690
  });

  const c79 = renderChart('shap-beeswarm', {
    id: 'v6-shap', title: '79 · F24 可解释 AI SHAP 特征贡献蜂群图（shap-beeswarm）',
    subtitle: '按平均 |SHAP| 降序，揭示高/低特征值对违约风险预测的正负拉动',
    features: [
      { name: '历史逾期次数', points: [{ shap: 0.42, featNorm: 0.9 }, { shap: 0.35, featNorm: 0.85 }, { shap: 0.28, featNorm: 0.7 }, { shap: -0.18, featNorm: 0.1 }, { shap: -0.24, featNorm: 0.05 }] },
      { name: '负债收入比', points: [{ shap: 0.31, featNorm: 0.88 }, { shap: 0.19, featNorm: 0.72 }, { shap: -0.05, featNorm: 0.4 }, { shap: -0.22, featNorm: 0.15 }] },
      { name: '账户存续月数', points: [{ shap: -0.28, featNorm: 0.92 }, { shap: -0.16, featNorm: 0.75 }, { shap: 0.14, featNorm: 0.2 }, { shap: 0.22, featNorm: 0.1 }] },
      { name: '近3月消费频次', points: [{ shap: -0.15, featNorm: 0.82 }, { shap: -0.06, featNorm: 0.6 }, { shap: 0.08, featNorm: 0.3 }, { shap: 0.16, featNorm: 0.12 }] }
    ], width: 690
  });

  const c80 = renderChart('cycle-plot', {
    id: 'v6-cycle', title: '80 · F02 季节周期子序列图（cycle-plot）',
    subtitle: '按季度剥离季节性：蓝折线为近 4 年同季走势，红横线为该季 4 年均值', unit: '亿',
    cycles: [
      { label: 'Q1 (淡季)', values: [8.2, 8.8, 9.4, 10.1] },
      { label: 'Q2 (爬坡)', values: [11.0, 11.8, 12.6, 13.8] },
      { label: 'Q3 (稳态)', values: [12.4, 13.0, 13.5, 14.4] },
      { label: 'Q4 (大促)', values: [16.5, 17.8, 19.2, 21.4] }
    ], width: 690
  });

  const c81 = renderChart('exploded-layers', {
    id: 'v6-exploded', title: '81 · F10/F11 等距分层爆炸图（exploded-layers）',
    subtitle: '2.5D 倾斜叠层 + 垂直装配对位轴 + 编号引线标注（适用于芯片/电芯/建筑/技术栈）',
    layers: [
      { label: '防眩光微晶玻璃盖板', spec: '0.8mm · 莫氏硬度 7H', thickness: 8 },
      { label: 'OLED 柔性发光层', spec: '0.4mm · 120Hz LTPO', thickness: 7, highlight: true },
      { label: 'BMS 与主控主板层', spec: '1.6mm · 6层沉金 PCB', thickness: 11 },
      { label: '固态电芯与液冷均温层', spec: '4.2mm · 380Wh/kg', thickness: 15 },
      { label: 'CNC 航空铝压铸底壳', spec: '2.0mm · IP68 密封', thickness: 13 }
    ], width: 690
  });

  const c82 = renderChart('cutaway-layers', {
    id: 'v6-cutaway', title: '82 · F10/F16 同心层状剖切截面图（cutaway-layers）',
    subtitle: '3/4 径向剖切展示海底光缆/电芯/管道内部各层厚度与功能', unit: 'mm',
    shells: [
      { label: '聚乙烯抗腐外护套', thickness: 6, note: '防海水腐蚀与机械磨损' },
      { label: '镀锌钢丝铠装层', thickness: 5, note: '抗拉强度 ≥ 120kN' },
      { label: '铜管供电与阻水层', thickness: 4, note: '中继器远距离 DC 供电', highlight: true },
      { label: '高纯度光纤核心束', thickness: 5, note: '24 芯低损耗单模光纤', role: 'risk' }
    ], width: 690
  });

  return `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Chart Craft V6 · 全 24 家族收官二十大图鉴（#61–#80）</title>
${styleTag}
${interactCss}
<style>
  html, body { background: transparent; margin: 0; padding: 0; }
  .atlas { max-width: 740px; margin: 0 auto; background: var(--ig-canvas); color: var(--ig-ink); padding: 12px 16px 14px; border: 1px solid var(--ig-border); }
  .at-head { border-bottom: 1.5px solid var(--ig-ink); padding-bottom: 8px; margin-bottom: 10px; }
  .at-row { border-top: 1px solid var(--ig-border); padding-top: 8px; margin-top: 8px; }
  .at-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; align-items: start; }
  @media (max-width: 620px) { .at-grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<div class="atlas" id="at-v6-root">
  <header class="at-head">
    <div class="ig-kicker">CHART CRAFT V6 · 80 PUBLICATION CHARTS ACROSS ALL 24 CATALOG FAMILIES (24/24)</div>
    <h1 class="ig-h1" style="font-size:19px;margin-top:2px">全 24 家族收官二十大图鉴（#61–#80 · 零依赖可悬停）</h1>
    <p class="ig-note" style="margin:3px 0 0">补齐软件系统(F13)、生物组学(F17)、媒体音频(F21)、医学临床(F16)、工程公差/BOM(F10)、建筑剖面/分区(F11)及盘口深度、有效前沿、链路瀑布、Wardley、鱼骨、SHAP 与周期子序列（全库 80 种，24/24 家族全覆盖）。</p>
  </header>
  <section class="at-row" style="border-top:0;padding-top:0;margin-top:0">${c61}</section>
  <section class="at-row at-grid"><div>${c62}</div><div>${c63}</div></section>
  <section class="at-row">${c64}</section>
  <section class="at-row">${c65}</section>
  <section class="at-row">${c66}</section>
  <section class="at-row at-grid"><div>${c67}</div><div>${c73}</div></section>
  <section class="at-row">${c68}</section>
  <section class="at-row">${c69}</section>
  <section class="at-row">${c70}</section>
  <section class="at-row">${c71}</section>
  <section class="at-row">${c72}</section>
  <section class="at-row at-grid"><div>${c74}</div><div>${c75}</div></section>
  <section class="at-row">${c76}</section>
  <section class="at-row">${c77}</section>
  <section class="at-row">${c78}</section>
  <section class="at-row">${c79}</section>
  <section class="at-row">${c80}</section>
  <section class="at-row">${c81}</section>
  <section class="at-row">${c82}</section>
</div>
${interactJs}
<script>window.IgInteract.init(document.getElementById('at-v6-root'));</script>
</body>
</html>`;
}

export async function buildExploded3DHTML(defaultThemeId = 'scmp-cutaway', customSpec = {}) {
  const pack = await loadReportThemePack();
  const theme = lookupTheme(pack, defaultThemeId) ?? pack.themes['scmp-cutaway'] ?? pack.themes['ft-editorial'];
  const styleTag = renderThemeCSS(theme, { wrapStyleTag: true });
  const interactCss = renderInteractionCSS({ wrapStyleTag: true });
  return renderExploded3DDocument(customSpec, { themeStyleTag: styleTag, interactCss });
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.file && !opts.showcase && !opts.workbench && !opts.atlas && !opts.atlasV4 && !opts.atlasV5 && !opts.atlasV6 && !opts.exploded3d && !opts.schema)) {
    console.log(`Usage:
  node scripts/render-chart.mjs <spec.json> [--out <chart.svg>]
  node scripts/render-chart.mjs --schema <chart-type|all>
  node scripts/render-chart.mjs --showcase <out.html> [--theme ft-editorial]
  node scripts/render-chart.mjs --workbench <out.html> [--theme ft-editorial]
  node scripts/render-chart.mjs --atlas <out.html> [--theme ft-editorial]
  node scripts/render-chart.mjs --atlas-v4 <out.html> [--theme ft-editorial]
  node scripts/render-chart.mjs --atlas-v5 <out.html> [--theme ft-editorial]
  node scripts/render-chart.mjs --atlas-v6 <out.html> [--theme ft-editorial]
  node scripts/render-chart.mjs --exploded-3d <out.html> [--theme scmp-cutaway]

Supported chart types (${CHART_TYPES.length}): ${CHART_TYPES.join(', ')}`);
    process.exit(opts.help ? 0 : 1);
  }
  if (opts.schema) {
    console.log(JSON.stringify(getChartSchema(opts.schema), null, 2));
    process.exit(0);
  }
  if (opts.exploded3d) {
    const customSpec = opts.file ? JSON.parse(await readFile(opts.file, 'utf8')) : {};
    const html = await buildExploded3DHTML(opts.theme === 'ft-editorial' ? 'scmp-cutaway' : opts.theme, customSpec);
    await mkdir(dirname(opts.exploded3d), { recursive: true });
    await writeFile(opts.exploded3d, html, 'utf8');
    console.log(JSON.stringify({ ok: true, exploded3d: opts.exploded3d, theme: opts.theme === 'ft-editorial' ? 'scmp-cutaway' : opts.theme }, null, 2));
    process.exit(0);
  }
  if (opts.showcase) {
    const html = await buildShowcaseHTML(opts.theme);
    await mkdir(dirname(opts.showcase), { recursive: true });
    await writeFile(opts.showcase, html, 'utf8');
    console.log(JSON.stringify({ ok: true, showcase: opts.showcase, theme: opts.theme }, null, 2));
    process.exit(0);
  }
  if (opts.workbench) {
    const html = await buildInteractiveWorkbenchHTML(opts.theme);
    await mkdir(dirname(opts.workbench), { recursive: true });
    await writeFile(opts.workbench, html, 'utf8');
    console.log(JSON.stringify({ ok: true, workbench: opts.workbench, theme: opts.theme }, null, 2));
    process.exit(0);
  }
  if (opts.atlas) {
    const html = await buildExtendedAtlasHTML(opts.theme);
    await mkdir(dirname(opts.atlas), { recursive: true });
    await writeFile(opts.atlas, html, 'utf8');
    console.log(JSON.stringify({ ok: true, atlas: opts.atlas, theme: opts.theme }, null, 2));
    process.exit(0);
  }
  if (opts.atlasV4) {
    const html = await buildV4AtlasHTML(opts.theme);
    await mkdir(dirname(opts.atlasV4), { recursive: true });
    await writeFile(opts.atlasV4, html, 'utf8');
    console.log(JSON.stringify({ ok: true, atlasV4: opts.atlasV4, theme: opts.theme }, null, 2));
    process.exit(0);
  }
  if (opts.atlasV5) {
    const html = await buildV5AtlasHTML(opts.theme);
    await mkdir(dirname(opts.atlasV5), { recursive: true });
    await writeFile(opts.atlasV5, html, 'utf8');
    console.log(JSON.stringify({ ok: true, atlasV5: opts.atlasV5, theme: opts.theme }, null, 2));
    process.exit(0);
  }
  if (opts.atlasV6) {
    const html = await buildV6AtlasHTML(opts.theme);
    await mkdir(dirname(opts.atlasV6), { recursive: true });
    await writeFile(opts.atlasV6, html, 'utf8');
    console.log(JSON.stringify({ ok: true, atlasV6: opts.atlasV6, theme: opts.theme }, null, 2));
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
