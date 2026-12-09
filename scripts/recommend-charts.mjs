#!/usr/bin/env node
// Deterministic Data-Shape, Intent & CSV -> Publication Chart & Interaction Recommender (breaks "Bar-Chart Gravity").
// Supports:
//   1. --csv <file.csv>        Profiles real tabular columns and outputs a diverse multi-section chart plan.
//   2. --shape <key>           Recommends the optimal chart from the 82-chart kit (all 24 families) for a specific data shape.
//   3. --intent "<text>"       Routes a Chinese/English question to top matching charts + cross-route dispatch (Route A2/A3/A4).
//   4. --family <F01..F24>     Lists executable charts & shapes mapped to a catalog family.
//   5. --shapes                Lists all supported geometric data shapes & anti-bar rationales.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { CHART_SCHEMAS } from '../skills/infograph-master/visual-intelligence/chart-schemas.mjs';
import { recommendTheme } from './theme-pack.mjs';

export const SHAPE_RULES = {
  // === Core 10 + Extended 10 (#1-#20) ===
  'volume-and-narrow-rate': {
    chart: 'synced-trend',
    secondary: 'deviation-bar',
    family: 'F02',
    interaction: 'synced-crosshair',
    keywords: ['volume', 'rate', 'margin', 'dual-axis', 'trend', '收入', '毛利率', '双轴', '趋势', '占比趋势'],
    whyNotPlainBar: 'Dual-axis bar+line exaggerates narrow rate swings; stacked volume + dedicated rate sub-panel with synced crosshair preserves truth.'
  },
  'narrow-rate-over-time': {
    chart: 'deviation-bar',
    secondary: 'synced-trend',
    family: 'F01',
    interaction: 'synced-crosshair',
    keywords: ['deviation', 'mean', 'baseline', 'rate', 'margin', '偏离', '均值', '波动', '贡献率', '百分点'],
    whyNotPlainBar: 'A 0%-origin column chart flattens narrow rates (e.g. 44%–46%) into identical-height fence posts; baseline-centered +/-pp deviation exposes every turning point.'
  },
  'signed-extreme-variance': {
    chart: 'variance-split',
    secondary: 'waterfall',
    family: 'F01',
    interaction: 'linked-brushing',
    keywords: ['variance', 'gainers', 'decliners', 'positive', 'negative', '极差', '正负', '增减', '涨跌', '拆解'],
    whyNotPlainBar: 'When gainers and decliners differ by >= 6x, a shared-scale bar crushes the negative tail into unreadable 1px slivers.'
  },
  'two-metric-efficiency': {
    chart: 'quadrant-bubble',
    secondary: 'bullet-range',
    family: 'F04',
    interaction: 'linked-brushing + entity-inspector',
    keywords: ['quadrant', 'bubble', 'scatter', 'efficiency', 'roi', '四象限', '气泡', '效率', '投入产出', '矩阵定位'],
    whyNotPlainBar: 'Splitting two correlated metrics (e.g. expense rate vs ROI) into separate bar charts breaks 2D quadrant diagnosis.'
  },
  'multi-entity-trend': {
    chart: 'small-multiples',
    secondary: 'horizon-band',
    family: 'F02',
    interaction: 'linked-brushing',
    keywords: ['small-multiples', 'trellis', 'regions', 'channels', 'trajectories', '小多图', '分群', '多实体趋势', '轨迹'],
    whyNotPlainBar: 'Stacked bars distort middle-series trajectories; uniform-scale small multiples let readers compare every entity slope honestly.'
  },
  'multi-period-ranking': {
    chart: 'bump-rank',
    secondary: 'slopegraph',
    family: 'F02',
    interaction: 'linked-brushing',
    keywords: ['rank', 'ranking', 'overtaking', 'bump', 'leaderboard', '排名变化', '名次', '凹凸图', '榜单'],
    whyNotPlainBar: 'Grouped bars hide overtaking momentum across periods; smooth S-curve rank paths spotlight movers immediately.'
  },
  'paired-before-after': {
    chart: 'slopegraph',
    secondary: 'dumbbell-gap',
    family: 'F01',
    interaction: 'linked-brushing',
    keywords: ['before', 'after', 'slope', 'transition', 'shift', '前后对比', '斜率图', '跃迁', '两年对比'],
    whyNotPlainBar: 'Clustered double bars add visual clutter and hide gap magnitude; slopegraph / dumbbell-gap foregrounds the exact shift.'
  },
  'paired-gap-comparison': {
    chart: 'dumbbell-gap',
    secondary: 'slopegraph',
    family: 'F01',
    interaction: 'linked-brushing',
    keywords: ['dumbbell', 'gap', 'benchmark', 'span', '哑铃图', '差距', '差值', '对标'],
    whyNotPlainBar: 'Paired bars obscure the exact distance between baseline and current value; dumbbell-gap zooms directly onto the delta.'
  },
  'actual-vs-target-bands': {
    chart: 'bullet-range',
    secondary: 'gauge-dial',
    family: 'F22',
    interaction: 'scenario-presets',
    keywords: ['bullet', 'target', 'kpi', 'quota', 'achievement', '子弹图', '目标达成', '指标区间', '考核'],
    whyNotPlainBar: 'Plain bars ignore qualitative threshold bands and target markers; Stephen Few bullets encode actual, target, and status zones in one row.'
  },
  'conserved-multi-stage-flow': {
    chart: 'sankey-flow',
    secondary: 'chord-ribbon',
    family: 'F06',
    interaction: 'linked-brushing',
    keywords: ['sankey', 'flow', 'allocation', 'transfer', 'budget', '桑基图', '流向', '去向', '资金流', '守恒'],
    whyNotPlainBar: 'Disconnected source and destination bar charts hide how volume splits and conserves across stages.'
  },
  'two-dim-composition': {
    chart: 'marimekko',
    secondary: 'treemap',
    family: 'F05',
    interaction: 'linked-brushing',
    keywords: ['marimekko', 'mekko', 'mosaic', 'market-share', 'mix', '梅克图', '二维结构', '体量与占比', '马赛克'],
    whyNotPlainBar: 'A 100% stacked bar hides massive size differences between categories; Marimekko encodes both category weight (width) and internal mix (height).'
  },
  'hierarchical-share': {
    chart: 'treemap',
    secondary: 'sunburst-ring',
    family: 'F05',
    interaction: 'linked-brushing + entity-inspector',
    keywords: ['treemap', 'hierarchy', 'share', 'proportion', 'portfolio', '矩形树图', '层级占比', '构成', '份额'],
    whyNotPlainBar: 'Pies fail past 5 slices and plain bars hide parent-child grouping; treemaps show exact proportional share across hierarchy.'
  },
  'group-sample-distribution': {
    chart: 'beeswarm-strip',
    secondary: 'box-whisker',
    family: 'F03',
    interaction: 'entity-inspector',
    keywords: ['beeswarm', 'strip', 'outliers', 'samples', 'spread', '蜂群图', '个体分布', '样本', '离群点'],
    whyNotPlainBar: 'Mean-only bar charts conceal bimodal clusters, wide spread, and high-risk outliers.'
  },
  'density-profile-comparison': {
    chart: 'ridgeline-dist',
    secondary: 'box-whisker',
    family: 'F03',
    interaction: 'linked-brushing',
    keywords: ['ridgeline', 'density', 'kde', 'distribution', 'skew', '山脊图', '核密度', '分布形态', '偏态'],
    whyNotPlainBar: 'Summary bars collapse distribution skew and tail risk; ridgeline KDE profiles reveal full shape differences across groups.'
  },
  'additive-bridge': {
    chart: 'waterfall',
    secondary: 'variance-split',
    family: 'F18',
    interaction: 'scenario-presets',
    keywords: ['waterfall', 'bridge', 'reconciliation', 'attribution', 'ebitda', '瀑布图', '桥图', '归因', '增量拆解'],
    whyNotPlainBar: 'Regular bars fail to show cumulative step-by-step arithmetic reconciliation from starting base to ending total.'
  },
  'conversion-funnel': {
    chart: 'funnel-stage',
    secondary: 'sankey-flow',
    family: 'F06',
    interaction: 'entity-inspector',
    keywords: ['funnel', 'conversion', 'dropoff', 'pipeline', 'retention', '漏斗', '转化率', '流失', '线索'],
    whyNotPlainBar: 'Unconnected bars omit stage-to-stage drop-off ratios and funnel narrowing.'
  },
  'multi-condition-overlap': {
    chart: 'upset-sets',
    secondary: 'heat-matrix',
    family: 'F08',
    interaction: 'linked-brushing',
    keywords: ['upset', 'venn', 'sets', 'intersection', 'overlap', '交集', '集合', '维恩图', '多重条件', '标签重叠'],
    whyNotPlainBar: 'Separate condition count bars hide how many entities simultaneously trigger 3+ risk flags (and Venn diagrams collapse past 3 sets).'
  },
  'two-dim-sensitivity': {
    chart: 'heat-matrix',
    secondary: 'bullet-range',
    family: 'F04',
    interaction: 'scenario-presets',
    keywords: ['heatmap', 'matrix', 'sensitivity', 'correlation', 'grid', '热力图', '敏感度', '相关矩阵', '二维网格'],
    whyNotPlainBar: 'Nested bar groups cannot show a 2D parameter grid cleanly; heat-matrix exposes the feasible boundary at a glance.'
  },
  'unit-share-story': {
    chart: 'waffle-unit',
    secondary: 'treemap',
    family: 'F05',
    interaction: 'linked-brushing',
    keywords: ['waffle', 'isotype', 'unit', 'percentage', 'story', '华夫饼', '方阵', '占比叙事', '每百人'],
    whyNotPlainBar: 'Abstract bar lengths lack human-scale intuition; 10x10 unit squares communicate proportions immediately.'
  },
  'scalar-ranking': {
    chart: 'direct-bar',
    secondary: 'lollipop-dot',
    family: 'F01',
    interaction: 'entity-inspector',
    keywords: ['ranking', 'top', 'bar', 'benchmark', '排名', '排行', '标量对比'],
    whyNotPlainBar: 'Pure single-scalar ranking across categories IS the legitimate home of direct-bar (with attached labels + benchmark line).'
  },

  // === Expanded 20 Charts (#21-#40) ===
  'pareto-concentration': {
    chart: 'pareto-curve',
    secondary: 'direct-bar',
    family: 'F24',
    interaction: 'entity-inspector',
    keywords: ['pareto', '80/20', 'concentration', 'vital-few', 'defects', '帕累托', '二八', '集中度', '缺陷归因', '关键少数'],
    whyNotPlainBar: 'Plain bars show individual counts but miss the cumulative 80% cutoff that separates the vital few causes from the trivial many.'
  },
  'project-schedule-milestones': {
    chart: 'gantt-timeline',
    secondary: 'small-multiples',
    family: 'F12',
    interaction: 'entity-inspector',
    keywords: ['gantt', 'schedule', 'timeline', 'milestone', 'roadmap', '甘特图', '排期', '进度', '里程碑', '路线图'],
    whyNotPlainBar: 'Duration bars without start/end alignment hide parallel dependencies, overlap windows, and milestone slip against today.'
  },
  'daily-calendar-pattern': {
    chart: 'calendar-heatmap',
    secondary: 'horizon-band',
    family: 'F02',
    interaction: 'entity-inspector',
    keywords: ['calendar', 'daily', 'uptime', 'weekday', 'activity', '日历热力图', '按天', '工作日', '可用性', '打卡'],
    whyNotPlainBar: 'A 90-day bar chart turns into an unreadable barcode; a week x day calendar matrix exposes weekday cycles and incident clusters immediately.'
  },
  'forecast-uncertainty-bands': {
    chart: 'fan-forecast',
    secondary: 'synced-trend',
    family: 'F03',
    interaction: 'synced-crosshair',
    keywords: ['forecast', 'prediction', 'confidence', 'fan', 'uncertainty', '预测', '置信区间', '扇形图', '展望', '不确定性'],
    whyNotPlainBar: 'Point-estimate bars imply false precision; nested 50%/80%/95% fan bands show how forecast uncertainty widens over time.'
  },
  'ohlc-market-price': {
    chart: 'candlestick-ohlc',
    secondary: 'drawdown-underwater',
    family: 'F18',
    interaction: 'entity-inspector',
    keywords: ['candlestick', 'ohlc', 'kline', 'stock', 'trading', 'K线', '蜡烛图', '股价', '开盘', '收盘', '成交量'],
    whyNotPlainBar: 'Closing-price bars hide intraday highs, lows, open-close direction, and volatility clusters.'
  },
  'equity-and-drawdown': {
    chart: 'drawdown-underwater',
    secondary: 'synced-trend',
    family: 'F18',
    interaction: 'synced-crosshair',
    keywords: ['drawdown', 'equity', 'portfolio', 'nav', 'underwater', '回撤', '净值', '水下回撤', '基金', '策略收益'],
    whyNotPlainBar: 'Annual return bars hide severe mid-period peak-to-trough losses; an underwater panel reveals drawdown depth and recovery duration.'
  },
  'quartile-spread-comparison': {
    chart: 'box-whisker',
    secondary: 'beeswarm-strip',
    family: 'F03',
    interaction: 'entity-inspector',
    keywords: ['boxplot', 'box-whisker', 'quartile', 'iqr', 'median', '箱线图', '四分位', '中位数', '离散度'],
    whyNotPlainBar: 'Mean bars hide median skew, interquartile spread, and extreme outliers across cohorts.'
  },
  'experiment-effect-ci': {
    chart: 'forest-ci',
    secondary: 'dumbbell-gap',
    family: 'F24',
    interaction: 'entity-inspector',
    keywords: ['forest', 'ab-test', 'confidence-interval', 'meta-analysis', 'treatment', '森林图', 'AB实验', '显著性', '置信区间', '效应量'],
    whyNotPlainBar: 'Effect-size bars without 95% confidence whiskers mislead readers into treating noisy, non-significant lifts as real.'
  },
  'process-statistical-control': {
    chart: 'control-spc',
    secondary: 'deviation-bar',
    family: 'F24',
    interaction: 'synced-crosshair',
    keywords: ['spc', 'control-chart', 'sigma', 'ucl', 'lcl', 'anomaly', '控制图', '质控', '3西格玛', '异常监控', '良率'],
    whyNotPlainBar: 'Ordinary time bars cannot distinguish normal random variation from statistically out-of-control >3σ breaches.'
  },
  'classifier-roc-tradeoff': {
    chart: 'roc-curve',
    secondary: 'confusion-matrix',
    family: 'F24',
    interaction: 'entity-inspector',
    keywords: ['roc', 'auc', 'classifier', 'tpr', 'fpr', 'model', 'ROC曲线', '模型评估', '区分度', '召回'],
    whyNotPlainBar: 'Single-threshold accuracy bars hide how models trade off false positives vs true positives across operating thresholds.'
  },
  'classification-error-matrix': {
    chart: 'confusion-matrix',
    secondary: 'heat-matrix',
    family: 'F24',
    interaction: 'entity-inspector',
    keywords: ['confusion', 'precision', 'recall', 'predicted', 'actual', '混淆矩阵', '误判', '准确率', '分类诊断'],
    whyNotPlainBar: 'Overall accuracy bars conceal which specific classes are being confused with one another.'
  },
  'high-count-clean-ranking': {
    chart: 'lollipop-dot',
    secondary: 'direct-bar',
    family: 'F01',
    interaction: 'entity-inspector',
    keywords: ['lollipop', 'cleveland', 'dot-plot', 'many-categories', '棒棒糖', '点图', '高密度排名', '极简排行'],
    whyNotPlainBar: 'Thick bars create heavy Moiré visual clutter when ranking 10–20 items; lollipop stems maximize data-ink ratio.'
  },
  'multi-axis-capability-profile': {
    chart: 'radar-profile',
    secondary: 'parallel-coords',
    family: 'F04',
    interaction: 'linked-brushing',
    keywords: ['radar', 'spider', 'capability', 'competency', 'benchmark', '雷达图', '能力画像', '多维评估', '竞品对比'],
    whyNotPlainBar: 'Separate metric bars break holistic shape recognition across 5–8 balanced capability dimensions.'
  },
  'high-dim-numeric-tradeoff': {
    chart: 'parallel-coords',
    secondary: 'radar-profile',
    family: 'F04',
    interaction: 'linked-brushing',
    keywords: ['parallel', 'multivariate', 'tradeoff', 'attributes', 'dimensions', '平行坐标', '多维权衡', '多指标筛选'],
    whyNotPlainBar: 'Bars cannot display 4–7 continuous variables on different scales simultaneously to reveal inverse trade-offs.'
  },
  'mirrored-cohort-comparison': {
    chart: 'butterfly-pyramid',
    secondary: 'dumbbell-gap',
    family: 'F01',
    interaction: 'linked-brushing',
    keywords: ['pyramid', 'butterfly', 'population', 'cohort', 'male-female', '金字塔', '蝴蝶图', '人口结构', '双侧对比', '对称对比'],
    whyNotPlainBar: 'Side-by-side grouped bars obscure structural symmetry and cohort imbalance across age or tier strata.'
  },
  'nested-radial-hierarchy': {
    chart: 'sunburst-ring',
    secondary: 'treemap',
    family: 'F05',
    interaction: 'linked-brushing',
    keywords: ['sunburst', 'donut', 'nested', 'radial', 'rings', '旭日图', '双层环形', '嵌套占比', '层级环'],
    whyNotPlainBar: 'Stacked bars break radial parent-child visual nesting around a central KPI total.'
  },
  'bilateral-network-transfer': {
    chart: 'chord-ribbon',
    secondary: 'sankey-flow',
    family: 'F06',
    interaction: 'linked-brushing',
    keywords: ['chord', 'bilateral', 'migration', 'trade', 'matrix-flow', '弦图', '双边流动', '迁移', '贸易流', '互相流转'],
    whyNotPlainBar: 'Plain bars cannot show reciprocal A→B and B→A exchange volumes inside a closed group of entities.'
  },
  'dense-multi-series-telemetry': {
    chart: 'horizon-band',
    secondary: 'small-multiples',
    family: 'F02',
    interaction: 'entity-inspector',
    keywords: ['horizon', 'telemetry', 'metrics', 'compact', 'servers', '地平线图', '紧凑时序', '多指标监控', '高密度趋势'],
    whyNotPlainBar: 'Tall stacked charts exhaust vertical viewport when monitoring 6–12 concurrent time series; layered horizon bands pack them cleanly.'
  },
  'evolving-composition-stream': {
    chart: 'stream-area',
    secondary: 'synced-trend',
    family: 'F02',
    interaction: 'linked-brushing',
    keywords: ['streamgraph', 'stream', 'themeriver', 'stacked-area', 'ebb-flow', '河流图', '流图', '堆叠面积', '结构演变'],
    whyNotPlainBar: 'Discrete stacked bars look choppy for continuous organic shifts in category volume and share over time.'
  },
  'kpi-threshold-dials': {
    chart: 'gauge-dial',
    secondary: 'bullet-range',
    family: 'F22',
    interaction: 'entity-inspector',
    keywords: ['gauge', 'dial', 'meter', 'sla', 'health', '仪表盘', '刻度盘', '阈值监控', '健康度', '达成率表盘'],
    whyNotPlainBar: 'Plain bars lack immediate red/amber/green threshold zone intuition for 1–4 executive health dials.'
  },

  // === Scientific, Spatial, Network, Text & Monitoring Expansion (#41-#60) ===
  'bivariate-linear-fit': {
    chart: 'scatter-regression',
    secondary: 'quadrant-bubble',
    family: 'F04',
    interaction: 'entity-inspector',
    keywords: ['regression', 'ols', 'r2', 'correlation', 'linear-fit', '散点回归', '线性拟合', '相关性', '回归线'],
    whyNotPlainBar: 'Summary bars cannot show continuous X-Y covariance, OLS slope, R², or 95% regression confidence bands.'
  },
  'mirrored-density-violin': {
    chart: 'violin-dist',
    secondary: 'box-whisker',
    family: 'F03',
    interaction: 'entity-inspector',
    keywords: ['violin', 'bimodal', 'distribution', 'density', '小提琴图', '双峰分布', '密度对比', '核密度'],
    whyNotPlainBar: 'Mean bars conceal bimodal peaks and symmetric density tails across experimental groups.'
  },
  'univariate-frequency-kde': {
    chart: 'histogram-kde',
    secondary: 'ridgeline-dist',
    family: 'F03',
    interaction: 'entity-inspector',
    keywords: ['histogram', 'kde', 'frequency', 'bins', 'normal', '直方图', '频数分布', '正态', '核密度曲线'],
    whyNotPlainBar: 'Categorical bars ignore continuous binning, density curve smoothness, and mean-vs-median skewness.'
  },
  'dense-2d-hexbin': {
    chart: 'hexbin-density',
    secondary: 'contour-matrix',
    family: 'F03',
    interaction: 'entity-inspector',
    keywords: ['hexbin', 'overplotting', '2d-density', 'clusters', '蜂窝图', '六边形密度', '二维分布', '海量散点'],
    whyNotPlainBar: 'Plain bars cannot show 2D joint density hotspots without severe overplotting.'
  },
  'three-part-simplex': {
    chart: 'ternary-simplex',
    secondary: 'marimekko',
    family: 'F15',
    interaction: 'entity-inspector',
    keywords: ['ternary', 'simplex', 'three-part', 'phase', 'mixture', '三元相图', '三要素配比', '成分比例', '三角图'],
    whyNotPlainBar: 'Three separate bars break geometric intuition of constrained A+B+C=100% composition mixtures.'
  },
  'bivariate-time-trajectory': {
    chart: 'connected-scatter',
    secondary: 'synced-trend',
    family: 'F02',
    interaction: 'entity-inspector',
    keywords: ['connected-scatter', 'trajectory', 'phase-loop', 'hysteresis', '连接散点', '演化轨迹', '双变量轨迹', '周期回路'],
    whyNotPlainBar: 'Separate time bar charts hide phase loops and lead-lag causality between two evolving metrics.'
  },
  'cohort-retention-survival': {
    chart: 'step-survival',
    secondary: 'small-multiples',
    family: 'F24',
    interaction: 'linked-brushing',
    keywords: ['survival', 'kaplan-meier', 'retention', 'churn', 'cohort', '生存曲线', '阶梯留存', '留存曲线', '流失曲线'],
    whyNotPlainBar: 'Snapshot retention bars hide exact step-wise attrition timing and median survival crossover.'
  },
  'single-factor-valuation-swing': {
    chart: 'tornado-sensitivity',
    secondary: 'waterfall',
    family: 'F14',
    interaction: 'entity-inspector',
    keywords: ['tornado', 'sensitivity', 'dcf', 'valuation', 'swing', '龙卷风', '龙卷风图', '单因素', '单因素敏感度', '估值', '悲观乐观'],
    whyNotPlainBar: 'Unordered bars hide which single input assumption creates the widest downside/upside swing around baseline.'
  },
  'probability-calibration-check': {
    chart: 'calibration-curve',
    secondary: 'roc-curve',
    family: 'F24',
    interaction: 'entity-inspector',
    keywords: ['calibration', 'brier', 'ece', 'reliability', 'probability', '校准曲线', '概率校准', '可靠性图', '置信度校准'],
    whyNotPlainBar: 'Overall accuracy bars hide whether predicted 80% probabilities actually occur 80% of the time.'
  },
  'cyclical-polar-area': {
    chart: 'nightingale-rose',
    secondary: 'radar-profile',
    family: 'F05',
    interaction: 'entity-inspector',
    keywords: ['nightingale', 'rose', 'polar', 'cyclical', 'seasonal', '南丁格尔玫瑰', '玫瑰图', '极坐标', '季节周期'],
    whyNotPlainBar: 'Linear bars break wrap-around continuity for 12-month or cyclical seasonal magnitudes.'
  },
  'geographic-tile-cartogram': {
    chart: 'tile-grid-map',
    secondary: 'heat-matrix',
    family: 'F09',
    interaction: 'linked-brushing',
    keywords: ['map', 'cartogram', 'tile-map', 'province', 'region-map', '地理瓦片', '卡托图', '省市地图', '区域热力地图'],
    whyNotPlainBar: 'Alphabetical or ranked region bars erase spatial neighborhood context across provinces or states.'
  },
  'geographic-hub-flow': {
    chart: 'geo-flow-map',
    secondary: 'sankey-flow',
    family: 'F09',
    interaction: 'linked-brushing',
    keywords: ['geo-flow', 'migration', 'logistics', 'route', 'hub', '地理流向', '迁徙图', '物流航线', '空间流弧'],
    whyNotPlainBar: 'Origin-destination bar lists erase spatial distance, hub centrality, and directional corridor structure.'
  },
  'linear-association-network': {
    chart: 'arc-network',
    secondary: 'chord-ribbon',
    family: 'F07',
    interaction: 'linked-brushing',
    keywords: ['arc', 'network', 'graph', 'topology', 'co-occurrence', '弧线图', '关联网络', '共现网络', '节点拓扑'],
    whyNotPlainBar: 'Node-degree bars hide which specific clusters and pairs are connected across the network.'
  },
  'hierarchical-cluster-tree': {
    chart: 'dendrogram-tree',
    secondary: 'treemap',
    family: 'F07',
    interaction: 'entity-inspector',
    keywords: ['dendrogram', 'tree', 'taxonomy', 'cluster', 'lineage', '谱系树', '聚类树', '分类树', '层级树'],
    whyNotPlainBar: 'Flat category bars hide branching taxonomy, parent-child lineage, and clustering hierarchy.'
  },
  'callstack-flame-partition': {
    chart: 'icicle-flame',
    secondary: 'treemap',
    family: 'F22',
    interaction: 'entity-inspector',
    keywords: ['flame', 'icicle', 'profiling', 'latency', 'callstack', '火焰图', '冰柱图', '性能剖析', '耗时拆解', '调用栈'],
    whyNotPlainBar: 'Flat latency bars hide nested parent-child execution time containment across call stacks.'
  },
  'keyword-frequency-weight': {
    chart: 'word-weight',
    secondary: 'lollipop-dot',
    family: 'F19',
    interaction: 'entity-inspector',
    keywords: ['word-cloud', 'keywords', 'text', 'nlp', 'terms', '词云', '关键词权重', '高频词', '文本分析', '舆情词'],
    whyNotPlainBar: 'Tall bar lists waste vertical space when scanning 15–30 weighted terms and sentiment tags at a glance.'
  },
  'topic-burst-timeline': {
    chart: 'topic-timeline',
    secondary: 'stream-area',
    family: 'F19',
    interaction: 'linked-brushing',
    keywords: ['topic', 'events', 'mentions', 'burst', 'news', '主题时间轴', '事件热浪', '舆情演化', '声量气泡'],
    whyNotPlainBar: 'Stacked bars obscure discrete bursts and dormancy gaps across multiple parallel topics.'
  },
  'inline-sparkline-table': {
    chart: 'sparkline-matrix',
    secondary: 'small-multiples',
    family: 'F23',
    interaction: 'entity-inspector',
    keywords: ['sparkline', 'table', 'watchlist', 'scorecard', 'tufte', '迷你趋势表', '火花线', '指标看板表', '高密度监控表'],
    whyNotPlainBar: 'Standalone bar charts cannot pair exact latest values, period deltas, and micro-trends in one compact scorecard.'
  },
  'service-uptime-status': {
    chart: 'uptime-strip',
    secondary: 'calendar-heatmap',
    family: 'F22',
    interaction: 'entity-inspector',
    keywords: ['uptime', 'sla', 'downtime', 'incidents', 'statuspage', '可用性', '停机状态', 'SLA监控', '服务健康条'],
    whyNotPlainBar: 'Monthly SLA percentage bars hide exact outage days, incident clustering, and degraded windows.'
  },
  'scientific-scalar-field': {
    chart: 'contour-matrix',
    secondary: 'heat-matrix',
    family: 'F20',
    interaction: 'entity-inspector',
    keywords: ['contour', 'surface', 'field', 'response-surface', 'scientific', '等值线', '标量场', '响应面', '科学场图'],
    whyNotPlainBar: '1D bars cannot reveal 2D continuous field gradients, peaks, and threshold contour regions.'
  },

  // === Full 24-Family Domain & Enterprise Completion (#61-#80) ===
  'protocol-sequence-flow': {
    chart: 'sequence-diagram',
    secondary: 'trace-waterfall',
    family: 'F13',
    interaction: 'entity-inspector',
    keywords: ['sequence', 'uml', 'rpc', 'handshake', 'protocol', '时序图', '交互顺序', '接口调用', '协议交互'],
    whyNotPlainBar: 'Bars cannot show chronological request-response message exchanges across concurrent system actors.'
  },
  'module-dependency-structure': {
    chart: 'dependency-matrix',
    secondary: 'arc-network',
    family: 'F13',
    interaction: 'entity-inspector',
    keywords: ['dsm', 'dependency', 'coupling', 'circular', 'architecture', '依赖矩阵', '循环依赖', '模块耦合', '架构依赖'],
    whyNotPlainBar: 'Dependency count bars hide asymmetric coupling and circular dependency cycles between specific modules.'
  },
  'differential-expression-volcano': {
    chart: 'volcano-plot',
    secondary: 'scatter-regression',
    family: 'F17',
    interaction: 'entity-inspector',
    keywords: ['volcano', 'gene', 'expression', 'log2fc', 'pvalue', '火山图', '差异表达', '基因筛选', '组学'],
    whyNotPlainBar: 'Ranking bars separate fold-change from statistical significance instead of highlighting jointly significant hits.'
  },
  'gwas-manhattan-association': {
    chart: 'manhattan-plot',
    secondary: 'volcano-plot',
    family: 'F17',
    interaction: 'entity-inspector',
    keywords: ['manhattan', 'gwas', 'chromosome', 'snp', 'genomics', '曼哈顿图', '染色体', '全基因组', '显著位点'],
    whyNotPlainBar: 'Category bars cannot scan thousands of genomic loci across chromosomes against a genome-wide significance threshold.'
  },
  'genomic-locus-tracks': {
    chart: 'genome-tracks',
    secondary: 'gantt-timeline',
    family: 'F17',
    interaction: 'entity-inspector',
    keywords: ['genome', 'exon', 'coverage', 'variant', 'tracks', '基因组轨道', '外显子', '覆盖度', '变异位点'],
    whyNotPlainBar: 'Summary bars break coordinate alignment across read coverage, exon structure, and SNP positions.'
  },
  'audio-amplitude-envelope': {
    chart: 'audio-waveform',
    secondary: 'spectrogram-grid',
    family: 'F21',
    interaction: 'entity-inspector',
    keywords: ['audio', 'waveform', 'amplitude', 'sound', 'voice', '音频波形', '声波', '振幅包络', '语音'],
    whyNotPlainBar: 'Plain bars break symmetric acoustic amplitude intuition and clip highlight segments.'
  },
  'time-frequency-spectrogram': {
    chart: 'spectrogram-grid',
    secondary: 'audio-waveform',
    family: 'F21',
    interaction: 'entity-inspector',
    keywords: ['spectrogram', 'frequency', 'fft', 'acoustic', 'spectrum', '声谱图', '频谱', '时频图', '声学'],
    whyNotPlainBar: '1D amplitude bars hide harmonic frequency bands evolving over time.'
  },
  'physiological-ecg-waveform': {
    chart: 'vital-ecg-strip',
    secondary: 'control-spc',
    family: 'F16',
    interaction: 'entity-inspector',
    keywords: ['ecg', 'ekg', 'vital', 'medical', 'heart', '心电图', '生理信号', '心率波形', '临床监护'],
    whyNotPlainBar: 'Discrete bars destroy continuous PQRST morphology and beat-to-beat rhythm inspection.'
  },
  'clinical-biomarker-reference': {
    chart: 'clinical-range',
    secondary: 'bullet-range',
    family: 'F16',
    interaction: 'entity-inspector',
    keywords: ['clinical', 'biomarker', 'lab', 'reference-range', 'patient', '临床检验', '参考区间', '体检指标', '化验单'],
    whyNotPlainBar: 'Raw value bars omit normal physiological reference intervals and high/low clinical alert direction.'
  },
  'engineering-tolerance-stackup': {
    chart: 'tolerance-stack',
    secondary: 'waterfall',
    family: 'F10',
    interaction: 'entity-inspector',
    keywords: ['tolerance', 'cad', 'stackup', 'rss', 'mechanical', '公差链', '尺寸公差', '装配公差', '机械工程'],
    whyNotPlainBar: 'Unstacked bars fail to compare RSS statistical vs worst-case cumulative tolerance against the engineering limit.'
  },
  'engineering-bom-breakdown': {
    chart: 'bom-explosion',
    secondary: 'treemap',
    family: 'F10',
    interaction: 'entity-inspector',
    keywords: ['bom', 'assembly', 'parts', 'bill-of-materials', 'manufacturing', 'BOM', '物料清单', '装配层级', '零件成本'],
    whyNotPlainBar: 'Flat part bars erase parent-subassembly-component nesting and unit quantity multipliers.'
  },
  'building-floor-section': {
    chart: 'floor-stack',
    secondary: 'marimekko',
    family: 'F11',
    interaction: 'entity-inspector',
    keywords: ['floor', 'building', 'architecture', 'elevation', 'section', '楼层剖面', '建筑立面', '功能堆叠', '标高'],
    whyNotPlainBar: 'Horizontal category bars lose vertical floor stacking, ground datum, and functional mix per level.'
  },
  'architectural-space-program': {
    chart: 'space-zoning',
    secondary: 'treemap',
    family: 'F11',
    interaction: 'entity-inspector',
    keywords: ['space', 'zoning', 'floorplan', 'area', 'room', '空间配比', '建筑平面', '功能分区', '面积规划'],
    whyNotPlainBar: 'Bars cannot communicate proportional spatial blocks and room adjacency budgeting.'
  },
  'orderbook-bid-ask-depth': {
    chart: 'orderbook-depth',
    secondary: 'candlestick-ohlc',
    family: 'F18',
    interaction: 'entity-inspector',
    keywords: ['orderbook', 'depth', 'bid', 'ask', 'spread', '盘口深度', '买卖盘', '挂单', '价差', '流动性'],
    whyNotPlainBar: 'Separate price bars hide cumulative liquidity walls and bid-ask spread asymmetry.'
  },
  'markowitz-efficient-frontier': {
    chart: 'efficient-frontier',
    secondary: 'quadrant-bubble',
    family: 'F18',
    interaction: 'entity-inspector',
    keywords: ['frontier', 'sharpe', 'markowitz', 'risk-return', 'portfolio', '有效前沿', '夏普比率', '资产配置', '风险收益'],
    whyNotPlainBar: 'Separate return and volatility bars hide the convex Pareto-optimal frontier and max-Sharpe tangency point.'
  },
  'distributed-trace-spans': {
    chart: 'trace-waterfall',
    secondary: 'icicle-flame',
    family: 'F22',
    interaction: 'entity-inspector',
    keywords: ['trace', 'span', 'opentelemetry', 'jaeger', 'latency', '链路追踪', '调用瀑布', '分布式追踪', '慢查询'],
    whyNotPlainBar: 'Duration bars without start offsets hide parallel async execution, critical path blocking, and error spans.'
  },
  'wardley-evolution-strategy': {
    chart: 'wardley-map',
    secondary: 'quadrant-bubble',
    family: 'F14',
    interaction: 'entity-inspector',
    keywords: ['wardley', 'strategy', 'evolution', 'value-chain', 'commodity', 'Wardley地图', '价值链', '战略演进', '商品化'],
    whyNotPlainBar: 'Static ranking bars cannot map user visibility against Genesis-to-Commodity evolution and dependency chains.'
  },
  'fishbone-root-cause': {
    chart: 'ishikawa-fishbone',
    secondary: 'pareto-curve',
    family: 'F14',
    interaction: 'entity-inspector',
    keywords: ['fishbone', 'ishikawa', 'root-cause', '5m1e', 'quality', '鱼骨图', '因果图', '根因分析', '人机料法环'],
    whyNotPlainBar: 'Flat lists or bars obscure structured multi-branch causal taxonomy converging on one defect/effect.'
  },
  'xai-shap-attribution': {
    chart: 'shap-beeswarm',
    secondary: 'beeswarm-strip',
    family: 'F24',
    interaction: 'entity-inspector',
    keywords: ['shap', 'xai', 'feature-importance', 'explainability', 'ml', 'SHAP', '特征贡献', '可解释AI', '模型解释'],
    whyNotPlainBar: 'Mean importance bars hide whether high feature values push predictions positively or negatively.'
  },
  'seasonal-cycle-subseries': {
    chart: 'cycle-plot',
    secondary: 'small-multiples',
    family: 'F02',
    interaction: 'entity-inspector',
    keywords: ['cycle', 'seasonal', 'subseries', 'month-over-year', 'seasonality', '周期图', '季节子序列', '同期对比', '淡旺季'],
    whyNotPlainBar: 'Continuous line/bar charts mix secular trend with seasonality; cycle plots isolate each month across years against its mean.'
  },
  'exploded-layer-stack': {
    chart: 'exploded-layers',
    secondary: 'bom-explosion',
    family: 'F10',
    interaction: 'entity-inspector',
    keywords: ['exploded', 'isometric', 'layers', 'stack', 'axonometric', 'chip', 'battery', '爆炸图', '分层爆炸', '等距叠层', '芯片封装', '楼层轴测'],
    whyNotPlainBar: 'Flat stacked bars erase 2.5D spatial assembly order, vertical alignment axis, and layer-to-layer engineering callouts.'
  },
  'concentric-cutaway-section': {
    chart: 'cutaway-layers',
    secondary: 'exploded-layers',
    family: 'F10',
    interaction: 'entity-inspector',
    keywords: ['cutaway', 'cross-section', 'concentric', 'shell', 'cable', 'core', '剖切图', '剖面图', '同心剖切', '截面结构', '电芯剖面'],
    whyNotPlainBar: 'Bar charts cannot depict concentric radial containment, shell thickness ratios, and exposed interior cross-sections.'
  }
};

