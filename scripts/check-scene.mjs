#!/usr/bin/env node
// Automated M4 Scene Model, Dual-Clock Round-Trip & Truth-Lint QA CLI.
// Companion to scripts/check-report.mjs (which audits DOM/SVG visual layout).
// Runs in offline local Chromium against any HTML scene exposing window.__SCENE_INSPECT__().
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname, sep } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const sha = (buf) => createHash('sha256').update(buf).digest('hex');

function parseArgs(argv) {
  const opts = { file: null, out: null, allowNetwork: false, json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--out' && argv[i + 1]) { opts.out = resolve(argv[++i]); continue; }
    if (a === '--allow-network') { opts.allowNetwork = true; continue; }
    if (a === '--json') { opts.json = true; continue; }
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (!a.startsWith('-') && !opts.file) { opts.file = resolve(a); continue; }
    throw new Error('Unknown argument: ' + a);
  }
  return opts;
}

function stableStringify(val) {
  if (val === null || typeof val !== 'object') return JSON.stringify(val);
  if (Array.isArray(val)) return '[' + val.map(stableStringify).join(',') + ']';
  const keys = Object.keys(val).sort();
  return '{' + keys.map((k) => JSON.stringify(k) + ':' + stableStringify(val[k])).join(',') + '}';
}

function scanInvalidValues(obj, path = 'root', out = []) {
  if (obj === null || obj === undefined) {
    if (obj === undefined) out.push({ path, value: 'undefined' });
    return out;
  }
  if (typeof obj === 'number') {
    if (!Number.isFinite(obj)) out.push({ path, value: String(obj) });
    return out;
  }
  if (typeof obj === 'string') {
    if (/^\s*(NaN|Infinity|-Infinity|undefined|\[object Object\])\s*$/i.test(obj)) {
      out.push({ path, value: obj });
    }
    return out;
  }
  if (Array.isArray(obj)) {
    for (let i = 0; i < obj.length && out.length < 12; i++) scanInvalidValues(obj[i], `${path}[${i}]`, out);
    return out;
  }
  if (typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (out.length >= 12) break;
      scanInvalidValues(v, `${path}.${k}`, out);
    }
  }
  return out;
}

function checkModelInvariants(obj, path = 'metrics', violations = []) {
  if (!obj || typeof obj !== 'object') return violations;
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => checkModelInvariants(v, `${path}[${i}]`, violations));
    return violations;
  }
  // Universal domain-agnostic invariant contract: inspect.invariants = [{ name, pass, detail }]
  if (Array.isArray(obj.invariants)) {
    for (const inv of obj.invariants) {
      if (inv && typeof inv === 'object' && inv.pass === false) {
        violations.push({ path: `${path}.invariants`, rule: String(inv.name || 'invariant'), detail: inv.detail ?? null });
      }
    }
  }
  // Bounded share/rate sanity checks (generic across queueing, medical, compute, supply domains)
  for (const key of ['fillRatePct', 'utilizationPct', 'occupancyPct', 'serviceRatePct']) {
    if (typeof obj[key] === 'number' && (obj[key] < -0.1 || obj[key] > 100.5)) {
      violations.push({ path, rule: `0 <= ${key} <= 100`, value: obj[key] });
    }
  }
  if (typeof obj.served === 'number' && typeof obj.demand === 'number' && obj.served > obj.demand + 1e-6) {
    violations.push({ path, rule: 'served <= demand', served: obj.served, demand: obj.demand });
  }
  if (obj.conservedAll30Days === false || obj.conserved === false) {
    violations.push({ path, rule: 'conservation-flag', value: false });
  }
  for (const [k, v] of Object.entries(obj)) {
    if (k === 'invariants') continue;
    if (v && typeof v === 'object' && violations.length < 10) checkModelInvariants(v, `${path}.${k}`, violations);
  }
  return violations;
}

function countNonZeroNumbers(obj) {
  let active = 0, total = 0;
  const walk = (v) => {
    if (typeof v === 'number' && Number.isFinite(v)) {
      total++;
      if (Math.abs(v) > 1e-9) active++;
      return;
    }
    if (v && typeof v === 'object') {
      const vals = Array.isArray(v) ? v : Object.values(v);
      for (const item of vals) walk(item);
    }
  };
  walk(obj);
  return { active, total };
}

