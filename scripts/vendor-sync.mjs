#!/usr/bin/env node
/**
 * Infograph V2.3 — M4 Local Offline Vendor Cache Manager
 * Manages pinned local vendor libraries (gsap, pixi.js, three, GLTFLoader) for M4 Tier 1b/2/3 scenes
 * with SHA-256 verification and zero live CDN runtime gamble.
 */
import { readFile, writeFile, mkdir, copyFile, access } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

export const DEFAULT_VENDOR_CACHE = join(homedir(), '.cache', 'infograph', 'vendor');

export const VENDOR_CATALOG = {
  gsap: {
    id: 'gsap',
    tier: '1b',
    version: '3.12.7',
    filename: 'gsap.min.js',
    nodeModulesPaths: ['gsap/dist/gsap.min.js'],
    globalName: 'gsap'
  },
  pixi: {
    id: 'pixi',
    tier: '2',
    version: '8.6.6',
    filename: 'pixi.min.js',
    nodeModulesPaths: ['pixi.js/dist/pixi.min.js'],
    globalName: 'PIXI'
  },
  three: {
    id: 'three',
    tier: '3',
    version: '0.170.0',
    filename: 'three.min.js',
    nodeModulesPaths: ['three/build/three.min.js', 'three/build/three.cjs'],
    globalName: 'THREE'
  },
  'gltf-loader': {
    id: 'gltf-loader',
    tier: '3',
    version: '0.170.0',
    filename: 'GLTFLoader.js',
    nodeModulesPaths: ['three/examples/jsm/loaders/GLTFLoader.js'],
    globalName: 'GLTFLoader'
  }
};

function findLocalSource(libSpec, searchDirs) {
  for (const dir of searchDirs) {
    const direct = join(dir, libSpec.filename);
    if (existsSync(direct)) return direct;
    for (const rel of libSpec.nodeModulesPaths) {
      const nm = join(dir, rel);
      if (existsSync(nm)) return nm;
    }
  }
  return null;
}

export async function vendorStatus({ cacheDir = DEFAULT_VENDOR_CACHE, repoRoot = process.cwd() } = {}) {
  const searchDirs = [resolve(cacheDir), resolve(repoRoot, 'node_modules')];
  const entries = Object.values(VENDOR_CATALOG).map((lib) => {
    const src = findLocalSource(lib, searchDirs);
    return {
      id: lib.id,
      tier: lib.tier,
      pinnedVersion: lib.version,
      filename: lib.filename,
      available: Boolean(src),
      source: src
    };
  });
  return {
    cacheDir: resolve(cacheDir),
    searchDirs,
    availableCount: entries.filter((e) => e.available).length,
    totalCount: entries.length,
    libraries: entries
  };
}

export async function syncVendorLibs({
  outDir,
  libs = ['gsap'],
  cacheDir = DEFAULT_VENDOR_CACHE,
  repoRoot = process.cwd()
}) {
  const absOut = resolve(outDir);
  await mkdir(absOut, { recursive: true });
  const searchDirs = [resolve(cacheDir), resolve(repoRoot, 'node_modules')];

  const copied = [];
  const missing = [];

  for (const id of libs) {
    const spec = VENDOR_CATALOG[id];
    if (!spec) throw new Error(`Unknown vendor library "${id}". Available: ${Object.keys(VENDOR_CATALOG).join(', ')}`);
    const src = findLocalSource(spec, searchDirs);
    if (!src) {
      missing.push({
        id: spec.id,
        filename: spec.filename,
        hint: `Place ${spec.filename} (${spec.version}) in ${resolve(cacheDir)} or install in node_modules.`
      });
      continue;
    }
    const dest = join(absOut, spec.filename);
    await copyFile(src, dest);
    const bytes = await readFile(dest);
    copied.push({
      id: spec.id,
      version: spec.version,
      filename: spec.filename,
      bytes: bytes.length,
      sha256: sha256(bytes),
      scriptTag: `<script src="./vendor/${spec.filename}"></script>`
    });
  }

  const manifest = {
    version: 1,
    generatedAt: new Date().toISOString(),
    files: copied,
    missing
  };
  await writeFile(join(absOut, 'vendor-manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return { ok: missing.length === 0, outDir: absOut, manifest };
}

export async function verifyVendorDir(vendorDir) {
  const abs = resolve(vendorDir);
  const manifestPath = join(abs, 'vendor-manifest.json');
  await access(manifestPath);
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  const issues = [];

  for (const f of manifest.files || []) {
    const fp = join(abs, f.filename);
    if (!existsSync(fp)) {
      issues.push({ filename: f.filename, error: 'missing-file' });
      continue;
    }
    const buf = await readFile(fp);
    const digest = sha256(buf);
    if (buf.length !== f.bytes || digest !== f.sha256) {
      issues.push({ filename: f.filename, error: 'sha256-mismatch', expected: f.sha256, actual: digest });
    }
  }
  return { pass: issues.length === 0, verifiedCount: (manifest.files || []).length - issues.length, issues };
}

function parseArgs(argv) {
  const opts = { status: false, sync: null, verify: null, libs: null, cacheDir: DEFAULT_VENDOR_CACHE, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--status') opts.status = true;
    else if (a === '--sync' && argv[i + 1]) opts.sync = argv[++i];
    else if (a === '--verify' && argv[i + 1]) opts.verify = argv[++i];
    else if (a === '--libs' && argv[i + 1]) opts.libs = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--cache-dir' && argv[i + 1]) opts.cacheDir = argv[++i];
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.status && !opts.sync && !opts.verify)) {
    console.log(`Usage:
  node scripts/vendor-sync.mjs --status [--cache-dir <dir>]
  node scripts/vendor-sync.mjs --sync <scene/vendor> --libs gsap,pixi,three,gltf-loader [--cache-dir <dir>]
  node scripts/vendor-sync.mjs --verify <scene/vendor>`);
    process.exit(opts.help ? 0 : 1);
  }
  if (opts.status) {
    console.log(JSON.stringify(await vendorStatus({ cacheDir: opts.cacheDir }), null, 2));
  } else if (opts.sync) {
    const res = await syncVendorLibs({ outDir: opts.sync, libs: opts.libs || ['gsap'], cacheDir: opts.cacheDir });
    console.log(JSON.stringify(res, null, 2));
    if (!res.ok) process.exitCode = 1;
  } else if (opts.verify) {
    const res = await verifyVendorDir(opts.verify);
    console.log(JSON.stringify(res, null, 2));
    if (!res.pass) process.exitCode = 1;
  }
}
