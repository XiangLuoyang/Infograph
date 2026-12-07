import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileFlowchart, validateProcessIR, buildFlowchartThemesFromWorlds } from './flowchart-compiler.mjs';
import { renderFlowchartHtml } from './flowchart-shell.mjs';

const dir = dirname(fileURLToPath(import.meta.url));
const themes = JSON.parse(await readFile(resolve(dir, 'flowchart-themes.json'), 'utf8')).themes;
const reportThemePack = JSON.parse(await readFile(resolve(dir, 'report-themes.json'), 'utf8'));
const unifiedThemes = buildFlowchartThemesFromWorlds(reportThemePack, themes);
const presets = JSON.parse(await readFile(resolve(dir, 'flowchart-presets.json'), 'utf8')).presets;

// 1. Validation rejects malformed inputs cleanly
assert.equal(validateProcessIR(null).ok, false);
assert.equal(validateProcessIR({ nodes: [], edges: [] }).ok, false);
assert.equal(
  validateProcessIR({
    nodes: [{ id: 'a', label: 'A' }],
    edges: [{ id: 'e1', source: 'a', target: 'missing' }]
  }).ok,
  false
);
assert.equal(
  validateProcessIR({
    lanes: ['L1'],
    nodes: [{ id: 'a', label: 'A' }],
    edges: []
  }).ok,
  false
);

// 2. Compile & hard-audit every preset across all 5 curated themes (20 full compilations)
const themeIds = Object.keys(themes);
const presetIds = Object.keys(presets);
assert.equal(themeIds.length, 5, 'expected 5 curated themes');
assert.equal(presetIds.length, 4, 'expected 4 presets');

let compiledCount = 0;
for (const pid of presetIds) {
  for (const tid of themeIds) {
    const res = compileFlowchart(presets[pid], { theme: tid, themes });
    compiledCount++;
    assert.equal(res.audit.hardPass, true, `${pid} x ${tid} failed hard gates: ${res.audit.hardFailures.join(', ')}`);
    assert.equal(res.audit.metrics.nodeOverlaps, 0, `${pid} x ${tid} had node overlaps`);
    assert.equal(res.audit.metrics.edgeNodePiercings, 0, `${pid} x ${tid} had edge-node piercings`);
    assert.equal(res.audit.metrics.labelNodeOverlaps, 0, `${pid} x ${tid} had label-node overlaps`);
    assert.equal(res.audit.metrics.labelLabelOverlaps, 0, `${pid} x ${tid} had label-label overlaps`);
    assert.equal(res.audit.metrics.viewBoxOverflow, false, `${pid} x ${tid} overflowed viewBox`);
    assert.equal(res.audit.metrics.perimeterReturnCompliant, true, `${pid} x ${tid} return loop not on perimeter`);
    assert.ok(res.audit.tasteScore >= 85, `${pid} x ${tid} taste score too low: ${res.audit.tasteScore}`);
    assert.ok(res.svg.startsWith('<svg ') && res.svg.endsWith('</svg>'), `${pid} x ${tid} invalid SVG envelope`);
    assert.ok(res.svg.includes(`fc-theme-${tid}`), `${pid} x ${tid} missing theme class`);
  }
}

// 3. Undeclared cycle is flagged as hard failure without crashing layout
const cyclicIR = {
  meta: { id: 'cycle-test', title: 'Cycle Test' },
  nodes: [
    { id: 'n1', type: 'start', label: 'Start' },
    { id: 'n2', type: 'step', label: 'Step A' },
    { id: 'n3', type: 'step', label: 'Step B' }
  ],
  edges: [
    { id: 'e1', source: 'n1', target: 'n2', role: 'primary' },
    { id: 'e2', source: 'n2', target: 'n3', role: 'primary' },
    { id: 'e3', source: 'n3', target: 'n2', role: 'primary' }
  ]
};
const cyclicRes = compileFlowchart(cyclicIR, { theme: 'swiss-blueprint', themes });
assert.equal(cyclicRes.audit.hardPass, false);
assert.equal(cyclicRes.audit.metrics.undeclaredCycles, 1);

