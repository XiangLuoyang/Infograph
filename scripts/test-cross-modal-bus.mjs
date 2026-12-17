import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { assembleReport } from './assemble-report.mjs';
import { checkReport } from './check-report.mjs';

const work = await mkdtemp(join(tmpdir(), 'ig-cross-modal-'));
try {
  const slotsDir = join(work, 'slots');
  await mkdir(slotsDir, { recursive: true });

  const data = {
    meta: { period: '2026 Q3', unit: 'ms', source: 'R0 生产链路观测' },
    metrics: { p99: 840, pay: 520, auth: 140, order: 180 },
    latencyItems: [
      { entity: 'pay', label: '支付服务', value: 520, role: 'risk', highlight: true },
      { entity: 'order', label: '订单服务', value: 180 },
      { entity: 'auth', label: '鉴权服务', value: 140 }
    ],
    assertions: [
      { name: 'latency-sum', op: 'sumEq', paths: ['metrics.pay', 'metrics.order', 'metrics.auth'], target: 'metrics.p99', tolerance: 0.01 }
    ],
    tables: [
      {
        id: 'service-ledger',
        title: '核心服务延迟台账 (R0)',
        columns: ['服务节点', 'P99 延迟 (ms)', '状态'],
        rows: [
          { entity: 'pay', cells: ['支付服务', '520', '瓶颈'] },
          { entity: 'order', cells: ['订单服务', '180', '正常'] },
          { entity: 'auth', cells: ['鉴权服务', '140', '正常'] }
        ]
      }
    ]
  };

  await writeFile(join(slotsDir, 'm1-chart.json'), JSON.stringify({
    type: 'direct-bar',
    title: 'M1 · 核心服务 P99 延迟拆解',
    unit: 'ms',
    items: { $ref: 'latencyItems' }
  }), 'utf8');

  const shellHtml = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>跨模态联动验证</title>
<!-- @theme -->
<style>
  body { margin: 0; background: var(--ig-canvas); color: var(--ig-ink); font-family: var(--ig-font-body); }
  main { max-width: 980px; margin: 0 auto; padding: 20px; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 16px 0; }
  .card { background: var(--ig-surface); border: 1px solid var(--ig-border); padding: 14px; }
  @media (max-width: 640px) { .grid { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<main>
  <h1>{{meta.period}} 跨模态延迟诊断：端到端 P99 达 {{metrics.p99}}{{meta.unit}}</h1>
  <div class="ig-preset-bar" style="margin:10px 0">
    <button type="button" class="ig-preset" data-ig-scenario="baseline" aria-pressed="true">基线无熔断</button>
    <button type="button" class="ig-preset" data-ig-scenario="mitigated" aria-pressed="false">指数退避 + 熔断</button>
  </div>
  <div class="ig-inspector" data-ig-inspector hidden>
    <div>
      <div class="ig-inspector-title" data-ig-inspector-title></div>
      <div class="ig-inspector-meta" data-ig-inspector-meta></div>
    </div>
    <button type="button" class="ig-preset" data-ig-clear-inspect>清除聚焦</button>
  </div>
  <section class="card">
    <!-- @slot id="m1-chart" width="820" -->
  </section>
  <section class="grid">
    <div class="card">
      <h2>M2 · 链路拓扑</h2>
      <svg width="320" height="110" viewBox="0 0 320 110">
        <g class="fc-node" data-node-id="auth" data-ig-label="鉴权服务" data-ig-value="140ms" data-ig-beat="1"><rect x="10" y="30" width="80" height="44" fill="#ebe6da" stroke="#1e2421"/><text x="50" y="56" text-anchor="middle" font-size="12" fill="#1e2421">鉴权</text></g>
        <g class="fc-node" data-node-id="pay" data-ig-label="支付服务" data-ig-value="520ms" data-ig-detail="重试放大瓶颈" data-ig-beat="3"><rect x="120" y="30" width="80" height="44" fill="#ebe6da" stroke="#b53d2d"/><text x="160" y="56" text-anchor="middle" font-size="12" fill="#1e2421">支付</text></g>
      </svg>
    </div>
    <div class="card">
      <h2>M3 · 物理阀门部件 + M4 仿真</h2>
      <svg width="320" height="110" viewBox="0 0 320 110">
        <g data-ig-part="auth"><rect x="10" y="30" width="80" height="44" fill="#28594f"/><text x="50" y="56" text-anchor="middle" font-size="12" fill="#ffffff">阀A</text></g>
        <g data-ig-part="pay"><rect x="120" y="30" width="80" height="44" fill="#b53d2d"/><text x="160" y="56" text-anchor="middle" font-size="12" fill="#ffffff">支付阀</text></g>
      </svg>
      <div id="m4-readout" style="font-size:12px;margin-top:6px">beat=0, scenario=baseline</div>
    </div>
  </section>
  <!-- @data-drawer -->
</main>
<script>
  window.__M4_LOG__ = { beat: 0, scenario: 'baseline' };
  window.__SCENE_API__ = {
    setBeat: function(b) { window.__M4_LOG__.beat = b; document.getElementById('m4-readout').textContent = 'beat=' + b + ', scenario=' + window.__M4_LOG__.scenario; },
    setScenario: function(s) { window.__M4_LOG__.scenario = s; document.getElementById('m4-readout').textContent = 'beat=' + window.__M4_LOG__.beat + ', scenario=' + s; }
  };
</script>
<!-- @interact -->
</body>
</html>`;

  const assembled = await assembleReport({
    shellHtml,
    slotsDir,
    themeId: 'ft-editorial',
    layout: 'custom',
    data,
    includeDataDrawer: true,
    responsiveSlots: true
  });

  const outHtml = join(work, 'cross-modal.html');
  await writeFile(outHtml, assembled.html, 'utf8');

  // 1. Run checkReport (verifies desktop+mobile visual QA & zero unused-ig-interact warning)
  const qa = await checkReport(outHtml, { out: join(work, 'qa'), layoutHistory: null });
  assert.equal(qa.status, 'pass', `Expected checkReport PASS, got: ${JSON.stringify(qa.viewports.map((v) => v.blocking))}`);
  for (const vp of qa.viewports) {
    assert.ok(!vp.warnings.some((w) => w.kind === 'unused-ig-interact'), 'Cross-modal hooks must suppress unused-ig-interact');
  }

  // 2. Verify live IgStateBus interactions + dual-width responsive slot switching in Chromium
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
    await page.goto(pathToFileURL(outHtml).href);

    // Desktop responsive slot check: 820px visible, 360px hidden
    const desktopVis = await page.evaluate(() => {
      const d = getComputedStyle(document.querySelector('.ig-slot-desktop')).display;
      const m = getComputedStyle(document.querySelector('.ig-slot-mobile')).display;
      return { d, m };
    });
    assert.equal(desktopVis.d, 'block');
    assert.equal(desktopVis.m, 'none');

    // Click M2 flowchart node [data-node-id="pay"] -> must drive M1, M2, M3, M4, M5 & Inspector!
    await page.click('.fc-node[data-node-id="pay"]');
    const afterClick = await page.evaluate(() => ({
      bus: window.IgStateBus.getState(),
      m4: window.__M4_LOG__,
      m1PayActive: document.querySelector('.ig-slot-desktop [data-ig-entity="pay"]')?.getAttribute('data-ig-active'),
      m1AuthDim: document.querySelector('.ig-slot-desktop [data-ig-entity="auth"]')?.getAttribute('data-ig-dim'),
      m3PayActive: document.querySelector('[data-ig-part="pay"]')?.getAttribute('data-ig-active'),
      m3AuthDim: document.querySelector('[data-ig-part="auth"]')?.getAttribute('data-ig-dim'),
      m5PayActive: document.querySelector('tr[data-ig-entity="pay"]')?.getAttribute('data-ig-active'),
      inspectorHidden: document.querySelector('[data-ig-inspector]')?.hasAttribute('hidden'),
      inspectorTitle: document.querySelector('[data-ig-inspector-title]')?.textContent
    }));
    assert.equal(afterClick.bus.entityId, 'pay');
    assert.equal(afterClick.bus.timeIndex, 3);
    assert.equal(afterClick.m4.beat, 3);
    assert.equal(afterClick.m1PayActive, 'true');
    assert.equal(afterClick.m1AuthDim, 'true');
    assert.equal(afterClick.m3PayActive, 'true');
    assert.equal(afterClick.m3AuthDim, 'true');
    assert.equal(afterClick.m5PayActive, 'true');
    assert.equal(afterClick.inspectorHidden, false);
    assert.equal(afterClick.inspectorTitle, '支付服务');

    // Click scenario preset -> must update M4 scenario & aria-pressed
    await page.click('[data-ig-scenario="mitigated"]');
    const afterScenario = await page.evaluate(() => ({
      m4: window.__M4_LOG__,
      pressed: document.querySelector('[data-ig-scenario="mitigated"]')?.getAttribute('aria-pressed')
    }));
    assert.equal(afterScenario.m4.scenario, 'mitigated');
    assert.equal(afterScenario.pressed, 'true');

    // Press Escape -> must clear spotlight and hide inspector
    await page.keyboard.press('Escape');
    const afterEsc = await page.evaluate(() => ({
      entityId: window.IgStateBus.getState().entityId,
      inspectorHidden: document.querySelector('[data-ig-inspector]')?.hasAttribute('hidden'),
      m3Dim: document.querySelector('[data-ig-part="auth"]')?.getAttribute('data-ig-dim')
    }));
    assert.equal(afterEsc.entityId, null);
    assert.equal(afterEsc.inspectorHidden, true);
    assert.equal(afterEsc.m3Dim, null);

    // Mobile viewport check: 360px visible, 820px hidden
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileVis = await page.evaluate(() => ({
      d: getComputedStyle(document.querySelector('.ig-slot-desktop')).display,
      m: getComputedStyle(document.querySelector('.ig-slot-mobile')).display
    }));
    assert.equal(mobileVis.d, 'none');
    assert.equal(mobileVis.m, 'block');
  } finally {
    await browser.close();
  }

  console.log('test-cross-modal-bus: PASS (M1+M2+M3+M4+M5 IgStateBus linkage, Escape reset, single-source assertions, and 1440/390 responsive dual-width slots verified in Chromium)');
} finally {
  await rm(work, { recursive: true, force: true });
}
