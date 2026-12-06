import assert from 'node:assert/strict';
import { renderChart } from '../skills/infograph-master/visual-intelligence/chart-craft.mjs';
import { buildShowcaseHTML } from './render-chart.mjs';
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

// 3. synced-trend renders two synchronized panels (non-zero band disclosed)
const trend = renderChart('synced-trend', {
  categories: ['Q1', 'Q2', 'Q3', 'Q4'],
  bars: [{ name: '经销', values: [10, 12, 15, 18] }, { name: '电商', values: [4, 5, 6, 8] }],
  rate: { name: '毛利率', values: [37.1, 37.3, 37.0, 37.4] }
});
assert.ok(trend.includes('独立纵轴') && trend.includes('37.4%'));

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

// 6. All 10 unified Iconic Visual Worlds render cleanly through buildShowcaseHTML
const pack = await loadReportThemePack();
for (const wid of Object.keys(pack.themes)) {
  const html = await buildShowcaseHTML(wid);
  assert.ok(html.includes(`data-ig-theme="${wid}"`), `Chart showcase missing theme ${wid}`);
}

console.log(`test-chart-craft: PASS (5 chart types + extreme-ratio split + WCAG ink switch + ${Object.keys(pack.themes).length} visual worlds)`);
