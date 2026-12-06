#!/usr/bin/env node
// Deterministic Data-Shape -> Publication Chart & Interaction Recommender (breaks "Bar-Chart Gravity").
// Supports:
//   1. --csv <file.csv>        Profiles real tabular columns and outputs a diverse multi-section chart plan.
//   2. --shape <key>           Recommends the optimal chart from the 20-chart kit for a specific data shape.
//   3. --shapes                Lists all supported geometric data shapes & anti-bar rationales.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

export const SHAPE_RULES = {
  'volume-and-narrow-rate': {
    chart: 'synced-trend',
    secondary: 'deviation-bar',
    interaction: 'synced-crosshair',
    whyNotPlainBar: 'Dual-axis bar+line exaggerates narrow rate swings; stacked volume + dedicated rate sub-panel with synced crosshair preserves truth.'
  },
  'narrow-rate-over-time': {
    chart: 'deviation-bar',
    secondary: 'synced-trend',
    interaction: 'synced-crosshair',
    whyNotPlainBar: 'A 0%-origin column chart flattens narrow rates (e.g. 44%–46%) into identical-height fence posts; baseline-centered +/-pp deviation exposes every turning point.'
  },
  'signed-extreme-variance': {
    chart: 'variance-split',
    secondary: 'waterfall',
    interaction: 'linked-brushing',
    whyNotPlainBar: 'When gainers and decliners differ by >= 6x, a shared-scale bar crushes the negative tail into unreadable 1px slivers.'
  },
  'two-metric-efficiency': {
    chart: 'quadrant-bubble',
    secondary: 'bullet-range',
    interaction: 'linked-brushing + entity-inspector',
    whyNotPlainBar: 'Splitting two correlated metrics (e.g. expense rate vs ROI) into separate bar charts breaks 2D quadrant diagnosis.'
  },
  'multi-entity-trend': {
    chart: 'small-multiples',
    secondary: 'bump-rank',
    interaction: 'linked-brushing',
    whyNotPlainBar: 'Stacked bars distort middle-series trajectories; uniform-scale small multiples let readers compare every entity slope honestly.'
  },
  'multi-period-ranking': {
    chart: 'bump-rank',
    secondary: 'slopegraph',
    interaction: 'linked-brushing',
    whyNotPlainBar: 'Grouped bars hide overtaking momentum across periods; smooth S-curve rank paths spotlight movers immediately.'
  },
  'paired-before-after': {
    chart: 'slopegraph',
    secondary: 'dumbbell-gap',
    interaction: 'linked-brushing',
    whyNotPlainBar: 'Clustered double bars add visual clutter and hide gap magnitude; slopegraph / dumbbell-gap foregrounds the exact shift.'
  },
  'actual-vs-target-bands': {
    chart: 'bullet-range',
    secondary: 'dumbbell-gap',
    interaction: 'scenario-presets',
    whyNotPlainBar: 'Plain bars ignore qualitative threshold bands and target markers; Stephen Few bullets encode actual, target, and status zones in one row.'
  },
  'conserved-multi-stage-flow': {
    chart: 'sankey-flow',
    secondary: 'waterfall',
    interaction: 'linked-brushing',
    whyNotPlainBar: 'Disconnected source and destination bar charts hide how volume splits and conserves across stages.'
  },
  'two-dim-composition': {
    chart: 'marimekko',
    secondary: 'treemap',
    interaction: 'linked-brushing',
    whyNotPlainBar: 'A 100% stacked bar hides massive size differences between categories; Marimekko encodes both category weight (width) and internal mix (height).'
  },
  'hierarchical-share': {
    chart: 'treemap',
    secondary: 'waffle-unit',
    interaction: 'linked-brushing + entity-inspector',
    whyNotPlainBar: 'Pies fail past 5 slices and plain bars hide parent-child grouping; treemaps show exact proportional share across hierarchy.'
  },
  'group-sample-distribution': {
    chart: 'beeswarm-strip',
    secondary: 'ridgeline-dist',
    interaction: 'entity-inspector',
    whyNotPlainBar: 'Mean-only bar charts conceal bimodal clusters, wide spread, and high-risk outliers.'
  },
  'density-profile-comparison': {
    chart: 'ridgeline-dist',
    secondary: 'beeswarm-strip',
    interaction: 'linked-brushing',
    whyNotPlainBar: 'Summary bars collapse distribution skew and tail risk; ridgeline KDE profiles reveal full shape differences across groups.'
  },
  'additive-bridge': {
    chart: 'waterfall',
    secondary: 'variance-split',
    interaction: 'scenario-presets',
    whyNotPlainBar: 'Regular bars fail to show cumulative step-by-step arithmetic reconciliation from starting base to ending total.'
  },
  'conversion-funnel': {
    chart: 'funnel-stage',
    secondary: 'sankey-flow',
    interaction: 'entity-inspector',
    whyNotPlainBar: 'Unconnected bars omit stage-to-stage drop-off ratios and funnel narrowing.'
  },
  'multi-condition-overlap': {
    chart: 'upset-sets',
    secondary: 'heat-matrix',
    interaction: 'linked-brushing',
    whyNotPlainBar: 'Separate condition count bars hide how many entities simultaneously trigger 3+ risk flags (and Venn diagrams collapse past 3 sets).'
  },
  'two-dim-sensitivity': {
    chart: 'heat-matrix',
    secondary: 'bullet-range',
    interaction: 'scenario-presets',
    whyNotPlainBar: 'Nested bar groups cannot show a 2D parameter grid cleanly; heat-matrix exposes the feasible boundary at a glance.'
  },
  'unit-share-story': {
    chart: 'waffle-unit',
    secondary: 'treemap',
    interaction: 'linked-brushing',
    whyNotPlainBar: 'Abstract bar lengths lack human-scale intuition; 10x10 unit squares communicate proportions immediately.'
  },
  'scalar-ranking': {
    chart: 'direct-bar',
    secondary: 'bullet-range',
    interaction: 'entity-inspector',
    whyNotPlainBar: 'Pure single-scalar ranking across categories IS the legitimate home of direct-bar (with attached labels + benchmark line).'
  }
};

