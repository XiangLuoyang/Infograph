import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditMetaphorHTML } from './check-metaphor.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

// 1. Both repository reference prototypes must PASS with 0 blockers
for (const rel of [
  'examples/metaphors/channel_value_chain_metaphor.html',
  'examples/metaphors/channel_value_chain_concept_art.html'
]) {
  const html = await readFile(resolve(root, rel), 'utf8');
  const res = auditMetaphorHTML(html);
  assert.equal(res.pass, true, `Expected ${rel} to pass, got: ${JSON.stringify(res.blockers)}`);
}

// 2. Old VMI P4 wireframe must FAIL
const wf = auditMetaphorHTML('<div class="kicker">VMI / P4 · QUALITATIVE SCENE</div><svg><path class="link"/><rect class="halo"/></svg>');
assert.equal(wf.pass, false);
assert.ok(wf.blockers.some(b => b.id === 'no-flowchart-wireframe'));

// 3. Light-paper grey-on-grey + contradictory badge (real-world regression) must FAIL both gates
const greySoup = auditMetaphorHTML(`
  <template id="vmi-src">
    <style>:root{--surface:#F8F7F2}@media(prefers-reduced-motion:reduce){}</style>
    <span class="qual">定性机制示意 · 非实测财务数值</span>
    <canvas></canvas>
    <svg><defs><linearGradient id="steel"><stop offset="0" stop-color="#9aa39e"/><stop offset="1" stop-color="#7b8480"/></linearGradient></defs></svg>
    <p>液位、闸门开度是按上述公式校准的几何量</p>
  </template>
`);
assert.equal(greySoup.pass, false);
assert.ok(greySoup.blockers.some(b => b.id === 'contradictory-badge'));
assert.ok(greySoup.blockers.some(b => b.id === 'light-paper-grey-soup'));

// 4. Local absolute image path in Track B must FAIL
const leak = auditMetaphorHTML(`
  <style>@media(prefers-reduced-motion:reduce){}</style>
  <img src="/Users/alice/plate.jpg" /><canvas></canvas>
`);
assert.equal(leak.pass, false);
assert.ok(leak.blockers.some(b => b.id === 'local-asset-path'));

// 5. Non-liquid Track A metaphor (e.g. KV-Cache memory block matrix) must NOT emit missing-glass-sheen warning
const nonLiquid = auditMetaphorHTML(`
  <style>:root{--surface:#0F172A}@media(prefers-reduced-motion:reduce){}</style>
  <svg><defs><linearGradient id="block-grad"><stop offset="0" stop-color="#0EA5E9"/><stop offset="1" stop-color="#0369A1"/></linearGradient></defs><rect x="0" y="0" width="48" height="24" fill="url(#block-grad)"/></svg>
`);
assert.equal(nonLiquid.pass, true);
assert.equal(nonLiquid.warnings.some(w => w.id === 'missing-glass-sheen'), false, 'Non-liquid metaphor should not trigger missing-glass-sheen');

// 6. Liquid tank cutaway without glass/sheen/meniscus SHOULD still warn
const liquidTank = auditMetaphorHTML(`
  <style>:root{--surface:#0F172A}@media(prefers-reduced-motion:reduce){}</style>
  <svg><defs><linearGradient id="tank-fill"><stop offset="0" stop-color="#0EA5E9"/><stop offset="1" stop-color="#0369A1"/></linearGradient></defs><rect id="reservoir-tank" width="48" height="80" fill="url(#tank-fill)"/></svg>
`);
assert.equal(liquidTank.pass, true);
assert.equal(liquidTank.warnings.some(w => w.id === 'missing-glass-sheen'), true, 'Liquid tank cutaway without glass/sheen should warn');

console.log('test-check-metaphor: PASS (7/7 checks)');
