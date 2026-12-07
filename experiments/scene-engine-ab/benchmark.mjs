#!/usr/bin/env node
import { chromium } from 'playwright';
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(__dir, '../..');
const outDir = resolve(repoRoot, 'qa-output/scene-engine-ab');
mkdirSync(outDir, { recursive: true });

function percentile(arr, p) {
  if (!arr.length) return null;
  const sorted = [...arr].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.floor((p / 100) * sorted.length));
  return +sorted[idx].toFixed(2);
}

function fileMetrics(filePath) {
  const txt = readFileSync(filePath, 'utf8');
  return {
    bytes: statSync(filePath).size,
    lines: txt.split(/\r?\n/).length
  };
}

async function measureArm(browser, { sample, arm, filePath, beatsToCapture, counterfactuals }) {
  const pageErrors = [];
  const consoleErrors = [];
  const failedRequests = [];

  const context = await browser.newContext({ viewport: { width: 1400, height: 900 }, deviceScaleFactor: 2 });
  const page = await context.newPage();
  page.on('pageerror', (err) => pageErrors.push(String(err)));
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('requestfailed', (req) => failedRequests.push(`${req.url()} (${req.failure()?.errorText})`));

  const url = pathToFileURL(filePath).href;
  const t0 = performance.now();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => typeof window.__SCENE_INSPECT__ === 'function', { timeout: 10000 });
  const loadMs = +(performance.now() - t0).toFixed(1);

  const initial = await page.evaluate(() => window.__SCENE_INSPECT__());

  // Desktop overflow check
  const desktopOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);

  // State restoration (seek -> mutate -> reverse/restore) verification
  const restoreCheck = await page.evaluate(() => {
    window.__SCENE_API__.setBeat(3);
    const snap = window.__SCENE_API__.snapshot();
    const before = JSON.stringify({
      beat: window.__SCENE_INSPECT__().beatIndex,
      day: window.__SCENE_INSPECT__().day ?? null,
      val: window.__SCENE_INSPECT__().totals || window.__SCENE_INSPECT__().metrics
    });
    window.__SCENE_API__.setBeat(5);
    const mid = JSON.stringify({
      beat: window.__SCENE_INSPECT__().beatIndex,
      day: window.__SCENE_INSPECT__().day ?? null,
      val: window.__SCENE_INSPECT__().totals || window.__SCENE_INSPECT__().metrics
    });
    window.__SCENE_API__.restore(snap);
    const after = JSON.stringify({
      beat: window.__SCENE_INSPECT__().beatIndex,
      day: window.__SCENE_INSPECT__().day ?? null,
      val: window.__SCENE_INSPECT__().totals || window.__SCENE_INSPECT__().metrics
    });
    return { passed: before === after && before !== mid, before, after };
  });

  // Capture key desktop screenshots
  const screenshots = [];
  for (const cap of beatsToCapture) {
    await page.evaluate((c) => {
      window.__SCENE_API__.setParticles(50);
      if (c.scenario && window.__SCENE_API__.setScenario) window.__SCENE_API__.setScenario(c.scenario);
      window.__SCENE_API__.setBeat(c.beat);
      if (c.params && window.__SCENE_API__.updateParams) window.__SCENE_API__.updateParams(c.params);
    }, cap);
    await page.waitForTimeout(260);
    const shotPath = resolve(outDir, `${sample}-${arm}-${cap.name}-desktop.png`);
    await page.screenshot({ path: shotPath, fullPage: true });
    const snapState = await page.evaluate(() => window.__SCENE_INSPECT__());
    screenshots.push({ name: `${cap.name}-desktop`, path: shotPath, summary: snapState.totals || snapState.metrics });
  }

  // Record parity states across beats & counterfactuals
  const parityStates = {};
  for (const cf of counterfactuals) {
    parityStates[cf.id] = await page.evaluate((c) => {
      if (c.scenario && window.__SCENE_API__.setScenario) window.__SCENE_API__.setScenario(c.scenario);
      window.__SCENE_API__.setBeat(c.beat);
      if (c.params && window.__SCENE_API__.updateParams) window.__SCENE_API__.updateParams(c.params);
      const s = window.__SCENE_INSPECT__();
      return {
        beatIndex: s.beatIndex,
        scenarioId: s.scenarioId,
        conservedAll30Days: s.conservedAll30Days ?? null,
        totals: s.totals ?? null,
        metrics: s.metrics ?? null
      };
    }, cf);
  }

  // Performance benchmark at 50 / 250 / 800 particles (1.2s sampling window each)
  const perf = {};
  await page.evaluate(() => {
    if (window.__SCENE_API__.setScenario) window.__SCENE_API__.setScenario('historical');
    window.__SCENE_API__.setBeat(sample === 'sample1' ? 3 : 7);
  }).catch(() => {});
  await page.evaluate((b) => window.__SCENE_API__.setBeat(b), sample === 'sample1' ? 3 : 7);

  for (const n of [50, 250, 800]) {
    await page.evaluate((count) => window.__SCENE_API__.setParticles(count), n);
    await page.waitForTimeout(1150);
    const ft = await page.evaluate(() => window.__SCENE_INSPECT__().frameTimes);
    const p50 = percentile(ft, 50);
    const p95 = percentile(ft, 95);
    const estFps = p50 ? +(1000 / p50).toFixed(1) : null;
    perf[n] = { samples: ft.length, p50Ms: p50, p95Ms: p95, estFps };
  }

  // Mobile viewport check + screenshot
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate((b) => {
    window.__SCENE_API__.setParticles(50);
    if (window.__SCENE_API__.setScenario) window.__SCENE_API__.setScenario('historical');
    window.__SCENE_API__.setBeat(b);
  }, sample === 'sample1' ? 3 : 7);
  await page.waitForTimeout(260);
  const mobileOverflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
  const mobileShotPath = resolve(outDir, `${sample}-${arm}-mobile.png`);
  await page.screenshot({ path: mobileShotPath, fullPage: true });
  screenshots.push({ name: 'mobile', path: mobileShotPath });

  await context.close();

  return {
    sample,
    arm,
    file: fileMetrics(filePath),
    loadMs,
    engine: initial.engine,
    engineVersion: initial.engineVersion,
    rendererType: initial.rendererType,
    desktopOverflow,
    mobileOverflow,
    restorePassed: restoreCheck.passed,
    parityStates,
    perf,
    errors: {
      pageErrors,
      consoleErrors,
      failedRequests,
      internalErrors: initial.errors || []
    },
    screenshots
  };
}