// Cross-route escalation rules when a request needs Route A2 (Flowchart), Route A3 (SCMP Cutaway / Real Product Exploded Plate), or Route A4 (True 3D CAD / Simulation)
export const CROSS_ROUTE_RULES = [
  {
    id: 'complex-physical-cutaway-plate',
    route: 'Route A3 Track B (SCMP Cutaway / Real Product Exploded Plate + SVG Callouts)',
    command: 'node scripts/generate-metaphor-plate.mjs --world scmp-cutaway --prompt "<no-text isometric exploded/cutaway subject>" --out plate.png',
    keywords: ['爆炸图', '真实爆炸', '产品爆炸', '3d爆炸', '装配体', '发动机', '涡轮', '引擎', '器官', '心脏', '人体解剖', '解剖图', '机械剖视', '电池模组', 'exploded view', 'engine cutaway', 'organ anatomy', 'photorealistic'],
    rationale: 'Real physical product exploded views, mechanical housings, and anatomy must use Route A3 Track B (image-generated clean orthographic/isometric plate + crisp SVG callout pins/BOM), NEVER hand-coded geometric boxes.'
  },
  {
    id: 'interactive-3d-cad-scene',
    route: 'Route A4 (True 3D CAD / Interactive Spatial Simulation — Tier 3)',
    command: 'node scripts/route-scene.mjs --spatial 3d-geometry  # Load user-supplied .glb/.gltf CAD or terrain heightmap in Three.js',
    keywords: ['glb', 'gltf', 'cad模型', 'three.js', 'webgl', '3d漫游', '轨道旋转仿真', 'orbit simulation'],
    rationale: 'True interactive 3D orbit/occlusion requires supplied 3D CAD geometry (.glb/.gltf) or spatial terrain under Route A4 Tier 3.'
  },
  {
    id: 'process-swimlane-topology',
    route: 'Route A2 (Deterministic Flowchart / Swimlane Compiler)',
    command: 'node scripts/check-flowchart.mjs <ir.json> --theme <world-id> --direction auto --layout auto --html <out.html>',
    keywords: ['流程图', '泳道图', '审批流', '状态机', '架构拓扑', 'flowchart', 'swimlane', 'bpmn', 'state machine'],
    rationale: 'Multi-step process handoffs, approval branches, and retry loops belong to Route A2 ProcessIR compiler.'
  }
];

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
    const isFullDate = raw.length > 0 && raw.every(v => /^\d{4}[-/]\d{2}[-/]\d{2}$/.test(v));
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
    const isTarget = /target|goal|quota|plan|budget_goal|目标|预算目标|计划/i.test(col);
    const isCiBound = /ci_low|ci_high|lower|upper|lo80|hi80|lo95|hi95|下限|上限|置信/i.test(col);
    const isOhlc = /^(open|high|low|close|开盘|最高|最低|收盘)$/i.test(col);
    const isScheduleBound = /^(start|end|start_date|end_date|begin|finish|开始|结束)$/i.test(col);
    const isNav = /nav|equity|portfolio|cum_return|净值|累计收益/i.test(col);
    const isFlowEndpoint = /^(source|target|from|to|origin|dest|来源|去向)$/i.test(col);
    const isGeoCoord = /^(lon|lng|longitude|lat|latitude|经度|纬度)$/i.test(col);
    const isTextTerm = /^(word|term|keyword|token|phrase|关键词|词语|热词)$/i.test(col);
    const isWeightCol = /^(weight|freq|frequency|count|tf|idf|词频|频次|权重)$/i.test(col);
    return {
      col, count: raw.length, unique: uniq.size, isDate, isFullDate, isNumeric, min, max, hasNeg,
      isRate: isRateName || isRateRange, narrowBand, isCostOrRev, isFunnelStep,
      isTarget, isCiBound, isOhlc, isScheduleBound, isNav, isFlowEndpoint,
      isGeoCoord, isTextTerm, isWeightCol
    };
  });

  const dateCols = profiles.filter(p => p.isDate);
  const fullDateCols = profiles.filter(p => p.isFullDate);
  const catCols = profiles.filter(p => !p.isDate && !p.isNumeric && p.unique >= 2 && p.unique <= 60);
  const groupCats = catCols.filter(p => p.unique >= 2 && p.unique <= 8);
  const entityCats = catCols.filter(p => p.unique >= 6 && p.unique <= 60);
  const numCols = profiles.filter(p => p.isNumeric);
  const magCols = numCols.filter(p => !p.isRate);
  const rateCols = numCols.filter(p => p.isRate);
  const costRevCols = magCols.filter(p => p.isCostOrRev);
  const funnelCols = magCols.filter(p => p.isFunnelStep);
  const ohlcCols = numCols.filter(p => p.isOhlc);
  const ciCols = numCols.filter(p => p.isCiBound);
  const targetCols = numCols.filter(p => p.isTarget);
  const scheduleCols = profiles.filter(p => p.isScheduleBound);
  const navCols = numCols.filter(p => p.isNav);
  const flowCols = profiles.filter(p => p.isFlowEndpoint);
  const geoCols = numCols.filter(p => p.isGeoCoord);
  const textCols = profiles.filter(p => p.isTextTerm);
  const weightCols = numCols.filter(p => p.isWeightCol);

  const recommendations = [];
  const addRec = (section, shapeKey, fields, rationaleNote = '') => {
    const rule = SHAPE_RULES[shapeKey];
    if (!rule || recommendations.some(r => r.chart === rule.chart)) return;
    recommendations.push({
      section,
      shape: shapeKey,
      family: rule.family,
      chart: rule.chart,
      secondary: rule.secondary,
      interaction: rule.interaction,
      fields,
      whyNotPlainBar: rationaleNote || rule.whyNotPlainBar
    });
  };

  // Specialized high-signal patterns first
  if (ohlcCols.length >= 4 && dateCols.length) {
    addRec('金融K线走势', 'ohlc-market-price', [dateCols[0].col, ...ohlcCols.slice(0, 4).map(c => c.col)]);
  }
  if (navCols.length && dateCols.length) {
    addRec('净值与最大回撤风险', 'equity-and-drawdown', [dateCols[0].col, navCols[0].col]);
  }
  if (scheduleCols.length >= 2 && catCols.length) {
    addRec('项目排期与里程碑', 'project-schedule-milestones', [catCols[0].col, scheduleCols[0].col, scheduleCols[1].col]);
  }
  if (ciCols.length >= 2 && dateCols.length && numCols.length >= 3) {
    addRec('预测轨迹与置信区间', 'forecast-uncertainty-bands', [dateCols[0].col, ...ciCols.slice(0, 2).map(c => c.col)]);
  } else if (ciCols.length >= 2 && catCols.length && numCols.length >= 3) {
    addRec('实验效应与95%置信区间', 'experiment-effect-ci', [catCols[0].col, ...ciCols.slice(0, 2).map(c => c.col)]);
  }
  if (geoCols.length >= 2) {
    addRec('地理空间枢纽与流向', 'geographic-hub-flow', [catCols[0]?.col || 'hub', geoCols[0].col, geoCols[1].col]);
  }
  if (textCols.length && weightCols.length) {
    addRec('关键词词频权重分布', 'keyword-frequency-weight', [textCols[0].col, weightCols[0].col]);
  }
  if (flowCols.length >= 2 && magCols.length) {
    addRec('双边流转与网络交换', 'bilateral-network-transfer', [flowCols[0].col, flowCols[1].col, magCols[0].col]);
  }
  if (fullDateCols.length && rows.length >= 21 && numCols.length) {
    addRec('每日周期日历热力', 'daily-calendar-pattern', [fullDateCols[0].col, numCols[0].col]);
  }
  if (targetCols.length && catCols.length && magCols.length >= 2) {
    const actualCol = magCols.find(c => !c.isTarget) || magCols[0];
    addRec('实际 vs 目标达成度', 'actual-vs-target-bands', [catCols[0].col, actualCol.col, targetCols[0].col]);
  }

  // Core analytical patterns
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
  if (catCols.length && numCols.length >= 4 && !ohlcCols.length) {
    addRec('多维连续指标权衡', 'high-dim-numeric-tradeoff', [catCols[0].col, ...numCols.slice(0, 5).map(c => c.col)]);
  }
  if (recommendations.length < 3 && catCols.length && magCols.length) {
    const shapeKey = catCols[0].unique >= 10 ? 'high-count-clean-ranking' : 'scalar-ranking';
    addRec('单标量基准排名', shapeKey, [catCols[0].col, magCols[0].col]);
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
      maxPlainBars: 1,
      plannedPlainBars: plainBarCount,
      monotonySafe: plainBarCount <= 1
    },
    recommendations
  };
}

