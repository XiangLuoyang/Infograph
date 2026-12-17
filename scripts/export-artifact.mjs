#!/usr/bin/env node
/**
 * Infograph V2.1 — Multi-Medium Artifact Exporter
 * Exports any offline HTML report, deck, flowchart, or M4 scene into:
 *   - High-DPI PNGs (--png, default 300 DPI -> crisp retina captures + per-slide PNGs for Deck mode)
 *   - Print-ready landscape PDF (--pdf)
 *   - Standalone theme-embedded SVG bundle (--svg-dir, opens cleanly in Figma/Illustrator/Keynote)
 *   - M4 dynamic scene keyframe PNG sequence (--beats via window.__SCENE_API__.setBeat)
 */
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, join, basename } from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const sha = (buf) => createHash('sha256').update(buf).digest('hex');

async function recordFile(path) {
  const buf = await readFile(path);
  return { path, bytes: buf.length, sha256: sha(buf) };
}

export async function exportArtifact(file, {
  outDir,
  png = false,
  pdf = false,
  svgDir = false,
  beats = false,
  dpi = 300,
  maxBeats = 8,
  viewport = { width: 1440, height: 900 }
} = {}) {
  const absFile = resolve(file);
  const absOut = resolve(outDir || join(resolve(absFile, '..'), 'export-' + basename(absFile).replace(/\.[^.]+$/, '')));
  await mkdir(absOut, { recursive: true });

  // Default to PNG + SVG bundle if no explicit export format was selected
  const wantPng = png || (!png && !pdf && !svgDir && !beats);
  const wantSvg = svgDir || (!png && !pdf && !svgDir && !beats);
  const wantPdf = pdf;
  const wantBeats = beats;
  const dpr = Math.min(3, Math.max(1, Number((dpi / 96).toFixed(2))));

  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch (e) {
    return { status: 'blocked', reason: 'Playwright not installed: ' + String(e.message ?? e), file: absFile, outputs: [] };
  }

  let browser;
  try {
    browser = await chromium.launch({ headless: true });
  } catch (e) {
    return { status: 'blocked', reason: 'Chromium launch failed: ' + String(e.message ?? e), file: absFile, outputs: [] };
  }

  const outputs = { pngs: [], slides: [], pdf: null, svgs: [], beats: [] };
  try {
    const context = await browser.newContext({
      offline: true,
      serviceWorkers: 'block',
      viewport,
      deviceScaleFactor: dpr,
      reducedMotion: 'reduce'
    });
    const page = await context.newPage();
    await page.goto(pathToFileURL(absFile).href, { waitUntil: 'load', timeout: 30000 });
    await page.waitForTimeout(250);

    // 1. High-DPI PNG export (+ per-slide export when Deck mode is active)
    if (wantPng) {
      const deckState = await page.evaluate(() => (window.IgDeck ? window.IgDeck.getState() : null));
      if (deckState && deckState.total > 0) {
        const slidesDir = join(absOut, 'slides');
        await mkdir(slidesDir, { recursive: true });
        for (let i = 0; i < deckState.total; i++) {
          await page.evaluate((idx) => window.IgDeck.go(idx), i);
          await page.waitForTimeout(120);
          const slidePath = join(slidesDir, `slide-${String(i + 1).padStart(2, '0')}.png`);
          await page.screenshot({ path: slidePath, fullPage: false });
          outputs.slides.push(await recordFile(slidePath));
        }
        await page.evaluate((orig) => window.IgDeck.go(orig), deckState.index);
      } else {
        const foldPath = join(absOut, 'desktop-fold.png');
        const fullPath = join(absOut, 'desktop-full.png');
        await page.screenshot({ path: foldPath, fullPage: false });
        await page.screenshot({ path: fullPath, fullPage: true });
        outputs.pngs.push(await recordFile(foldPath), await recordFile(fullPath));
      }
    }

    // 2. Standalone theme-embedded SVG extraction
    if (wantSvg) {
      const extracted = await page.evaluate(() => {
        const rootCs = getComputedStyle(document.documentElement);
        const tokenNames = new Set();
        for (const sheet of Array.from(document.styleSheets || [])) {
          let rules;
          try { rules = sheet.cssRules; } catch { continue; }
          if (!rules) continue;
          for (const rule of Array.from(rules)) {
            if (!rule.style) continue;
            for (let i = 0; i < rule.style.length; i++) {
              const prop = rule.style[i];
              if (prop.startsWith('--ig-')) tokenNames.add(prop);
            }
          }
        }
        const tokenLines = [];
        for (const prop of [...tokenNames].sort()) {
          const val = rootCs.getPropertyValue(prop).trim();
          if (val) tokenLines.push(`${prop}:${val};`);
        }
        const styleBlock = tokenLines.length ? `<style>:root{${tokenLines.join('')}}</style>` : '';
        const svgs = [...document.querySelectorAll('svg')].filter((el) => {
          const r = el.getBoundingClientRect();
          const cs = getComputedStyle(el);
          return r.width >= 60 && r.height >= 40 && cs.display !== 'none' && cs.visibility !== 'hidden';
        });
        return svgs.map((svg, idx) => {
          const clone = svg.cloneNode(true);
          if (!clone.getAttribute('xmlns')) clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
          const raw = clone.outerHTML;
          const injected = styleBlock ? raw.replace(/(<svg\b[^>]*>)/i, `$1${styleBlock}`) : raw;
          const id = (svg.id || svg.getAttribute('data-ig-chart') || `graphic-${idx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '-');
          return { index: idx + 1, id, svg: injected };
        });
      });

      if (extracted.length) {
        const svgsOut = join(absOut, 'svgs');
        await mkdir(svgsOut, { recursive: true });
        for (const item of extracted) {
          const p = join(svgsOut, `${String(item.index).padStart(2, '0')}-${item.id}.svg`);
          await writeFile(p, item.svg + '\n', 'utf8');
          outputs.svgs.push(await recordFile(p));
        }
      }
    }

    // 3. M4 Dynamic Scene Keyframe Beat Capture
    if (wantBeats) {
      const beatMeta = await page.evaluate(() => {
        if (!window.__SCENE_API__ || typeof window.__SCENE_API__.setBeat !== 'function') return null;
        const inspect = typeof window.__SCENE_INSPECT__ === 'function' ? window.__SCENE_INSPECT__() : {};
        const snap = typeof window.__SCENE_API__.snapshot === 'function' ? window.__SCENE_API__.snapshot() : null;
        const count = Number.isFinite(inspect?.beatCount) ? inspect.beatCount : 4;
        return { count, snap };
      });
      if (beatMeta) {
        const beatsOut = join(absOut, 'beats');
        await mkdir(beatsOut, { recursive: true });
        const total = Math.min(maxBeats, Math.max(1, beatMeta.count));
        for (let b = 0; b < total; b++) {
          await page.evaluate((idx) => window.__SCENE_API__.setBeat(idx), b);
          await page.waitForTimeout(120);
          const bp = join(beatsOut, `beat-${String(b).padStart(2, '0')}.png`);
          await page.screenshot({ path: bp, fullPage: false });
          outputs.beats.push({ beat: b, ...(await recordFile(bp)) });
        }
        if (beatMeta.snap) {
          await page.evaluate((s) => window.__SCENE_API__.restore(s), beatMeta.snap);
        }
      }
    }

    // 4. Print-Ready Landscape PDF Export
    if (wantPdf) {
      const pdfPath = join(absOut, 'report.pdf');
      await page.emulateMedia({ media: 'print' });
      await page.pdf({
        path: pdfPath,
        format: 'A4',
        landscape: true,
        printBackground: true,
        margin: { top: '12mm', right: '12mm', bottom: '12mm', left: '12mm' }
      });
      outputs.pdf = await recordFile(pdfPath);
    }

    const manifest = {
      version: 1,
      status: 'pass',
      source: absFile,
      outDir: absOut,
      dpi,
      deviceScaleFactor: dpr,
      viewport,
      outputs
    };
    await writeFile(join(absOut, 'export-manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    return manifest;
  } finally {
    await browser.close();
  }
}

function parseArgs(argv) {
  const opts = { file: null, out: null, png: false, pdf: false, svgDir: false, beats: false, dpi: 300, maxBeats: 8, viewport: { width: 1440, height: 900 }, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--png') opts.png = true;
    else if (a === '--pdf') opts.pdf = true;
    else if (a === '--svg-dir') opts.svgDir = true;
    else if (a === '--beats') opts.beats = true;
    else if (a === '--dpi' && argv[i + 1]) opts.dpi = Number(argv[++i]);
    else if (a === '--max-beats' && argv[i + 1]) opts.maxBeats = Number(argv[++i]);
    else if (a === '--out' && argv[i + 1]) opts.out = argv[++i];
    else if (a === '--viewport' && argv[i + 1]) {
      const m = /^(\d+)x(\d+)$/i.exec(argv[++i]);
      if (!m) throw new Error('Invalid --viewport format (expected WxH, e.g. 1440x900)');
      opts.viewport = { width: Number(m[1]), height: Number(m[2]) };
    } else if (!a.startsWith('-') && !opts.file) opts.file = a;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.file) {
    console.log(`Usage:
  node scripts/export-artifact.mjs <artifact.html> [--out <dir>] [--png] [--dpi 300] [--pdf] [--svg-dir] [--beats] [--max-beats 8] [--viewport 1440x900]`);
    process.exit(opts.help ? 0 : 1);
  }
  const res = await exportArtifact(opts.file, {
    outDir: opts.out,
    png: opts.png,
    pdf: opts.pdf,
    svgDir: opts.svgDir,
    beats: opts.beats,
    dpi: opts.dpi,
    maxBeats: opts.maxBeats,
    viewport: opts.viewport
  });
  console.log(JSON.stringify(res, null, 2));
  if (res.status !== 'pass') process.exit(1);
}
