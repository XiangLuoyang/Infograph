#!/usr/bin/env node
// Zero-dependency CLI bridge for Route A3 Track B visual metaphor clean plates.
// Supports capability probing (--probe), text-to-image generation, and pixel-locked image editing
// via Gemini Image REST API (GEMINI_API_KEY / GOOGLE_API_KEY) or OpenAI Image API (OPENAI_API_KEY).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { resolve, dirname, extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { homedir } from 'node:os';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { loadReportThemePack, lookupTheme } from './theme-pack.mjs';

const DEFAULT_GEMINI_MODEL = 'gemini-2.5-flash-image';
const DEFAULT_OPENAI_MODEL = 'gpt-image-1';
const ALLOWED_ENV_KEYS = new Set([
  'GEMINI_API_KEY',
  'GOOGLE_API_KEY',
  'OPENAI_API_KEY',
  'INFOGRAPH_IMAGE_MODEL',
  'INFOGRAPH_IMAGE_PROVIDER',
  'INFOGRAPH_GEMINI_ENDPOINT'
]);

export function loadUserEnvFallback(baseEnv = process.env, envFiles = null) {
  const merged = { ...baseEnv };
  const candidates = envFiles ?? [
    join(homedir(), '.config', 'infograph', 'env'),
    join(homedir(), '.infograph.env')
  ];
  for (const file of candidates) {
    if (!file || !existsSync(file)) continue;
    let raw = '';
    try { raw = readFileSync(file, 'utf8'); } catch { continue; }
    for (const line of raw.split(/\r?\n/)) {
      const m = /^\s*(?:export\s+)?([A-Z0-9_]+)\s*=\s*(.+?)\s*$/.exec(line);
      if (!m || !ALLOWED_ENV_KEYS.has(m[1])) continue;
      if ((merged[m[1]] || '').trim()) continue; // process.env takes precedence
      let val = m[2].trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (val) merged[m[1]] = val;
    }
  }
  return merged;
}

export function probeImageProviders(env = process.env, { loadFallback = false, envFiles = null } = {}) {
  const effective = loadFallback ? loadUserEnvFallback(env, envFiles) : env;
  const geminiKey = (effective.GEMINI_API_KEY || effective.GOOGLE_API_KEY || '').trim();
  const hasGemini = Boolean(geminiKey);
  const geminiEndpoint = (effective.INFOGRAPH_GEMINI_ENDPOINT || '').trim().toLowerCase() === 'vertex-express'
    ? 'vertex-express'
    : 'ai-studio';
  const hasOpenAI = Boolean((effective.OPENAI_API_KEY || '').trim());
  const preferred = (effective.INFOGRAPH_IMAGE_PROVIDER || '').trim().toLowerCase();

  let selectedProvider = null;
  if (preferred === 'openai' && hasOpenAI) selectedProvider = 'openai-image';
  else if (preferred === 'gemini' && hasGemini) selectedProvider = 'gemini-image';
  else if (hasGemini) selectedProvider = 'gemini-image';
  else if (hasOpenAI) selectedProvider = 'openai-image';

  const model = selectedProvider === 'gemini-image'
    ? (effective.INFOGRAPH_IMAGE_MODEL || DEFAULT_GEMINI_MODEL)
    : selectedProvider === 'openai-image'
      ? (effective.INFOGRAPH_IMAGE_MODEL || DEFAULT_OPENAI_MODEL)
      : null;

  return {
    available: Boolean(selectedProvider),
    selectedProvider,
    model,
    supportsEdit: Boolean(selectedProvider),
    recommendedTrack: selectedProvider ? 'Track-B-CleanPlate' : 'Track-A-Procedural',
    degradationNotice: selectedProvider
      ? null
      : 'No image-generation API key detected. Falling back to Track A (procedural 2D SVG cutaway), whose material/lighting fidelity will be lower than Track B photorealistic clean-plate compositing.',
    setupHint: selectedProvider
      ? null
      : 'Unlock Track B across all models/tools by saving GEMINI_API_KEY (from https://aistudio.google.com/apikey) or OPENAI_API_KEY to ~/.config/infograph/env (chmod 600) or exporting it in your shell, then re-run --probe.',
    providers: {
      'gemini-image': {
        configured: hasGemini,
        endpoint: hasGemini ? geminiEndpoint : null,
        envVar: effective.GEMINI_API_KEY ? 'GEMINI_API_KEY' : (effective.GOOGLE_API_KEY ? 'GOOGLE_API_KEY' : 'GEMINI_API_KEY'),
        defaultModel: DEFAULT_GEMINI_MODEL
      },
      'openai-image': {
        configured: hasOpenAI,
        envVar: 'OPENAI_API_KEY',
        defaultModel: DEFAULT_OPENAI_MODEL
      }
    }
  };
}

