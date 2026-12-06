// Single-source-of-truth interactive HTML shell for compiled ProcessIR flowcharts.
// Automatically derives KPIs, theme-synced legend (only shapes/roles present in the IR),
// lane filter chips, upstream/downstream path inspector, zoom/pan/export controls,
// and a native mobile Step-Flow view (DP03 compliant). Zero external dependencies.

import { compileFlowchart, escXml } from './flowchart-compiler.mjs';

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

function buildLegendData(compiled) {
  const { nodes, edges, theme: t } = compiled;
  const nodeItems = [];
  const hasType = (tp) => nodes.some(n => n.type === tp);
  const hasStepStatus = (st) => nodes.some(n => (n.type === 'step' || n.type === 'metric' || n.type === 'artifact') && (n.status || 'normal') === st);

  if (hasType('start')) {
    nodeItems.push({ key: 'start', label: '开始', kind: 'pill', fill: t.node.startFill, stroke: t.node.startStroke });
  }
  if (hasType('end')) {
    nodeItems.push({ key: 'end', label: '结束', kind: 'pill', fill: t.node.endFill, stroke: t.node.endStroke });
  }
  if (hasType('decision') || hasType('gateway')) {
    nodeItems.push({
      key: 'decision',
      label: '判断关口',
      kind: t.nodeStyle === 'transit' ? 'chamfer' : 'decision',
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
    return `<svg class="lg-swatch" width="30" height="16" viewBox="0 0 30 16" aria-hidden="true"><rect x="1" y="2" width="28" height="12" rx="6" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.4"/></svg>`;
  }
  if (item.kind === 'chamfer') {
    return `<svg class="lg-swatch" width="30" height="16" viewBox="0 0 30 16" aria-hidden="true"><polygon points="5,1.5 25,1.5 28.5,5 28.5,11 25,14.5 5,14.5 1.5,11 1.5,5" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.5"/><polygon points="9,5 12,8 9,11 6,8" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.3"/></svg>`;
  }
  if (item.kind === 'decision') {
    return `<svg class="lg-swatch" width="30" height="16" viewBox="0 0 30 16" aria-hidden="true"><rect x="1.5" y="1.5" width="27" height="13" rx="3" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.4"/><polygon points="22,4.5 25.5,8 22,11.5 18.5,8" fill="none" stroke="${escXml(item.stroke)}" stroke-width="1.3"/></svg>`;
  }
  return `<svg class="lg-swatch" width="30" height="16" viewBox="0 0 30 16" aria-hidden="true"><rect x="1.5" y="1.5" width="27" height="13" rx="4" fill="${escXml(item.fill)}" stroke="${escXml(item.stroke)}" stroke-width="1.5"/>${item.dot ? `<circle cx="8" cy="8" r="2.8" fill="${escXml(item.fill)}" stroke="${escXml(item.dot)}" stroke-width="1.6"/>` : ''}</svg>`;
}

function renderLegendEdgeSvg(item) {
  const dash = item.dash ? ` stroke-dasharray="${escXml(item.dash)}"` : '';
  return `<svg class="lg-swatch" width="32" height="14" viewBox="0 0 32 14" aria-hidden="true"><line x1="2" y1="7" x2="25" y2="7" stroke="${escXml(item.stroke)}" stroke-width="${item.width}" stroke-linecap="round"${dash}/><path d="M 22 3.5 L 29 7 L 22 10.5 Z" fill="${escXml(item.stroke)}"/></svg>`;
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
      value: `${stageCount} · ${compiled.canvas.direction}`,
      detail: compiled.canvas.direction === 'DOWN'
        ? '纵向泳道布局，桌面端单屏宽度直读，移动端自动切换步骤卡片视图。'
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

  const merged = [...customKpis, ...autoKpis].slice(0, 4);
  return merged;
}

export function renderFlowchartHtml(ir, options = {}) {
  const themes = options.themes;
  const themeId = options.theme || ir.meta?.theme || 'beck-transit';
  const direction = options.direction ?? ir.meta?.direction ?? 'AUTO';
  const compact = Boolean(options.compact ?? ir.meta?.compact);

  // Compile embedded SVG (no redundant header/legend) AND standalone SVG (for clean Download SVG export)
  const embedded = compileFlowchart(ir, {
    theme: themeId,
    themes,
    direction,
    compact,
    header: false,
    legend: false
  });
  const standalone = compileFlowchart(ir, {
    theme: themeId,
    themes,
    direction,
    compact,
    header: true,
    legend: true
  });

  const t = embedded.theme;
  const isDark = t.mode === 'dark' || t.id === 'linear-obsidian' || t.id === 'feltron-nocturne';
  const pageBg = isDark ? t.canvas.bg : '#F4F5F3';
  const cardBg = t.canvas.bg;
  const surfaceBg = t.node.fill;
  const borderCol = t.canvas.border;
  const ink = t.text.primary;
  const muted = t.text.secondary;
  const accent = t.edge.roles.primary.stroke;
  const positive = t.status.done.dot;
  const negative = t.status.alert.dot;
  const warning = t.status.watch.dot;

  const metrics = buildMetrics(embedded, ir);
  const { nodeItems, edgeItems } = buildLegendData(embedded);
  const rules = Array.isArray(ir.meta?.rules) ? ir.meta.rules : [];

  // Embed compiled SVG with id="flow-svg"
  const inlineSvg = embedded.svg.replace('<svg ', '<svg id="flow-svg" preserveAspectRatio="xMinYMin meet" ');

  const title = ir.meta?.title || 'Process Flowchart';
  const eyebrow = ir.meta?.eyebrow || 'PROCESS ARCHITECTURE · CROSS-FUNCTIONAL FLOW';
  const subtitle = ir.meta?.subtitle || '';

  const roleStripHtml = embedded.lanes.length
    ? `<div class="role-strip" role="toolbar" aria-label="角色泳道筛选">
        <button class="role-chip active" type="button" data-lane-filter="all"><span class="dot"></span>全部角色 (${embedded.nodes.length})</button>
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

  const rulesHtml = rules.length
    ? `<div class="section-head">
        <h2>规则要点</h2>
        <span class="note">Decision logic at a glance</span>
      </div>
      <section class="rules" aria-label="规则要点">
        ${rules.map((r, i) => `<article class="rule ${escHtml(r.tone || '')}">
          <span class="num">${String(i + 1).padStart(2, '0')} / ${escHtml(r.code || 'RULE')}</span>
          <h3>${escHtml(r.title)}</h3>
          <p>${escHtml(r.body)}</p>
        </article>`).join('')}
      </section>`
    : '';

  const irPayload = {
    meta: embedded.meta,
    lanes: embedded.lanes.map(({ id, label, code }) => ({ id, label, code })),
    nodes: embedded.nodes.map(({ id, type, lane, stage, label, sublabel, metric, status, x, y, w, h }) => ({
      id, type, lane, stage, label, sublabel, metric, status: status || 'normal', x, y, w, h
    })),
    edges: embedded.edges.map(({ id, source, target, role, label, feedback }) => ({
      id, source, target, role, label, feedback: Boolean(feedback)
    }))
  };

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escHtml(title)} · Infograph</title>
<style>
  :root {
    --page: ${pageBg};
    --canvas: ${cardBg};
    --surface: ${surfaceBg};
    --border: ${borderCol};
    --ink: ${ink};
    --muted: ${muted};
    --accent: ${accent};
    --positive: ${positive};
    --negative: ${negative};
    --warning: ${warning};
    --radius: 12px;
    --font-display: ${t.fonts.display};
    --font-sans: ${t.fonts.sans};
    --font-mono: ${t.fonts.mono};
    --shadow: ${isDark ? '0 18px 48px rgba(0, 0, 0, 0.42)' : '0 16px 42px rgba(17, 17, 17, 0.07)'};
  }
  * { box-sizing: border-box; }
  html { background: var(--page); }
  body {
    margin: 0;
    color: var(--ink);
    background: var(--page);
    font-family: var(--font-sans);
    -webkit-font-smoothing: antialiased;
    text-rendering: optimizeLegibility;
  }
  button { font: inherit; }
  .shell { max-width: 1480px; margin: 0 auto; padding: 26px 28px 44px; }

  .masthead {
    position: relative;
    padding: 20px 0 18px;
    border-bottom: 1px solid var(--border);
  }
  .masthead::before {
    content: "";
    position: absolute;
    top: 0; left: 0;
    width: 84px; height: 4px;
    background: var(--accent);
  }
  .eyebrow {
    margin: 0 0 9px;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.12em;
    color: var(--accent);
    text-transform: uppercase;
  }
  h1 {
    margin: 0;
    max-width: 980px;
    font-family: var(--font-display);
    font-size: clamp(26px, 3.2vw, 40px);
    line-height: 1.14;
    letter-spacing: -0.02em;
    font-weight: 750;
  }
  .lede {
    max-width: 920px;
    margin: 10px 0 0;
    color: var(--muted);
    font-size: 14.5px;
    line-height: 1.68;
  }

  .role-strip {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
    margin-top: 16px;
  }
  .role-chip {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 6px 11px;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--canvas);
    color: var(--ink);
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: border-color .15s ease, background .15s ease, color .15s ease;
  }
  .role-chip .dot {
    width: 7px; height: 7px;
    border-radius: 50%;
    background: var(--accent);
  }
  .role-chip .cnt {
    font-family: var(--font-mono);
    font-size: 11px;
    opacity: 0.72;
    font-variant-numeric: tabular-nums;
  }
  .role-chip:hover { border-color: var(--accent); }
  .role-chip:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .role-chip.active { background: var(--ink); border-color: var(--ink); color: var(--canvas); }
  .role-chip.active .dot { background: var(--canvas); }

  .metrics {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 1px;
    margin-top: 20px;
    background: var(--border);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
  }
  .metric {
    background: var(--canvas);
    padding: 15px 18px;
    min-height: 92px;
  }
  .metric .k {
    display: block;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 650;
    letter-spacing: 0.07em;
    color: var(--muted);
    text-transform: uppercase;
  }
  .metric .v {
    display: block;
    margin-top: 8px;
    font-family: var(--font-display);
    font-size: clamp(22px, 2.4vw, 32px);
    font-weight: 750;
    letter-spacing: -0.025em;
    line-height: 1.05;
    font-variant-numeric: tabular-nums;
  }
  .metric .d {
    display: block;
    margin-top: 6px;
    font-size: 12px;
    line-height: 1.5;
    color: var(--muted);
  }
  .metric.accent .v { color: var(--accent); }
  .metric.warn .v { color: var(--warning); }
  .metric.positive .v { color: var(--positive); }

  .section-head {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    justify-content: space-between;
    gap: 8px 16px;
    margin: 26px 0 12px;
  }
  .section-head h2 {
    margin: 0;
    font-family: var(--font-display);
    font-size: 20px;
    font-weight: 720;
  }
  .section-head .note {
    font-family: var(--font-mono);
    font-size: 11px;
    letter-spacing: 0.08em;
    color: var(--muted);
    text-transform: uppercase;
  }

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
    padding: 12px 16px;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
  }
  .flow-bar .title {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px;
  }
  .flow-bar .title strong { font-size: 13.5px; font-weight: 700; }
  .lineage {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 3px 9px;
    border: 1px solid var(--border);
    border-radius: 999px;
    background: var(--canvas);
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 650;
    color: var(--muted);
  }
  .lineage .dot { width: 6px; height: 6px; border-radius: 50%; background: var(--accent); }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }
  .view-switch {
    display: inline-flex;
    border: 1px solid var(--border);
    border-radius: 8px;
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
    padding: 7px 11px;
    cursor: pointer;
  }
  .view-btn.active { background: var(--ink); color: var(--canvas); }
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
    border-radius: 7px;
    cursor: pointer;
    transition: border-color .15s ease, background .15s ease;
  }
  .tool-btn:hover { border-color: var(--accent); }
  .tool-btn:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .tool-btn.primary { background: var(--ink); border-color: var(--ink); color: var(--canvas); }
  .zoom-readout {
    min-width: 48px;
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
    background: var(--page);
    border-bottom: 1px solid var(--border);
  }
  .flow-viewport svg {
    display: block;
    margin: 0 auto;
    background: var(--canvas);
    border-radius: 6px;
  }

  /* SVG focus states */
  .fc-node { cursor: pointer; transition: opacity .16s ease; }
  .fc-node:focus-visible { outline: none; }
  .fc-node:focus-visible .fc-shape,
  .fc-node.is-active .fc-shape { stroke: var(--accent); stroke-width: 3.2; }
  .fc-node.is-dimmed { opacity: 0.18; }
  .fc-edge, .fc-edge-label { transition: opacity .16s ease; }
  .fc-edge.is-related .fc-edge-path { stroke-width: 4; }
  .fc-edge.is-dimmed, .fc-edge-label.is-dimmed { opacity: 0.12; }

  /* Native Step-Flow View (Mobile default + desktop toggleable) */
  .step-flow {
    display: none;
    padding: 16px;
    background: var(--page);
    border-bottom: 1px solid var(--border);
  }
  .step-flow.is-visible { display: block; }
  .flow-viewport.is-hidden { display: none; }
  .stage-group {
    margin-bottom: 14px;
    border: 1px solid var(--border);
    border-radius: 10px;
    background: var(--canvas);
    overflow: hidden;
  }
  .stage-group-head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 8px 12px;
    background: var(--surface);
    border-bottom: 1px solid var(--border);
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    color: var(--muted);
  }
  .stage-cards { display: grid; gap: 10px; padding: 10px; }
  .step-card {
    border: 1px solid var(--border);
    border-left: 4px solid var(--accent);
    border-radius: 8px;
    padding: 11px 12px;
    background: var(--canvas);
    cursor: pointer;
  }
  .step-card.is-decision { border-left-color: var(--warning); }
  .step-card.is-alert { border-left-color: var(--negative); }
  .step-card.is-done { border-left-color: var(--positive); }
  .step-card.is-active { box-shadow: 0 0 0 2px var(--accent); }
  .step-card-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 6px;
  }
  .step-card h4 { margin: 0; font-size: 14.5px; font-weight: 700; line-height: 1.35; }
  .step-card .sub { margin: 4px 0 0; font-size: 12px; color: var(--muted); line-height: 1.45; }
  .step-links {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-top: 9px;
    padding-top: 8px;
    border-top: 1px dashed var(--border);
  }
  .step-jump {
    appearance: none;
    border: 1px solid var(--border);
    background: var(--surface);
    color: var(--ink);
    font-size: 11.5px;
    font-weight: 600;
    padding: 4px 8px;
    border-radius: 999px;
    cursor: pointer;
  }
  .step-jump.return { border-color: var(--negative); color: var(--negative); }
  .step-jump:hover { border-color: var(--accent); }

  /* Detail Inspector */
  .detail-panel {
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    gap: 16px;
    padding: 14px 16px;
    background: var(--canvas);
  }
  .detail-eyebrow {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
    margin-bottom: 6px;
  }
  .tag {
    display: inline-flex;
    align-items: center;
    padding: 2px 8px;
    border-radius: 999px;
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
  .detail-main h3 { margin: 0; font-size: 17px; font-weight: 720; line-height: 1.3; }
  .detail-main p { margin: 4px 0 0; color: var(--muted); font-size: 12.5px; line-height: 1.55; }
  .detail-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .detail-col {
    padding: 10px 11px;
    border: 1px solid var(--border);
    border-radius: 8px;
    background: var(--surface);
  }
  .detail-col .label {
    display: block;
    margin-bottom: 6px;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    color: var(--muted);
    text-transform: uppercase;
  }
  .detail-col ul { margin: 0; padding: 0; list-style: none; }
  .detail-col li {
    margin: 0 0 5px;
    font-size: 12px;
    line-height: 1.48;
  }
  .detail-empty { grid-column: 1 / -1; color: var(--muted); font-size: 12.5px; line-height: 1.6; }

  /* Theme-Synced Single Legend */
  .legend-card {
    margin-top: 14px;
    padding: 14px 16px;
    background: var(--canvas);
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  .legend-row { display: flex; flex-wrap: wrap; gap: 10px 18px; align-items: center; }
  .legend-row + .legend-row { margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--border); }
  .legend-title {
    flex: 0 0 64px;
    font-family: var(--font-mono);
    font-size: 11px;
    font-weight: 700;
    color: var(--muted);
    text-transform: uppercase;
  }
  .legend-item {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    font-size: 12px;
    color: var(--ink);
    white-space: nowrap;
  }
  .lg-swatch { display: inline-block; flex: none; }

  .rules { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
  .rule {
    position: relative;
    padding: 15px 18px 15px 20px;
    background: var(--canvas);
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }
  .rule::before {
    content: "";
    position: absolute;
    left: 0; top: 14px; bottom: 14px;
    width: 3px;
    background: var(--accent);
    border-radius: 0 3px 3px 0;
  }
  .rule.alert::before { background: var(--negative); }
  .rule.warn::before { background: var(--warning); }
  .rule.positive::before { background: var(--positive); }
  .rule .num { font-family: var(--font-mono); font-size: 11px; font-weight: 700; color: var(--muted); }
  .rule h3 { margin: 5px 0 0; font-size: 15px; font-weight: 720; }
  .rule p { margin: 5px 0 0; color: var(--muted); font-size: 12.5px; line-height: 1.62; }

  .footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 8px 20px;
    margin-top: 24px;
    padding-top: 14px;
    border-top: 1px solid var(--border);
    color: var(--muted);
    font-size: 11.5px;
  }
  .footer .mono { font-family: var(--font-mono); font-size: 11px; }

  @media (max-width: 1080px) {
    .shell { padding: 20px 18px 36px; }
    .metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .detail-panel { grid-template-columns: 1fr; }
  }
  @media (max-width: 640px) {
    .shell { padding: 14px 12px 28px; }
    h1 { font-size: 25px; }
    .lede { font-size: 13.5px; }
    .metrics { grid-template-columns: repeat(2, minmax(0, 1fr)); }
    .metric { padding: 12px 13px; }
    .rules { grid-template-columns: 1fr; }
    .detail-grid { grid-template-columns: 1fr; }
    .legend-title { flex-basis: 100%; }
    .diagram-only-ctrl { display: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after { transition: none !important; animation: none !important; scroll-behavior: auto !important; }
  }
</style>
</head>
<body>
<div class="shell">
  <header class="masthead">
    <p class="eyebrow">${escHtml(eyebrow)}</p>
    <h1>${escHtml(title)}</h1>
    ${subtitle ? `<p class="lede">${escHtml(subtitle)}</p>` : ''}
    ${roleStripHtml}
  </header>

  ${metricsHtml}

  <div class="section-head">
    <h2>端到端流程图</h2>
    <span class="note">${escHtml(t.name)} · ${embedded.canvas.direction} LAYOUT</span>
  </div>

  <section class="flow-card" aria-label="${escHtml(title)}">
    <div class="flow-bar">
      <div class="title">
        <strong>交互流程图</strong>
        <span class="lineage"><span class="dot"></span>${escHtml(t.id.toUpperCase())} · ${embedded.nodes.length} NODES · ${embedded.edges.length} EDGES</span>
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
    </div>

    <div class="flow-viewport" id="flow-viewport">
      ${inlineSvg}
    </div>

    <div class="step-flow" id="step-flow" aria-label="步骤卡片视图"></div>

    <div class="detail-panel" id="detail-panel" aria-live="polite">
      <div class="detail-empty">点击任意节点或步骤卡片，高亮其上下游完整链路，并查看角色归属、类型与出入边条件。</div>
    </div>
  </section>

  <section class="legend-card" aria-label="流程视觉图例">
    <div class="legend-row">
      <span class="legend-title">节点</span>
      ${nodeItems.map(item => `<span class="legend-item">${renderLegendSwatchSvg(item)}${escHtml(item.label)}</span>`).join('')}
    </div>
    <div class="legend-row">
      <span class="legend-title">连线</span>
      ${edgeItems.map(item => `<span class="legend-item">${renderLegendEdgeSvg(item)}${escHtml(item.label)}</span>`).join('')}
    </div>
  </section>

  ${rulesHtml}

  <footer class="footer">
    <span>${escHtml(title)} · ${embedded.nodes.length} 节点 / ${embedded.edges.length} 连接${embedded.lanes.length ? ` / ${embedded.lanes.length} 角色泳道` : ''}</span>
    <span class="mono">INFOGRAPH MASTER · ${escHtml(t.id.toUpperCase())} · PROCESSIR SINGLE-SOURCE COMPILER</span>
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
  let activeNodeId = null;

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

  function fitWidth() {
    const avail = Math.max(240, viewport.clientWidth - 26);
    setZoom(Math.min(1, avail / BASE_W));
  }

  function setView(mode) {
    const isSteps = mode === "steps";
    stepFlow.classList.toggle("is-visible", isSteps);
    viewport.classList.toggle("is-hidden", isSteps);
    btnSteps.classList.toggle("active", isSteps);
    btnDiagram.classList.toggle("active", !isSteps);
    if (!isSteps) fitWidth();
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
    activeNodeId = null;
    applyLaneFilter(activeLane);
    detailPanel.innerHTML = '<div class="detail-empty">点击任意节点或步骤卡片，高亮其上下游完整链路，并查看角色归属、类型与出入边条件。</div>';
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
      stepFlow.querySelectorAll(".step-card").forEach(c => { c.style.display = ""; });
      return;
    }
    const laneNodes = new Set(IR.nodes.filter(n => n.lane === laneId).map(n => n.id));
    nodeEls.forEach((el, nid) => {
      el.classList.remove("is-active");
      el.classList.toggle("is-dimmed", !laneNodes.has(nid));
    });
    edgeGroups.forEach((els, eid) => {
      const e = IR.edges.find(x => x.id === eid);
      const keep = e && (laneNodes.has(e.source) || laneNodes.has(e.target));
      els.forEach(el => {
        el.classList.toggle("is-related", Boolean(keep));
        el.classList.toggle("is-dimmed", !keep);
      });
    });
    stepFlow.querySelectorAll(".step-card").forEach(c => {
      c.style.display = c.getAttribute("data-lane") === laneId ? "" : "none";
    });
  }

  function selectNode(id) {
    const node = nodeById.get(id);
    if (!node) return;
    activeNodeId = id;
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
  document.getElementById("fit-width").addEventListener("click", fitWidth);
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