export function recommendForShape(shapeKey) {
  const rule = SHAPE_RULES[shapeKey];
  if (!rule) {
    throw new Error(`Unknown shape "${shapeKey}". Available (${Object.keys(SHAPE_RULES).length}): ${Object.keys(SHAPE_RULES).join(', ')}`);
  }
  return { shape: shapeKey, ...rule };
}

export function recommendForIntent(query, limit = 5, { exclude = [] } = {}) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) throw new Error('Intent query must be non-empty');
  const tokens = q.split(/[\s,，、/|+]+/).filter(Boolean);
  const excludeSet = new Set((exclude || []).map(x => String(x).trim().toLowerCase()).filter(Boolean));

  const scored = Object.entries(SHAPE_RULES).map(([shape, rule]) => {
    if (excludeSet.has(rule.chart.toLowerCase())) return null;
    let score = 0;
    const hay = `${shape} ${rule.chart} ${rule.secondary} ${rule.family} ${(rule.keywords || []).join(' ')} ${rule.whyNotPlainBar}`.toLowerCase();
    for (const kw of (rule.keywords || [])) {
      const k = kw.toLowerCase();
      if (q.includes(k)) score += (k.length >= 3 ? 5 : 3);
    }
    for (const tk of tokens) {
      if (tk.length < 2) continue;
      if (rule.chart.includes(tk) || shape.includes(tk)) score += 6;
      else if (hay.includes(tk)) score += 2;
    }
    return { shape, score, ...rule };
  }).filter(x => x && x.score > 0).sort((a, b) => b.score - a.score);

  const crossRouteMatches = CROSS_ROUTE_RULES.map(cr => {
    let score = 0;
    for (const kw of cr.keywords) {
      if (q.includes(kw.toLowerCase())) score += (kw.length >= 3 ? 6 : 4);
    }
    return { ...cr, score };
  }).filter(x => x.score > 0).sort((a, b) => b.score - a.score);

  return {
    query,
    routeEscalation: crossRouteMatches[0] || null,
    matches: scored.slice(0, Math.max(1, limit)),
    fallback: scored.length === 0 && crossRouteMatches.length === 0 ? recommendForShape('scalar-ranking') : null
  };
}