function mimeFromPath(p) {
  const ext = extname(p).toLowerCase();
  if (ext === '.png') return 'image/png';
  if (ext === '.webp') return 'image/webp';
  return 'image/jpeg';
}

export async function resolveVisualWorldMetaphor(worldId) {
  if (!worldId) return null;
  const pack = await loadReportThemePack();
  const world = lookupTheme(pack, worldId);
  if (!world) {
    throw new Error(`Unknown visual world "${worldId}". Available: ${Object.keys(pack.themes).join(', ')}`);
  }
  return world;
}

export function applyVisualWorldArtDirection(prompt, world, { isEdit = false } = {}) {
  if (!world) return prompt;
  const m = world.metaphor || {};
  const c = world.colors || {};
  const directive = isEdit
    ? `[Visual World Material Consistency: ${world.id} | canvas=${c.canvas} | focal=${world.seriesFocal || c.accent} | materials=${m.materialLanguage || 'matte calibrated apparatus'} | STRICT: preserve exact camera angle, lighting direction, and silhouette; zero text or numbers.]`
    : `[Visual World Art Direction: ${world.id} (${world.lineage}) | studio=${m.studio || world.trackBStudio} | backdrop=${c.canvas} | focal=${world.seriesFocal || c.accent} | lighting=${m.lighting || 'calibrated studio lighting'} | materials=${m.materialLanguage || 'precision physical apparatus'} | style=${m.promptFlavor || world.name} | STRICT: zero embedded text, zero labels, zero numbers, clean orthographic plate.]`;
  return `${prompt.trim()}\n\n${directive}`;
}

function parseArgs(argv) {
  const opts = {
    probe: false,
    prompt: null,
    promptFile: null,
    edit: null,
    out: null,
    aspect: '16:9',
    world: null,
    provider: null,
    model: null,
    help: false
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--probe') { opts.probe = true; continue; }
    if (a === '--prompt' && argv[i + 1]) { opts.prompt = argv[++i]; continue; }
    if (a === '--prompt-file' && argv[i + 1]) { opts.promptFile = argv[++i]; continue; }
    if (a === '--edit' && argv[i + 1]) { opts.edit = argv[++i]; continue; }
    if (a === '--out' && argv[i + 1]) { opts.out = argv[++i]; continue; }
    if (a === '--aspect' && argv[i + 1]) { opts.aspect = argv[++i]; continue; }
    if ((a === '--world' || a === '--theme') && argv[i + 1]) { opts.world = argv[++i]; continue; }
    if (a === '--provider' && argv[i + 1]) { opts.provider = argv[++i]; continue; }
    if (a === '--model' && argv[i + 1]) { opts.model = argv[++i]; continue; }
  }
  return opts;
}

function usage() {
  console.log(`Usage:
  node scripts/generate-metaphor-plate.mjs --probe [--world <visual-world-id>]
  node scripts/generate-metaphor-plate.mjs --prompt "<brief>" --out <plate1.png> [--world <visual-world-id>] [--aspect 16:9]
  node scripts/generate-metaphor-plate.mjs --edit <plate1.png> --prompt "<edit brief>" --out <plate2.png> [--world <visual-world-id>] [--aspect 16:9]

Options:
  --probe                  Check configured image-generation env vars without making API calls
  --world / --theme <id>   Inject unified Visual World art direction (lighting, studio backdrop, materials) from report-themes.json
  --prompt <text>          Prompt text (or use --prompt-file <path>)
  --prompt-file <path>     Read prompt text from UTF-8 file
  --edit <image-path>      Source clean plate for pixel-locked image editing
  --out <image-path>       Output image path
  --aspect <ratio>         Aspect ratio for Gemini Image (default: 16:9)
  --provider <id>          Force provider: gemini | openai
  --model <id>             Override model ID (default: gemini-2.5-flash-image or gpt-image-1)
  --help                   Show this help

Environment:
  GEMINI_API_KEY (or GOOGLE_API_KEY)   Enables Gemini Image generation & editing
  OPENAI_API_KEY                       Enables OpenAI gpt-image-1 generation & editing
  INFOGRAPH_IMAGE_MODEL                Optional default model override
  INFOGRAPH_IMAGE_PROVIDER             Optional default provider override (gemini | openai)`);
}

