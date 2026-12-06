import assert from 'node:assert/strict';
import { SHAPE_RULES, recommendFromCsvText, recommendForShape } from './recommend-charts.mjs';
import { CHART_TYPES } from '../skills/infograph-master/visual-intelligence/chart-craft.mjs';

// 1. Every rule points to valid chart types inside the 20-chart kit
const validSet = new Set(CHART_TYPES);
for (const [shape, rule] of Object.entries(SHAPE_RULES)) {
  assert.ok(validSet.has(rule.chart), `Rule ${shape} references unknown primary chart ${rule.chart}`);
  assert.ok(validSet.has(rule.secondary), `Rule ${shape} references unknown secondary chart ${rule.secondary}`);
  assert.ok(rule.whyNotPlainBar.length > 15, `Rule ${shape} missing anti-bar rationale`);
}

// 2. Narrow rate over time recommends deviation-bar (NOT plain bar)
const narrow = recommendForShape('narrow-rate-over-time');
assert.equal(narrow.chart, 'deviation-bar');

// 3. Multi-column business CSV produces a diverse multi-section chart plan with zero bar monotony
const sampleCsv = [
  'month,region,channel_type,channel_name,revenue,cost,expense,profit,margin_rate,yoy_delta',
  '2026-01,华东,电商,天猫店,320,140,36,144,45.0,42',
  '2026-01,华南,经销,华南总代,210,95,15,100,47.6,18',
  '2026-01,华北,直营,北京直营,140,65,28,47,33.6,-12',
  '2026-02,华东,电商,京东自营,280,126,34,120,42.9,25',
  '2026-02,华南,电商,抖音精选,190,88,36,66,34.7,55',
  '2026-02,西部,团购,连锁酒店,110,48,8,54,49.1,30',
  '2026-03,华东,经销,华东集采,260,115,18,127,48.8,22',
  '2026-03,华北,电商,拼多多店,60,32,12,16,26.7,-18'
].join('\n');

const plan = recommendFromCsvText(sampleCsv);
assert.ok(plan.recommendations.length >= 5, `Expected >=5 diverse chart recommendations, got ${plan.recommendations.length}`);
assert.equal(plan.barChartQuota.monotonySafe, true);
const charts = plan.recommendations.map(r => r.chart);
assert.ok(charts.includes('synced-trend'));
assert.ok(charts.includes('deviation-bar'));
assert.ok(charts.includes('quadrant-bubble'));
assert.ok(charts.includes('sankey-flow'));
assert.ok(charts.includes('marimekko'));
assert.ok(charts.includes('beeswarm-strip'));

console.log(`test-recommend-charts: PASS (${Object.keys(SHAPE_RULES).length} shape rules + CSV profiler -> ${charts.join(', ')})`);