const SQUARE_CHARTS = new Set([
  'roc-curve', 'confusion-matrix', 'radar-profile', 'sunburst-ring', 'chord-ribbon',
  'calibration-curve', 'nightingale-rose', 'ternary-simplex', 'hexbin-density',
  'violin-dist', 'histogram-kde', 'dendrogram-tree', 'word-weight', 'contour-matrix',
  'dependency-matrix', 'volcano-plot', 'spectrogram-grid', 'space-zoning',
  'orderbook-depth', 'efficient-frontier', 'marimekko', 'treemap', 'waffle-unit', 'funnel-stage'
]);
const STRIP_CHARTS = new Set([
  'horizon-band', 'sparkline-matrix', 'uptime-strip', 'audio-waveform', 'vital-ecg-strip', 'bullet-range', 'gauge-dial'
]);

function inferNaturalRole(chartType) {
  if (SQUARE_CHARTS.has(chartType)) return { role: 'companion-square', suggestedWidth: 340 };
  if (STRIP_CHARTS.has(chartType)) return { role: 'compact-strip', suggestedWidth: 680 };
  return { role: 'hero-wide', suggestedWidth: 690 };
}

export function recommendFromBrief(briefText, { withSchema = false, exclude = [] } = {}) {
  const raw = String(briefText || '').trim();
  if (!raw) throw new Error('Brief text must be non-empty');

  const coarse = raw
    .split(/(?:\r?\n|[。；;]|(?:\s*\d+[\.、\)])\s*)+/)
    .map(s => s.trim())
    .filter(s => s.length >= 3);
  const segments = [];
  for (const seg of coarse) {
    // Sub-split long comma-delimited multi-topic clauses so 8-10 topic briefs resolve in one call
    if (seg.length > 36 && /[，,]/.test(seg)) {
      const parts = seg.split(/[，,]+/).map(s => s.trim()).filter(s => s.length >= 4);
      segments.push(...(parts.length > 1 ? parts : [seg]));
    } else {
      segments.push(seg);
    }
  }
  const clauses = segments.length ? segments : [raw];

  const usedCharts = new Set((exclude || []).map(x => String(x).trim()));
  const plan = [];
  const routeEscalations = [];

  for (const clause of clauses) {
    const res = recommendForIntent(clause, 6);
    if (res.routeEscalation && !routeEscalations.some(r => r.id === res.routeEscalation.id)) {
      routeEscalations.push({ clause, ...res.routeEscalation });
    }
    // Pick highest-scoring unused chart; if top match is already used, cascade to next unused match or its secondary
    let chosen = null;
    for (const m of res.matches) {
      if (!usedCharts.has(m.chart)) { chosen = { ...m, pickedChart: m.chart }; break; }
      if (m.secondary && !usedCharts.has(m.secondary)) { chosen = { ...m, pickedChart: m.secondary, substitutedFrom: m.chart }; break; }
    }
    if (!chosen) continue;
    usedCharts.add(chosen.pickedChart);
    const geom = inferNaturalRole(chosen.pickedChart);
    const entry = {
      clause,
      shape: chosen.shape,
      family: chosen.family,
      chart: chosen.pickedChart,
      naturalRole: geom.role,
      suggestedWidth: geom.suggestedWidth,
      interaction: chosen.interaction,
      schemaCommand: `node scripts/render-chart.mjs --schema ${chosen.pickedChart}`,
      whyNotPlainBar: chosen.whyNotPlainBar
    };
    if (chosen.substitutedFrom) entry.dedupNote = `Substituted from already-used "${chosen.substitutedFrom}" to preserve chart diversity`;
    if (withSchema && CHART_SCHEMAS[chosen.pickedChart]) entry.schema = CHART_SCHEMAS[chosen.pickedChart];
    plan.push(entry);
  }

  const uniqueFamilies = [...new Set(plan.map(p => p.family))];
  const themeRec = recommendTheme(raw);
  return {
    clauseCount: clauses.length,
    plannedCount: plan.length,
    uniqueChartTypes: usedCharts.size,
    familiesCovered: uniqueFamilies,
    monotonySafe: plan.filter(p => p.chart === 'direct-bar').length <= 1,
    recommendedTheme: themeRec.recommended,
    themeRationale: themeRec.rationale,
    runnerUpTheme: themeRec.runnerUp?.id || null,
    routeEscalations,
    plan
  };
}