// 4. Anti-uniform-box taste check penalizes all-identical node types
const boxyIR = {
  meta: { id: 'boxy-test', title: 'All Boxy' },
  nodes: [
    { id: 'b1', type: 'step', label: 'One' },
    { id: 'b2', type: 'step', label: 'Two' },
    { id: 'b3', type: 'step', label: 'Three' },
    { id: 'b4', type: 'step', label: 'Four' }
  ],
  edges: [
    { id: 'be1', source: 'b1', target: 'b2', role: 'primary' },
    { id: 'be2', source: 'b2', target: 'b3', role: 'primary' },
    { id: 'be3', source: 'b3', target: 'b4', role: 'primary' }
  ]
};
const boxyRes = compileFlowchart(boxyIR, { theme: 'vercel-alabaster', themes });
assert.equal(boxyRes.audit.hardPass, true);
assert.ok(boxyRes.audit.critique.some(c => c.includes('Anti-Slop')), 'expected anti-slop uniform-box advisory');

// 5. All 10 unified Iconic Visual Worlds compile cleanly via buildFlowchartThemesFromWorlds
const worldIds = Object.keys(reportThemePack.themes);
assert.equal(worldIds.length, 10, 'expected 10 unified visual worlds');
for (const wid of worldIds) {
  const res = compileFlowchart(presets['channel-governance'], { theme: wid, themes: unifiedThemes });
  assert.equal(res.audit.hardPass, true, `visual world ${wid} failed hard gates: ${res.audit.hardFailures.join(', ')}`);
  assert.equal(res.audit.metrics.nodeOverlaps, 0, `visual world ${wid} had node overlaps`);
  assert.equal(res.audit.metrics.edgeNodePiercings, 0, `visual world ${wid} had edge piercings`);
  assert.ok(res.audit.tasteScore >= 85, `visual world ${wid} taste score too low: ${res.audit.tasteScore}`);
  assert.ok(res.svg.includes(`fc-theme-${wid}`), `visual world ${wid} missing SVG class`);
}

// 6. Vertical swimlane layout (direction: DOWN), embed mode (no header/legend), transit decision polygon silhouette, and AUTO direction
for (const pid of presetIds) {
  const downRes = compileFlowchart(presets[pid], { theme: 'beck-transit', themes: unifiedThemes, direction: 'DOWN' });
  assert.equal(downRes.canvas.direction, 'DOWN', `${pid} should resolve to DOWN`);
  assert.equal(downRes.audit.hardPass, true, `${pid} DOWN failed hard gates: ${downRes.audit.hardFailures.join(', ')}`);
  assert.equal(downRes.audit.metrics.nodeOverlaps, 0, `${pid} DOWN had node overlaps`);
  assert.equal(downRes.audit.metrics.edgeNodePiercings, 0, `${pid} DOWN had edge piercings`);
  assert.equal(downRes.audit.metrics.labelNodeOverlaps, 0, `${pid} DOWN had label-node overlaps`);
  assert.equal(downRes.audit.metrics.labelLabelOverlaps, 0, `${pid} DOWN had label-label overlaps`);
  assert.equal(downRes.audit.metrics.viewBoxOverflow, false, `${pid} DOWN overflowed viewBox`);
  assert.equal(downRes.audit.metrics.perimeterReturnCompliant, true, `${pid} DOWN return loop not on perimeter`);
  if (presets[pid].nodes.some(n => n.type === 'decision' || n.type === 'gateway')) {
    assert.ok(downRes.svg.includes('<polygon class="fc-shape"'), `${pid} beck-transit decision should use chamfered polygon silhouette`);
  }
}

const embedRes = compileFlowchart(presets['channel-governance'], { theme: 'beck-transit', themes: unifiedThemes, embed: true });
assert.equal(embedRes.svg.includes('class="fc-header"'), false, 'embed mode must omit fc-header');
assert.equal(embedRes.svg.includes('class="fc-legend"'), false, 'embed mode must omit fc-legend');

