import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { PNG } from 'pngjs';
import { detectGlassCavities } from './calibrate-metaphor-plates.mjs';
import { auditMetaphorBrowser } from './check-metaphor.mjs';
import { vendorStatus, syncVendorLibs, verifyVendorDir } from './vendor-sync.mjs';
import { renderExploded3DDocument } from '../skills/infograph-master/visual-intelligence/exploded-3d.mjs';

const work = await mkdtemp(join(tmpdir(), 'ig-v23-modalities-'));
try {
  // 1. Track B2 Cavity Detection on synthetic orthographic empty-glass PNG plate (3 dark-walled glass chambers)
  const w = 320, h = 180;
  const png = new PNG({ width: w, height: h });
  const setPx = (x, y, r, g, b) => {
    const idx = (y * w + x) * 4;
    png.data[idx] = r; png.data[idx + 1] = g; png.data[idx + 2] = b; png.data[idx + 3] = 255;
  };
  // Fill clean warm paper backdrop #F8F7F2
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) setPx(x, y, 248, 247, 242);
  // Draw 3 closed dark-steel chambers (#242C2F) with clear light interior (#EEF2F0) below top 25% safe zone
  const chambers = [[30, 54, 70, 100], [125, 54, 70, 100], [220, 54, 70, 100]];
  for (const [cx, cy, cw, ch] of chambers) {
    for (let y = cy; y < cy + ch; y++) {
      for (let x = cx; x < cx + cw; x++) {
        const isWall = x < cx + 5 || x >= cx + cw - 5 || y < cy + 5 || y >= cy + ch - 5;
        if (isWall) setPx(x, y, 36, 44, 47);
        else setPx(x, y, 238, 242, 240);
      }
    }
  }
  const cleanPlatePath = join(work, 'empty-glass.png');
  await writeFile(cleanPlatePath, PNG.sync.write(png));
  const cavRes = await detectGlassCavities(cleanPlatePath);
  assert.equal(cavRes.pass, true);
  assert.equal(cavRes.topSafeZone.clean, true);
  assert.equal(cavRes.cavityCount, 3, `Expected 3 glass cavities, got ${cavRes.cavityCount}`);

  // Dirty top safe-zone should fail safeClean check
  for (let y = 4; y < 30; y++) for (let x = 20; x < 300; x++) setPx(x, y, 20, 20, 20);
  const dirtyPlatePath = join(work, 'dirty-top.png');
  await writeFile(dirtyPlatePath, PNG.sync.write(png));
  const dirtyRes = await detectGlassCavities(dirtyPlatePath);
  assert.equal(dirtyRes.topSafeZone.clean, false);

  // 2. check-metaphor --browser: valid Track B + drawn Canvas passes; broken img + blank canvas fail
  const goodMetaphor = join(work, 'good-metaphor.html');
  await writeFile(goodMetaphor, `<!doctype html><html><head><style>body{margin:0}@media(prefers-reduced-motion:reduce){*{animation:none}}</style></head><body>
    <img src="./empty-glass.png" width="320" height="180" alt="plate" />
    <canvas id="fluid" width="320" height="180"></canvas>
    <script>var ctx=document.getElementById('fluid').getContext('2d');ctx.fillStyle='#1B6E60';ctx.fillRect(36,80,58,64);</script>
  </body></html>`, 'utf8');
  const goodBrowser = await auditMetaphorBrowser(goodMetaphor);
  assert.equal(goodBrowser.pass, true, `Expected valid Track B metaphor browser check to pass: ${JSON.stringify(goodBrowser.blockers)}`);

  const badMetaphor = join(work, 'bad-metaphor.html');
  await writeFile(badMetaphor, `<!doctype html><html><body>
    <img src="./missing-plate.png" width="320" height="180" alt="broken" />
    <canvas id="blank" width="320" height="180"></canvas>
  </body></html>`, 'utf8');
  const badBrowser = await auditMetaphorBrowser(badMetaphor);
  assert.equal(badBrowser.pass, false);
  assert.ok(badBrowser.blockers.some((b) => b.id === 'broken-plate-image'));
  assert.ok(badBrowser.blockers.some((b) => b.id === 'blank-metaphor-canvas'));

  // 3. vendor-sync: local cache copy + SHA-256 verification + tamper detection
  const mockCache = join(work, 'vendor-cache');
  await mkdir(mockCache, { recursive: true });
  await writeFile(join(mockCache, 'gsap.min.js'), 'window.gsap={version:"3.12.7"};\n', 'utf8');
  await writeFile(join(mockCache, 'three.min.js'), 'window.THREE={REVISION:"170"};\n', 'utf8');

  const st = await vendorStatus({ cacheDir: mockCache, repoRoot: work });
  assert.equal(st.availableCount, 2);

  const sceneVendor = join(work, 'scene/vendor');
  const synced = await syncVendorLibs({ outDir: sceneVendor, libs: ['gsap', 'three'], cacheDir: mockCache, repoRoot: work });
  assert.equal(synced.ok, true);
  assert.equal(synced.manifest.files.length, 2);

  const verified = await verifyVendorDir(sceneVendor);
  assert.equal(verified.pass, true);
  assert.equal(verified.verifiedCount, 2);

  // Tamper one file -> verify must catch sha256-mismatch
  await writeFile(join(sceneVendor, 'gsap.min.js'), 'window.gsap={tampered:true};\n', 'utf8');
  const tampered = await verifyVendorDir(sceneVendor);
  assert.equal(tampered.pass, false);
  assert.equal(tampered.issues[0].error, 'sha256-mismatch');

  // 4. exploded-3d GLB metadata + 3D-to-2D projected HTML callout pins in Chromium
  const exHtml = renderExploded3DDocument({
    title: 'GLB 工业电芯模组剖切',
    glbModel: { src: './assets/battery.glb' },
    callouts3d: [
      { id: 'top-cover', label: '01 上盖防爆阀', pos: [0, 66, 0], explodeY: 92 },
      { id: 'cell-core', label: '04 固态电芯', pos: [0, 8, 0], explodeY: 0 }
    ]
  });
  const exPath = join(work, 'exploded-glb.html');
  await writeFile(exPath, exHtml, 'utf8');
  assert.ok(exHtml.includes('data-ig-glb-src="./assets/battery.glb"'));

  const { chromium } = await import('playwright');
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
    await page.goto(pathToFileURL(exPath).href);
    const p1 = await page.evaluate(() => window.__exploded3D.getProjectedCallouts());
    assert.equal(p1.length, 2);
    await page.evaluate(() => window.__exploded3D.setExplode(0));
    const p0 = await page.evaluate(() => window.__exploded3D.getProjectedCallouts());
    assert.notEqual(Math.round(p1[0].screen.y), Math.round(p0[0].screen.y), 'Projected 3D callout pin Y must track explode factor');
    const pinCount = await page.locator('.ex-callout-pin[data-ig-part]').count();
    assert.equal(pinCount, 2);
  } finally {
    await browser.close();
  }

  console.log('test-v23-modalities: PASS (Track B2 cavity detection, check-metaphor --browser, vendor-sync SHA-256 verify/tamper, and GLB 3D-to-2D callout projection verified)');
} finally {
  await rm(work, { recursive: true, force: true });
}
