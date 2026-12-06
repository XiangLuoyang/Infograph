#!/usr/bin/env node
// CLI wrapper for Route A1 Executive Chart Craft Kit (5 high-craft business charts).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { renderChart } from '../skills/infograph-master/visual-intelligence/chart-craft.mjs';
import { renderInteractionCSS, renderInteractionRuntimeScript } from '../skills/infograph-master/visual-intelligence/interaction-craft.mjs';
import { loadReportThemePack, lookupTheme, renderThemeCSS, resolveThemeTokens } from './theme-pack.mjs';

function parseArgs(argv) {
  const opts = { file: null, out: null, showcase: null, workbench: null, atlas: null, theme: 'ft-editorial', help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--out' && argv[i + 1]) { opts.out = resolve(argv[++i]); continue; }
    if (a === '--showcase' && argv[i + 1]) { opts.showcase = resolve(argv[++i]); continue; }
    if (a === '--workbench' && argv[i + 1]) { opts.workbench = resolve(argv[++i]); continue; }
    if (a === '--atlas' && argv[i + 1]) { opts.atlas = resolve(argv[++i]); continue; }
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

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.file && !opts.showcase && !opts.workbench && !opts.atlas)) {
    console.log(`Usage:
  node scripts/render-chart.mjs <spec.json> [--out <chart.svg>]
  node scripts/render-chart.mjs --showcase <out.html> [--theme ft-editorial]
  node scripts/render-chart.mjs --workbench <out.html> [--theme ft-editorial]
  node scripts/render-chart.mjs --atlas <out.html> [--theme ft-editorial]

Supported chart types (20): direct-bar, variance-split, synced-trend, waterfall, heat-matrix, deviation-bar, small-multiples, slopegraph, quadrant-bubble, bullet-range, sankey-flow, marimekko, treemap, beeswarm-strip, ridgeline-dist, dumbbell-gap, bump-rank, waffle-unit, funnel-stage, upset-sets`);
    process.exit(opts.help ? 0 : 1);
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