// 7. AUTO direction switches long cross-functional flows to DOWN & detects ultra-wide ribbon warnings when forced RIGHT
const longFlowIR = {
  meta: { id: 'long-flow', title: 'Long Cross-Functional Flow', direction: 'AUTO' },
  lanes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }, { id: 'c', label: 'C' }, { id: 'd', label: 'D' }],
  nodes: Array.from({ length: 10 }, (_, i) => ({
    id: `n${i}`,
    type: i === 0 ? 'start' : (i === 9 ? 'end' : (i % 3 === 0 ? 'decision' : 'step')),
    lane: ['a', 'b', 'c', 'd'][i % 4],
    stage: i,
    label: `阶段节点 ${i}`
  })),
  edges: [
    ...Array.from({ length: 9 }, (_, i) => ({ id: `e${i}`, source: `n${i}`, target: `n${i + 1}`, role: i % 3 === 0 ? 'branch' : 'primary', label: i % 3 === 0 ? '分支条件' : undefined })),
    { id: 'eret', source: 'n7', target: 'n2', role: 'return', label: '回退重试' }
  ]
};
const autoRes = compileFlowchart(longFlowIR, { theme: 'beck-transit', themes: unifiedThemes });
assert.equal(autoRes.canvas.direction, 'DOWN', 'AUTO should choose DOWN for 10-stage 4-lane flow');
assert.equal(autoRes.audit.hardPass, true, `longFlow AUTO failed: ${autoRes.audit.hardFailures.join(', ')}`);
assert.equal(autoRes.audit.metrics.driftedDecisionLabels, 0, 'decision labels should stay anchored near source gate');

const forcedRightRes = compileFlowchart(longFlowIR, { theme: 'beck-transit', themes: unifiedThemes, direction: 'RIGHT' });
assert.ok(forcedRightRes.audit.warnings.some(w => w.startsWith('ultra-wide-canvas')), 'forced wide RIGHT flow should emit ultra-wide-canvas warning');

// 8. Single-source-of-truth interactive HTML shell generation (auto counts, no duplicate legend, mobile step-flow)
const htmlOut = renderFlowchartHtml(longFlowIR, { theme: 'beck-transit', themes: unifiedThemes, direction: 'AUTO' });
const embeddedSvgMatch = htmlOut.match(/<svg id="flow-svg"[\s\S]*?<\/svg>/);
assert.ok(embeddedSvgMatch, 'HTML shell missing embedded flow-svg');
assert.ok(htmlOut.includes('id="step-flow"'), 'HTML shell missing mobile step-flow view');
assert.equal(embeddedSvgMatch[0].includes('class="fc-legend"'), false, 'HTML shell embedded SVG must not duplicate legend');
assert.ok(htmlOut.includes('4 / 2'), 'HTML shell should auto-compute exact roles/gates (4 roles / 2 decisions)');

// 9. Strict XML safety (no broken double-quote font-family attributes) & no duplicate jump arcs on shared stems
for (const wid of worldIds) {
  const res = compileFlowchart(presets['channel-governance'], { theme: wid, themes: unifiedThemes, direction: 'DOWN' });
  assert.equal(/font-family="[^"]*"[^>\s]/.test(res.svg), false, `${wid} SVG has malformed double-quoted font-family attribute`);
  assert.equal(/font-family=""/.test(res.svg), false, `${wid} SVG has empty double-quote font-family`);
}
const jumpCheckRes = compileFlowchart(longFlowIR, { theme: 'beck-transit', themes: unifiedThemes, direction: 'DOWN' });
for (const m of jumpCheckRes.svg.matchAll(/d="([^"]+)"/g)) {
  const arcs = [...m[1].matchAll(/L\s+([\d.]+)\s+([\d.]+)\s+A\s+[\d.]+\s+[\d.]+\s+0\s+0\s+[01]\s+([\d.]+)\s+([\d.]+)/g)];
  const seen = new Set();
  for (const a of arcs) {
    const k = `${a[1]},${a[2]}->${a[3]},${a[4]}`;
    assert.equal(seen.has(k), false, `duplicate jump arc detected in path: ${k}`);
    seen.add(k);
  }
}