export async function checkScene(file, { out = null, allowNetwork = false } = {}) {
  const absFile = resolve(file);
  const bytes = await readFile(absFile);
  const fileDir = dirname(absFile);

  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch (e) {
    return { status: 'blocked', reason: 'Playwright not installed: ' + String(e.message ?? e), file: absFile, sha256: sha(bytes) };
  }

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (e) {
    return { status: 'blocked', reason: 'Chromium launch failed: ' + String(e.message ?? e), file: absFile, sha256: sha(bytes) };
  }

  const blocking = [];
  const warnings = [];
  const checks = {
    hasInspectBridge: false,
    hasSceneApi: false,
    deterministicRestore: 'not-tested',
    scenarioSeparation: 'not-tested',
    firstFrameCheck: 'not-tested',
    evidenceTierDisclosure: false
  };
  let initialInspect = null;
  let apiKeys = [];

  try {
    const context = await browser.newContext({
      offline: !allowNetwork,
      serviceWorkers: 'block',
      acceptDownloads: false,
      viewport: { width: 1440, height: 900 },
      reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    page.setDefaultTimeout(5000);

    const pageErrors = [];
    const consoleErrors = [];
    const blockedResources = [];
    page.on('pageerror', (e) => { if (pageErrors.length < 20) pageErrors.push(String(e.message ?? e).slice(0, 400)); });
    page.on('console', (m) => { if (m.type() === 'error' && consoleErrors.length < 20) consoleErrors.push(m.text().slice(0, 400)); });
    page.on('dialog', (d) => d.dismiss().catch(() => {}));

    await context.route('**/*', async (route) => {
      const reqUrl = route.request().url();
      if (/^(?:about|data|blob):/i.test(reqUrl)) { await route.continue(); return; }
      if (/^file:/i.test(reqUrl)) {
        const localPath = resolve(fileURLToPath(reqUrl));
        if (localPath === absFile || localPath.startsWith(fileDir + sep)) { await route.continue(); return; }
        if (blockedResources.length < 20) blockedResources.push({ type: route.request().resourceType(), url: reqUrl, reason: 'outside-scene-dir' });
        await route.abort();
        return;
      }
      if (allowNetwork) { await route.continue(); return; }
      if (blockedResources.length < 20) blockedResources.push({ type: route.request().resourceType(), url: reqUrl.slice(0, 200) });
      await route.abort();
    });

    await page.goto(pathToFileURL(absFile).href, { waitUntil: 'load', timeout: 12000 });
    await page.evaluate(() => document.fonts?.ready).catch(() => {});
    await page.waitForTimeout(250);

    // 1. Inspect bridge & DOM truth-lint
    const probe = await page.evaluate(() => {
      const hasInspect = typeof window.__SCENE_INSPECT__ === 'function';
      const hasApi = Boolean(window.__SCENE_API__ && typeof window.__SCENE_API__ === 'object');
      let inspectVal = null;
      let inspectErr = null;
      if (hasInspect) {
        try { inspectVal = window.__SCENE_INSPECT__(); } catch (e) { inspectErr = String(e.message ?? e); }
      }
      const bodyText = (document.body?.innerText || '');
      const domBroken = [];
      const brokenRe = /\b(?:NaN|Infinity|undefined)\b|\[object Object\]/g;
      let m;
      while ((m = brokenRe.exec(bodyText)) && domBroken.length < 8) {
        const start = Math.max(0, m.index - 24);
        const end = Math.min(bodyText.length, m.index + m[0].length + 24);
        domBroken.push(bodyText.slice(start, end).replace(/\s+/g, ' ').trim());
      }
      const hasDisclosure = /\bR0\b|\bR1\b|\bR2\b|观测事实|条件性?规则|教学假设|模型假设|局限|assumption|caveat/i.test(bodyText);
      return {
        hasInspect,
        hasApi,
        apiKeys: hasApi ? Object.keys(window.__SCENE_API__) : [],
        inspectVal,
        inspectErr,
        domBroken,
        hasDisclosure
      };
    });

    checks.hasInspectBridge = probe.hasInspect;
    checks.hasSceneApi = probe.hasApi;
    checks.evidenceTierDisclosure = probe.hasDisclosure;
    apiKeys = probe.apiKeys;
    initialInspect = probe.inspectVal;

    if (!probe.hasInspect) {
      blocking.push({ kind: 'missing-scene-inspect', message: 'window.__SCENE_INSPECT__() is required for M4 scenes (see references/scene-contract.md).' });
    } else if (probe.inspectErr) {
      blocking.push({ kind: 'scene-inspect-threw', error: probe.inspectErr });
    } else if (!probe.inspectVal || typeof probe.inspectVal !== 'object') {
      blocking.push({ kind: 'invalid-scene-inspect', message: 'window.__SCENE_INSPECT__() must return an object.' });
    }

    if (probe.domBroken.length) {
      blocking.push({ kind: 'dom-broken-value', count: probe.domBroken.length, samples: probe.domBroken });
    }
    if (!probe.hasDisclosure) {
      warnings.push({ kind: 'missing-evidence-tier-disclosure', message: 'No R0/R1/R2 or explicit assumption/caveat disclosure detected in visible page text.' });
    }

    if (initialInspect) {
      if (Array.isArray(initialInspect.errors) && initialInspect.errors.length > 0) {
        blocking.push({ kind: 'scene-reported-errors', errors: initialInspect.errors });
      }
      const metricPayload = initialInspect.metrics ?? initialInspect.totals ?? initialInspect;
      const invalids = scanInvalidValues(metricPayload);
      if (invalids.length) blocking.push({ kind: 'invalid-metric-values', samples: invalids });

      const invariantIssues = checkModelInvariants(initialInspect);
      if (invariantIssues.length) blocking.push({ kind: 'model-invariant-violation', samples: invariantIssues });
    }

    // 2. Dual-clock deterministic snapshot/restore round-trip & cold-start check
    if (probe.hasInspect && probe.hasApi) {
      const canSnapRestore = apiKeys.includes('snapshot') && apiKeys.includes('restore');
      const hasSetBeat = apiKeys.includes('setBeat');
      const initialBeat = initialInspect?.beatIndex ?? initialInspect?.day ?? 0;
      const initialStr = stableStringify(initialInspect?.metrics ?? initialInspect?.totals ?? initialInspect);
      const initialNonZero = countNonZeroNumbers(initialInspect?.metrics ?? initialInspect?.totals ?? initialInspect);

      if (canSnapRestore) {
        const rt = await page.evaluate((altBeat) => {
          const snap0 = window.__SCENE_API__.snapshot();
          const before = window.__SCENE_INSPECT__();
          let moved = false;
          if (typeof window.__SCENE_API__.setBeat === 'function') {
            try { window.__SCENE_API__.setBeat(altBeat); moved = true; } catch {}
          }
          const mid = window.__SCENE_INSPECT__();
          window.__SCENE_API__.restore(snap0);
          const after = window.__SCENE_INSPECT__();
          return { moved, before, mid, after };
        }, initialBeat === 0 ? 7 : 0);

        const beforeStr = stableStringify(rt.before?.metrics ?? rt.before?.totals ?? rt.before);
        const afterStr = stableStringify(rt.after?.metrics ?? rt.after?.totals ?? rt.after);
        if (beforeStr !== afterStr) {
          checks.deterministicRestore = 'fail';
          blocking.push({ kind: 'nondeterministic-restore', message: 'snapshot() -> perturb -> restore() did not reproduce bit-identical metrics.' });
        } else {
          checks.deterministicRestore = 'pass';
        }

        // Cold-start first-frame check: if landing beat is 0 (or initial active metrics are sparse) while a mid/late beat has markedly richer activity
        const midNonZero = countNonZeroNumbers(rt.mid?.metrics ?? rt.mid?.totals ?? rt.mid);
        if (hasSetBeat && initialBeat === 0 && midNonZero.active > initialNonZero.active + 2) {
          checks.firstFrameCheck = 'warn-cold-start';
          warnings.push({
            kind: 'cold-start-idle-first-frame',
            initialBeat,
            initialActiveMetrics: initialNonZero.active,
            probeBeatActiveMetrics: midNonZero.active,
            message: 'Scene lands on beat 0 with mostly idle/zero metrics while later beats show active dynamics; consider landing on the peak contradiction frame.'
          });
        } else {
          checks.firstFrameCheck = 'pass';
        }
      } else {
        warnings.push({ kind: 'missing-snapshot-restore-api', apiKeys, message: 'Expose snapshot() and restore(snap) on window.__SCENE_API__ so deterministic round-trip QA can run.' });
      }

      // 3. Interactive Scenario / Control Separation Check
      const controlResult = await page.evaluate(async () => {
        const snap0 = typeof window.__SCENE_API__?.snapshot === 'function' ? window.__SCENE_API__.snapshot() : null;
        const start = JSON.stringify(window.__SCENE_INSPECT__());
        const changes = [];
        const tried = [];

        // Try distinct scenario/preset buttons (avoid play/reset/theme buttons)
        const btns = [...document.querySelectorAll('button')].filter((b) => {
          const r = b.getBoundingClientRect();
          const cs = getComputedStyle(b);
          const txt = (b.textContent || '').trim();
          if (r.width <= 0 || r.height <= 0 || cs.visibility !== 'visible' || cs.display === 'none' || b.disabled) return false;
          if (!txt || /播放|暂停|复位|重置|play|pause|reset|铜版|暗夜|关闭|清除|close|clear/i.test(txt)) return false;
          return true;
        });

        for (const b of btns.slice(0, 6)) {
          const label = (b.textContent || '').trim().slice(0, 32);
          try {
            b.click();
            await new Promise((r) => setTimeout(r, 80));
            const now = JSON.stringify(window.__SCENE_INSPECT__());
            tried.push(label);
            if (now !== start) changes.push({ control: label, kind: 'button' });
          } catch {}
          if (changes.length >= 2) break;
        }

        // Also test one range slider if no button changed metrics
        if (changes.length === 0) {
          const slider = [...document.querySelectorAll('input[type="range"]')].find((el) => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && r.height > 0 && !el.disabled;
          });
          if (slider) {
            const min = Number(slider.min || 0), max = Number(slider.max || 10), cur = Number(slider.value || min);
            const target = Math.abs(cur - max) > Math.abs(cur - min) ? max : min;
            slider.value = String(target);
            slider.dispatchEvent(new Event('input', { bubbles: true }));
            slider.dispatchEvent(new Event('change', { bubbles: true }));
            await new Promise((r) => setTimeout(r, 80));
            const now = JSON.stringify(window.__SCENE_INSPECT__());
            tried.push('range-slider');
            if (now !== start) changes.push({ control: 'range-slider', kind: 'range' });
          }
        }

        if (snap0 && typeof window.__SCENE_API__?.restore === 'function') {
          try { window.__SCENE_API__.restore(snap0); } catch {}
        }
        return { triedCount: tried.length, changedCount: changes.length, changes };
      });

      if (controlResult.triedCount === 0) {
        checks.scenarioSeparation = 'no-controls-found';
      } else if (controlResult.changedCount === 0) {
        checks.scenarioSeparation = 'warn-static';
        warnings.push({
          kind: 'static-unresponsive-controls',
          triedCount: controlResult.triedCount,
          message: 'Tested visible scenario/slider controls did not change window.__SCENE_INSPECT__() metrics; verify counterfactual bindings.'
        });
      } else {
        checks.scenarioSeparation = 'pass';
      }

      // Guard unused initialStr reference check
      if (!initialStr) warnings.push({ kind: 'empty-metrics-snapshot' });
    }

    if (pageErrors.length) blocking.push({ kind: 'page-errors', errors: pageErrors });
    if (consoleErrors.length) blocking.push({ kind: 'console-errors', errors: consoleErrors });
    if (blockedResources.length) blocking.push({ kind: 'blocked-external-resources', resources: blockedResources });

    await context.close();
  } finally {
    await browser.close();
  }

  const report = {
    version: 1,
    file: absFile,
    sha256: sha(bytes),
    status: blocking.length === 0 ? 'pass' : 'fail',
    blockingCount: blocking.length,
    warningCount: warnings.length,
    checks,
    apiKeys,
    blocking,
    warnings,
    initialInspect,
    scope: 'Automated M4 scene contract, dual-clock deterministic restore, control/scenario separation, cold-start check, and NaN/conservation truth-lint. Does not replace domain-expert formula auditing (see skills/narrative-design/tests/protocol.md).'
  };

  if (out) {
    await mkdir(dirname(out), { recursive: true });
    await writeFile(out, JSON.stringify(report, null, 2) + '\n');
  }
  return report;
}

function formatSummary(r) {
  const lines = [
    `Scene QA: ${r.status.toUpperCase()} — ${r.file}`,
    `SHA-256: ${r.sha256.slice(0, 16)}… | Blocking: ${r.blockingCount} | Warnings: ${r.warningCount}`,
    `Checks: inspect=${r.checks.hasInspectBridge} | api=[${r.apiKeys.join(',')}] | restore=${r.checks.deterministicRestore} | separation=${r.checks.scenarioSeparation} | firstFrame=${r.checks.firstFrameCheck} | R0/R1/R2=${r.checks.evidenceTierDisclosure}`
  ];
  for (const b of r.blocking) lines.push(`  BLOCK: ${b.kind} ${JSON.stringify(b)}`);
  for (const w of r.warnings) lines.push(`  WARN:  ${w.kind} ${JSON.stringify(w)}`);
  return lines.join('\n');
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    const opts = parseArgs(process.argv.slice(2));
    if (opts.help || !opts.file) {
      console.log('Usage: node scripts/check-scene.mjs <scene.html> [--out <report.json>] [--allow-network] [--json]');
      process.exit(opts.help ? 0 : 1);
    }
    const report = await checkScene(opts.file, opts);
    console.log(opts.json ? JSON.stringify(report, null, 2) : formatSummary(report));
    if (report.status !== 'pass') process.exitCode = 1;
  } catch (e) {
    console.error('check-scene error:', e.message);
    process.exitCode = 1;
  }
}
