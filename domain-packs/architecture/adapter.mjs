// Architecture & Process Format Converters: Mermaid flowchart, Graphviz DOT, OpenAPI 3.x -> ProcessIR JSON.
// Zero external dependencies; output compiles directly via flowchart-compiler.mjs.

const ALERT_LABEL_RE = /(reject|fail|error|abort|cancel|timeout|deny|block|drop|4\d\d|5\d\d|拒稿|驳回|失败|超时|终止|拦截|取消)/i;

function sanitizeId(raw, fallback) {
  const s = String(raw || '').trim().replace(/[^a-zA-Z0-9_-]/g, '_');
  return s || fallback;
}

function inferNodeType(rawShape, label, inDeg, outDeg) {
  if (rawShape === 'diamond' || (outDeg >= 2 && /[?？]|是否|校验|审批|判断|gate|check/i.test(label))) return 'decision';
  if (rawShape === 'stadium' || (inDeg === 0 && outDeg > 0)) return 'start';
  if (outDeg === 0 && inDeg > 0) return 'end';
  return 'step';
}

// Detect back-edges via DFS so imported loops are automatically tagged role="return"
function tagCyclesAndFinalize(meta, lanes, nodeMap, rawEdges) {
  const nodes = [...nodeMap.values()];
  const inDeg = new Map(nodes.map((n) => [n.id, 0]));
  const outDeg = new Map(nodes.map((n) => [n.id, 0]));
  const adj = new Map(nodes.map((n) => [n.id, []]));

  const edges = rawEdges.map((e, idx) => ({
    id: e.id || `e${idx + 1}`,
    source: e.source,
    target: e.target,
    role: e.role || 'primary',
    ...(e.label ? { label: e.label } : {})
  })).filter((e) => nodeMap.has(e.source) && nodeMap.has(e.target) && e.source !== e.target);

  for (const e of edges) {
    outDeg.set(e.source, (outDeg.get(e.source) || 0) + 1);
    inDeg.set(e.target, (inDeg.get(e.target) || 0) + 1);
    adj.get(e.source).push(e);
  }

  // DFS back-edge detection (0=unvisited, 1=visiting, 2=done)
  const color = new Map(nodes.map((n) => [n.id, 0]));
  const starts = nodes.filter((n) => (inDeg.get(n.id) || 0) === 0).concat(nodes);
  function dfs(u) {
    color.set(u, 1);
    for (const e of adj.get(u) || []) {
      const c = color.get(e.target);
      if (c === 1) {
        e.role = 'return';
      } else if (c === 0) {
        dfs(e.target);
      }
    }
    color.set(u, 2);
  }
  for (const n of starts) {
    if (color.get(n.id) === 0) dfs(n.id);
  }

  // Re-infer semantic node types & alert statuses
  const finalNodes = nodes.map((n) => {
    const idg = inDeg.get(n.id) || 0;
    const odg = outDeg.get(n.id) || 0;
    const type = inferNodeType(n._shape, n.label, idg, odg);
    const out = { id: n.id, label: n.label, type, ...(n.lane ? { lane: n.lane } : {}) };
    if (type === 'end' && ALERT_LABEL_RE.test(n.label)) out.status = 'alert';
    return out;
  });

  // Mark cross-lane non-return edges as handoff when lanes are present
  if (lanes.length > 0) {
    const laneByNode = new Map(finalNodes.map((n) => [n.id, n.lane]));
    for (const e of edges) {
      if (e.role === 'primary' && laneByNode.get(e.source) && laneByNode.get(e.target) && laneByNode.get(e.source) !== laneByNode.get(e.target)) {
        e.role = 'handoff';
      }
    }
  }

  return {
    meta: { title: meta.title || 'Imported Topology', direction: meta.direction || 'auto' },
    ...(lanes.length ? { lanes } : {}),
    nodes: finalNodes,
    edges
  };
}