// 10. Distinct per-world materiality + all 4 layout spines + alert-end differentiation
const alertEndIR = {
  meta: { id: 'alert-end-test', title: 'Alert End Test', direction: 'DOWN' },
  lanes: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }],
  nodes: [
    { id: 's', type: 'start', lane: 'a', stage: 0, label: '开始' },
    { id: 'd', type: 'decision', lane: 'b', stage: 1, label: '是否合规' },
    { id: 'ok', type: 'end', lane: 'b', stage: 2, label: '通过闭环', status: 'done' },
    { id: 'bad', type: 'end', lane: 'a', stage: 2, label: '驳回终止', status: 'alert' }
  ],
  edges: [
    { id: 'e1', source: 's', target: 'd', role: 'primary' },
    { id: 'e2', source: 'd', target: 'ok', role: 'primary', label: '通过' },
    { id: 'e3', source: 'd', target: 'bad', role: 'branch', label: '驳回' }
  ]
};
const alertCompiled = compileFlowchart(alertEndIR, { theme: 'swiss-blueprint', themes: unifiedThemes });
assert.ok(alertCompiled.svg.includes('data-node-id="bad"') && alertCompiled.svg.includes('fill="#D12C2C"'), 'alert end node must use alert red fill rather than positive/navy endFill');

const spineChecks = [
  { theme: 'ft-editorial', expectedLayout: 'editorial-scroll', expectedBg: '#F5E1CE', marker: 'editorial-masthead' },
  { theme: 'feltron-nocturne', expectedLayout: 'cockpit-stage', expectedBg: '#07090C', marker: 'cockpit-workspace' },
  { theme: 'braun-instrument', expectedLayout: 'sidebar-inspector', expectedBg: '#DFDDD5', marker: 'split-layout' },
  { theme: 'swiss-blueprint', expectedLayout: 'dossier-grid', expectedBg: '#E1E9F2', marker: 'dossier-head' }
];
for (const sc of spineChecks) {
  const pageHtml = renderFlowchartHtml(alertEndIR, { theme: sc.theme, themes: unifiedThemes, layout: 'auto' });
  assert.ok(pageHtml.includes(`data-layout="${sc.expectedLayout}"`), `${sc.theme} should default to layout ${sc.expectedLayout}`);
  assert.ok(pageHtml.includes(`--page: ${sc.expectedBg}`), `${sc.theme} should use authentic world pageBg ${sc.expectedBg}`);
  assert.ok(pageHtml.includes(sc.marker), `${sc.theme} missing distinct spine container ${sc.marker}`);
  assert.ok(pageHtml.includes('驳回 / 终止'), `${sc.theme} legend should show alert end swatch when alert end exists`);
}

// 11. Multi-grammar SVG engine: 6 distinct node grammars, 4 connectors, 5 swimlane styles, and strict XML validity
const grammarExpectations = [
  { theme: 'ft-editorial', grammar: 'editorial', conn: 'curved', lane: 'hairline', svgHas: 'C ' },
  { theme: 'beck-transit', grammar: 'transit', conn: 'rail', lane: 'track', svgHas: 'fc-lane-track' },
  { theme: 'swiss-blueprint', grammar: 'swiss', conn: 'orthogonal', lane: 'blueprint', svgHas: 'fc-stage-ruler' },
  { theme: 'braun-instrument', grammar: 'instrument', conn: 'orthogonal', lane: 'channel', svgHas: 'fc-style-instrument' },
  { theme: 'feltron-nocturne', grammar: 'obsidian', conn: 'chamfer', lane: 'channel', svgHas: '-glow' },
  { theme: 'data-humanism', grammar: 'sketch', conn: 'curved', lane: 'organic', svgHas: 'fc-style-sketch' }
];
for (const ge of grammarExpectations) {
  const res = compileFlowchart(alertEndIR, { theme: ge.theme, themes: unifiedThemes, direction: 'DOWN' });
  assert.equal(res.audit.hardPass, true, `${ge.theme} grammar failed hard gates: ${res.audit.hardFailures.join(', ')}`);
  assert.equal(res.grammar.nodeStyle, ge.grammar, `${ge.theme} expected nodeStyle ${ge.grammar}`);
  assert.equal(res.grammar.connectorStyle, ge.conn, `${ge.theme} expected connectorStyle ${ge.conn}`);
  assert.equal(res.grammar.laneStyle, ge.lane, `${ge.theme} expected laneStyle ${ge.lane}`);
  assert.ok(res.svg.includes(ge.svgHas), `${ge.theme} SVG missing expected signature ${ge.svgHas}`);
}
// Explicit connector override works cleanly
const curvedOverride = compileFlowchart(presets['channel-governance'], { theme: 'swiss-blueprint', themes: unifiedThemes, connector: 'curved' });
assert.equal(curvedOverride.grammar.connectorStyle, 'curved');
assert.ok(curvedOverride.svg.includes('fc-conn-curved'));

