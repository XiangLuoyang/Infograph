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
    'nature-plate': 'minimal',
    'ft-editorial': 'editorial',
    'tufte-unigrid': 'swiss',
    'feltron-nocturne': 'obsidian',
    'imhof-atlas': 'editorial',
    'pandemic-ledger': 'editorial',
    'scmp-cutaway': 'editorial',
    'data-humanism': 'editorial',
    'beck-transit': 'transit',
    'braun-instrument': 'swiss'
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
      display: world.fonts.display,
      sans: world.fonts.body,
      mono: world.fonts.mono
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

function measureNode(node, theme) {
  const type = node.type || 'step';
  const isTransit = theme.nodeStyle === 'transit';
  const labelW = estimateTextWidth(node.label, type === 'start' || type === 'end' ? 12.5 : 13.5);
  const subW = node.sublabel ? estimateTextWidth(node.sublabel, 11) : 0;
  const metricW = node.metric ? estimateTextWidth(node.metric, 10.5) + 22 : 0;
  const codeW = node.code ? estimateTextWidth(node.code, 10) + 12 : 0;

  if (isTransit) {
    // Transit style renders compact pill/station capsule on rail + clear label space
    if (type === 'start' || type === 'end') {
      const w = Math.max(128, labelW + 44, subW + 40);
      const h = node.sublabel ? 54 : 44;
      return { w: Math.ceil(w / 4) * 4, h };
    }
    const w = Math.max(168, labelW + 56, subW + 54, codeW + metricW + 58);
    const h = node.sublabel || node.metric ? 70 : 54;
    return { w: Math.ceil(w / 4) * 4, h };
  }

  if (type === 'start' || type === 'end') {
    const w = Math.max(118, labelW + 44, subW + 36);
    const h = node.sublabel ? 54 : 42;
    return { w: Math.ceil(w / 4) * 4, h };
  }

  if (type === 'decision' || type === 'gateway') {
    const w = Math.max(164, labelW + 50, subW + 42, metricW + codeW + 58);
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

function isVerticalClear(x, y1, y2, allNodes, excludeIds) {
  const lo = Math.min(y1, y2), hi = Math.max(y1, y2);
  for (const n of allNodes) {
    if (excludeIds.has(n.id)) continue;
    if (x > n.x - 8 && x < n.x + n.w + 8 && hi > n.y - 6 && lo < n.y + n.h + 6) return false;
  }
  return true;
}

export function compileFlowchart(ir, options = {}) {
  const validation = validateProcessIR(ir);
  if (!validation.ok) {
    throw new Error(`Invalid ProcessIR: ${validation.errors.join('; ')}`);
  }

  const themes = options.themes || DEFAULT_THEMES;
  const themeId = options.theme || ir.meta?.theme || 'editorial-print';
  const theme = themes[themeId] || Object.values(themes)[0];
  const meta = {
    id: ir.meta?.id || 'flowchart',
    eyebrow: ir.meta?.eyebrow || 'PROCESS ARCHITECTURE',
    title: ir.meta?.title || 'Process Flow',
    subtitle: ir.meta?.subtitle || '',
    legend: ir.meta?.legend !== false
  };

  const lanes = normalizeLanes(ir.lanes || []);
  const hasLanes = lanes.length > 0;
  const hasZones = Array.isArray(ir.zones) && ir.zones.length > 0;
  const nodesRaw = ir.nodes.map(n => ({ ...n, type: n.type || 'step' }));
  const edgesRaw = ir.edges.map(e => ({ ...e, role: e.role || 'primary' }));

  const { rank, stageCount, isFeedbackEdge, undeclaredCycles, forwardEdges } = classifyEdgesAndRank(nodesRaw, edgesRaw);

  // Measure every node
  const measured = new Map();
  for (const n of nodesRaw) {
    measured.set(n.id, measureNode(n, theme));
  }

  // Determine per-stage widths & required inter-stage corridor widths
  const stageWidths = Array.from({ length: stageCount }, () => 140);
  for (const n of nodesRaw) {
    const s = rank.get(n.id);
    stageWidths[s] = Math.max(stageWidths[s], measured.get(n.id).w);
  }

  const baseColGap = theme.layout.colGap;
  const colGaps = Array.from({ length: Math.max(0, stageCount - 1) }, () => baseColGap);
  // Widen corridor if an adjacent edge carries a wide label or many cross-lane edges pass through
  const corridorEdgeCount = Array.from({ length: Math.max(0, stageCount - 1) }, () => 0);
  for (const e of forwardEdges) {
    const sr = rank.get(e.source), tr = rank.get(e.target);
    if (tr === sr + 1) {
      corridorEdgeCount[sr]++;
      if (e.label) {
        const lw = estimateTextWidth(e.label, 10.5) + 34;
        colGaps[sr] = Math.max(colGaps[sr], lw);
      }
    }
  }
  for (let i = 0; i < colGaps.length; i++) {
    colGaps[i] = Math.max(colGaps[i], baseColGap + Math.max(0, corridorEdgeCount[i] - 2) * 14);
  }

  // Reserve outer perimeter corridors for return/feedback edges
  const feedbackEdges = edgesRaw.filter(e => isFeedbackEdge.get(e.id));
  const topReturnCount = feedbackEdges.filter(e => e.returnSide !== 'bottom').length;
  const bottomReturnCount = feedbackEdges.filter(e => e.returnSide === 'bottom').length;

  const pad = theme.canvas.padding;
  const headerH = meta.title ? theme.canvas.headerHeight : 16;
  const footerH = meta.legend ? theme.canvas.footerHeight : 16;
  const topPerimeterReserve = (topReturnCount > 0 ? 40 + topReturnCount * 24 : 18) + (hasZones ? 28 : 0);
  const bottomPerimeterReserve = (bottomReturnCount > 0 ? 40 + bottomReturnCount * 24 : 18) + (hasZones ? 16 : 0);
  const laneHeaderW = hasLanes ? theme.lane.headerWidth : 0;

  // Stage X starts
  const leftMargin = pad + laneHeaderW + (hasLanes ? 24 : 0) + (hasZones ? 18 : 0);
  const stageX = [];
  let cursorX = leftMargin;
  for (let s = 0; s < stageCount; s++) {
    stageX.push(cursorX);
    cursorX += stageWidths[s] + (s < stageCount - 1 ? colGaps[s] : 0);
  }
  const contentRight = cursorX + (hasZones ? 18 : 0);

  // Place nodes vertically
  const layoutNodes = [];
  const layoutLanes = [];
  const diagramTop = pad + headerH + topPerimeterReserve;
  let diagramBottom = diagramTop;
  const candidateGutters = [];

  if (hasLanes) {
    let laneCursorY = diagramTop;
    for (let li = 0; li < lanes.length; li++) {
      const lane = lanes[li];
      const laneNodes = nodesRaw.filter(n => n.lane === lane.id);
      // Group by stage inside this lane
      const byStage = new Map();
      for (const n of laneNodes) {
        const s = rank.get(n.id);
        if (!byStage.has(s)) byStage.set(s, []);
        byStage.get(s).push(n);
      }
      // Compute max stack height needed in this lane
      let maxStackH = 68;
      for (const list of byStage.values()) {
        const stackH = list.reduce((sum, n) => sum + measured.get(n.id).h, 0) + Math.max(0, list.length - 1) * 24;
        maxStackH = Math.max(maxStackH, stackH);
      }
      const lanePadY = theme.layout.lanePadY;
      const laneH = maxStackH + lanePadY * 2;
      layoutLanes.push({
        ...lane,
        index: li,
        x: pad,
        y: laneCursorY,
        w: contentRight - pad + 18,
        h: laneH
      });
      // Center each stage's node stack vertically inside the lane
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
    const rowGap = theme.layout.rowGap;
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

  // Add top & bottom perimeter highways to candidate gutters
  const topHighwayBase = diagramTop - 26 - (hasZones ? 16 : 0);
  const bottomHighwayBase = diagramBottom + 26 + (hasZones ? 14 : 0);
  candidateGutters.push(topHighwayBase, bottomHighwayBase);

  // Port allocation: spread multiple outgoing / incoming edges cleanly along node edges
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
  for (const [nid, list] of outEdgesByNode.entries()) {
    list.sort((a, b) => nodeById.get(a.target).cy - nodeById.get(b.target).cy);
  }
  for (const [nid, list] of inEdgesByNode.entries()) {
    list.sort((a, b) => nodeById.get(a.source).cy - nodeById.get(b.source).cy);
  }

  const getPortY = (node, edge, list, bundleSameSource) => {
    if (bundleSameSource || list.length <= 1) return node.cy;
    const idx = list.indexOf(edge);
    const maxSpan = Math.min(node.h * 0.54, (list.length - 1) * 14);
    const start = node.cy - maxSpan / 2;
    const step = list.length > 1 ? maxSpan / (list.length - 1) : 0;
    return Math.round(start + idx * step);
  };

  // Track allocation inside each inter-stage vertical corridor so vertical segments never collide
  const corridorTracks = Array.from({ length: Math.max(0, stageCount - 1) }, () => []);
  const allocateCorridorX = (corridorIdx, yA, yB, preferRatio = 0.5) => {
    const leftBound = stageX[corridorIdx] + stageWidths[corridorIdx] + 18;
    const rightBound = stageX[corridorIdx + 1] - 18;
    const span = Math.max(12, rightBound - leftBound);
    const center = leftBound + span * preferRatio;
    const lo = Math.min(yA, yB) - 6, hi = Math.max(yA, yB) + 6;
    const existing = corridorTracks[corridorIdx];

    // Search outward from center in 12px steps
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

  // Visual trunk X per source node (for clean bus-style fan-out into stage+1)
  const sourceTrunkX = new Map();
  const junctionDots = [];

  // Perimeter track counters for return loops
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

  // Route every edge
  const routedEdges = [];
  for (const e of edgesRaw) {
    const src = nodeById.get(e.source);
    const tgt = nodeById.get(e.target);
    const exclude = new Set([src.id, tgt.id]);
    const feedback = isFeedbackEdge.get(e.id);
    let points = [];
    let bundledStemKey = null;

    if (feedback) {
      // Perimeter loop routing: never pierces interior nodes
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
        // Exit via guaranteed-clear corridor to avoid piercing nodes stacked above/below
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
      // Same-stage vertical connection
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
    } else if (tgt.stage === src.stage + 1) {
      // Adjacent forward edge (supports crisp visual trunk bundling when 1 source fans out)
      const outList = outEdgesByNode.get(src.id);
      const inList = inEdgesByNode.get(tgt.id);
      const adjOuts = outList.filter(o => nodeById.get(o.target).stage === src.stage + 1);
      const useBundle = adjOuts.length >= 2 && options.allowBundling !== false;

      const sy = getPortY(src, e, outList, useBundle);
      const ty = getPortY(tgt, e, inList, false);
      const sx = src.x + src.w;
      const tx = tgt.x;

      if (Math.abs(sy - ty) <= 1 && !useBundle) {
        points = [{ x: sx, y: sy }, { x: tx, y: ty }];
      } else {
        let trackX;
        if (useBundle) {
          if (!sourceTrunkX.has(src.id)) {
            const minY = Math.min(sy, ...adjOuts.map(o => nodeById.get(o.target).cy));
            const maxY = Math.max(sy, ...adjOuts.map(o => nodeById.get(o.target).cy));
            const txBundle = allocateCorridorX(src.stage, minY, maxY, 0.36);
            sourceTrunkX.set(src.id, txBundle);
            junctionDots.push({ x: txBundle, y: sy, role: adjOuts[0].role });
          }
          trackX = sourceTrunkX.get(src.id);
          bundledStemKey = `src:${src.id}`;
        } else {
          trackX = allocateCorridorX(src.stage, sy, ty, 0.5);
        }
        points = [
          { x: sx, y: sy },
          { x: trackX, y: sy },
          { x: trackX, y: ty },
          { x: tx, y: ty }
        ];
      }
    } else {
      // Multi-stage forward edge: check straight corridor first, else route via clear horizontal gutter
      const outList = outEdgesByNode.get(src.id);
      const inList = inEdgesByNode.get(tgt.id);
      const sy = getPortY(src, e, outList, false);
      const ty = getPortY(tgt, e, inList, false);
      const sx = src.x + src.w;
      const tx = tgt.x;

      const srcCorrX = allocateCorridorX(src.stage, sy, ty, 0.38);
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

    routedEdges.push({
      ...e,
      feedback,
      bundledStemKey,
      points: simplifyPolyline(points)
    });
  }

  // Detect perpendicular crossings across distinct edges (excluding shared trunk stems)
  const hSegs = [];
  const vSegs = [];
  for (const re of routedEdges) {
    for (let i = 0; i < re.points.length - 1; i++) {
      const a = re.points[i], b = re.points[i + 1];
      if (Math.abs(a.y - b.y) < 0.5) {
        hSegs.push({ edge: re, segIdx: i, y: a.y, x1: Math.min(a.x, b.x), x2: Math.max(a.x, b.x) });
      } else if (Math.abs(a.x - b.x) < 0.5) {
        vSegs.push({ edge: re, segIdx: i, x: a.x, y1: Math.min(a.y, b.y), y2: Math.max(a.y, b.y) });
      }
    }
  }

  const crossings = [];
  const jumpsByEdgeSeg = new Map(); // `${edgeId}:${segIdx}` -> [x1, x2, ...]
  for (const h of hSegs) {
    for (const v of vSegs) {
      if (h.edge.id === v.edge.id) continue;
      if (h.edge.bundledStemKey && h.edge.bundledStemKey === v.edge.bundledStemKey) continue;
      if (h.edge.source === v.edge.source && Math.abs(v.x - h.x1) < 2) continue;
      // Strictly interior intersection (avoid endpoints/corners)
      if (v.x > h.x1 + 8 && v.x < h.x2 - 8 && h.y > v.y1 + 8 && h.y < v.y2 - 8) {
        crossings.push({ x: v.x, y: h.y, hEdge: h.edge.id, vEdge: v.edge.id });
        const key = `${h.edge.id}:${h.segIdx}`;
        if (!jumpsByEdgeSeg.has(key)) jumpsByEdgeSeg.set(key, []);
        jumpsByEdgeSeg.get(key).push(v.x);
      }
    }
  }

  // Place edge labels cleanly without colliding with nodes or other edge labels
  const placedLabels = [];
  for (const re of routedEdges) {
    if (!re.label) {
      re.labelBox = null;
      continue;
    }
    const lw = estimateTextWidth(re.label, 10.5) + 16;
    const lh = 20;

    // Pick best candidate segment: longest horizontal segment first, fallback to longest segment
    const segs = [];
    for (let i = 0; i < re.points.length - 1; i++) {
      const a = re.points[i], b = re.points[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const isHoriz = Math.abs(a.y - b.y) < 0.5;
      segs.push({ a, b, len, isHoriz, score: len + (isHoriz ? 45 : 0) });
    }
    segs.sort((x, y) => y.score - x.score);
    const best = segs[0];
    const cx0 = (best.a.x + best.b.x) / 2;
    const cy0 = (best.a.y + best.b.y) / 2;

    // Candidate offsets around segment midpoint
    const candidates = best.isHoriz
      ? [
          { cx: cx0, cy: cy0 - (re.feedback ? 13 : 12) },
          { cx: cx0, cy: cy0 + 13 },
          { cx: cx0, cy: cy0 },
          { cx: cx0 + 18, cy: cy0 - 13 },
          { cx: cx0 - 18, cy: cy0 - 13 }
        ]
      : [
          { cx: cx0, cy: cy0 },
          { cx: cx0 + lw / 2 + 6, cy: cy0 },
          { cx: cx0 - lw / 2 - 6, cy: cy0 },
          { cx: cx0, cy: cy0 - 16 },
          { cx: cx0, cy: cy0 + 16 }
        ];

    let chosen = null;
    for (const c of candidates) {
      const box = { x: Math.round(c.cx - lw / 2), y: Math.round(c.cy - lh / 2), w: lw, h: lh, cx: Math.round(c.cx), cy: Math.round(c.cy) };
      const hitNode = layoutNodes.some(n => rectsOverlap(box, n, 3));
      const hitLabel = placedLabels.some(l => rectsOverlap(box, l, 4));
      if (!hitNode && !hitLabel) {
        chosen = box;
        break;
      }
    }
    if (!chosen) {
      const c = candidates[0];
      chosen = { x: Math.round(c.cx - lw / 2), y: Math.round(c.cy - lh / 2), w: lw, h: lh, cx: Math.round(c.cx), cy: Math.round(c.cy) };
    }
    re.labelBox = chosen;
    placedLabels.push(chosen);
  }

  // Compute exact final canvas bounds so viewBox NEVER overflows
  let minYBound = diagramTop;
  let maxYBound = diagramBottom;
  let maxXBound = contentRight + 18;
  for (const z of layoutZones) {
    minYBound = Math.min(minYBound, z.y - 12);
    maxYBound = Math.max(maxYBound, z.y + z.h + 10);
    maxXBound = Math.max(maxXBound, z.x + z.w + 18);
  }
  for (const re of routedEdges) {
    for (const p of re.points) {
      minYBound = Math.min(minYBound, p.y - 16);
      maxYBound = Math.max(maxYBound, p.y + 16);
      maxXBound = Math.max(maxXBound, p.x + 22);
    }
    if (re.labelBox) {
      minYBound = Math.min(minYBound, re.labelBox.y - 6);
      maxYBound = Math.max(maxYBound, re.labelBox.y + re.labelBox.h + 6);
      maxXBound = Math.max(maxXBound, re.labelBox.x + re.labelBox.w + 14);
    }
  }

  // If top perimeter rails rose above header area, shift entire diagram content down cleanly
  const minAllowedContentY = pad + headerH + 10;
  const shiftY = minYBound < minAllowedContentY ? Math.ceil(minAllowedContentY - minYBound) : 0;
  if (shiftY > 0) {
    for (const n of layoutNodes) { n.y += shiftY; n.cy += shiftY; }
    for (const l of layoutLanes) l.y += shiftY;
    for (const z of layoutZones) z.y += shiftY;
    for (const d of junctionDots) d.y += shiftY;
    for (const c of crossings) c.y += shiftY;
    for (const re of routedEdges) {
      for (const p of re.points) p.y += shiftY;
      if (re.labelBox) { re.labelBox.y += shiftY; re.labelBox.cy += shiftY; }
    }
    maxYBound += shiftY;
  }

  const canvasWidth = Math.max(820, Math.ceil(maxXBound + pad));
  const canvasHeight = Math.max(380, Math.ceil(maxYBound + footerH + pad));

  // Stretch swimlanes cleanly to right canvas edge
  for (const l of layoutLanes) {
    l.w = canvasWidth - pad * 2;
  }

  const compiled = {
    meta,
    theme,
    canvas: { width: canvasWidth, height: canvasHeight, pad, headerH, footerH },
    lanes: layoutLanes,
    zones: layoutZones,
    nodes: layoutNodes,
    edges: routedEdges,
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
  }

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

  const distinctNodeTypes = new Set(nodes.map(n => n.type)).size;
  const distinctEdgeRoles = new Set(edges.map(e => e.role)).size;
  const returnEdges = edges.filter(e => e.feedback);
  const nodeMinY = Math.min(...nodes.map(n => n.y));
  const nodeMaxY = Math.max(...nodes.map(n => n.y + n.h));
  const perimeterReturnCompliant = returnEdges.every(e =>
    e.points.some(p => p.y <= nodeMinY - 12 || p.y >= nodeMaxY + 12)
  );

  const hardFailures = [];
  if (nodeOverlaps.length) hardFailures.push(`node-overlaps:${nodeOverlaps.length}`);
  if (edgeNodePiercings.length) hardFailures.push(`edge-node-piercings:${edgeNodePiercings.length}`);
  if (labelNodeOverlaps.length) hardFailures.push(`label-node-overlaps:${labelNodeOverlaps.length}`);
  if (labelLabelOverlaps.length) hardFailures.push(`label-label-overlaps:${labelLabelOverlaps.length}`);
  if (viewBoxOverflow) hardFailures.push('viewbox-overflow');
  if (undeclaredCycles.length) hardFailures.push(`undeclared-cycles:${undeclaredCycles.length}`);

  // Taste score (0-100): rewards semantic variety, generous breathing room, low crossings, hierarchy
  let score = 100;
  score -= hardFailures.length * 25;
  score -= Math.min(16, crossings.length * 4);
  score -= Math.min(12, Math.max(0, totalBends - edges.length * 2) * 1.5);
  if (whitespaceRatio < 0.35) score -= 12;
  if (nodes.length >= 4 && distinctNodeTypes < 2) score -= 10; // Anti-Uniform-Box check
  if (edges.length >= 4 && distinctEdgeRoles < 2) score -= 6;  // Edge hierarchy check
  if (!perimeterReturnCompliant) score -= 10;
  score = Math.max(0, Math.min(100, Math.round(score)));

  const critique = [];
  if (hardFailures.length === 0) critique.push('Hard geometry gates passed: 0 node overlaps, 0 edge-node piercings, 0 label collisions.');
  else critique.push(`Blocking geometry defects: ${hardFailures.join(', ')}.`);
  if (whitespaceRatio < 0.38) critique.push(`Whitespace ratio (${Math.round(whitespaceRatio * 100)}%) is tight; consider splitting stages or reducing text density.`);
  else critique.push(`Breathing room healthy (${Math.round(whitespaceRatio * 100)}% negative space).`);
  if (nodes.length >= 4 && distinctNodeTypes < 2) critique.push('Anti-Slop advisory: all nodes share one type; differentiate start/end, decisions or milestones.');
  if (crossings.length > 0) critique.push(`${crossings.length} orthogonal crossing(s) rendered with semicircular line-jump bridges.`);
  if (returnEdges.length > 0 && perimeterReturnCompliant) critique.push(`${returnEdges.length} feedback/return loop(s) routed cleanly along outer perimeter.`);

  return {
    hardPass: hardFailures.length === 0,
    hardFailures,
    metrics: {
      nodeCount: nodes.length,
      edgeCount: edges.length,
      nodeOverlaps: nodeOverlaps.length,
      edgeNodePiercings: edgeNodePiercings.length,
      labelNodeOverlaps: labelNodeOverlaps.length,
      labelLabelOverlaps: labelLabelOverlaps.length,
      viewBoxOverflow,
      undeclaredCycles: undeclaredCycles.length,
      crossings: crossings.length,
      totalBends,
      whitespaceRatio: Number(whitespaceRatio.toFixed(3)),
      distinctNodeTypes,
      distinctEdgeRoles,
      perimeterReturnCompliant
    },
    tasteScore: score,
    critique
  };
}

// Build smooth filleted orthogonal SVG path with optional semicircular jump arcs over crossings
function buildOrthogonalPathD(edge, theme, jumpsByEdgeSeg) {
  const pts = edge.points;
  if (pts.length < 2) return '';
  const cornerR = theme.edge.cornerRadius ?? 8;
  const doJump = Boolean(theme.edge.lineJump);
  const jumpR = theme.edge.jumpRadius ?? 5.5;

  const d = [`M ${pts[0].x} ${pts[0].y}`];

  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const hasNext = i < pts.length - 2;
    const isHoriz = Math.abs(a.y - b.y) < 0.5;
    const segLen = Math.hypot(b.x - a.x, b.y - a.y);

    // Determine end trim for rounded corner into next segment
    let endTrim = 0;
    if (hasNext) {
      const nextLen = Math.hypot(pts[i + 2].x - b.x, pts[i + 2].y - b.y);
      endTrim = Math.min(cornerR, segLen / 2 - 1, nextLen / 2 - 1);
      if (endTrim < 0) endTrim = 0;
    }
    const dirX = segLen > 0 ? (b.x - a.x) / segLen : 0;
    const dirY = segLen > 0 ? (b.y - a.y) / segLen : 0;
    const endX = b.x - dirX * endTrim;
    const endY = b.y - dirY * endTrim;

    // Insert jump arcs on horizontal segments if crossings exist
    const jumps = doJump && isHoriz ? (jumpsByEdgeSeg.get(`${edge.id}:${i}`) || []) : [];
    if (jumps.length > 0) {
      const forward = b.x > a.x;
      const sorted = [...jumps]
        .filter(jx => jx > Math.min(a.x, endX) + jumpR + 2 && jx < Math.max(a.x, endX) - jumpR - 2)
        .sort((x, y) => forward ? x - y : y - x);
      for (const jx of sorted) {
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
      d.push(`Q ${b.x} ${b.y} ${afterX.toFixed(1)} ${afterY.toFixed(1)}`);
    }
  }

  return d.join(' ');
}

function renderNodeSvg(n, theme, uid) {
  const t = theme;
  const type = n.type || 'step';
  const st = t.status[n.status || 'normal'] || t.status.normal;
  const isTransit = t.nodeStyle === 'transit';
  const parts = [];
  parts.push(`<g class="fc-node fc-node-${type}" data-node-id="${escXml(n.id)}" data-node-type="${escXml(type)}" data-lane="${escXml(n.lane || '')}" data-status="${escXml(n.status || 'normal')}" tabindex="0" role="group" aria-label="${escXml(n.label)}">`);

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
    fill = t.node.endFill; stroke = t.node.endStroke; titleColor = t.node.endText; subColor = t.node.endText;
    rx = Math.min(22, n.h / 2);
    strokeW = Math.max(strokeW, 1.5);
  } else if (type === 'decision' || type === 'gateway') {
    fill = t.node.decisionFill; stroke = t.node.decisionStroke; strokeW = 1.4;
  } else if (type === 'milestone') {
    fill = t.node.milestoneFill; stroke = t.node.milestoneStroke; titleColor = t.node.milestoneText; subColor = t.node.milestoneText;
    strokeW = 1.4;
  }

  if (n.status === 'alert' && type !== 'start' && type !== 'end' && type !== 'milestone') {
    stroke = st.dot;
    strokeW = 1.6;
  }

  const filterAttr = t.node.shadow && t.node.shadow !== 'none' ? ` filter="url(#${uid}-shadow)"` : '';

  if (isTransit) {
    // Vignelli Transit: pill-station shell with signature station ring on left rail
    const pillRx = type === 'start' || type === 'end' ? n.h / 2 : 14;
    parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${pillRx}" fill="${fill}" stroke="${stroke}" stroke-width="${type === 'step' || type === 'metric' ? 2.2 : strokeW}"${filterAttr}/>`);
    // Station ring indicator on left
    const ringX = n.x + 18, ringY = n.cy;
    const ringStroke = n.status === 'alert' ? st.dot : (type === 'decision' ? t.node.decisionStroke : t.edge.roles.primary.stroke);
    if (type !== 'start' && type !== 'end') {
      parts.push(`<circle cx="${ringX}" cy="${ringY}" r="6.5" fill="${fill}" stroke="${ringStroke}" stroke-width="2.6"/>`);
      if (type === 'milestone' || n.status === 'alert') {
        parts.push(`<circle cx="${ringX}" cy="${ringY}" r="2.6" fill="${ringStroke}"/>`);
      }
    }
    const textX = type === 'start' || type === 'end' ? n.cx : n.x + 33;
    const anchor = type === 'start' || type === 'end' ? 'middle' : 'start';
    const hasSub = Boolean(n.sublabel);
    const hasMetric = Boolean(n.metric);
    const labelY = (type === 'start' || type === 'end')
      ? (hasSub ? n.y + 23 : n.cy + 4.5)
      : (hasSub ? n.y + (hasMetric || n.code ? 36 : 28) : n.cy + 4.5);

    if (hasMetric && type !== 'start' && type !== 'end') {
      const mw = estimateTextWidth(n.metric, 10) + 14;
      parts.push(`<rect x="${n.x + n.w - mw - 12}" y="${n.y + 8}" width="${mw}" height="16" rx="8" fill="${st.bg}"/>`);
      parts.push(`<text x="${n.x + n.w - mw / 2 - 12}" y="${n.y + 19.5}" text-anchor="middle" font-family="${t.fonts.mono}" font-size="10" font-weight="600" fill="${st.text}">${escXml(n.metric)}</text>`);
    }
    if (n.code && type !== 'start' && type !== 'end') {
      parts.push(`<text x="${textX}" y="${n.y + 19}" text-anchor="start" font-family="${t.fonts.mono}" font-size="9.5" font-weight="700" letter-spacing="0.06em" fill="${type === 'milestone' ? '#99F6E4' : t.node.codeColor}">${escXml(n.code)}</text>`);
    }
    parts.push(`<text x="${textX}" y="${labelY}" text-anchor="${anchor}" font-family="${t.fonts.sans}" font-size="${type === 'start' || type === 'end' ? 12.5 : 13.5}" font-weight="650" fill="${titleColor}">${escXml(n.label)}</text>`);
    if (hasSub) {
      parts.push(`<text x="${textX}" y="${labelY + (type === 'start' || type === 'end' ? 16 : 17)}" text-anchor="${anchor}" font-family="${t.fonts.sans}" font-size="10.8" fill="${subColor}" opacity="${type === 'milestone' || type === 'start' || type === 'end' ? '0.82' : '1'}">${escXml(n.sublabel)}</text>`);
    }
    parts.push('</g>');
    return parts.join('');
  }

  // Non-transit styles (Editorial, Linear Obsidian, Vercel Alabaster, Swiss Blueprint)
  parts.push(`<rect class="fc-shape" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="${strokeW}"${filterAttr}/>`);

  // Style-specific structural signature (anti-boxy differentiation!)
  if (t.nodeStyle === 'editorial' && type !== 'start' && type !== 'end' && type !== 'milestone') {
    const ruleColor = n.status === 'alert' ? st.dot : (type === 'decision' ? t.node.decisionStroke : t.node.topRuleColor);
    parts.push(`<line x1="${n.x + 1}" y1="${n.y + 1.2}" x2="${n.x + n.w - 1}" y2="${n.y + 1.2}" stroke="${ruleColor}" stroke-width="${t.node.topRuleWidth}"/>`);
  } else if (t.nodeStyle === 'swiss' && type !== 'start' && type !== 'end' && type !== 'milestone') {
    const barColor = n.status === 'alert' ? st.dot : (type === 'decision' ? '#C77700' : t.node.leftBarColor);
    parts.push(`<rect x="${n.x}" y="${n.y}" width="${t.node.leftBarWidth}" height="${n.h}" rx="1" fill="${barColor}"/>`);
  } else if (t.nodeStyle === 'obsidian' && t.node.topHighlight && type !== 'start' && type !== 'end') {
    parts.push(`<line x1="${n.x + rx}" y1="${n.y + 0.8}" x2="${n.x + n.w - rx}" y2="${n.y + 0.8}" stroke="${t.node.topHighlight}" stroke-width="1"/>`);
  }

  // Compact diamond glyph for decision / gateway nodes (tasteful semantic signal without ugly huge diamonds)
  if ((type === 'decision' || type === 'gateway') && t.nodeStyle !== 'transit') {
    const gx = n.x + n.w - 16, gy = n.y + 14;
    parts.push(`<polygon points="${gx},${gy - 5.5} ${gx + 5.5},${gy} ${gx},${gy + 5.5} ${gx - 5.5},${gy}" fill="none" stroke="${t.node.decisionStroke}" stroke-width="1.5"/>`);
  }

  // Content typography inside node
  const padX = t.nodeStyle === 'swiss' ? 16 : 14;
  if (type === 'start' || type === 'end') {
    const ly = n.sublabel ? n.y + 23 : n.cy + 4.5;
    parts.push(`<text x="${n.cx}" y="${ly}" text-anchor="middle" font-family="${t.fonts.sans}" font-size="12.5" font-weight="650" letter-spacing="0.02em" fill="${titleColor}">${escXml(n.label)}</text>`);
    if (n.sublabel) {
      parts.push(`<text x="${n.cx}" y="${ly + 16}" text-anchor="middle" font-family="${t.fonts.sans}" font-size="10.2" fill="${subColor}" opacity="0.78">${escXml(n.sublabel)}</text>`);
    }
  } else {
    const hasTopRow = Boolean(n.code || n.metric);
    const hasSub = Boolean(n.sublabel);
    const topY = n.y + 18;
    const titleY = hasTopRow ? (hasSub ? n.y + 42 : n.y + 44) : (hasSub ? n.y + 27 : n.cy + 4.5);

    if (n.code) {
      parts.push(`<text x="${n.x + padX}" y="${topY}" text-anchor="start" font-family="${t.fonts.mono}" font-size="9.5" font-weight="650" letter-spacing="0.07em" fill="${type === 'milestone' ? 'rgba(255,255,255,0.68)' : t.node.codeColor}">${escXml(n.code)}</text>`);
    }
    if (n.metric) {
      const mw = estimateTextWidth(n.metric, 10) + 18;
      const rightMargin = (type === 'decision' || type === 'gateway') ? 32 : 10;
      const mx = n.x + n.w - mw - rightMargin;
      const my = n.y + 8;
      parts.push(`<rect x="${mx}" y="${my}" width="${mw}" height="17" rx="${t.nodeStyle === 'swiss' ? 2 : 8.5}" fill="${st.bg}"/>`);
      parts.push(`<circle cx="${mx + 7}" cy="${my + 8.5}" r="2.6" fill="${st.dot}"/>`);
      parts.push(`<text x="${mx + 13}" y="${my + 12}" text-anchor="start" font-family="${t.fonts.mono}" font-size="10" font-weight="600" fill="${st.text}">${escXml(n.metric)}</text>`);
    }
    parts.push(`<text x="${n.x + padX}" y="${titleY}" text-anchor="start" font-family="${t.fonts.sans}" font-size="13.5" font-weight="650" fill="${titleColor}">${escXml(n.label)}</text>`);
    if (hasSub) {
      parts.push(`<text x="${n.x + padX}" y="${titleY + 18}" text-anchor="start" font-family="${t.fonts.sans}" font-size="11" fill="${subColor}" opacity="${type === 'milestone' ? '0.80' : '1'}">${escXml(n.sublabel)}</text>`);
    }
  }

  parts.push('</g>');
  return parts.join('');
}

export function renderFlowchartSvg(compiled) {
  const { meta, theme: t, canvas, lanes, zones, nodes, edges, junctionDots, jumpsByEdgeSeg } = compiled;
  const uid = `fc-${(meta.id || 'g').replace(/[^a-z0-9]/gi, '').slice(0, 10)}-${t.id.replace(/[^a-z0-9]/gi, '').slice(0, 8)}`;
  const svg = [];

  svg.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${canvas.width} ${canvas.height}" width="${canvas.width}" height="${canvas.height}" role="img" aria-label="${escXml(meta.title)}" class="fc-svg fc-theme-${escXml(t.id)}">`);

  // Defs: subtle canvas pattern, refined markers per edge role, optional soft shadow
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

  for (const [role, spec] of Object.entries(t.edge.roles)) {
    if (t.edge.arrowStyle === 'chevron') {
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
  if (meta.title) {
    const hx = canvas.pad;
    svg.push(`<g class="fc-header">`);
    if (meta.eyebrow) {
      svg.push(`<text x="${hx}" y="${canvas.pad + 10}" font-family="${t.fonts.mono}" font-size="10.5" font-weight="650" letter-spacing="0.12em" fill="${t.text.eyebrow}">${escXml(meta.eyebrow)}</text>`);
    }
    svg.push(`<text x="${hx}" y="${canvas.pad + 38}" font-family="${t.fonts.display}" font-size="24" font-weight="700" fill="${t.text.title}">${escXml(meta.title)}</text>`);
    if (meta.subtitle) {
      svg.push(`<text x="${hx}" y="${canvas.pad + 59}" font-family="${t.fonts.sans}" font-size="12.5" fill="${t.text.subtitle}">${escXml(meta.subtitle)}</text>`);
    }
    svg.push(`<line x1="${hx}" y1="${canvas.pad + 72}" x2="${canvas.width - canvas.pad}" y2="${canvas.pad + 72}" stroke="${t.lane.divider}" stroke-width="1"/>`);
    svg.push('</g>');
  }

  // Swimlanes (restrained monochrome alternating bands, never rainbow candy)
  if (lanes.length > 0) {
    svg.push('<g class="fc-lanes">');
    for (const l of lanes) {
      const bg = l.index % 2 === 0 ? t.lane.evenBg : t.lane.oddBg;
      svg.push(`<g data-lane-id="${escXml(l.id)}">`);
      svg.push(`<rect x="${l.x}" y="${l.y}" width="${l.w}" height="${l.h}" fill="${bg}"/>`);
      svg.push(`<rect x="${l.x}" y="${l.y}" width="${t.lane.headerWidth}" height="${l.h}" fill="${t.lane.headerBg}"/>`);
      svg.push(`<line x1="${l.x}" y1="${l.y}" x2="${l.x + l.w}" y2="${l.y}" stroke="${t.lane.divider}" stroke-width="1"/>`);
      svg.push(`<line x1="${l.x + t.lane.headerWidth}" y1="${l.y}" x2="${l.x + t.lane.headerWidth}" y2="${l.y + l.h}" stroke="${t.lane.divider}" stroke-width="1"/>`);
      svg.push(`<text x="${l.x + 14}" y="${l.y + l.h / 2 - 5}" font-family="${t.fonts.mono}" font-size="10" font-weight="700" letter-spacing="0.08em" fill="${t.lane.codeColor}">${escXml(l.code)}</text>`);
      svg.push(`<text x="${l.x + 14}" y="${l.y + l.h / 2 + 13}" font-family="${t.fonts.sans}" font-size="13" font-weight="650" fill="${t.lane.labelColor}">${escXml(l.label)}</text>`);
      svg.push('</g>');
    }
    const last = lanes[lanes.length - 1];
    svg.push(`<line x1="${last.x}" y1="${last.y + last.h}" x2="${last.x + last.w}" y2="${last.y + last.h}" stroke="${t.lane.divider}" stroke-width="1"/>`);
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
      svg.push(`<text x="${z.x + 20}" y="${z.y + 3.5}" font-family="${t.fonts.mono}" font-size="10" font-weight="650" letter-spacing="0.06em" fill="${t.zone.labelColor}">${escXml(z.label)}</text>`);
      svg.push('</g>');
    }
    svg.push('</g>');
  }

  // Edges (render secondary/return/async first, primary spine on top for clean visual hierarchy)
  const roleOrder = { async: 0, branch: 1, return: 2, handoff: 3, primary: 4 };
  const sortedEdges = [...edges].sort((a, b) => (roleOrder[a.role] ?? 1) - (roleOrder[b.role] ?? 1));
  svg.push('<g class="fc-edges">');
  for (const e of sortedEdges) {
    const spec = t.edge.roles[e.role] || t.edge.roles.primary;
    const d = buildOrthogonalPathD(e, t, jumpsByEdgeSeg);
    const dashAttr = spec.dash ? ` stroke-dasharray="${spec.dash}"` : '';
    const start = e.points[0];
    svg.push(`<g class="fc-edge fc-edge-${escXml(e.role)}" data-edge-id="${escXml(e.id)}" data-source="${escXml(e.source)}" data-target="${escXml(e.target)}" data-role="${escXml(e.role)}">`);
    svg.push(`<path class="fc-edge-path" d="${d}" fill="none" stroke="${spec.stroke}" stroke-width="${spec.width}" stroke-linecap="round" stroke-linejoin="round" stroke-opacity="${spec.opacity}"${dashAttr} marker-end="url(#${uid}-arr-${escXml(e.role)})"/>`);
    if (t.edge.originDot && start) {
      svg.push(`<circle cx="${start.x}" cy="${start.y}" r="2.6" fill="${t.canvas.bg}" stroke="${spec.stroke}" stroke-width="1.5"/>`);
    }
    svg.push('</g>');
  }
  // Visual bundle junction dots
  for (const dot of junctionDots) {
    const spec = t.edge.roles[dot.role] || t.edge.roles.primary;
    svg.push(`<circle cx="${dot.x}" cy="${dot.y}" r="3" fill="${spec.stroke}"/>`);
  }
  svg.push('</g>');

  // Nodes
  svg.push('<g class="fc-nodes">');
  for (const n of nodes) {
    svg.push(renderNodeSvg(n, t, uid));
  }
  svg.push('</g>');

  // Edge Labels (rendered on top with guaranteed canvas-matched halo pill)
  svg.push('<g class="fc-edge-labels">');
  for (const e of edges) {
    if (!e.label || !e.labelBox) continue;
    const b = e.labelBox;
    const spec = t.edge.roles[e.role] || t.edge.roles.primary;
    const labelColor = e.role === 'return' ? spec.stroke : t.edge.labelText;
    svg.push(`<g class="fc-edge-label" data-edge-id="${escXml(e.id)}">`);
    svg.push(`<rect x="${b.x}" y="${b.y}" width="${b.w}" height="${b.h}" rx="${t.nodeStyle === 'swiss' ? 2 : 10}" fill="${t.edge.labelBg}" stroke="${e.role === 'return' ? spec.stroke : t.edge.labelBorder}" stroke-width="0.9" stroke-opacity="${e.role === 'return' ? 0.55 : 0.95}"/>`);
    svg.push(`<text x="${b.cx}" y="${b.cy + 3.6}" text-anchor="middle" font-family="${t.fonts.sans}" font-size="10.2" font-weight="550" fill="${labelColor}">${escXml(e.label)}</text>`);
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
      svg.push(`<text x="${lx + 28}" y="${fy}" font-family="${t.fonts.sans}" font-size="10.5" fill="${t.text.muted}">${escXml(text)}</text>`);
      lx += 28 + estimateTextWidth(text, 10.5) + 22;
    }
    svg.push(`<text x="${canvas.width - canvas.pad}" y="${fy}" text-anchor="end" font-family="${t.fonts.mono}" font-size="10" fill="${t.text.muted}">STYLE · ${escXml(t.name.toUpperCase())}</text>`);
    svg.push('</g>');
  }

  svg.push('</svg>');
  return svg.join('');
}