async function main() {
  const browser = await chromium.launch({
    headless: true,
    args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl', '--ignore-gpu-blocklist']
  });

  const sample1Beats = [
    { name: 'beat4-mismatch', beat: 3 },
    { name: 'beat6-balanced', beat: 5 }
  ];
  const sample1Parity = [
    { id: 'b0-base', beat: 0 },
    { id: 'b3-mismatch', beat: 3 },
    { id: 'b5-balanced', beat: 5 },
    { id: 'b7-gain', beat: 7 }
  ];

  const sample2Beats = [
    { name: 'beat4-zunyi', beat: 3, scenario: 'historical' },
    { name: 'beat8-jinsha', beat: 7, scenario: 'historical' },
    { name: 'cf-no-feint', beat: 7, scenario: 'no_guiyang_feint' }
  ];
  const sample2Parity = [
    { id: 'b0-start', beat: 0, scenario: 'historical' },
    { id: 'b3-zunyi', beat: 3, scenario: 'historical' },
    { id: 'b5-wujiang', beat: 5, scenario: 'historical' },
    { id: 'b7-jinsha', beat: 7, scenario: 'historical' },
    { id: 'cf-yangtze', beat: 3, scenario: 'direct_yangtze' },
    { id: 'cf-no-feint', beat: 7, scenario: 'no_guiyang_feint' }
  ];

  const results = {
    timestamp: new Date().toISOString(),
    vendorBytes: {
      pixi: statSync(resolve(__dir, 'vendor/pixi.min.js')).size,
      gsap: statSync(resolve(__dir, 'vendor/gsap.min.js')).size
    },
    runs: []
  };

  results.runs.push(await measureArm(browser, {
    sample: 'sample1',
    arm: 'arm-a-svg',
    filePath: resolve(__dir, 'sample1-channel/arm-a-svg.html'),
    beatsToCapture: sample1Beats,
    counterfactuals: sample1Parity
  }));

  results.runs.push(await measureArm(browser, {
    sample: 'sample1',
    arm: 'arm-b-pixi',
    filePath: resolve(__dir, 'sample1-channel/arm-b-pixi.html'),
    beatsToCapture: sample1Beats,
    counterfactuals: sample1Parity
  }));

  results.runs.push(await measureArm(browser, {
    sample: 'sample2',
    arm: 'arm-a-svg',
    filePath: resolve(__dir, 'sample2-chishui/arm-a-svg.html'),
    beatsToCapture: sample2Beats,
    counterfactuals: sample2Parity
  }));

  results.runs.push(await measureArm(browser, {
    sample: 'sample2',
    arm: 'arm-b-pixi',
    filePath: resolve(__dir, 'sample2-chishui/arm-b-pixi.html'),
    beatsToCapture: sample2Beats,
    counterfactuals: sample2Parity
  }));

  await browser.close();

  // Compute strict A/B equivalence gates
  const byKey = Object.fromEntries(results.runs.map((r) => [`${r.sample}:${r.arm}`, r]));
  results.equivalence = {
    sample1ParityMatch: JSON.stringify(byKey['sample1:arm-a-svg'].parityStates) === JSON.stringify(byKey['sample1:arm-b-pixi'].parityStates),
    sample2ParityMatch: JSON.stringify(byKey['sample2:arm-a-svg'].parityStates) === JSON.stringify(byKey['sample2:arm-b-pixi'].parityStates)
  };

  const reportPath = resolve(outDir, 'benchmark-report.json');
  writeFileSync(reportPath, JSON.stringify(results, null, 2));
  console.log(JSON.stringify(results, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
