import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { parseSlots, inspectShellSlots, assembleReport, evaluateDataAssertions } from './assemble-report.mjs';
import { renderChart } from '../skills/infograph-master/visual-intelligence/chart-craft.mjs';
import { recommendForIntent } from './recommend-charts.mjs';

const work = await mkdtemp(join(tmpdir(), 'ig-assemble-'));
try {
  const slotsDir = join(work, 'slots');
  await mkdir(slotsDir, { recursive: true });

  // Free-form asymmetric editorial layout (Hero Stage + Narrow Side Rail + Bottom Strip — zero forced card wall)
  const shellHtml = `<!doctype html>
<html lang="zh-CN">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>模块化槽位装配样板 · 固态电池研发与交付评估</title>
<!-- @theme -->
<style>
  html, body { margin: 0; padding: 0; background: var(--ig-canvas); color: var(--ig-ink); }
  .page { max-width: 1080px; margin: 0 auto; padding: 18px 22px 28px; }
  .mast { border-bottom: 2px solid var(--ig-ink); padding-bottom: 10px; margin-bottom: 16px; }
  .asym { display: grid; grid-template-columns: minmax(0, 1.85fr) minmax(260px, 1fr); gap: 18px; align-items: start; margin-bottom: 18px; }
  .stage { background: var(--ig-surface); border: 1px solid var(--ig-border); padding: 14px; border-radius: var(--ig-radius); }
  .rail { display: flex; flex-direction: column; gap: 14px; }
  .strip { border-top: 1px solid var(--ig-border); padding-top: 14px; }
  @media (max-width: 780px) { .asym { grid-template-columns: 1fr; } }
</style>
</head>
<body>
<main class="page">
  <header class="mast">
    <div class="ig-kicker">SLOT-BASED MODULAR ASSEMBLY · SPIRIT VS FORM SAFE</div>
    <h1 class="ig-h1">固态电池模组：结构叠层、成本守恒与良率监控</h1>
    <p class="ig-note" style="margin:4px 0 0">自由非对称编排（左主舞台 + 右侧窄轨 + 底部趋势带），所有图表按槽宽独立渲染，最后统一注入视觉世界。</p>
  </header>

  <section class="asym">
    <div class="stage">
      <!-- @slot id="hero-exploded" width="660" intent="硬件叠层等距爆炸图" -->
    </div>
    <aside class="rail">
      <div class="stage">
        <!-- @slot id="rail-radar" width="340" intent="多维能力雷达对比" -->
      </div>
      <div class="stage">
        <!-- @slot id="rail-cutaway" width="340" intent="电芯同心剖切截面" -->
      </div>
    </aside>
  </section>

  <section class="strip stage">
    <!-- @slot id="bottom-spark" width="980" intent="核心指标迷你趋势表" -->
  </section>
</main>
<!-- @interact -->
</body>
</html>`;

  const shellPath = join(work, 'shell.html');
  await writeFile(shellPath, shellHtml, 'utf8');

  // 1. parseSlots extracts all 4 slots with exact widths
  const parsed = parseSlots(shellHtml);
  assert.equal(parsed.length, 4);
  assert.equal(parsed[0].id, 'hero-exploded');
  assert.equal(parsed[0].width, 660);

  // 2. --exclude prevents repeating already-used chart types across slots
  const r1 = recommendForIntent('雷达图 多维指标对比', 3);
  assert.equal(r1.matches[0].chart, 'radar-profile');
  const r2 = recommendForIntent('雷达图 多维指标对比', 3, { exclude: ['radar-profile'] });
  assert.ok(!r2.matches.some(m => m.chart === 'radar-profile'));

  // 3. Populate 3 slots as JSON specs (auto-rendered at exact slot width) and 1 as pre-rendered SVG
  await writeFile(join(slotsDir, 'hero-exploded.json'), JSON.stringify({
    type: 'exploded-layers',
    title: '01 · 固态电池模组等距叠层结构（660px 主舞台）',
    subtitle: '垂直装配轴对齐 5 大核心结构层，编号引线标出厚度与材料',
    layers: [
      { label: '阳极氧化铝上盖', spec: '1.2mm · IP67 激光焊', thickness: 9 },
      { label: 'BMS 传感均衡主板', spec: '1.6mm · 12路采压', thickness: 8, highlight: true },
      { label: '相变导热硅胶垫', spec: '0.8mm · 6W/m·K', thickness: 7 },
      { label: '固态叠片电芯阵列', spec: '18mm · 380Wh/kg', thickness: 15 },
      { label: '微通道液冷底壳', spec: '4.5mm · 双回路均温', thickness: 12 }
    ]
  }), 'utf8');

  await writeFile(join(slotsDir, 'rail-radar.json'), JSON.stringify({
    type: 'radar-profile',
    title: '02 · 综合能力雷达',
    subtitle: '本代模组 vs 上代基准',
    axes: ['能量密度', '快充', '安全', '成本', '循环寿命'],
    series: [
      { name: '固态 V2', values: [94, 88, 96, 74, 90], highlight: true },
      { name: '液态 V1', values: [78, 82, 76, 88, 80] }
    ]
  }), 'utf8');

  // Pre-rendered SVG slot (verifies direct .svg passthrough)
  const preRenderedCutaway = renderChart('cutaway-layers', {
    id: 'slot-rail-cutaway',
    title: '03 · 单体剖切截面',
    unit: 'mm',
    width: 340,
    shells: [
      { label: '铝塑封装', thickness: 3 },
      { label: '固态电解质', thickness: 5, highlight: true },
      { label: '正负极叠片', thickness: 7, role: 'risk' }
    ]
  });
  await writeFile(join(slotsDir, 'rail-cutaway.svg'), preRenderedCutaway, 'utf8');

  await writeFile(join(slotsDir, 'bottom-spark.json'), JSON.stringify({
    type: 'sparkline-matrix',
    title: '04 · 产线核心指标迷你趋势表（980px 跨栏）',
    subtitle: '连续 7 周良率、能量密度、单瓦时成本与温升跟踪',
    rows: [
      { label: '电芯直通良率', values: [91.2, 92.4, 93.8, 94.5, 95.6, 96.4, 97.2], unit: '%' },
      { label: 'Pack 能量密度', values: [342, 350, 358, 366, 372, 376, 380], unit: 'Wh/kg' },
      { label: 'BOM 单位成本', values: [1.18, 1.12, 1.05, 0.99, 0.94, 0.89, 0.84], unit: '元/Wh' }
    ]
  }), 'utf8');

  // 4. Inspect shows all 4 slots matched
  const inspected = await inspectShellSlots(shellPath, slotsDir);
  assert.equal(inspected.slotCount, 4);
  assert.ok(inspected.slots.every(s => s.source !== null));

  // 5. Assemble with two different Visual Worlds (zero-rework theme swap!)
  const ft = await assembleReport({ shellHtml, slotsDir, themeId: 'ft-editorial' });
  const braun = await assembleReport({ shellHtml, slotsDir, themeId: 'braun-instrument', polarity: 'cn-market' });
  assert.equal(ft.slotCount, 4);
  assert.ok(ft.html.includes('data-ig-theme="ft-editorial"') && ft.html.includes('data-ig-chart="exploded-layers"') && ft.html.includes('data-ig-chart="sparkline-matrix"'));
  assert.ok(braun.html.includes('data-ig-theme="braun-instrument"') && braun.html.includes('IgInteract.init'));
  const custom = await assembleReport({ shellHtml, slotsDir, themeId: 'ft-editorial', layout: 'custom' });
  const comparison = await assembleReport({ shellHtml, slotsDir, themeId: 'ft-editorial', layout: 'comparison' });
  assert.equal(custom.layout, 'custom');
  assert.deepEqual(custom.slots, ft.slots);
  assert.ok(!custom.html.includes('.ig-kpis'));
  assert.equal(comparison.layout, 'comparison');
  assert.ok(comparison.html.includes('data-ig-layout-css="comparison"'));
  assert.deepEqual(comparison.slots, custom.slots);

  // Verify theme base layer injects before shell <style> even without <!-- @theme -->
  const noMarkerShell = shellHtml.replace('<!-- @theme -->\n', '');
  const autoPlaced = await assembleReport({ shellHtml: noMarkerShell, slotsDir, themeId: 'tufte-unigrid', layout: 'custom', includeInteract: false });
  const themeIdx = autoPlaced.html.indexOf('data-ig-theme="tufte-unigrid"');
  const shellStyleIdx = autoPlaced.html.indexOf('html, body { margin: 0;');
  assert.ok(themeIdx > -1 && shellStyleIdx > themeIdx, 'Theme base layer must precede custom <style> when <!-- @theme --> is omitted');
  assert.ok(!autoPlaced.html.includes('IgInteract.init'), 'includeInteract=false must omit IgInteract runtime');

  // Verify special String.prototype.replace "$" sequences ($$, $&, $') in slot content are preserved verbatim
  const dollarSlotDir = join(work, 'dollar-slots');
  await mkdir(dollarSlotDir, { recursive: true });
  const dollarToken = "Price $$100 · Margin $& · Note $' verbatim";
  await writeFile(join(dollarSlotDir, 'dollar.html'), `<div data-dollar="1">${dollarToken}</div>`, 'utf8');
  const dollarShell = '<!doctype html><html><head><!-- @theme --></head><body><!-- @slot id="dollar" --></body></html>';
  const dollarRes = await assembleReport({ shellHtml: dollarShell, slotsDir: dollarSlotDir, themeId: 'ft-editorial', layout: 'custom', includeInteract: false });
  assert.ok(dollarRes.html.includes(dollarToken), 'Slot replacement must preserve $$, $&, and $\' literally');

  // 6. V2.1 Single-Source Data Binding, Conservation Assertions, Data Drawer, and Dual-Width Responsive Slots
  const ssoDir = join(work, 'sso-slots');
  await mkdir(ssoDir, { recursive: true });
  const singleSourceData = {
    meta: { period: '2026 Q3', unit: '亿元', source: 'R0 财务实测' },
    metrics: {
      total: 124.5,
      east: 52.0,
      west: 40.5,
      south: 32.0,
      grossMargin: 0.42
    },
    chartItems: [
      { entity: 'east', label: '华东大区', value: 52.0, highlight: true },
      { entity: 'west', label: '华西大区', value: 40.5 },
      { entity: 'south', label: '华南大区', value: 32.0 }
    ],
    assertions: [
      { name: 'regional-sum', op: 'sumEq', paths: ['metrics.east', 'metrics.west', 'metrics.south'], target: 'metrics.total', tolerance: 0.01 },
      { name: 'chart-items-sum', op: 'sumEq', arrayPath: 'chartItems', field: 'value', target: 'metrics.total', tolerance: 0.01 },
      { name: 'margin-range', op: 'between', path: 'metrics.grossMargin', min: 0, max: 1 }
    ],
    tables: [
      {
        id: 'regional-ledger',
        title: '区域营收台账 (R0)',
        columns: ['区域', '营收 (亿元)'],
        rows: [
          { entity: 'east', cells: ['华东大区', '52.0'] },
          { entity: 'west', cells: ['华西大区', '40.5'] },
          { entity: 'south', cells: ['华南大区', '32.0'] }
        ]
      }
    ]
  };
  await writeFile(join(ssoDir, 'regions.json'), JSON.stringify({
    type: 'direct-bar',
    title: '{{meta.period}} 区域营收分布',
    unit: '{{meta.unit}}',
    items: { $ref: 'chartItems' }
  }), 'utf8');
  const ssoShell = `<!doctype html><html><head><!-- @theme --></head><body><main>
    <h1>{{meta.period}} 总营收 {{metrics.total}}{{meta.unit}}</h1>
    <!-- @slot id="regions" width="760" -->
    <!-- @data-drawer -->
  </main><!-- @interact --></body></html>`;
  const ssoRes = await assembleReport({
    shellHtml: ssoShell,
    slotsDir: ssoDir,
    themeId: 'ft-editorial',
    layout: 'custom',
    data: singleSourceData,
    includeDataDrawer: true,
    responsiveSlots: true
  });
  assert.equal(ssoRes.assertions.passed, 3);
  assert.equal(ssoRes.hasDataDrawer, true);
  assert.ok(ssoRes.html.includes('2026 Q3 总营收 124.5亿元'), 'Shell tokens must resolve from single-source data');
  assert.ok(ssoRes.html.includes('class="ig-slot-responsive"') && ssoRes.html.includes('id="slot-regions"') && ssoRes.html.includes('id="slot-regions-mobile"'), 'Responsive slot must emit desktop + mobile SVGs with distinct IDs');
  assert.ok(ssoRes.html.includes('viewBox="0 0 760 ') && ssoRes.html.includes('viewBox="0 0 360 '), 'Responsive slot must render at 760px desktop and 360px mobile widths');
  assert.ok(ssoRes.html.includes('class="ig-data-drawer"') && ssoRes.html.includes('data-ig-csv-table="regional-ledger"'), 'Data drawer and offline CSV button must render');

  // Verify conservation failure blocks assembly
  const driftedData = structuredClone(singleSourceData);
  driftedData.metrics.total = 999;
  const driftedAudit = evaluateDataAssertions(driftedData);
  assert.equal(driftedAudit.failed.length, 2);
  await assert.rejects(
    () => assembleReport({ shellHtml: ssoShell, slotsDir: ssoDir, themeId: 'ft-editorial', data: driftedData }),
    /Data conservation assertion\(s\) failed/
  );

  // Verify unresolved template token blocks assembly
  await assert.rejects(
    () => assembleReport({ shellHtml: ssoShell.replace('{{metrics.total}}', '{{metrics.missingKey}}'), slotsDir: ssoDir, themeId: 'ft-editorial', data: singleSourceData }),
    /Unresolved data token/
  );

  // Verify responsive slot CSS fallback still injects when includeInteract=false
  const noIntResp = await assembleReport({
    shellHtml: ssoShell,
    slotsDir: ssoDir,
    themeId: 'ft-editorial',
    layout: 'custom',
    data: singleSourceData,
    responsiveSlots: true,
    includeInteract: false
  });
  assert.ok(noIntResp.html.includes('data-ig-responsive-slots="true"'), 'Responsive slot CSS must still emit when --no-interact is set');

  // Persist demo artifact in qa-output for Playwright QA verification
  const demoOut = resolve('qa-output/modular-assembled-demo.html');
  await mkdir(resolve('qa-output'), { recursive: true });
  await writeFile(demoOut, ft.html, 'utf8');

  console.log(`test-assemble-report: PASS (4 slots assembled: 3 json->svg + 1 svg, 2 visual worlds verified -> ${demoOut})`);
} finally {
  await rm(work, { recursive: true, force: true });
}
