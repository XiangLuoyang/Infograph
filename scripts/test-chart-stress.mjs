import assert from 'node:assert/strict';
import { renderChart } from '../skills/infograph-master/visual-intelligence/chart-craft.mjs';
import { CHART_SCHEMAS } from '../skills/infograph-master/visual-intelligence/chart-schemas.mjs';

// Top 25 high-frequency production charts stressed across CJK long labels, 360px mobile width, zero/negative edges, and 100x outliers
const TOP_25 = [
  'direct-bar', 'variance-split', 'synced-trend', 'waterfall', 'heat-matrix',
  'deviation-bar', 'small-multiples', 'slopegraph', 'quadrant-bubble', 'bullet-range',
  'sankey-flow', 'marimekko', 'treemap', 'beeswarm-strip', 'ridgeline-dist',
  'dumbbell-gap', 'bump-rank', 'waffle-unit', 'funnel-stage', 'pareto-curve',
  'gantt-timeline', 'fan-forecast', 'box-whisker', 'lollipop-dot', 'sparkline-matrix'
];

const LONG_CJK = '华东直营旗舰店（上海静安核心商圈 2026Q3）';

function mutateStrings(obj, fn) {
  if (typeof obj === 'string') return fn(obj);
  if (Array.isArray(obj)) return obj.map((v) => mutateStrings(v, fn));
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) {
      if (k === 'label' || k === 'name' || k === 'title') {
        out[k] = typeof v === 'string' ? fn(v) : mutateStrings(v, fn);
      } else {
        out[k] = mutateStrings(v, fn);
      }
    }
    return out;
  }
  return obj;
}

function mutateNumbers(obj, fn, parentKey = '') {
  if (typeof obj === 'number') {
    // Keep structural dimensions/indices intact
    if (['width', 'height', 'x', 'y', 'index', 'start', 'end', 'year', 'rank'].includes(parentKey)) return obj;
    return fn(obj, parentKey);
  }
  if (Array.isArray(obj)) return obj.map((v, idx) => mutateNumbers(v, fn, parentKey));
  if (obj && typeof obj === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(obj)) out[k] = mutateNumbers(v, fn, k);
    return out;
  }
  return obj;
}

function assertCleanSvg(svg, context) {
  assert.ok(typeof svg === 'string' && svg.startsWith('<svg') && svg.endsWith('</svg>'), `${context}: invalid SVG wrapper`);
  assert.ok(!/\bNaN\b/.test(svg), `${context}: SVG contains NaN`);
  assert.ok(!/\bInfinity\b/.test(svg), `${context}: SVG contains Infinity`);
  assert.ok(!/="undefined"|>undefined</.test(svg), `${context}: SVG contains undefined`);
  assert.ok(!/\[object Object\]/.test(svg), `${context}: SVG contains [object Object]`);
  const vb = /viewBox="([0-9.\s-]+)"/.exec(svg);
  assert.ok(vb, `${context}: missing viewBox`);
  const nums = vb[1].trim().split(/\s+/).map(Number);
  assert.ok(nums.length === 4 && nums.every(Number.isFinite) && nums[2] > 0 && nums[3] > 0, `${context}: invalid viewBox ${vb[1]}`);
}

let renderedCount = 0;
const failures = [];

for (const type of TOP_25) {
  const base = CHART_SCHEMAS[type];
  assert.ok(base && typeof base === 'object', `Missing CHART_SCHEMAS example for ${type}`);

  const regimes = [
    { name: 'narrow-360px', spec: { ...structuredClone(base), width: 360 } },
    { name: 'long-cjk-labels', spec: { ...mutateStrings(structuredClone(base), (s) => (s.length < 18 ? `${s}·${LONG_CJK}` : s)), width: 680 } },
    { name: 'all-zero-values', spec: { ...mutateNumbers(structuredClone(base), () => 0), width: 620 } },
    { name: 'extreme-100x-outlier', spec: { ...mutateNumbers(structuredClone(base), (n) => (n > 0 ? n * 100 : n)), width: 680 } },
    { name: 'xml-xss-escaping', spec: { ...mutateStrings(structuredClone(base), (s) => `${s} <A&B> "Q"`), width: 640 } }
  ];

  for (const r of regimes) {
    try {
      const svg = renderChart(type, r.spec);
      assertCleanSvg(svg, `${type}[${r.name}]`);
      if (r.name === 'xml-xss-escaping') {
        assert.ok(!svg.includes('<A&B>'), `${type}[${r.name}]: unescaped XML angle brackets/ampersand`);
      }
      renderedCount++;
    } catch (err) {
      failures.push({ type, regime: r.name, error: String(err.message ?? err) });
    }
  }
}

if (failures.length) {
  console.error('Chart stress failures:', JSON.stringify(failures, null, 2));
  process.exit(1);
}

console.log(`test-chart-stress: PASS (${TOP_25.length} high-frequency charts x 5 stress regimes = ${renderedCount} clean SVGs; zero NaN/Infinity/undefined/unescaped-XML)`);
