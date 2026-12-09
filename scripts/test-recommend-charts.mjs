import assert from 'node:assert/strict';
import {
  SHAPE_RULES,
  recommendFromCsvText,
  recommendForShape,
  recommendForIntent,
  recommendFromBrief,
  recommendForFamily
} from './recommend-charts.mjs';
import { CHART_TYPES } from '../skills/infograph-master/visual-intelligence/chart-craft.mjs';

// 1. Every rule points to valid chart types inside the 40-chart kit, and all 40 charts are reachable
const validSet = new Set(CHART_TYPES);
const coveredPrimary = new Set();
for (const [shape, rule] of Object.entries(SHAPE_RULES)) {
  assert.ok(validSet.has(rule.chart), `Rule ${shape} references unknown primary chart ${rule.chart}`);
  assert.ok(validSet.has(rule.secondary), `Rule ${shape} references unknown secondary chart ${rule.secondary}`);
  assert.ok(/^F\d{2}$/.test(rule.family), `Rule ${shape} missing valid catalog family code`);
  assert.ok(Array.isArray(rule.keywords) && rule.keywords.length >= 3, `Rule ${shape} missing intent keywords`);
  assert.ok(rule.whyNotPlainBar.length > 15, `Rule ${shape} missing anti-bar rationale`);
  coveredPrimary.add(rule.chart);
}
for (const ct of CHART_TYPES) {
  assert.ok(coveredPrimary.has(ct), `Chart type "${ct}" is not reachable as a primary shape rule in recommend-charts.mjs`);
}

// 2. Narrow rate over time recommends deviation-bar (NOT plain bar)
const narrow = recommendForShape('narrow-rate-over-time');
assert.equal(narrow.chart, 'deviation-bar');

// 3. Bilingual intent routing hits newly added analytical/financial/statistical charts
assert.equal(recommendForIntent('80/20 帕累托缺陷归因').matches[0].chart, 'pareto-curve');
assert.equal(recommendForIntent('A/B 实验效应量 95% 置信区间 森林图').matches[0].chart, 'forest-ci');
assert.equal(recommendForIntent('stock candlestick OHLC trading').matches[0].chart, 'candlestick-ohlc');
assert.equal(recommendForIntent('项目排期 甘特图 里程碑').matches[0].chart, 'gantt-timeline');
assert.equal(recommendForIntent('classifier ROC AUC curve').matches[0].chart, 'roc-curve');
assert.equal(recommendForIntent('基金净值 水下回撤').matches[0].chart, 'drawdown-underwater');
assert.equal(recommendForIntent('散点线性回归 R2 拟合').matches[0].chart, 'scatter-regression');
assert.equal(recommendForIntent('中国省市地理瓦片卡托图').matches[0].chart, 'tile-grid-map');
assert.equal(recommendForIntent('性能剖析 火焰图 调用栈耗时').matches[0].chart, 'icicle-flame');
assert.equal(recommendForIntent('关键词 词频 词云 文本分析').matches[0].chart, 'word-weight');
assert.equal(recommendForIntent('单因素 龙卷风敏感度 估值').matches[0].chart, 'tornado-sensitivity');
assert.equal(recommendForIntent('UML 时序图 接口调用').matches[0].chart, 'sequence-diagram');
assert.equal(recommendForIntent('基因差异表达 火山图').matches[0].chart, 'volcano-plot');
assert.equal(recommendForIntent('医学心电图 ECG 生理信号').matches[0].chart, 'vital-ecg-strip');
assert.equal(recommendForIntent('盘口买卖深度 流动性').matches[0].chart, 'orderbook-depth');
assert.equal(recommendForIntent('Wardley 价值链战略演进地图').matches[0].chart, 'wardley-map');
assert.equal(recommendForIntent('SHAP 特征贡献 可解释AI').matches[0].chart, 'shap-beeswarm');
assert.equal(recommendForIntent('芯片封装 等距分层爆炸图').matches[0].chart, 'exploded-layers');
assert.equal(recommendForIntent('海底光缆 同心剖切截面图').matches[0].chart, 'cutaway-layers');