function parseMermaidNodeToken(token, currentLane, nodeMap) {
  const t = token.trim();
  // Patterns: id([Label]), id{Label}, id[Label], id(Label), or bare id
  let m = /^([a-zA-Z0-9_-]+)\s*\(\[([^\]]+)\]\)$/.exec(t);
  let shape = 'rect', id = null, label = null;
  if (m) { id = m[1]; label = m[2].trim(); shape = 'stadium'; }
  else if ((m = /^([a-zA-Z0-9_-]+)\s*\{([^}]+)\}$/.exec(t))) { id = m[1]; label = m[2].trim(); shape = 'diamond'; }
  else if ((m = /^([a-zA-Z0-9_-]+)\s*\[([^\]]+)\]$/.exec(t))) { id = m[1]; label = m[2].trim(); shape = 'rect'; }
  else if ((m = /^([a-zA-Z0-9_-]+)\s*\(([^)]+)\)$/.exec(t))) { id = m[1]; label = m[2].trim(); shape = 'stadium'; }
  else if ((m = /^([a-zA-Z0-9_-]+)$/.exec(t))) { id = m[1]; label = m[1]; shape = 'bare'; }
  else return null;

  label = label.replace(/^["']|["']$/g, '');
  const existing = nodeMap.get(id);
  if (!existing) {
    nodeMap.set(id, { id, label, _shape: shape, ...(currentLane ? { lane: currentLane } : {}) });
  } else {
    if (existing._shape === 'bare' && shape !== 'bare') {
      existing.label = label;
      existing._shape = shape;
    }
    if (!existing.lane && currentLane) existing.lane = currentLane;
  }
  return id;
}

export function mermaidToProcessIR(mermaidText, { title = 'Mermaid Imported Flowchart' } = {}) {
  const lines = String(mermaidText || '').split(/\r?\n/);
  let direction = 'auto';
  const lanes = [];
  const laneIds = new Set();
  const laneStack = [];
  const nodeMap = new Map();
  const rawEdges = [];

  for (const rawLine of lines) {
    const line = rawLine.replace(/%%.*$/, '').trim();
    if (!line) continue;

    const header = /^(?:flowchart|graph)\s+(LR|RL|TD|TB|BT)\b/i.exec(line);
    if (header) {
      const dir = header[1].toUpperCase();
      direction = dir === 'LR' || dir === 'RL' ? 'right' : 'down';
      continue;
    }

    const sub = /^subgraph\s+([^\s\[]+)(?:\s*\[([^\]]+)\])?$/i.exec(line);
    if (sub) {
      const lid = sanitizeId(sub[1], `lane_${lanes.length + 1}`);
      const llabel = (sub[2] || sub[1]).replace(/^["']|["']$/g, '').trim();
      if (!laneIds.has(lid)) {
        laneIds.add(lid);
        lanes.push({ id: lid, label: llabel });
      }
      laneStack.push(lid);
      continue;
    }
    if (/^end$/i.test(line)) {
      laneStack.pop();
      continue;
    }

    const currentLane = laneStack.length ? laneStack[laneStack.length - 1] : null;
    // Match edge: A -->|label| B  OR  A -.->|label| B  OR  A -- label --> B  OR  A --> B
    const edgeMatch = /^(.+?)\s*(-->|-\.->|==>|---\s*|--\s+([^->]+?)\s+-->)\s*(?:\|([^|]+)\|\s*)?(.+)$/.exec(line);
    if (edgeMatch) {
      const lhs = edgeMatch[1].trim();
      const op = edgeMatch[2].trim();
      const inlineLabel = (edgeMatch[3] || edgeMatch[4] || '').trim().replace(/^["']|["']$/g, '');
      const rhs = edgeMatch[5].trim();
      const src = parseMermaidNodeToken(lhs, currentLane, nodeMap);
      const tgt = parseMermaidNodeToken(rhs, currentLane, nodeMap);
      if (src && tgt) {
        const role = op.startsWith('-.') ? 'async' : (inlineLabel ? 'branch' : 'primary');
        rawEdges.push({ source: src, target: tgt, role, ...(inlineLabel ? { label: inlineLabel } : {}) });
      }
      continue;
    }

    // Standalone node declaration inside subgraph
    parseMermaidNodeToken(line, currentLane, nodeMap);
  }

  return tagCyclesAndFinalize({ title, direction }, lanes, nodeMap, rawEdges);
}

export function dotToProcessIR(dotText, { title = 'DOT Imported Graph' } = {}) {
  const lines = String(dotText || '').split(/\r?\n/);
  let direction = 'auto';
  const lanes = [];
  const laneIds = new Set();
  const laneStack = [];
  const nodeMap = new Map();
  const rawEdges = [];

  for (const rawLine of lines) {
    const line = rawLine.replace(/\/\/.*$/, '').trim().replace(/;$/, '').trim();
    if (!line || /^(?:di)?graph\b/i.test(line)) continue;
    if (/rankdir\s*=\s*LR/i.test(line)) { direction = 'right'; continue; }
    if (/rankdir\s*=\s*TB/i.test(line)) { direction = 'down'; continue; }

    const sub = /^subgraph\s+(?:cluster_)?([a-zA-Z0-9_-]+)\s*\{?/i.exec(line);
    if (sub) {
      const lid = sanitizeId(sub[1], `lane_${lanes.length + 1}`);
      if (!laneIds.has(lid)) {
        laneIds.add(lid);
        lanes.push({ id: lid, label: sub[1] });
      }
      laneStack.push(lid);
      continue;
    }
    if (line === '}') { laneStack.pop(); continue; }

    const currentLane = laneStack.length ? laneStack[laneStack.length - 1] : null;
    const laneLabel = /^label\s*=\s*"([^"]+)"$/i.exec(line);
    if (laneLabel && currentLane) {
      const lane = lanes.find((l) => l.id === currentLane);
      if (lane) lane.label = laneLabel[1];
      continue;
    }

    const edgeMatch = /^"?([a-zA-Z0-9_-]+)"?\s*->\s*"?([a-zA-Z0-9_-]+)"?(?:\s*\[([^\]]+)\])?$/.exec(line);
    if (edgeMatch) {
      const src = edgeMatch[1], tgt = edgeMatch[2], attrs = edgeMatch[3] || '';
      if (!nodeMap.has(src)) nodeMap.set(src, { id: src, label: src, _shape: 'bare', ...(currentLane ? { lane: currentLane } : {}) });
      if (!nodeMap.has(tgt)) nodeMap.set(tgt, { id: tgt, label: tgt, _shape: 'bare', ...(currentLane ? { lane: currentLane } : {}) });
      const lbl = /label\s*=\s*"([^"]+)"/i.exec(attrs)?.[1] || '';
      const dashed = /style\s*=\s*"?dashed"?/i.test(attrs);
      rawEdges.push({ source: src, target: tgt, role: dashed ? 'async' : (lbl ? 'branch' : 'primary'), ...(lbl ? { label: lbl } : {}) });
      continue;
    }

    const nodeMatch = /^"?([a-zA-Z0-9_-]+)"?\s*\[([^\]]+)\]$/.exec(line);
    if (nodeMatch) {
      const id = nodeMatch[1], attrs = nodeMatch[2];
      const lbl = /label\s*=\s*"([^"]+)"/i.exec(attrs)?.[1] || id;
      const shape = /shape\s*=\s*"?diamond"?/i.test(attrs) ? 'diamond' : 'rect';
      nodeMap.set(id, { id, label: lbl, _shape: shape, ...(currentLane ? { lane: currentLane } : {}) });
    }
  }

  return tagCyclesAndFinalize({ title, direction }, lanes, nodeMap, rawEdges);
}

