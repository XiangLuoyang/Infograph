import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileFlowchart, validateProcessIR, buildFlowchartThemesFromWorlds } from './flowchart-compiler.mjs';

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

console.log(`flowchart-compiler tests passed (${compiledCount} legacy + ${worldIds.length} unified visual-world builds + edge cases).`);