function parseCsvLine(line) {
  const out = [];
  let cur = '', inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') { cur += '"'; i++; }
      else inQ = !inQ;
    } else if (ch === ',' && !inQ) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

export function recommendFromCsvText(csvText) {
  const lines = csvText.replace(/^\uFEFF/, '').trim().split(/\r?\n/).filter(Boolean);
  if (lines.length < 2) throw new Error('CSV must contain header and at least 1 data row');
  const headers = parseCsvLine(lines[0]);
  const rows = lines.slice(1).map(l => {
    const vals = parseCsvLine(l);
    const obj = {};
    headers.forEach((h, i) => { obj[h] = vals[i] ?? ''; });
    return obj;
  });

  const profiles = headers.map(col => {
    const raw = rows.map(r => r[col]).filter(v => v !== '' && v != null);
    const uniq = new Set(raw);
    const nums = raw.map(v => Number(String(v).replace(/[%¥$€,]/g, ''))).filter(Number.isFinite);
    const isDate = raw.length > 0 && raw.every(v => /^\d{4}[-/]\d{2}(?:[-/]\d{2})?$|^20\d{2}Q[1-4]$|^Q[1-4]$/i.test(v));
    const isNumeric = !isDate && raw.length > 0 && nums.length / raw.length >= 0.85;
    const min = isNumeric ? Math.min(...nums) : null;
    const max = isNumeric ? Math.max(...nums) : null;
    const hasNeg = isNumeric && min < 0;
    const isRateName = /rate|ratio|margin|pct|percent|率|占比|同比|环比|转化/i.test(col);
    const isRateRange = isNumeric && ((max <= 1.5 && min >= -1.5) || (isRateName && max <= 200));
    const narrowBand = isNumeric && isRateRange && max > 0 && (max - min) < Math.abs(max) * 0.25;
    const isCostOrRev = /rev|sales|income|amount|cost|cogs|expense|fee|spend|budget|profit|margin|收入|营收|费用|成本|利润|毛利|贡献/i.test(col);
    const isFunnelStep = /lead|visit|click|signup|trial|order|paid|convert|stage|线索|访问|注册|下单|成交|阶段/i.test(col);
    return { col, count: raw.length, unique: uniq.size, isDate, isNumeric, min, max, hasNeg, isRate: isRateName || isRateRange, narrowBand, isCostOrRev, isFunnelStep };
  });

  const dateCols = profiles.filter(p => p.isDate);
  const catCols = profiles.filter(p => !p.isDate && !p.isNumeric && p.unique >= 2 && p.unique <= 60);
  const groupCats = catCols.filter(p => p.unique >= 2 && p.unique <= 8);
  const entityCats = catCols.filter(p => p.unique >= 6 && p.unique <= 60);
  const numCols = profiles.filter(p => p.isNumeric);
  const magCols = numCols.filter(p => !p.isRate);
  const rateCols = numCols.filter(p => p.isRate);
  const costRevCols = magCols.filter(p => p.isCostOrRev);
  const funnelCols = magCols.filter(p => p.isFunnelStep);

  const recommendations = [];
  const addRec = (section, shapeKey, fields, rationaleNote = '') => {
    const rule = SHAPE_RULES[shapeKey];
    if (!rule || recommendations.some(r => r.chart === rule.chart)) return;
    recommendations.push({
      section,
      shape: shapeKey,
      chart: rule.chart,
      secondary: rule.secondary,
      interaction: rule.interaction,
      fields,
      whyNotPlainBar: rationaleNote || rule.whyNotPlainBar
    });
  };

  if (dateCols.length && magCols.length) {
    addRec('趋势与结构', 'volume-and-narrow-rate', [dateCols[0].col, magCols[0].col, ...(rateCols[0] ? [rateCols[0].col] : [])]);
  }
  if (dateCols.length && (rateCols.some(p => p.narrowBand) || rateCols.length >= 1)) {
    const rc = rateCols.find(p => p.narrowBand) || rateCols[0];
    addRec('质量/比率逐期波动', 'narrow-rate-over-time', [dateCols[0].col, rc.col]);
  }
  if (entityCats.length && magCols.length >= 2) {
    const effX = rateCols[0] || magCols.find(p => /expense|cost|spend|fee|费用/i.test(p.col)) || magCols[1];
    addRec('二维效率诊断', 'two-metric-efficiency', [entityCats[0].col, effX.col, magCols[0].col]);
  }
  if (groupCats.length >= 1 && dateCols.length && magCols.length) {
    addRec('分群轨迹对比', 'multi-entity-trend', [groupCats[0].col, dateCols[0].col, magCols[0].col]);
  }
  if (costRevCols.length >= 3) {
    addRec('收入/资金守恒去向', 'conserved-multi-stage-flow', [groupCats[0]?.col || catCols[0]?.col || 'source', ...costRevCols.slice(0, 3).map(c => c.col)]);
  }
  if (funnelCols.length >= 2) {
    addRec('转化漏斗与逐级流失', 'conversion-funnel', funnelCols.slice(0, 4).map(c => c.col));
  }
  if (groupCats.length >= 2 && magCols.length) {
    addRec('二维结构与体量', 'two-dim-composition', [groupCats[0].col, groupCats[1].col, magCols[0].col]);
  }
  if (groupCats.length >= 1 && entityCats.length >= 1 && (rateCols.length || magCols.length)) {
    addRec('群体内个体分布与离群点', 'group-sample-distribution', [groupCats[0].col, entityCats[0].col, (rateCols[0] || magCols[0]).col]);
  }
  if (numCols.some(p => p.hasNeg)) {
    const negCol = numCols.find(p => p.hasNeg);
    addRec('正负变化贡献拆分', 'signed-extreme-variance', [entityCats[0]?.col || catCols[0]?.col || 'item', negCol.col]);
  }
  if (recommendations.length < 3 && catCols.length && magCols.length) {
    addRec('单标量基准排名', 'scalar-ranking', [catCols[0].col, magCols[0].col]);
  }

  const plainBarCount = recommendations.filter(r => r.chart === 'direct-bar').length;
  return {
    rowCount: rows.length,
    columnCount: headers.length,
    detected: {
      dates: dateCols.map(p => p.col),
      groups: groupCats.map(p => `${p.col}(${p.unique})`),
      entities: entityCats.map(p => `${p.col}(${p.unique})`),
      magnitudes: magCols.map(p => p.col),
      rates: rateCols.map(p => p.col)
    },
    barChartQuota: {
      maxPlainBars: recommendations.length >= 3 ? 1 : 1,
      plannedPlainBars: plainBarCount,
      monotonySafe: plainBarCount <= 1
    },
    recommendations
  };
}

