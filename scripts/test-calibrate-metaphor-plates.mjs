import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { PNG } from 'pngjs';
import { calibratePlates } from './calibrate-metaphor-plates.mjs';

function makePng(w, h, paintFn) {
  const png = new PNG({ width: w, height: h });
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const [r, g, b] = paintFn(x, y);
      const idx = (y * w + x) * 4;
      png.data[idx] = r;
      png.data[idx + 1] = g;
      png.data[idx + 2] = b;
      png.data[idx + 3] = 255;
    }
  }
  return PNG.sync.write(png);
}

const dir = await mkdtemp(join(tmpdir(), 'vmi-plate-cal-'));
try {
  // 1. Pixel-locked pair with 3 vertical streams at x=40, 100, 160 in y=120..160
  const aPath = join(dir, 'a.png');
  const bPath = join(dir, 'b.png');
  const streams = [40, 100, 160];
  await writeFile(aPath, makePng(200, 200, (x, y) => {
    if (y >= 115 && y <= 165 && streams.some(sx => Math.abs(x - sx) <= 4)) return [220, 60, 40];
    return [12, 16, 22];
  }));
  await writeFile(bPath, makePng(200, 200, () => [12, 16, 22]));

  const ok = await calibratePlates(aPath, bPath, { band: '120:155', threshold: 20 });
  assert.equal(ok.pass, true);
  assert.equal(ok.dimensionsMatch, true);
  assert.equal(ok.staticTopSafeZone.meanRgbDrift, 0);
  assert.deepEqual(ok.detectedXCenters, [40, 100, 160]);

  // 2. Dimension mismatch must fail cleanly
  const cPath = join(dir, 'c.png');
  await writeFile(cPath, makePng(180, 200, () => [12, 16, 22]));
  const mismatch = await calibratePlates(aPath, cPath);
  assert.equal(mismatch.pass, false);
  assert.equal(mismatch.dimensionsMatch, false);

  // 3. Shifted/drifted top safe-zone must fail pixel-lock gate
  const dPath = join(dir, 'd.png');
  await writeFile(dPath, makePng(200, 200, (x, y) => (y < 40 ? [120, 120, 120] : [12, 16, 22])));
  const drifted = await calibratePlates(aPath, dPath, { maxBorderDrift: 8 });
  assert.equal(drifted.pass, false);
  assert.equal(drifted.staticTopSafeZone.pixelLocked, false);

  console.log('test-calibrate-metaphor-plates: PASS (3/3 assertions)');
} finally {
  await rm(dir, { recursive: true, force: true });
}
