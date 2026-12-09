// Minimal runnable JSON spec templates for all 82 publication chart types in chart-craft.mjs.
// Every entry is verified by test-chart-craft.mjs to render a valid <svg> via renderChart(type, spec) without errors.
// Purpose: eliminate LLM "schema-fear laziness" (falling back to direct-bar because it fears guessing field names).

export const CHART_SCHEMAS = {
  'direct-bar': {
    type: 'direct-bar', title: '费用率排行', unit: '%', benchmark: { value: 25, label: '中位' },
    items: [{ label: '北京店', value: 41.1, role: 'risk', highlight: true }, { label: '上海店', value: 22.4 }, { label: '杭州店', value: 14.8 }]
  },
  'variance-split': {
    type: 'variance-split', title: '正负贡献拆分', unit: '万',
    gainers: [{ label: '华东大客', value: 31500 }, { label: '天猫旗舰', value: 10600 }],
    decliners: [{ label: '北区经销', value: -331 }, { label: '尾货渠道', value: -180 }]
  },
  'synced-trend': {
    type: 'synced-trend', title: '收入结构与毛利率', syncGroup: 'm', barUnit: '亿',
    categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    bars: [{ name: '经销', values: [10, 12, 14, 17] }, { name: '电商', values: [5, 6, 8, 10] }],
    rate: { name: '毛利率', values: [37.1, 37.3, 37.0, 37.4] }
  },
  'waterfall': {
    type: 'waterfall', title: '目标达成瀑布桥', unit: '亿',
    steps: [{ label: '基数', value: 100, kind: 'start' }, { label: '存量增', value: 25, kind: 'delta' }, { label: '流失', value: -8, kind: 'delta' }, { label: '合计', value: 117, kind: 'total' }],
    target: { value: 115, label: '目标' }
  },
  'heat-matrix': {
    type: 'heat-matrix', title: '参数敏感度矩阵', unit: '亿', mode: 'diverging',
    rows: ['低预算', '高预算'], cols: ['0家', '4家'], values: [[-1.2, 0.2], [0.5, 1.8]], highlight: [1, 1]
  },
  'deviation-bar': {
    type: 'deviation-bar', title: '利润率偏离均值', baseline: 45.4, unit: '%', deltaUnit: 'pp',
    categories: ['M1', 'M2', 'M3', 'M4'], values: [45.8, 45.4, 44.1, 46.0]
  },
  'small-multiples': {
    type: 'small-multiples', title: '分群增速轨迹', unit: '万', columns: 2,
    categories: ['Q1', 'Q2', 'Q3'],
    series: [{ name: '华东', values: [10, 14, 19] }, { name: '华南', values: [8, 10, 13] }]
  },
  'slopegraph': {
    type: 'slopegraph', title: '两年贡献率跃迁', leftTitle: '2025', rightTitle: '2026', unit: '%',
    items: [{ label: '团购', start: 46.2, end: 49.8, highlight: true }, { label: '抖音', start: 41.5, end: 36.9, role: 'risk' }]
  },
  'quadrant-bubble': {
    type: 'quadrant-bubble', title: '四象限效率诊断', xLabel: '费用率', yLabel: 'ROI', xUnit: '%', yUnit: '×',
    items: [{ label: '华东经销', x: 7.1, y: 6.8, size: 720 }, { label: '抖音精选', x: 18.6, y: 2.0, size: 650, role: 'risk' }]
  },
  'bullet-range': {
    type: 'bullet-range', title: '目标子弹区间', unit: '万',
    items: [{ label: '天猫店', actual: 1495, target: 1450, max: 1800 }, { label: '抖音店', actual: 760, target: 820, max: 1050 }]
  },
  'sankey-flow': {
    type: 'sankey-flow', title: '收入去向守恒流', unit: '万', stageLabels: ['来源', '总池', '去向'],
    nodes: [{ id: 'a', stage: 0, label: '电商' }, { id: 'b', stage: 0, label: '经销' }, { id: 'p', stage: 1, label: '总营收' }, { id: 'c', stage: 2, label: '成本' }, { id: 'r', stage: 2, label: '利润', role: 'positive' }],
    links: [{ source: 'a', target: 'p', value: 320 }, { source: 'b', target: 'p', value: 200 }, { source: 'p', target: 'c', value: 280 }, { source: 'p', target: 'r', value: 240 }]
  },
  'marimekko': {
    type: 'marimekko', title: '区域×品类梅克图', unit: '万', seriesNames: ['硬件', '服务'],
    columns: [{ label: '华东', segments: [170, 90] }, { label: '华南', segments: [80, 50] }]
  },
  'treemap': {
    type: 'treemap', title: '层级矩形树图', unit: '万',
    items: [{ label: '天猫', value: 1290, group: '电商' }, { label: '直营', value: 780, group: '线下' }, { label: '经销', value: 720, group: '线下' }]
  },
  'beeswarm-strip': {
    type: 'beeswarm-strip', title: '个体样本蜂群分布', unit: '%', threshold: { value: 18, label: '警戒线' },
    groups: [{ name: '经销', points: [6.2, 7.1, 8.2, 9.4] }, { name: '电商', points: [11.5, 14.2, 18.6, 19.4] }]
  },
  'ridgeline-dist': {
    type: 'ridgeline-dist', title: '山脊核密度分布', unit: '%', xMin: 25, xMax: 55,
    series: [{ name: '团购', samples: [46, 48, 49, 51] }, { name: '抖音', samples: [32, 34, 36, 38], role: 'risk' }]
  },
  'dumbbell-gap': {
    type: 'dumbbell-gap', title: '基期到实测哑铃图', unit: '%', startLabel: '2025', endLabel: '2026',
    items: [{ label: '团购', start: 46.2, end: 49.8 }, { label: '抖音', start: 41.5, end: 36.9 }]
  },
  'bump-rank': {
    type: 'bump-rank', title: '季度排名跃迁', periods: ['Q1', 'Q2', 'Q3', 'Q4'],
    series: [{ name: '天猫', ranks: [1, 1, 1, 1], highlight: true }, { name: '抖音', ranks: [3, 3, 2, 2], role: 'risk' }, { name: '直营', ranks: [2, 2, 3, 3] }]
  },
  'waffle-unit': {
    type: 'waffle-unit', title: '华夫饼单位方阵', unitMeaning: '1格=1%',
    segments: [{ label: '电商', value: 45 }, { label: '经销', value: 35 }, { label: '团购', value: 20 }]
  },
  'funnel-stage': {
    type: 'funnel-stage', title: '转化漏斗', unit: '万',
    stages: [{ label: '线索', value: 86 }, { label: '商机', value: 31 }, { label: '成交', value: 10 }, { label: '复购', value: 4 }]
  },
  'upset-sets': {
    type: 'upset-sets', title: '多条件风险交集', unit: '家',
    sets: ['高费率', '低转化', '负增长'],
    intersections: [{ sets: ['高费率'], count: 5 }, { sets: ['高费率', '低转化'], count: 4 }, { sets: ['高费率', '低转化', '负增长'], count: 2, highlight: true }]
  },
  'pareto-curve': {
    type: 'pareto-curve', title: '帕累托80/20归因', unit: '单',
    items: [{ label: '破损', value: 420 }, { label: '续航', value: 295 }, { label: '断连', value: 185 }, { label: '其余', value: 90 }]
  },
  'gantt-timeline': {
    type: 'gantt-timeline', title: '项目排期甘特图', today: 5,
    tasks: [{ label: '设计', start: 0, end: 4, progress: 1 }, { label: '研发', start: 3, end: 9, progress: 0.6 }, { label: '上线', start: 9, milestone: true }]
  },
  'calendar-heatmap': {
    type: 'calendar-heatmap', title: '日历热力图', unit: '次',
    days: [{ date: '2026-01-05', value: 8 }, { date: '2026-01-06', value: 14 }, { date: '2026-01-07', value: 5 }, { date: '2026-01-12', value: 18 }]
  },
  'fan-forecast': {
    type: 'fan-forecast', title: '扇形置信预测', unit: '亿',
    categories: ['Q1', 'Q2', 'Q3', 'Q4'], actual: [12, 13.5, null, null],
    forecast: [null, null, { median: 15, lo50: 14.4, hi50: 15.6, lo80: 13.9, hi80: 16.1, lo95: 13.4, hi95: 16.6 }, { median: 16.5, lo50: 15.5, hi50: 17.5, lo80: 14.8, hi80: 18.2, lo95: 14.0, hi95: 19.0 }]
  },
  'candlestick-ohlc': {
    type: 'candlestick-ohlc', title: '金融K线图', maPeriod: 3,
    candles: [{ date: '03-01', open: 100, high: 105, low: 99, close: 104, volume: 120 }, { date: '03-02', open: 104, high: 108, low: 102, close: 106, volume: 150 }, { date: '03-03', open: 106, high: 107, low: 101, close: 102, volume: 180 }]
  },
  'drawdown-underwater': {
    type: 'drawdown-underwater', title: '净值与水下回撤',
    categories: ['M1', 'M2', 'M3', 'M4', 'M5'], equity: [1.0, 1.08, 1.01, 1.05, 1.14], benchmark: [1.0, 1.03, 1.0, 1.02, 1.06]
  },
  'box-whisker': {
    type: 'box-whisker', title: '箱线分布图', unit: 'ms',
    groups: [{ name: '华东', samples: [18, 22, 25, 29, 48] }, { name: '海外', samples: [42, 50, 58, 72, 105], role: 'risk' }]
  },
  'forest-ci': {
    type: 'forest-ci', title: '实验效应森林图', unit: 'pp', nullValue: 0,
    items: [{ label: '新客组', estimate: 3.4, ciLow: 1.8, ciHigh: 5.0, weight: 30 }, { label: '汇总', estimate: 2.1, ciLow: 1.1, ciHigh: 3.1, pooled: true }]
  },
  'control-spc': {
    type: 'control-spc', title: 'SPC过程控制图', unit: '%', cl: 98.3, ucl: 99.1, lcl: 97.5,
    categories: ['B1', 'B2', 'B3', 'B4', 'B5'], values: [98.2, 98.5, 96.2, 98.4, 98.3]
  },
  'roc-curve': {
    type: 'roc-curve', title: 'ROC区分度曲线',
    models: [{ name: 'XGBoost', highlight: true, points: [[0, 0], [0.1, 0.8], [0.3, 0.94], [1, 1]] }, { name: 'LR', points: [[0, 0], [0.2, 0.65], [0.5, 0.85], [1, 1]] }]
  },
  'confusion-matrix': {
    type: 'confusion-matrix', title: '分类混淆矩阵', labels: ['正常', '异常'], matrix: [[92, 8], [5, 95]]
  },
  'lollipop-dot': {
    type: 'lollipop-dot', title: '棒棒糖排名图', unit: '分', benchmark: { value: 78, label: '均值' },
    items: [{ label: '韧性', value: 92, highlight: true }, { label: '留存', value: 84 }, { label: '周转', value: 64, role: 'risk' }]
  },
  'radar-profile': {
    type: 'radar-profile', title: '多维能力雷达', axes: ['性能', '安全', '成本', '生态', '易用'],
    series: [{ name: '本品', values: [92, 90, 76, 84, 88], highlight: true }, { name: '标杆', values: [80, 82, 85, 78, 79] }]
  },
  'parallel-coords': {
    type: 'parallel-coords', title: '多维平行坐标',
    dimensions: [{ key: 'rev', label: '营收' }, { key: 'roi', label: 'ROI' }, { key: 'nps', label: 'NPS' }],
    items: [{ label: '华东', values: { rev: 1200, roi: 6.4, nps: 72 }, highlight: true }, { label: '低效', values: { rev: 520, roi: 2.1, nps: 41 }, role: 'risk' }]
  },
  'butterfly-pyramid': {
    type: 'butterfly-pyramid', title: '双侧镜像金字塔', unit: '万', leftLabel: '2025', rightLabel: '2026',
    items: [{ label: '18-24', left: 18, right: 26 }, { label: '25-34', left: 46, right: 54 }, { label: '35+', left: 32, right: 30 }]
  },
  'sunburst-ring': {
    type: 'sunburst-ring', title: '双层旭日占比', unit: '亿', centerLabel: '总营收',
    groups: [{ name: '硬件', children: [{ label: '旗舰', value: 18 }, { label: '配件', value: 6 }] }, { name: 'SaaS', children: [{ label: '企业版', value: 10 }] }]
  },
  'chord-ribbon': {
    type: 'chord-ribbon', title: '双边流向弦图', unit: '万', nodes: ['华东', '华南', '华北'],
    links: [{ source: '华东', target: '华南', value: 420 }, { source: '华南', target: '华北', value: 240 }, { source: '华北', target: '华东', value: 190 }]
  },
  'horizon-band': {
    type: 'horizon-band', title: '紧凑地平线图', unit: '%', categories: ['01', '02', '03', '04', '05'],
    series: [{ name: '订单增速', values: [4, 12, 18, 15, 20] }, { name: '退货偏离', values: [-2, 4, 10, 3, -3] }]
  },
  'stream-area': {
    type: 'stream-area', title: '主题河流图', unit: '万', categories: ['Q1', 'Q2', 'Q3', 'Q4'],
    series: [{ name: '私域', values: [80, 110, 155, 210] }, { name: '搜索', values: [140, 150, 165, 175] }]
  },
  'gauge-dial': {
    type: 'gauge-dial', title: '精密仪表盘',
    gauges: [{ label: 'SLA', value: 99.6, min: 95, max: 100, target: 99.5, unit: '%' }, { label: '达成率', value: 86, min: 0, max: 100, target: 85, unit: '%' }]
  },
  'scatter-regression': {
    type: 'scatter-regression', title: '散点线性回归', xLabel: '研发占比', yLabel: '毛利率', xUnit: '%', yUnit: '%',
    points: [{ label: 'A', x: 4, y: 31 }, { label: 'B', x: 8, y: 40 }, { label: 'C', x: 12, y: 48 }]
  },
  'violin-dist': {
    type: 'violin-dist', title: '小提琴核密度', unit: 'ms',
    groups: [{ name: 'V1', samples: [42, 50, 58, 72, 80] }, { name: 'V2', samples: [24, 29, 33, 38, 42], role: 'positive' }]
  },
  'histogram-kde': {
    type: 'histogram-kde', title: '直方图+KDE', unit: '元', bins: 6,
    samples: [82, 92, 98, 105, 112, 118, 124, 136, 158]
  },
  'hexbin-density': {
    type: 'hexbin-density', title: '六边形蜂窝密度', xLabel: '活跃天', yLabel: '客单价',
    points: [{ x: 10, y: 20 }, { x: 12, y: 24 }, { x: 40, y: 60 }, { x: 45, y: 65 }, { x: 80, y: 30 }]
  },
  'ternary-simplex': {
    type: 'ternary-simplex', title: '三元配比相图', axes: ['光伏', '风电', '储能'],
    items: [{ label: '青海', a: 55, b: 30, c: 15, highlight: true }, { label: '内蒙', a: 25, b: 60, c: 15 }]
  },
  'connected-scatter': {
    type: 'connected-scatter', title: '时间连接散点', xLabel: '复购率', yLabel: '客单价', xUnit: '%', yUnit: '元',
    points: [{ label: '2023', x: 30, y: 190 }, { label: '2024', x: 38, y: 225 }, { label: '2025', x: 46, y: 260 }]
  },
  'step-survival': {
    type: 'step-survival', title: '阶梯留存曲线', xUnit: '月',
    cohorts: [{ name: '年付', highlight: true, points: [[0, 100], [6, 90], [12, 83]] }, { name: '月付', role: 'risk', points: [[0, 100], [6, 42], [12, 28]] }]
  },
  'tornado-sensitivity': {
    type: 'tornado-sensitivity', title: '龙卷风敏感度', unit: '亿', baseline: 12,
    factors: [{ label: '毛利率', low: 9.2, high: 15.1 }, { label: '增速', low: 10.1, high: 14.2 }]
  },
  'calibration-curve': {
    type: 'calibration-curve', title: '概率校准曲线',
    models: [{ name: '校准后', highlight: true, points: [[0.1, 0.11], [0.5, 0.51], [0.9, 0.89]] }]
  },
  'nightingale-rose': {
    type: 'nightingale-rose', title: '南丁格尔玫瑰', unit: '万',
    items: [{ label: 'Q1', value: 42 }, { label: 'Q2', value: 64 }, { label: 'Q3', value: 78 }, { label: 'Q4', value: 92, highlight: true }]
  },
  'tile-grid-map': {
    type: 'tile-grid-map', title: '地理瓦片卡托图', unit: '%', mode: 'diverging',
    tiles: [{ code: '京', col: 1, row: 0, value: 14.5 }, { code: '沪', col: 2, row: 1, value: 21.4 }, { code: '粤', col: 1, row: 2, value: 17.5 }]
  },
  'geo-flow-map': {
    type: 'geo-flow-map', title: '地理枢纽流向', unit: '万吨',
    nodes: [{ id: 'bj', label: '北京', lon: 116.4, lat: 39.9, value: 420 }, { id: 'sh', label: '上海', lon: 121.5, lat: 31.2, value: 680 }],
    flows: [{ source: 'sh', target: 'bj', value: 240 }]
  },
  'arc-network': {
    type: 'arc-network', title: '线性弧线网络', unit: 'k次',
    nodes: [{ id: 'gw', label: '网关', group: 'A' }, { id: 'ord', label: '订单', group: 'B' }, { id: 'pay', label: '支付', group: 'B' }],
    links: [{ source: 'gw', target: 'ord', value: 88 }, { source: 'ord', target: 'pay', value: 76 }]
  },
  'dendrogram-tree': {
    type: 'dendrogram-tree', title: '层次谱系树',
    root: { label: '全量', children: [{ label: '高价值', children: [{ label: '核心大客' }, { label: '高频复购' }] }, { label: '预警', role: 'risk' }] }
  },
  'icicle-flame': {
    type: 'icicle-flame', title: '性能火焰剖析图', unit: 'ms',
    root: { label: 'checkout', value: 480, children: [{ label: 'auth', value: 80 }, { label: 'pricing', value: 240 }, { label: 'db', value: 160 }] }
  },
  'word-weight': {
    type: 'word-weight', title: '无重叠词频权重', unit: '次',
    words: [{ text: '续航持久', weight: 96, role: 'positive' }, { text: '物流延迟', weight: 78, role: 'risk' }, { text: '轻量化', weight: 64 }]
  },
  'topic-timeline': {
    type: 'topic-timeline', title: '主题演化时间带', unit: '篇', periods: ['01', '02', '03', '04'],
    topics: [{ name: 'AI智能体', values: [40, 85, 140, 210], role: 'positive' }, { name: '价格争议', values: [20, 35, 110, 45], role: 'risk' }]
  },
  'sparkline-matrix': {
    type: 'sparkline-matrix', title: '嵌入式迷你趋势表',
    rows: [{ label: 'MAU', values: [124, 136, 151, 178], unit: '万' }, { label: '退货率', values: [3.1, 3.8, 4.6, 5.1], unit: '%', role: 'risk' }]
  },
  'uptime-strip': {
    type: 'uptime-strip', title: '服务可用性状态条',
    services: [{ name: '支付网关', statuses: ['ok', 'ok', 'ok', 'ok', 'ok', 'ok'] }, { name: '搜索引擎', statuses: ['ok', 'warn', 'down', 'ok', 'ok', 'ok'] }]
  },
  'contour-matrix': {
    type: 'contour-matrix', title: '二维标量场等值网格', unit: '%', threshold: 90,
    xLabels: ['180°', '220°', '260°'], yLabels: ['1bar', '2bar', '3bar'],
    grid: [[78, 86, 80], [84, 95, 88], [76, 84, 79]]
  },
  'sequence-diagram': {
    type: 'sequence-diagram', title: 'UML时序交互图', actors: ['Client', 'Gateway', 'PayCore'],
    messages: [{ from: 'Client', to: 'Gateway', label: 'POST /pay' }, { from: 'Gateway', to: 'PayCore', label: 'authorize' }, { from: 'PayCore', to: 'Gateway', label: '200 OK', kind: 'return' }]
  },
  'dependency-matrix': {
    type: 'dependency-matrix', title: '模块依赖矩阵', modules: ['API', 'Order', 'Pay'],
    matrix: [[0, 3, 0], [0, 0, 4], [0, 2, 0]]
  },
  'volcano-plot': {
    type: 'volcano-plot', title: '差异表达火山图',
    points: [{ label: 'TP53', log2fc: 2.6, negLog10p: 4.2, highlight: true }, { label: 'BRCA1', log2fc: -2.2, negLog10p: 3.5, highlight: true }, { label: 'G1', log2fc: 0.3, negLog10p: 0.8 }]
  },
  'manhattan-plot': {
    type: 'manhattan-plot', title: 'GWAS曼哈顿图', threshold: 7.3,
    points: [{ chr: 'C1', pos: 10, negLog10p: 2.1 }, { chr: 'C2', pos: 20, negLog10p: 8.6, label: 'rs201' }, { chr: 'C3', pos: 15, negLog10p: 3.2 }]
  },
  'genome-tracks': {
    type: 'genome-tracks', title: '基因组多轨道注释', region: { start: 0, end: 1000, label: 'chr17' },
    coverage: [12, 45, 78, 30, 86, 40], exons: [{ start: 100, end: 300 }, { start: 600, end: 850 }], variants: [{ pos: 720, label: 'R273C', role: 'risk' }]
  },
  'audio-waveform': {
    type: 'audio-waveform', title: '音频包络波形', duration: '00:10',
    amplitudes: [0.1, 0.3, 0.7, 0.95, 0.6, 0.25, 0.4, 0.15], highlightRange: [2, 4, '峰值']
  },
  'spectrogram-grid': {
    type: 'spectrogram-grid', title: '时频声谱图', freqLabels: ['4kHz', '1kHz', '250Hz'], timeLabels: ['0s', '2s', '4s'],
    matrix: [[20, 48, 30], [42, 92, 58], [38, 54, 36]]
  },
  'vital-ecg-strip': {
    type: 'vital-ecg-strip', title: '心电生理波形带', leadLabel: 'Lead II', bpm: 72,
    samples: [0, 0.1, 0, -0.15, 1.15, -0.35, 0, 0.24, 0, 0]
  },
  'clinical-range': {
    type: 'clinical-range', title: '临床检验参考区间',
    tests: [{ label: '空腹血糖', value: 6.8, refLow: 3.9, refHigh: 6.1, unit: ' mmol/L' }, { label: '血红蛋白', value: 142, refLow: 130, refHigh: 175, unit: ' g/L' }]
  },
  'tolerance-stack': {
    type: 'tolerance-stack', title: '工程公差链堆叠', unit: 'mm', allowedTol: 0.35,
    parts: [{ label: '基座A', nominal: 40, tol: 0.12 }, { label: '衬套B', nominal: 12, tol: 0.08 }, { label: '压板C', nominal: 8, tol: 0.14 }]
  },
  'bom-explosion': {
    type: 'bom-explosion', title: '工程BOM成本分解', unit: '元',
    items: [{ label: '整机总成', level: 0, value: 1480 }, { label: '电控模组', level: 1, value: 680 }, { label: '主控PCB', level: 2, qty: 1, value: 320, role: 'risk' }]
  },
  'floor-stack': {
    type: 'floor-stack', title: '建筑楼层功能堆叠', unit: 'm²',
    floors: [{ level: 'F2', elevation: '+8m', zones: [{ name: '办公', area: 800 }, { name: '会议', area: 400 }] }, { level: 'B1', elevation: '-4m', zones: [{ name: '车库', area: 1200 }] }]
  },
  'space-zoning': {
    type: 'space-zoning', title: '建筑空间面积配比', unit: 'm²',
    zones: [{ label: '办公区', area: 480 }, { label: '实验室', area: 260 }, { label: '展厅', area: 140 }]
  },
  'orderbook-depth': {
    type: 'orderbook-depth', title: '盘口买卖深度',
    bids: [{ price: 99.8, size: 120 }, { price: 99.4, size: 260 }],
    asks: [{ price: 100.1, size: 110 }, { price: 100.5, size: 290 }]
  },
  'efficient-frontier': {
    type: 'efficient-frontier', title: '马科维茨有效前沿',
    frontier: [[6, 5.2], [12, 10.8], [20, 14.2]],
    portfolios: [{ label: '最优夏普', risk: 12, ret: 10.8, highlight: true }, { label: '高波动', risk: 20, ret: 13.5, role: 'risk' }]
  },
  'trace-waterfall': {
    type: 'trace-waterfall', title: '分布式链路瀑布', unit: 'ms',
    spans: [{ label: 'GET /report', depth: 0, start: 0, duration: 320 }, { label: 'redis.get', depth: 1, start: 40, duration: 20, error: true }, { label: 'pg.query', depth: 1, start: 64, duration: 160 }]
  },
  'wardley-map': {
    type: 'wardley-map', title: 'Wardley演进地图',
    nodes: [{ id: 'u', label: '报告产品', evolution: 60, visibility: 90 }, { id: 'ai', label: '智能路由', evolution: 28, visibility: 65, evolveTo: 58 }, { id: 'cld', label: '云算力', evolution: 90, visibility: 20 }],
    links: [{ source: 'u', target: 'ai' }, { source: 'ai', target: 'cld' }]
  },
  'ishikawa-fishbone': {
    type: 'ishikawa-fishbone', title: '鱼骨根因分析', effect: '交付延期',
    categories: [{ name: '人员', causes: ['瓶颈', '交接'] }, { name: '流程', causes: ['变更', '门禁'] }, { name: '技术', causes: ['耦合'] }, { name: '数据', causes: ['口径'] }]
  },
  'shap-beeswarm': {
    type: 'shap-beeswarm', title: 'SHAP特征贡献',
    features: [{ name: '逾期次数', points: [{ shap: 0.42, featNorm: 0.9 }, { shap: -0.2, featNorm: 0.1 }] }, { name: '存续月数', points: [{ shap: -0.28, featNorm: 0.9 }, { shap: 0.18, featNorm: 0.1 }] }]
  },
  'cycle-plot': {
    type: 'cycle-plot', title: '季节周期子序列', unit: '亿',
    cycles: [{ label: 'Q1', values: [8.2, 8.8, 9.4] }, { label: 'Q2', values: [11.0, 11.8, 12.6] }, { label: 'Q4', values: [16.5, 17.8, 19.2] }]
  },
  'exploded-layers': {
    type: 'exploded-layers', title: '等距分层爆炸图',
    layers: [{ label: '盖板玻璃', spec: '0.8mm' }, { label: '柔性OLED', spec: '0.4mm', highlight: true }, { label: '电芯层', spec: '4.2mm' }, { label: '铝底壳', spec: '2.0mm' }]
  },
  'cutaway-layers': {
    type: 'cutaway-layers', title: '同心层状剖切图', unit: 'mm',
    shells: [{ label: '外护套', thickness: 6 }, { label: '钢丝铠装', thickness: 5 }, { label: '光纤核心', thickness: 5, role: 'risk' }]
  }
};

export function getChartSchema(type) {
  if (type === 'all') return CHART_SCHEMAS;
  const schema = CHART_SCHEMAS[type];
  if (!schema) {
    throw new Error(`No schema found for "${type}". Available (${Object.keys(CHART_SCHEMAS).length}): ${Object.keys(CHART_SCHEMAS).join(', ')}`);
  }
  return schema;
}
