import assert from 'node:assert/strict';
import { renderChart, CHART_TYPES } from '../skills/infograph-master/visual-intelligence/chart-craft.mjs';
import { CHART_SCHEMAS, getChartSchema } from '../skills/infograph-master/visual-intelligence/chart-schemas.mjs';
import { INTERACTION_PATTERNS, renderInteractionCSS, renderInteractionRuntimeScript } from '../skills/infograph-master/visual-intelligence/interaction-craft.mjs';
import { buildShowcaseHTML, buildInteractiveWorkbenchHTML, buildExtendedAtlasHTML, buildV4AtlasHTML, buildV5AtlasHTML, buildV6AtlasHTML, buildExploded3DHTML } from './render-chart.mjs';
import { loadReportThemePack } from './theme-pack.mjs';

// 1. direct-bar with benchmark
const bar = renderChart('direct-bar', {
  title: '费用率排行',
  unit: '%',
  benchmark: { value: 25.5, label: '中位线' },
  items: [
    { label: '北京店', value: 41.1, role: 'risk', highlight: true },
    { label: '成都店', value: 35.4, role: 'risk' },
    { label: '经销商', value: 14.8 }
  ]
});
assert.ok(bar.startsWith('<svg') && bar.endsWith('</svg>'));
assert.ok(bar.includes('中位线') && bar.includes('41.1%'));

// 2. variance-split auto-splits when ratio >= 6x, stays centered when ratio < 6x
const split = renderChart('variance-split', {
  gainers: [{ label: '大客户A', value: 31500 }],
  decliners: [{ label: '下滑B', value: -331 }]
});
assert.ok(split.includes('独立刻度'), 'Extreme ratio should trigger independent-scale split');

const centered = renderChart('variance-split', {
  gainers: [{ label: '区域A', value: 120 }],
  decliners: [{ label: '区域B', value: -80 }]
});
assert.ok(!centered.includes('独立刻度'), 'Balanced ratio should render centered diverging bars');

// 3. synced-trend renders two synchronized panels + inflection pin + synced crosshair hooks
const trend = renderChart('synced-trend', {
  syncGroup: 'm',
  categories: ['Q1', 'Q2', 'Q3', 'Q4'],
  bars: [{ name: '经销', values: [10, 12, 15, 18] }, { name: '电商', values: [4, 5, 6, 8] }],
  rate: { name: '毛利率', values: [37.1, 37.3, 37.0, 37.4] },
  annotations: [{ index: 3, text: 'Q4峰值' }]
});
assert.ok(trend.includes('独立纵轴') && trend.includes('37.4%') && trend.includes('data-ig-sync-group="m"') && trend.includes('Q4峰值'));

// 4. waterfall with target threshold
const wf = renderChart('waterfall', {
  steps: [
    { label: '基数', value: 100, kind: 'start' },
    { label: '增长', value: 25, kind: 'delta' },
    { label: '流失', value: -8, kind: 'delta' },
    { label: '合计', value: 117, kind: 'total' }
  ],
  target: { value: 115, label: '目标' }
});
assert.ok(wf.includes('目标') && wf.includes('117'));

// 5. heat-matrix automatically switches to white ink on saturated dark cells
const hm = renderChart('heat-matrix', {
  rows: ['低预算', '高预算'],
  cols: ['0家', '4家'],
  values: [[-100, 10], [20, 100]],
  highlight: [1, 1]
});
assert.ok(hm.includes('#ffffff') && hm.includes('#141a21'), 'Heat matrix should switch ink for WCAG contrast');

// 6. deviation-bar (baseline-centered +/-pp)
const dev = renderChart('deviation-bar', {
  syncGroup: 'm',
  categories: ['M1', 'M2', 'M3'],
  values: [45.8, 45.4, 44.1],
  baseline: 45.4
});
assert.ok(dev.includes('data-ig-chart="deviation-bar"') && dev.includes('45.4%') && dev.includes('data-ig-sync-group="m"'));

// 7. small-multiples (uniform-scale micro-trends with entity hooks)
const sm = renderChart('small-multiples', {
  categories: ['Q1', 'Q2', 'Q3'],
  series: [
    { entity: 'a', name: '华东', values: [10, 14, 19] },
    { entity: 'b', name: '华南', values: [8, 9, 12] }
  ]
});
assert.ok(sm.includes('data-ig-chart="small-multiples"') && sm.includes('data-ig-entity="a"'));

// 8. slopegraph (with label spreading & entity hooks)
const sg = renderChart('slopegraph', {
  items: [
    { entity: 'a', label: 'A', start: 46.2, end: 49.8, highlight: true },
    { entity: 'b', label: 'B', start: 46.5, end: 46.0 }
  ]
});
assert.ok(sg.includes('data-ig-chart="slopegraph"') && sg.includes('data-ig-entity="a"'));

