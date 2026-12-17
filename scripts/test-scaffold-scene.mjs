import assert from 'node:assert/strict';
import { mkdtemp, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scaffoldScene } from './scaffold-scene.mjs';
import { checkScene } from './check-scene.mjs';
import { checkReport } from './check-report.mjs';

const work = await mkdtemp(join(tmpdir(), 'ig-scaffold-scene-'));
try {
  // 1. Tier 1a single-file offline scaffold
  const dir1a = join(work, 'tier1a');
  const res1a = await scaffoldScene({ outDir: dir1a, tier: '1a', worldId: 'ft-editorial', title: '区域供给压力动态推演' });
  assert.equal(res1a.files.length, 1);
  assert.ok(existsSync(res1a.entry));

  const scene1a = await checkScene(res1a.entry, { out: join(dir1a, 'qa/scene-report.json') });
  assert.equal(scene1a.status, 'pass', `Tier 1a checkScene failed: ${JSON.stringify(scene1a.blocking)}`);
  assert.equal(scene1a.blockingCount, 0);
  assert.equal(scene1a.checks.deterministicRestore, 'pass');
  assert.equal(scene1a.checks.firstFrameCheck, 'pass');
  assert.equal(scene1a.checks.scenarioSeparation, 'pass');
  assert.equal(scene1a.checks.evidenceTierDisclosure, true);

  const rep1a = await checkReport(res1a.entry, { out: join(dir1a, 'qa/report'), layoutHistory: null });
  assert.equal(rep1a.status, 'pass', `Tier 1a checkReport failed: ${JSON.stringify(rep1a.viewports.map((v) => v.blocking))}`);

  // 2. Tier 2 multi-file local directory scaffold (classic script tags, zero file:// CORS errors)
  const dir2 = join(work, 'tier2');
  const res2 = await scaffoldScene({ outDir: dir2, tier: '2', worldId: 'braun-instrument', title: '电网频率级联仿真骨架' });
  assert.equal(res2.files.length, 5);
  assert.ok(existsSync(join(dir2, 'model.js')) && existsSync(join(dir2, 'styles.css')) && existsSync(join(dir2, 'README-VENDOR.md')));

  const scene2 = await checkScene(res2.entry, { out: join(dir2, 'qa/scene-report.json') });
  assert.equal(scene2.status, 'pass', `Tier 2 checkScene failed: ${JSON.stringify(scene2.blocking)}`);
  assert.equal(scene2.blockingCount, 0);
  assert.equal(scene2.checks.deterministicRestore, 'pass');
  assert.equal(scene2.checks.scenarioSeparation, 'pass');

  const rep2 = await checkReport(res2.entry, { out: join(dir2, 'qa/report'), layoutHistory: null });
  assert.equal(rep2.status, 'pass', `Tier 2 checkReport failed: ${JSON.stringify(rep2.viewports.map((v) => v.blocking))}`);

  console.log('test-scaffold-scene: PASS (Tier 1a single-file + Tier 2 multi-file scaffolds pass check-scene + check-report with 0 blocking)');
} finally {
  await rm(work, { recursive: true, force: true });
}
