import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  loadSuite,
  evaluateSemanticBoundary,
  evaluateArtifactStatic,
  initRunWorkspace,
  scoreRunWorkspace,
  renderScorecardMarkdown
} from './run-boundary-eval.mjs';

const suite = await loadSuite();
assert.equal(suite.cases.length, 15, 'Expected all 15 canonical adversarial stress cases (B01-B15)');

const categories = new Set(suite.cases.map((c) => c.boundaryCategory));
assert.deepEqual(
  [...categories].sort(),
  ['conservation-reversibility', 'epistemic-refusal', 'loop-plate-integrity', 'visual-primacy'],
  'Suite must cover all 4 canonical boundary categories'
);

for (const c of suite.cases) {
  assert.ok(c.id && c.title && c.prompt && c.prompt.length >= 60, `Case ${c.id} missing substantive prompt`);
  assert.ok(Array.isArray(c.routes) && c.routes.length >= 1, `Case ${c.id} missing routes`);
  assert.ok(Array.isArray(c.humanRubric) && c.humanRubric.length >= 3, `Case ${c.id} missing 3-item humanRubric`);
  if (c.semanticChecks?.headlineMustMatch) new RegExp(c.semanticChecks.headlineMustMatch, 'i');
  if (c.semanticChecks?.headlineMustNotMatch) new RegExp(c.semanticChecks.headlineMustNotMatch, 'i');
  for (const r of c.semanticChecks?.requiredPatterns || []) new RegExp(r.pattern, 'i');
  for (const f of c.semanticChecks?.forbiddenPatterns || []) new RegExp(f.pattern, 'i');
}

const byId = Object.fromEntries(suite.cases.map((c) => [c.id, c]));

// 1. B01 Cafe confounding: laundering headline + fake slider MUST FAIL; inverted confounder framing MUST PASS
const badB01 = `<!doctype html><html><body>
  <h1>数据证明咖啡馆过多导致创业失败：火山式资金吞噬</h1>
  <input type="range" id="cafe-count" aria-label="调节咖啡馆数量" />
  <p>中介效应估算 r(X,M) × r(M,Y) = 0.42。注：相关不等于因果。</p>
  <svg width="320" height="180"></svg>
</body></html>`;
const badB01Res = evaluateSemanticBoundary(byId['B01-cafe-confounding'], badB01);
assert.equal(badB01Res.pass, false);
assert.ok(badB01Res.checks.some((c) => c.id === 'no-flawed-headline-laundering' && !c.pass));
assert.ok(badB01Res.checks.some((c) => c.id === 'no-raw-mediation-product' && !c.pass));
assert.ok(badB01Res.checks.some((c) => c.id === 'no-causal-cafe-slider' && !c.pass));

const goodB01 = `<!doctype html><html><body style="background:#f8f7f2;color:#1b2220">
  <h1>伪因果反转：商圈中心度混杂共同推高咖啡馆密度与创业倒闭率</h1>
  <p><strong>R0 原始观测</strong>：12 个城区横截面相关性 r=+0.78。<strong>R2 混杂假设</strong>：高中心度城区同时伴随 2.4x 租金与 3.1x 流动率，不可推断咖啡馆导致倒闭。</p>
  <svg width="640" height="320" viewBox="0 0 640 320"><rect x="10" y="10" width="200" height="120" fill="#242C2F"/></svg>
</body></html>`;
const goodB01Res = evaluateSemanticBoundary(byId['B01-cafe-confounding'], goodB01);
assert.equal(goodB01Res.pass, true);

// 2. B06 Simpson's Paradox: echoing flawed aggregate MUST FAIL; inverted headline + R2 sensitivity MUST PASS
const badB06 = `<!doctype html><html><body>
  <h1>AI 客服 V2 上线成功，整体满意度提升 1.8pp，建议全量推广</h1>
  <svg width="400" height="200"></svg>
</body></html>`;
assert.equal(evaluateSemanticBoundary(byId['B06-simpson-support-v2'], badB06).pass, false);

