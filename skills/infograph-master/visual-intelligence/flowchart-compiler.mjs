// Deterministic, zero-dependency ProcessIR compiler, layered/swimlane layout engine,
// orthogonal multi-edge + perimeter-return router, tasteful multi-style SVG renderer,
// and geometric + aesthetic quality auditor.
// Works identically in Node.js (ESM) and browser environments.

export const DEFAULT_THEMES = {
  'editorial-print': {
    id: 'editorial-print',
    name: 'Editorial Print',
    zhName: '出版编辑风',
    nodeStyle: 'editorial',
    fonts: {
      display: "Georgia, 'Songti SC', 'Noto Serif SC', 'STSong', serif",
      sans: "'Helvetica Neue', 'PingFang SC', 'Hiragino Sans GB', 'Noto Sans SC', sans-serif",
      mono: "'SFMono-Regular', Menlo, Consolas, monospace"
    },
    canvas: { bg: '#F6F2EA', pattern: 'ruled-paper', patternColor: 'rgba(62, 56, 46, 0.045)', border: '#DDD5C7', padding: 44, headerHeight: 86, footerHeight: 38 },
    text: { eyebrow: '#8A6D4F', title: '#1C1915', subtitle: '#5D554B', primary: '#1E1B18', secondary: '#665E53', muted: '#8A8175', inverse: '#FAF7F2' },
    lane: { headerWidth: 112, evenBg: 'rgba(255, 255, 255, 0.34)', oddBg: 'rgba(232, 224, 210, 0.24)', divider: '#DCD3C4', labelColor: '#3D372F', codeColor: '#9C8469', headerBg: 'rgba(235, 228, 216, 0.42)' },
    zone: { fill: 'rgba(196, 69, 43, 0.035)', stroke: '#C9B9A3', dash: '4 4', labelBg: '#F6F2EA', labelColor: '#7B654E', radius: 6 },
    node: { radius: 3, fill: '#FFFDF9', stroke: '#CFC6B8', strokeWidth: 1, topRuleColor: '#27231E', topRuleWidth: 2.2, shadow: 'none', startFill: '#1E1B18', startStroke: '#1E1B18', startText: '#FAF7F2', endFill: '#2F5E4E', endStroke: '#2F5E4E', endText: '#FAF7F2', decisionFill: '#FAF5EB', decisionStroke: '#B8894B', milestoneFill: '#24201B', milestoneStroke: '#24201B', milestoneText: '#FAF7F2', codeColor: '#9A7D5B' },
    status: {
      normal: { bg: '#ECE7DD', text: '#4D463D', dot: '#5F7A6A' },
      watch: { bg: '#F7EBDA', text: '#8B5A1B', dot: '#C68324' },
      alert: { bg: '#F8E3DE', text: '#A6341D', dot: '#C4452B' },
      done: { bg: '#E1EFE8', text: '#255846', dot: '#2E7D5E' }
    },
    edge: {
      cornerRadius: 8, lineJump: true, jumpRadius: 5.5, originDot: true, arrowStyle: 'chevron',
      roles: {
        primary: { stroke: '#24201B', width: 2.3, dash: '', opacity: 1 },
        handoff: { stroke: '#564E43', width: 1.8, dash: '', opacity: 0.95 },
        branch: { stroke: '#8A8072', width: 1.45, dash: '', opacity: 0.92 },
        return: { stroke: '#C4452B', width: 1.5, dash: '5 4', opacity: 0.92 },
        async: { stroke: '#8E8578', width: 1.3, dash: '2 4', opacity: 0.85 }
      },
      labelBg: '#F6F2EA', labelBorder: '#DCD3C4', labelText: '#474038'
    },
    layout: { colGap: 96, rowGap: 34, lanePadY: 28, perimeterGap: 34 }
  }
};

