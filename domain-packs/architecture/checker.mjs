// Architecture Domain Semantic Checker — verifies imported ProcessIR topology integrity.

export function checkArchitectureIR(ir) {
  const blocking = [];
  const warnings = [];
  const nodes = Array.isArray(ir?.nodes) ? ir.nodes : [];
  const edges = Array.isArray(ir?.edges) ? ir.edges : [];

  if (nodes.length === 0) {
    blocking.push({ id: 'empty-topology', message: 'ProcessIR contains zero nodes.' });
    return { status: 'fail', blockingCount: 1, warningCount: 0, blocking, warnings };
  }

  const nodeIds = new Set(nodes.map((n) => n.id));
  const degree = new Map(nodes.map((n) => [n.id, 0]));
  const outEdges = new Map(nodes.map((n) => [n.id, []]));

  for (const e of edges) {
    if (!nodeIds.has(e.source) || !nodeIds.has(e.target)) {
      blocking.push({ id: 'dangling-edge', edgeId: e.id, message: `Edge "${e.id}" references unknown node (${e.source} -> ${e.target}).` });
      continue;
    }
    degree.set(e.source, (degree.get(e.source) || 0) + 1);
    degree.set(e.target, (degree.get(e.target) || 0) + 1);
    outEdges.get(e.source).push(e);
  }

  // Check orphan nodes
  const orphans = nodes.filter((n) => (degree.get(n.id) || 0) === 0).map((n) => n.id);
  if (orphans.length > 0 && nodes.length > 1) {
    blocking.push({ id: 'orphan-nodes', nodes: orphans, message: `Disconnected orphan node(s): ${orphans.join(', ')}` });
  }

  // Check unlabeled decision branches
  for (const n of nodes) {
    if (n.type === 'decision') {
      const outs = outEdges.get(n.id) || [];
      const unlabeled = outs.filter((e) => !e.label || !String(e.label).trim()).length;
      if (outs.length >= 2 && unlabeled > 0) {
        warnings.push({ id: 'unlabeled-decision-branch', nodeId: n.id, message: `Decision node "${n.label}" has ${unlabeled}/${outs.length} unlabeled outgoing branch(es).` });
      }
    }
  }

  // Check for undeclared cycles among non-return edges
  const nonReturnAdj = new Map(nodes.map((n) => [n.id, []]));
  for (const e of edges) {
    if (e.role !== 'return' && nodeIds.has(e.source) && nodeIds.has(e.target)) {
      nonReturnAdj.get(e.source).push(e.target);
    }
  }
  const state = new Map(nodes.map((n) => [n.id, 0]));
  let undeclaredCycle = false;
  function dfs(u) {
    state.set(u, 1);
    for (const v of nonReturnAdj.get(u) || []) {
      if (state.get(v) === 1) undeclaredCycle = true;
      else if (state.get(v) === 0) dfs(v);
    }
    state.set(u, 2);
  }
  for (const n of nodes) if (state.get(n.id) === 0) dfs(n.id);
  if (undeclaredCycle) {
    blocking.push({ id: 'undeclared-cycle', message: 'Graph contains a cycle without role="return"; tag return edges explicitly.' });
  }

  return {
    status: blocking.length === 0 ? 'pass' : 'fail',
    blockingCount: blocking.length,
    warningCount: warnings.length,
    blocking,
    warnings
  };
}
