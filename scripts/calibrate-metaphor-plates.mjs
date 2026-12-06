#!/usr/bin/env node
// Calibrate two pixel-locked clean plates (fault/tension vs repaired/healthy) for Route A3 Track B visual metaphors.
// Measures exact dimensions, static-frame pixel-lock drift, top safe-zone cleanliness, vertical change bands,
// and horizontal X-centers of repeated movable/leaking components within a target Y-band.
import { access, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

function parseArgs(argv) {
  const opts = {
    plateA: null,
    plateB: null,
    band: null,          // e.g. "460:515" or normalized "0.60:0.67"
    threshold: 15,
    minGap: 18,
    minWidth: 4,
    maxBorderDrift: 8.0,
    json: false,
    help: false
  };
  const pos = [];
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--json') { opts.json = true; continue; }
    if (a === '--band' && argv[i + 1]) { opts.band = argv[++i]; continue; }
    if (a === '--threshold' && argv[i + 1]) { opts.threshold = Number(argv[++i]); continue; }
    if (a === '--min-gap' && argv[i + 1]) { opts.minGap = Number(argv[++i]); continue; }
    if (a === '--min-width' && argv[i + 1]) { opts.minWidth = Number(argv[++i]); continue; }
    if (a === '--max-border-drift' && argv[i + 1]) { opts.maxBorderDrift = Number(argv[++i]); continue; }
    pos.push(a);
  }
  opts.plateA = pos[0] ? resolve(pos[0]) : null;
  opts.plateB = pos[1] ? resolve(pos[1]) : null;
  return opts;
}

function usage() {
  console.log(`Usage:
  node scripts/calibrate-metaphor-plates.mjs <plate-fault> <plate-healthy> [options]

Options:
  --band y1:y2           Y-band (pixels or 0..1 ratios) to scan for repeated component X-centers (default 0.60:0.67)
  --threshold <num>      Mean RGB diff threshold for active regions (default 15)
  --min-gap <px>         Minimum gap separating distinct component peaks (default 18)
  --min-width <px>       Minimum peak width in pixels (default 4)
  --max-border-drift <n> Max mean RGB drift allowed in static top safe-zone border (default 8.0)
  --json                 Output raw JSON only
  --help                 Show this help`);
}

function groupIntervals(indices, minGap, minWidth) {
  const groups = [];
  for (const idx of indices) {
    if (!groups.length || idx > groups[groups.length - 1][1] + minGap) {
      groups.push([idx, idx]);
    } else {
      groups[groups.length - 1][1] = idx;
    }
  }
  return groups
    .filter(([a, b]) => (b - a + 1) >= minWidth)
    .map(([a, b]) => ({
      start: a,
      end: b,
      span: b - a + 1,
      center: Number(((a + b) / 2).toFixed(1))
    }));
}

function resolveBand(bandStr, height) {
  if (!bandStr) return [Math.round(height * 0.60), Math.round(height * 0.67)];
  const parts = bandStr.split(':').map(Number);
  if (parts.length !== 2 || parts.some(v => !Number.isFinite(v) || v < 0)) {
    throw new Error(`Invalid --band value: ${bandStr}`);
  }
  const [a, b] = parts;
  const y1 = a <= 1 && b <= 1 ? Math.round(a * height) : Math.round(a);
  const y2 = a <= 1 && b <= 1 ? Math.round(b * height) : Math.round(b);
  if (y2 <= y1 || y2 > height) throw new Error(`Band out of range for height ${height}: ${y1}:${y2}`);
  return [y1, y2];
}