async function readEditImage(editPath) {
  const abs = resolve(editPath);
  const raw = await readFile(abs);
  const mime = mimeFromPath(abs);
  // Large uncompressed PNGs (>400KB) upload slowly over proxies; re-encode to crisp quality-92 JPEG in memory when python3/Pillow is available
  if (mime === 'image/png' && raw.length > 400_000) {
    try {
      const py = 'import sys,io; from PIL import Image; im=Image.open(sys.argv[1]).convert("RGB"); b=io.BytesIO(); im.save(b,format="JPEG",quality=92); sys.stdout.buffer.write(b.getvalue())';
      const jpg = execFileSync('python3', ['-c', py, abs], { maxBuffer: 20 * 1024 * 1024 });
      if (jpg.length > 1000 && jpg.length < raw.length) {
        return { bytes: jpg, mimeType: 'image/jpeg' };
      }
    } catch {
      // Fall back to original PNG bytes if Python/Pillow is unavailable
    }
  }
  return { bytes: raw, mimeType: mime };
}

async function fetchWithRetry(fetchImpl, url, init, { timeoutMs = 90_000, retries = 1 } = {}) {
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const signal = typeof AbortSignal?.timeout === 'function' ? AbortSignal.timeout(timeoutMs) : undefined;
      return await fetchImpl(url, signal ? { ...init, signal } : init);
    } catch (err) {
      lastErr = err;
      if (attempt < retries) await new Promise(r => setTimeout(r, 1200));
    }
  }
  const causeMsg = lastErr?.cause?.message || lastErr?.cause?.code || '';
  throw new Error(`${lastErr?.message || 'fetch failed'}${causeMsg ? ` (${causeMsg})` : ''}`);
}

export async function generateWithGemini({ apiKey, model, prompt, editPath, aspect = '16:9', endpointMode = 'ai-studio', fetchImpl = fetch }) {
  const parts = [];
  if (editPath) {
    const { bytes, mimeType } = await readEditImage(editPath);
    parts.push({
      inlineData: {
        mimeType,
        data: bytes.toString('base64')
      }
    });
  }
  parts.push({ text: prompt });

  const isVertexExpress = endpointMode === 'vertex-express';
  const endpoint = isVertexExpress
    ? `https://aiplatform.googleapis.com/v1/publishers/google/models/${encodeURIComponent(model)}:generateContent`
    : `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
  const body = {
    contents: [{ role: 'user', parts }],
    generationConfig: {
      responseModalities: ['TEXT', 'IMAGE'],
      imageConfig: { aspectRatio: aspect }
    }
  };

  const res = await fetchWithRetry(fetchImpl, endpoint, {
    method: 'POST',
    headers: {
      'x-goog-api-key': apiKey,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini Image API error (${res.status}): ${errText.slice(0, 400)}`);
  }

  const data = await res.json();
  const outParts = data?.candidates?.[0]?.content?.parts ?? [];
  const imgPart = outParts.find(p => p?.inlineData?.data);
  if (!imgPart) {
    const textNote = outParts.map(p => p?.text).filter(Boolean).join(' ').slice(0, 240);
    throw new Error(`Gemini Image API returned no image payload${textNote ? `: ${textNote}` : ''}`);
  }
  return {
    buffer: Buffer.from(imgPart.inlineData.data, 'base64'),
    mimeType: imgPart.inlineData.mimeType || 'image/png',
    usage: data?.usageMetadata ?? null
  };
}