export function recommendForShape(shapeKey) {
  const rule = SHAPE_RULES[shapeKey];
  if (!rule) {
    throw new Error(`Unknown shape "${shapeKey}". Available: ${Object.keys(SHAPE_RULES).join(', ')}`);
  }
  return { shape: shapeKey, ...rule };
}

function parseArgs(argv) {
  const opts = { csv: null, shape: null, shapes: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--shapes') { opts.shapes = true; continue; }
    if (a === '--csv' && argv[i + 1]) { opts.csv = resolve(argv[++i]); continue; }
    if (a === '--shape' && argv[i + 1]) { opts.shape = argv[++i]; continue; }
  }
  return opts;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.csv && !opts.shape && !opts.shapes)) {
    console.log(`Usage:
  node scripts/recommend-charts.mjs --csv <data.csv>
  node scripts/recommend-charts.mjs --shape <data-shape-key>
  node scripts/recommend-charts.mjs --shapes

Shapes (${Object.keys(SHAPE_RULES).length}): ${Object.keys(SHAPE_RULES).join(', ')}`);
    process.exit(opts.help ? 0 : 1);
  }
  if (opts.shapes) {
    console.log(JSON.stringify(SHAPE_RULES, null, 2));
    process.exit(0);
  }
  if (opts.shape) {
    console.log(JSON.stringify(recommendForShape(opts.shape), null, 2));
    process.exit(0);
  }
  const csvText = await readFile(opts.csv, 'utf8');
  console.log(JSON.stringify(recommendFromCsvText(csvText), null, 2));
}