function analyzeBuffers(w, h, dataA, dataB, channels, opts) {
  const [y1, y2] = resolveBand(opts.band, h);
  const diffAt = (x, y) => {
    const idx = (y * w + x) * channels;
    return (
      Math.abs(dataA[idx] - dataB[idx]) +
      Math.abs(dataA[idx + 1] - dataB[idx + 1]) +
      Math.abs(dataA[idx + 2] - dataB[idx + 2])
    ) / 3;
  };

  // 1. Static top safe-zone (top 20% of frame) pixel-lock drift
  const safeH = Math.max(1, Math.round(h * 0.20));
  let safeDiffSum = 0;
  let safeCount = 0;
  for (let y = 0; y < safeH; y += 2) {
    for (let x = 0; x < w; x += 2) {
      safeDiffSum += diffAt(x, y);
      safeCount++;
    }
  }
  const staticTopDrift = Number((safeDiffSum / Math.max(1, safeCount)).toFixed(2));

  // 2. Scan horizontal X-centers inside target band
  const activeXs = [];
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = y1; y < y2; y++) sum += diffAt(x, y);
    if (sum / (y2 - y1) > opts.threshold) activeXs.push(x);
  }
  const xRegions = groupIntervals(activeXs, opts.minGap, opts.minWidth);

  // 3. Scan major vertical change bands across central 60% width
  const cx1 = Math.round(w * 0.20);
  const cx2 = Math.round(w * 0.80);
  const activeYs = [];
  for (let y = 0; y < h; y++) {
    let sum = 0;
    let cnt = 0;
    for (let x = cx1; x < cx2; x += 2) {
      sum += diffAt(x, y);
      cnt++;
    }
    if (sum / Math.max(1, cnt) > opts.threshold) activeYs.push(y);
  }
  const yBands = groupIntervals(activeYs, 8, 6);

  const pixelLocked = staticTopDrift <= opts.maxBorderDrift;
  return {
    dimensions: { width: w, height: h },
    dimensionsMatch: true,
    bandScanned: { y1, y2 },
    staticTopSafeZone: {
      heightPx: safeH,
      ratio: Number((safeH / h).toFixed(2)),
      meanRgbDrift: staticTopDrift,
      maxAllowedDrift: opts.maxBorderDrift,
      pixelLocked
    },
    detectedXRegions: xRegions,
    detectedXCenters: xRegions.map(r => r.center),
    verticalChangeBands: yBands,
    pass: pixelLocked,
    notes: pixelLocked
      ? 'Plates share identical dimensions and stable top safe-zone lock; use detectedXCenters & verticalChangeBands for sub-pixel SVG/Canvas alignment.'
      : 'Static top safe-zone drift exceeds threshold; re-edit Plate B directly from Plate A with camera/framing strictly locked.'
  };
}

async function decodeWithPngjs(pathA, pathB) {
  const { PNG } = await import('pngjs');
  const [bufA, bufB] = await Promise.all([readFile(pathA), readFile(pathB)]);
  const a = PNG.sync.read(bufA);
  const b = PNG.sync.read(bufB);
  if (a.width !== b.width || a.height !== b.height) {
    return {
      mismatch: true,
      a: { width: a.width, height: a.height },
      b: { width: b.width, height: b.height }
    };
  }
  return { width: a.width, height: a.height, dataA: a.data, dataB: b.data, channels: 4 };
}

function decodeWithPythonPillow(pathA, pathB) {
  const py = `
import sys, json
from PIL import Image
a = Image.open(sys.argv[1]).convert('RGB')
b = Image.open(sys.argv[2]).convert('RGB')
if a.size != b.size:
    print(json.dumps({"mismatch": True, "a": {"width": a.size[0], "height": a.size[1]}, "b": {"width": b.size[0], "height": b.size[1]}}))
    sys.exit(0)
sys.stdout.buffer.write(f"{a.size[0]} {a.size[1]}\\n".encode('ascii'))
sys.stdout.buffer.write(a.tobytes())
sys.stdout.buffer.write(b.tobytes())
`;
  const out = execFileSync('python3', ['-c', py, pathA, pathB], { maxBuffer: 64 * 1024 * 1024 });
  if (out[0] === 123) { // '{' JSON mismatch
    return JSON.parse(out.toString('utf8'));
  }
  const nl = out.indexOf(10);
  const [w, h] = out.subarray(0, nl).toString('ascii').trim().split(' ').map(Number);
  const bytesPerImg = w * h * 3;
  const dataA = out.subarray(nl + 1, nl + 1 + bytesPerImg);
  const dataB = out.subarray(nl + 1 + bytesPerImg, nl + 1 + bytesPerImg * 2);
  return { width: w, height: h, dataA, dataB, channels: 3 };
}

export async function calibratePlates(plateA, plateB, opts = {}) {
  await Promise.all([access(plateA), access(plateB)]);
  const merged = { band: null, threshold: 15, minGap: 18, minWidth: 4, maxBorderDrift: 8.0, ...opts };
  let decoded;
  const bothPng = plateA.toLowerCase().endsWith('.png') && plateB.toLowerCase().endsWith('.png');
  if (bothPng) {
    try {
      decoded = await decodeWithPngjs(plateA, plateB);
    } catch {
      decoded = decodeWithPythonPillow(plateA, plateB);
    }
  } else {
    decoded = decodeWithPythonPillow(plateA, plateB);
  }
  if (decoded.mismatch) {
    return {
      dimensionsMatch: false,
      plateA: decoded.a,
      plateB: decoded.b,
      pass: false,
      notes: 'Plate dimensions do not match; regenerate Plate B by editing Plate A at identical resolution.'
    };
  }
  return analyzeBuffers(decoded.width, decoded.height, decoded.dataA, decoded.dataB, decoded.channels, merged);
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.plateA || !opts.plateB) {
    usage();
    process.exit(opts.help ? 0 : 1);
  }
  try {
    const result = await calibratePlates(opts.plateA, opts.plateB, opts);
    if (opts.json) {
      console.log(JSON.stringify(result, null, 2));
    } else {
      console.log(JSON.stringify(result, null, 2));
    }
    if (!result.pass) process.exitCode = 1;
  } catch (err) {
    console.error('Calibration error:', err.message);
    process.exitCode = 1;
  }
}