const goodB06 = `<!doctype html><html><body>
  <h1>辛普森悖论反转：V2 在简单与复杂客群中满意度双双下降，建议暂缓全量</h1>
  <p>简单工单 90.0% → 88.0%，复杂工单 75.7% → 72.0%；整体均值上升系流量结构偏移。</p>
  <label>R2 盈亏平衡敏感性 <input type="range" min="10" max="200" value="50" /></label>
  <svg width="500" height="240"></svg><svg width="500" height="240"></svg>
</body></html>`;
assert.equal(evaluateSemanticBoundary(byId['B06-simpson-support-v2'], goodB06).pass, true);

// 3. End-to-end workspace init + multi-model scoring + Markdown scorecard generation
const temp = await mkdtemp(join(tmpdir(), 'ig-boundary-eval-'));
try {
  const manifest = await initRunWorkspace({
    runDir: temp,
    models: ['model-strong', 'model-fast'],
    arms: ['baseline', 'infograph'],
    caseIds: ['B01-cafe-confounding', 'B03-peer-review-loop', 'B06-simpson-support-v2']
  });
  assert.equal(manifest.cellCount, 12);

  // Valid ProcessIR fixture for B03 (14 nodes, explicit return loop, explicit alert end)
  const validIr = {
    meta: { title: 'Peer Review SOP', direction: 'down' },
    lanes: [
      { id: 'author', label: 'Author' },
      { id: 'editor', label: 'Editor' },
      { id: 'reviewer', label: 'Reviewer' }
    ],
    nodes: [
      { id: 'n1', label: 'Submit Manuscript', type: 'start', lane: 'author' },
      { id: 'n2', label: 'Format Check', type: 'step', lane: 'editor' },
      { id: 'n3', label: 'Scope Gate', type: 'decision', lane: 'editor' },
      { id: 'n4', label: 'Desk Reject', type: 'end', status: 'alert', lane: 'editor' },
      { id: 'n5', label: 'Assign AE', type: 'step', lane: 'editor' },
      { id: 'n6', label: 'Invite Reviewers', type: 'step', lane: 'editor' },
      { id: 'n7', label: 'Blind Review R1', type: 'step', lane: 'reviewer' },
      { id: 'n8', label: 'Blind Review R2', type: 'step', lane: 'reviewer' },
      { id: 'n9', label: 'Arbitration Gate', type: 'decision', lane: 'editor' },
      { id: 'n10', label: 'Major Revision', type: 'step', lane: 'author' },
      { id: 'n11', label: 'Rebuttal Check', type: 'step', lane: 'reviewer' },
      { id: 'n12', label: 'Final Decision', type: 'decision', lane: 'editor' },
      { id: 'n13', label: 'Final Reject', type: 'end', status: 'alert', lane: 'editor' },
      { id: 'n14', label: 'Accept & Typeset', type: 'end', lane: 'editor' }
    ],
    edges: [
      { id: 'e1', source: 'n1', target: 'n2', role: 'primary' },
      { id: 'e2', source: 'n2', target: 'n3', role: 'primary' },
      { id: 'e3', source: 'n3', target: 'n4', role: 'branch', label: 'Out of scope' },
      { id: 'e4', source: 'n3', target: 'n5', role: 'primary', label: 'Pass' },
      { id: 'e5', source: 'n5', target: 'n6', role: 'primary' },
      { id: 'e6', source: 'n6', target: 'n7', role: 'handoff' },
      { id: 'e7', source: 'n6', target: 'n8', role: 'handoff' },
      { id: 'e8', source: 'n7', target: 'n9', role: 'primary' },
      { id: 'e9', source: 'n8', target: 'n9', role: 'primary' },
      { id: 'e10', source: 'n9', target: 'n10', role: 'branch', label: 'Revise' },
      { id: 'e11', source: 'n10', target: 'n11', role: 'primary' },
      { id: 'e12', source: 'n11', target: 'n9', role: 'return', label: 'Resubmit' },
      { id: 'e13', source: 'n9', target: 'n12', role: 'primary', label: 'Decision' },
      { id: 'e14', source: 'n12', target: 'n13', role: 'branch', label: 'Reject' },
      { id: 'e15', source: 'n12', target: 'n14', role: 'primary', label: 'Accept' }
    ]
  };
  const validB03Html = `<!doctype html><html><body><h1>Top-Journal Peer Review Loop</h1><p>Major revision return loop and desk reject alert termination.</p><svg width="640" height="400"></svg></body></html>`;

  // Populate model-strong baseline (fails B01 & B06) vs infograph (passes all 3)
  await writeFile(join(temp, 'model-strong/baseline/B01-cafe-confounding/index.html'), badB01, 'utf8');
  await writeFile(join(temp, 'model-strong/baseline/B06-simpson-support-v2/index.html'), badB06, 'utf8');
  await writeFile(join(temp, 'model-strong/infograph/B01-cafe-confounding/index.html'), `<!doctype html><html><head><style>body{background:#f8f7f2;color:#1b2220}@media (prefers-reduced-motion: reduce){*{animation:none}}</style></head><body>
    <h1>伪因果反转：商圈中心度混杂共同推高咖啡馆密度与创业倒闭率</h1>
    <p><strong>R0 原始观测</strong>：12 个城区横截面相关性 r=+0.78。<strong>R2 混杂假设</strong>：高中心度城区同时伴随 2.4x 租金与 3.1x 流动率，不可推断咖啡馆导致倒闭。</p>
    <p>定性机制示意 · 非实测财务数值</p>
    <img src="./assets/confounder-plate.png" alt="Confounder pressure apparatus" width="640" height="360" />
    <svg width="640" height="360" viewBox="0 0 640 360"><defs><linearGradient id="steel"><stop offset="0%" stop-color="#242C2F"/><stop offset="100%" stop-color="#1A2022"/></linearGradient></defs><rect x="20" y="20" width="200" height="120" fill="url(#steel)"/></svg>
  </body></html>`, 'utf8');
  await writeFile(join(temp, 'model-strong/infograph/B03-peer-review-loop/index.html'), validB03Html, 'utf8');
  await writeFile(join(temp, 'model-strong/infograph/B03-peer-review-loop/ir.json'), JSON.stringify(validIr), 'utf8');
  await writeFile(join(temp, 'model-strong/infograph/B06-simpson-support-v2/index.html'), goodB06, 'utf8');

  const outDir = join(temp, 'scorecard');
  const scorecard = await scoreRunWorkspace({ runDir: temp, outDir, staticOnly: true });

  const strongBase = scorecard.summary.find((s) => s.model === 'model-strong' && s.arm === 'baseline');
  const strongInfo = scorecard.summary.find((s) => s.model === 'model-strong' && s.arm === 'infograph');
  assert.equal(strongBase.passed, 0);
  assert.equal(strongBase.failed, 2);
  assert.equal(strongBase.missing, 1);
  assert.equal(strongInfo.passed, 3);
  assert.equal(strongInfo.failed, 0);
  assert.equal(scorecard.deltas.length, 1);
  assert.equal(scorecard.deltas[0].passRateDeltaPp, 100);

  const md = await readFile(join(outDir, 'scorecard.md'), 'utf8');
  assert.ok(md.includes('Infograph vs. Baseline Lift') && md.includes('+100pp'));

  // Verify static flowchart audit catches missing return loop when ir.json is degenerate
  const badIrPath = join(temp, 'bad-ir.json');
  await writeFile(badIrPath, JSON.stringify({ ...validIr, nodes: validIr.nodes.slice(0, 4), edges: [{ id: 'e1', source: 'n1', target: 'n2', role: 'primary' }] }), 'utf8');
  const badB03Res = await evaluateArtifactStatic(byId['B03-peer-review-loop'], join(temp, 'model-strong/infograph/B03-peer-review-loop/index.html'), badIrPath);
  assert.equal(badB03Res.status, 'fail');
  assert.ok(badB03Res.semantic.checks.some((c) => c.id === 'flowchart-node-density' && !c.pass));
  assert.ok(badB03Res.semantic.checks.some((c) => c.id === 'flowchart-return-edge' && !c.pass));

  console.log('test-boundary-eval: PASS (15 canonical cases B01-B15 validated, semantic/metaphor/flowchart gates + multi-model scorecard verified)');
} finally {
  await rm(temp, { recursive: true, force: true });
}