// 12. Unified fan-out shared stems + same-role collector fan-in buses (DOWN & RIGHT, all 4 connectors)
const busTestIR = {
  meta: { id: 'bus-merge-regression', title: 'Fan-Out & Same-Role Collector Bus Test' },
  lanes: [
    { id: 'u', code: 'L1', label: 'Client' },
    { id: 's', code: 'L2', label: 'Service' },
    { id: 'd', code: 'L3', label: 'Audit' }
  ],
  nodes: [
    { id: 'n0', lane: 'u', type: 'start', label: 'Start' },
    { id: 'n1', lane: 'u', type: 'decision', label: 'Route Gate' },
    { id: 'n2', lane: 'u', type: 'step', label: 'Path A' },
    { id: 'n3', lane: 's', type: 'step', label: 'Path B' },
    { id: 'n4', lane: 'd', type: 'step', label: 'Path C' },
    { id: 'n5', lane: 's', type: 'step', label: 'Merge Primary' },
    { id: 'n6', lane: 'd', type: 'step', label: 'Async Logger' },
    { id: 'n7', lane: 's', type: 'end', label: 'Done' }
  ],
  edges: [
    { id: 'e0', source: 'n0', target: 'n1', role: 'primary' },
    { id: 'e1', source: 'n1', target: 'n2', role: 'primary', label: 'A' },
    { id: 'e2', source: 'n1', target: 'n3', role: 'primary', label: 'B' },
    { id: 'e3', source: 'n1', target: 'n4', role: 'branch', label: 'C' },
    { id: 'e4', source: 'n1', target: 'n6', role: 'async', label: 'log' },
    { id: 'e5', source: 'n2', target: 'n5', role: 'primary' },
    { id: 'e6', source: 'n3', target: 'n5', role: 'primary' },
    { id: 'e7', source: 'n4', target: 'n5', role: 'handoff' },
    { id: 'e8', source: 'n2', target: 'n6', role: 'async' },
    { id: 'e9', source: 'n3', target: 'n6', role: 'async' },
    { id: 'e10', source: 'n5', target: 'n7', role: 'primary' },
    { id: 'e11', source: 'n6', target: 'n7', role: 'async' }
  ]
};

