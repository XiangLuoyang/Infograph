// Single-source-of-truth interactive HTML shell for compiled ProcessIR flowcharts.
// Delivers authentic per-world materiality across all 10 Iconic Visual Worlds + 5 legacy themes,
// 4 genuinely distinct layout spines (sidebar-inspector, dossier-grid, cockpit-stage, editorial-scroll),
// auto-computed KPIs, theme-synced single legend, role filters, path inspector, clean SVG export,
// and a native mobile Step-Flow view (DP03 compliant). Zero external dependencies.

import { compileFlowchart, escXml } from './flowchart-compiler.mjs';

export const VALID_LAYOUTS = new Set([
  'auto',
  'sidebar-inspector',
  'dossier-grid',
  'cockpit-stage',
  'editorial-scroll'
]);

function escHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJsonForScript(obj) {
  return JSON.stringify(obj).replace(/<\//g, '<\\/');
}

// Per-world materiality tokens so every visual world keeps its authentic paper/dark/instrument/blueprint DNA
function getWorldShellDNA(theme) {
  const id = theme.id;
  const isDark = theme.mode === 'dark' || id === 'linear-obsidian' || id === 'feltron-nocturne';

  const presets = {
    'ft-editorial': {
      defaultLayout: 'editorial-scroll',
      pageBg: '#F5E1CE',
      cardBg: '#FFF1E5',
      surfaceBg: '#FFF8F2',
      viewportBg: '#F9E8D8',
      radius: '0px',
      btnRadius: '2px',
      shadow: 'none',
      headerRule: 'double',
      topStripeColor: '#990F3D',
      topStripeHeight: '4px',
      patternCss: 'none',
      chipRadius: '2px'
    },
    'editorial-print': {
      defaultLayout: 'editorial-scroll',
      pageBg: '#EDE5D8',
      cardBg: '#F6F2EA',
      surfaceBg: '#FFFDF9',
      viewportBg: '#EFE8DC',
      radius: '2px',
      btnRadius: '3px',
      shadow: 'none',
      headerRule: 'double',
      topStripeColor: '#C4452B',
      topStripeHeight: '3px',
      patternCss: 'none',
      chipRadius: '3px'
    },
    'imhof-atlas': {
      defaultLayout: 'editorial-scroll',
      pageBg: '#E7DFCE',
      cardBg: '#F4EFE4',
      surfaceBg: '#FAF6EE',
      viewportBg: '#EDE6D7',
      radius: '2px',
      btnRadius: '3px',
      shadow: 'none',
      headerRule: 'double',
      topStripeColor: '#2B5166',
      topStripeHeight: '3px',
      patternCss: 'none',
      chipRadius: '3px'
    },
    'pandemic-ledger': {
      defaultLayout: 'editorial-scroll',
      pageBg: '#EBE8E2',
      cardBg: '#F7F6F3',
      surfaceBg: '#FFFFFF',
      viewportBg: '#EFECE6',
      radius: '0px',
      btnRadius: '2px',
      shadow: 'none',
      headerRule: 'double',
      topStripeColor: '#C42026',
      topStripeHeight: '5px',
      patternCss: 'none',
      chipRadius: '2px'
    },
    'scmp-cutaway': {
      defaultLayout: 'editorial-scroll',
      pageBg: '#E8E3D8',
      cardBg: '#F4F1EA',
      surfaceBg: '#FAF8F3',
      viewportBg: '#ECE7DC',
      radius: '2px',
      btnRadius: '3px',
      shadow: 'none',
      headerRule: 'single',
      topStripeColor: '#1E4E68',
      topStripeHeight: '4px',
      patternCss: 'none',
      chipRadius: '3px'
    },
    'swiss-blueprint': {
      defaultLayout: 'dossier-grid',
      pageBg: '#E1E9F2',
      cardBg: '#F3F5F7',
      surfaceBg: '#FFFFFF',
      viewportBg: '#E8EFF6',
      radius: '0px',
      btnRadius: '2px',
      shadow: 'none',
      headerRule: 'blueprint',
      topStripeColor: '#1D4E89',
      topStripeHeight: '4px',
      patternCss: 'linear-gradient(rgba(29, 78, 137, 0.055) 1px, transparent 1px) 0 0 / 24px 24px, linear-gradient(90deg, rgba(29, 78, 137, 0.055) 1px, transparent 1px) 0 0 / 24px 24px',
      chipRadius: '2px'
    },
    'tufte-unigrid': {
      defaultLayout: 'dossier-grid',
      pageBg: '#F1EDE3',
      cardBg: '#FAF8F2',
      surfaceBg: '#FFFFFF',
      viewportBg: '#F4F1E8',
      radius: '0px',
      btnRadius: '2px',
      shadow: 'none',
      headerRule: 'hairline',
      topStripeColor: '#111111',
      topStripeHeight: '2px',
      patternCss: 'none',
      chipRadius: '2px'
    },
    'nature-plate': {
      defaultLayout: 'dossier-grid',
      pageBg: '#ECEFF3',
      cardBg: '#FFFFFF',
      surfaceBg: '#F7F9FB',
      viewportBg: '#F2F5F8',
      radius: '0px',
      btnRadius: '2px',
      shadow: 'none',
      headerRule: 'hairline',
      topStripeColor: '#0072B2',
      topStripeHeight: '3px',
      patternCss: 'none',
      chipRadius: '2px'
    },
    'feltron-nocturne': {
      defaultLayout: 'cockpit-stage',
      pageBg: '#07090C',
      cardBg: '#0D0F12',
      surfaceBg: '#141820',
      viewportBg: '#090B0F',
      radius: '2px',
      btnRadius: '3px',
      shadow: '0 20px 50px rgba(0, 0, 0, 0.55)',
      headerRule: 'cockpit',
      topStripeColor: '#FF5A1F',
      topStripeHeight: '3px',
      patternCss: 'radial-gradient(rgba(255, 255, 255, 0.05) 1px, transparent 1px) 0 0 / 20px 20px',
      chipRadius: '3px'
    },
    'linear-obsidian': {
      defaultLayout: 'cockpit-stage',
      pageBg: '#06080D',
      cardBg: '#0B0E14',
      surfaceBg: '#131823',
      viewportBg: '#080B10',
      radius: '8px',
      btnRadius: '6px',
      shadow: '0 22px 54px rgba(0, 0, 0, 0.6)',
      headerRule: 'cockpit',
      topStripeColor: '#7DD3FC',
      topStripeHeight: '2px',
      patternCss: 'radial-gradient(rgba(125, 211, 252, 0.06) 1px, transparent 1px) 0 0 / 22px 22px',
      chipRadius: '999px'
    },
    'vercel-alabaster': {
      defaultLayout: 'cockpit-stage',
      pageBg: '#F2F3F5',
      cardBg: '#FAFAFB',
      surfaceBg: '#FFFFFF',
      viewportBg: '#F4F5F7',
      radius: '8px',
      btnRadius: '6px',
      shadow: '0 12px 32px rgba(17, 24, 39, 0.05)',
      headerRule: 'single',
      topStripeColor: '#111827',
      topStripeHeight: '2px',
      patternCss: 'none',
      chipRadius: '999px'
    },
    'braun-instrument': {
      defaultLayout: 'sidebar-inspector',
      pageBg: '#DFDDD5',
      cardBg: '#ECEAE4',
      surfaceBg: '#F6F5F0',
      viewportBg: '#E5E3DB',
      radius: '3px',
      btnRadius: '3px',
      shadow: 'none',
      headerRule: 'instrument',
      topStripeColor: '#AD340C',
      topStripeHeight: '4px',
      patternCss: 'radial-gradient(rgba(26, 26, 24, 0.065) 1px, transparent 1px) 0 0 / 18px 18px',
      chipRadius: '3px'
    },
    'data-humanism': {
      defaultLayout: 'sidebar-inspector',
      pageBg: '#F2EBE0',
      cardBg: '#FBF7F0',
      surfaceBg: '#FFFDF9',
      viewportBg: '#F5EFE5',
      radius: '10px',
      btnRadius: '8px',
      shadow: '0 14px 36px rgba(36, 32, 38, 0.06)',
      headerRule: 'single',
      topStripeColor: '#5C4B73',
      topStripeHeight: '4px',
      patternCss: 'none',
      chipRadius: '999px'
    },
    'beck-transit': {
      defaultLayout: 'sidebar-inspector',
      pageBg: '#ECECE8',
      cardBg: '#FFFFFF',
      surfaceBg: '#F7F7F5',
      viewportBg: '#F0F1EE',
      radius: '10px',
      btnRadius: '8px',
      shadow: '0 16px 40px rgba(17, 17, 17, 0.07)',
      headerRule: 'transit',
      topStripeColor: '#0046A8',
      topStripeHeight: '6px',
      patternCss: 'none',
      chipRadius: '999px'
    },
    'vignelli-transit': {
      defaultLayout: 'sidebar-inspector',
      pageBg: '#E9EAE5',
      cardBg: '#FFFFFF',
      surfaceBg: '#F4F5F1',
      viewportBg: '#EEEEE9',
      radius: '10px',
      btnRadius: '8px',
      shadow: '0 16px 40px rgba(20, 26, 24, 0.07)',
      headerRule: 'transit',
      topStripeColor: '#0F766E',
      topStripeHeight: '6px',
      patternCss: 'none',
      chipRadius: '999px'
    }
  };

  return presets[id] || {
    defaultLayout: isDark ? 'cockpit-stage' : 'editorial-scroll',
    pageBg: isDark ? '#07090C' : '#EFECE6',
    cardBg: theme.canvas.bg,
    surfaceBg: theme.node.fill,
    viewportBg: isDark ? '#0A0D12' : '#F4F2ED',
    radius: `${Math.min(10, theme.node.radius ?? 4)}px`,
    btnRadius: '4px',
    shadow: isDark ? '0 18px 46px rgba(0, 0, 0, 0.45)' : 'none',
    headerRule: 'single',
    topStripeColor: theme.edge.roles.primary.stroke,
    topStripeHeight: '4px',
    patternCss: 'none',
    chipRadius: '999px'
  };
}

function resolveLayout(requestedLayout, dna) {
  const norm = String(requestedLayout || 'auto').trim().toLowerCase();
  if (norm !== 'auto' && VALID_LAYOUTS.has(norm)) return norm;
  return dna.defaultLayout || 'editorial-scroll';
}

function buildLegendData(compiled) {
  const { nodes, edges, theme: t } = compiled;
  const nodeItems = [];
  const hasType = (tp) => nodes.some(n => n.type === tp);
  const hasNormalEnd = nodes.some(n => n.type === 'end' && n.status !== 'alert');
  const hasAlertEnd = nodes.some(n => n.type === 'end' && n.status === 'alert');
  const hasStepStatus = (st) => nodes.some(n => (n.type === 'step' || n.type === 'metric' || n.type === 'artifact') && (n.status || 'normal') === st);

  if (hasType('start')) {
    nodeItems.push({ key: 'start', label: '开始', kind: 'pill', fill: t.node.startFill, stroke: t.node.startStroke });
  }
  if (hasNormalEnd) {
    nodeItems.push({ key: 'end', label: hasAlertEnd ? '正常闭环' : '结束', kind: 'pill', fill: t.node.endFill, stroke: t.node.endStroke });
  }
  if (hasAlertEnd) {
    nodeItems.push({ key: 'end-alert', label: '驳回 / 终止', kind: 'pill', fill: t.status.alert.dot, stroke: t.status.alert.dot });
  }
  const g = compiled.grammar || { nodeStyle: t.nodeStyle || 'editorial' };
  const decisionKindMap = {
    transit: 'chamfer',
    obsidian: 'chamfer',
    swiss: 'hex',
    editorial: 'editorial-decision',
    instrument: 'instrument-decision',
    sketch: 'sketch-decision'
  };
  if (hasType('decision') || hasType('gateway')) {
    nodeItems.push({
      key: 'decision',
      label: '判断关口',
      kind: decisionKindMap[g.nodeStyle] || 'decision',
      fill: t.node.decisionFill,
      stroke: t.node.decisionStroke
    });
  }
  if (hasStepStatus('normal') || hasStepStatus('watch')) {
    nodeItems.push({ key: 'step', label: '处理步骤', kind: 'rect', fill: t.node.fill, stroke: t.node.stroke, dot: t.edge.roles.primary.stroke });
  }
  if (hasStepStatus('done')) {
    nodeItems.push({ key: 'done', label: '正向完成', kind: 'rect', fill: t.node.fill, stroke: t.status.done.dot, dot: t.status.done.dot });
  }
  if (hasStepStatus('alert')) {
    nodeItems.push({ key: 'alert', label: '异常 / 拒绝', kind: 'rect', fill: t.node.fill, stroke: t.status.alert.dot, dot: t.status.alert.dot });
  }
  if (hasType('milestone')) {
    nodeItems.push({ key: 'milestone', label: '里程碑', kind: 'rect', fill: t.node.milestoneFill, stroke: t.node.milestoneStroke });
  }

  const roleLabels = {
    primary: '主干流程',
    handoff: '跨部门交接',
    branch: '条件分支',
    return: '驳回 / 回退回路',
    async: '异步通知'
  };
  const usedRoles = [...new Set(edges.map(e => e.role))];
  const edgeItems = usedRoles
    .filter(r => t.edge.roles[r])
    .map(r => ({
      key: r,
      label: roleLabels[r] || r,
      stroke: t.edge.roles[r].stroke,
      width: Math.min(3, t.edge.roles[r].width),
      dash: t.edge.roles[r].dash || ''
    }));

  return { nodeItems, edgeItems };
}

function renderLegendSwatchSvg(item) {
  if (item.kind === 'pill') {
    return `<svg class="lg-swatch" width="28" height="15" viewBox="0 0 28 15" aria-hidden="true"><rect x="1" y="2" width="26" height="11" rx="5.5" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.4"/></svg>`;
  }
  if (item.kind === 'chamfer') {
    return `<svg class="lg-swatch" width="28" height="15" viewBox="0 0 28 15" aria-hidden="true"><polygon points="4.5,1.5 23.5,1.5 26.5,4.5 26.5,10.5 23.5,13.5 4.5,13.5 1.5,10.5 1.5,4.5" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.5"/><polygon points="8.5,4.5 11.5,7.5 8.5,10.5 5.5,7.5" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.3"/></svg>`;
  }
  if (item.kind === 'hex') {
    return `<svg class="lg-swatch" width="28" height="15" viewBox="0 0 28 15" aria-hidden="true"><polygon points="6,1.5 22,1.5 27,7.5 22,13.5 6,13.5 1,7.5" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.5"/></svg>`;
  }
  if (item.kind === 'editorial-decision') {
    return `<svg class="lg-swatch" width="28" height="15" viewBox="0 0 28 15" aria-hidden="true"><rect x="1" y="2.5" width="26" height="11" fill="${escXml(item.fill)}"/><line x1="1" y1="2.5" x2="27" y2="2.5" stroke="${escXml(item.stroke)}" stroke-width="1.8"/><line x1="1" y1="13.5" x2="27" y2="13.5" stroke="${escXml(item.stroke)}" stroke-width="1.1"/><polygon points="14,0.5 17,3.5 14,6.5 11,3.5" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.2"/></svg>`;
  }
  if (item.kind === 'instrument-decision') {
    return `<svg class="lg-swatch" width="28" height="15" viewBox="0 0 28 15" aria-hidden="true"><polygon points="4,1.5 24,1.5 26.5,4 26.5,11 24,13.5 4,13.5 1.5,11 1.5,4" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.4"/><rect x="5" y="3.5" width="5" height="8" rx="2.5" fill="none" stroke="${escXml(item.stroke)}" stroke-width="1"/><circle cx="7.5" cy="5.8" r="1.6" fill="${escXml(item.stroke)}"/></svg>`;
  }
  if (item.kind === 'sketch-decision') {
    return `<svg class="lg-swatch" width="28" height="15" viewBox="0 0 28 15" aria-hidden="true"><rect x="2" y="2" width="24" height="11" rx="5.5" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.4"/><rect x="4" y="4" width="20" height="7" rx="3.5" fill="none" stroke="${escXml(item.stroke)}" stroke-width="0.8" stroke-dasharray="2.5 2"/></svg>`;
  }
  if (item.kind === 'decision') {
    return `<svg class="lg-swatch" width="28" height="15" viewBox="0 0 28 15" aria-hidden="true"><rect x="1.5" y="1.5" width="25" height="12" rx="2" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.4"/><polygon points="20.5,4.2 23.8,7.5 20.5,10.8 17.2,7.5" fill="none" stroke="${escXml(item.stroke)}" stroke-width="1.3"/></svg>`;
  }
  return `<svg class="lg-swatch" width="28" height="15" viewBox="0 0 28 15" aria-hidden="true"><rect x="1.5" y="1.5" width="25" height="12" rx="2.5" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.5"/>${item.dot ? `<circle cx="7.5" cy="7.5" r="2.6" fill="${escXml(item.fill)}" stroke="${escXml(item.dot)}" stroke-width="1.5"/>` : ''}</svg>`;
}

function renderLegendEdgeSvg(item) {
  const dash = item.dash ? ` stroke-dasharray="${escXml(item.dash)}"` : '';
  return `<svg class="lg-swatch" width="30" height="14" viewBox="0 0 30 14" aria-hidden="true"><line x1="2" y1="7" x2="23" y2="7" stroke="${escXml(item.stroke)}" stroke-width="${item.width}" stroke-linecap="round"${dash}/><path d="M 20 3.5 L 27 7 L 20 10.5 Z" fill="${escXml(item.stroke)}"/></svg>`;
}

function buildMetrics(compiled, ir) {
  const nodes = compiled.nodes;
  const edges = compiled.edges;
  const lanes = compiled.lanes;
  const decisionCount = nodes.filter(n => n.type === 'decision' || n.type === 'gateway').length;
  const returnCount = edges.filter(e => e.role === 'return' || e.feedback).length;
  const stageCount = new Set(nodes.map(n => n.stage)).size;

  const customKpis = Array.isArray(ir.meta?.kpis) ? ir.meta.kpis.slice(0, 2) : [];
  const autoKpis = [
    {
      label: lanes.length ? 'ROLES / GATES' : 'STAGES / GATES',
      value: lanes.length ? `${lanes.length} / ${decisionCount}` : `${stageCount} / ${decisionCount}`,
      detail: lanes.length
        ? `${lanes.map(l => l.label).join('、')}；共 ${decisionCount} 个判断关口。`
        : `共 ${stageCount} 个阶段、${decisionCount} 个判断关口。`,
      tone: 'accent'
    },
    {
      label: 'NODES / EDGES',
      value: `${nodes.length} / ${edges.length}`,
      detail: `${nodes.length} 个流程节点，${edges.length} 条语义连接${returnCount ? `，含 ${returnCount} 条回退回路` : ''}。`,
      tone: 'normal'
    },
    {
      label: 'STAGES / LAYOUT',
      value: compiled.bands?.length > 1
        ? `${stageCount} · ${compiled.bands.length} ACTS`
        : `${stageCount} · ${compiled.canvas.direction}`,
      detail: compiled.canvas.direction === 'DOWN'
        ? '纵向泳道布局，桌面端单屏宽度直读，移动端自动切换步骤卡片视图。'
        : compiled.canvas.direction === 'RIGHT-WRAP'
          ? `横向分幕折行泳道（共 ${compiled.bands?.length || 1} 幕），每幕从左到右一屏直读，幕间自动折行衔接。`
          : '横向分层布局，支持缩放、适应宽度与节点链路高亮。',
      tone: 'normal'
    },
    {
      label: 'RETURN LOOPS',
      value: String(returnCount),
      detail: returnCount > 0
        ? `共 ${returnCount} 条回退/补充回路，已独立走外围轨道避免穿刺主干。`
        : '全流程无回退闭环，均为前向推进。',
      tone: returnCount > 0 ? 'warn' : 'positive'
    }
  ];

  return [...customKpis, ...autoKpis].slice(0, 4);
}

export function renderFlowchartHtml(ir, options = {}) {
  const themes = options.themes;
  const themeId = options.theme || ir.meta?.theme || 'beck-transit';
  const direction = options.direction ?? ir.meta?.direction ?? 'AUTO';
  const previewTheme = (themes && themes[themeId]) || { id: themeId, mode: 'light', canvas: { bg: '#FFFFFF' }, node: { fill: '#FFFFFF', radius: 4 }, edge: { roles: { primary: { stroke: '#111111' } } } };
  const previewDna = getWorldShellDNA(previewTheme);
  const resolvedLayout = resolveLayout(options.layout ?? ir.meta?.layout ?? 'auto', previewDna);
  const compact = options.compact !== undefined
    ? Boolean(options.compact)
    : Boolean(ir.meta?.compact ?? (resolvedLayout === 'sidebar-inspector' || resolvedLayout === 'cockpit-stage'));

  const connector = options.connector ?? ir.meta?.connector ?? 'auto';
  const maxStagesPerBand = options.maxStagesPerBand ?? ir.meta?.maxStagesPerBand;
  const showEmptyLanes = options.showEmptyLanes ?? ir.meta?.showEmptyLanes;
  // Compile embedded SVG (no redundant header/legend) AND standalone SVG (for Download SVG export)
  const embedded = compileFlowchart(ir, {
    theme: themeId,
    themes,
    direction,
    connector,
    compact,
    maxStagesPerBand,
    showEmptyLanes,
    header: false,
    legend: false
  });
  const standalone = compileFlowchart(ir, {
    theme: themeId,
    themes,
    direction,
    connector,
    compact,
    maxStagesPerBand,
    showEmptyLanes,
    header: true,
    legend: true
  });

  const t = embedded.theme;
  const dna = getWorldShellDNA(t);
  const layout = resolveLayout(options.layout ?? ir.meta?.layout ?? 'auto', dna);
  const isDark = t.mode === 'dark' || t.id === 'linear-obsidian' || t.id === 'feltron-nocturne';

  const borderCol = t.canvas.border;
  const ink = t.text.primary;
  const muted = t.text.secondary;
  const accent = dna.topStripeColor || t.edge.roles.primary.stroke;
  const positive = t.status.done.dot;
  const negative = t.status.alert.dot;
  const warning = t.status.watch.dot;

  const metrics = buildMetrics(embedded, ir);
  const { nodeItems, edgeItems } = buildLegendData(embedded);
  const rules = Array.isArray(ir.meta?.rules) ? ir.meta.rules : [];

  const inlineSvg = embedded.svg.replace('<svg ', '<svg id="flow-svg" preserveAspectRatio="xMinYMin meet" ');
  const title = ir.meta?.title || 'Process Flowchart';
  const eyebrow = ir.meta?.eyebrow || 'PROCESS ARCHITECTURE · CROSS-FUNCTIONAL FLOW';
  const subtitle = ir.meta?.subtitle || '';

  const roleStripHtml = embedded.lanes.length
    ? `<div class="role-strip" role="toolbar" aria-label="角色泳道筛选">
        <button class="role-chip active" type="button" data-lane-filter="all"><span class="dot"></span>全部 (${embedded.nodes.length})</button>
        ${embedded.lanes.map(l => {
          const cnt = embedded.nodes.filter(n => n.lane === l.id).length;
          return `<button class="role-chip" type="button" data-lane-filter="${escHtml(l.id)}"><span class="dot"></span>${escHtml(l.label)} <span class="cnt">${cnt}</span></button>`;
        }).join('')}
      </div>`
    : '';

  const metricsHtml = `<section class="metrics" aria-label="流程关键指标">
    ${metrics.map(m => `<div class="metric ${escHtml(m.tone || '')}">
      <span class="k">${escHtml(m.label)}</span>
      <span class="v">${escHtml(m.value)}</span>
      <span class="d">${escHtml(m.detail)}</span>
    </div>`).join('')}
  </section>`;

  const legendHtml = `<section class="legend-card" aria-label="流程视觉图例">
    <div class="legend-row">
      <span class="legend-title">节点</span>
      ${nodeItems.map(item => `<span class="legend-item">${renderLegendSwatchSvg(item)}${escHtml(item.label)}</span>`).join('')}
    </div>
    <div class="legend-row">
      <span class="legend-title">连线</span>
      ${edgeItems.map(item => `<span class="legend-item">${renderLegendEdgeSvg(item)}${escHtml(item.label)}</span>`).join('')}
    </div>
  </section>`;

  const inspectorHtml = `<div class="detail-panel" id="detail-panel" aria-live="polite">
    <div class="detail-empty">点击任意节点或步骤卡片，高亮其上下游完整链路，并查看角色归属、节点类型与出入边条件。</div>
  </div>`;

  const rulesHtml = rules.length
    ? `<section class="rules-section" aria-label="规则要点">
        <div class="section-head compact-head">
          <h2>规则要点</h2>
          <span class="note">Decision logic · ${rules.length} rules</span>
        </div>
        <div class="rules">
          ${rules.map((r, i) => `<article class="rule ${escHtml(r.tone || '')}">
            <span class="num">${String(i + 1).padStart(2, '0')} / ${escHtml(r.code || 'RULE')}</span>
            <h3>${escHtml(r.title)}</h3>
            <p>${escHtml(r.body)}</p>
          </article>`).join('')}
        </div>
      </section>`
    : '';

  const toolbarHtml = `<div class="flow-bar">
    <div class="title">
      <strong>端到端流程图</strong>
      <span class="lineage"><span class="dot"></span>${escHtml(t.id.toUpperCase())} · ${embedded.canvas.direction} · ${embedded.nodes.length}N / ${embedded.edges.length}E</span>
    </div>
    <div class="toolbar" role="toolbar" aria-label="流程图控制">
      <div class="view-switch" role="group" aria-label="视图切换">
        <button class="view-btn active" id="view-diagram" type="button">图形视图</button>
        <button class="view-btn" id="view-steps" type="button">步骤卡片</button>
      </div>
      <span class="tool-sep diagram-only-ctrl" aria-hidden="true"></span>
      <button class="tool-btn diagram-only-ctrl" id="zoom-out" type="button" aria-label="缩小">−</button>
      <span class="zoom-readout diagram-only-ctrl" id="zoom-readout" aria-live="polite">100%</span>
      <button class="tool-btn diagram-only-ctrl" id="zoom-in" type="button" aria-label="放大">+</button>
      <button class="tool-btn diagram-only-ctrl" id="fit-width" type="button">适应宽度</button>
      <button class="tool-btn diagram-only-ctrl" id="zoom-reset" type="button">100%</button>
      <span class="tool-sep" aria-hidden="true"></span>
      <button class="tool-btn" id="clear-focus" type="button">清除高亮</button>
      <button class="tool-btn primary" id="download-svg" type="button">下载 SVG</button>
    </div>
  </div>`;

  const stageHtml = `<section class="flow-card" aria-label="${escHtml(title)}">
    ${toolbarHtml}
    <div class="flow-viewport" id="flow-viewport">${inlineSvg}</div>
    <div class="step-flow" id="step-flow" aria-label="步骤卡片视图"></div>
    ${layout === 'editorial-scroll' || layout === 'dossier-grid' ? inspectorHtml : ''}
  </section>`;

  // Assemble genuinely distinct DOM structure per layout spine
  let bodyContent = '';
  if (layout === 'sidebar-inspector') {
    bodyContent = `
      <div class="split-layout">
        <aside class="left-rail" aria-label="流程概览与节点检视">
          <header class="masthead">
            <p class="eyebrow">${escHtml(eyebrow)}</p>
            <h1>${escHtml(title)}</h1>
            ${subtitle ? `<p class="lede">${escHtml(subtitle)}</p>` : ''}
            ${roleStripHtml}
          </header>
          ${metricsHtml}
          <div class="rail-box">
            <div class="rail-box-head"><span>NODE INSPECTOR</span><span>实时链路检视</span></div>
            ${inspectorHtml}
          </div>
          ${legendHtml}
          ${rulesHtml}
        </aside>
        <main class="main-stage">
          ${stageHtml}
        </main>
      </div>`;
  } else if (layout === 'cockpit-stage') {
    bodyContent = `
      <header class="cockpit-bar">
        <div class="cockpit-brand">
          <p class="eyebrow">${escHtml(eyebrow)}</p>
          <h1>${escHtml(title)}</h1>
          ${subtitle ? `<p class="lede">${escHtml(subtitle)}</p>` : ''}
        </div>
        <div class="cockpit-telemetry">
          ${metrics.map(m => `<div class="tele-pill ${escHtml(m.tone || '')}"><span class="k">${escHtml(m.label)}</span><span class="v">${escHtml(m.value)}</span></div>`).join('')}
        </div>
      </header>
      <div class="cockpit-filter-row">${roleStripHtml}</div>
      <div class="cockpit-workspace">
        <main class="cockpit-main">
          ${stageHtml}
          ${legendHtml}
        </main>
        <aside class="cockpit-rail" aria-label="节点遥测与规则">
          <div class="rail-box">
            <div class="rail-box-head"><span>PATH TELEMETRY</span><span>节点与出入边</span></div>
            ${inspectorHtml}
          </div>
          ${rulesHtml}
        </aside>
      </div>`;
  } else if (layout === 'dossier-grid') {
    bodyContent = `
      <header class="dossier-head">
        <div class="dossier-title-block">
          <p class="eyebrow">${escHtml(eyebrow)}</p>
          <h1>${escHtml(title)}</h1>
          ${subtitle ? `<p class="lede">${escHtml(subtitle)}</p>` : ''}
          ${roleStripHtml}
        </div>
        <div class="dossier-spec-block">
          ${metricsHtml}
        </div>
      </header>
      <main class="dossier-stage">
        ${stageHtml}
        ${legendHtml}
        ${rulesHtml}
      </main>`;
  } else {
    // editorial-scroll (classic newspaper / journal plate composition)
    bodyContent = `
      <header class="masthead editorial-masthead">
        <div class="ed-head-main">
          <p class="eyebrow">${escHtml(eyebrow)}</p>
          <h1>${escHtml(title)}</h1>
          ${subtitle ? `<p class="lede">${escHtml(subtitle)}</p>` : ''}
          ${roleStripHtml}
        </div>
        <div class="ed-head-metrics">
          ${metricsHtml}
        </div>
      </header>
      <main class="editorial-main">
        <div class="section-head">
          <h2>流程全图 · Plate I</h2>
          <span class="note">${escHtml(t.name)} · ${embedded.canvas.direction} LAYOUT</span>
        </div>
        ${stageHtml}
        ${legendHtml}
        ${rulesHtml}
      </main>`;
  }

  const irPayload = {
    meta: { ...embedded.meta, layout },
    lanes: embedded.lanes.map(({ id, label, code }) => ({ id, label, code })),
    nodes: embedded.nodes.map(({ id, type, lane, stage, label, sublabel, metric, status, x, y, w, h }) => ({
      id, type, lane, stage, label, sublabel, metric, status: status || 'normal', x, y, w, h
    })),
    edges: embedded.edges.map(({ id, source, target, role, label, feedback }) => ({
      id, source, target, role, label, feedback: Boolean(feedback)
    }))
  };

  return `<!DOCTYPE html>
<html lang="zh-CN" data-theme="${escHtml(t.id)}" data-layout="${escHtml(layout)}" data-mode="${isDark ? 'dark' : 'light'}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escHtml(title)} · Infograph</title>
<style>
  :root {
    --page: ${dna.pageBg};
    --canvas: ${dna.cardBg};
    --surface: ${dna.surfaceBg};
    --viewport: ${dna.viewportBg};
    --border: ${borderCol};
    --ink: ${ink};
    --muted: ${muted};
    --accent: ${accent};
    --positive: ${positive};
    --negative: ${negative};
    --warning: ${warning};
    --radius: ${dna.radius};
    --btn-radius: ${dna.btnRadius};
    --chip-radius: ${dna.chipRadius};
    --stripe-h: ${dna.topStripeHeight};
    --font-display: ${t.fonts.display};
    --font-sans: ${t.fonts.sans};
    --font-mono: ${t.fonts.mono};
    --shadow: ${dna.shadow};
    --btn-active-bg: ${isDark ? accent : ink};
    --btn-active-fg: ${isDark ? dna.cardBg : dna.cardBg};
  }
  * { box-sizing: border-box; }
  html { background: var(--page); }
  body {
    margin: 0;
    color: var(--ink);
    background-color: var(--page);
    ${dna.patternCss !== 'none' ? `background-image: ${dna.patternCss};` : ''}
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  button { font: inherit; }
  .shell {
    max-width: ${layout === 'cockpit-stage' || layout === 'sidebar-inspector' ? '1640px' : '1480px'};
    margin: 0 auto;
    padding: ${layout === 'cockpit-stage' ? '18px 22px 36px' : '26px 28px 44px'};
  }

  /* Typography & Header Rules */
  .eyebrow {
    margin: 0 0 8px;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: var(--accent);
    text-transform: uppercase;
  }
  h1 {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(24px, 2.8vw, 38px);
    line-height: 1.15;
    letter-spacing: -0.02em;
    font-weight: 750;
  }
  .lede {
    margin: 10px 0 0;
    color: var(--muted);
    font-size: 14px;
    line-height: 1.66;
  }

  /* Role Filter Chips */
  .role-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 7px;
    margin-top: 14px;
  }
  .role-chip {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 10px;
    border: 1px solid var(--border);
    border-radius: var(--chip-radius);
    background: var(--surface);
    color: var(--ink);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: border-color .15s ease, background .15s ease, color .15s ease;
  }
  .role-chip .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }
  .role-chip .cnt { font-family: var(--font-mono); font-size: 11px; opacity: 0.72; font-variant-numeric: tabular-nums; }
  .role-chip:hover { border-color: var(--accent); }
  .role-chip:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .role-chip.active { background: var(--btn-active-bg); border-color: var(--btn-active-bg); color: var(--btn-active-fg); }
  .role-chip.active .dot { background: var(--btn-active-fg); }

  /* Metrics Grid */
  .metrics {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 1px;
    background: var(--border);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
  }
  .metric {
    background: var(--canvas);
    padding: 13px 15px;
    min-height: 82px;
  }
  .metric .k {
    display: block;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 650;
    letter-spacing: 0.06em;
    color: var(--muted);
    text-transform: uppercase;
  }
  .metric .v {
    display: block;
    margin-top: 6px;
    font-family: var(--font-display);
    font-size: clamp(20px, 2vw, 28px);
    font-weight: 750;
    letter-spacing: -0.02em;
    line-height: 1.08;
    font-variant-numeric: tabular-nums;
  }
  .metric .d {
    display: block;
    margin-top: 5px;
    font-size: 11.5px;
    line-height: 1.48;
    color: var(--muted);
  }
  .metric.accent .v { color: var(--accent); }
  .metric.warn .v { color: var(--warning); }
  .metric.positive .v { color: var(--positive); }

  /* Section Head */
  .section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px 16px;
    margin: 22px 0 11px;
  }
  .section-head.compact-head { margin: 16px 0 10px; }
  .section-head h2 { margin: 0; font-family: var(--font-display); font-size: 18px; font-weight: 720; }
  .section-head .note { font-family: var(--font-mono); font-size: 11px; letter-spacing: 0.08em; color: var(--muted); text-transform: uppercase; }

  /* Flowchart Stage Card */
  .flow-card {
    background: var(--canvas);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
    overflow: hidden;
  }
  .flow-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 10px 14px;
    padding: 11px 15px;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
  }
  .flow-bar .title { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
  .flow-bar .title strong { font-size: 13px; font-weight: 700; }
  .lineage {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 8px;
    border: 1px solid var(--border);
    border-radius: var(--chip-radius);
    background: var(--canvas);
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 650;
    color: var(--muted);
  }
  .lineage .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }

  .toolbar { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .view-switch {
    display: inline-flex;
    border: 1px solid var(--border);
    border-radius: var(--btn-radius);
    overflow: hidden;
    background: var(--canvas);
  }
  .view-btn {
    appearance: none;
    border: 0;
    background: transparent;
    color: var(--muted);
    font-size: 12px;
    font-weight: 650;
    padding: 6px 10px;
    cursor: pointer;
  }
  .view-btn.active { background: var(--btn-active-bg); color: var(--btn-active-fg); }
  .view-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: -2px; }

  .tool-btn {
    appearance: none;
    border: 1px solid var(--border);
    background: var(--canvas);
    color: var(--ink);
    font-size: 12px;
    font-weight: 600;
    line-height: 1;
    padding: 7px 10px;
    border-radius: var(--btn-radius);
    cursor: pointer;
    transition: border-color .15s ease, background .15s ease;
  }
  .tool-btn:hover { border-color: var(--accent); }
  .tool-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .tool-btn.primary { background: var(--btn-active-bg); border-color: var(--btn-active-bg); color: var(--btn-active-fg); }
  .zoom-readout {
    min-width: 46px;
    font-family: var(--font-mono);
    font-size: 11.5px;
    font-weight: 650;
    color: var(--muted);
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .tool-sep { width: 1px; height: 18px; background: var(--border); margin: 0 2px; }

  .flow-viewport {
    position: relative;
    width: 100%;
    overflow: auto;
    padding: 12px;
    background: var(--viewport);
    border-bottom: 1px solid var(--border);
  }
  .flow-viewport svg { display: block; margin: 0 auto; background: var(--canvas); }

  /* SVG Focus States */
  .fc-node { cursor: pointer; transition: opacity .16s ease; }
  .fc-node:focus-visible { outline: none; }
  .fc-node:focus-visible .fc-shape,
  .fc-node.is-active .fc-shape { stroke: var(--accent); stroke-width: 3.2; }
  .fc-node.is-dimmed { opacity: 0.18; }
  .fc-edge, .fc-collector, .fc-edge-label { transition: opacity .16s ease; }
  .fc-edge.is-related .fc-edge-path, .fc-collector.is-related .fc-edge-path { stroke-width: 4; }
  .fc-edge.is-dimmed, .fc-collector.is-dimmed, .fc-edge-label.is-dimmed { opacity: 0.12; }

  /* Native Step-Flow View */
  .step-flow { display: none; padding: 14px; background: var(--viewport); border-bottom: 1px solid var(--border); }
  .step-flow.is-visible { display: block; }
  .flow-viewport.is-hidden { display: none; }
  .stage-group { margin-bottom: 12px; border: 1px solid var(--border); border-radius: var(--radius); background: var(--canvas); overflow: hidden; }
  .stage-group-head { display: flex; align-items: center; justify-content: space-between; padding: 7px 12px; background: var(--surface); border-bottom: 1px solid var(--border); font-family: var(--font-mono); font-size: 11px; font-weight: 700; color: var(--muted); }
  .stage-cards { display: grid; gap: 9px; padding: 10px; }
  .step-card { border: 1px solid var(--border); border-left: 4px solid var(--accent); border-radius: var(--btn-radius); padding: 10px 12px; background: var(--canvas); cursor: pointer; }
  .step-card.is-decision { border-left-color: var(--warning); }
  .step-card.is-alert { border-left-color: var(--negative); }
  .step-card.is-done { border-left-color: var(--positive); }
  .step-card.is-active { box-shadow: 0 0 0 2px var(--accent); }
  .step-card-meta { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
  .step-card h4 { margin: 0; font-size: 14px; font-weight: 700; line-height: 1.35; }
  .step-card .sub { margin: 4px 0 0; font-size: 12px; color: var(--muted); line-height: 1.45; }
  .step-links { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; padding-top: 8px; border-top: 1px dashed var(--border); }
  .step-jump { appearance: none; border: 1px solid var(--border); background: var(--surface); color: var(--ink); font-size: 11.5px; font-weight: 600; padding: 4px 8px; border-radius: var(--chip-radius); cursor: pointer; }
  .step-jump.return { border-color: var(--negative); color: var(--negative); }
  .step-jump:hover { border-color: var(--accent); }

  /* Rail Box & Detail Inspector */
  .rail-box {
    border: 1px solid var(--border);
    border-radius: var(--radius);
    background: var(--canvas);
    overflow: hidden;
  }
  .rail-box-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 8px 13px;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.07em;
    color: var(--muted);
  }
  .detail-panel {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    gap: 14px;
    padding: 13px 15px;
    background: var(--canvas);
  }
  .detail-eyebrow { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 6px; }
  .tag {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: var(--chip-radius);
    border: 1px solid var(--border);
    background: var(--surface);
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 650;
    color: var(--muted);
  }
  .tag.accent { border-color: var(--accent); color: var(--accent); }
  .tag.alert { border-color: var(--negative); color: var(--negative); }
  .tag.watch { border-color: var(--warning); color: var(--warning); }
  .tag.done { border-color: var(--positive); color: var(--positive); }
  .detail-main h3 { margin: 0; font-size: 16px; font-weight: 720; line-height: 1.3; }
  .detail-main p { margin: 4px 0 0; color: var(--muted); font-size: 12px; line-height: 1.55; }
  .detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
  .detail-col { padding: 9px 10px; border: 1px solid var(--border); border-radius: var(--btn-radius); background: var(--surface); }
  .detail-col .label { display: block; margin-bottom: 5px; font-family: var(--font-mono); font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; }
  .detail-col ul { margin: 0; padding: 0; list-style: none; }
  .detail-col li { margin: 0 0 5px; font-size: 12px; line-height: 1.48; }
  .detail-empty { grid-column: 1 / -1; color: var(--muted); font-size: 12.5px; line-height: 1.58; }

  /* Legend */
  .legend-card {
    margin-top: 14px;
    padding: 12px 15px;
    background: var(--canvas);
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  .legend-row { display: flex; flex-wrap: wrap; gap: 9px 16px; align-items: center; }
  .legend-row + .legend-row { margin-top: 9px; padding-top: 9px; border-top: 1px dashed var(--border); }
  .legend-title { flex: 0 0 54px; font-family: var(--font-mono); font-size: 11px; font-weight: 700; color: var(--muted); text-transform: uppercase; }
  .legend-item { display: inline-flex; align-items: center; gap: 6px; font-size: 12px; color: var(--ink); white-space: nowrap; }
  .lg-swatch { display: inline-block; flex: none; }

  /* Rules */
  .rules { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
  .rule {
    position: relative;
    padding: 14px 16px 14px 18px;
    background: var(--canvas);
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  .rule::before { content: ""; position: absolute; left: 0; top: 12px; bottom: 12px; width: 3px; background: var(--accent); }
  .rule.alert::before { background: var(--negative); }
  .rule.warn::before { background: var(--warning); }
  .rule.positive::before { background: var(--positive); }
  .rule .num { font-family: var(--font-mono); font-size: 11px; font-weight: 700; color: var(--muted); }
  .rule h3 { margin: 4px 0 0; font-size: 14.5px; font-weight: 720; }
  .rule p { margin: 5px 0 0; color: var(--muted); font-size: 12px; line-height: 1.6; }

  .footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px 20px;
    margin-top: 22px;
    padding-top: 13px;
    border-top: 1px solid var(--border);
    color: var(--muted);
    font-size: 11.5px;
  }
  .footer .mono { font-family: var(--font-mono); font-size: 11px; }

  /* =========================================================================
     LAYOUT SPINE 1: SIDEBAR-INSPECTOR (Sticky Left Rail + Right Stage)
     ========================================================================= */
  [data-layout="sidebar-inspector"] .split-layout {
    display: grid;
    grid-template-columns: 332px minmax(0, 1fr);
    gap: 18px;
    align-items: start;
  }
  [data-layout="sidebar-inspector"] .left-rail {
    position: sticky;
    top: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  [data-layout="sidebar-inspector"] .left-rail .masthead {
    padding: 16px 18px;
    background: var(--canvas);
    border: 1px solid var(--border);
    border-top: var(--stripe-h) solid var(--accent);
    border-radius: var(--radius);
    box-shadow: var(--shadow);
  }
  [data-layout="sidebar-inspector"] .left-rail h1 { font-size: clamp(22px, 2vw, 28px); }
  [data-layout="sidebar-inspector"] .left-rail .detail-panel { grid-template-columns: 1fr; }
  [data-layout="sidebar-inspector"] .left-rail .detail-grid { grid-template-columns: 1fr; }
  [data-layout="sidebar-inspector"] .left-rail .legend-card { margin-top: 0; }
  [data-layout="sidebar-inspector"] .left-rail .rules { grid-template-columns: 1fr; gap: 9px; }
  [data-layout="sidebar-inspector"] .left-rail .rule { padding: 11px 13px 11px 15px; }

  /* =========================================================================
     LAYOUT SPINE 2: COCKPIT-STAGE (Compact Command Bar + Stage + Right Rail)
     ========================================================================= */
  [data-layout="cockpit-stage"] .cockpit-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 14px 20px;
    padding: 14px 18px;
    background: var(--canvas);
    border: 1px solid var(--border);
    border-top: var(--stripe-h) solid var(--accent);
    border-radius: var(--radius);
  }
  [data-layout="cockpit-stage"] .cockpit-brand { max-width: 720px; }
  [data-layout="cockpit-stage"] .cockpit-brand h1 { font-size: clamp(21px, 2.2vw, 28px); }
  [data-layout="cockpit-stage"] .cockpit-brand .lede { font-size: 13px; margin-top: 5px; }
  [data-layout="cockpit-stage"] .cockpit-telemetry {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  [data-layout="cockpit-stage"] .tele-pill {
    padding: 7px 12px;
    border: 1px solid var(--border);
    border-radius: var(--btn-radius);
    background: var(--surface);
    min-width: 110px;
  }
  [data-layout="cockpit-stage"] .tele-pill .k { display: block; font-family: var(--font-mono); font-size: 10.5px; color: var(--muted); text-transform: uppercase; }
  [data-layout="cockpit-stage"] .tele-pill .v { display: block; margin-top: 3px; font-family: var(--font-mono); font-size: 17px; font-weight: 700; font-variant-numeric: tabular-nums; }
  [data-layout="cockpit-stage"] .tele-pill.accent .v { color: var(--accent); }
  [data-layout="cockpit-stage"] .tele-pill.warn .v { color: var(--warning); }
  [data-layout="cockpit-stage"] .tele-pill.positive .v { color: var(--positive); }
  [data-layout="cockpit-stage"] .cockpit-filter-row { margin: 10px 0 14px; }
  [data-layout="cockpit-stage"] .cockpit-filter-row .role-strip { margin-top: 0; }
  [data-layout="cockpit-stage"] .cockpit-workspace {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 308px;
    gap: 16px;
    align-items: start;
  }
  [data-layout="cockpit-stage"] .cockpit-rail {
    position: sticky;
    top: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  [data-layout="cockpit-stage"] .cockpit-rail .detail-panel { grid-template-columns: 1fr; }
  [data-layout="cockpit-stage"] .cockpit-rail .detail-grid { grid-template-columns: 1fr; }
  [data-layout="cockpit-stage"] .cockpit-rail .rules { grid-template-columns: 1fr; gap: 9px; }

  /* =========================================================================
     LAYOUT SPINE 3: DOSSIER-GRID (Engineering Title Block + Drafting Sheet)
     ========================================================================= */
  [data-layout="dossier-grid"] .dossier-head {
    display: grid;
    grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
    gap: 0;
    border: 1.5px solid var(--ink);
    background: var(--canvas);
    margin-bottom: 18px;
  }
  [data-layout="dossier-grid"] .dossier-title-block {
    padding: 20px 22px;
    border-right: 1px solid var(--border);
    border-top: var(--stripe-h) solid var(--accent);
  }
  [data-layout="dossier-grid"] .dossier-spec-block {
    display: flex;
    background: var(--surface);
  }
  [data-layout="dossier-grid"] .dossier-spec-block .metrics {
    width: 100%;
    border: 0;
    border-radius: 0;
  }
  [data-layout="dossier-grid"] .flow-card { border: 1.5px solid var(--ink); }
  [data-layout="dossier-grid"] .legend-card { border: 1px solid var(--border); }

  /* =========================================================================
     LAYOUT SPINE 4: EDITORIAL-SCROLL (Newspaper Double-Rule Masthead + Plate)
     ========================================================================= */
  [data-layout="editorial-scroll"] .editorial-masthead {
    display: grid;
    grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
    gap: 24px;
    align-items: end;
    padding: 20px 0 22px;
    border-top: 3px solid var(--ink);
    border-bottom: 1px solid var(--ink);
    box-shadow: inset 0 6px 0 -3px var(--accent);
  }
  [data-layout="editorial-scroll"] .ed-head-metrics .metrics {
    border-radius: var(--radius);
  }

  /* Responsive Reflow Across All 4 Spines */
  @media (max-width: 1120px) {
    .shell { padding: 18px 16px 34px; }
    [data-layout="sidebar-inspector"] .split-layout,
    [data-layout="cockpit-stage"] .cockpit-workspace,
    [data-layout="dossier-grid"] .dossier-head,
    [data-layout="editorial-scroll"] .editorial-masthead {
      grid-template-columns: 1fr;
    }
    [data-layout="sidebar-inspector"] .left-rail,
    [data-layout="cockpit-stage"] .cockpit-rail {
      position: static;
    }
    [data-layout="dossier-grid"] .dossier-title-block {
      border-right: 0;
      border-bottom: 1px solid var(--border);
    }
    .detail-panel { grid-template-columns: 1fr; }
  }
  @media (max-width: 640px) {
    .shell { padding: 14px 12px 28px; }
    h1 { font-size: 24px; }
    .lede { font-size: 13.5px; }
    .metric { padding: 11px 12px; }
    .detail-grid { grid-template-columns: 1fr; }
    .legend-title { flex-basis: 100%; }
    .diagram-only-ctrl { display: none; }
    [data-layout="cockpit-stage"] .tele-pill { flex: 1 1 45%; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; }
  }
</style>
</head>
<body>
<div class="shell">
  ${bodyContent}

  <footer class="footer">
    <span>${escHtml(title)} · ${embedded.nodes.length} 节点 / ${embedded.edges.length} 连接${embedded.lanes.length ? ` / ${embedded.lanes.length} 角色泳道` : ''}</span>
    <span class="mono">INFOGRAPH MASTER · ${escHtml(t.id.toUpperCase())} · ${escHtml(layout.toUpperCase())}</span>
  </footer>
</div>

<script type="application/json" id="process-ir">${safeJsonForScript(irPayload)}</script>
<template id="standalone-svg-template">${standalone.svg}</template>
<script>
(function () {
  "use strict";
  const IR = JSON.parse(document.getElementById("process-ir").textContent);
  const svg = document.getElementById("flow-svg");
  const viewport = document.getElementById("flow-viewport");
  const stepFlow = document.getElementById("step-flow");
  const detailPanel = document.getElementById("detail-panel");
  const zoomReadout = document.getElementById("zoom-readout");
  const btnDiagram = document.getElementById("view-diagram");
  const btnSteps = document.getElementById("view-steps");

  const BASE_W = ${embedded.canvas.width};
  const BASE_H = ${embedded.canvas.height};
  let zoom = 1;
  let activeLane = "all";

  const nodeById = new Map(IR.nodes.map(n => [n.id, n]));
  const laneById = new Map(IR.lanes.map(l => [l.id, l]));
  const outgoing = new Map();
  const incoming = new Map();
  IR.edges.forEach(e => {
    if (!outgoing.has(e.source)) outgoing.set(e.source, []);
    if (!incoming.has(e.target)) incoming.set(e.target, []);
    outgoing.get(e.source).push(e);
    incoming.get(e.target).push(e);
  });

  const nodeEls = new Map();
  svg.querySelectorAll("[data-node-id]").forEach(el => nodeEls.set(el.getAttribute("data-node-id"), el));
  const edgeGroups = new Map();
  svg.querySelectorAll("[data-edge-id]").forEach(el => {
    const id = el.getAttribute("data-edge-id");
    if (!edgeGroups.has(id)) edgeGroups.set(id, []);
    edgeGroups.get(id).push(el);
  });
  const collectorEls = [...svg.querySelectorAll(".fc-collector")].map(el => ({
    el,
    edgeIds: (el.getAttribute("data-collector-edges") || "").split(",").filter(Boolean)
  }));

  const typeLabel = { start: "开始", end: "结束", step: "处理步骤", decision: "判断关口", gateway: "网关", milestone: "里程碑", metric: "指标", artifact: "产物" };
  const statusLabel = { normal: "常规", watch: "待判断", alert: "异常 / 拒绝", done: "正向完成" };
  const roleLabel = { primary: "主干流程", branch: "条件分支", handoff: "跨部门交接", return: "回退回路", async: "异步通知" };

  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function setZoom(next) {
    zoom = Math.min(2.2, Math.max(0.15, next));
    svg.style.width = Math.round(BASE_W * zoom) + "px";
    svg.style.height = Math.round(BASE_H * zoom) + "px";
    zoomReadout.textContent = Math.round(zoom * 100) + "%";
  }

  function fitWidth(preserveLegibility) {
    const avail = Math.max(240, viewport.clientWidth - 26);
    const ratio = Math.min(1, avail / BASE_W);
    const floor = preserveLegibility && avail >= 720 ? 0.88 : 0.15;
    setZoom(Math.max(floor, ratio));
  }

  function setView(mode) {
    const isSteps = mode === "steps";
    stepFlow.classList.toggle("is-visible", isSteps);
    viewport.classList.toggle("is-hidden", isSteps);
    btnSteps.classList.toggle("active", isSteps);
    btnDiagram.classList.toggle("active", !isSteps);
    if (!isSteps) fitWidth(true);
  }

  function collect(startId, dir) {
    const nodes = new Set([startId]);
    const edges = new Set();
    const queue = [startId];
    while (queue.length) {
      const id = queue.shift();
      const list = (dir === "down" ? outgoing : incoming).get(id) || [];
      list.forEach(e => {
        edges.add(e.id);
        const next = dir === "down" ? e.target : e.source;
        if (!nodes.has(next)) {
          nodes.add(next);
          queue.push(next);
        }
      });
    }
    return { nodes, edges };
  }

  function clearFocus() {
    applyLaneFilter(activeLane);
    detailPanel.innerHTML = '<div class="detail-empty">点击任意节点或步骤卡片，高亮其上下游完整链路，并查看角色归属、节点类型与出入边条件。</div>';
    stepFlow.querySelectorAll(".step-card").forEach(c => c.classList.remove("is-active"));
  }

  function applyLaneFilter(laneId) {
    activeLane = laneId;
    document.querySelectorAll("[data-lane-filter]").forEach(btn => {
      btn.classList.toggle("active", btn.getAttribute("data-lane-filter") === laneId);
    });
    if (laneId === "all") {
      nodeEls.forEach(el => el.classList.remove("is-active", "is-dimmed"));
      edgeGroups.forEach(els => els.forEach(el => el.classList.remove("is-related", "is-dimmed")));
      collectorEls.forEach(c => c.el.classList.remove("is-related", "is-dimmed"));
      stepFlow.querySelectorAll(".step-card").forEach(c => { c.style.display = ""; });
      return;
    }
    const laneNodes = new Set(IR.nodes.filter(n => n.lane === laneId).map(n => n.id));
    nodeEls.forEach((el, nid) => {
      el.classList.remove("is-active");
      el.classList.toggle("is-dimmed", !laneNodes.has(nid));
    });
    const keptEdgeIds = new Set();
    edgeGroups.forEach((els, eid) => {
      const e = IR.edges.find(x => x.id === eid);
      const keep = e && (laneNodes.has(e.source) || laneNodes.has(e.target));
      if (keep) keptEdgeIds.add(eid);
      els.forEach(el => {
        el.classList.toggle("is-related", Boolean(keep));
        el.classList.toggle("is-dimmed", !keep);
      });
    });
    collectorEls.forEach(c => {
      const keep = c.edgeIds.some(eid => keptEdgeIds.has(eid));
      c.el.classList.toggle("is-related", keep);
      c.el.classList.toggle("is-dimmed", !keep);
    });
    stepFlow.querySelectorAll(".step-card").forEach(c => {
      c.style.display = c.getAttribute("data-lane") === laneId ? "" : "none";
    });
  }

  function selectNode(id) {
    const node = nodeById.get(id);
    if (!node) return;
    const up = collect(id, "up");
    const down = collect(id, "down");
    const relNodes = new Set([...up.nodes, ...down.nodes]);
    const relEdges = new Set([...up.edges, ...down.edges]);

    nodeEls.forEach((el, nid) => {
      el.classList.toggle("is-active", nid === id);
      el.classList.toggle("is-dimmed", !relNodes.has(nid));
    });
    edgeGroups.forEach((els, eid) => {
      els.forEach(el => {
        el.classList.toggle("is-related", relEdges.has(eid));
        el.classList.toggle("is-dimmed", !relEdges.has(eid));
      });
    });
    collectorEls.forEach(c => {
      const active = c.edgeIds.some(eid => relEdges.has(eid));
      c.el.classList.toggle("is-related", active);
      c.el.classList.toggle("is-dimmed", !active);
    });
    stepFlow.querySelectorAll(".step-card").forEach(c => {
      c.classList.toggle("is-active", c.getAttribute("data-node-id") === id);
    });

    const lane = laneById.get(node.lane);
    const inEdges = incoming.get(id) || [];
    const outEdges = outgoing.get(id) || [];
    const edgeItem = (e, side) => {
      const other = nodeById.get(side === "in" ? e.source : e.target);
      const lbl = e.label ? " · " + esc(e.label) : "";
      return '<li><b>' + esc(other ? other.label : "") + '</b>' + lbl + ' <span class="tag">' + esc(roleLabel[e.role] || e.role) + '</span></li>';
    };

    detailPanel.innerHTML =
      '<div class="detail-main">' +
        '<div class="detail-eyebrow">' +
          '<span class="tag accent">' + esc(typeLabel[node.type] || node.type) + '</span>' +
          '<span class="tag ' + esc(node.status) + '">' + esc(statusLabel[node.status] || node.status) + '</span>' +
          (lane ? '<span class="tag">' + esc(lane.label) + '</span>' : '') +
        '</div>' +
        '<h3>' + esc(node.label) + '</h3>' +
        (node.sublabel ? '<p>' + esc(node.sublabel) + '</p>' : '') +
      '</div>' +
      '<div class="detail-grid">' +
        '<div class="detail-col"><span class="label">入边 · Incoming (' + inEdges.length + ')</span>' +
          (inEdges.length ? '<ul>' + inEdges.map(e => edgeItem(e, "in")).join("") + '</ul>' : '<ul><li>流程起点</li></ul>') +
        '</div>' +
        '<div class="detail-col"><span class="label">出边 · Outgoing (' + outEdges.length + ')</span>' +
          (outEdges.length ? '<ul>' + outEdges.map(e => edgeItem(e, "out")).join("") + '</ul>' : '<ul><li>流程终点</li></ul>') +
        '</div>' +
      '</div>';
  }

  function buildStepFlow() {
    const byStage = new Map();
    IR.nodes.forEach(n => {
      if (!byStage.has(n.stage)) byStage.set(n.stage, []);
      byStage.get(n.stage).push(n);
    });
    const stages = [...byStage.keys()].sort((a, b) => a - b);
    stepFlow.innerHTML = stages.map(s => {
      const list = byStage.get(s);
      const cards = list.map(n => {
        const lane = laneById.get(n.lane);
        const outs = outgoing.get(n.id) || [];
        const cls = n.type === "decision" || n.type === "gateway"
          ? "is-decision"
          : (n.status === "alert" ? "is-alert" : (n.status === "done" || n.type === "end" ? "is-done" : ""));
        const jumps = outs.map(e => {
          const tgt = nodeById.get(e.target);
          const lbl = e.label ? esc(e.label) + " → " : "→ ";
          return '<button class="step-jump ' + (e.role === "return" ? "return" : "") + '" type="button" data-jump="' + esc(e.target) + '">' + lbl + esc(tgt ? tgt.label : e.target) + '</button>';
        }).join("");
        return '<div class="step-card ' + cls + '" data-node-id="' + esc(n.id) + '" data-lane="' + esc(n.lane || "") + '" tabindex="0">' +
          '<div class="step-card-meta">' +
            (lane ? '<span class="tag">' + esc(lane.label) + '</span>' : '') +
            '<span class="tag accent">' + esc(typeLabel[n.type] || n.type) + '</span>' +
          '</div>' +
          '<h4>' + esc(n.label) + '</h4>' +
          (n.sublabel ? '<p class="sub">' + esc(n.sublabel) + '</p>' : '') +
          (jumps ? '<div class="step-links">' + jumps + '</div>' : '') +
        '</div>';
      }).join("");
      return '<div class="stage-group"><div class="stage-group-head"><span>STAGE ' + String(s + 1).padStart(2, "0") + '</span><span>' + list.length + ' 项</span></div><div class="stage-cards">' + cards + '</div></div>';
    }).join("");

    stepFlow.querySelectorAll(".step-card").forEach(card => {
      card.addEventListener("click", ev => {
        const jump = ev.target.closest("[data-jump]");
        if (jump) {
          ev.stopPropagation();
          const targetId = jump.getAttribute("data-jump");
          selectNode(targetId);
          const targetCard = stepFlow.querySelector('.step-card[data-node-id="' + CSS.escape(targetId) + '"]');
          if (targetCard) targetCard.scrollIntoView({ behavior: "smooth", block: "center" });
          return;
        }
        selectNode(card.getAttribute("data-node-id"));
      });
    });
  }

  nodeEls.forEach((el, id) => {
    el.addEventListener("click", ev => { ev.stopPropagation(); selectNode(id); });
    el.addEventListener("keydown", ev => {
      if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); selectNode(id); }
    });
  });
  svg.addEventListener("click", ev => { if (!ev.target.closest("[data-node-id]")) clearFocus(); });
  document.querySelectorAll("[data-lane-filter]").forEach(btn => {
    btn.addEventListener("click", () => applyLaneFilter(btn.getAttribute("data-lane-filter")));
  });

  document.getElementById("zoom-in").addEventListener("click", () => setZoom(zoom + 0.12));
  document.getElementById("zoom-out").addEventListener("click", () => setZoom(zoom - 0.12));
  document.getElementById("zoom-reset").addEventListener("click", () => setZoom(1));
  document.getElementById("fit-width").addEventListener("click", () => fitWidth(false));
  document.getElementById("clear-focus").addEventListener("click", clearFocus);
  btnDiagram.addEventListener("click", () => setView("diagram"));
  btnSteps.addEventListener("click", () => setView("steps"));

  document.getElementById("download-svg").addEventListener("click", () => {
    const tpl = document.getElementById("standalone-svg-template");
    const source = tpl ? tpl.innerHTML : new XMLSerializer().serializeToString(svg);
    const blob = new Blob(['<?xml version="1.0" encoding="UTF-8"?>\\n' + source], { type: "image/svg+xml;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = (IR.meta.id || "flowchart") + ".svg";
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  });

  buildStepFlow();
  const isMobile = window.matchMedia("(max-width: 640px)").matches;
  setView(isMobile ? "steps" : "diagram");
})();
</script>
</body>
</html>`;
}