export function recommendForFamily(familyId) {
  const fid = String(familyId || '').trim().toUpperCase();
  const matches = Object.entries(SHAPE_RULES)
    .filter(([, rule]) => rule.family === fid)
    .map(([shape, rule]) => ({ shape, ...rule }));
  return { family: fid, count: matches.length, matches };
}

function parseArgs(argv) {
  const opts = { csv: null, shape: null, intent: null, brief: null, exclude: [], withSchema: false, family: null, shapes: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--shapes') { opts.shapes = true; continue; }
    if (a === '--with-schema') { opts.withSchema = true; continue; }
    if (a === '--csv' && argv[i + 1]) { opts.csv = resolve(argv[++i]); continue; }
    if (a === '--shape' && argv[i + 1]) { opts.shape = argv[++i]; continue; }
    if (a === '--intent' && argv[i + 1]) { opts.intent = argv[++i]; continue; }
    if (a === '--brief' && argv[i + 1]) { opts.brief = argv[++i]; continue; }
    if (a === '--exclude' && argv[i + 1]) { opts.exclude.push(...argv[++i].split(',').map(s => s.trim()).filter(Boolean)); continue; }
    if (a === '--family' && argv[i + 1]) { opts.family = argv[++i]; continue; }
  }
  return opts;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.csv && !opts.shape && !opts.intent && !opts.brief && !opts.family && !opts.shapes)) {
    console.log(`Usage:
  node scripts/recommend-charts.mjs --csv <data.csv>
  node scripts/recommend-charts.mjs --brief "<multi-section report brief>" [--with-schema] [--exclude a,b]
  node scripts/recommend-charts.mjs --intent "<analytical question>" [--exclude a,b]
  node scripts/recommend-charts.mjs --shape <data-shape-key>
  node scripts/recommend-charts.mjs --family <F01..F24>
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
  if (opts.brief) {
    console.log(JSON.stringify(recommendFromBrief(opts.brief, { withSchema: opts.withSchema, exclude: opts.exclude }), null, 2));
    process.exit(0);
  }
  if (opts.intent) {
    console.log(JSON.stringify(recommendForIntent(opts.intent, 5, { exclude: opts.exclude }), null, 2));
    process.exit(0);
  }
  if (opts.family) {
    console.log(JSON.stringify(recommendForFamily(opts.family), null, 2));
    process.exit(0);
  }
  const csvText = await readFile(opts.csv, 'utf8');
  console.log(JSON.stringify(recommendFromCsvText(csvText), null, 2));
}