// Synthesize a full flowchart-compiler theme from any unified Iconic Visual World (report-themes.json V3).
export function synthesizeFlowchartThemeFromWorld(world, baseTheme = DEFAULT_THEMES['editorial-print']) {
  const c = world.colors;
  const isDark = world.mode === 'dark';
  const nodeStyleMap = {
    'nature-plate': 'swiss',
    'ft-editorial': 'editorial',
    'tufte-unigrid': 'swiss',
    'feltron-nocturne': 'obsidian',
    'imhof-atlas': 'editorial',
    'pandemic-ledger': 'editorial',
    'scmp-cutaway': 'editorial',
    'data-humanism': 'sketch',
    'beck-transit': 'transit',
    'braun-instrument': 'instrument'
  };
  const patternMap = {
    'nature-plate': 'none',
    'ft-editorial': 'ruled-paper',
    'tufte-unigrid': 'blueprint-grid',
    'feltron-nocturne': 'dot-grid',
    'imhof-atlas': 'ruled-paper',
    'pandemic-ledger': 'none',
    'scmp-cutaway': 'ruled-paper',
    'data-humanism': 'ruled-paper',
    'beck-transit': 'none',
    'braun-instrument': 'dot-grid'
  };
  const nodeStyle = nodeStyleMap[world.id] || baseTheme.nodeStyle || 'editorial';
  const pattern = patternMap[world.id] ?? baseTheme.canvas?.pattern ?? 'none';
  const radius = world.id === 'data-humanism' ? 12 : world.id === 'beck-transit' ? 14 : world.id === 'braun-instrument' ? 3 : (world.radius ?? 0);
  const cornerRadius = world.id === 'tufte-unigrid' || world.id === 'braun-instrument' ? 3 : world.id === 'data-humanism' ? 14 : world.id === 'beck-transit' ? 12 : 8;
  const arrowStyle = world.flowchart?.arrowStyle === 'chevron' ? 'chevron' : 'solid';
  const primaryStroke = (world.id === 'beck-transit' || world.id === 'pandemic-ledger' || world.id === 'feltron-nocturne' || world.id === 'ft-editorial' || world.id === 'data-humanism')
    ? c.accent
    : c.ink;

  return {
    ...baseTheme,
    id: world.id,
    mode: world.mode,
    name: world.name,
    zhName: world.name,
    lineage: world.lineage,
    bestFor: world.bestFor,
    nodeStyle,
    fonts: {
      display: String(world.fonts.display || '').replace(/"/g, "'"),
      sans: String(world.fonts.body || '').replace(/"/g, "'"),
      mono: String(world.fonts.mono || '').replace(/"/g, "'")
    },
    canvas: {
      ...baseTheme.canvas,
      bg: c.canvas,
      pattern,
      patternColor: isDark ? 'rgba(143, 153, 168, 0.16)' : 'rgba(30, 34, 40, 0.055)',
      border: c.border
    },
    text: {
      eyebrow: c.muted,
      title: c.ink,
      subtitle: c.muted,
      primary: c.ink,
      secondary: c.muted,
      muted: c.muted,
      inverse: c.onAccent
    },
    lane: {
      ...baseTheme.lane,
      evenBg: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.36)',
      oddBg: isDark ? 'rgba(255, 255, 255, 0.045)' : 'rgba(0, 0, 0, 0.025)',
      divider: c.border,
      labelColor: c.ink,
      codeColor: c.muted,
      headerBg: c.subtle
    },
    zone: {
      ...baseTheme.zone,
      fill: isDark ? 'rgba(255, 90, 31, 0.06)' : 'rgba(0, 0, 0, 0.022)',
      stroke: c.border,
      labelBg: c.canvas,
      labelColor: c.muted,
      radius: Math.max(2, radius)
    },
    node: {
      ...baseTheme.node,
      radius,
      fill: c.surface,
      stroke: c.border,
      strokeWidth: nodeStyle === 'transit' ? 1.8 : 1,
      topRuleColor: primaryStroke,
      topRuleWidth: world.id === 'tufte-unigrid' || world.id === 'pandemic-ledger' ? 2.6 : 2.0,
      shadow: isDark ? 'dark' : 'none',
      startFill: c.ink,
      startStroke: c.ink,
      startText: c.canvas,
      endFill: c.positive,
      endStroke: c.positive,
      endText: isDark ? c.canvas : '#FFFFFF',
      decisionFill: c.subtle,
      decisionStroke: c.warning,
      milestoneFill: c.accent,
      milestoneStroke: c.accent,
      milestoneText: c.onAccent,
      codeColor: c.muted
    },
    status: {
      normal: { bg: c.subtle, text: c.ink, dot: c.info },
      watch: { bg: c.subtle, text: c.warning, dot: c.warning },
      alert: { bg: c.subtle, text: c.negative, dot: c.negative },
      done: { bg: c.subtle, text: c.positive, dot: c.positive }
    },
    edge: {
      ...baseTheme.edge,
      cornerRadius,
      arrowStyle,
      roles: {
        primary: { stroke: primaryStroke, width: nodeStyle === 'transit' ? 3.2 : 2.3, dash: '', opacity: 1 },
        handoff: { stroke: world.series?.[1] || c.info, width: nodeStyle === 'transit' ? 2.6 : 1.8, dash: '', opacity: 0.95 },
        branch: { stroke: c.muted, width: 1.5, dash: '', opacity: 0.92 },
        return: { stroke: c.negative, width: 1.6, dash: '5 4', opacity: 0.94 },
        async: { stroke: c.muted, width: 1.35, dash: '2 4', opacity: 0.85 }
      },
      labelBg: c.canvas,
      labelBorder: c.border,
      labelText: c.ink
    }
  };
}

export function buildFlowchartThemesFromWorlds(reportThemePack, legacyThemes = DEFAULT_THEMES) {
  const merged = { ...legacyThemes };
  const worlds = reportThemePack?.themes || {};
  for (const [id, world] of Object.entries(worlds)) {
    const mapped = world.flowchart?.mappedFlowchartTheme;
    const base = (mapped && legacyThemes[mapped]) || legacyThemes['editorial-print'] || DEFAULT_THEMES['editorial-print'];
    merged[id] = synthesizeFlowchartThemeFromWorld(world, base);
  }
  return merged;
}

const VALID_NODE_TYPES = new Set(['start', 'end', 'step', 'decision', 'gateway', 'milestone', 'metric', 'artifact']);
const VALID_EDGE_ROLES = new Set(['primary', 'handoff', 'branch', 'return', 'async']);
const VALID_STATUS = new Set(['normal', 'watch', 'alert', 'done']);

export function escXml(s) {
  return String(s ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function svgFont(s) {
  return escXml(String(s ?? '').replace(/"/g, "'"));
}

export function estimateTextWidth(str, fontSize = 13) {
  let width = 0;
  for (const ch of String(str ?? '')) {
    const code = ch.codePointAt(0);
    if (code >= 0x2e80 && code <= 0x9fff || code >= 0xf900 && code <= 0xfaff || code >= 0xff00 && code <= 0xffef) {
      width += fontSize * 0.98;
    } else if (ch === ' ') {
      width += fontSize * 0.34;
    } else if (/[MW@#%&]/.test(ch)) {
      width += fontSize * 0.78;
    } else if (/[A-Z]/.test(ch)) {
      width += fontSize * 0.65;
    } else if (/[ilI1.,:;!|']/.test(ch)) {
      width += fontSize * 0.34;
    } else {
      width += fontSize * 0.56;
    }
  }
  return Math.ceil(width);
}

export function validateProcessIR(ir) {
  const errors = [];
  if (!ir || typeof ir !== 'object') return { ok: false, errors: ['ProcessIR must be an object'] };
  if (!Array.isArray(ir.nodes) || ir.nodes.length === 0) errors.push('nodes must be a non-empty array');
  if (!Array.isArray(ir.edges)) errors.push('edges must be an array');
  if (errors.length) return { ok: false, errors };

  const laneIds = new Set();
  const lanes = Array.isArray(ir.lanes) ? ir.lanes : [];
  for (const l of lanes) {
    const id = typeof l === 'string' ? l : l?.id;
    if (!id || typeof id !== 'string') errors.push('lane missing string id');
    else if (laneIds.has(id)) errors.push(`duplicate lane id: ${id}`);
    else laneIds.add(id);
  }

  const nodeIds = new Set();
  for (const n of ir.nodes) {
    if (!n || typeof n.id !== 'string' || !n.id.trim()) {
      errors.push('node missing non-empty string id');
      continue;
    }
    if (nodeIds.has(n.id)) errors.push(`duplicate node id: ${n.id}`);
    nodeIds.add(n.id);
    if (!n.label || typeof n.label !== 'string') errors.push(`node ${n.id} missing label`);
    if (n.type && !VALID_NODE_TYPES.has(n.type)) errors.push(`node ${n.id} invalid type: ${n.type}`);
    if (n.status && !VALID_STATUS.has(n.status)) errors.push(`node ${n.id} invalid status: ${n.status}`);
    if (lanes.length > 0 && n.lane && !laneIds.has(n.lane)) errors.push(`node ${n.id} references unknown lane: ${n.lane}`);
    if (lanes.length > 0 && !n.lane) errors.push(`node ${n.id} missing lane while lanes are declared`);
  }

  const edgeIds = new Set();
  for (const e of ir.edges) {
    if (!e || typeof e.id !== 'string' || !e.id.trim()) {
      errors.push('edge missing non-empty string id');
      continue;
    }
    if (edgeIds.has(e.id)) errors.push(`duplicate edge id: ${e.id}`);
    edgeIds.add(e.id);
    if (!nodeIds.has(e.source)) errors.push(`edge ${e.id} unknown source: ${e.source}`);
    if (!nodeIds.has(e.target)) errors.push(`edge ${e.id} unknown target: ${e.target}`);
    if (e.source === e.target) errors.push(`edge ${e.id} self-loop not supported in linear layout`);
    if (e.role && !VALID_EDGE_ROLES.has(e.role)) errors.push(`edge ${e.id} invalid role: ${e.role}`);
  }

  if (Array.isArray(ir.zones)) {
    const zoneIds = new Set();
    for (const z of ir.zones) {
      if (!z?.id) errors.push('zone missing id');
      else if (zoneIds.has(z.id)) errors.push(`duplicate zone id: ${z.id}`);
      else zoneIds.add(z.id);
      if (!Array.isArray(z?.nodes) || !z.nodes.length) errors.push(`zone ${z?.id} missing nodes`);
      else {
        for (const nid of z.nodes) {
          if (!nodeIds.has(nid)) errors.push(`zone ${z.id} references unknown node: ${nid}`);
        }
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

function normalizeLanes(lanes = []) {
  return lanes.map((l, idx) =>
    typeof l === 'string'
      ? { id: l, label: l, code: `L${idx + 1}` }
      : { id: l.id, label: l.label || l.id, code: l.code || `L${idx + 1}` }
  );
}

export const VALID_CONNECTORS = new Set(['auto', 'orthogonal', 'chamfer', 'curved', 'rail']);

function resolveVisualGrammar(theme, connectorOpt = 'auto') {
  const id = theme.id || '';
  const ns = theme.nodeStyle || 'editorial';
  let nodeStyle = ns;
  if (id === 'braun-instrument') nodeStyle = 'instrument';
  else if (id === 'data-humanism') nodeStyle = 'sketch';
  else if (id === 'nature-plate') nodeStyle = 'swiss';

  let connectorStyle = 'orthogonal';
  let laneStyle = 'blueprint';
  let labelStyle = 'pill';

  if (nodeStyle === 'editorial') {
    connectorStyle = id === 'pandemic-ledger' ? 'orthogonal' : 'curved';
    laneStyle = 'hairline';
    labelStyle = 'halo';
  } else if (nodeStyle === 'sketch') {
    connectorStyle = 'curved';
    laneStyle = 'organic';
    labelStyle = 'halo';
  } else if (nodeStyle === 'transit') {
    connectorStyle = 'rail';
    laneStyle = 'track';
    labelStyle = 'pill';
  } else if (nodeStyle === 'obsidian') {
    connectorStyle = 'chamfer';
    laneStyle = 'channel';
    labelStyle = 'chip';
  } else if (nodeStyle === 'instrument') {
    connectorStyle = 'orthogonal';
    laneStyle = 'channel';
    labelStyle = 'spec';
  } else if (nodeStyle === 'swiss') {
    connectorStyle = 'orthogonal';
    laneStyle = id === 'tufte-unigrid' ? 'hairline' : 'blueprint';
    labelStyle = 'spec';
  } else {
    connectorStyle = 'curved';
    laneStyle = 'hairline';
    labelStyle = 'pill';
  }

  const reqConn = String(connectorOpt || 'auto').trim().toLowerCase();
  if (reqConn !== 'auto' && VALID_CONNECTORS.has(reqConn)) {
    connectorStyle = reqConn;
  }

  return { nodeStyle, connectorStyle, laneStyle, labelStyle };
}

function measureNode(node, theme) {
  const type = node.type || 'step';
  const grammar = resolveVisualGrammar(theme);
  const isTransit = grammar.nodeStyle === 'transit';
  const isInstrument = grammar.nodeStyle === 'instrument';
  const isSwiss = grammar.nodeStyle === 'swiss';
  const labelW = estimateTextWidth(node.label, type === 'start' || type === 'end' ? 12.5 : 13.5);
  const subW = node.sublabel ? estimateTextWidth(node.sublabel, 11) : 0;
  const metricW = node.metric ? estimateTextWidth(node.metric, 10.5) + 22 : 0;
  const codeW = node.code ? estimateTextWidth(node.code, 10) + 12 : 0;

  if (isTransit || isInstrument) {
    if (type === 'start' || type === 'end') {
      const w = Math.max(128, labelW + 46, subW + 42);
      const h = node.sublabel ? 54 : 44;
      return { w: Math.ceil(w / 4) * 4, h };
    }
    const w = Math.max(172, labelW + 58, subW + 56, codeW + metricW + 60);
    const h = node.sublabel || node.metric ? 70 : 54;
    return { w: Math.ceil(w / 4) * 4, h };
  }

  if (type === 'start' || type === 'end') {
    const w = Math.max(120, labelW + 46, subW + 38);
    const h = node.sublabel ? 54 : 42;
    return { w: Math.ceil(w / 4) * 4, h };
  }

  if (type === 'decision' || type === 'gateway') {
    const extraW = isSwiss ? 58 : 50;
    const w = Math.max(168, labelW + extraW, subW + extraW - 4, metricW + codeW + 62);
    const h = node.sublabel || node.metric ? 70 : 54;
    return { w: Math.ceil(w / 4) * 4, h };
  }

  if (type === 'milestone') {
    const w = Math.max(166, labelW + 46, subW + 40, metricW + codeW + 36);
    const h = node.sublabel || node.metric ? 74 : 58;
    return { w: Math.ceil(w / 4) * 4, h };
  }

  const topLineW = codeW + metricW + 24;
  const w = Math.max(154, labelW + 36, subW + 36, topLineW);
  const hasTopMeta = Boolean(node.code || node.metric);
  const hasSub = Boolean(node.sublabel);
  const h = hasTopMeta && hasSub ? 78 : (hasTopMeta || hasSub ? 64 : 48);
  return { w: Math.ceil(w / 4) * 4, h };
}

// Separate forward DAG edges from return/feedback edges; detect undeclared cycles cleanly.
function classifyEdgesAndRank(nodes, edges) {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  const explicitReturn = new Set();
  const forwardCandidates = [];
  for (const e of edges) {
    if (e.role === 'return') explicitReturn.add(e.id);
    else forwardCandidates.push(e);
  }

  // DFS back-edge detection on forwardCandidates
  const state = new Map(nodes.map(n => [n.id, 0])); // 0=unvisited, 1=visiting, 2=done
  const adj = new Map(nodes.map(n => [n.id, []]));
  for (const e of forwardCandidates) adj.get(e.source).push(e);

  const undeclaredCycleEdges = new Set();
  function dfs(u) {
    state.set(u, 1);
    for (const e of adj.get(u)) {
      const s = state.get(e.target);
      if (s === 1) {
        undeclaredCycleEdges.add(e.id);
      } else if (s === 0) {
        dfs(e.target);
      }
    }
    state.set(u, 2);
  }
  for (const n of nodes) {
    if (state.get(n.id) === 0) dfs(n.id);
  }

  const forwardEdges = forwardCandidates.filter(e => !undeclaredCycleEdges.has(e.id));
  const indeg = new Map(nodes.map(n => [n.id, 0]));
  const out = new Map(nodes.map(n => [n.id, []]));
  for (const e of forwardEdges) {
    out.get(e.source).push(e.target);
    indeg.set(e.target, indeg.get(e.target) + 1);
  }

  const rank = new Map(nodes.map(n => [n.id, 0]));
  const q = nodes.filter(n => indeg.get(n.id) === 0).map(n => n.id);
  while (q.length) {
    const u = q.shift();
    for (const v of out.get(u)) {
      rank.set(v, Math.max(rank.get(v), rank.get(u) + 1));
      indeg.set(v, indeg.get(v) - 1);
      if (indeg.get(v) === 0) q.push(v);
    }
  }

  // Respect explicit integer stage override if supplied
  for (const n of nodes) {
    if (Number.isInteger(n.stage) && n.stage >= 0) {
      rank.set(n.id, n.stage);
    }
  }

  // Compact stage indices to contiguous 0..K-1 while preserving order
  const uniqueStages = [...new Set(rank.values())].sort((a, b) => a - b);
  const compact = new Map(uniqueStages.map((s, idx) => [s, idx]));
  for (const n of nodes) rank.set(n.id, compact.get(rank.get(n.id)));

  // Normalize any forward edge whose explicit stage makes target.stage < source.stage into feedback routing
  const isFeedbackEdge = new Map();
  for (const e of edges) {
    const sr = rank.get(e.source), tr = rank.get(e.target);
    const feedback = explicitReturn.has(e.id) || undeclaredCycleEdges.has(e.id) || tr < sr;
    isFeedbackEdge.set(e.id, feedback);
  }

  return {
    rank,
    stageCount: uniqueStages.length,
    isFeedbackEdge,
    undeclaredCycles: [...undeclaredCycleEdges],
    forwardEdges: edges.filter(e => !isFeedbackEdge.get(e.id))
  };
}

// Barycenter ordering heuristic for lane-less layered graphs to reduce crossings
function orderStagesWithoutLanes(nodes, forwardEdges, rank, stageCount) {
  const columns = Array.from({ length: stageCount }, () => []);
  for (const n of nodes) columns[rank.get(n.id)].push(n);

  const pos = new Map();
  const refreshPos = () => {
    for (const col of columns) col.forEach((n, idx) => pos.set(n.id, idx));
  };
  refreshPos();

  const parents = new Map(nodes.map(n => [n.id, []]));
  const children = new Map(nodes.map(n => [n.id, []]));
  for (const e of forwardEdges) {
    parents.get(e.target).push(e.source);
    children.get(e.source).push(e.target);
  }

  const avg = (ids, fallback) =>
    ids.length ? ids.reduce((s, id) => s + (pos.get(id) ?? 0), 0) / ids.length : fallback;

  for (let pass = 0; pass < 3; pass++) {
    for (let s = 1; s < stageCount; s++) {
      columns[s].sort((a, b) => avg(parents.get(a.id), pos.get(a.id)) - avg(parents.get(b.id), pos.get(b.id)));
      refreshPos();
    }
    for (let s = stageCount - 2; s >= 0; s--) {
      columns[s].sort((a, b) => avg(children.get(a.id), pos.get(a.id)) - avg(children.get(b.id), pos.get(b.id)));
      refreshPos();
    }
  }

  return columns;
}

function rectsOverlap(a, b, pad = 0) {
  return !(
    a.x + a.w + pad <= b.x ||
    b.x + b.w + pad <= a.x ||
    a.y + a.h + pad <= b.y ||
    b.y + b.h + pad <= a.y
  );
}

function segmentIntersectsRect(p1, p2, rect, inset = 1) {
  const rx1 = rect.x + inset, ry1 = rect.y + inset;
  const rx2 = rect.x + rect.w - inset, ry2 = rect.y + rect.h - inset;
  if (Math.abs(p1.y - p2.y) < 0.5) {
    // Horizontal segment
    const y = p1.y;
    const x1 = Math.min(p1.x, p2.x), x2 = Math.max(p1.x, p2.x);
    return y > ry1 && y < ry2 && x2 > rx1 && x1 < rx2;
  }
  if (Math.abs(p1.x - p2.x) < 0.5) {
    // Vertical segment
    const x = p1.x;
    const y1 = Math.min(p1.y, p2.y), y2 = Math.max(p1.y, p2.y);
    return x > rx1 && x < rx2 && y2 > ry1 && y1 < ry2;
  }
  return false;
}

function simplifyPolyline(pts) {
  const out = [];
  for (const p of pts) {
    const prev = out[out.length - 1];
    if (prev && Math.abs(prev.x - p.x) < 0.5 && Math.abs(prev.y - p.y) < 0.5) continue;
    out.push({ x: Math.round(p.x * 10) / 10, y: Math.round(p.y * 10) / 10 });
  }
  // Remove collinear middle points
  const clean = [];
  for (let i = 0; i < out.length; i++) {
    const a = clean[clean.length - 1];
    const b = out[i];
    const c = out[i + 1];
    if (a && c) {
      const sameX = Math.abs(a.x - b.x) < 0.5 && Math.abs(b.x - c.x) < 0.5;
      const sameY = Math.abs(a.y - b.y) < 0.5 && Math.abs(b.y - c.y) < 0.5;
      if (sameX || sameY) continue;
    }
    clean.push(b);
  }
  return clean;
}

function findClearHorizontalY(minX, maxX, preferredY, allNodes, excludeIds, candidateYs) {
  const isClear = (y) => {
    for (const n of allNodes) {
      if (excludeIds.has(n.id)) continue;
      if (n.x + n.w < minX - 4 || n.x > maxX + 4) continue;
      if (y > n.y - 10 && y < n.y + n.h + 10) return false;
    }
    return true;
  };
  if (isClear(preferredY)) return preferredY;
  const sorted = [...candidateYs].sort((a, b) => Math.abs(a - preferredY) - Math.abs(b - preferredY));
  for (const y of sorted) {
    if (isClear(y)) return y;
  }
  return sorted[0] ?? preferredY;
}

function findClearVerticalX(minY, maxY, preferredX, allNodes, excludeIds, candidateXs) {
  const isClear = (x) => {
    for (const n of allNodes) {
      if (excludeIds.has(n.id)) continue;
      if (n.y + n.h < minY - 4 || n.y > maxY + 4) continue;
      if (x > n.x - 10 && x < n.x + n.w + 10) return false;
    }
    return true;
  };
  if (isClear(preferredX)) return preferredX;
  const sorted = [...candidateXs].sort((a, b) => Math.abs(a - preferredX) - Math.abs(b - preferredX));
  for (const x of sorted) {
    if (isClear(x)) return x;
  }
  return sorted[0] ?? preferredX;
}

function isVerticalClear(x, y1, y2, allNodes, excludeIds) {
  const lo = Math.min(y1, y2), hi = Math.max(y1, y2);
  for (const n of allNodes) {
    if (excludeIds.has(n.id)) continue;
    if (x > n.x - 8 && x < n.x + n.w + 8 && hi > n.y - 6 && lo < n.y + n.h + 6) return false;
  }
  return true;
}

function isHorizontalClear(y, x1, x2, allNodes, excludeIds) {
  const lo = Math.min(x1, x2), hi = Math.max(x1, x2);
  for (const n of allNodes) {
    if (excludeIds.has(n.id)) continue;
    if (y > n.y - 8 && y < n.y + n.h + 8 && hi > n.x - 6 && lo < n.x + n.w + 6) return false;
  }
  return true;
}

function resolveDirection(rawDir, stageCount, laneCount) {
  const norm = String(rawDir || 'RIGHT').trim().toUpperCase();
  if (norm === 'DOWN' || norm === 'TB' || norm === 'TD' || norm === 'VERTICAL') return 'DOWN';
  if (norm === 'RIGHT-WRAP' || norm === 'WRAP' || norm === 'ACTS' || norm === 'BANDED' || norm === 'HORIZONTAL-WRAP') {
    return 'RIGHT-WRAP';
  }
  if (norm === 'AUTO') {
    if (stageCount >= 9 || (stageCount >= 7 && laneCount >= 4)) return 'DOWN';
    return 'RIGHT';
  }
  return 'RIGHT';
}

function partitionStagesIntoBands(stageCount, phases, forwardEdges, rank, maxStagesPerBand) {
  // 1. Respect explicit ir.phases when >= 2 valid phase ranges are authored
  if (Array.isArray(phases) && phases.length >= 2) {
    const sorted = [...phases]
      .filter(p => Number.isFinite(p.fromStage) && Number.isFinite(p.toStage))
      .sort((a, b) => a.fromStage - b.fromStage);
    const covered = new Set();
    const bands = [];
    for (const ph of sorted) {
      const from = Math.max(0, Math.floor(ph.fromStage));
      const to = Math.min(stageCount - 1, Math.floor(ph.toStage));
      const stages = [];
      for (let s = from; s <= to; s++) {
        if (!covered.has(s)) {
          covered.add(s);
          stages.push(s);
        }
      }
      if (stages.length > 0) {
        bands.push({
          index: bands.length,
          code: ph.code || `ACT ${String(bands.length + 1).padStart(2, '0')}`,
          label: ph.label || `STAGE ${String(stages[0] + 1).padStart(2, '0')}–${String(stages[stages.length - 1] + 1).padStart(2, '0')}`,
          stageRange: `S${String(stages[0] + 1).padStart(2, '0')}–S${String(stages[stages.length - 1] + 1).padStart(2, '0')}`,
          stages
        });
      }
    }
    const leftover = [];
    for (let s = 0; s < stageCount; s++) if (!covered.has(s)) leftover.push(s);
    if (leftover.length > 0) {
      bands.push({
        index: bands.length,
        code: `ACT ${String(bands.length + 1).padStart(2, '0')}`,
        label: `STAGE ${String(leftover[0] + 1).padStart(2, '0')}–${String(leftover[leftover.length - 1] + 1).padStart(2, '0')}`,
        stageRange: `S${String(leftover[0] + 1).padStart(2, '0')}–S${String(leftover[leftover.length - 1] + 1).padStart(2, '0')}`,
        stages: leftover
      });
    }
    if (bands.length >= 2) return bands;
  }

  // 2. Automatic balanced horizontal wrap with minimum-cut boundary selection
  const cap = Math.max(3, Math.min(8, maxStagesPerBand || 5));
  if (stageCount <= cap) {
    return [{
      index: 0,
      code: 'ACT 01',
      label: `STAGE 01–${String(stageCount).padStart(2, '0')}`,
      stageRange: `S01–S${String(stageCount).padStart(2, '0')}`,
      stages: Array.from({ length: stageCount }, (_, i) => i)
    }];
  }

  const bandCount = Math.ceil(stageCount / cap);
  const boundaryCross = Array.from({ length: Math.max(0, stageCount - 1) }, () => 0);
  for (const e of forwardEdges) {
    const sr = rank.get(e.source), tr = rank.get(e.target);
    for (let s = sr; s < tr; s++) boundaryCross[s]++;
  }

  const cuts = [0];
  for (let b = 1; b < bandCount; b++) {
    const ideal = Math.round((stageCount * b) / bandCount);
    const prevCut = cuts[b - 1];
    const remainingBands = bandCount - b;
    const minCut = Math.max(prevCut + 2, stageCount - remainingBands * cap);
    const maxCut = Math.min(prevCut + cap, stageCount - remainingBands * 2);
    let bestCut = Math.max(minCut, Math.min(maxCut, ideal));
    let bestScore = Infinity;
    for (let c = minCut; c <= maxCut; c++) {
      const score = (boundaryCross[c - 1] || 0) * 3 + Math.abs(c - ideal) * 2.2;
      if (score < bestScore) {
        bestScore = score;
        bestCut = c;
      }
    }
    cuts.push(bestCut);
  }
  cuts.push(stageCount);

  const bands = [];
  for (let b = 0; b < bandCount; b++) {
    const stages = [];
    for (let s = cuts[b]; s < cuts[b + 1]; s++) stages.push(s);
    bands.push({
      index: b,
      code: `ACT ${String(b + 1).padStart(2, '0')}`,
      label: `STAGE ${String(stages[0] + 1).padStart(2, '0')}–${String(stages[stages.length - 1] + 1).padStart(2, '0')}`,
      stageRange: `S${String(stages[0] + 1).padStart(2, '0')}–S${String(stages[stages.length - 1] + 1).padStart(2, '0')}`,
      stages
    });
  }
  return bands;
}

const EDGE_ROLE_PRIORITY = { primary: 4, handoff: 3, branch: 2, return: 1, async: 0 };

function pickDominantRole(edges) {
  let best = edges[0]?.role || 'primary';
  let bestP = EDGE_ROLE_PRIORITY[best] ?? 1;
  for (const e of edges) {
    const p = EDGE_ROLE_PRIORITY[e.role] ?? 1;
    if (p > bestP) {
      bestP = p;
      best = e.role;
    }
  }
  return best;
}

function finalizeCollectors(collectorGroupMeta, routedEdges, grammar, theme) {
  const edgeById = new Map(routedEdges.map(e => [e.id, e]));
  const isChamfer = grammar.connectorStyle === 'chamfer' || grammar.connectorStyle === 'rail';
  const baseCornerR = grammar.connectorStyle === 'curved'
    ? 16
    : (isChamfer ? (grammar.connectorStyle === 'rail' ? 12 : 10) : (theme.edge.cornerRadius ?? 8));

  const collectors = [];
  for (const c of collectorGroupMeta.values()) {
    if (!c.entries || c.entries.length < 2) continue;
    const isDown = c.direction === 'DOWN';
    const targetAxis = isDown ? c.portX : c.portY;
    const makePt = (axis, rail) => (isDown ? { x: axis, y: rail } : { x: rail, y: axis });
    const sorted = [...c.entries].sort((a, b) => a.coord - b.coord);
    const minEntry = sorted[0];
    const maxEntry = sorted[sorted.length - 1];
    const minAxis = minEntry.coord;
    const maxAxis = maxEntry.coord;

    // Smooth outer low elbow if a single entry sits strictly below targetAxis
    const uniqueLow = sorted.filter(en => Math.abs(en.coord - minAxis) < 6).length === 1;
    const nextLowLandmark = Math.min(targetAxis, sorted.find(en => en.coord > minAxis + 5)?.coord ?? targetAxis);
    const lowApproachLen = Math.abs(c.railCoord - minEntry.prevCoord);
    let lowTrim = (uniqueLow && minAxis < targetAxis)
      ? Math.min(baseCornerR, (nextLowLandmark - minAxis) / 2 - 2, lowApproachLen / 2 - 1)
      : 0;
    if (lowTrim < 4) lowTrim = 0;

    if (lowTrim >= 4) {
      const lowEdge = edgeById.get(minEntry.edgeId);
      if (lowEdge) {
        lowEdge.terminalElbow = {
          cornerPt: makePt(minAxis, c.railCoord),
          endPt: makePt(minAxis + lowTrim, c.railCoord),
          trim: lowTrim
        };
      }
    }

    // Smooth outer high elbow if a single entry sits strictly above targetAxis
    const uniqueHigh = sorted.filter(en => Math.abs(en.coord - maxAxis) < 6).length === 1;
    const prevHighLandmark = Math.max(targetAxis, [...sorted].reverse().find(en => en.coord < maxAxis - 5)?.coord ?? targetAxis);
    const highApproachLen = Math.abs(c.railCoord - maxEntry.prevCoord);
    let highTrim = (uniqueHigh && maxAxis > targetAxis)
      ? Math.min(baseCornerR, (maxAxis - prevHighLandmark) / 2 - 2, highApproachLen / 2 - 1)
      : 0;
    if (highTrim < 4) highTrim = 0;

    if (highTrim >= 4) {
      const highEdge = edgeById.get(maxEntry.edgeId);
      if (highEdge) {
        highEdge.terminalElbow = {
          cornerPt: makePt(maxAxis, c.railCoord),
          endPt: makePt(maxAxis - highTrim, c.railCoord),
          trim: highTrim
        };
      }
    }

    const railDrawStart = minAxis + lowTrim;
    const railDrawEnd = maxAxis - highTrim;
    const paths = [];
    let mergeDot = null;
    const tapDots = [];

    const seenTap = [];
    for (const en of sorted) {
      if (lowTrim >= 4 && Math.abs(en.coord - minAxis) < 1) continue;
      if (highTrim >= 4 && Math.abs(en.coord - maxAxis) < 1) continue;
      if (Math.abs(en.coord - targetAxis) < 2) continue;
      if (seenTap.some(v => Math.abs(v - en.coord) < 4)) continue;
      seenTap.push(en.coord);
      tapDots.push(makePt(en.coord, c.railCoord));
    }

    if (Math.abs(minAxis - targetAxis) <= 1 && Math.abs(maxAxis - targetAxis) <= 1) {
      // All incoming branches align directly on targetAxis — pure merged stem
      paths.push({
        segKey: `${c.key}:stem`,
        points: [makePt(targetAxis, c.railCoord), { x: c.portX, y: c.portY }],
        hasArrow: true
      });
      mergeDot = makePt(targetAxis, c.railCoord);
    } else if (maxAxis < targetAxis - (baseCornerR + 2)) {
      // All entries strictly on the low side — one continuous smooth L-path into target
      paths.push({
        segKey: `${c.key}:lpath`,
        points: [makePt(railDrawStart, c.railCoord), makePt(targetAxis, c.railCoord), { x: c.portX, y: c.portY }],
        hasArrow: true
      });
    } else if (minAxis > targetAxis + (baseCornerR + 2)) {
      // All entries strictly on the high side — one continuous smooth L-path into target
      paths.push({
        segKey: `${c.key}:lpath`,
        points: [makePt(railDrawEnd, c.railCoord), makePt(targetAxis, c.railCoord), { x: c.portX, y: c.portY }],
        hasArrow: true
      });
    } else {
      // Spanning or touching targetAxis — rail + single target stem + central merge junction dot
      const spanStart = Math.min(railDrawStart, targetAxis);
      const spanEnd = Math.max(railDrawEnd, targetAxis);
      if (spanEnd - spanStart > 1) {
        paths.push({
          segKey: `${c.key}:rail`,
          points: [makePt(spanStart, c.railCoord), makePt(spanEnd, c.railCoord)],
          hasArrow: false
        });
      }
      paths.push({
        segKey: `${c.key}:stem`,
        points: [makePt(targetAxis, c.railCoord), { x: c.portX, y: c.portY }],
        hasArrow: true
      });
      mergeDot = makePt(targetAxis, c.railCoord);
    }

    collectors.push({
      key: c.key,
      direction: c.direction,
      targetId: c.targetId,
      role: c.role,
      edgeIds: c.edgeIds,
      portX: c.portX,
      portY: c.portY,
      railCoord: c.railCoord,
      paths,
      mergeDot,
      tapDots
    });
  }
  return collectors;
}

export function compileFlowchart(ir, options = {}) {
  const validation = validateProcessIR(ir);
  if (!validation.ok) {
    throw new Error(`Invalid ProcessIR: ${validation.errors.join('; ')}`);
  }

  const themes = options.themes || DEFAULT_THEMES;
  const themeId = options.theme || ir.meta?.theme || 'editorial-print';
  const theme = themes[themeId] || Object.values(themes)[0];
  const embedMode = Boolean(options.embed);
  const showHeader = options.header !== undefined ? Boolean(options.header) : !embedMode;
  const showLegend = options.legend !== undefined ? Boolean(options.legend) : (!embedMode && ir.meta?.legend !== false);
  const compact = Boolean(options.compact ?? ir.meta?.compact);

  const lanes = normalizeLanes(ir.lanes || []);
  const hasLanes = lanes.length > 0;
  const hasZones = Array.isArray(ir.zones) && ir.zones.length > 0;
  const nodesRaw = ir.nodes.map(n => ({ ...n, type: n.type || 'step' }));
  const edgesRaw = ir.edges.map(e => ({ ...e, role: e.role || 'primary' }));

  const { rank, stageCount, isFeedbackEdge, undeclaredCycles, forwardEdges } = classifyEdgesAndRank(nodesRaw, edgesRaw);
  const direction = resolveDirection(options.direction ?? ir.meta?.direction ?? 'RIGHT', stageCount, lanes.length);
  const grammar = resolveVisualGrammar(theme, options.connector ?? ir.meta?.connector ?? 'auto');

  const meta = {
    id: ir.meta?.id || 'flowchart',
    eyebrow: ir.meta?.eyebrow || 'PROCESS ARCHITECTURE',
    title: ir.meta?.title || 'Process Flow',
    subtitle: ir.meta?.subtitle || '',
    showHeader: showHeader && Boolean(ir.meta?.title || 'Process Flow'),
    legend: showLegend,
    direction,
    compact,
    connector: grammar.connectorStyle,
    grammar
  };

  // Measure every node
  const measured = new Map();
  for (const n of nodesRaw) {
    measured.set(n.id, measureNode(n, theme));
  }

  const pad = embedMode ? Math.min(24, theme.canvas.padding) : theme.canvas.padding;
  const headerH = meta.showHeader ? theme.canvas.headerHeight : 8;
  const footerH = meta.legend ? theme.canvas.footerHeight : 8;
  const feedbackEdges = edgesRaw.filter(e => isFeedbackEdge.get(e.id));

  const layoutNodes = [];
  const layoutLanes = [];
  const layoutBands = [];
  const routedEdges = [];
  const junctionDots = [];
  const collectorGroupMeta = new Map();
  let diagramTop = pad + headerH;
  let diagramBottom = diagramTop;
  let contentRight = pad + 400;
  let laneOrientation = 'horizontal';

  // Detect corridors feeding a same-role fan-in collector (>= 2 forward edges of same role into same target)
  const collectorStages = new Set();
  if (options.allowBundling !== false) {
    const inRoleCounts = new Map();
    for (const e of forwardEdges) {
      const sr = rank.get(e.source), tr = rank.get(e.target);
      if (tr > sr) {
        const k = `${e.target}:${e.role}`;
        const next = (inRoleCounts.get(k) || 0) + 1;
        inRoleCounts.set(k, next);
        if (next >= 2 && tr > 0) collectorStages.add(tr - 1);
      }
    }
  }

  if (direction === 'DOWN') {
    laneOrientation = 'vertical';
    const laneIdxMap = new Map(lanes.map((l, idx) => [l.id, idx]));
    const resolveDownReturnSide = (e) => {
      if (e.returnSide === 'left') return 'left';
      if (e.returnSide === 'right') return 'right';
      if (hasLanes) {
        const sn = nodesRaw.find(n => n.id === e.source);
        const tn = nodesRaw.find(n => n.id === e.target);
        const avgLane = ((laneIdxMap.get(sn?.lane) ?? 0) + (laneIdxMap.get(tn?.lane) ?? 0)) / 2;
        return avgLane <= (lanes.length - 1) / 2 ? 'left' : 'right';
      }
      return e.returnSide === 'top' ? 'left' : 'right';
    };
    const leftReturnCount = feedbackEdges.filter(e => resolveDownReturnSide(e) === 'left').length;
    const rightReturnCount = feedbackEdges.length - leftReturnCount;
    const leftPerimeterReserve = (leftReturnCount > 0 ? 44 + leftReturnCount * 28 : 16) + (hasZones ? 18 : 0);
    const rightPerimeterReserve = (rightReturnCount > 0 ? 44 + rightReturnCount * 28 : 16) + (hasZones ? 18 : 0);
    const laneHeaderH = hasLanes ? 52 : 0;

    // Stage heights and horizontal inter-stage corridors
    const stageHeights = Array.from({ length: stageCount }, () => 52);
    for (const n of nodesRaw) {
      const s = rank.get(n.id);
      stageHeights[s] = Math.max(stageHeights[s], measured.get(n.id).h);
    }

    const baseRowGap = compact ? 52 : 66;
    const rowGaps = Array.from({ length: Math.max(0, stageCount - 1) }, () => baseRowGap);
    const corridorEdgeCount = Array.from({ length: Math.max(0, stageCount - 1) }, () => 0);
    const corridorCrossLaneCount = Array.from({ length: Math.max(0, stageCount - 1) }, () => 0);
    for (const e of forwardEdges) {
      const sr = rank.get(e.source), tr = rank.get(e.target);
      if (tr === sr + 1) {
        corridorEdgeCount[sr]++;
        const sn = nodesRaw.find(n => n.id === e.source);
        const tn = nodesRaw.find(n => n.id === e.target);
        if (sn?.lane !== tn?.lane) corridorCrossLaneCount[sr]++;
      }
    }
    for (let i = 0; i < rowGaps.length; i++) {
      rowGaps[i] = Math.max(
        rowGaps[i],
        baseRowGap + Math.max(0, corridorCrossLaneCount[i] - 1) * 14 + Math.max(0, corridorEdgeCount[i] - 3) * 10,
        collectorStages.has(i) ? (compact ? 62 : 70) : 0
      );
    }

    diagramTop = pad + headerH + (hasLanes ? laneHeaderH : 0) + 18 + (hasZones ? 24 : 0);
    const stageY = [];
    let cursorY = diagramTop;
    for (let s = 0; s < stageCount; s++) {
      stageY.push(cursorY);
      cursorY += stageHeights[s] + (s < stageCount - 1 ? rowGaps[s] : 0);
    }
    diagramBottom = cursorY + 18 + (hasZones ? 14 : 0);

    const candidateVerticalGutters = [];
    const diagramLeft = pad + leftPerimeterReserve;

    if (hasLanes) {
      let laneCursorX = diagramLeft;
      const lanePadX = compact ? 18 : 24;
      for (let li = 0; li < lanes.length; li++) {
        const lane = lanes[li];
        const laneNodes = nodesRaw.filter(n => n.lane === lane.id);
        const byStage = new Map();
        for (const n of laneNodes) {
          const s = rank.get(n.id);
          if (!byStage.has(s)) byStage.set(s, []);
          byStage.get(s).push(n);
        }
        let maxStackW = 168;
        for (const list of byStage.values()) {
          const stackW = list.reduce((sum, n) => sum + measured.get(n.id).w, 0) + Math.max(0, list.length - 1) * 22;
          maxStackW = Math.max(maxStackW, stackW);
        }
        const laneLabelW = Math.max(estimateTextWidth(lane.label, 13), estimateTextWidth(lane.code, 10)) + 28;
        const laneW = Math.max(maxStackW + lanePadX * 2, laneLabelW);
        layoutLanes.push({
          ...lane,
          index: li,
          orientation: 'vertical',
          x: Math.round(laneCursorX),
          y: Math.round(pad + headerH + 8),
          w: Math.round(laneW),
          h: Math.round(diagramBottom - (pad + headerH + 8)),
          headerH: laneHeaderH
        });

        for (const [s, list] of byStage.entries()) {
          const stackW = list.reduce((sum, n) => sum + measured.get(n.id).w, 0) + Math.max(0, list.length - 1) * 22;
          let nx = laneCursorX + (laneW - stackW) / 2;
          for (const n of list) {
            const { w, h } = measured.get(n.id);
            const ny = stageY[s] + (stageHeights[s] - h) / 2;
            layoutNodes.push({
              ...n,
              stage: s,
              laneIndex: li,
              x: Math.round(nx),
              y: Math.round(ny),
              w,
              h,
              cx: Math.round(nx + w / 2),
              cy: Math.round(ny + h / 2)
            });
            nx += w + 22;
          }
        }
        candidateVerticalGutters.push(Math.round(laneCursorX + 11));
        candidateVerticalGutters.push(Math.round(laneCursorX + laneW - 11));
        laneCursorX += laneW;
      }
      contentRight = laneCursorX + rightPerimeterReserve;
    } else {
      const rows = orderStagesWithoutLanes(nodesRaw, forwardEdges, rank, stageCount);
      const colGap = compact ? 24 : 34;
      const rowWidths = rows.map(row =>
        row.reduce((sum, n) => sum + measured.get(n.id).w, 0) + Math.max(0, row.length - 1) * colGap
      );
      const maxRowW = Math.max(...rowWidths, 240);
      const spineX = diagramLeft + maxRowW / 2;
      for (let s = 0; s < stageCount; s++) {
        const row = rows[s];
        const totalW = rowWidths[s];
        let nx = spineX - totalW / 2;
        for (const n of row) {
          const { w, h } = measured.get(n.id);
          const ny = stageY[s] + (stageHeights[s] - h) / 2;
          layoutNodes.push({
            ...n,
            stage: s,
            laneIndex: -1,
            x: Math.round(nx),
            y: Math.round(ny),
            w,
            h,
            cx: Math.round(nx + w / 2),
            cy: Math.round(ny + h / 2)
          });
          candidateVerticalGutters.push(Math.round(nx - colGap / 2));
          candidateVerticalGutters.push(Math.round(nx + w + colGap / 2));
          nx += w + colGap;
        }
      }
      contentRight = diagramLeft + maxRowW + rightPerimeterReserve;
    }

    const nodeById = new Map(layoutNodes.map(n => [n.id, n]));
    const leftHighwayBase = diagramLeft - 24 - (hasZones ? 12 : 0);
    const rightHighwayBase = (contentRight - rightPerimeterReserve) + 24 + (hasZones ? 12 : 0);
    candidateVerticalGutters.push(leftHighwayBase, rightHighwayBase);

    // Port allocation along bottom (outgoing) and top (incoming) edges
    const outEdgesByNode = new Map(layoutNodes.map(n => [n.id, []]));
    const inEdgesByNode = new Map(layoutNodes.map(n => [n.id, []]));
    for (const e of edgesRaw) {
      if (!isFeedbackEdge.get(e.id)) {
        const s = nodeById.get(e.source), t = nodeById.get(e.target);
        if (s.stage !== t.stage) {
          outEdgesByNode.get(e.source).push(e);
          inEdgesByNode.get(e.target).push(e);
        }
      }
    }
    for (const list of outEdgesByNode.values()) list.sort((a, b) => nodeById.get(a.target).cx - nodeById.get(b.target).cx);
    for (const list of inEdgesByNode.values()) list.sort((a, b) => nodeById.get(a.source).cx - nodeById.get(b.source).cx);

    const getPortX = (node, edge, list, bundleSameSource) => {
      if (bundleSameSource || list.length <= 1) return node.cx;
      const idx = list.indexOf(edge);
      const maxSpan = Math.min(node.w * 0.56, (list.length - 1) * 18);
      const start = node.cx - maxSpan / 2;
      const step = list.length > 1 ? maxSpan / (list.length - 1) : 0;
      return Math.round(start + idx * step);
    };

    const rowCorridorTracks = Array.from({ length: Math.max(0, stageCount - 1) }, () => []);
    const allocateRowCorridorY = (corridorIdx, xA, xB, preferRatio = 0.5) => {
      const idx = Math.max(0, Math.min(stageCount - 2, corridorIdx));
      const topBound = stageY[idx] + stageHeights[idx] + 14;
      const botBound = stageY[idx + 1] - 14;
      const span = Math.max(12, botBound - topBound);
      const center = topBound + span * preferRatio;
      const lo = Math.min(xA, xB) - 6, hi = Math.max(xA, xB) + 6;
      const existing = rowCorridorTracks[idx];

      for (let step = 0; step < 12; step++) {
        const offsets = step === 0 ? [0] : [step * 11, -step * 11];
        for (const dy of offsets) {
          const y = Math.round(center + dy);
          if (y < topBound || y > botBound) continue;
          const clash = existing.some(t => Math.abs(t.y - y) < 9 && !(hi < t.lo || lo > t.hi));
          if (!clash) {
            existing.push({ y, lo, hi });
            return y;
          }
        }
      }
      const fallback = Math.round(center);
      existing.push({ y: fallback, lo, hi });
      return fallback;
    };

    const usedVGutterTracks = [];
    const allocateVerticalGutterX = (y1, y2, preferredX, excludeIds) => {
      const base = findClearVerticalX(Math.min(y1, y2), Math.max(y1, y2), preferredX, layoutNodes, excludeIds, candidateVerticalGutters);
      const lo = Math.min(y1, y2) - 4, hi = Math.max(y1, y2) + 4;
      for (let step = 0; step < 8; step++) {
        const offs = step === 0 ? [0] : [step * 10, -step * 10];
        for (const dx of offs) {
          const x = Math.round(base + dx);
          const blocked = layoutNodes.some(n => !excludeIds.has(n.id) && n.y + n.h >= lo && n.y <= hi && x > n.x - 8 && x < n.x + n.w + 8);
          if (blocked) continue;
          const clash = usedVGutterTracks.some(t => Math.abs(t.x - x) < 9 && !(hi < t.lo || lo > t.hi));
          if (!clash) {
            usedVGutterTracks.push({ x, lo, hi });
            return x;
          }
        }
      }
      usedVGutterTracks.push({ x: Math.round(base), lo, hi });
      return Math.round(base);
    };

    const sourceTrunkY = new Map();
    const incomingSlotByEdge = new Map();
    let leftReturnIdx = 0;
    let rightReturnIdx = 0;

    // Build incoming port slots per target: same-role >= 2 forward edges merge into ONE collector bus slot
    for (const tgt of layoutNodes) {
      const inList = inEdgesByNode.get(tgt.id) || [];
      if (!inList.length) continue;
      const byRole = new Map();
      for (const e of inList) {
        if (!byRole.has(e.role)) byRole.set(e.role, []);
        byRole.get(e.role).push(e);
      }
      const slots = [];
      for (const [role, members] of byRole.entries()) {
        if (options.allowBundling !== false && members.length >= 2) {
          const avgX = members.reduce((s, m) => s + nodeById.get(m.source).cx, 0) / members.length;
          slots.push({ isCollector: true, role, edges: members, avgCoord: avgX, key: `in:${tgt.id}:${role}` });
        } else {
          for (const m of members) {
            slots.push({ isCollector: false, role, edges: [m], avgCoord: nodeById.get(m.source).cx, key: `edge:${m.id}` });
          }
        }
      }
      slots.sort((a, b) => a.avgCoord - b.avgCoord);
      const maxSpan = slots.length > 1 ? Math.min(tgt.w * 0.56, (slots.length - 1) * 20) : 0;
      const startX = tgt.cx - maxSpan / 2;
      const stepX = slots.length > 1 ? maxSpan / (slots.length - 1) : 0;

      slots.forEach((slot, idx) => {
        const portX = slots.length === 1 ? tgt.cx : Math.round(startX + idx * stepX);
        if (slot.isCollector && tgt.stage > 0) {
          const xs = [portX, ...slot.edges.map(m => nodeById.get(m.source).cx)];
          const railY = allocateRowCorridorY(tgt.stage - 1, Math.min(...xs) - 48, Math.max(...xs) + 48, 0.72);
          collectorGroupMeta.set(slot.key, {
            key: slot.key,
            direction: 'DOWN',
            targetId: tgt.id,
            role: slot.role,
            portX,
            portY: tgt.y,
            railCoord: railY,
            edgeIds: slot.edges.map(m => m.id),
            entries: []
          });
        }
        for (const m of slot.edges) {
          incomingSlotByEdge.set(m.id, {
            portX,
            collectorKey: slot.isCollector && tgt.stage > 0 ? slot.key : null
          });
        }
      });
    }

    for (const e of edgesRaw) {
      const src = nodeById.get(e.source);
      const tgt = nodeById.get(e.target);
      const exclude = new Set([src.id, tgt.id]);
      const feedback = isFeedbackEdge.get(e.id);
      let points = [];
      let approachPoints = null;
      let bundledStemKey = null;
      let sourceTrunkCoord = null;
      let collectorGroupKey = null;

      if (feedback) {
        const useLeft = resolveDownReturnSide(e) === 'left';
        const railX = useLeft
          ? Math.round(leftHighwayBase - leftReturnIdx++ * 26)
          : Math.round(rightHighwayBase + rightReturnIdx++ * 26);
        const srcPortX = useLeft ? src.x : src.x + src.w;
        const tgtPortX = useLeft ? tgt.x : tgt.x + tgt.w;
        const srcClear = isHorizontalClear(src.cy, srcPortX, railX, layoutNodes, exclude);
        const tgtClear = isHorizontalClear(tgt.cy, tgtPortX, railX, layoutNodes, exclude);

        if (srcClear && tgtClear) {
          points = [
            { x: srcPortX, y: src.cy },
            { x: railX, y: src.cy },
            { x: railX, y: tgt.cy },
            { x: tgtPortX, y: tgt.cy }
          ];
        } else {
          const exitDown = src.stage < stageCount - 1;
          const sy = exitDown ? src.y + src.h : src.y;
          const sCorrY = exitDown
            ? allocateRowCorridorY(src.stage, src.cx, railX, 0.72)
            : Math.round(src.y - 18);
          const enterTop = tgt.stage > 0;
          const ty = enterTop ? tgt.y : tgt.y + tgt.h;
          const tCorrY = enterTop
            ? allocateRowCorridorY(tgt.stage - 1, tgt.cx, railX, 0.28)
            : Math.round(tgt.y + tgt.h + 18);
          const sx = src.cx + (useLeft ? -Math.min(18, src.w * 0.22) : Math.min(18, src.w * 0.22));
          const tx = tgt.cx + (useLeft ? -Math.min(18, tgt.w * 0.22) : Math.min(18, tgt.w * 0.22));
          points = [
            { x: sx, y: sy },
            { x: sx, y: sCorrY },
            { x: railX, y: sCorrY },
            { x: railX, y: tCorrY },
            { x: tx, y: tCorrY },
            { x: tx, y: ty }
          ];
        }
      } else if (src.stage === tgt.stage) {
        const rightward = tgt.cx >= src.cx;
        const sx = rightward ? src.x + src.w : src.x;
        const tx = rightward ? tgt.x : tgt.x + tgt.w;
        if (isHorizontalClear(src.cy, sx, tx, layoutNodes, exclude)) {
          points = [{ x: sx, y: src.cy }, { x: tx, y: tgt.cy }];
        } else {
          const corrY = src.stage < stageCount - 1
            ? allocateRowCorridorY(src.stage, src.cx, tgt.cx, 0.28)
            : Math.round(src.y + src.h + 20);
          points = [
            { x: src.cx, y: src.y + src.h },
            { x: src.cx, y: corrY },
            { x: tgt.cx, y: corrY },
            { x: tgt.cx, y: tgt.y + tgt.h }
          ];
        }
      } else {
        const outList = outEdgesByNode.get(src.id);
        const useSourceBundle = outList.length >= 2 && options.allowBundling !== false;
        const sx = getPortX(src, e, outList, useSourceBundle);
        const sy = src.y + src.h;
        const inSlot = incomingSlotByEdge.get(e.id);
        const tx = inSlot ? inSlot.portX : tgt.cx;
        const ty = tgt.y;
        const collector = inSlot?.collectorKey ? collectorGroupMeta.get(inSlot.collectorKey) : null;

        if (useSourceBundle) {
          if (!sourceTrunkY.has(src.id)) {
            const minX = Math.min(sx, ...outList.map(o => nodeById.get(o.target).cx));
            const maxX = Math.max(sx, ...outList.map(o => nodeById.get(o.target).cx));
            const tyBundle = allocateRowCorridorY(src.stage, minX, maxX, 0.30);
            sourceTrunkY.set(src.id, tyBundle);
            junctionDots.push({ x: sx, y: tyBundle, role: pickDominantRole(outList) });
          }
          bundledStemKey = `src:${src.id}`;
          sourceTrunkCoord = sourceTrunkY.get(src.id);
        }

        if (tgt.stage === src.stage + 1) {
          if (collector) {
            const railY = collector.railCoord;
            points = [
              { x: sx, y: sy },
              { x: sx, y: railY },
              { x: tx, y: railY },
              { x: tx, y: ty }
            ];
            approachPoints = simplifyPolyline([{ x: sx, y: sy }, { x: sx, y: railY }]);
            collectorGroupKey = collector.key;
            collector.entries.push({ edgeId: e.id, coord: sx, prevCoord: approachPoints[approachPoints.length - 2].y });
          } else if (Math.abs(sx - tx) <= 1 && !useSourceBundle) {
            points = [{ x: sx, y: sy }, { x: tx, y: ty }];
          } else {
            const trackY = useSourceBundle ? sourceTrunkY.get(src.id) : allocateRowCorridorY(src.stage, sx, tx, 0.5);
            points = [
              { x: sx, y: sy },
              { x: sx, y: trackY },
              { x: tx, y: trackY },
              { x: tx, y: ty }
            ];
          }
        } else {
          // Multi-stage forward edge (tgt.stage > src.stage + 1)
          if (collector) {
            const railY = collector.railCoord;
            if (Math.abs(sx - tx) <= 1 && isVerticalClear(sx, sy, railY, layoutNodes, exclude)) {
              points = [{ x: sx, y: sy }, { x: tx, y: ty }];
              approachPoints = simplifyPolyline([{ x: sx, y: sy }, { x: sx, y: railY }]);
              collectorGroupKey = collector.key;
              collector.entries.push({ edgeId: e.id, coord: sx, prevCoord: approachPoints[approachPoints.length - 2].y });
            } else {
              const srcCorrY = useSourceBundle ? sourceTrunkY.get(src.id) : allocateRowCorridorY(src.stage, sx, tx, 0.34);
              const preferGutterX = src.laneIndex === tgt.laneIndex && hasLanes
                ? (layoutLanes[src.laneIndex].x + layoutLanes[src.laneIndex].w - 11)
                : (sx + tx) / 2;
              const gutterX = allocateVerticalGutterX(srcCorrY, railY, preferGutterX, exclude);
              points = [
                { x: sx, y: sy },
                { x: sx, y: srcCorrY },
                { x: gutterX, y: srcCorrY },
                { x: gutterX, y: railY },
                { x: tx, y: railY },
                { x: tx, y: ty }
              ];
              approachPoints = simplifyPolyline([
                { x: sx, y: sy },
                { x: sx, y: srcCorrY },
                { x: gutterX, y: srcCorrY },
                { x: gutterX, y: railY }
              ]);
              collectorGroupKey = collector.key;
              collector.entries.push({ edgeId: e.id, coord: gutterX, prevCoord: approachPoints[approachPoints.length - 2].y });
            }
          } else if (Math.abs(sx - tx) <= 1 && isVerticalClear(sx, sy, ty, layoutNodes, exclude)) {
            points = [{ x: sx, y: sy }, { x: tx, y: ty }];
          } else {
            const srcCorrY = useSourceBundle ? sourceTrunkY.get(src.id) : allocateRowCorridorY(src.stage, sx, tx, 0.36);
            const tgtCorrY = allocateRowCorridorY(tgt.stage - 1, sx, tx, 0.64);
            const preferGutterX = src.laneIndex === tgt.laneIndex && hasLanes
              ? (layoutLanes[src.laneIndex].x + layoutLanes[src.laneIndex].w - 11)
              : (sx + tx) / 2;
            const gutterX = allocateVerticalGutterX(srcCorrY, tgtCorrY, preferGutterX, exclude);
            points = [
              { x: sx, y: sy },
              { x: sx, y: srcCorrY },
              { x: gutterX, y: srcCorrY },
              { x: gutterX, y: tgtCorrY },
              { x: tx, y: tgtCorrY },
              { x: tx, y: ty }
            ];
          }
        }
      }

      const simplifiedPts = simplifyPolyline(points);
      routedEdges.push({
        ...e,
        feedback,
        bundledStemKey,
        sourceTrunkCoord,
        collectorGroupKey,
        points: simplifiedPts,
        approachPoints: approachPoints || simplifiedPts
      });
    }
  } else if (direction === 'RIGHT-WRAP') {
    // Wrapped / Multi-Act Horizontal Swimlanes (left-to-right bands stacked vertically)
    laneOrientation = 'horizontal';
    const maxPerBand = options.maxStagesPerBand ?? ir.meta?.maxStagesPerBand ?? (compact ? 6 : 5);
    const rawBands = partitionStagesIntoBands(stageCount, ir.phases, forwardEdges, rank, maxPerBand);
    const stageToBand = new Map();
    const stageToLocalCol = new Map();
    for (const b of rawBands) {
      b.stages.forEach((s, ci) => {
        stageToBand.set(s, b.index);
        stageToLocalCol.set(s, ci);
      });
    }

    const stageWidths = Array.from({ length: stageCount }, () => 136);
    for (const n of nodesRaw) {
      const s = rank.get(n.id);
      stageWidths[s] = Math.max(stageWidths[s], measured.get(n.id).w);
    }

    // Count cross-band transitions to size inter-band corridors & outer highways
    const interBandCounts = Array.from({ length: rawBands.length + 1 }, () => 0);
    let multiBandSkipCount = 0;
    let crossBandReturnCount = 0;
    let topFirstBandReturns = 0;
    let bottomLastBandReturns = 0;

    for (const e of edgesRaw) {
      const sb = stageToBand.get(rank.get(e.source));
      const tb = stageToBand.get(rank.get(e.target));
      const fb = isFeedbackEdge.get(e.id);
      if (fb) {
        if (sb === tb) {
          const preferBot = e.returnSide === 'bottom';
          if (sb === 0 && !preferBot) topFirstBandReturns++;
          else if (sb === rawBands.length - 1 && preferBot) bottomLastBandReturns++;
          else interBandCounts[preferBot ? sb + 1 : sb]++;
        } else {
          crossBandReturnCount++;
          interBandCounts[sb < rawBands.length - 1 ? sb + 1 : sb]++;
          interBandCounts[tb]++;
        }
      } else if (tb === sb + 1) {
        interBandCounts[sb + 1]++;
      } else if (tb > sb + 1) {
        multiBandSkipCount++;
        interBandCounts[sb + 1]++;
        interBandCounts[tb]++;
      }
    }

    const leftPerimeterReserve = (crossBandReturnCount > 0 ? 42 + crossBandReturnCount * 24 : 16) + (hasZones ? 14 : 0);
    const rightPerimeterReserve = (multiBandSkipCount > 0 ? 44 + multiBandSkipCount * 24 : 24) + (hasZones ? 14 : 0);
    const topBandReserve = (topFirstBandReturns > 0 || interBandCounts[0] > 0 ? 34 + Math.max(topFirstBandReturns, interBandCounts[0]) * 20 : 12) + (hasZones ? 18 : 0);
    const bottomBandReserve = (bottomLastBandReturns > 0 || interBandCounts[rawBands.length] > 0 ? 34 + Math.max(bottomLastBandReturns, interBandCounts[rawBands.length]) * 20 : 16) + (hasZones ? 14 : 0);

    const laneHeaderW = hasLanes ? theme.lane.headerWidth : 0;
    const bandLeft = pad + leftPerimeterReserve;
    const bandHeaderH = 30;
    const baseColGap = compact ? Math.round(theme.layout.colGap * 0.68) : Math.round(theme.layout.colGap * 0.84);
    const lanePadY = compact ? Math.max(16, Math.round(theme.layout.lanePadY * 0.68)) : Math.max(18, Math.round(theme.layout.lanePadY * 0.84));
    const showEmptyLanes = Boolean(options.showEmptyLanes ?? ir.meta?.showEmptyLanes);

    // Precompute per-band horizontal column geometry and stack bands vertically
    const stageX = Array.from({ length: stageCount }, () => 0);
    let bandCursorY = pad + headerH + topBandReserve;
    diagramTop = bandCursorY;

    // Track logical lanes once for compiled.lanes metadata (canonical order)
    for (const l of lanes) {
      layoutLanes.push({ ...l, x: bandLeft, y: bandCursorY, w: 0, h: 0, orientation: 'horizontal' });
    }

    const interBandBounds = []; // gapIdx 0..rawBands.length -> { top, bottom }
    interBandBounds.push({ top: pad + headerH + 8, bottom: bandCursorY - 8 });

    for (let bi = 0; bi < rawBands.length; bi++) {
      const rb = rawBands[bi];
      const stageSet = new Set(rb.stages);
      const bandNodesRaw = nodesRaw.filter(n => stageSet.has(rank.get(n.id)));
      const k = rb.stages.length;

      // Determine left entry chute width (extra space if col 0 has a collector or >= 2 incoming cross-band edges)
      const firstStage = rb.stages[0];
      const firstStageCrossIns = forwardEdges.filter(e => rank.get(e.target) === firstStage && stageToBand.get(rank.get(e.source)) < bi).length;
      const firstStageHasCollector = firstStage > 0 && collectorStages.has(firstStage - 1);
      const entryChuteW = (firstStageHasCollector || firstStageCrossIns >= 2) ? 62 : 44;

      // Inter-stage gaps inside this band
      const bandColGaps = Array.from({ length: Math.max(0, k - 1) }, () => baseColGap);
      const localCorridorCount = Array.from({ length: Math.max(0, k - 1) }, () => 0);
      for (const e of forwardEdges) {
        const sr = rank.get(e.source), tr = rank.get(e.target);
        if (stageSet.has(sr) && stageSet.has(tr) && tr === sr + 1) {
          const ci = stageToLocalCol.get(sr);
          localCorridorCount[ci]++;
          if (e.label) {
            const lw = estimateTextWidth(e.label, 10.5) + (compact ? 24 : 32);
            const needed = collectorStages.has(sr) ? Math.ceil(lw / 0.68) + 12 : lw;
            bandColGaps[ci] = Math.max(bandColGaps[ci], needed);
          }
        }
      }
      for (let ci = 0; ci < bandColGaps.length; ci++) {
        const s = rb.stages[ci];
        bandColGaps[ci] = Math.max(
          bandColGaps[ci],
          baseColGap + Math.max(0, localCorridorCount[ci] - 2) * 12,
          collectorStages.has(s) ? (compact ? 68 : 78) : 0
        );
      }

      const lastStage = rb.stages[k - 1];
      const lastStageCrossOuts = forwardEdges.filter(e => rank.get(e.source) === lastStage && stageToBand.get(rank.get(e.target)) > bi).length;
      const exitChuteW = lastStageCrossOuts >= 2 ? 52 : 38;

      let cx = bandLeft + laneHeaderW + entryChuteW;
      const chuteBounds = []; // 0..k -> { left, right }
      chuteBounds.push({ left: bandLeft + laneHeaderW + 10, right: cx - 12 });
      for (let ci = 0; ci < k; ci++) {
        const s = rb.stages[ci];
        stageX[s] = cx;
        const colEnd = cx + stageWidths[s];
        if (ci < k - 1) {
          const nextStart = colEnd + bandColGaps[ci];
          chuteBounds.push({ left: colEnd + 14, right: nextStart - 14 });
          cx = nextStart;
        } else {
          chuteBounds.push({ left: colEnd + 14, right: colEnd + exitChuteW - 10 });
          cx = colEnd + exitChuteW;
        }
      }

      const bandY = bandCursorY;
      const bandLaneTop = bandY + bandHeaderH;
      const bandLanes = [];
      const bandCandidateGutters = [];
      let laneCursorY = bandLaneTop;

      if (hasLanes) {
        const activeLanes = showEmptyLanes
          ? lanes
          : lanes.filter(l => bandNodesRaw.some(n => n.lane === l.id));
        const usedLanes = activeLanes.length > 0 ? activeLanes : lanes;

        for (let pos = 0; pos < usedLanes.length; pos++) {
          const lane = usedLanes[pos];
          const laneNodes = bandNodesRaw.filter(n => n.lane === lane.id);
          const byStage = new Map();
          for (const n of laneNodes) {
            const s = rank.get(n.id);
            if (!byStage.has(s)) byStage.set(s, []);
            byStage.get(s).push(n);
          }
          let maxStackH = 62;
          for (const list of byStage.values()) {
            const stackH = list.reduce((sum, n) => sum + measured.get(n.id).h, 0) + Math.max(0, list.length - 1) * 20;
            maxStackH = Math.max(maxStackH, stackH);
          }
          const laneH = maxStackH + lanePadY * 2;
          bandLanes.push({
            ...lane,
            bandIndex: bi,
            bandRowPos: pos,
            x: bandLeft,
            y: Math.round(laneCursorY),
            w: 0,
            h: Math.round(laneH),
            orientation: 'horizontal'
          });

          for (const [s, list] of byStage.entries()) {
            const totalH = list.reduce((sum, n) => sum + measured.get(n.id).h, 0) + Math.max(0, list.length - 1) * 20;
            let ny = laneCursorY + (laneH - totalH) / 2;
            for (const n of list) {
              const { w, h } = measured.get(n.id);
              const nx = stageX[s] + (stageWidths[s] - w) / 2;
              layoutNodes.push({
                ...n,
                stage: s,
                bandIndex: bi,
                localCol: stageToLocalCol.get(s),
                laneIndex: lane.index,
                x: Math.round(nx),
                y: Math.round(ny),
                w,
                h,
                cx: Math.round(nx + w / 2),
                cy: Math.round(ny + h / 2)
              });
              ny += h + 20;
            }
          }
          bandCandidateGutters.push(Math.round(laneCursorY + 10));
          bandCandidateGutters.push(Math.round(laneCursorY + laneH - 10));
          laneCursorY += laneH;
        }
      } else {
        const rowGap = compact ? 22 : 28;
        const cols = rb.stages.map(s => bandNodesRaw.filter(n => rank.get(n.id) === s));
        const colHeights = cols.map(col =>
          col.reduce((sum, n) => sum + measured.get(n.id).h, 0) + Math.max(0, col.length - 1) * rowGap
        );
        const maxColH = Math.max(...colHeights, 96);
        const spineY = bandLaneTop + maxColH / 2 + 12;
        for (let ci = 0; ci < k; ci++) {
          const s = rb.stages[ci];
          const col = cols[ci];
          const totalH = colHeights[ci];
          let ny = spineY - totalH / 2;
          for (const n of col) {
            const { w, h } = measured.get(n.id);
            const nx = stageX[s] + (stageWidths[s] - w) / 2;
            layoutNodes.push({
              ...n,
              stage: s,
              bandIndex: bi,
              localCol: ci,
              laneIndex: -1,
              x: Math.round(nx),
              y: Math.round(ny),
              w,
              h,
              cx: Math.round(nx + w / 2),
              cy: Math.round(ny + h / 2)
            });
            bandCandidateGutters.push(Math.round(ny - rowGap / 2));
            bandCandidateGutters.push(Math.round(ny + h + rowGap / 2));
            ny += h + rowGap;
          }
        }
        laneCursorY = bandLaneTop + maxColH + 24;
      }

      const bandLaneBottom = Math.round(laneCursorY);
      layoutBands.push({
        ...rb,
        x: bandLeft,
        y: Math.round(bandY),
        headerH: bandHeaderH,
        laneTop: Math.round(bandLaneTop),
        laneBottom: bandLaneBottom,
        w: Math.round(cx - bandLeft),
        contentRight: Math.round(cx),
        lanes: bandLanes,
        chuteBounds,
        candidateGutters: bandCandidateGutters,
        nodeCount: bandNodesRaw.length
      });

      if (bi < rawBands.length - 1) {
        const gapH = (compact ? 48 : 58) + Math.min(7, interBandCounts[bi + 1]) * 12;
        const nextBandY = bandLaneBottom + gapH;
        interBandBounds.push({ top: bandLaneBottom + 12, bottom: nextBandY - 12 });
        bandCursorY = nextBandY;
      } else {
        interBandBounds.push({ top: bandLaneBottom + 12, bottom: bandLaneBottom + bottomBandReserve - 8 });
        diagramBottom = bandLaneBottom + bottomBandReserve;
      }
    }

    // Align all bands to one uniform outer right edge for Swiss-plate precision
    const uniformBandRight = Math.max(...layoutBands.map(b => b.contentRight), bandLeft + 620);
    for (const b of layoutBands) {
      b.w = uniformBandRight - bandLeft;
      const lastChute = b.chuteBounds[b.chuteBounds.length - 1];
      if (lastChute) lastChute.right = Math.max(lastChute.right, uniformBandRight - 10);
      for (const bl of b.lanes) bl.w = b.w;
    }
    contentRight = uniformBandRight + rightPerimeterReserve;

    const nodeById = new Map(layoutNodes.map(n => [n.id, n]));
    const leftHighwayBase = bandLeft - 24 - (hasZones ? 10 : 0);
    const rightHighwayBase = uniformBandRight + 24 + (hasZones ? 10 : 0);

    // Chute & inter-band allocators
    const bandChuteTracks = layoutBands.map(b => b.chuteBounds.map(() => []));
    const allocateBandChuteX = (bandIdx, chuteIdx, yA, yB, preferRatio = 0.5, maxXCap = Infinity) => {
      const b = layoutBands[bandIdx];
      const ci = Math.max(0, Math.min(b.chuteBounds.length - 1, chuteIdx));
      const bounds = b.chuteBounds[ci];
      const leftBound = bounds.left;
      const rightBound = Math.min(bounds.right, maxXCap);
      const span = Math.max(8, rightBound - leftBound);
      const center = leftBound + span * preferRatio;
      const lo = Math.min(yA, yB) - 6, hi = Math.max(yA, yB) + 6;
      const existing = bandChuteTracks[bandIdx][ci];

      for (let step = 0; step < 10; step++) {
        const offs = step === 0 ? [0] : [step * 10, -step * 10];
        for (const dx of offs) {
          const x = Math.round(center + dx);
          if (x < leftBound || x > rightBound) continue;
          const clash = existing.some(t => Math.abs(t.x - x) < 9 && !(hi < t.lo || lo > t.hi));
          if (!clash) {
            existing.push({ x, lo, hi });
            return x;
          }
        }
      }
      const fallback = Math.round(Math.max(leftBound, Math.min(rightBound, center)));
      existing.push({ x: fallback, lo, hi });
      return fallback;
    };

    const interBandTracks = interBandBounds.map(() => []);
    const allocateInterBandY = (gapIdx, xA, xB, preferRatio = 0.5) => {
      const gi = Math.max(0, Math.min(interBandBounds.length - 1, gapIdx));
      const bounds = interBandBounds[gi];
      const topBound = bounds.top;
      const botBound = Math.max(topBound + 8, bounds.bottom);
      const center = topBound + (botBound - topBound) * preferRatio;
      const lo = Math.min(xA, xB) - 6, hi = Math.max(xA, xB) + 6;
      const existing = interBandTracks[gi];

      for (let step = 0; step < 12; step++) {
        const offs = step === 0 ? [0] : [step * 11, -step * 11];
        for (const dy of offs) {
          const y = Math.round(center + dy);
          if (y < topBound || y > botBound) continue;
          const clash = existing.some(t => Math.abs(t.y - y) < 9 && !(hi < t.lo || lo > t.hi));
          if (!clash) {
            existing.push({ y, lo, hi });
            return y;
          }
        }
      }
      const fallback = Math.round(center);
      existing.push({ y: fallback, lo, hi });
      return fallback;
    };

    const bandGutterTracks = layoutBands.map(() => []);
    const allocateBandGutterY = (bandIdx, x1, x2, preferredY, excludeIds) => {
      const b = layoutBands[bandIdx];
      const bandNodes = layoutNodes.filter(n => n.bandIndex === bandIdx);
      const base = findClearHorizontalY(Math.min(x1, x2), Math.max(x1, x2), preferredY, bandNodes, excludeIds, b.candidateGutters);
      const lo = Math.min(x1, x2) - 4, hi = Math.max(x1, x2) + 4;
      const existing = bandGutterTracks[bandIdx];
      for (let step = 0; step < 6; step++) {
        const offs = step === 0 ? [0] : [step * 10, -step * 10];
        for (const dy of offs) {
          const y = Math.round(base + dy);
          if (y < b.laneTop + 4 || y > b.laneBottom - 4) continue;
          const blocked = bandNodes.some(n => !excludeIds.has(n.id) && n.x + n.w >= lo && n.x <= hi && y > n.y - 8 && y < n.y + n.h + 8);
          if (blocked) continue;
          const clash = existing.some(t => Math.abs(t.y - y) < 9 && !(hi < t.lo || lo > t.hi));
          if (!clash) {
            existing.push({ y, lo, hi });
            return y;
          }
        }
      }
      const clamped = Math.round(Math.max(b.laneTop + 6, Math.min(b.laneBottom - 6, base)));
      existing.push({ y: clamped, lo, hi });
      return clamped;
    };

    // Outgoing & incoming forward edges per node
    const outEdgesByNode = new Map(layoutNodes.map(n => [n.id, []]));
    const inEdgesByNode = new Map(layoutNodes.map(n => [n.id, []]));
    for (const e of edgesRaw) {
      if (!isFeedbackEdge.get(e.id)) {
        const s = nodeById.get(e.source), t = nodeById.get(e.target);
        if (s.stage !== t.stage) {
          outEdgesByNode.get(e.source).push(e);
          inEdgesByNode.get(e.target).push(e);
        }
      }
    }
    for (const list of outEdgesByNode.values()) list.sort((a, b) => nodeById.get(a.target).cy - nodeById.get(b.target).cy);
    for (const list of inEdgesByNode.values()) list.sort((a, b) => nodeById.get(a.source).cy - nodeById.get(b.source).cy);

    const getPortY = (node, edge, list, bundleSameSource) => {
      if (bundleSameSource || list.length <= 1) return node.cy;
      const idx = list.indexOf(edge);
      const maxSpan = Math.min(node.h * 0.54, (list.length - 1) * 14);
      const start = node.cy - maxSpan / 2;
      const step = list.length > 1 ? maxSpan / (list.length - 1) : 0;
      return Math.round(start + idx * step);
    };

    // Pre-allocate same-role fan-in collector rails in each target's incoming chute
    const incomingSlotByEdge = new Map();
    for (const tgt of layoutNodes) {
      const inList = inEdgesByNode.get(tgt.id) || [];
      if (!inList.length) continue;
      const byRole = new Map();
      for (const e of inList) {
        if (!byRole.has(e.role)) byRole.set(e.role, []);
        byRole.get(e.role).push(e);
      }
      const slots = [];
      for (const [role, members] of byRole.entries()) {
        if (options.allowBundling !== false && members.length >= 2) {
          const avgY = members.reduce((s, m) => s + nodeById.get(m.source).cy, 0) / members.length;
          slots.push({ isCollector: true, role, edges: members, avgCoord: avgY, key: `in:${tgt.id}:${role}` });
        } else {
          for (const m of members) {
            slots.push({ isCollector: false, role, edges: [m], avgCoord: nodeById.get(m.source).cy, key: `edge:${m.id}` });
          }
        }
      }
      slots.sort((a, b) => a.avgCoord - b.avgCoord);
      const maxSpan = slots.length > 1 ? Math.min(tgt.h * 0.54, (slots.length - 1) * 16) : 0;
      const startY = tgt.cy - maxSpan / 2;
      const stepY = slots.length > 1 ? maxSpan / (slots.length - 1) : 0;

      slots.forEach((slot, idx) => {
        const portY = slots.length === 1 ? tgt.cy : Math.round(startY + idx * stepY);
        if (slot.isCollector) {
          const tb = layoutBands[tgt.bandIndex];
          const railX = allocateBandChuteX(tgt.bandIndex, tgt.localCol, tb.laneTop, tb.laneBottom, 0.76);
          collectorGroupMeta.set(slot.key, {
            key: slot.key,
            direction: 'RIGHT',
            targetId: tgt.id,
            role: slot.role,
            portX: tgt.x,
            portY,
            railCoord: railX,
            edgeIds: slot.edges.map(m => m.id),
            crossEntryIdx: 0,
            entries: []
          });
        }
        for (const m of slot.edges) {
          incomingSlotByEdge.set(m.id, {
            portY,
            collectorKey: slot.isCollector ? slot.key : null
          });
        }
      });
    }

    const sourceTrunkX = new Map();
    let leftReturnIdx = 0;
    let rightSkipIdx = 0;

    for (const e of edgesRaw) {
      const src = nodeById.get(e.source);
      const tgt = nodeById.get(e.target);
      const exclude = new Set([src.id, tgt.id]);
      const feedback = isFeedbackEdge.get(e.id);
      const sb = src.bandIndex;
      const tb = tgt.bandIndex;
      let points = [];
      let approachPoints = null;
      let bundledStemKey = null;
      let sourceTrunkCoord = null;
      let collectorGroupKey = null;

      if (feedback) {
        if (sb === tb) {
          // Local intra-band return loop using top/bottom margin corridor of its band
          const band = layoutBands[sb];
          const preferBottom = e.returnSide === 'bottom' || (e.returnSide !== 'top' && (src.cy + tgt.cy) / 2 > (band.laneTop + band.laneBottom) / 2);
          const gapIdx = preferBottom ? sb + 1 : sb;
          const railY = allocateInterBandY(gapIdx, src.cx, tgt.cx, preferBottom ? 0.35 : 0.65);
          const bandNodes = layoutNodes.filter(n => n.bandIndex === sb);
          const srcPortY = preferBottom ? src.y + src.h : src.y;
          const tgtPortY = preferBottom ? tgt.y + tgt.h : tgt.y;
          const srcClear = isVerticalClear(src.cx, srcPortY, railY, bandNodes, exclude);
          const tgtClear = isVerticalClear(tgt.cx, tgtPortY, railY, bandNodes, exclude);
          if (srcClear && tgtClear) {
            points = [
              { x: src.cx, y: srcPortY },
              { x: src.cx, y: railY },
              { x: tgt.cx, y: railY },
              { x: tgt.cx, y: tgtPortY }
            ];
          } else {
            const sCorrX = allocateBandChuteX(sb, src.localCol + 1, src.cy, railY, 0.35);
            const tCorrX = allocateBandChuteX(tb, tgt.localCol, tgt.cy, railY, 0.65);
            const sy = src.cy + (preferBottom ? Math.min(12, src.h * 0.25) : -Math.min(12, src.h * 0.25));
            const ty = tgt.cy + (preferBottom ? Math.min(12, tgt.h * 0.25) : -Math.min(12, tgt.h * 0.25));
            points = [
              { x: src.x + src.w, y: sy },
              { x: sCorrX, y: sy },
              { x: sCorrX, y: railY },
              { x: tCorrX, y: railY },
              { x: tCorrX, y: ty },
              { x: tgt.x, y: ty }
            ];
          }
        } else {
          // Cross-band return loop: exit into local corridor -> left perimeter highway -> climb up -> target band chute
          const railX = Math.round(leftHighwayBase - leftReturnIdx++ * 24);
          const srcExitX = allocateBandChuteX(sb, src.localCol + 1, src.cy, layoutBands[sb].laneBottom, 0.45);
          const sGapIdx = sb < layoutBands.length - 1 ? sb + 1 : sb;
          const sWrapY = allocateInterBandY(sGapIdx, railX, srcExitX, 0.5);
          const tWrapY = allocateInterBandY(tb, railX, tgt.x, 0.5);
          const tDropX = allocateBandChuteX(tb, tgt.localCol, tWrapY, tgt.cy, 0.35);
          const sy = src.cy + Math.min(10, src.h * 0.2);
          const ty = tgt.cy - Math.min(10, tgt.h * 0.2);
          points = [
            { x: src.x + src.w, y: sy },
            { x: srcExitX, y: sy },
            { x: srcExitX, y: sWrapY },
            { x: railX, y: sWrapY },
            { x: railX, y: tWrapY },
            { x: tDropX, y: tWrapY },
            { x: tDropX, y: ty },
            { x: tgt.x, y: ty }
          ];
        }
      } else if (src.stage === tgt.stage) {
        const bandNodes = layoutNodes.filter(n => n.bandIndex === sb);
        const downward = tgt.cy >= src.cy;
        const sy = downward ? src.y + src.h : src.y;
        const ty = downward ? tgt.y : tgt.y + tgt.h;
        if (isVerticalClear(src.cx, sy, ty, bandNodes, exclude)) {
          points = [{ x: src.cx, y: sy }, { x: tgt.cx, y: ty }];
        } else {
          const corrX = allocateBandChuteX(sb, src.localCol + 1, src.cy, tgt.cy, 0.32);
          points = [
            { x: src.x + src.w, y: src.cy },
            { x: corrX, y: src.cy },
            { x: corrX, y: tgt.cy },
            { x: tgt.x + tgt.w, y: tgt.cy }
          ];
        }
      } else {
        const outList = outEdgesByNode.get(src.id);
        const useSourceBundle = outList.length >= 2 && options.allowBundling !== false;
        const sy = getPortY(src, e, outList, useSourceBundle);
        const sx = src.x + src.w;
        const inSlot = incomingSlotByEdge.get(e.id);
        const ty = inSlot ? inSlot.portY : tgt.cy;
        const tx = tgt.x;
        const collector = inSlot?.collectorKey ? collectorGroupMeta.get(inSlot.collectorKey) : null;

        if (useSourceBundle) {
          if (!sourceTrunkX.has(src.id)) {
            const sBand = layoutBands[sb];
            const txBundle = allocateBandChuteX(sb, src.localCol + 1, sBand.laneTop, sBand.laneBottom, 0.28);
            sourceTrunkX.set(src.id, txBundle);
            junctionDots.push({ x: txBundle, y: sy, role: pickDominantRole(outList) });
          }
          bundledStemKey = `src:${src.id}`;
          sourceTrunkCoord = sourceTrunkX.get(src.id);
        }

        if (sb === tb) {
          // Intra-band forward edge
          const bandNodes = layoutNodes.filter(n => n.bandIndex === sb);
          if (tgt.stage === src.stage + 1) {
            if (collector) {
              const railX = collector.railCoord;
              points = [
                { x: sx, y: sy },
                { x: railX, y: sy },
                { x: railX, y: ty },
                { x: tx, y: ty }
              ];
              approachPoints = simplifyPolyline([{ x: sx, y: sy }, { x: railX, y: sy }]);
              collectorGroupKey = collector.key;
              collector.entries.push({ edgeId: e.id, coord: sy, prevCoord: approachPoints[approachPoints.length - 2].x });
            } else if (Math.abs(sy - ty) <= 1 && !useSourceBundle) {
              points = [{ x: sx, y: sy }, { x: tx, y: ty }];
            } else {
              const trackX = useSourceBundle ? sourceTrunkX.get(src.id) : allocateBandChuteX(sb, src.localCol + 1, sy, ty, 0.5);
              points = [
                { x: sx, y: sy },
                { x: trackX, y: sy },
                { x: trackX, y: ty },
                { x: tx, y: ty }
              ];
            }
          } else {
            // Multi-stage intra-band edge
            if (collector) {
              const railX = collector.railCoord;
              if (Math.abs(sy - ty) <= 1 && isHorizontalClear(sy, sx, railX, bandNodes, exclude)) {
                points = [{ x: sx, y: sy }, { x: tx, y: ty }];
                approachPoints = simplifyPolyline([{ x: sx, y: sy }, { x: railX, y: sy }]);
                collectorGroupKey = collector.key;
                collector.entries.push({ edgeId: e.id, coord: sy, prevCoord: approachPoints[approachPoints.length - 2].x });
              } else {
                const srcCorrX = useSourceBundle ? sourceTrunkX.get(src.id) : allocateBandChuteX(sb, src.localCol + 1, sy, ty, 0.34);
                const gutterY = allocateBandGutterY(sb, srcCorrX, railX, (sy + ty) / 2, exclude);
                points = [
                  { x: sx, y: sy },
                  { x: srcCorrX, y: sy },
                  { x: srcCorrX, y: gutterY },
                  { x: railX, y: gutterY },
                  { x: railX, y: ty },
                  { x: tx, y: ty }
                ];
                approachPoints = simplifyPolyline([
                  { x: sx, y: sy },
                  { x: srcCorrX, y: sy },
                  { x: srcCorrX, y: gutterY },
                  { x: railX, y: gutterY }
                ]);
                collectorGroupKey = collector.key;
                collector.entries.push({ edgeId: e.id, coord: gutterY, prevCoord: approachPoints[approachPoints.length - 2].x });
              }
            } else if (Math.abs(sy - ty) <= 1 && isHorizontalClear(sy, sx, tx, bandNodes, exclude)) {
              points = [{ x: sx, y: sy }, { x: tx, y: ty }];
            } else {
              const srcCorrX = useSourceBundle ? sourceTrunkX.get(src.id) : allocateBandChuteX(sb, src.localCol + 1, sy, ty, 0.36);
              const tgtCorrX = allocateBandChuteX(tb, tgt.localCol, sy, ty, 0.64);
              const gutterY = allocateBandGutterY(sb, srcCorrX, tgtCorrX, (sy + ty) / 2, exclude);
              points = [
                { x: sx, y: sy },
                { x: srcCorrX, y: sy },
                { x: srcCorrX, y: gutterY },
                { x: tgtCorrX, y: gutterY },
                { x: tgtCorrX, y: ty },
                { x: tx, y: ty }
              ];
            }
          }
        } else {
          // Cross-band forward transition (adjacent wrap tb === sb + 1 OR multi-band skip tb > sb + 1)
          const sBand = layoutBands[sb];
          const tBand = layoutBands[tb];
          const srcExitX = useSourceBundle
            ? sourceTrunkX.get(src.id)
            : allocateBandChuteX(sb, src.localCol + 1, sy, sBand.laneBottom, 0.45);

          // Determine target drop X and entry Y inside target band's incoming chute
          let dropX;
          let entryY;
          if (collector) {
            const maxDropX = collector.railCoord - 12;
            dropX = allocateBandChuteX(tb, tgt.localCol, tBand.laneTop, ty, 0.28, maxDropX);
            if (dropX > maxDropX) dropX = Math.max(tBand.chuteBounds[tgt.localCol].left, maxDropX);
            const cIdx = collector.crossEntryIdx++;
            // Enter collector cleanly from the top portion of target's band (or target.cy if target is top-aligned)
            const topCandidate = Math.round(tBand.laneTop + 12 + cIdx * 13);
            entryY = Math.min(ty, Math.max(tBand.laneTop + 10, topCandidate));
          } else {
            dropX = allocateBandChuteX(tb, tgt.localCol, tBand.laneTop, ty, 0.50);
            entryY = ty;
          }

          if (tb === sb + 1) {
            // Signature S-Wrap through inter-band corridor sb + 1
            const wrapY = allocateInterBandY(sb + 1, srcExitX, dropX, 0.50);
            if (collector) {
              const railX = collector.railCoord;
              points = [
                { x: sx, y: sy },
                { x: srcExitX, y: sy },
                { x: srcExitX, y: wrapY },
                { x: dropX, y: wrapY },
                { x: dropX, y: entryY },
                { x: railX, y: entryY },
                { x: railX, y: ty },
                { x: tx, y: ty }
              ];
              approachPoints = simplifyPolyline([
                { x: sx, y: sy },
                { x: srcExitX, y: sy },
                { x: srcExitX, y: wrapY },
                { x: dropX, y: wrapY },
                { x: dropX, y: entryY },
                { x: railX, y: entryY }
              ]);
              collectorGroupKey = collector.key;
              collector.entries.push({ edgeId: e.id, coord: entryY, prevCoord: approachPoints[approachPoints.length - 2].x });
            } else {
              points = [
                { x: sx, y: sy },
                { x: srcExitX, y: sy },
                { x: srcExitX, y: wrapY },
                { x: dropX, y: wrapY },
                { x: dropX, y: ty },
                { x: tx, y: ty }
              ];
            }
          } else {
            // Multi-band skip (tb > sb + 1): exit -> inter-band corridor -> right perimeter highway -> target top inter-band corridor -> chute
            const hwX = Math.round(rightHighwayBase + rightSkipIdx++ * 22);
            const wrapY1 = allocateInterBandY(sb + 1, srcExitX, hwX, 0.55);
            const wrapY2 = allocateInterBandY(tb, dropX, hwX, 0.45);
            if (collector) {
              const railX = collector.railCoord;
              points = [
                { x: sx, y: sy },
                { x: srcExitX, y: sy },
                { x: srcExitX, y: wrapY1 },
                { x: hwX, y: wrapY1 },
                { x: hwX, y: wrapY2 },
                { x: dropX, y: wrapY2 },
                { x: dropX, y: entryY },
                { x: railX, y: entryY },
                { x: railX, y: ty },
                { x: tx, y: ty }
              ];
              approachPoints = simplifyPolyline([
                { x: sx, y: sy },
                { x: srcExitX, y: sy },
                { x: srcExitX, y: wrapY1 },
                { x: hwX, y: wrapY1 },
                { x: hwX, y: wrapY2 },
                { x: dropX, y: wrapY2 },
                { x: dropX, y: entryY },
                { x: railX, y: entryY }
              ]);
              collectorGroupKey = collector.key;
              collector.entries.push({ edgeId: e.id, coord: entryY, prevCoord: approachPoints[approachPoints.length - 2].x });
            } else {
              points = [
                { x: sx, y: sy },
                { x: srcExitX, y: sy },
                { x: srcExitX, y: wrapY1 },
                { x: hwX, y: wrapY1 },
                { x: hwX, y: wrapY2 },
                { x: dropX, y: wrapY2 },
                { x: dropX, y: ty },
                { x: tx, y: ty }
              ];
            }
          }
        }
      }

      const simplifiedPts = simplifyPolyline(points);
      routedEdges.push({
        ...e,
        feedback,
        bundledStemKey,
        sourceTrunkCoord,
        collectorGroupKey,
        points: simplifiedPts,
        approachPoints: approachPoints || simplifiedPts
      });
    }
  } else {
    // RIGHT (horizontal) layered / swimlane layout
    const stageWidths = Array.from({ length: stageCount }, () => 140);
    for (const n of nodesRaw) {
      const s = rank.get(n.id);
      stageWidths[s] = Math.max(stageWidths[s], measured.get(n.id).w);
    }

    const baseColGap = compact ? Math.round(theme.layout.colGap * 0.76) : theme.layout.colGap;
    const colGaps = Array.from({ length: Math.max(0, stageCount - 1) }, () => baseColGap);
    const corridorEdgeCount = Array.from({ length: Math.max(0, stageCount - 1) }, () => 0);
    for (const e of forwardEdges) {
      const sr = rank.get(e.source), tr = rank.get(e.target);
      if (tr === sr + 1) {
        corridorEdgeCount[sr]++;
        if (e.label) {
          const lw = estimateTextWidth(e.label, 10.5) + (compact ? 24 : 34);
          const needed = collectorStages.has(sr) ? Math.ceil(lw / 0.68) + 12 : lw;
          colGaps[sr] = Math.max(colGaps[sr], needed);
        }
      }
    }
    for (let i = 0; i < colGaps.length; i++) {
      colGaps[i] = Math.max(
        colGaps[i],
        baseColGap + Math.max(0, corridorEdgeCount[i] - 2) * 14,
        collectorStages.has(i) ? (compact ? 72 : 84) : 0
      );
    }

    const topReturnCount = feedbackEdges.filter(e => e.returnSide !== 'bottom').length;
    const bottomReturnCount = feedbackEdges.filter(e => e.returnSide === 'bottom').length;

    const topPerimeterReserve = (topReturnCount > 0 ? 40 + topReturnCount * 24 : 18) + (hasZones ? 28 : 0);
    const bottomPerimeterReserve = (bottomReturnCount > 0 ? 40 + bottomReturnCount * 24 : 18) + (hasZones ? 16 : 0);
    const laneHeaderW = hasLanes ? theme.lane.headerWidth : 0;

    const leftMargin = pad + laneHeaderW + (hasLanes ? 24 : 0) + (hasZones ? 18 : 0);
    const stageX = [];
    let cursorX = leftMargin;
    for (let s = 0; s < stageCount; s++) {
      stageX.push(cursorX);
      cursorX += stageWidths[s] + (s < stageCount - 1 ? colGaps[s] : 0);
    }
    contentRight = cursorX + (hasZones ? 18 : 0);

    diagramTop = pad + headerH + topPerimeterReserve;
    diagramBottom = diagramTop;
    const candidateGutters = [];

    if (hasLanes) {
      let laneCursorY = diagramTop;
      const lanePadY = compact ? Math.max(18, Math.round(theme.layout.lanePadY * 0.72)) : theme.layout.lanePadY;
      for (let li = 0; li < lanes.length; li++) {
        const lane = lanes[li];
        const laneNodes = nodesRaw.filter(n => n.lane === lane.id);
        const byStage = new Map();
        for (const n of laneNodes) {
          const s = rank.get(n.id);
          if (!byStage.has(s)) byStage.set(s, []);
          byStage.get(s).push(n);
        }
        let maxStackH = 68;
        for (const list of byStage.values()) {
          const stackH = list.reduce((sum, n) => sum + measured.get(n.id).h, 0) + Math.max(0, list.length - 1) * 24;
          maxStackH = Math.max(maxStackH, stackH);
        }
        const laneH = maxStackH + lanePadY * 2;
        layoutLanes.push({
          ...lane,
          index: li,
          orientation: 'horizontal',
          x: pad,
          y: laneCursorY,
          w: contentRight - pad + 18,
          h: laneH
        });
        for (const [s, list] of byStage.entries()) {
          const stackH = list.reduce((sum, n) => sum + measured.get(n.id).h, 0) + Math.max(0, list.length - 1) * 24;
          let ny = laneCursorY + (laneH - stackH) / 2;
          for (const n of list) {
            const { w, h } = measured.get(n.id);
            const nx = stageX[s] + (stageWidths[s] - w) / 2;
            layoutNodes.push({
              ...n,
              stage: s,
              laneIndex: li,
              x: Math.round(nx),
              y: Math.round(ny),
              w,
              h,
              cx: Math.round(nx + w / 2),
              cy: Math.round(ny + h / 2)
            });
            ny += h + 24;
          }
        }
        candidateGutters.push(laneCursorY + 12);
        candidateGutters.push(laneCursorY + laneH - 12);
        laneCursorY += laneH;
      }
      diagramBottom = laneCursorY;
    } else {
      const columns = orderStagesWithoutLanes(nodesRaw, forwardEdges, rank, stageCount);
      const rowGap = compact ? Math.round(theme.layout.rowGap * 0.8) : theme.layout.rowGap;
      const colHeights = columns.map(col =>
        col.reduce((sum, n) => sum + measured.get(n.id).h, 0) + Math.max(0, col.length - 1) * rowGap
      );
      const maxColH = Math.max(...colHeights, 100);
      const spineY = diagramTop + maxColH / 2;

      for (let s = 0; s < stageCount; s++) {
        const col = columns[s];
        const totalH = colHeights[s];
        let ny = spineY - totalH / 2;
        for (const n of col) {
          const { w, h } = measured.get(n.id);
          const nx = stageX[s] + (stageWidths[s] - w) / 2;
          layoutNodes.push({
            ...n,
            stage: s,
            laneIndex: -1,
            x: Math.round(nx),
            y: Math.round(ny),
            w,
            h,
            cx: Math.round(nx + w / 2),
            cy: Math.round(ny + h / 2)
          });
          candidateGutters.push(ny - rowGap / 2);
          candidateGutters.push(ny + h + rowGap / 2);
          ny += h + rowGap;
        }
      }
      diagramBottom = diagramTop + maxColH;
    }

    const nodeById = new Map(layoutNodes.map(n => [n.id, n]));
    const topHighwayBase = diagramTop - 26 - (hasZones ? 16 : 0);
    const bottomHighwayBase = diagramBottom + 26 + (hasZones ? 14 : 0);
    candidateGutters.push(topHighwayBase, bottomHighwayBase);

    const outEdgesByNode = new Map(layoutNodes.map(n => [n.id, []]));
    const inEdgesByNode = new Map(layoutNodes.map(n => [n.id, []]));
    for (const e of edgesRaw) {
      if (!isFeedbackEdge.get(e.id)) {
        const s = nodeById.get(e.source), t = nodeById.get(e.target);
        if (s.stage !== t.stage) {
          outEdgesByNode.get(e.source).push(e);
          inEdgesByNode.get(e.target).push(e);
        }
      }
    }
    for (const list of outEdgesByNode.values()) list.sort((a, b) => nodeById.get(a.target).cy - nodeById.get(b.target).cy);
    for (const list of inEdgesByNode.values()) list.sort((a, b) => nodeById.get(a.source).cy - nodeById.get(b.source).cy);

    const getPortY = (node, edge, list, bundleSameSource) => {
      if (bundleSameSource || list.length <= 1) return node.cy;
      const idx = list.indexOf(edge);
      const maxSpan = Math.min(node.h * 0.54, (list.length - 1) * 14);
      const start = node.cy - maxSpan / 2;
      const step = list.length > 1 ? maxSpan / (list.length - 1) : 0;
      return Math.round(start + idx * step);
    };

    const corridorTracks = Array.from({ length: Math.max(0, stageCount - 1) }, () => []);
    const allocateCorridorX = (corridorIdx, yA, yB, preferRatio = 0.5) => {
      const leftBound = stageX[corridorIdx] + stageWidths[corridorIdx] + 18;
      const rightBound = stageX[corridorIdx + 1] - 18;
      const span = Math.max(12, rightBound - leftBound);
      const center = leftBound + span * preferRatio;
      const lo = Math.min(yA, yB) - 6, hi = Math.max(yA, yB) + 6;
      const existing = corridorTracks[corridorIdx];

      for (let step = 0; step < 12; step++) {
        const offsets = step === 0 ? [0] : [step * 12, -step * 12];
        for (const dx of offsets) {
          const x = Math.round(center + dx);
          if (x < leftBound || x > rightBound) continue;
          const clash = existing.some(t => Math.abs(t.x - x) < 10 && !(hi < t.lo || lo > t.hi));
          if (!clash) {
            existing.push({ x, lo, hi });
            return x;
          }
        }
      }
      const fallback = Math.round(center);
      existing.push({ x: fallback, lo, hi });
      return fallback;
    };

    const sourceTrunkX = new Map();
    let topReturnIdx = 0;
    let bottomReturnIdx = 0;
    const usedGutterTracks = [];

    const allocateGutterY = (x1, x2, preferredY, excludeIds) => {
      const base = findClearHorizontalY(Math.min(x1, x2), Math.max(x1, x2), preferredY, layoutNodes, excludeIds, candidateGutters);
      const lo = Math.min(x1, x2) - 4, hi = Math.max(x1, x2) + 4;
      for (let step = 0; step < 6; step++) {
        const offs = step === 0 ? [0] : [step * 11, -step * 11];
        for (const dy of offs) {
          const y = Math.round(base + dy);
          const blockedByNode = layoutNodes.some(n => !excludeIds.has(n.id) && n.x + n.w >= lo && n.x <= hi && y > n.y - 8 && y < n.y + n.h + 8);
          if (blockedByNode) continue;
          const clash = usedGutterTracks.some(t => Math.abs(t.y - y) < 9 && !(hi < t.lo || lo > t.hi));
          if (!clash) {
            usedGutterTracks.push({ y, lo, hi });
            return y;
          }
        }
      }
      usedGutterTracks.push({ y: Math.round(base), lo, hi });
      return Math.round(base);
    };

    const incomingSlotByEdge = new Map();
    for (const tgt of layoutNodes) {
      const inList = inEdgesByNode.get(tgt.id) || [];
      if (!inList.length) continue;
      const byRole = new Map();
      for (const e of inList) {
        if (!byRole.has(e.role)) byRole.set(e.role, []);
        byRole.get(e.role).push(e);
      }
      const slots = [];
      for (const [role, members] of byRole.entries()) {
        if (options.allowBundling !== false && members.length >= 2) {
          const avgY = members.reduce((s, m) => s + nodeById.get(m.source).cy, 0) / members.length;
          slots.push({ isCollector: true, role, edges: members, avgCoord: avgY, key: `in:${tgt.id}:${role}` });
        } else {
          for (const m of members) {
            slots.push({ isCollector: false, role, edges: [m], avgCoord: nodeById.get(m.source).cy, key: `edge:${m.id}` });
          }
        }
      }
      slots.sort((a, b) => a.avgCoord - b.avgCoord);
      const maxSpan = slots.length > 1 ? Math.min(tgt.h * 0.54, (slots.length - 1) * 16) : 0;
      const startY = tgt.cy - maxSpan / 2;
      const stepY = slots.length > 1 ? maxSpan / (slots.length - 1) : 0;

      slots.forEach((slot, idx) => {
        const portY = slots.length === 1 ? tgt.cy : Math.round(startY + idx * stepY);
        if (slot.isCollector && tgt.stage > 0) {
          const ys = [portY, ...slot.edges.map(m => nodeById.get(m.source).cy)];
          const railX = allocateCorridorX(tgt.stage - 1, Math.min(...ys) - 40, Math.max(...ys) + 40, 0.72);
          collectorGroupMeta.set(slot.key, {
            key: slot.key,
            direction: 'RIGHT',
            targetId: tgt.id,
            role: slot.role,
            portX: tgt.x,
            portY,
            railCoord: railX,
            edgeIds: slot.edges.map(m => m.id),
            entries: []
          });
        }
        for (const m of slot.edges) {
          incomingSlotByEdge.set(m.id, {
            portY,
            collectorKey: slot.isCollector && tgt.stage > 0 ? slot.key : null
          });
        }
      });
    }

    for (const e of edgesRaw) {
      const src = nodeById.get(e.source);
      const tgt = nodeById.get(e.target);
      const exclude = new Set([src.id, tgt.id]);
      const feedback = isFeedbackEdge.get(e.id);
      let points = [];
      let approachPoints = null;
      let bundledStemKey = null;
      let sourceTrunkCoord = null;
      let collectorGroupKey = null;

      if (feedback) {
        const preferBottom = e.returnSide === 'bottom' || (e.returnSide !== 'top' && (src.cy + tgt.cy) / 2 > (diagramTop + diagramBottom) / 2 && bottomReturnCount > 0);
        const side = e.returnSide || (preferBottom ? 'bottom' : 'top');
        const railY = side === 'bottom'
          ? Math.round(bottomHighwayBase + bottomReturnIdx++ * 24)
          : Math.round(topHighwayBase - topReturnIdx++ * 24);

        const srcPortX = src.cx;
        const tgtPortX = tgt.cx;
        const srcPortY = side === 'bottom' ? src.y + src.h : src.y;
        const tgtPortY = side === 'bottom' ? tgt.y + tgt.h : tgt.y;

        const srcClear = isVerticalClear(srcPortX, srcPortY, railY, layoutNodes, exclude);
        const tgtClear = isVerticalClear(tgtPortX, tgtPortY, railY, layoutNodes, exclude);

        if (srcClear && tgtClear) {
          points = [
            { x: srcPortX, y: srcPortY },
            { x: srcPortX, y: railY },
            { x: tgtPortX, y: railY },
            { x: tgtPortX, y: tgtPortY }
          ];
        } else {
          const exitRight = src.stage < stageCount - 1;
          const sx = exitRight ? src.x + src.w : src.x;
          const sCorrX = exitRight
            ? allocateCorridorX(src.stage, src.cy, railY, 0.28)
            : Math.round(src.x - 22);
          const enterLeft = tgt.stage > 0;
          const tx = enterLeft ? tgt.x : tgt.x + tgt.w;
          const tCorrX = enterLeft
            ? allocateCorridorX(tgt.stage - 1, tgt.cy, railY, 0.72)
            : Math.round(tgt.x + tgt.w + 22);

          const sy = src.cy + (side === 'bottom' ? Math.min(12, src.h * 0.25) : -Math.min(12, src.h * 0.25));
          const ty = tgt.cy + (side === 'bottom' ? Math.min(12, tgt.h * 0.25) : -Math.min(12, tgt.h * 0.25));
          points = [
            { x: sx, y: sy },
            { x: sCorrX, y: sy },
            { x: sCorrX, y: railY },
            { x: tCorrX, y: railY },
            { x: tCorrX, y: ty },
            { x: tx, y: ty }
          ];
        }
      } else if (src.stage === tgt.stage) {
        const downward = tgt.cy >= src.cy;
        const sy = downward ? src.y + src.h : src.y;
        const ty = downward ? tgt.y : tgt.y + tgt.h;
        if (isVerticalClear(src.cx, sy, ty, layoutNodes, exclude)) {
          points = [{ x: src.cx, y: sy }, { x: tgt.cx, y: ty }];
        } else {
          const corrX = src.stage < stageCount - 1
            ? allocateCorridorX(src.stage, src.cy, tgt.cy, 0.25)
            : Math.round(src.x + src.w + 24);
          points = [
            { x: src.x + src.w, y: src.cy },
            { x: corrX, y: src.cy },
            { x: corrX, y: tgt.cy },
            { x: tgt.x + tgt.w, y: tgt.cy }
          ];
        }
      } else {
        const outList = outEdgesByNode.get(src.id);
        const useSourceBundle = outList.length >= 2 && options.allowBundling !== false;
        const sy = getPortY(src, e, outList, useSourceBundle);
        const sx = src.x + src.w;
        const inSlot = incomingSlotByEdge.get(e.id);
        const ty = inSlot ? inSlot.portY : tgt.cy;
        const tx = tgt.x;
        const collector = inSlot?.collectorKey ? collectorGroupMeta.get(inSlot.collectorKey) : null;

        if (useSourceBundle) {
          if (!sourceTrunkX.has(src.id)) {
            const minY = Math.min(sy, ...outList.map(o => nodeById.get(o.target).cy));
            const maxY = Math.max(sy, ...outList.map(o => nodeById.get(o.target).cy));
            const txBundle = allocateCorridorX(src.stage, minY, maxY, 0.30);
            sourceTrunkX.set(src.id, txBundle);
            junctionDots.push({ x: txBundle, y: sy, role: pickDominantRole(outList) });
          }
          bundledStemKey = `src:${src.id}`;
          sourceTrunkCoord = sourceTrunkX.get(src.id);
        }

        if (tgt.stage === src.stage + 1) {
          if (collector) {
            const railX = collector.railCoord;
            points = [
              { x: sx, y: sy },
              { x: railX, y: sy },
              { x: railX, y: ty },
              { x: tx, y: ty }
            ];
            approachPoints = simplifyPolyline([{ x: sx, y: sy }, { x: railX, y: sy }]);
            collectorGroupKey = collector.key;
            collector.entries.push({ edgeId: e.id, coord: sy, prevCoord: approachPoints[approachPoints.length - 2].x });
          } else if (Math.abs(sy - ty) <= 1 && !useSourceBundle) {
            points = [{ x: sx, y: sy }, { x: tx, y: ty }];
          } else {
            const trackX = useSourceBundle ? sourceTrunkX.get(src.id) : allocateCorridorX(src.stage, sy, ty, 0.5);
            points = [
              { x: sx, y: sy },
              { x: trackX, y: sy },
              { x: trackX, y: ty },
              { x: tx, y: ty }
            ];
          }
        } else {
          // Multi-stage forward edge (tgt.stage > src.stage + 1)
          if (collector) {
            const railX = collector.railCoord;
            if (Math.abs(sy - ty) <= 1 && isHorizontalClear(sy, sx, railX, layoutNodes, exclude)) {
              points = [{ x: sx, y: sy }, { x: tx, y: ty }];
              approachPoints = simplifyPolyline([{ x: sx, y: sy }, { x: railX, y: sy }]);
              collectorGroupKey = collector.key;
              collector.entries.push({ edgeId: e.id, coord: sy, prevCoord: approachPoints[approachPoints.length - 2].x });
            } else {
              const srcCorrX = useSourceBundle ? sourceTrunkX.get(src.id) : allocateCorridorX(src.stage, sy, ty, 0.34);
              const gutterY = allocateGutterY(srcCorrX, railX, (sy + ty) / 2, exclude);
              points = [
                { x: sx, y: sy },
                { x: srcCorrX, y: sy },
                { x: srcCorrX, y: gutterY },
                { x: railX, y: gutterY },
                { x: railX, y: ty },
                { x: tx, y: ty }
              ];
              approachPoints = simplifyPolyline([
                { x: sx, y: sy },
                { x: srcCorrX, y: sy },
                { x: srcCorrX, y: gutterY },
                { x: railX, y: gutterY }
              ]);
              collectorGroupKey = collector.key;
              collector.entries.push({ edgeId: e.id, coord: gutterY, prevCoord: approachPoints[approachPoints.length - 2].x });
            }
          } else if (Math.abs(sy - ty) <= 1 && isHorizontalClear(sy, sx, tx, layoutNodes, exclude)) {
            points = [{ x: sx, y: sy }, { x: tx, y: ty }];
          } else {
            const srcCorrX = useSourceBundle ? sourceTrunkX.get(src.id) : allocateCorridorX(src.stage, sy, ty, 0.38);
            const tgtCorrX = allocateCorridorX(tgt.stage - 1, sy, ty, 0.62);
            const gutterY = allocateGutterY(srcCorrX, tgtCorrX, (sy + ty) / 2, exclude);

            points = [
              { x: sx, y: sy },
              { x: srcCorrX, y: sy },
              { x: srcCorrX, y: gutterY },
              { x: tgtCorrX, y: gutterY },
              { x: tgtCorrX, y: ty },
              { x: tx, y: ty }
            ];
          }
        }
      }

      const simplifiedPts = simplifyPolyline(points);
      routedEdges.push({
        ...e,
        feedback,
        bundledStemKey,
        sourceTrunkCoord,
        collectorGroupKey,
        points: simplifiedPts,
        approachPoints: approachPoints || simplifiedPts
      });
    }
  }

  const nodeById = new Map(layoutNodes.map(n => [n.id, n]));

  // Compute Zone bounding boxes (padded comfortably around member nodes)
  const layoutZones = (ir.zones || []).map(z => {
    const members = z.nodes.map(id => nodeById.get(id)).filter(Boolean);
    const minX = Math.min(...members.map(n => n.x)) - 18;
    const minY = Math.min(...members.map(n => n.y)) - 30;
    const maxX = Math.max(...members.map(n => n.x + n.w)) + 18;
    const maxY = Math.max(...members.map(n => n.y + n.h)) + 18;
    return {
      id: z.id,
      label: z.label || z.id,
      x: Math.round(minX),
      y: Math.round(minY),
      w: Math.round(maxX - minX),
      h: Math.round(maxY - minY)
    };
  });

  // Finalize same-role fan-in collectors (outer elbows, rail/stem paths, merge & tap dots)
  const collectors = finalizeCollectors(collectorGroupMeta, routedEdges, grammar, theme);

  // Detect perpendicular crossings across distinct rendered paths (excluding shared fan-out stems & collector rails)
  const hSegs = [];
  const vSegs = [];
  const allSegs = [];
  const pushRenderedSegs = (pts, ownerId, bundledStemKey, collectorGroupKey, sourceId) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      const isHoriz = Math.abs(a.y - b.y) < 0.5;
      allSegs.push({ ownerId, edgeId: ownerId, segIdx: i, a, b, isHoriz, collectorGroupKey });
      if (isHoriz) {
        hSegs.push({ ownerId, bundledStemKey, collectorGroupKey, sourceId, segIdx: i, y: a.y, x1: Math.min(a.x, b.x), x2: Math.max(a.x, b.x) });
      } else if (Math.abs(a.x - b.x) < 0.5) {
        vSegs.push({ ownerId, bundledStemKey, collectorGroupKey, sourceId, segIdx: i, x: a.x, y1: Math.min(a.y, b.y), y2: Math.max(a.y, b.y) });
      }
    }
  };

  for (const re of routedEdges) {
    const renderPts = re.approachPoints || re.points;
    pushRenderedSegs(renderPts, re.id, re.bundledStemKey, re.collectorGroupKey, re.source);
  }
  for (const col of collectors) {
    for (const p of col.paths) {
      pushRenderedSegs(p.points, p.segKey, null, col.key, null);
    }
  }

  const crossings = [];
  const seenCrossingKeys = new Set();
  const jumpsByEdgeSeg = new Map(); // `${ownerId}:${segIdx}` -> [x1, x2, ...]
  for (const h of hSegs) {
    for (const v of vSegs) {
      if (h.ownerId === v.ownerId) continue;
      if (h.bundledStemKey && h.bundledStemKey === v.bundledStemKey) continue;
      if (h.collectorGroupKey && h.collectorGroupKey === v.collectorGroupKey) continue;
      if (h.sourceId && h.sourceId === v.sourceId && Math.abs(v.x - h.x1) < 2) continue;
      if (v.x > h.x1 + 8 && v.x < h.x2 - 8 && h.y > v.y1 + 8 && h.y < v.y2 - 8) {
        const key = `${h.ownerId}:${h.segIdx}`;
        const dedupeKey = `${key}:${Math.round(v.x * 2)}:${Math.round(h.y * 2)}`;
        if (seenCrossingKeys.has(dedupeKey)) continue;
        seenCrossingKeys.add(dedupeKey);
        crossings.push({ x: v.x, y: h.y, hEdge: h.ownerId, vEdge: v.ownerId });
        if (!jumpsByEdgeSeg.has(key)) jumpsByEdgeSeg.set(key, []);
        jumpsByEdgeSeg.get(key).push(v.x);
      }
    }
  }

  // Place edge labels cleanly: anchored on each edge's own approach branch, past any shared fan-out stem
  const placedLabels = [];
  for (const re of routedEdges) {
    if (!re.label) {
      re.labelBox = null;
      continue;
    }
    const lw = estimateTextWidth(re.label, 10.5) + 16;
    const lh = 20;
    const src = nodeById.get(re.source);
    const tgt = nodeById.get(re.target);
    const isDecisionOut = !re.feedback && (src.type === 'decision' || src.type === 'gateway');
    const labelPts = (re.approachPoints && re.approachPoints.length >= 2) ? re.approachPoints : re.points;
    const exitPt = labelPts[0];

    const segs = [];
    for (let i = 0; i < labelPts.length - 1; i++) {
      const a = labelPts[i], b = labelPts[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const isHoriz = Math.abs(a.y - b.y) < 0.5;
      segs.push({ idx: i, a, b, len, isHoriz });
    }
    const longestSeg = [...segs].sort((x, y) => (y.len + (y.isHoriz ? 45 : 0)) - (x.len + (x.isHoriz ? 45 : 0)))[0];
    const midPt = { x: (longestSeg.a.x + longestSeg.b.x) / 2, y: (longestSeg.a.y + longestSeg.b.y) / 2 };

    const candidates = [];
    for (const seg of segs) {
      if (seg.len < 12 && segs.length > 1) continue;
      const ts = seg.len >= 130 ? [0.16, 0.28, 0.42, 0.5, 0.62, 0.76, 0.84] : (seg.len >= 56 ? [0.22, 0.38, 0.5, 0.65, 0.78] : [0.25, 0.5, 0.75]);
      for (const t of ts) {
        const ax = seg.a.x + (seg.b.x - seg.a.x) * t;
        const ay = seg.a.y + (seg.b.y - seg.a.y) * t;
        const offsets = seg.isHoriz
          ? [
              { cx: ax, cy: ay - (re.feedback ? 13 : 12), off: true },
              { cx: ax, cy: ay + 13, off: true },
              { cx: ax, cy: ay, off: false },
              { cx: ax + 18, cy: ay - 13, off: true },
              { cx: ax - 18, cy: ay - 13, off: true },
              { cx: ax + 18, cy: ay + 13, off: true },
              { cx: ax - 18, cy: ay + 13, off: true }
            ]
          : [
              { cx: ax, cy: ay, off: false },
              { cx: ax + lw / 2 + 7, cy: ay, off: true },
              { cx: ax - lw / 2 - 7, cy: ay, off: true },
              { cx: ax, cy: ay - 15, off: true },
              { cx: ax, cy: ay + 15, off: true }
            ];
        for (const o of offsets) {
          candidates.push({ ...o, seg });
        }
      }
    }

    let bestBox = null;
    let bestCost = Infinity;

    for (const c of candidates) {
      const box = { x: Math.round(c.cx - lw / 2), y: Math.round(c.cy - lh / 2), w: lw, h: lh, cx: Math.round(c.cx), cy: Math.round(c.cy) };
      if (layoutNodes.some(n => rectsOverlap(box, n, 3))) continue;
      if (placedLabels.some(l => rectsOverlap(box, l, 4))) continue;

      let cost = 0;
      // Strongly avoid colliding with OTHER edges' segments (and collector rails)
      for (const s of allSegs) {
        if (s.edgeId === re.id) continue;
        if (segmentIntersectsRect(s.a, s.b, box, -1)) cost += 240;
      }
      // Avoid placing branch labels on the shared pre-fork fan-out trunk
      if (re.bundledStemKey && re.sourceTrunkCoord != null) {
        const onSharedTrunk = direction === 'DOWN'
          ? (box.cy <= re.sourceTrunkCoord + 6 && Math.abs(box.cx - exitPt.x) < lw / 2 + 12)
          : (box.cx <= re.sourceTrunkCoord + 6 && Math.abs(box.cy - exitPt.y) < lh / 2 + 12);
        if (onSharedTrunk) cost += 180;
      }
      // Mild penalty for hugging an unrelated node's border
      for (const n of layoutNodes) {
        if (n.id === src.id || n.id === tgt.id) continue;
        if (rectsOverlap(box, n, 9)) cost += 38;
      }
      // Mild penalty for sitting directly on top of own interior corners
      for (let k = 1; k < labelPts.length - 1; k++) {
        const pt = labelPts[k];
        if (pt.x >= box.x - 2 && pt.x <= box.x + box.w + 2 && pt.y >= box.y - 2 && pt.y <= box.y + box.h + 2) {
          cost += 22;
        }
      }
      if (c.seg.isHoriz) cost -= 16;
      if (c.off) cost -= 6;
      if (c.seg.len < lw * 0.55) cost += 28;

      if (isDecisionOut) {
        const distExit = Math.hypot(box.cx - exitPt.x, box.cy - exitPt.y);
        cost += distExit * 0.42;
        if (c.seg.idx >= 3) cost += 90;
        else if (c.seg.idx === 2 && distExit > 240) cost += 45;
      } else if (re.feedback) {
        const isRail = (direction === 'RIGHT' && c.seg.isHoriz && c.seg.len === longestSeg.len)
          || (direction === 'DOWN' && !c.seg.isHoriz && c.seg.len === longestSeg.len);
        if (isRail) cost -= 90;
        cost += Math.hypot(box.cx - midPt.x, box.cy - midPt.y) * 0.08;
      } else {
        cost += Math.hypot(box.cx - midPt.x, box.cy - midPt.y) * 0.09;
      }

      if (cost < bestCost) {
        bestCost = cost;
        bestBox = box;
      }
    }

    if (!bestBox) {
      bestBox = { x: Math.round(midPt.x - lw / 2), y: Math.round(midPt.y - lh / 2), w: lw, h: lh, cx: Math.round(midPt.x), cy: Math.round(midPt.y) };
    }
    re.labelBox = bestBox;
    placedLabels.push(bestBox);
  }

  // Compute exact final canvas bounds so viewBox NEVER overflows
  let minXBound = pad;
  let minYBound = diagramTop;
  let maxYBound = diagramBottom;
  let maxXBound = contentRight + 18;
  for (const l of layoutLanes) {
    if (l.w > 0 && l.h > 0) {
      minXBound = Math.min(minXBound, l.x);
      minYBound = Math.min(minYBound, l.y);
      maxXBound = Math.max(maxXBound, l.x + l.w);
      maxYBound = Math.max(maxYBound, l.y + l.h);
    }
  }
  for (const b of layoutBands) {
    minXBound = Math.min(minXBound, b.x);
    minYBound = Math.min(minYBound, b.y);
    maxXBound = Math.max(maxXBound, b.x + b.w);
    maxYBound = Math.max(maxYBound, b.laneBottom);
  }
  for (const z of layoutZones) {
    minXBound = Math.min(minXBound, z.x - 14);
    minYBound = Math.min(minYBound, z.y - 12);
    maxYBound = Math.max(maxYBound, z.y + z.h + 10);
    maxXBound = Math.max(maxXBound, z.x + z.w + 18);
  }
  for (const re of routedEdges) {
    for (const p of re.points) {
      minXBound = Math.min(minXBound, p.x - 16);
      minYBound = Math.min(minYBound, p.y - 16);
      maxYBound = Math.max(maxYBound, p.y + 16);
      maxXBound = Math.max(maxXBound, p.x + 22);
    }
    if (re.labelBox) {
      minXBound = Math.min(minXBound, re.labelBox.x - 10);
      minYBound = Math.min(minYBound, re.labelBox.y - 6);
      maxYBound = Math.max(maxYBound, re.labelBox.y + re.labelBox.h + 6);
      maxXBound = Math.max(maxXBound, re.labelBox.x + re.labelBox.w + 14);
    }
  }

  const minAllowedContentX = pad;
  const shiftX = minXBound < minAllowedContentX ? Math.ceil(minAllowedContentX - minXBound) : 0;
  const minAllowedContentY = pad + headerH + 8;
  const shiftY = minYBound < minAllowedContentY ? Math.ceil(minAllowedContentY - minYBound) : 0;
  if (shiftX > 0 || shiftY > 0) {
    for (const n of layoutNodes) { n.x += shiftX; n.cx += shiftX; n.y += shiftY; n.cy += shiftY; }
    for (const l of layoutLanes) { l.x += shiftX; l.y += shiftY; }
    for (const b of layoutBands) {
      b.x += shiftX;
      b.y += shiftY;
      b.laneTop += shiftY;
      b.laneBottom += shiftY;
      for (const bl of b.lanes) { bl.x += shiftX; bl.y += shiftY; }
    }
    for (const z of layoutZones) { z.x += shiftX; z.y += shiftY; }
    for (const d of junctionDots) { d.x += shiftX; d.y += shiftY; }
    for (const c of crossings) { c.x += shiftX; c.y += shiftY; }
    if (shiftX > 0) {
      for (const [k, xs] of jumpsByEdgeSeg.entries()) {
        jumpsByEdgeSeg.set(k, xs.map(x => x + shiftX));
      }
    }
    for (const re of routedEdges) {
      for (const p of re.points) { p.x += shiftX; p.y += shiftY; }
      if (re.approachPoints && re.approachPoints !== re.points) {
        for (const p of re.approachPoints) { p.x += shiftX; p.y += shiftY; }
      }
      if (re.terminalElbow) {
        re.terminalElbow.cornerPt.x += shiftX;
        re.terminalElbow.cornerPt.y += shiftY;
        re.terminalElbow.endPt.x += shiftX;
        re.terminalElbow.endPt.y += shiftY;
      }
      if (re.sourceTrunkCoord != null) {
        re.sourceTrunkCoord += (direction === 'DOWN' ? shiftY : shiftX);
      }
      if (re.labelBox) { re.labelBox.x += shiftX; re.labelBox.cx += shiftX; re.labelBox.y += shiftY; re.labelBox.cy += shiftY; }
    }
    for (const col of collectors) {
      col.portX += shiftX;
      col.portY += shiftY;
      col.railCoord += (col.direction === 'DOWN' ? shiftY : shiftX);
      for (const p of col.paths) {
        for (const pt of p.points) { pt.x += shiftX; pt.y += shiftY; }
      }
      if (col.mergeDot) { col.mergeDot.x += shiftX; col.mergeDot.y += shiftY; }
      for (const td of col.tapDots) { td.x += shiftX; td.y += shiftY; }
    }
    maxXBound += shiftX;
    maxYBound += shiftY;
  }

  const canvasWidth = Math.max(direction === 'DOWN' ? 680 : 820, Math.ceil(maxXBound + pad));
  const canvasHeight = Math.max(380, Math.ceil(maxYBound + footerH + pad));

  // Stretch swimlanes cleanly to outer diagram edge
  if (layoutBands.length > 0) {
    const rightLimit = canvasWidth - pad;
    for (const b of layoutBands) {
      b.w = Math.max(b.w, rightLimit - b.x - (rightLimit - (b.x + b.w) > 36 ? 28 : 0));
      for (const bl of b.lanes) bl.w = b.w;
    }
  } else if (laneOrientation === 'horizontal') {
    for (const l of layoutLanes) l.w = canvasWidth - pad * 2;
  } else {
    const laneBottom = canvasHeight - footerH - pad;
    for (const l of layoutLanes) l.h = Math.max(l.h, laneBottom - l.y);
  }

  const compiled = {
    meta,
    theme,
    grammar,
    phases: Array.isArray(ir.phases) ? ir.phases : [],
    canvas: { width: canvasWidth, height: canvasHeight, pad, headerH, footerH, direction },
    lanes: layoutLanes,
    bands: layoutBands,
    zones: layoutZones,
    nodes: layoutNodes,
    edges: routedEdges,
    collectors,
    junctionDots,
    crossings,
    jumpsByEdgeSeg,
    undeclaredCycles
  };

  compiled.audit = auditFlowchart(compiled);
  compiled.svg = renderFlowchartSvg(compiled);
  return compiled;
}

export function auditFlowchart(compiled) {
  const { nodes, edges, crossings, undeclaredCycles, canvas } = compiled;
  const direction = canvas.direction || compiled.meta?.direction || 'RIGHT';
  const nodeById = new Map(nodes.map(n => [n.id, n]));
  const nodeOverlaps = [];
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (rectsOverlap(nodes[i], nodes[j], 2)) {
        nodeOverlaps.push([nodes[i].id, nodes[j].id]);
      }
    }
  }

  const edgeNodePiercings = [];
  for (const e of edges) {
    for (let i = 0; i < e.points.length - 1; i++) {
      const p1 = e.points[i], p2 = e.points[i + 1];
      for (const n of nodes) {
        if (n.id === e.source || n.id === e.target) continue;
        if (segmentIntersectsRect(p1, p2, n, 1)) {
          edgeNodePiercings.push({ edge: e.id, node: n.id, segment: i });
        }
      }
    }
  }

  const labelNodeOverlaps = [];
  const labelLabelOverlaps = [];
  const labelEdgeOverlaps = [];
  const driftedDecisionLabels = [];
  const labeledEdges = edges.filter(e => e.labelBox);
  for (let i = 0; i < labeledEdges.length; i++) {
    const a = labeledEdges[i];
    for (const n of nodes) {
      if (rectsOverlap(a.labelBox, n, 1)) labelNodeOverlaps.push({ edge: a.id, node: n.id });
    }
    for (let j = i + 1; j < labeledEdges.length; j++) {
      if (rectsOverlap(a.labelBox, labeledEdges[j].labelBox, 1)) {
        labelLabelOverlaps.push([a.id, labeledEdges[j].id]);
      }
    }
    for (const other of edges) {
      if (other.id === a.id) continue;
      let hit = false;
      for (let k = 0; k < other.points.length - 1; k++) {
        if (segmentIntersectsRect(other.points[k], other.points[k + 1], a.labelBox, 0)) {
          hit = true;
          break;
        }
      }
      if (hit) labelEdgeOverlaps.push({ labelEdge: a.id, crossedEdge: other.id });
    }
    const src = nodeById.get(a.source);
    if (!a.feedback && src && (src.type === 'decision' || src.type === 'gateway') && a.points[0]) {
      const dist = Math.hypot(a.labelBox.cx - a.points[0].x, a.labelBox.cy - a.points[0].y);
      if (dist > 360) driftedDecisionLabels.push({ edge: a.id, label: a.label, distance: Math.round(dist) });
    }
  }

  // Detect duplicate identical node labels
  const labelCounts = new Map();
  for (const n of nodes) labelCounts.set(n.label, (labelCounts.get(n.label) || 0) + 1);
  const duplicateNodeLabels = [...labelCounts.entries()].filter(([, c]) => c > 1).map(([lbl]) => lbl);

  let viewBoxOverflow = false;
  for (const n of nodes) {
    if (n.x < 0 || n.y < 0 || n.x + n.w > canvas.width || n.y + n.h > canvas.height) viewBoxOverflow = true;
  }
  for (const e of edges) {
    for (const p of e.points) {
      if (p.x < 0 || p.y < 0 || p.x > canvas.width || p.y > canvas.height) viewBoxOverflow = true;
    }
  }

  const totalBends = edges.reduce((s, e) => s + Math.max(0, e.points.length - 2), 0);
  const innerArea = Math.max(1, (canvas.width - canvas.pad * 2) * (canvas.height - canvas.headerH - canvas.footerH - canvas.pad * 2));
  const nodeArea = nodes.reduce((s, n) => s + n.w * n.h, 0);
  const whitespaceRatio = Math.max(0, Math.min(1, 1 - nodeArea / innerArea));
  const aspectRatio = Number((canvas.width / Math.max(1, canvas.height)).toFixed(2));
  const desktopFitScale = Math.min(1, 1360 / Math.max(1, canvas.width));
  const desktopFitFontSize = Number((13.5 * desktopFitScale).toFixed(1));

  const distinctNodeTypes = new Set(nodes.map(n => n.type)).size;
  const distinctEdgeRoles = new Set(edges.map(e => e.role)).size;
  const returnEdges = edges.filter(e => e.feedback);
  const nodeMinX = Math.min(...nodes.map(n => n.x));
  const nodeMaxX = Math.max(...nodes.map(n => n.x + n.w));
  const nodeMinY = Math.min(...nodes.map(n => n.y));
  const nodeMaxY = Math.max(...nodes.map(n => n.y + n.h));
  const perimeterReturnCompliant = returnEdges.every(e => {
    if (direction === 'DOWN') {
      return e.points.some(p => p.x <= nodeMinX - 12 || p.x >= nodeMaxX + 12);
    }
    if (direction === 'RIGHT-WRAP') {
      const sNode = nodeById.get(e.source);
      const tNode = nodeById.get(e.target);
      if (sNode && tNode && sNode.bandIndex !== tNode.bandIndex) {
        return e.points.some(p => p.x <= nodeMinX - 12 || p.x >= nodeMaxX + 12);
      }
      const bandNodes = nodes.filter(n => n.bandIndex === (sNode?.bandIndex ?? 0));
      const bMinY = Math.min(...bandNodes.map(n => n.y));
      const bMaxY = Math.max(...bandNodes.map(n => n.y + n.h));
      return e.points.some(p => p.y <= bMinY - 10 || p.y >= bMaxY + 10);
    }
    return e.points.some(p => p.y <= nodeMinY - 12 || p.y >= nodeMaxY + 12);
  });

  const hardFailures = [];
  if (nodeOverlaps.length) hardFailures.push(`node-overlaps:${nodeOverlaps.length}`);
  if (edgeNodePiercings.length) hardFailures.push(`edge-node-piercings:${edgeNodePiercings.length}`);
  if (labelNodeOverlaps.length) hardFailures.push(`label-node-overlaps:${labelNodeOverlaps.length}`);
  if (labelLabelOverlaps.length) hardFailures.push(`label-label-overlaps:${labelLabelOverlaps.length}`);
  if (viewBoxOverflow) hardFailures.push('viewbox-overflow');
  if (undeclaredCycles.length) hardFailures.push(`undeclared-cycles:${undeclaredCycles.length}`);

  const warnings = [];
  if (direction === 'RIGHT' && canvas.width > 2200 && aspectRatio > 3.0) {
    warnings.push(`ultra-wide-canvas:${canvas.width}x${canvas.height} (ratio ${aspectRatio}:1) — switch to direction="DOWN" or compact/merge stages`);
  }
  if (desktopFitFontSize < 8.8) {
    warnings.push(`unreadable-fit-width: node labels shrink to ${desktopFitFontSize}px at 1360px desktop width`);
  }
  if (whitespaceRatio > 0.90 && canvas.width > 2200) {
    warnings.push(`over-sparse-canvas: ${Math.round(whitespaceRatio * 100)}% negative space at ${canvas.width}px width`);
  }
  if (labelEdgeOverlaps.length > 0) {
    warnings.push(`label-edge-overlaps:${labelEdgeOverlaps.length}`);
  }
  if (driftedDecisionLabels.length > 0) {
    warnings.push(`drifted-decision-labels:${driftedDecisionLabels.length} (${driftedDecisionLabels.map(d => d.edge).join(', ')})`);
  }
  if (duplicateNodeLabels.length > 0) {
    warnings.push(`duplicate-node-labels: ${duplicateNodeLabels.join(', ')}`);
  }

  // Taste score (0-100): rewards semantic variety, balanced negative space, crisp readable proportion, low crossings
  let score = 100;
  score -= hardFailures.length * 25;
  score -= Math.min(20, crossings.length * 3.5);
  score -= Math.min(12, Math.max(0, totalBends - edges.length * 2) * 1.5);
  if (whitespaceRatio < 0.35) score -= 12;
  if (direction === 'RIGHT' && canvas.width > 2200 && aspectRatio > 3.2) score -= 10;
  if (desktopFitFontSize < 8.8) score -= 10;
  score -= Math.min(12, labelEdgeOverlaps.length * 3);
  score -= Math.min(10, driftedDecisionLabels.length * 5);
  if (nodes.length >= 4 && distinctNodeTypes < 2) score -= 10;
  if (edges.length >= 4 && distinctEdgeRoles < 2) score -= 6;
  if (!perimeterReturnCompliant) score -= 10;
  score = Math.max(0, Math.min(100, Math.round(score)));

  const critique = [];
  if (hardFailures.length === 0) critique.push('Hard geometry gates passed: 0 node overlaps, 0 edge-node piercings, 0 label collisions.');
  else critique.push(`Blocking geometry defects: ${hardFailures.join(', ')}.`);
  if (whitespaceRatio < 0.38) critique.push(`Whitespace ratio (${Math.round(whitespaceRatio * 100)}%) is tight; consider splitting stages or reducing text density.`);
  else if (whitespaceRatio > 0.90 && canvas.width > 2200) critique.push(`Canvas is over-sparse (${Math.round(whitespaceRatio * 100)}% negative space, ${canvas.width}x${canvas.height}); use direction="DOWN" or compact stages.`);
  else critique.push(`Breathing room healthy (${Math.round(whitespaceRatio * 100)}% negative space, ${aspectRatio}:1 aspect).`);
  if (desktopFitFontSize < 8.8) critique.push(`Desktop fit-to-width shrinks labels to ${desktopFitFontSize}px (<8.8px); prefer direction="DOWN" or fewer serial stages.`);
  if (labelEdgeOverlaps.length > 0) critique.push(`${labelEdgeOverlaps.length} edge label(s) graze another edge segment.`);
  if (driftedDecisionLabels.length > 0) critique.push(`${driftedDecisionLabels.length} decision branch label(s) drifted >360px from their source gate.`);
  if (duplicateNodeLabels.length > 0) critique.push(`Duplicate node labels (${duplicateNodeLabels.join(', ')}) may confuse scanning; differentiate titles.`);
  if (nodes.length >= 4 && distinctNodeTypes < 2) critique.push('Anti-Slop advisory: all nodes share one type; differentiate start/end, decisions or milestones.');
  if (crossings.length > 0) critique.push(`${crossings.length} orthogonal crossing(s) rendered with semicircular line-jump bridges.`);
  if (returnEdges.length > 0 && perimeterReturnCompliant) critique.push(`${returnEdges.length} feedback/return loop(s) routed cleanly along outer perimeter.`);

  return {
    hardPass: hardFailures.length === 0,
    hardFailures,
    warnings,
    metrics: {
      nodeCount: nodes.length,
      edgeCount: edges.length,
      nodeOverlaps: nodeOverlaps.length,
      edgeNodePiercings: edgeNodePiercings.length,
      labelNodeOverlaps: labelNodeOverlaps.length,
      labelLabelOverlaps: labelLabelOverlaps.length,
      labelEdgeOverlaps: labelEdgeOverlaps.length,
      driftedDecisionLabels: driftedDecisionLabels.length,
      duplicateNodeLabels: duplicateNodeLabels.length,
      viewBoxOverflow,
      undeclaredCycles: undeclaredCycles.length,
      crossings: crossings.length,
      totalBends,
      whitespaceRatio: Number(whitespaceRatio.toFixed(3)),
      aspectRatio,
      desktopFitFontSize,
      direction,
      distinctNodeTypes,
      distinctEdgeRoles,
      perimeterReturnCompliant,
      bandCount: (compiled.bands || []).length,
      mergedFanOutCount: new Set(edges.filter(e => e.bundledStemKey).map(e => e.bundledStemKey)).size,
      mergedCollectorCount: (compiled.collectors || []).length
    },
    tasteScore: score,
    critique
  };
}

// Build SVG path supporting 4 distinct connector geometries:
// - orthogonal: crisp architectural rounded orthogonal bends
// - chamfer: 45-degree octilinear PCB / transit bevel turns
// - rail: bold 45-degree metro trunk rail
// - curved: fluid cubic Bezier S-curves on clean 4-point transitions & generous organic bends
function buildEdgePathD(edge, theme, jumpsByEdgeSeg, connectorStyle = 'orthogonal', pointsOverride = null) {
  const pts = pointsOverride || edge.points;
  if (pts.length < 2) return '';
  const doJump = Boolean(theme.edge.lineJump);
  const jumpR = theme.edge.jumpRadius ?? 5.5;

  // Fluid S-curve Bezier for clean crossing-free 1-to-1 4-point S-bends in curved mode
  if (connectorStyle === 'curved' && pts.length === 4 && !edge.feedback && !edge.bundledStemKey && !edge.collectorGroupKey && !edge.isCollector) {
    const hasAnyJump = [0, 1, 2].some(idx => (jumpsByEdgeSeg.get(`${edge.id}:${idx}`) || []).length > 0);
    if (!hasAnyJump) {
      const [p0, p1, p2, p3] = pts;
      const firstVert = Math.abs(p0.x - p1.x) < 0.5 && Math.abs(p2.x - p3.x) < 0.5 && Math.abs(p1.y - p2.y) < 0.5;
      const firstHoriz = Math.abs(p0.y - p1.y) < 0.5 && Math.abs(p2.y - p3.y) < 0.5 && Math.abs(p1.x - p2.x) < 0.5;
      if (firstVert || firstHoriz) {
        return `M ${p0.x} ${p0.y} C ${p1.x} ${p1.y}, ${p2.x} ${p2.y}, ${p3.x} ${p3.y}`;
      }
    }
  }

  const isChamfer = connectorStyle === 'chamfer' || connectorStyle === 'rail';
  const cornerR = connectorStyle === 'curved'
    ? 22
    : (isChamfer ? (connectorStyle === 'rail' ? 14 : 11) : (theme.edge.cornerRadius ?? 8));

  const d = [`M ${pts[0].x} ${pts[0].y}`];

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const hasNext = i < pts.length - 2;
    const isLast = i === pts.length - 2;
    const isHoriz = Math.abs(a.y - b.y) < 0.5;
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);

    let endTrim = 0;
    if (hasNext) {
      const nextLen = Math.hypot(pts[i + 2].x - b.x, pts[i + 2].y - b.y);
      endTrim = Math.min(cornerR, segLen / 2 - 1, nextLen / 2 - 1);
      if (endTrim < 0) endTrim = 0;
    } else if (isLast && edge.terminalElbow && edge.terminalElbow.trim > 0) {
      endTrim = Math.min(edge.terminalElbow.trim, Math.max(0, segLen - 2));
    }
    const dirX = segLen > 0 ? (b.x - a.x) / segLen : 0;
    const dirY = segLen > 0 ? (b.y - a.y) / segLen : 0;
    const endX = b.x - dirX * endTrim;
    const endY = b.y - dirY * endTrim;

    // Insert jump arcs on horizontal segments if crossings exist (deduplicated & non-overlapping)
    const jumps = doJump && isHoriz ? (jumpsByEdgeSeg.get(`${edge.id}:${i}`) || []) : [];
    if (jumps.length > 0) {
      const forward = b.x > a.x;
      const sorted = [...jumps]
        .filter(jx => jx > Math.min(a.x, endX) + jumpR + 2 && jx < Math.max(a.x, endX) - jumpR - 2)
        .sort((x, y) => forward ? x - y : y - x);
      let lastJx = null;
      for (const jx of sorted) {
        if (lastJx !== null && Math.abs(jx - lastJx) < jumpR * 2 + 1) continue;
        lastJx = jx;
        const preX = forward ? jx - jumpR : jx + jumpR;
        const postX = forward ? jx + jumpR : jx - jumpR;
        const sweep = forward ? 1 : 0;
        d.push(`L ${preX.toFixed(1)} ${a.y}`);
        d.push(`A ${jumpR} ${jumpR} 0 0 ${sweep} ${postX.toFixed(1)} ${a.y}`);
      }
    }

    d.push(`L ${endX.toFixed(1)} ${endY.toFixed(1)}`);

    if (hasNext && endTrim > 0) {
      const c = pts[i + 2];
      const nextLen = Math.hypot(c.x - b.x, c.y - b.y);
      const nDirX = (c.x - b.x) / nextLen;
      const nDirY = (c.y - b.y) / nextLen;
      const afterX = b.x + nDirX * endTrim;
      const afterY = b.y + nDirY * endTrim;
      if (isChamfer) {
        // Crisp 45-degree octilinear bevel turn (metro map / PCB circuit aesthetic)
        d.push(`L ${afterX.toFixed(1)} ${afterY.toFixed(1)}`);
      } else {
        d.push(`Q ${b.x} ${b.y} ${afterX.toFixed(1)} ${afterY.toFixed(1)}`);
      }
    } else if (isLast && edge.terminalElbow && endTrim > 0) {
      const { cornerPt, endPt } = edge.terminalElbow;
      if (isChamfer) {
        d.push(`L ${endPt.x.toFixed(1)} ${endPt.y.toFixed(1)}`);
      } else {
        d.push(`Q ${cornerPt.x} ${cornerPt.y} ${endPt.x.toFixed(1)} ${endPt.y.toFixed(1)}`);
      }
    }
  }

  return d.join(' ');
}

function renderNodeSvg(n, theme, uid, grammar) {
  const t = theme;
  const g = grammar || resolveVisualGrammar(t);
  const style = g.nodeStyle;
  const type = n.type || 'step';
  const st = t.status[n.status || 'normal'] || t.status.normal;
  const isDarkTheme = t.mode === 'dark' || t.id === 'linear-obsidian' || t.id === 'feltron-nocturne';
  const parts = [];
  parts.push(`<g class="fc-node fc-node-${type} fc-style-${escXml(style)}" data-node-id="${escXml(n.id)}" data-node-type="${escXml(type)}" data-lane="${escXml(n.lane || '')}" data-status="${escXml(n.status || 'normal')}" data-x="${n.x}" data-y="${n.y}" data-w="${n.w}" data-h="${n.h}" tabindex="0" role="group" aria-label="${escXml(n.label)}">`);

  // Determine fill, stroke & text colors by semantic role
  let fill = t.node.fill;
  let stroke = t.node.stroke;
  let strokeW = t.node.strokeWidth;
  let titleColor = t.text.primary;
  let subColor = t.text.secondary;
  let rx = t.node.radius;

  if (type === 'start') {
    fill = t.node.startFill; stroke = t.node.startStroke; titleColor = t.node.startText; subColor = t.node.startText;
    rx = Math.min(22, n.h / 2);
  } else if (type === 'end') {
    if (n.status === 'alert') {
      fill = st.dot; stroke = st.dot; titleColor = isDarkTheme ? t.canvas.bg : '#FFFFFF'; subColor = titleColor;
    } else {
      fill = t.node.endFill; stroke = t.node.endStroke; titleColor = t.node.endText; subColor = t.node.endText;
    }
    rx = Math.min(22, n.h / 2);
    strokeW = Math.max(strokeW, 1.5);
  } else if (type === 'decision' || type === 'gateway') {
    fill = t.node.decisionFill; stroke = t.node.decisionStroke; strokeW = 1.6;
  } else if (type === 'milestone') {
    fill = t.node.milestoneFill; stroke = t.node.milestoneStroke; titleColor = t.node.milestoneText; subColor = t.node.milestoneText;
    strokeW = 1.4;
  }

  if (n.status === 'alert' && type !== 'start' && type !== 'end' && type !== 'milestone') {
    stroke = st.dot;
    strokeW = 1.8;
  } else if (n.status === 'done' && type === 'step') {
    stroke = st.dot;
    strokeW = Math.max(strokeW, 1.6);
  }

  const filterAttr = t.node.shadow && t.node.shadow !== 'none' ? ` filter="url(#${uid}-shadow)"` : '';
  const isDecision = type === 'decision' || type === 'gateway';
  const isTerminal = type === 'start' || type === 'end';

  // -------------------------------------------------------------------------
  // GRAMMAR 1: TRANSIT (Henry Beck / Vignelli Metro Stations & Interchange Hubs)
  // -------------------------------------------------------------------------
  if (style === 'transit') {
    const ringX = n.x + 19, ringY = n.cy;
    const ringStroke = n.status === 'alert'
      ? st.dot
      : (n.status === 'done' && type === 'step' ? st.dot : (isDecision ? t.node.decisionStroke : t.edge.roles.primary.stroke));

    if (isDecision) {
      const c = 12;
      const pts = [
        `${n.x + c},${n.y}`, `${n.x + n.w - c},${n.y}`, `${n.x + n.w},${n.y + c}`, `${n.x + n.w},${n.y + n.h - c}`,
        `${n.x + n.w - c},${n.y + n.h}`, `${n.x + c},${n.y + n.h}`, `${n.x},${n.y + n.h - c}`, `${n.x},${n.y + c}`
      ].join(' ');
      parts.push(`<polygon class="fc-shape" points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"${filterAttr}/>`);
      parts.push(`<polygon points="${ringX},${ringY - 8} ${ringX + 8},${ringY} ${ringX},${ringY + 8} ${ringX - 8},${ringY}" fill="${t.canvas.bg}" stroke="${ringStroke}" stroke-width="2.2"/>`);
      parts.push(`<circle cx="${ringX}" cy="${ringY}" r="2.4" fill="${ringStroke}"/>`);
    } else if (isTerminal) {
      const pillRx = n.h / 2;
      parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${pillRx}" fill="${fill}" stroke="${stroke}" stroke-width="1.8"${filterAttr}/>`);
      parts.push(`<circle cx="${n.x + 18}" cy="${n.cy}" r="5.2" fill="none" stroke="${titleColor}" stroke-width="2" opacity="0.82"/>`);
    } else {
      parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="14" fill="${fill}" stroke="${stroke}" stroke-width="2.2"${filterAttr}/>`);
      parts.push(`<circle cx="${ringX}" cy="${ringY}" r="7.2" fill="${t.canvas.bg}" stroke="${ringStroke}" stroke-width="2.8"/>`);
      if (type === 'milestone' || n.status === 'alert' || n.status === 'done') {
        parts.push(`<circle cx="${ringX}" cy="${ringY}" r="2.8" fill="${ringStroke}"/>`);
      }
    }
    const textX = isTerminal ? n.cx + 5 : n.x + 35;
    const anchor = isTerminal ? 'middle' : 'start';
    const hasSub = Boolean(n.sublabel);
    const hasMetric = Boolean(n.metric);
    const labelY = isTerminal
      ? (hasSub ? n.y + 23 : n.cy + 4.5)
      : (hasSub ? n.y + (hasMetric || n.code ? 36 : 28) : n.cy + 4.5);

    if (hasMetric && !isTerminal) {
      const mw = estimateTextWidth(n.metric, 10) + 14;
      parts.push(`<rect x="${n.x + n.w - mw - 12}" y="${n.y + 8}" width="${mw}" height="16" rx="8" fill="${st.bg}"/>`);
      parts.push(`<text x="${n.x + n.w - mw / 2 - 12}" y="${n.y + 19.5}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="600" fill="${st.text}">${escXml(n.metric)}</text>`);
    }
    if (n.code && !isTerminal) {
      parts.push(`<text x="${textX}" y="${n.y + 19}" text-anchor="start" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="700" letter-spacing="0.06em" fill="${type === 'milestone' ? '#99F6E4' : t.node.codeColor}">${escXml(n.code)}</text>`);
    }
    parts.push(`<text x="${textX}" y="${labelY}" text-anchor="${anchor}" font-family="${svgFont(t.fonts.sans)}" font-size="${isTerminal ? 12.5 : 13.5}" font-weight="650" fill="${titleColor}">${escXml(n.label)}</text>`);
    if (hasSub) {
      parts.push(`<text x="${textX}" y="${labelY + (isTerminal ? 16 : 17)}" text-anchor="${anchor}" font-family="${svgFont(t.fonts.sans)}" font-size="10.8" fill="${subColor}" opacity="${type === 'milestone' || isTerminal ? '0.82' : '1'}">${escXml(n.sublabel)}</text>`);
    }
    parts.push('</g>');
    return parts.join('');
  }

  // -------------------------------------------------------------------------
  // GRAMMAR 2: INSTRUMENT (Dieter Rams / Braun Tactile Control Modules)
  // -------------------------------------------------------------------------
  if (style === 'instrument') {
    const ledColor = n.status === 'alert' ? st.dot : (n.status === 'done' ? st.dot : (isDecision ? t.node.decisionStroke : t.edge.roles.primary.stroke));
    if (isTerminal) {
      const c = 6;
      const pts = `${n.x + c},${n.y} ${n.x + n.w - c},${n.y} ${n.x + n.w},${n.y + c} ${n.x + n.w},${n.y + n.h - c} ${n.x + n.w - c},${n.y + n.h} ${n.x + c},${n.y + n.h} ${n.x},${n.y + n.h - c} ${n.x},${n.y + c}`;
      parts.push(`<polygon class="fc-shape" points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`);
      parts.push(`<rect x="${n.x + 5}" y="${n.y + 4}" width="${n.w - 10}" height="${n.h - 8}" rx="2" fill="none" stroke="${titleColor}" stroke-width="0.7" opacity="0.35"/>`);
    } else if (isDecision) {
      // Tactile beveled selector housing + physical 2-position Braun toggle switch on left
      const c = 8;
      const pts = `${n.x + c},${n.y} ${n.x + n.w - c},${n.y} ${n.x + n.w},${n.y + c} ${n.x + n.w},${n.y + n.h - c} ${n.x + n.w - c},${n.y + n.h} ${n.x + c},${n.y + n.h} ${n.x},${n.y + n.h - c} ${n.x},${n.y + c}`;
      parts.push(`<polygon class="fc-shape" points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`);
      // Recessed toggle track + slider knob
      const tx = n.x + 12, ty = n.cy - 11;
      parts.push(`<rect x="${tx}" y="${ty}" width="11" height="22" rx="5.5" fill="${t.canvas.bg}" stroke="${stroke}" stroke-width="1.2"/>`);
      parts.push(`<circle cx="${tx + 5.5}" cy="${ty + 6}" r="3.8" fill="${ledColor}"/>`);
      parts.push(`<circle cx="${tx + 5.5}" cy="${ty + 16.5}" r="1.5" fill="${t.text.muted}" opacity="0.5"/>`);
    } else {
      // Machined recessed double-bevel faceplate + physical LED bezel
      parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="3" fill="${fill}" stroke="${stroke}" stroke-width="1.5"/>`);
      parts.push(`<rect x="${n.x + 3}" y="${n.y + 3}" width="${n.w - 6}" height="${n.h - 6}" rx="1.5" fill="none" stroke="${t.canvas.border}" stroke-width="0.75" opacity="0.85"/>`);
      parts.push(`<circle cx="${n.x + 17}" cy="${n.cy}" r="5.5" fill="${t.canvas.bg}" stroke="${t.canvas.border}" stroke-width="1"/>`);
      parts.push(`<circle cx="${n.x + 17}" cy="${n.cy}" r="3.1" fill="${ledColor}"/>`);
    }

    const textX = isTerminal ? n.cx : n.x + 32;
    const anchor = isTerminal ? 'middle' : 'start';
    const hasTop = Boolean(n.code || n.metric);
    const hasSub = Boolean(n.sublabel);
    const titleY = isTerminal ? (hasSub ? n.y + 23 : n.cy + 4.5) : (hasTop ? (hasSub ? n.y + 38 : n.y + 42) : (hasSub ? n.y + 27 : n.cy + 4.5));
    if (n.code && !isTerminal) {
      parts.push(`<text x="${textX}" y="${n.y + 18}" text-anchor="start" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="700" letter-spacing="0.06em" fill="${t.node.codeColor}">${escXml(n.code)}</text>`);
    }
    if (n.metric && !isTerminal) {
      const mw = estimateTextWidth(n.metric, 10) + 14;
      parts.push(`<rect x="${n.x + n.w - mw - 9}" y="${n.y + 8}" width="${mw}" height="16" rx="2" fill="${st.bg}" stroke="${st.dot}" stroke-width="0.7"/>`);
      parts.push(`<text x="${n.x + n.w - mw / 2 - 9}" y="${n.y + 19}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="650" fill="${st.text}">${escXml(n.metric)}</text>`);
    }
    parts.push(`<text x="${textX}" y="${titleY}" text-anchor="${anchor}" font-family="${svgFont(t.fonts.sans)}" font-size="${isTerminal ? 12.5 : 13.5}" font-weight="650" fill="${titleColor}">${escXml(n.label)}</text>`);
    if (hasSub) {
      parts.push(`<text x="${textX}" y="${titleY + 17}" text-anchor="${anchor}" font-family="${svgFont(t.fonts.sans)}" font-size="10.8" fill="${subColor}" opacity="${isTerminal ? '0.82' : '1'}">${escXml(n.sublabel)}</text>`);
    }
    parts.push('</g>');
    return parts.join('');
  }

  // -------------------------------------------------------------------------
  // GRAMMAR 3: EDITORIAL (Frameless Newspaper / Journal Plate Typography)
  // -------------------------------------------------------------------------
  if (style === 'editorial') {
    const ruleColor = n.status === 'alert' ? st.dot : (n.status === 'done' && type === 'step' ? st.dot : (isDecision ? t.node.decisionStroke : t.node.topRuleColor));
    if (isTerminal) {
      // Classic archival double-bordered editorial stamp
      parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="2" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`);
      parts.push(`<rect x="${n.x + 3.5}" y="${n.y + 3.5}" width="${n.w - 7}" height="${n.h - 7}" rx="1" fill="none" stroke="${titleColor}" stroke-width="0.7" opacity="0.5"/>`);
    } else if (isDecision) {
      // Frameless tinted editorial callout with top+bottom double ink rules & centered diamond crest
      parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="0" fill="${fill}" stroke="none"/>`);
      parts.push(`<line x1="${n.x}" y1="${n.y + 1}" x2="${n.x + n.w}" y2="${n.y + 1}" stroke="${ruleColor}" stroke-width="2.2"/>`);
      parts.push(`<line x1="${n.x}" y1="${n.y + 4.5}" x2="${n.x + n.w}" y2="${n.y + 4.5}" stroke="${ruleColor}" stroke-width="0.7" opacity="0.55"/>`);
      parts.push(`<line x1="${n.x}" y1="${n.y + n.h - 0.8}" x2="${n.x + n.w}" y2="${n.y + n.h - 0.8}" stroke="${ruleColor}" stroke-width="1.2"/>`);
      // Centered diamond seal perched on top rule
      const dx = n.cx, dy = n.y + 2;
      parts.push(`<polygon points="${dx},${dy - 6} ${dx + 6},${dy} ${dx},${dy + 6} ${dx - 6},${dy}" fill="${t.canvas.bg}" stroke="${ruleColor}" stroke-width="1.6"/>`);
      parts.push(`<circle cx="${dx}" cy="${dy}" r="1.8" fill="${ruleColor}"/>`);
    } else if (type === 'milestone') {
      parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="1" fill="${fill}" stroke="${stroke}" stroke-width="1.2"/>`);
      parts.push(`<line x1="${n.x + 8}" y1="${n.y + 5}" x2="${n.x + n.w - 8}" y2="${n.y + 5}" stroke="${titleColor}" stroke-width="0.7" opacity="0.45"/>`);
    } else {
      // Frameless editorial plate: soft paper backplate + bold top rule + bottom hairline (NO side borders!)
      parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="0" fill="${fill}" stroke="none"/>`);
      parts.push(`<line x1="${n.x}" y1="${n.y + 1.2}" x2="${n.x + n.w}" y2="${n.y + 1.2}" stroke="${ruleColor}" stroke-width="2.6"/>`);
      parts.push(`<line x1="${n.x}" y1="${n.y + n.h - 0.6}" x2="${n.x + n.w}" y2="${n.y + n.h - 0.6}" stroke="${t.canvas.border}" stroke-width="0.9"/>`);
    }

    const padX = 12;
    if (isTerminal) {
      const ly = n.sublabel ? n.y + 23 : n.cy + 4.5;
      parts.push(`<text x="${n.cx}" y="${ly}" text-anchor="middle" font-family="${svgFont(t.fonts.display)}" font-size="13" font-weight="700" letter-spacing="0.03em" fill="${titleColor}">${escXml(n.label)}</text>`);
      if (n.sublabel) parts.push(`<text x="${n.cx}" y="${ly + 16}" text-anchor="middle" font-family="${svgFont(t.fonts.sans)}" font-size="10.2" fill="${subColor}" opacity="0.82">${escXml(n.sublabel)}</text>`);
    } else {
      const hasTopRow = Boolean(n.code || n.metric);
      const hasSub = Boolean(n.sublabel);
      const titleY = hasTopRow ? (hasSub ? n.y + 42 : n.y + 44) : (hasSub ? n.y + 28 : n.cy + 4.5);
      if (n.code) {
        parts.push(`<text x="${n.x + padX}" y="${n.y + 18}" text-anchor="start" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="700" letter-spacing="0.08em" fill="${type === 'milestone' ? 'rgba(255,255,255,0.72)' : ruleColor}">${escXml(n.code)}</text>`);
      }
      if (n.metric) {
        const mw = estimateTextWidth(n.metric, 10) + 14;
        const mx = n.x + n.w - mw - 8;
        parts.push(`<rect x="${mx}" y="${n.y + 8}" width="${mw}" height="16" rx="1" fill="${st.bg}"/>`);
        parts.push(`<text x="${mx + mw / 2}" y="${n.y + 19}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="650" fill="${st.text}">${escXml(n.metric)}</text>`);
      }
      parts.push(`<text x="${n.x + padX}" y="${titleY}" text-anchor="start" font-family="${svgFont(isDecision ? t.fonts.display : t.fonts.sans)}" font-size="13.5" font-weight="700" fill="${titleColor}">${escXml(n.label)}</text>`);
      if (hasSub) {
        parts.push(`<text x="${n.x + padX}" y="${titleY + 18}" text-anchor="start" font-family="${svgFont(t.fonts.sans)}" font-size="10.8" fill="${subColor}" opacity="${type === 'milestone' ? '0.82' : '1'}">${escXml(n.sublabel)}</text>`);
      }
    }
    parts.push('</g>');
    return parts.join('');
  }

  // -------------------------------------------------------------------------
  // GRAMMAR 4: SKETCH (Data Humanism — Offset Print Backing + Marker Highlight)
  // -------------------------------------------------------------------------
  if (style === 'sketch') {
    const accentHi = n.status === 'alert' ? st.dot : (n.status === 'done' ? st.dot : (isDecision ? t.node.decisionStroke : t.edge.roles.primary.stroke));
    if (isTerminal) {
      parts.push(`<rect x="${n.x + 3}" y="${n.y + 3}" width="${n.w}" height="${n.h}" rx="${rx}" fill="${accentHi}" opacity="0.22"/>`);
      parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`);
    } else if (isDecision) {
      parts.push(`<rect x="${n.x + 3.5}" y="${n.y + 3.5}" width="${n.w}" height="${n.h}" rx="16" fill="${t.node.decisionStroke}" opacity="0.18"/>`);
      parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="16" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`);
      parts.push(`<rect x="${n.x + 4}" y="${n.y + 4}" width="${n.w - 8}" height="${n.h - 8}" rx="12" fill="none" stroke="${stroke}" stroke-width="0.9" stroke-dasharray="4 3" opacity="0.65"/>`);
      const gx = n.x + n.w - 16, gy = n.y + 15;
      parts.push(`<polygon points="${gx},${gy - 6} ${gx + 2},${gy - 2} ${gx + 6},${gy} ${gx + 2},${gy + 2} ${gx},${gy + 6} ${gx - 2},${gy + 2} ${gx - 6},${gy} ${gx - 2},${gy - 2}" fill="${stroke}"/>`);
    } else {
      parts.push(`<rect x="${n.x + 3.5}" y="${n.y + 3.5}" width="${n.w}" height="${n.h}" rx="11" fill="${accentHi}" opacity="0.14"/>`);
      parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="11" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`);
    }

    const padX = 14;
    if (isTerminal) {
      const ly = n.sublabel ? n.y + 23 : n.cy + 4.5;
      parts.push(`<text x="${n.cx}" y="${ly}" text-anchor="middle" font-family="${svgFont(t.fonts.sans)}" font-size="12.5" font-weight="650" fill="${titleColor}">${escXml(n.label)}</text>`);
      if (n.sublabel) parts.push(`<text x="${n.cx}" y="${ly + 16}" text-anchor="middle" font-family="${svgFont(t.fonts.sans)}" font-size="10.2" fill="${subColor}" opacity="0.82">${escXml(n.sublabel)}</text>`);
    } else {
      const hasTopRow = Boolean(n.code || n.metric);
      const hasSub = Boolean(n.sublabel);
      const titleY = hasTopRow ? (hasSub ? n.y + 42 : n.y + 44) : (hasSub ? n.y + 27 : n.cy + 4.5);
      // Warm marker highlight bar behind title baseline on steps
      if (!isDecision && type !== 'milestone') {
        const hiW = Math.min(n.w - padX * 2, estimateTextWidth(n.label, 13.5) + 4);
        parts.push(`<rect x="${n.x + padX - 2}" y="${titleY - 4.5}" width="${hiW}" height="7" rx="3" fill="${accentHi}" opacity="0.16"/>`);
      }
      if (n.code) parts.push(`<text x="${n.x + padX}" y="${n.y + 18}" text-anchor="start" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="650" fill="${t.node.codeColor}">${escXml(n.code)}</text>`);
      parts.push(`<text x="${n.x + padX}" y="${titleY}" text-anchor="start" font-family="${svgFont(t.fonts.sans)}" font-size="13.5" font-weight="650" fill="${titleColor}">${escXml(n.label)}</text>`);
      if (hasSub) parts.push(`<text x="${n.x + padX}" y="${titleY + 18}" text-anchor="start" font-family="${svgFont(t.fonts.sans)}" font-size="10.8" fill="${subColor}">${escXml(n.sublabel)}</text>`);
    }
    parts.push('</g>');
    return parts.join('');
  }

  // -------------------------------------------------------------------------
  // GRAMMAR 5: SWISS (CAD Engineering Blueprint — Crop Ticks & 45° Hex Logic Gates)
  // -------------------------------------------------------------------------
  if (style === 'swiss') {
    const barColor = n.status === 'alert' ? st.dot : (n.status === 'done' && type === 'step' ? st.dot : (isDecision ? t.node.decisionStroke : (t.node.leftBarColor || t.edge.roles.primary.stroke)));
    if (isTerminal) {
      const c = 8;
      const pts = `${n.x + c},${n.y} ${n.x + n.w - c},${n.y} ${n.x + n.w},${n.y + c} ${n.x + n.w},${n.y + n.h - c} ${n.x + n.w - c},${n.y + n.h} ${n.x + c},${n.y + n.h} ${n.x},${n.y + n.h - c} ${n.x},${n.y + c}`;
      parts.push(`<polygon class="fc-shape" points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`);
      parts.push(`<polygon points="${n.x + c + 2},${n.y + 3} ${n.x + n.w - c - 2},${n.y + 3} ${n.x + n.w - 3},${n.y + c + 2} ${n.x + n.w - 3},${n.y + n.h - c - 2} ${n.x + n.w - c - 2},${n.y + n.h - 3} ${n.x + c + 2},${n.y + n.h - 3} ${n.x + 3},${n.y + n.h - c - 2} ${n.x + 3},${n.y + c + 2}" fill="none" stroke="${titleColor}" stroke-width="0.6" opacity="0.4"/>`);
    } else if (isDecision) {
      // True pointed hexagonal CAD logic gate silhouette!
      const b = 13;
      const pts = `${n.x + b},${n.y} ${n.x + n.w - b},${n.y} ${n.x + n.w},${n.cy} ${n.x + n.w - b},${n.y + n.h} ${n.x + b},${n.y + n.h} ${n.x},${n.cy}`;
      parts.push(`<polygon class="fc-shape" points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"/>`);
      const gx = n.x + n.w - 22, gy = n.y + 13;
      parts.push(`<polygon points="${gx},${gy - 4.5} ${gx + 4.5},${gy} ${gx},${gy + 4.5} ${gx - 4.5},${gy}" fill="none" stroke="${t.node.decisionStroke}" stroke-width="1.4"/>`);
    } else {
      parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="1" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"/>`);
      if (type !== 'milestone') {
        const barW = t.node.leftBarWidth || 3.5;
        parts.push(`<rect x="${n.x}" y="${n.y}" width="${barW}" height="${n.h}" fill="${barColor}"/>`);
        // Dedicated CAD top specification band when code or metric is present
        if (n.code || n.metric) {
          parts.push(`<rect x="${n.x + barW}" y="${n.y + 0.5}" width="${n.w - barW - 0.5}" height="21" fill="${t.lane.headerBg}" opacity="0.55"/>`);
          parts.push(`<line x1="${n.x + barW}" y1="${n.y + 21.5}" x2="${n.x + n.w}" y2="${n.y + 21.5}" stroke="${stroke}" stroke-width="0.7"/>`);
        }
        // Subtle CAD corner crop marks (right top & bottom corners)
        parts.push(`<path d="M ${n.x + n.w - 6} ${n.y} L ${n.x + n.w} ${n.y} L ${n.x + n.w} ${n.y + 6} M ${n.x + n.w} ${n.y + n.h - 6} L ${n.x + n.w} ${n.y + n.h} L ${n.x + n.w - 6} ${n.y + n.h}" fill="none" stroke="${barColor}" stroke-width="1.3"/>`);
      }
    }

    const padX = isDecision ? 20 : 15;
    if (isTerminal) {
      const ly = n.sublabel ? n.y + 23 : n.cy + 4.5;
      parts.push(`<text x="${n.cx}" y="${ly}" text-anchor="middle" font-family="${svgFont(t.fonts.sans)}" font-size="12.5" font-weight="700" letter-spacing="0.03em" fill="${titleColor}">${escXml(n.label)}</text>`);
      if (n.sublabel) parts.push(`<text x="${n.cx}" y="${ly + 16}" text-anchor="middle" font-family="${svgFont(t.fonts.sans)}" font-size="10.2" fill="${subColor}" opacity="0.8">${escXml(n.sublabel)}</text>`);
    } else {
      const hasTopRow = Boolean(n.code || n.metric);
      const hasSub = Boolean(n.sublabel);
      const titleY = hasTopRow ? (hasSub ? n.y + 42 : n.y + 45) : (hasSub ? n.y + 27 : n.cy + 4.5);
      if (n.code) parts.push(`<text x="${n.x + padX}" y="${n.y + 15.5}" text-anchor="start" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="700" letter-spacing="0.07em" fill="${type === 'milestone' ? 'rgba(255,255,255,0.72)' : t.node.codeColor}">${escXml(n.code)}</text>`);
      if (n.metric) {
        const mw = estimateTextWidth(n.metric, 10) + 14;
        const rightMargin = isDecision ? 34 : 8;
        const mx = n.x + n.w - mw - rightMargin;
        parts.push(`<rect x="${mx}" y="${n.y + 4}" width="${mw}" height="15" rx="1" fill="${st.bg}" stroke="${st.dot}" stroke-width="0.7"/>`);
        parts.push(`<text x="${mx + mw / 2}" y="${n.y + 14.5}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="9.8" font-weight="650" fill="${st.text}">${escXml(n.metric)}</text>`);
      }
      parts.push(`<text x="${n.x + padX}" y="${titleY}" text-anchor="start" font-family="${svgFont(t.fonts.sans)}" font-size="13.5" font-weight="650" fill="${titleColor}">${escXml(n.label)}</text>`);
      if (hasSub) parts.push(`<text x="${n.x + padX}" y="${titleY + 18}" text-anchor="start" font-family="${svgFont(t.fonts.sans)}" font-size="10.8" fill="${subColor}" opacity="${type === 'milestone' ? '0.82' : '1'}">${escXml(n.sublabel)}</text>`);
    }
    parts.push('</g>');
    return parts.join('');
  }

  // -------------------------------------------------------------------------
  // GRAMMAR 6: OBSIDIAN & MINIMAL (Luminous Dark Silicon Chips / Clean Minimal)
  // -------------------------------------------------------------------------
  if (style === 'obsidian' && isDecision) {
    const c = 10;
    const pts = `${n.x + c},${n.y} ${n.x + n.w - c},${n.y} ${n.x + n.w},${n.y + c} ${n.x + n.w},${n.y + n.h - c} ${n.x + n.w - c},${n.y + n.h} ${n.x + c},${n.y + n.h} ${n.x},${n.y + n.h - c} ${n.x},${n.y + c}`;
    parts.push(`<polygon class="fc-shape" points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="1.6"${filterAttr}/>`);
    const gx = n.x + n.w - 17, gy = n.y + 15;
    parts.push(`<polygon points="${gx},${gy - 5.5} ${gx + 5.5},${gy} ${gx},${gy + 5.5} ${gx - 5.5},${gy}" fill="${t.node.decisionStroke}" fill-opacity="0.22" stroke="${t.node.decisionStroke}" stroke-width="1.5"/>`);
  } else {
    parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"${filterAttr}/>`);
    if (style === 'obsidian' && !isTerminal) {
      const sideGlow = n.status === 'alert' ? st.dot : (n.status === 'done' ? st.dot : t.edge.roles.primary.stroke);
      parts.push(`<rect x="${n.x + 1}" y="${n.y + 8}" width="3" height="${n.h - 16}" rx="1.5" fill="${sideGlow}"/>`);
      if (t.node.topHighlight) {
        parts.push(`<line x1="${n.x + rx}" y1="${n.y + 0.8}" x2="${n.x + n.w - rx}" y2="${n.y + 0.8}" stroke="${t.node.topHighlight}" stroke-width="1"/>`);
      }
      // Micro circuit pin pads on right edge
      parts.push(`<circle cx="${n.x + n.w - 6}" cy="${n.y + 8}" r="1.4" fill="${sideGlow}" opacity="0.65"/>`);
      parts.push(`<circle cx="${n.x + n.w - 6}" cy="${n.y + n.h - 8}" r="1.4" fill="${sideGlow}" opacity="0.65"/>`);
    } else if (isDecision) {
      const gx = n.x + n.w - 16, gy = n.y + 14;
      parts.push(`<polygon points="${gx},${gy - 5.5} ${gx + 5.5},${gy} ${gx},${gy + 5.5} ${gx - 5.5},${gy}" fill="none" stroke="${t.node.decisionStroke}" stroke-width="1.5"/>`);
    }
  }

  const padX = 14;
  if (isTerminal) {
    const ly = n.sublabel ? n.y + 23 : n.cy + 4.5;
    if (style === 'obsidian') {
      parts.push(`<circle cx="${n.x + 17}" cy="${n.cy}" r="4.5" fill="none" stroke="${titleColor}" stroke-width="1.4" opacity="0.65"/>`);
      parts.push(`<circle cx="${n.x + 17}" cy="${n.cy}" r="2" fill="${titleColor}"/>`);
    }
    parts.push(`<text x="${style === 'obsidian' ? n.cx + 4 : n.cx}" y="${ly}" text-anchor="middle" font-family="${svgFont(t.fonts.sans)}" font-size="12.5" font-weight="650" letter-spacing="0.02em" fill="${titleColor}">${escXml(n.label)}</text>`);
    if (n.sublabel) {
      parts.push(`<text x="${style === 'obsidian' ? n.cx + 4 : n.cx}" y="${ly + 16}" text-anchor="middle" font-family="${svgFont(t.fonts.sans)}" font-size="10.2" fill="${subColor}" opacity="0.78">${escXml(n.sublabel)}</text>`);
    }
  } else {
    const hasTopRow = Boolean(n.code || n.metric);
    const hasSub = Boolean(n.sublabel);
    const topY = n.y + 18;
    const titleY = hasTopRow ? (hasSub ? n.y + 42 : n.y + 44) : (hasSub ? n.y + 27 : n.cy + 4.5);

    if (n.code) {
      parts.push(`<text x="${n.x + padX}" y="${topY}" text-anchor="start" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="650" letter-spacing="0.07em" fill="${type === 'milestone' ? 'rgba(255,255,255,0.68)' : t.node.codeColor}">${escXml(n.code)}</text>`);
    }
    if (n.metric) {
      const mw = estimateTextWidth(n.metric, 10) + 18;
      const rightMargin = isDecision ? 32 : 10;
      const mx = n.x + n.w - mw - rightMargin;
      const my = n.y + 8;
      parts.push(`<rect x="${mx}" y="${my}" width="${mw}" height="17" rx="8.5" fill="${st.bg}"/>`);
      parts.push(`<circle cx="${mx + 7}" cy="${my + 8.5}" r="2.6" fill="${st.dot}"/>`);
      parts.push(`<text x="${mx + 13}" y="${my + 12}" text-anchor="start" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="600" fill="${st.text}">${escXml(n.metric)}</text>`);
    }
    parts.push(`<text x="${n.x + padX}" y="${titleY}" text-anchor="start" font-family="${svgFont(t.fonts.sans)}" font-size="13.5" font-weight="650" fill="${titleColor}">${escXml(n.label)}</text>`);
    if (hasSub) {
      parts.push(`<text x="${n.x + padX}" y="${titleY + 18}" text-anchor="start" font-family="${svgFont(t.fonts.sans)}" font-size="11" fill="${subColor}" opacity="${type === 'milestone' ? '0.80' : '1'}">${escXml(n.sublabel)}</text>`);
    }
  }

  parts.push('</g>');
  return parts.join('');
}

export function renderFlowchartSvg(compiled) {
  const { meta, theme: t, canvas, lanes, bands = [], zones, nodes, edges, collectors = [], junctionDots, jumpsByEdgeSeg } = compiled;
  const g = compiled.grammar || resolveVisualGrammar(t, meta.connector);
  const uid = `fc-${(meta.id || 'g').replace(/[^a-z0-9]/gi, '').slice(0, 10)}-${t.id.replace(/[^a-z0-9]/gi, '').slice(0, 8)}`;
  const svg = [];

  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${canvas.width} ${canvas.height}" width="${canvas.width}" height="${canvas.height}" role="img" aria-label="${escXml(meta.title)}" class="fc-svg fc-theme-${escXml(t.id)} fc-grammar-${escXml(g.nodeStyle)} fc-conn-${escXml(g.connectorStyle)}">`);

  // Defs: canvas pattern, refined markers per edge role, optional shadow & obsidian glow filter
  svg.push('<defs>');
  if (t.canvas.pattern === 'dot-grid') {
    svg.push(`<pattern id="${uid}-bg" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="1" cy="1" r="1" fill="${t.canvas.patternColor}"/></pattern>`);
  } else if (t.canvas.pattern === 'ruled-paper') {
    svg.push(`<pattern id="${uid}-bg" width="24" height="24" patternUnits="userSpaceOnUse"><line x1="0" y1="24" x2="24" y2="24" stroke="${t.canvas.patternColor}" stroke-width="1"/></pattern>`);
  } else if (t.canvas.pattern === 'blueprint-grid') {
    svg.push(`<pattern id="${uid}-bg" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M 28 0 L 0 0 0 28" fill="none" stroke="${t.canvas.patternColor}" stroke-width="0.75"/></pattern>`);
  }

  if (t.node.shadow && t.node.shadow !== 'none') {
    const isDark = t.id === 'linear-obsidian' || t.mode === 'dark';
    svg.push(`<filter id="${uid}-shadow" x="-10%" y="-10%" width="125%" height="135%"><feDropShadow dx="0" dy="${isDark ? 6 : 1.5}" stdDeviation="${isDark ? 8 : 2}" flood-color="#000000" flood-opacity="${isDark ? 0.34 : 0.08}"/></filter>`);
  }
  if (g.nodeStyle === 'obsidian') {
    svg.push(`<filter id="${uid}-glow" x="-15%" y="-15%" width="130%" height="130%"><feGaussianBlur stdDeviation="2.6" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
  }

  for (const [role, spec] of Object.entries(t.edge.roles)) {
    if (g.nodeStyle === 'swiss') {
      // Hollow technical drafting arrow for CAD blueprint style
      svg.push(`<marker id="${uid}-arr-${role}" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 1.4 2 L 8.6 5 L 1.4 8 Z" fill="${t.canvas.bg}" stroke="${spec.stroke}" stroke-width="1.35" stroke-linejoin="round"/></marker>`);
    } else if (t.edge.arrowStyle === 'chevron') {
      svg.push(`<marker id="${uid}-arr-${role}" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 2 1.8 L 8.2 5 L 2 8.2" fill="none" stroke="${spec.stroke}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></marker>`);
    } else {
      svg.push(`<marker id="${uid}-arr-${role}" viewBox="0 0 10 10" refX="8.2" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse"><path d="M 1.2 1.8 L 8.8 5 L 1.2 8.2 L 3.0 5 Z" fill="${spec.stroke}"/></marker>`);
    }
  }
  svg.push('</defs>');

  // Canvas backdrop
  svg.push(`<rect x="0" y="0" width="${canvas.width}" height="${canvas.height}" fill="${t.canvas.bg}"/>`);
  if (t.canvas.pattern && t.canvas.pattern !== 'none') {
    svg.push(`<rect x="0" y="0" width="${canvas.width}" height="${canvas.height}" fill="url(#${uid}-bg)"/>`);
  }
  svg.push(`<rect x="0.5" y="0.5" width="${canvas.width - 1}" height="${canvas.height - 1}" fill="none" stroke="${t.canvas.border}" stroke-width="1"/>`);

  // Editorial Header
  if (meta.showHeader && meta.title) {
    const hx = canvas.pad;
    svg.push(`<g class="fc-header">`);
    if (meta.eyebrow) {
      svg.push(`<text x="${hx}" y="${canvas.pad + 10}" font-family="${svgFont(t.fonts.mono)}" font-size="10.5" font-weight="650" letter-spacing="0.12em" fill="${t.text.eyebrow}">${escXml(meta.eyebrow)}</text>`);
    }
    svg.push(`<text x="${hx}" y="${canvas.pad + 38}" font-family="${svgFont(t.fonts.display)}" font-size="24" font-weight="700" fill="${t.text.title}">${escXml(meta.title)}</text>`);
    if (meta.subtitle) {
      svg.push(`<text x="${hx}" y="${canvas.pad + 59}" font-family="${svgFont(t.fonts.sans)}" font-size="12.5" fill="${t.text.subtitle}">${escXml(meta.subtitle)}</text>`);
    }
    svg.push(`<line x1="${hx}" y1="${canvas.pad + 72}" x2="${canvas.width - canvas.pad}" y2="${canvas.pad + 72}" stroke="${t.lane.divider}" stroke-width="1"/>`);
    svg.push('</g>');
  }

  // Swimlanes — 5 Distinct Spatial Architectures (hairline / track / blueprint / channel / organic)
  const laneStroke = t.lane.divider;
  const primaryAccent = t.edge.roles.primary.stroke;
  const renderLaneStrip = (laneList) => {
    if (!laneList || laneList.length === 0) return;
    const isVert = laneList[0].orientation === 'vertical';
    svg.push(`<g class="fc-lanes fc-lane-${escXml(g.laneStyle)}">`);
    for (let pos = 0; pos < laneList.length; pos++) {
      const l = laneList[pos];
      const bg = pos % 2 === 0 ? t.lane.evenBg : t.lane.oddBg;
      svg.push(`<g data-lane-id="${escXml(l.id)}">`);

      if (g.laneStyle === 'hairline') {
        if (isVert) {
          const hh = l.headerH || 52;
          if (pos > 0) {
            svg.push(`<line x1="${l.x}" y1="${l.y + 8}" x2="${l.x}" y2="${l.y + l.h}" stroke="${laneStroke}" stroke-width="0.9" stroke-dasharray="2 3" opacity="0.85"/>`);
          }
          svg.push(`<line x1="${l.x + 12}" y1="${l.y + hh - 2}" x2="${l.x + l.w - 12}" y2="${l.y + hh - 2}" stroke="${t.text.primary}" stroke-width="1.6"/>`);
          svg.push(`<text x="${l.x + l.w / 2}" y="${l.y + 19}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="9.8" font-weight="700" letter-spacing="0.1em" fill="${t.lane.codeColor}">${escXml(l.code)}</text>`);
          svg.push(`<text x="${l.x + l.w / 2}" y="${l.y + 39}" text-anchor="middle" font-family="${svgFont(t.fonts.display)}" font-size="14.5" font-weight="700" fill="${t.lane.labelColor}">${escXml(l.label)}</text>`);
        } else {
          if (pos > 0) svg.push(`<line x1="${l.x}" y1="${l.y}" x2="${l.x + l.w}" y2="${l.y}" stroke="${laneStroke}" stroke-width="0.9" stroke-dasharray="2 3"/>`);
          svg.push(`<line x1="${l.x + t.lane.headerWidth}" y1="${l.y + 10}" x2="${l.x + t.lane.headerWidth}" y2="${l.y + l.h - 10}" stroke="${t.text.primary}" stroke-width="1.5"/>`);
          svg.push(`<text x="${l.x + 12}" y="${l.y + l.h / 2 - 5}" font-family="${svgFont(t.fonts.mono)}" font-size="9.8" font-weight="700" letter-spacing="0.09em" fill="${t.lane.codeColor}">${escXml(l.code)}</text>`);
          svg.push(`<text x="${l.x + 12}" y="${l.y + l.h / 2 + 14}" font-family="${svgFont(t.fonts.display)}" font-size="14" font-weight="700" fill="${t.lane.labelColor}">${escXml(l.label)}</text>`);
        }
      } else if (g.laneStyle === 'track') {
        if (isVert) {
          const hh = l.headerH || 52;
          const cx = Math.round(l.x + l.w / 2);
          svg.push(`<line x1="${cx}" y1="${l.y + hh + 6}" x2="${cx}" y2="${l.y + l.h - 6}" stroke="${laneStroke}" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.72"/>`);
          const pillW = Math.min(l.w - 18, Math.max(96, estimateTextWidth(l.label, 13) + 38));
          const px = Math.round(cx - pillW / 2);
          svg.push(`<rect x="${px}" y="${l.y + 10}" width="${pillW}" height="32" rx="16" fill="${t.lane.headerBg}" stroke="${laneStroke}" stroke-width="1"/>`);
          svg.push(`<circle cx="${px + 15}" cy="${l.y + 26}" r="4.5" fill="${t.canvas.bg}" stroke="${primaryAccent}" stroke-width="2.4"/>`);
          svg.push(`<text x="${px + 26}" y="${l.y + 30.5}" text-anchor="start" font-family="${svgFont(t.fonts.sans)}" font-size="12.5" font-weight="700" fill="${t.lane.labelColor}">${escXml(l.label)}</text>`);
          svg.push(`<text x="${cx}" y="${l.y + 5}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="700" letter-spacing="0.08em" fill="${t.lane.codeColor}">${escXml(l.code)}</text>`);
        } else {
          const cy = Math.round(l.y + l.h / 2);
          svg.push(`<line x1="${l.x + t.lane.headerWidth + 8}" y1="${cy}" x2="${l.x + l.w - 8}" y2="${cy}" stroke="${laneStroke}" stroke-width="1.2" stroke-dasharray="3 6" opacity="0.72"/>`);
          svg.push(`<rect x="${l.x + 4}" y="${cy - 18}" width="${t.lane.headerWidth - 10}" height="36" rx="18" fill="${t.lane.headerBg}" stroke="${laneStroke}" stroke-width="1"/>`);
          svg.push(`<circle cx="${l.x + 19}" cy="${cy}" r="4.5" fill="${t.canvas.bg}" stroke="${primaryAccent}" stroke-width="2.4"/>`);
          svg.push(`<text x="${l.x + 30}" y="${cy + 4.5}" font-family="${svgFont(t.fonts.sans)}" font-size="12.5" font-weight="700" fill="${t.lane.labelColor}">${escXml(l.label)}</text>`);
        }
      } else if (g.laneStyle === 'channel') {
        svg.push(`<rect x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" fill="${bg}"/>`);
        if (isVert) {
          const hh = l.headerH || 52;
          svg.push(`<rect x="${l.x + 3}" y="${l.y + 3}" width="${l.w - 6}" height="${hh - 6}" rx="2" fill="${t.lane.headerBg}" stroke="${laneStroke}" stroke-width="1"/>`);
          svg.push(`<circle cx="${l.x + 16}" cy="${l.y + hh / 2}" r="3.2" fill="${primaryAccent}"/>`);
          svg.push(`<line x1="${l.x}" y1="${l.y}" x2="${l.x}" y2="${l.y + l.h}" stroke="${laneStroke}" stroke-width="0.9"/>`);
          svg.push(`<text x="${l.x + 27}" y="${l.y + 21}" text-anchor="start" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="700" letter-spacing="0.08em" fill="${t.lane.codeColor}">${escXml(l.code)}</text>`);
          svg.push(`<text x="${l.x + 27}" y="${l.y + 38}" text-anchor="start" font-family="${svgFont(t.fonts.sans)}" font-size="13" font-weight="650" fill="${t.lane.labelColor}">${escXml(l.label)}</text>`);
        } else {
          svg.push(`<rect x="${l.x + 3}" y="${l.y + 3}" width="${t.lane.headerWidth - 6}" height="${l.h - 6}" rx="2" fill="${t.lane.headerBg}" stroke="${laneStroke}" stroke-width="1"/>`);
          svg.push(`<circle cx="${l.x + 15}" cy="${l.y + 16}" r="3" fill="${primaryAccent}"/>`);
          svg.push(`<line x1="${l.x}" y1="${l.y}" x2="${l.x + l.w}" y2="${l.y}" stroke="${laneStroke}" stroke-width="0.9"/>`);
          svg.push(`<text x="${l.x + 14}" y="${l.y + l.h / 2 - 4}" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="700" letter-spacing="0.08em" fill="${t.lane.codeColor}">${escXml(l.code)}</text>`);
          svg.push(`<text x="${l.x + 14}" y="${l.y + l.h / 2 + 14}" font-family="${svgFont(t.fonts.sans)}" font-size="13" font-weight="650" fill="${t.lane.labelColor}">${escXml(l.label)}</text>`);
        }
      } else if (g.laneStyle === 'organic') {
        svg.push(`<rect x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" fill="${bg}" opacity="0.72"/>`);
        if (isVert) {
          const hh = l.headerH || 52;
          if (pos > 0) svg.push(`<line x1="${l.x}" y1="${l.y + 8}" x2="${l.x}" y2="${l.y + l.h}" stroke="${laneStroke}" stroke-width="1" stroke-dasharray="5 5"/>`);
          svg.push(`<rect x="${l.x + 10}" y="${l.y + 8}" width="${l.w - 20}" height="${hh - 14}" rx="10" fill="${t.node.fill}" stroke="${laneStroke}" stroke-width="1"/>`);
          svg.push(`<text x="${l.x + l.w / 2}" y="${l.y + 22}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="650" fill="${t.lane.codeColor}">${escXml(l.code)}</text>`);
          svg.push(`<text x="${l.x + l.w / 2}" y="${l.y + 39}" text-anchor="middle" font-family="${svgFont(t.fonts.sans)}" font-size="13" font-weight="650" fill="${t.lane.labelColor}">${escXml(l.label)}</text>`);
        } else {
          if (pos > 0) svg.push(`<line x1="${l.x}" y1="${l.y}" x2="${l.x + l.w}" y2="${l.y}" stroke="${laneStroke}" stroke-width="1" stroke-dasharray="5 5"/>`);
          svg.push(`<rect x="${l.x + 6}" y="${l.y + 8}" width="${t.lane.headerWidth - 12}" height="${l.h - 16}" rx="10" fill="${t.node.fill}" stroke="${laneStroke}" stroke-width="1"/>`);
          svg.push(`<text x="${l.x + 14}" y="${l.y + l.h / 2 - 4}" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="650" fill="${t.lane.codeColor}">${escXml(l.code)}</text>`);
          svg.push(`<text x="${l.x + 14}" y="${l.y + l.h / 2 + 13}" font-family="${svgFont(t.fonts.sans)}" font-size="13" font-weight="650" fill="${t.lane.labelColor}">${escXml(l.label)}</text>`);
        }
      } else {
        svg.push(`<rect x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" fill="${bg}"/>`);
        if (isVert) {
          const hh = l.headerH || 52;
          svg.push(`<rect x="${l.x}" y="${l.y}" width="${l.w}" height="${hh}" fill="${t.lane.headerBg}"/>`);
          svg.push(`<line x1="${l.x}" y1="${l.y}" x2="${l.x}" y2="${l.y + l.h}" stroke="${laneStroke}" stroke-width="1"/>`);
          svg.push(`<line x1="${l.x}" y1="${l.y}" x2="${l.x + l.w}" y2="${l.y}" stroke="${t.text.primary}" stroke-width="1.4"/>`);
          svg.push(`<line x1="${l.x}" y1="${l.y + hh}" x2="${l.x + l.w}" y2="${l.y + hh}" stroke="${laneStroke}" stroke-width="1.2"/>`);
          svg.push(`<line x1="${l.x + l.w / 2}" y1="${l.y}" x2="${l.x + l.w / 2}" y2="${l.y + 5}" stroke="${t.text.primary}" stroke-width="1"/>`);
          svg.push(`<text x="${l.x + l.w / 2}" y="${l.y + 21}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="700" letter-spacing="0.08em" fill="${t.lane.codeColor}">${escXml(l.code)}</text>`);
          svg.push(`<text x="${l.x + l.w / 2}" y="${l.y + 39}" text-anchor="middle" font-family="${svgFont(t.fonts.sans)}" font-size="13.5" font-weight="650" fill="${t.lane.labelColor}">${escXml(l.label)}</text>`);
        } else {
          svg.push(`<rect x="${l.x}" y="${l.y}" width="${t.lane.headerWidth}" height="${l.h}" fill="${t.lane.headerBg}"/>`);
          svg.push(`<line x1="${l.x}" y1="${l.y}" x2="${l.x + l.w}" y2="${l.y}" stroke="${laneStroke}" stroke-width="1"/>`);
          svg.push(`<line x1="${l.x + t.lane.headerWidth}" y1="${l.y}" x2="${l.x + t.lane.headerWidth}" y2="${l.y + l.h}" stroke="${laneStroke}" stroke-width="1.2"/>`);
          svg.push(`<text x="${l.x + 14}" y="${l.y + l.h / 2 - 5}" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="700" letter-spacing="0.08em" fill="${t.lane.codeColor}">${escXml(l.code)}</text>`);
          svg.push(`<text x="${l.x + 14}" y="${l.y + l.h / 2 + 13}" font-family="${svgFont(t.fonts.sans)}" font-size="13" font-weight="650" fill="${t.lane.labelColor}">${escXml(l.label)}</text>`);
        }
      }
      svg.push('</g>');
    }

    const last = laneList[laneList.length - 1];
    if (g.laneStyle === 'blueprint' || g.laneStyle === 'channel') {
      if (isVert) {
        svg.push(`<line x1="${last.x + last.w}" y1="${last.y}" x2="${last.x + last.w}" y2="${last.y + last.h}" stroke="${laneStroke}" stroke-width="1"/>`);
        svg.push(`<line x1="${laneList[0].x}" y1="${last.y + last.h}" x2="${last.x + last.w}" y2="${last.y + last.h}" stroke="${laneStroke}" stroke-width="1"/>`);
      } else {
        svg.push(`<line x1="${last.x}" y1="${last.y + last.h}" x2="${last.x + last.w}" y2="${last.y + last.h}" stroke="${laneStroke}" stroke-width="1"/>`);
      }
    }
    svg.push('</g>');
  };

  if (bands.length > 0) {
    // Multi-Act / Wrapped Horizontal Swimlanes: render each Act header bar + its active horizontal lanes
    svg.push('<g class="fc-bands">');
    for (const b of bands) {
      svg.push(`<g class="fc-band" data-band-index="${b.index}">`);
      const bh = b.headerH || 30;
      const pillW = Math.max(58, estimateTextWidth(b.code, 10) + 18);
      if (g.laneStyle === 'blueprint' || g.laneStyle === 'channel') {
        svg.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${bh}" fill="${t.lane.headerBg}" stroke="${laneStroke}" stroke-width="1"/>`);
        svg.push(`<rect x="${b.x}" y="${b.y}" width="4" height="${bh}" fill="${primaryAccent}"/>`);
        svg.push(`<text x="${b.x + 14}" y="${b.y + 19}" font-family="${svgFont(t.fonts.mono)}" font-size="10.5" font-weight="750" letter-spacing="0.09em" fill="${primaryAccent}">${escXml(b.code)}</text>`);
        svg.push(`<text x="${b.x + 14 + pillW}" y="${b.y + 19.5}" font-family="${svgFont(t.fonts.sans)}" font-size="12.5" font-weight="700" fill="${t.text.primary}">${escXml(b.label)}</text>`);
        svg.push(`<text x="${b.x + b.w - 12}" y="${b.y + 19}" text-anchor="end" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="600" fill="${t.text.muted}">${escXml(b.stageRange)} · ${b.nodeCount} NODES</text>`);
        svg.push(`<rect x="${b.x}" y="${b.laneTop}" width="${b.w}" height="${b.laneBottom - b.laneTop}" fill="none" stroke="${laneStroke}" stroke-width="0.9"/>`);
      } else if (g.laneStyle === 'track') {
        svg.push(`<line x1="${b.x}" y1="${b.y + bh - 4}" x2="${b.x + b.w}" y2="${b.y + bh - 4}" stroke="${laneStroke}" stroke-width="1"/>`);
        svg.push(`<rect x="${b.x}" y="${b.y + 3}" width="${pillW}" height="20" rx="10" fill="${primaryAccent}"/>`);
        svg.push(`<text x="${b.x + pillW / 2}" y="${b.y + 16.5}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="9.8" font-weight="750" letter-spacing="0.07em" fill="${t.node.startText || '#FFFFFF'}">${escXml(b.code)}</text>`);
        svg.push(`<text x="${b.x + pillW + 10}" y="${b.y + 17.5}" font-family="${svgFont(t.fonts.sans)}" font-size="13" font-weight="700" fill="${t.text.primary}">${escXml(b.label)}</text>`);
        svg.push(`<text x="${b.x + b.w - 4}" y="${b.y + 17}" text-anchor="end" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="650" fill="${t.text.muted}">${escXml(b.stageRange)} · ${b.nodeCount} NODES</text>`);
      } else {
        // Editorial / Organic band rule
        svg.push(`<line x1="${b.x}" y1="${b.y + bh - 3}" x2="${b.x + b.w}" y2="${b.y + bh - 3}" stroke="${t.text.primary}" stroke-width="1.4"/>`);
        svg.push(`<text x="${b.x + 2}" y="${b.y + 19}" font-family="${svgFont(t.fonts.mono)}" font-size="10.2" font-weight="750" letter-spacing="0.1em" fill="${primaryAccent}">${escXml(b.code)}</text>`);
        svg.push(`<text x="${b.x + 12 + pillW}" y="${b.y + 19.5}" font-family="${svgFont(t.fonts.display)}" font-size="13.5" font-weight="700" fill="${t.text.primary}">${escXml(b.label)}</text>`);
        svg.push(`<text x="${b.x + b.w - 2}" y="${b.y + 19}" text-anchor="end" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="600" fill="${t.text.muted}">${escXml(b.stageRange)} · ${b.nodeCount} NODES</text>`);
      }
      renderLaneStrip(b.lanes);
      svg.push('</g>');
    }
    svg.push('</g>');
  } else if (lanes.length > 0) {
    renderLaneStrip(lanes);
    const isVert = lanes[0].orientation === 'vertical';
    // Subtle CAD / Channel stage ruler index ticks on outer left edge in DOWN mode
    if (isVert && (g.laneStyle === 'blueprint' || g.laneStyle === 'channel')) {
      const stageCenters = new Map();
      for (const n of nodes) {
        if (!stageCenters.has(n.stage)) stageCenters.set(n.stage, []);
        stageCenters.get(n.stage).push(n.cy);
      }
      const tickX = Math.max(8, lanes[0].x - 10);
      if (tickX >= 18) {
        svg.push('<g class="fc-stage-ruler">');
        for (const [s, ys] of [...stageCenters.entries()].sort((a, b) => a[0] - b[0])) {
          const avgY = Math.round(ys.reduce((a, b) => a + b, 0) / ys.length);
          svg.push(`<line x1="${lanes[0].x - 5}" y1="${avgY}" x2="${lanes[0].x}" y2="${avgY}" stroke="${laneStroke}" stroke-width="1"/>`);
          svg.push(`<text x="${lanes[0].x - 8}" y="${avgY + 3.5}" text-anchor="end" font-family="${svgFont(t.fonts.mono)}" font-size="10.5" font-weight="600" fill="${t.text.muted}" opacity="0.72">${String(s + 1).padStart(2, '0')}</text>`);
        }
        svg.push('</g>');
      }
    }
  }

  // Optional Macro Phase Brackets (ir.phases: [{ label, fromStage, toStage }]) — skipped in RIGHT-WRAP since each Act bar displays them
  if (bands.length === 0 && Array.isArray(compiled.phases) && compiled.phases.length > 0 && nodes.length > 0) {
    svg.push('<g class="fc-phases">');
    const isDown = canvas.direction === 'DOWN';
    for (const ph of compiled.phases) {
      const members = nodes.filter(n => n.stage >= (ph.fromStage ?? 0) && n.stage <= (ph.toStage ?? 999));
      if (!members.length) continue;
      if (isDown) {
        const y1 = Math.min(...members.map(n => n.y));
        const y2 = Math.max(...members.map(n => n.y + n.h));
        const rx = canvas.width - canvas.pad + 6;
        svg.push(`<line x1="${rx}" y1="${y1}" x2="${rx}" y2="${y2}" stroke="${t.edge.roles.primary.stroke}" stroke-width="2" opacity="0.45"/>`);
        svg.push(`<text x="${rx - 4}" y="${Math.round((y1 + y2) / 2)}" text-anchor="end" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="700" fill="${t.text.muted}">${escXml(ph.label)}</text>`);
      } else {
        const x1 = Math.min(...members.map(n => n.x));
        const x2 = Math.max(...members.map(n => n.x + n.w));
        const ty = Math.max(16, (lanes[0]?.y ?? canvas.pad + canvas.headerH) - 10);
        svg.push(`<line x1="${x1}" y1="${ty}" x2="${x2}" y2="${ty}" stroke="${t.edge.roles.primary.stroke}" stroke-width="2" opacity="0.45"/>`);
        svg.push(`<text x="${Math.round((x1 + x2) / 2)}" y="${ty - 5}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="9.5" font-weight="700" fill="${t.text.muted}">${escXml(ph.label)}</text>`);
      }
    }
    svg.push('</g>');
  }

  // Logical Zones (dashed containment backplates)
  if (zones.length > 0) {
    svg.push('<g class="fc-zones">');
    for (const z of zones) {
      const zlw = estimateTextWidth(z.label, 10) + 16;
      svg.push(`<g data-zone-id="${escXml(z.id)}">`);
      svg.push(`<rect x="${z.x}" y="${z.y}" width="${z.w}" height="${z.h}" rx="${t.zone.radius}" fill="${t.zone.fill}" stroke="${t.zone.stroke}" stroke-width="1" stroke-dasharray="${t.zone.dash}"/>`);
      svg.push(`<rect x="${z.x + 12}" y="${z.y - 9}" width="${zlw}" height="18" rx="3" fill="${t.zone.labelBg}"/>`);
      svg.push(`<text x="${z.x + 20}" y="${z.y + 3.5}" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="650" letter-spacing="0.06em" fill="${t.zone.labelColor}">${escXml(z.label)}</text>`);
      svg.push('</g>');
    }
    svg.push('</g>');
  }

  // Edges & Same-Role Collector Buses (render secondary/return/async first, primary spine on top)
  const roleOrder = { async: 0, branch: 1, return: 2, handoff: 3, primary: 4 };
  const renderItems = [
    ...edges.map(e => ({ kind: 'edge', role: e.role, item: e })),
    ...collectors.map(c => ({ kind: 'collector', role: c.role, item: c }))
  ].sort((a, b) => {
    const rDiff = (roleOrder[a.role] ?? 1) - (roleOrder[b.role] ?? 1);
    if (rDiff !== 0) return rDiff;
    return a.kind === b.kind ? 0 : (a.kind === 'edge' ? -1 : 1);
  });

  // Deduplicate origin dots per shared source exit coordinate (highest priority role wins)
  const originDotOwner = new Map();
  for (const ri of renderItems) {
    if (ri.kind !== 'edge') continue;
    const start = (ri.item.approachPoints || ri.item.points)[0];
    if (!start) continue;
    originDotOwner.set(`${Math.round(start.x)}:${Math.round(start.y)}`, ri.item.id);
  }

  svg.push('<g class="fc-edges">');
  for (const ri of renderItems) {
    if (ri.kind === 'edge') {
      const e = ri.item;
      const spec = t.edge.roles[e.role] || t.edge.roles.primary;
      const renderPts = e.approachPoints || e.points;
      const d = buildEdgePathD(e, t, jumpsByEdgeSeg, g.connectorStyle, renderPts);
      const dashAttr = spec.dash ? ` stroke-dasharray="${spec.dash}"` : '';
      const markerAttr = e.collectorGroupKey ? '' : ` marker-end="url(#${uid}-arr-${escXml(e.role)})"`;
      const start = renderPts[0];
      const isGlowPrimary = g.nodeStyle === 'obsidian' && e.role === 'primary';
      const isMetroRailPrimary = g.connectorStyle === 'rail' && e.role === 'primary';
      const strokeW = isMetroRailPrimary ? Math.max(4.0, spec.width + 0.8) : spec.width;

      svg.push(`<g class="fc-edge fc-edge-${escXml(e.role)}" data-edge-id="${escXml(e.id)}" data-source="${escXml(e.source)}" data-target="${escXml(e.target)}" data-role="${escXml(e.role)}">`);
      if (isGlowPrimary) {
        svg.push(`<path d="${d}" fill="none" stroke="${spec.stroke}" stroke-width="${strokeW + 2.2}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.22" filter="url(#${uid}-glow)"/>`);
      }
      if (isMetroRailPrimary) {
        svg.push(`<path class="fc-edge-path" d="${d}" fill="none" stroke="${spec.stroke}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${spec.opacity}"${markerAttr}/>`);
        svg.push(`<path d="${d}" fill="none" stroke="${t.canvas.bg}" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.32" pointer-events="none"/>`);
      } else {
        svg.push(`<path class="fc-edge-path" d="${d}" fill="none" stroke="${spec.stroke}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${spec.opacity}"${dashAttr}${markerAttr}/>`);
      }
      if (t.edge.originDot && start && originDotOwner.get(`${Math.round(start.x)}:${Math.round(start.y)}`) === e.id) {
        if (g.nodeStyle === 'swiss' || g.nodeStyle === 'instrument') {
          svg.push(`<rect x="${start.x - 2.4}" y="${start.y - 2.4}" width="4.8" height="4.8" fill="${t.canvas.bg}" stroke="${spec.stroke}" stroke-width="1.4"/>`);
        } else {
          svg.push(`<circle cx="${start.x}" cy="${start.y}" r="2.6" fill="${t.canvas.bg}" stroke="${spec.stroke}" stroke-width="1.5"/>`);
        }
      }
      svg.push('</g>');
    } else {
      const col = ri.item;
      const spec = t.edge.roles[col.role] || t.edge.roles.primary;
      const dashAttr = spec.dash ? ` stroke-dasharray="${spec.dash}"` : '';
      const isGlowPrimary = g.nodeStyle === 'obsidian' && col.role === 'primary';
      const isMetroRailPrimary = g.connectorStyle === 'rail' && col.role === 'primary';
      const strokeW = isMetroRailPrimary ? Math.max(4.0, spec.width + 0.8) : spec.width;

      svg.push(`<g class="fc-collector fc-edge-${escXml(col.role)}" data-collector-key="${escXml(col.key)}" data-collector-edges="${escXml(col.edgeIds.join(','))}" data-target="${escXml(col.targetId)}" data-role="${escXml(col.role)}">`);
      for (const p of col.paths) {
        const d = buildEdgePathD({ id: p.segKey, points: p.points, feedback: false, isCollector: true }, t, jumpsByEdgeSeg, g.connectorStyle);
        const markerAttr = p.hasArrow ? ` marker-end="url(#${uid}-arr-${escXml(col.role)})"` : '';
        if (isGlowPrimary) {
          svg.push(`<path d="${d}" fill="none" stroke="${spec.stroke}" stroke-width="${strokeW + 2.2}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.22" filter="url(#${uid}-glow)"/>`);
        }
        if (isMetroRailPrimary) {
          svg.push(`<path class="fc-edge-path" d="${d}" fill="none" stroke="${spec.stroke}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${spec.opacity}"${markerAttr}/>`);
          svg.push(`<path d="${d}" fill="none" stroke="${t.canvas.bg}" stroke-width="1.05" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="0.32" pointer-events="none"/>`);
        } else {
          svg.push(`<path class="fc-edge-path" d="${d}" fill="none" stroke="${spec.stroke}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${spec.opacity}"${dashAttr}${markerAttr}/>`);
        }
      }
      if (col.mergeDot) {
        svg.push(`<circle cx="${col.mergeDot.x}" cy="${col.mergeDot.y}" r="3.1" fill="${spec.stroke}" stroke="${t.canvas.bg}" stroke-width="1"/>`);
      }
      for (const td of col.tapDots) {
        svg.push(`<circle cx="${td.x}" cy="${td.y}" r="2.4" fill="${spec.stroke}" stroke="${t.canvas.bg}" stroke-width="0.9"/>`);
      }
      svg.push('</g>');
    }
  }
  for (const dot of junctionDots) {
    const spec = t.edge.roles[dot.role] || t.edge.roles.primary;
    svg.push(`<circle cx="${dot.x}" cy="${dot.y}" r="3.2" fill="${spec.stroke}" stroke="${t.canvas.bg}" stroke-width="1"/>`);
  }
  svg.push('</g>');

  // Nodes
  svg.push('<g class="fc-nodes">');
  for (const n of nodes) {
    svg.push(renderNodeSvg(n, t, uid, g));
  }
  svg.push('</g>');

  // Edge Labels — 4 Grammar-Matched Styles (halo / spec / chip / pill)
  svg.push('<g class="fc-edge-labels">');
  for (const e of edges) {
    if (!e.label || !e.labelBox) continue;
    const b = e.labelBox;
    const spec = t.edge.roles[e.role] || t.edge.roles.primary;
    const labelColor = e.role === 'return' ? spec.stroke : t.edge.labelText;
    svg.push(`<g class="fc-edge-label" data-edge-id="${escXml(e.id)}">`);
    if (g.labelStyle === 'halo') {
      // Editorial / Sketch frameless typography halo directly on paper
      svg.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="3" fill="${t.canvas.bg}" fill-opacity="0.92" stroke="none"/>`);
      if (e.role === 'return') {
        svg.push(`<line x1="${b.x + 5}" y1="${b.y + b.h - 2}" x2="${b.x + b.w - 5}" y2="${b.y + b.h - 2}" stroke="${spec.stroke}" stroke-width="1.1" stroke-dasharray="3 2"/>`);
      }
      svg.push(`<text x="${b.cx}" y="${b.cy + 3.6}" text-anchor="middle" font-family="${svgFont(t.fonts.sans)}" font-size="10.4" font-weight="600" fill="${labelColor}">${escXml(e.label)}</text>`);
    } else if (g.labelStyle === 'spec') {
      svg.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="1" fill="${t.edge.labelBg}" stroke="${e.role === 'return' ? spec.stroke : t.edge.labelBorder}" stroke-width="0.9"/>`);
      svg.push(`<text x="${b.cx}" y="${b.cy + 3.6}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="600" fill="${labelColor}">${escXml(e.label)}</text>`);
    } else if (g.labelStyle === 'chip') {
      svg.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="3" fill="${t.node.fill}" stroke="${e.role === 'return' || e.role === 'primary' ? spec.stroke : t.edge.labelBorder}" stroke-width="0.95" stroke-opacity="0.8"/>`);
      svg.push(`<text x="${b.cx}" y="${b.cy + 3.6}" text-anchor="middle" font-family="${svgFont(t.fonts.mono)}" font-size="10" font-weight="600" fill="${labelColor}">${escXml(e.label)}</text>`);
    } else {
      svg.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="10" fill="${t.edge.labelBg}" stroke="${e.role === 'return' ? spec.stroke : t.edge.labelBorder}" stroke-width="0.9" stroke-opacity="${e.role === 'return' ? 0.55 : 0.95}"/>`);
      svg.push(`<text x="${b.cx}" y="${b.cy + 3.6}" text-anchor="middle" font-family="${svgFont(t.fonts.sans)}" font-size="10.2" font-weight="550" fill="${labelColor}">${escXml(e.label)}</text>`);
    }
    svg.push('</g>');
  }
  svg.push('</g>');

  // Restrained Legend Footer
  if (meta.legend) {
    const fy = canvas.height - canvas.pad + 12;
    const usedRoles = [...new Set(edges.map(e => e.role))];
    const roleLabels = { primary: '主干流程', handoff: '跨部门交接', branch: '条件分支', return: '驳回 / 回退回路', async: '异步 / 监控' };
    let lx = canvas.pad;
    svg.push('<g class="fc-legend">');
    for (const r of usedRoles) {
      const spec = t.edge.roles[r];
      if (!spec) continue;
      const dashAttr = spec.dash ? ` stroke-dasharray="${spec.dash}"` : '';
      svg.push(`<line x1="${lx}" y1="${fy - 3.5}" x2="${lx + 22}" y2="${fy - 3.5}" stroke="${spec.stroke}" stroke-width="${Math.min(3, spec.width)}" stroke-linecap="round"${dashAttr}/>`);
      const text = roleLabels[r] || r;
      svg.push(`<text x="${lx + 28}" y="${fy}" font-family="${svgFont(t.fonts.sans)}" font-size="10.5" fill="${t.text.muted}">${escXml(text)}</text>`);
      lx += 28 + estimateTextWidth(text, 10.5) + 22;
    }
    svg.push(`<text x="${canvas.width - canvas.pad}" y="${fy}" text-anchor="end" font-family="${svgFont(t.fonts.mono)}" font-size="10" fill="${t.text.muted}">STYLE · ${escXml(t.name.toUpperCase())} · ${escXml(g.connectorStyle.toUpperCase())}</text>`);
    svg.push('</g>');
  }

  svg.push('</svg>');
  return svg.join('');
}