for (const dir of ['DOWN', 'RIGHT']) {
  for (const conn of ['orthogonal', 'chamfer', 'curved', 'rail']) {
    const res = compileFlowchart(busTestIR, { theme: 'beck-transit', themes: unifiedThemes, direction: dir, connector: conn });
    assert.equal(res.audit.hardPass, true, `bus ${dir}/${conn} failed: ${res.audit.hardFailures.join(', ')}`);

    // Unified fan-out: all 4 outgoing edges from n1 (3 adjacent + 1 multi-stage e4) exit from one center port
    const n1 = res.nodes.find(n => n.id === 'n1');
    const n1Outs = res.edges.filter(e => e.source === 'n1');
    assert.equal(n1Outs.length, 4);
    for (const oe of n1Outs) {
      assert.equal(oe.bundledStemKey, 'src:n1', `bus ${dir}/${conn} edge ${oe.id} should share fan-out stem`);
      if (dir === 'DOWN') assert.equal(oe.points[0].x, n1.cx, `bus DOWN/${conn} edge ${oe.id} should exit from n1.cx`);
      else assert.equal(oe.points[0].y, n1.cy, `bus RIGHT/${conn} edge ${oe.id} should exit from n1.cy`);
    }

    // Same-role collector fan-in: n5 merges e5+e6 (primary) while keeping e7 (handoff) separate; n6 merges e4+e8+e9 (async)
    assert.equal(res.collectors.length, 2, `bus ${dir}/${conn} should create 2 same-role collectors`);
    const primaryCol = res.collectors.find(c => c.targetId === 'n5' && c.role === 'primary');
    const asyncCol = res.collectors.find(c => c.targetId === 'n6' && c.role === 'async');
    assert.ok(primaryCol && primaryCol.edgeIds.length === 2, `bus ${dir}/${conn} missing n5 primary collector`);
    assert.ok(asyncCol && asyncCol.edgeIds.length === 3, `bus ${dir}/${conn} missing n6 async collector`);

    // Mixed-role separation on n5: e7 (handoff) must NOT be in primary collector and must enter at a distinct port
    const e7 = res.edges.find(e => e.id === 'e7');
    assert.equal(e7.collectorGroupKey, null, `bus ${dir}/${conn} handoff edge e7 must stay separate from primary collector`);
    const e7End = e7.points[e7.points.length - 1];
    if (dir === 'DOWN') assert.notEqual(e7End.x, primaryCol.portX, `bus DOWN/${conn} handoff port should differ from primary collector port`);
    else assert.notEqual(e7End.y, primaryCol.portY, `bus RIGHT/${conn} handoff port should differ from primary collector port`);

    // Member edges inside a collector must NOT emit individual marker-end arrowheads; collector emits exactly 1 arrowhead
    const e8GroupMatch = res.svg.match(/<g class="fc-edge fc-edge-async" data-edge-id="e8"[\s\S]*?<\/g>/);
    assert.ok(e8GroupMatch && !e8GroupMatch[0].includes('marker-end='), `bus ${dir}/${conn} collector member e8 must omit marker-end`);
    const asyncColMatch = res.svg.match(/<g class="fc-collector fc-edge-async" data-collector-key="in:n6:async"[\s\S]*?<\/g>/);
    assert.ok(asyncColMatch, `bus ${dir}/${conn} missing rendered async collector group`);
    const colArrows = asyncColMatch[0].match(/marker-end=/g) || [];
    assert.equal(colArrows.length, 1, `bus ${dir}/${conn} async collector should emit exactly 1 arrowhead`);
  }
}

const busHtml = renderFlowchartHtml(busTestIR, { theme: 'beck-transit', themes: unifiedThemes, direction: 'DOWN' });
assert.ok(busHtml.includes('data-collector-edges='), 'HTML shell should preserve collector data attributes');
assert.ok(busHtml.includes('.fc-collector.is-related'), 'HTML shell CSS should support collector highlight states');