// 9. quadrant-bubble (with greedy collision-free label placement + configurable polarity & object-keyed labels)
const qb = renderChart('quadrant-bubble', {
  items: [
    { entity: 'a', label: '渠道A', x: 7.1, y: 6.8, size: 700 },
    { entity: 'b', label: '渠道B', x: 18.6, y: 2.0, size: 650, role: 'risk' }
  ]
});
assert.ok(qb.includes('data-ig-chart="quadrant-bubble"') && qb.includes('data-ig-entity="b"'));

const qbCustom = renderChart('quadrant-bubble', {
  quadrantPolarity: 'bottom-left-good',
  quadrants: { topLeft: '店少·租金高', topRight: '店多·租金高', bottomLeft: '店少·租金低', bottomRight: '店多·租金低' },
  items: [
    { entity: 'low', label: '工业北区', x: 11, y: 54, size: 66 },
    { entity: 'high', label: '金融中心', x: 156, y: 240, size: 29 }
  ]
});
assert.ok(qbCustom.includes('店少·租金高') && qbCustom.includes('店多·租金高') && qbCustom.includes('店少·租金低'));
// Ensure bottom-left label gets --ig-up and top-right label gets --ig-down
assert.ok(qbCustom.includes('fill="var(--ig-up, #216655)" font-size="10.5" font-weight="700">店少·租金低<'), 'bottom-left-good should highlight bottomLeft as up');
assert.ok(qbCustom.includes('fill="var(--ig-down, #b53d2d)" font-size="10.5" font-weight="700">店多·租金高<'), 'bottom-left-good should highlight topRight as down');

const qbNeutral = renderChart('quadrant-bubble', {
  quadrantPolarity: 'neutral',
  quadrants: { topLeft: 'Q1', topRight: 'Q2', bottomLeft: 'Q3', bottomRight: 'Q4' },
  items: [
    { entity: 'x1', label: 'P1', x: 10, y: 20, size: 50 },
    { entity: 'x2', label: 'P2', x: 80, y: 90, size: 50 }
  ]
});
assert.ok(!qbNeutral.includes('opacity="0.045"') && !qbNeutral.includes('opacity="0.05"'), 'neutral polarity should emit no green/red quadrant tints');

// Regression: SVG double-quoted attributes must never contain unescaped double quotes around font names
for (const sampleSvg of [bar, trend, wf, qb, qbCustom]) {
  assert.ok(!sampleSvg.includes('"PingFang SC"') && !sampleSvg.includes('"SFMono-Regular"'), 'SVG font-family attributes must use single quotes inside double-quoted attributes');
}

// 10. bullet-range (Stephen Few bands + actual + target)
const br = renderChart('bullet-range', {
  items: [
    { entity: 'a', label: '华东', actual: 1495, target: 1450, max: 1800 }
  ]
});
assert.ok(br.includes('data-ig-chart="bullet-range"') && br.includes('103%'));

// 11. interaction-craft primitives (7 patterns incl. cross-modal-bus + world-styled controls + runtime script)
assert.equal(Object.keys(INTERACTION_PATTERNS).length, 7);
const icss = renderInteractionCSS({ wrapStyleTag: true });
const ijs = renderInteractionRuntimeScript({ wrapScriptTag: true });
assert.ok(icss.includes('.ig-range') && icss.includes('[data-ig-dim="true"]') && icss.includes('.ig-inspector') && icss.includes('.ig-slot-responsive') && icss.includes('.ig-data-drawer'));
assert.ok(ijs.includes('window.IgInteract') && ijs.includes('window.IgStateBus') && ijs.includes('data-ig-sync-group') && ijs.includes('Escape'));

// 12. All 10 unified Iconic Visual Worlds render cleanly through showcase & interactive workbench
const pack = await loadReportThemePack();
for (const wid of Object.keys(pack.themes)) {
  const html = await buildShowcaseHTML(wid);
  assert.ok(html.includes(`data-ig-theme="${wid}"`), `Chart showcase missing theme ${wid}`);
}
const wbHtml = await buildInteractiveWorkbenchHTML('ft-editorial');
assert.ok(wbHtml.includes('IgInteract.init') && wbHtml.includes('wb-quadrant') && wbHtml.includes('wb-deviation'));