export function openApiToProcessIR(specObj, { title = null } = {}) {
  if (!specObj || typeof specObj !== 'object' || !specObj.paths) {
    throw new Error('Invalid OpenAPI 3.x object: missing "paths"');
  }
  const apiTitle = title || specObj.info?.title || 'OpenAPI Service Topology';
  const lanes = [{ id: 'client', label: 'Client / Gateway' }];
  const laneIds = new Set(['client']);
  const nodeMap = new Map();
  const rawEdges = [];

  nodeMap.set('gateway', { id: 'gateway', label: 'API Gateway', _shape: 'stadium', lane: 'client' });

  let opIdx = 0;
  for (const [pathStr, methods] of Object.entries(specObj.paths)) {
    for (const [method, op] of Object.entries(methods || {})) {
      if (!/^(get|post|put|patch|delete)$/i.test(method)) continue;
      opIdx++;
      const tag = (Array.isArray(op.tags) && op.tags[0]) || 'Default Service';
      const lid = sanitizeId(tag.toLowerCase(), `svc_${lanes.length}`);
      if (!laneIds.has(lid)) {
        laneIds.add(lid);
        lanes.push({ id: lid, label: tag });
      }
      const nid = sanitizeId(op.operationId || `${method}_${opIdx}`, `op_${opIdx}`);
      const label = `${method.toUpperCase()} ${pathStr}`;
      nodeMap.set(nid, { id: nid, label, _shape: 'rect', lane: lid });
      rawEdges.push({ source: 'gateway', target: nid, role: 'handoff' });

      // Connect explicit error responses (4xx/5xx) as alert end states
      const responses = op.responses || {};
      const errCodes = Object.keys(responses).filter((c) => /^[45]\d\d$/.test(c));
      if (errCodes.length) {
        const errId = `${nid}_err`;
        nodeMap.set(errId, { id: errId, label: `${errCodes.join('/')} Error`, _shape: 'rect', lane: lid });
        rawEdges.push({ source: nid, target: errId, role: 'branch', label: errCodes[0] });
      }
    }
  }

  return tagCyclesAndFinalize({ title: apiTitle, direction: 'auto' }, lanes, nodeMap, rawEdges);
}