export async function generateWithOpenAI({ apiKey, model, prompt, editPath, aspect = '16:9', fetchImpl = fetch }) {
  const size = aspect === '1:1' ? '1024x1024' : aspect === '9:16' ? '1024x1536' : '1536x1024';
  let res;
  if (editPath) {
    const imgBytes = await readFile(resolve(editPath));
    const form = new FormData();
    form.append('model', model);
    form.append('prompt', prompt);
    form.append('size', size);
    form.append('image', new Blob([imgBytes], { type: mimeFromPath(editPath) }), 'source.png');
    res = await fetchImpl('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form
    });
  } else {
    res = await fetchImpl('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ model, prompt, size })
    });
  }

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OpenAI Image API error (${res.status}): ${errText.slice(0, 400)}`);
  }
  const data = await res.json();
  const b64 = data?.data?.[0]?.b64_json;
  if (!b64) throw new Error('OpenAI Image API returned no b64_json payload');
  return {
    buffer: Buffer.from(b64, 'base64'),
    mimeType: 'image/png',
    usage: data?.usage ?? null
  };
}

export async function generateMetaphorPlate(opts, env = process.env, fetchImpl = fetch, { loadFallback = false, envFiles = null } = {}) {
  const effectiveEnv = loadFallback ? loadUserEnvFallback(env, envFiles) : env;
  const probe = probeImageProviders({
    ...effectiveEnv,
    ...(opts.provider ? { INFOGRAPH_IMAGE_PROVIDER: opts.provider } : {})
  });
  if (!probe.available) {
    throw new Error('No image generation API key found in environment or ~/.config/infograph/env (set GEMINI_API_KEY or OPENAI_API_KEY).');
  }
  const rawPrompt = opts.promptFile
    ? (await readFile(resolve(opts.promptFile), 'utf8')).trim()
    : (opts.prompt || '').trim();
  if (!rawPrompt) throw new Error('Prompt is required (--prompt or --prompt-file).');
  if (!opts.out) throw new Error('Output path is required (--out).');

  const world = opts.world ? await resolveVisualWorldMetaphor(opts.world) : null;
  const prompt = applyVisualWorldArtDirection(rawPrompt, world, { isEdit: Boolean(opts.edit) });

  const provider = probe.selectedProvider;
  const model = opts.model || probe.model;

  const result = provider === 'gemini-image'
    ? await generateWithGemini({
        apiKey: (effectiveEnv.GEMINI_API_KEY || effectiveEnv.GOOGLE_API_KEY).trim(),
        model,
        prompt,
        editPath: opts.edit,
        aspect: opts.aspect || '16:9',
        endpointMode: probe.providers['gemini-image'].endpoint || 'ai-studio',
        fetchImpl
      })
    : await generateWithOpenAI({
        apiKey: effectiveEnv.OPENAI_API_KEY.trim(),
        model,
        prompt,
        editPath: opts.edit,
        aspect: opts.aspect || '16:9',
        fetchImpl
      });

  const outAbs = resolve(opts.out);
  await mkdir(dirname(outAbs), { recursive: true });
  await writeFile(outAbs, result.buffer);
  const sha256 = createHash('sha256').update(result.buffer).digest('hex');
  return {
    ok: true,
    provider,
    model,
    visualWorld: world?.id ?? null,
    mode: opts.edit ? 'edit' : 'generate',
    out: outAbs,
    mimeType: result.mimeType,
    bytes: result.buffer.length,
    sha256,
    usage: result.usage ?? null
  };
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    usage();
    process.exit(0);
  }
  if (opts.probe) {
    const info = probeImageProviders(process.env, { loadFallback: true });
    if (opts.world) {
      const w = await resolveVisualWorldMetaphor(opts.world);
      info.visualWorld = {
        id: w.id,
        name: w.name,
        canvas: w.colors.canvas,
        focal: w.seriesFocal || w.colors.accent,
        metaphor: w.metaphor
      };
    }
    console.log(JSON.stringify(info, null, 2));
    process.exit(0);
  }
  try {
    const res = await generateMetaphorPlate(opts, process.env, fetch, { loadFallback: true });
    console.log(JSON.stringify(res, null, 2));
  } catch (err) {
    console.error(JSON.stringify({ ok: false, error: err.message }));
    process.exitCode = 1;
  }
}