// 13. Extended 10 (#11-#20) + V4 20 (#21-#40) + V5 20 (#41-#60) + V6 22 (#61-#82) + atlases + 3D exploded view
assert.equal(CHART_TYPES.length, 82, 'Expected 82 unified publication chart types');
const atlasHtml = await buildExtendedAtlasHTML('ft-editorial');
for (const chartType of CHART_TYPES.slice(10, 20)) {
  assert.ok(atlasHtml.includes(`data-ig-chart="${chartType}"`), `Extended atlas missing ${chartType}`);
}
const atlasV4Html = await buildV4AtlasHTML('ft-editorial');
for (const chartType of CHART_TYPES.slice(20, 40)) {
  assert.ok(atlasV4Html.includes(`data-ig-chart="${chartType}"`), `V4 atlas missing ${chartType}`);
}
const atlasV5Html = await buildV5AtlasHTML('ft-editorial');
for (const chartType of CHART_TYPES.slice(40, 60)) {
  assert.ok(atlasV5Html.includes(`data-ig-chart="${chartType}"`), `V5 atlas missing ${chartType}`);
}
const atlasV6Html = await buildV6AtlasHTML('ft-editorial');
for (const chartType of CHART_TYPES.slice(60, 82)) {
  assert.ok(atlasV6Html.includes(`data-ig-chart="${chartType}"`), `V6 atlas missing ${chartType}`);
}
// Ensure no unescaped double quotes inside SVG font-family attributes in V4, V5 & V6 atlases
for (const [name, html, expectedCount] of [['V4', atlasV4Html, 20], ['V5', atlasV5Html, 20], ['V6', atlasV6Html, 22]]) {
  const svgs = html.match(/<svg[\s\S]*?<\/svg>/g) || [];
  assert.equal(svgs.length, expectedCount, `Expected ${expectedCount} SVG charts in ${name} atlas`);
  for (const svgChunk of svgs) {
    assert.ok(!svgChunk.includes('"PingFang SC"') && !svgChunk.includes('"SFMono-Regular"'), `${name} atlas SVG font-family attributes must use single quotes`);
  }
}
const exploded3dHtml = await buildExploded3DHTML('scmp-cutaway');
assert.ok(exploded3dHtml.includes('id="ex-canvas"') && exploded3dHtml.includes('window.__exploded3D') && exploded3dHtml.includes('data-ig-theme="scmp-cutaway"'));

// 14. Spot-check analytical/statistical semantics across #21-#40
const pareto = renderChart('pareto-curve', {
  items: [{ label: 'A', value: 70 }, { label: 'B', value: 20 }, { label: 'C', value: 10 }]
});
assert.ok(pareto.includes('80% 关键少数阈值') && pareto.includes('data-ig-chart="pareto-curve"'));

const spc = renderChart('control-spc', {
  values: [10, 10.2, 9.9, 10.1, 15.8, 10.0], cl: 10, ucl: 11, lcl: 9
});
assert.ok(spc.includes('越界失控') && spc.includes('UCL'));

const cm = renderChart('confusion-matrix', {
  labels: ['Pos', 'Neg'], matrix: [[90, 10], [5, 95]]
});
assert.ok(cm.includes('92.5%') && cm.includes('#ffffff'));

const reg = renderChart('scatter-regression', {
  points: [{ x: 1, y: 2 }, { x: 2, y: 4 }, { x: 3, y: 6 }]
});
assert.ok(reg.includes('R² = 1.000') && reg.includes('data-ig-chart="scatter-regression"'));

const tileMap = renderChart('tile-grid-map', {
  tiles: [{ code: '京', col: 0, row: 0, value: 10 }, { code: '沪', col: 1, row: 0, value: 20 }]
});
assert.ok(tileMap.includes('data-ig-chart="tile-grid-map"') && tileMap.includes('沪'));

const dsm = renderChart('dependency-matrix', {
  modules: ['A', 'B'], matrix: [[0, 1], [1, 0]]
});
assert.ok(dsm.includes('循环依赖') && dsm.includes('data-ig-chart="dependency-matrix"'));

// 15. V2.4.1 chart-craft regressions: percentage waterfall caps at 100% + pp delta, dumbbell/slope use pp, quadrant median anchor stays neutral + integer ticks drop .0
const wfPct = renderChart('waterfall', {
  unit: '%',
  steps: [
    { label: 'V1总体', value: 89.0, kind: 'start' },
    { label: '结构效应', value: 3.9, kind: 'delta' },
    { label: '体验效应', value: -2.8, kind: 'delta' },
    { label: 'V2总体', value: 90.1, kind: 'total' }
  ]
});
assert.ok(!wfPct.includes('150%'), 'Percentage waterfall must never stretch Y-axis to 150%');
assert.ok(wfPct.includes('100%') && wfPct.includes('+3.9pp') && wfPct.includes('−2.8pp'), 'Percentage waterfall should cap at 100% and render pp deltas');