// 13. Wrapped & Multi-Act Horizontal Swimlanes (RIGHT-WRAP): auto-wrap + explicit ir.phases + cross-band collector + return loop
const longHorizIR = {
  meta: { id: 'wrapped-multi-act-test', title: 'Wrapped Multi-Act Horizontal Swimlane Test' },
  lanes: [
    { id: 'u', code: 'L1', label: 'Applicant' },
    { id: 's', code: 'L2', label: 'System' },
    { id: 'r', code: 'L3', label: 'Reviewer' },
    { id: 'f', code: 'L4', label: 'Finance' }
  ],
  nodes: [
    { id: 'n0', lane: 'u', stage: 0, type: 'start', label: 'Submit' },
    { id: 'n1', lane: 's', stage: 1, type: 'decision', label: 'Validate' },
    { id: 'n2', lane: 's', stage: 2, type: 'step', label: 'Auto Path' },
    { id: 'n3', lane: 'r', stage: 2, type: 'step', label: 'Manual Path' },
    { id: 'n4', lane: 'r', stage: 3, type: 'decision', label: 'Docs Complete' },
    { id: 'n5', lane: 'u', stage: 4, type: 'step', label: 'Resubmit Docs' },
    { id: 'n6', lane: 'r', stage: 5, type: 'step', label: 'Approve' },
    { id: 'n7', lane: 'f', stage: 6, type: 'step', label: 'Payout' },
    { id: 'n8', lane: 's', stage: 7, type: 'step', label: 'Notify' },
    { id: 'n9', lane: 's', stage: 8, type: 'end', status: 'done', label: 'Closed' }
  ],
  edges: [
    { id: 'e0', source: 'n0', target: 'n1', role: 'primary' },
    { id: 'e1', source: 'n1', target: 'n2', role: 'primary', label: 'Fast' },
    { id: 'e2', source: 'n1', target: 'n3', role: 'branch', label: 'Manual' },
    { id: 'e3', source: 'n3', target: 'n4', role: 'primary' },
    { id: 'e4', source: 'n4', target: 'n5', role: 'branch', label: 'Missing' },
    { id: 'e5', source: 'n5', target: 'n4', role: 'return', label: 'Re-check' },
    { id: 'e6', source: 'n4', target: 'n6', role: 'primary', label: 'OK' },
    { id: 'e7', source: 'n2', target: 'n7', role: 'primary' },
    { id: 'e8', source: 'n6', target: 'n7', role: 'primary' },
    { id: 'e9', source: 'n7', target: 'n8', role: 'async' },
    { id: 'e10', source: 'n2', target: 'n8', role: 'async' },
    { id: 'e11', source: 'n8', target: 'n9', role: 'primary' }
  ]
};

// Auto-wrapped into balanced horizontal acts
const autoWrap = compileFlowchart(longHorizIR, { theme: 'swiss-blueprint', themes: unifiedThemes, direction: 'RIGHT-WRAP', maxStagesPerBand: 4 });
assert.equal(autoWrap.canvas.direction, 'RIGHT-WRAP');
assert.equal(autoWrap.audit.hardPass, true, `auto RIGHT-WRAP failed: ${autoWrap.audit.hardFailures.join(', ')}`);
assert.ok(autoWrap.bands.length >= 2, `auto RIGHT-WRAP should create >= 2 horizontal bands (got ${autoWrap.bands.length})`);
assert.ok(autoWrap.svg.includes('class="fc-bands"'), 'RIGHT-WRAP SVG should render .fc-bands');
assert.equal(autoWrap.audit.metrics.perimeterReturnCompliant, true, 'RIGHT-WRAP return loop should be perimeter compliant');
assert.ok(autoWrap.collectors.length >= 2, 'RIGHT-WRAP should preserve cross-band same-role collector buses');

// Explicit named Acts via ir.phases
const multiActIR = {
  ...longHorizIR,
  phases: [
    { code: 'ACT 01', label: 'Intake & Validation', fromStage: 0, toStage: 2 },
    { code: 'ACT 02', label: 'Review & Supplement', fromStage: 3, toStage: 5 },
    { code: 'ACT 03', label: 'Payout & Close', fromStage: 6, toStage: 8 }
  ]
};
const namedActs = compileFlowchart(multiActIR, { theme: 'beck-transit', themes: unifiedThemes, direction: 'ACTS', compact: true });
assert.equal(namedActs.canvas.direction, 'RIGHT-WRAP');
assert.equal(namedActs.bands.length, 3, 'explicit 3 phases should produce 3 named Acts');
assert.equal(namedActs.audit.hardPass, true, `named multi-act failed: ${namedActs.audit.hardFailures.join(', ')}`);
assert.ok(namedActs.svg.includes('Intake &amp; Validation') && namedActs.svg.includes('Payout &amp; Close'), 'named Act titles must render in SVG');

const wrapHtml = renderFlowchartHtml(multiActIR, { theme: 'beck-transit', themes: unifiedThemes, direction: 'RIGHT-WRAP', compact: true });
assert.ok(wrapHtml.includes('3 ACTS'), 'HTML shell KPI should reflect multi-act band count');

console.log(`flowchart-compiler tests passed (${compiledCount} legacy + ${worldIds.length} unified visual-world builds + 6 SVG grammars + 4 connectors + 4 layout spines + unified fan-out/fan-in buses + RIGHT-WRAP multi-act + XML-safety + edge cases).`);
