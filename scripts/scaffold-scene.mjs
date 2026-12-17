#!/usr/bin/env node
/**
 * Route A4 — M4 Dynamic Scene Scaffold CLI (V2.1)
 * Generates a subject-native, viewport-first M4 scene skeleton pre-wired with:
 *   - Pure JS truth kernel (model.js) with conservation invariants
 *   - Dual Clocks + bit-identical snapshot()/restore()
 *   - Climactic default landing beat (not idle beat 0)
 *   - window.__SCENE_INSPECT__() + window.__SCENE_API__ (setBeat, setScenario, snapshot, restore)
 *   - Active Iconic Visual World tokens (--world) & explicit R0/R1/R2 disclosure
 * Passes check-scene.mjs + check-report.mjs with 0 blocking defects out of the box.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadReportThemePack, lookupTheme, renderThemeCSS } from './theme-pack.mjs';

const VALID_TIERS = new Set(['1a', '1b', '2', '3']);

function escHtml(s) {
  return String(s ?? '').replace(/[&<>"']/g, (m) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}

function buildModelSource(tier, title) {
  return `// Pure JS M4 Truth Kernel (zero DOM/Canvas/WebGL dependencies).
// Replace the placeholder 3-compartment conservation dynamics below with your domain physics/economics.
(function (globalScope) {
  'use strict';

  var SCENARIOS = {
    baseline: { id: 'baseline', label: '基线压力', inflowRate: 18, reliefRate: 8, shockMultiplier: 1.45 },
    buffered: { id: 'buffered', label: '缓冲干预', inflowRate: 18, reliefRate: 15, shockMultiplier: 0.85 }
  };

  var BEATS = [
    { index: 0, label: 'T0 · 稳态基线', t: 0, shock: 0.0 },
    { index: 1, label: 'T1 · 扰动触发', t: 1, shock: 0.55 },
    { index: 2, label: 'T2 · 峰值瓶颈（高潮帧）', t: 2, shock: 1.0 },
    { index: 3, label: 'T3 · 传导与恢复', t: 3, shock: 0.65 }
  ];

  function createSceneModel() {
    var TOTAL_MASS = 100;
    var state = {
      tier: ${JSON.stringify(tier)},
      title: ${JSON.stringify(title)},
      beatIndex: 2, // Climactic landing frame (never cold-start idle beat 0)
      scenarioId: 'baseline',
      capacityFactor: 1.0,
      selectedId: 'core'
    };

    function evaluate() {
      var beat = BEATS[Math.max(0, Math.min(BEATS.length - 1, state.beatIndex))] || BEATS[2];
      var scen = SCENARIOS[state.scenarioId] || SCENARIOS.baseline;
      var effectiveRelief = scen.reliefRate * state.capacityFactor;
      var rawPressure = Math.max(0, (scen.inflowRate * (1 + beat.shock * scen.shockMultiplier)) - effectiveRelief);
      var congestion = Math.min(68, Math.max(6, Math.round(rawPressure * 1.8 * 10) / 10));
      var activeFlow = Math.min(TOTAL_MASS - congestion - 8, Math.max(12, Math.round((46 - beat.shock * 14 + (effectiveRelief - 8) * 1.4) * 10) / 10));
      var reserve = Math.round((TOTAL_MASS - congestion - activeFlow) * 10) / 10;

      var nodes = [
        { id: 'upstream', label: '上游供给', share: activeFlow, status: 'steady', tier: 'R0' },
        { id: 'core', label: '核心瓶颈腔', share: congestion, status: congestion >= 35 ? 'alert' : 'steady', tier: 'R1' },
        { id: 'reserve', label: '安全缓冲池', share: reserve, status: reserve <= 18 ? 'warning' : 'steady', tier: 'R2' }
      ];

      var sumMass = Math.round((activeFlow + congestion + reserve) * 10) / 10;
      var invariants = [
        {
          name: 'mass-conservation',
          pass: Math.abs(sumMass - TOTAL_MASS) <= 0.05,
          detail: 'activeFlow(' + activeFlow + ') + congestion(' + congestion + ') + reserve(' + reserve + ') = ' + sumMass + ' vs ' + TOTAL_MASS
        },
        {
          name: 'non-negative-compartments',
          pass: activeFlow >= 0 && congestion >= 0 && reserve >= 0,
          detail: 'all compartments non-negative'
        }
      ];

      return {
        engine: 'infograph-m4-scaffold',
        engineVersion: '2.1.0',
        rendererType: state.tier === '3' ? 'three-ready-fallback-svg' : (state.tier === '2' ? 'pixi-ready-fallback-svg' : 'tier1-svg'),
        beatIndex: beat.index,
        beatCount: BEATS.length,
        beatLabel: beat.label,
        scenarioId: scen.id,
        scenarioLabel: scen.label,
        capacityFactor: state.capacityFactor,
        selectedId: state.selectedId,
        nodes: nodes,
        metrics: {
          totalMass: TOTAL_MASS,
          activeFlow: activeFlow,
          congestionLoad: congestion,
          reserveBuffer: reserve,
          utilizationPct: Math.round((congestion / TOTAL_MASS) * 1000) / 10
        },
        invariants: invariants,
        errors: []
      };
    }

    return {
      BEATS: BEATS,
      SCENARIOS: SCENARIOS,
      evaluate: evaluate,
      setBeat: function (idx) {
        var n = Number(idx);
        if (!Number.isFinite(n)) return evaluate();
        state.beatIndex = Math.max(0, Math.min(BEATS.length - 1, Math.round(n)));
        return evaluate();
      },
      setScenario: function (id) {
        if (SCENARIOS[id]) state.scenarioId = id;
        return evaluate();
      },
      setCapacityFactor: function (v) {
        var n = Number(v);
        if (Number.isFinite(n)) state.capacityFactor = Math.max(0.5, Math.min(2.0, Math.round(n * 100) / 100));
        return evaluate();
      },
      selectNode: function (id) {
        state.selectedId = id || 'core';
        return evaluate();
      },
      snapshot: function () {
        return JSON.parse(JSON.stringify(state));
      },
      restore: function (snap) {
        if (!snap || typeof snap !== 'object') return evaluate();
        state = JSON.parse(JSON.stringify(snap));
        return evaluate();
      }
    };
  }

  globalScope.createSceneModel = createSceneModel;
})(typeof window !== 'undefined' ? window : globalThis);
`;
}

function buildStylesCSS(themeCss) {
  return `${themeCss}
/* Subject-Native Viewport-First M4 Stage Chrome (Whisper-Quiet Perimeter Controls) */
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; background: var(--ig-canvas); color: var(--ig-ink); font-family: var(--ig-font-body); }
.m4-shell { max-width: 1280px; margin: 0 auto; padding: 14px 18px 20px; }
.m4-header { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 10px; border-bottom: 1.5px solid var(--ig-ink); padding-bottom: 8px; margin-bottom: 10px; }
.m4-title { margin: 0; font-family: var(--ig-font-display); font-size: clamp(18px, 2.2vw, 24px); line-height: 1.2; color: var(--ig-ink); }
.m4-kicker { font-family: var(--ig-font-mono); font-size: 11px; letter-spacing: 0.06em; color: var(--ig-muted); text-transform: uppercase; }
.m4-controls { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; margin-bottom: 10px; font-size: 12px; }
.m4-btn-group { display: inline-flex; flex-wrap: wrap; gap: 4px; }
.m4-btn {
  appearance: none; border: 1px solid var(--ig-border); background: var(--ig-surface); color: var(--ig-ink);
  font: 600 11.5px/1.2 var(--ig-font-body); padding: 6px 10px; cursor: pointer;
}
.m4-btn[aria-pressed="true"] { background: var(--ig-accent); color: var(--ig-on-accent); border-color: var(--ig-accent); }
.m4-btn:focus-visible, .m4-slider:focus-visible { outline: 2px solid var(--ig-accent); outline-offset: 2px; }
.m4-slider-wrap { display: inline-flex; align-items: center; gap: 8px; color: var(--ig-muted); font-size: 11.5px; }
.m4-slider { accent-color: var(--ig-accent); width: 130px; cursor: pointer; }
.m4-mono { font-family: var(--ig-font-mono); font-variant-numeric: tabular-nums; color: var(--ig-ink); font-weight: 700; }
.m4-stage-wrap {
  background: var(--ig-surface); border: 1px solid var(--ig-border); padding: 12px;
  display: grid; grid-template-columns: minmax(0, 1fr) 260px; gap: 14px; align-items: start;
}
.m4-stage svg { width: 100%; max-width: 100%; height: auto; display: block; }
.m4-inspector { border-left: 1px solid var(--ig-border); padding-left: 12px; font-size: 12px; line-height: 1.5; }
.m4-inspector h2 { margin: 0 0 6px; font-size: 13px; color: var(--ig-ink); font-family: var(--ig-font-display); }
.m4-metric-row { display: flex; justify-content: space-between; padding: 5px 0; border-bottom: 1px solid var(--ig-border); font-variant-numeric: tabular-nums; }
.m4-footer { margin-top: 10px; font-size: 11.5px; line-height: 1.5; color: var(--ig-muted); border-top: 1px solid var(--ig-border); padding-top: 8px; }
@media (max-width: 820px) {
  .m4-stage-wrap { grid-template-columns: 1fr; }
  .m4-inspector { border-left: 0; border-top: 1px solid var(--ig-border); padding-left: 0; padding-top: 10px; }
}
@media (prefers-reduced-motion: reduce) {
  * { transition: none !important; animation: none !important; }
}
`;
}

function buildAppScript() {
  return `(function () {
  'use strict';
  var model = window.createSceneModel();

  function render() {
    var snap = model.evaluate();
    var svg = document.getElementById('m4-stage-svg');
    var totalW = 760;
    var barX = 36;
    var barW = totalW - 72;
    var curX = barX;
    var fills = {
      upstream: 'var(--ig-up, #216655)',
      core: 'var(--ig-down, #b53d2d)',
      reserve: 'var(--ig-series-3, #7e9e96)'
    };

    var parts = [
      '<rect x="0" y="0" width="760" height="340" fill="var(--ig-surface, #fffdf8)"/>',
      '<text x="36" y="34" font-size="13" font-weight="700" fill="var(--ig-ink, #1e2421)">' + snap.beatLabel + ' · ' + snap.scenarioLabel + '</text>',
      '<text x="724" y="34" text-anchor="end" font-size="11.5" font-family="var(--ig-font-mono)" fill="var(--ig-muted, #555e59)">守恒总量 = ' + snap.metrics.totalMass + ' 单位 (R0)</text>'
    ];

    // Proportional continuous compartment geometry (Data IS the Geometry)
    for (var i = 0; i < snap.nodes.length; i++) {
      var n = snap.nodes[i];
      var segW = Math.max(40, (n.share / snap.metrics.totalMass) * barW);
      var selected = n.id === snap.selectedId;
      var strokeW = selected ? '2.5' : '1';
      var strokeColor = selected ? 'var(--ig-ink, #1e2421)' : 'var(--ig-surface, #fffdf8)';
      var centerX = curX + segW / 2;

      parts.push(
        '<g data-ig-entity="' + n.id + '" data-scene-node="' + n.id + '" style="cursor:pointer">' +
        '<rect x="' + curX.toFixed(1) + '" y="74" width="' + segW.toFixed(1) + '" height="118" fill="' + fills[n.id] + '" stroke="' + strokeColor + '" stroke-width="' + strokeW + '"/>' +
        '<text x="' + centerX.toFixed(1) + '" y="216" text-anchor="middle" font-size="12" font-weight="700" fill="var(--ig-ink, #1e2421)">' + n.label + '</text>' +
        '<text x="' + centerX.toFixed(1) + '" y="236" text-anchor="middle" font-size="11.5" font-family="var(--ig-font-mono)" fill="var(--ig-muted, #555e59)">' + n.share.toFixed(1) + ' (' + n.tier + ')</text>' +
        '</g>'
      );
      curX += segW;
    }

    // Bottom threshold gauge bar (shows congestion utilization directly)
    var utilW = Math.max(8, (snap.metrics.utilizationPct / 100) * barW);
    parts.push(
      '<text x="36" y="278" font-size="11.5" font-weight="600" fill="var(--ig-ink, #1e2421)">瓶颈拥塞占比（临界线 35%）</text>',
      '<rect x="36" y="290" width="' + barW + '" height="16" fill="var(--ig-subtle, #ebe6da)"/>',
      '<rect x="36" y="290" width="' + utilW.toFixed(1) + '" height="16" fill="var(--ig-down, #b53d2d)"/>',
      '<line x1="' + (36 + barW * 0.35).toFixed(1) + '" y1="284" x2="' + (36 + barW * 0.35).toFixed(1) + '" y2="312" stroke="var(--ig-ink, #1e2421)" stroke-width="1.5" stroke-dasharray="3 2"/>',
      '<text x="724" y="278" text-anchor="end" font-size="11.5" font-family="var(--ig-font-mono)" font-weight="700" fill="var(--ig-ink, #1e2421)">' + snap.metrics.utilizationPct.toFixed(1) + '%</text>'
    );

    svg.innerHTML = parts.join('');

    // Update controls
    document.querySelectorAll('[data-beat-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', Number(btn.getAttribute('data-beat-btn')) === snap.beatIndex ? 'true' : 'false');
    });
    document.querySelectorAll('[data-scenario-btn]').forEach(function (btn) {
      btn.setAttribute('aria-pressed', btn.getAttribute('data-scenario-btn') === snap.scenarioId ? 'true' : 'false');
    });
    var capSlider = document.getElementById('m4-cap-slider');
    var capVal = document.getElementById('m4-cap-val');
    if (capSlider) capSlider.value = String(snap.capacityFactor);
    if (capVal) capVal.textContent = snap.capacityFactor.toFixed(2) + 'x';

    // Update Entity Inspector
    var sel = snap.nodes.find(function (n) { return n.id === snap.selectedId; }) || snap.nodes[1];
    document.getElementById('m4-ins-title').textContent = sel.label + ' [' + sel.tier + ']';
    document.getElementById('m4-m-active').textContent = snap.metrics.activeFlow.toFixed(1);
    document.getElementById('m4-m-congestion').textContent = snap.metrics.congestionLoad.toFixed(1);
    document.getElementById('m4-m-reserve').textContent = snap.metrics.reserveBuffer.toFixed(1);
    document.getElementById('m4-m-inv').textContent = snap.invariants.every(function (x) { return x.pass; }) ? 'PASS (守恒成立)' : 'FAIL';
  }

  document.addEventListener('click', function (ev) {
    var beatBtn = ev.target && ev.target.closest ? ev.target.closest('[data-beat-btn]') : null;
    if (beatBtn) {
      model.setBeat(Number(beatBtn.getAttribute('data-beat-btn')));
      render();
      return;
    }
    var scenBtn = ev.target && ev.target.closest ? ev.target.closest('[data-scenario-btn]') : null;
    if (scenBtn) {
      model.setScenario(scenBtn.getAttribute('data-scenario-btn'));
      render();
      return;
    }
    var nodeEl = ev.target && ev.target.closest ? ev.target.closest('[data-scene-node]') : null;
    if (nodeEl) {
      model.selectNode(nodeEl.getAttribute('data-scene-node'));
      render();
    }
  });

  var capSlider = document.getElementById('m4-cap-slider');
  if (capSlider) {
    capSlider.addEventListener('input', function () {
      model.setCapacityFactor(Number(capSlider.value));
      render();
    });
  }

  // Mandatory Route A4 QA Bridge
  window.__SCENE_INSPECT__ = function () {
    return model.evaluate();
  };
  window.__SCENE_API__ = {
    setBeat: function (idx) { model.setBeat(idx); render(); },
    setScenario: function (id) { model.setScenario(id); render(); },
    snapshot: function () { return model.snapshot(); },
    restore: function (snap) { model.restore(snap); render(); }
  };

  render();
})();`;
}

export async function scaffoldScene({
  outDir,
  tier = '1a',
  worldId = 'ft-editorial',
  title = 'M4 动态空间推演场景',
  polarity = 'international'
}) {
  const cleanTier = String(tier).replace(/^tier/i, '').toLowerCase();
  if (!VALID_TIERS.has(cleanTier)) {
    throw new Error(`Invalid --tier "${tier}". Expected one of: 1a, 1b, 2, 3`);
  }
  const pack = await loadReportThemePack();
  const theme = lookupTheme(pack, worldId);
  if (!theme) {
    throw new Error(`Unknown --world "${worldId}". Available: ${Object.keys(pack.themes).join(', ')}`);
  }

  const absOut = resolve(outDir);
  await mkdir(absOut, { recursive: true });

  const themeCss = renderThemeCSS(theme, { wrapStyleTag: false, polarity, layout: 'custom' });
  const stylesCss = buildStylesCSS(themeCss);
  const modelJs = buildModelSource(cleanTier, title);
  const appJs = buildAppScript();
  const singleFile = cleanTier === '1a';

  const headCssBlock = singleFile
    ? `<style data-ig-theme="${escHtml(theme.id)}">\n${stylesCss}\n</style>`
    : `<link rel="stylesheet" href="./styles.css" />`;

  const scriptBlock = singleFile
    ? `<script data-ig-model="true">\n${modelJs}\n</script>\n<script data-ig-app="true">\n${appJs}\n</script>`
    : `<script src="./model.js"></script>\n<script src="./app.js"></script>`;

  const html = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>${escHtml(title)}</title>
${headCssBlock}
</head>
<body>
<main class="m4-shell">
  <header class="m4-header">
    <div>
      <div class="m4-kicker">ROUTE A4 · TIER ${escHtml(cleanTier.toUpperCase())} · ${escHtml(theme.id)}</div>
      <h1 class="m4-title">${escHtml(title)}</h1>
    </div>
  </header>

  <section class="m4-controls" aria-label="时间轴与反事实控制">
    <div class="m4-btn-group" role="group" aria-label="关键帧切换">
      <button type="button" class="m4-btn" data-beat-btn="0" aria-pressed="false">T0 基线</button>
      <button type="button" class="m4-btn" data-beat-btn="1" aria-pressed="false">T1 扰动</button>
      <button type="button" class="m4-btn" data-beat-btn="2" aria-pressed="true">T2 峰值瓶颈</button>
      <button type="button" class="m4-btn" data-beat-btn="3" aria-pressed="false">T3 恢复</button>
    </div>
    <div class="m4-btn-group" role="group" aria-label="情景对照">
      <button type="button" class="m4-btn" data-scenario-btn="baseline" aria-pressed="true">基线压力</button>
      <button type="button" class="m4-btn" data-scenario-btn="buffered" aria-pressed="false">缓冲干预</button>
    </div>
    <label class="m4-slider-wrap">
      <span>R2 缓冲系数</span>
      <input id="m4-cap-slider" class="m4-slider" type="range" min="0.5" max="2.0" step="0.05" value="1.0" />
      <span id="m4-cap-val" class="m4-mono">1.00x</span>
    </label>
  </section>

  <section class="m4-stage-wrap" data-ig-stage="primary">
    <div class="m4-stage">
      <svg id="m4-stage-svg" viewBox="0 0 760 340" role="img" aria-label="${escHtml(title)} 动态舞台"></svg>
    </div>
    <aside class="m4-inspector" aria-label="实体检视器">
      <h2 id="m4-ins-title">核心瓶颈腔 [R1]</h2>
      <div class="m4-metric-row"><span>有效流通 (R0)</span><span id="m4-m-active" class="m4-mono">—</span></div>
      <div class="m4-metric-row"><span>瓶颈积压 (R1)</span><span id="m4-m-congestion" class="m4-mono">—</span></div>
      <div class="m4-metric-row"><span>安全缓冲 (R2)</span><span id="m4-m-reserve" class="m4-mono">—</span></div>
      <div class="m4-metric-row"><span>守恒断言</span><span id="m4-m-inv" class="m4-mono">—</span></div>
    </aside>
  </section>

  <footer class="m4-footer">
    <strong>证据边界声明：</strong>R0 表示守恒总量与观测结构；R1 表示条件传导规则；R2 表示反事实缓冲系数与情景假设，不代表实测预测承诺。
  </footer>
</main>
${scriptBlock}
</body>
</html>
`;

  const files = [];
  const indexPath = join(absOut, 'index.html');
  await writeFile(indexPath, html, 'utf8');
  files.push(indexPath);

  if (!singleFile) {
    const cssPath = join(absOut, 'styles.css');
    const modelPath = join(absOut, 'model.js');
    const appPath = join(absOut, 'app.js');
    const vendorReadmePath = join(absOut, 'README-VENDOR.md');
    await writeFile(cssPath, stylesCss, 'utf8');
    await writeFile(modelPath, modelJs, 'utf8');
    await writeFile(appPath, appJs, 'utf8');
    const vendorHint =
      cleanTier === '1b' ? 'Place pinned local `vendor/gsap.min.js` and load via classic `<script src="./vendor/gsap.min.js"></script>`.'
      : cleanTier === '2' ? 'Place pinned local `vendor/pixi.min.js` + `vendor/gsap.min.js` and load via classic `<script src="..."></script>` (zero file:// CORS module errors).'
      : 'Place pinned local `vendor/three.min.js` and load via classic `<script src="./vendor/three.min.js"></script>` (keep pure JS `model.js` independent of WebGL).';
    await writeFile(vendorReadmePath, `# Tier ${cleanTier.toUpperCase()} Local Offline Vendor Notes\n\n${vendorHint}\n`, 'utf8');
    files.push(cssPath, modelPath, appPath, vendorReadmePath);
  }

  return { ok: true, tier: cleanTier, world: theme.id, outDir: absOut, entry: indexPath, files };
}

function parseArgs(argv) {
  const opts = { tier: '1a', world: 'ft-editorial', title: 'M4 动态空间推演场景', polarity: 'international', out: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--tier' && argv[i + 1]) opts.tier = argv[++i];
    else if ((a === '--world' || a === '--theme') && argv[i + 1]) opts.world = argv[++i];
    else if (a === '--title' && argv[i + 1]) opts.title = argv[++i];
    else if (a === '--polarity' && argv[i + 1]) opts.polarity = argv[++i];
    else if (a === '--out' && argv[i + 1]) opts.out = argv[++i];
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.out) {
    console.log(`Usage:
  node scripts/scaffold-scene.mjs --out <dir> [--tier 1a|1b|2|3] [--world <world-id>] [--title "<title>"] [--polarity international|cn-market]`);
    process.exit(opts.help ? 0 : 1);
  }
  const res = await scaffoldScene({ outDir: opts.out, tier: opts.tier, worldId: opts.world, title: opts.title, polarity: opts.polarity });
  console.log(JSON.stringify(res, null, 2));
}