const sgPct = renderChart('slopegraph', {
  unit: '%',
  items: [
    { entity: 'city', label: '市区', start: 95.0, end: 94.0 },
    { entity: 'hwy', label: '高速', start: 85.0, end: 81.0 }
  ]
});
assert.ok(sgPct.includes('−1.0pp') && sgPct.includes('−4.0pp'), 'Percentage slopegraph should render pp deltas');

const dbPct = renderChart('dumbbell-gap', {
  unit: '%',
  items: [
    { label: '市区常规站', start: 95.0, end: 94.0 },
    { label: '高速高峰站', start: 85.0, end: 81.0 }
  ]
});
assert.ok(dbPct.includes('−1.0pp') && dbPct.includes('−4.0pp') && !dbPct.includes('105%'), 'Percentage dumbbell-gap should cap at 100% and render pp deltas');

const qbAnchor = renderChart('quadrant-bubble', {
  xUnit: '座',
  yUnit: '%',
  quadrantPolarity: 'bottom-right-good',
  riskQuadrant: 'topRight',
  quadrants: { topLeft: '小而挤', topRight: '大而挤', bottomLeft: '小而畅', bottomRight: '大而畅' },
  items: [
    { label: '华东', x: 420, y: 31, size: 420 },
    { label: '华中', x: 150, y: 19, size: 150 },
    { label: '西北', x: 45, y: 6, size: 45 }
  ]
});
assert.ok(qbAnchor.includes('中位 150座') && !qbAnchor.includes('150.0座'), 'Integer quadrant ticks should drop trailing .0');
assert.ok(qbAnchor.includes('fill="var(--ig-down, #b53d2d)" font-size="10.5" font-weight="700">大而挤<'), 'Explicit riskQuadrant should tint topRight risk');
assert.ok(!qbAnchor.match(/data-ig-label="华中"[^>]*><circle[^>]*var\(--ig-down/), 'Median-intersection point must not auto-color as risk');

// 15b. V2.4.2 regressions: direct-bar benchmark line paints behind value labels; bullet-range narrow 360px stacks cleanly without clipping
const benchBar = renderChart('direct-bar', {
  title: '回本月数',
  unit: '个月',
  benchmark: { value: 36, label: '回本上限' },
  items: [
    { entity: 'now', label: '当前净利', value: 77.8, role: 'risk' },
    { entity: 'fix', label: '报损降至8%', value: 28.2 }
  ]
});
const benchLineIdx = benchBar.indexOf('stroke-dasharray="4 3"');
const firstRowIdx = benchBar.indexOf('data-ig-entity="now"');
assert.ok(benchLineIdx > 0 && firstRowIdx > benchLineIdx, 'direct-bar benchmark dashed line must paint before row labels so text halo masks dashes');
assert.ok(benchBar.includes('stroke-width:5px'), 'direct-bar direct value labels should carry a 5px paper halo');

const brNarrow = renderChart('bullet-range', {
  title: '单店月净利达标线',
  unit: '万/月',
  width: 360,
  items: [
    { entity: 'flag', label: '旗舰大店月净利', actual: 1.8, target: 5.83, max: 7.5, display: '1.8万/月' }
  ]
});
assert.ok(brNarrow.includes('viewBox="0 0 360 '), 'narrow bullet-range should keep 360 viewBox');
assert.ok(brNarrow.includes('x="350.0"') && brNarrow.includes('text-anchor="end"'), 'narrow bullet-range should right-align readout inside padR=10');
assert.ok(brNarrow.includes('width="340.0"'), 'narrow bullet-range should span full 340px track instead of hardcoded desktop minimum');

// 16. Every single one of the 82 chart types has a runnable schema that renders valid SVG
assert.equal(Object.keys(CHART_SCHEMAS).length, CHART_TYPES.length, 'CHART_SCHEMAS must match CHART_TYPES count');
for (const ct of CHART_TYPES) {
  const schema = getChartSchema(ct);
  assert.equal(schema.type, ct, `Schema type mismatch for ${ct}`);
  const outSvg = renderChart(ct, schema);
  assert.ok(outSvg.startsWith('<svg') && outSvg.endsWith('</svg>'), `Schema for ${ct} failed to render valid SVG`);
}

console.log(`test-chart-craft: PASS (${CHART_TYPES.length} publication chart types + ${CHART_TYPES.length} runnable schemas + 6 interaction primitives + ${Object.keys(pack.themes).length} visual worlds + workbench + extended/v4/v5/v6 atlases + 3D exploded)`);
