import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, mkdir, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { assembleReport } from './assemble-report.mjs';
import { scaffoldScene } from './scaffold-scene.mjs';
import { exportArtifact } from './export-artifact.mjs';

const work = await mkdtemp(join(tmpdir(), 'ig-export-artifact-'));
try {
  // 1. Build a 3-slide Presentation Deck report via assembleReport(--mode deck)
  const slotsDir = join(work, 'slots');
  await mkdir(slotsDir, { recursive: true });
  await writeFile(join(slotsDir, 'rev-bar.json'), JSON.stringify({
    type: 'direct-bar',
    title: '区域营收分布 (亿元)',
    unit: '亿',
    items: [
      { entity: 'east', label: '华东', value: 52.0, highlight: true },
      { entity: 'west', label: '华西', value: 40.5 },
      { entity: 'south', label: '华南', value: 32.0 }
    ]
  }), 'utf8');

  const deckShell = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8" /><meta name="viewport" content="width=device-width,initial-scale=1" /><title>演示分镜模式验证</title><!-- @theme -->
<style>body{margin:0;background:var(--ig-canvas);color:var(--ig-ink);font-family:var(--ig-font-body)}main{max-width:1080px;margin:0 auto;padding:24px}</style>
</head><body><main>
  <section data-ig-slide="1"><h1>第 1 幕 · 核心总论断</h1><p>三区域合计 124.5 亿元，华东贡献 41.8%。</p></section>
  <section data-ig-slide="2"><h2>第 2 幕 · 量化证据</h2><!-- @slot id="rev-bar" width="760" --></section>
  <section data-ig-slide="3"><h2>第 3 幕 · 行动决策</h2><p>优先扩充华东与华西核心供给能力。</p></section>
</main><!-- @interact --></body></html>`;

  const assembled = await assembleReport({
    shellHtml: deckShell,
    slotsDir,
    themeId: 'ft-editorial',
    layout: 'custom',
    mode: 'deck'
  });
  assert.equal(assembled.mode, 'deck');
  const deckPath = join(work, 'deck.html');
  await writeFile(deckPath, assembled.html, 'utf8');

  // Verify live keyboard navigation in Chromium
  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    await page.goto(pathToFileURL(deckPath).href);
    const s0 = await page.evaluate(() => window.IgDeck.getState());
    assert.deepEqual(s0, { index: 0, total: 3, overview: false });
    await page.keyboard.press('ArrowRight');
    const s1 = await page.evaluate(() => window.IgDeck.getState());
    assert.equal(s1.index, 1);
    await page.keyboard.press('g');
    const sOv = await page.evaluate(() => window.IgDeck.getState());
    assert.equal(sOv.overview, true);
    await page.keyboard.press('Home');
    const sHome = await page.evaluate(() => window.IgDeck.getState());
    assert.deepEqual(sHome, { index: 0, total: 3, overview: false });
  } finally {
    await browser.close();
  }

  // 2. Export Deck to per-slide high-DPI PNGs + Landscape PDF + Standalone theme-embedded SVGs
  const deckExportOut = join(work, 'deck-export');
  const deckExp = await exportArtifact(deckPath, {
    outDir: deckExportOut,
    png: true,
    pdf: true,
    svgDir: true,
    dpi: 200
  });
  assert.equal(deckExp.status, 'pass');
  assert.equal(deckExp.outputs.slides.length, 3, 'Expected 3 per-slide PNG exports');
  assert.ok(deckExp.outputs.pdf && existsSync(deckExp.outputs.pdf.path));
  const pdfHead = (await readFile(deckExp.outputs.pdf.path)).subarray(0, 5).toString('utf8');
  assert.equal(pdfHead, '%PDF-', 'Exported PDF must start with %PDF-');
  assert.ok(existsSync(join(deckExportOut, 'export-manifest.json')));

  // Note: SVG sits on slide 2 (hidden on slide 0), so verify SVG extraction on a scroll-mode report too
  const scrollRes = await assembleReport({ shellHtml: deckShell, slotsDir, themeId: 'ft-editorial', layout: 'custom', mode: 'scroll' });
  const scrollPath = join(work, 'scroll.html');
  await writeFile(scrollPath, scrollRes.html, 'utf8');
  const scrollExp = await exportArtifact(scrollPath, { outDir: join(work, 'scroll-export'), png: true, svgDir: true, dpi: 200 });
  assert.equal(scrollExp.outputs.pngs.length, 2);
  assert.equal(scrollExp.outputs.svgs.length, 1);
  const svgText = await readFile(scrollExp.outputs.svgs[0].path, 'utf8');
  assert.ok(svgText.includes('xmlns="http://www.w3.org/2000/svg"') && svgText.includes('--ig-ink:'), 'Standalone SVG must embed xmlns and resolved --ig-* theme tokens');

  // 3. Export M4 Scene beats sequence
  const sceneDir = join(work, 'scene');
  const sc = await scaffoldScene({ outDir: sceneDir, tier: '1a', worldId: 'imhof-atlas', title: 'M4 帧序列导出验证' });
  const sceneExp = await exportArtifact(sc.entry, { outDir: join(work, 'scene-export'), beats: true, dpi: 150 });
  assert.equal(sceneExp.status, 'pass');
  assert.equal(sceneExp.outputs.beats.length, 4, 'Expected 4 M4 beat keyframe PNGs');

  console.log('test-export-artifact: PASS (Deck mode keyboard nav, per-slide PNGs, landscape PDF, standalone themed SVGs, and 4 M4 beat keyframes verified)');
} finally {
  await rm(work, { recursive: true, force: true });
}