// Cross-route escalation checks (Route A2 / A3 / A4)
assert.equal(recommendForIntent('航空发动机剖视图 机械解剖').routeEscalation?.id, 'complex-physical-cutaway-plate');
assert.equal(recommendForIntent('真实产品爆炸图 固态电池模组 装配体').routeEscalation?.id, 'complex-physical-cutaway-plate');
assert.equal(recommendForIntent('加载 glb CAD模型 Three.js 3D漫游').routeEscalation?.id, 'interactive-3d-cad-scene');
assert.equal(recommendForIntent('订单审批流程图 泳道图').routeEscalation?.id, 'process-swimlane-topology');

// Multi-section brief routing enforces zero duplicate chart types & returns runnable schemas
const briefPlan = recommendFromBrief(
  '1. 分析各渠道收入趋势和毛利率变化\n2. 展示帕累托80/20客诉缺陷归因\n3. 对比A/B实验效应量95%置信区间\n4. 呈现真实固态电池模组产品爆炸图结构拆解',
  { withSchema: true }
);
assert.ok(briefPlan.plannedCount >= 3, `Expected >=3 planned charts from brief, got ${briefPlan.plannedCount}`);
assert.equal(briefPlan.uniqueChartTypes, briefPlan.plannedCount, 'Brief planner must strictly deduplicate chart types');
assert.ok(briefPlan.routeEscalations.some(r => r.id === 'complex-physical-cutaway-plate'), 'Real product exploded brief should escalate to Route A3 Track B clean plate');
assert.ok(briefPlan.plan.every(p => p.schema && p.schema.type === p.chart), 'withSchema should inline runnable schema per planned chart');
assert.ok(typeof briefPlan.recommendedTheme === 'string' && briefPlan.recommendedTheme.length > 0, 'Brief planner should return recommendedTheme');

// Long comma-separated 8-topic brief resolves in one single call
const longBrief = recommendFromBrief('固态电池量产复盘：8个月出货与毛利率趋势，五层模组等距分层爆炸图，电芯同心剖切截面，BOM成本瀑布桥，不良品帕累托80/20归因，SPC直通率过程控制，A/B实验95%置信区间森林图，全国五大基地经纬度发运流向地图，交付延期鱼骨根因分析');
assert.ok(longBrief.plannedCount >= 7, `Expected >=7 charts from single long brief, got ${longBrief.plannedCount}`);
assert.equal(longBrief.recommendedTheme, 'braun-instrument', 'Solid-state battery manufacturing brief should route to braun-instrument, not ft-editorial');

// 4. All 24 catalog families (F01..F24) have >=1 executable primary chart!
for (let i = 1; i <= 24; i++) {
  const fid = `F${String(i).padStart(2, '0')}`;
  assert.ok(recommendForFamily(fid).count >= 1, `Catalog family ${fid} has zero executable primary charts`);
}
const f24 = recommendForFamily('F24');
assert.ok(f24.count >= 5, `Expected >=5 F24 statistical diagnostic charts, got ${f24.count}`);
const f18 = recommendForFamily('F18');
assert.ok(f18.count >= 3, `Expected >=3 F18 financial charts, got ${f18.count}`);

// 5. Multi-column business CSV produces a diverse multi-section chart plan with zero bar monotony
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

// 6. Specialized CSV profiling detects OHLC financial candles & experiment CIs
const ohlcCsv = [
  'date,open,high,low,close,volume',
  '2026-03-01,100,105,99,104,1200',
  '2026-03-02,104,108,103,107,1500'
].join('\n');
assert.ok(recommendFromCsvText(ohlcCsv).recommendations.some(r => r.chart === 'candlestick-ohlc'));

const expCsv = [
  'cohort,estimate,ci_low,ci_high',
  'GroupA,2.4,1.1,3.7',
  'GroupB,-0.3,-1.2,0.6'
].join('\n');
assert.ok(recommendFromCsvText(expCsv).recommendations.some(r => r.chart === 'forest-ci'));

const geoCsv = [
  'city,lon,lat,volume',
  'Shanghai,121.5,31.2,680',
  'Beijing,116.4,39.9,420'
].join('\n');
assert.ok(recommendFromCsvText(geoCsv).recommendations.some(r => r.chart === 'geo-flow-map'));

const wordCsv = [
  'keyword,weight',
  'AI,95',
  'Latency,72'
].join('\n');
assert.ok(recommendFromCsvText(wordCsv).recommendations.some(r => r.chart === 'word-weight'));

console.log(`test-recommend-charts: PASS (${Object.keys(SHAPE_RULES).length} shape rules covering all ${CHART_TYPES.length} charts across 24/24 catalog families + intent/family/CSV routing)`);
