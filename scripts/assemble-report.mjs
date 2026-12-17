#!/usr/bin/env node
// Layout-Agnostic Modular Report Assembler (Spirit-vs-Form safe).
// Decouples: (1) free-form narrative & composition shell.html, (2) per-slot chart/diagram specs or SVGs,
// and (3) final Iconic Visual World, optional layout CSS, and IgInteract runtime injection.
//
// Usage:
//   node scripts/assemble-report.mjs --inspect <shell.html> [--slots <dir>]
import { readFile, writeFile, mkdir, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { renderChart } from '../skills/infograph-master/visual-intelligence/chart-craft.mjs';
import { renderInteractionCSS, renderInteractionRuntimeScript } from '../skills/infograph-master/visual-intelligence/interaction-craft.mjs';
import { loadReportThemePack, lookupTheme, renderThemeCSS } from './theme-pack.mjs';

const SLOT_RE = /<!--\s*@slot\s+([\s\S]*?)-->/g;
const ATTR_RE = /(\w+)\s*=\s*"([^"]*)"/g;

export function parseSlots(shellHtml) {
  const slots = [];
  let m;
  SLOT_RE.lastIndex = 0;
  while ((m = SLOT_RE.exec(shellHtml)) !== null) {
    const attrs = {};
    let am;
    ATTR_RE.lastIndex = 0;
    while ((am = ATTR_RE.exec(m[1])) !== null) {
      attrs[am[1]] = am[2];
    }
    if (!attrs.id) throw new Error(`@slot directive missing required id attribute: ${m[0]}`);
    slots.push({
      raw: m[0],
      id: attrs.id,
      width: attrs.width ? Number(attrs.width) : null,
      intent: attrs.intent || '',
      chart: attrs.chart || '',
      attrs
    });
  }
  return slots;
}

async function exists(p) {
  try { await access(p); return true; } catch { return false; }
}

export async function inspectShellSlots(shellPath, slotsDir = null) {
  const html = await readFile(resolve(shellPath), 'utf8');
  const slots = parseSlots(html);
  const resolved = [];
  for (const s of slots) {
    let source = null;
    if (slotsDir) {
      for (const ext of ['svg', 'html', 'json']) {
        const candidate = resolve(slotsDir, `${s.id}.${ext}`);
        if (await exists(candidate)) { source = { kind: ext, path: candidate }; break; }
      }
    }
    resolved.push({ id: s.id, width: s.width, intent: s.intent, chart: s.chart, source });
  }
  return { shell: resolve(shellPath), slotCount: resolved.length, slots: resolved };
}

export async function assembleReport({
  shellHtml,
  slotsDir,
  themeId = 'ft-editorial',
  layout = 'legacy',
  polarity = 'international',
  includeInteract = true
}) {
  const slots = parseSlots(shellHtml);
  const pack = await loadReportThemePack();
  const theme = lookupTheme(pack, themeId);
  if (!theme) {
    throw new Error(`Unknown theme "${themeId}". Available: ${Object.keys(pack.themes).join(', ')}`);
  }
  const themeStyle = renderThemeCSS(theme, { wrapStyleTag: true, polarity, layout });

  let out = shellHtml;
  const filled = [];
  const missing = [];

  for (const slot of slots) {
    const svgPath = resolve(slotsDir, `${slot.id}.svg`);
    const htmlPath = resolve(slotsDir, `${slot.id}.html`);
    const jsonPath = resolve(slotsDir, `${slot.id}.json`);

    let fragment = null;
    let sourceKind = null;
    let chartType = slot.chart || null;

    if (await exists(svgPath)) {
      fragment = await readFile(svgPath, 'utf8');
      sourceKind = 'svg';
    } else if (await exists(htmlPath)) {
      fragment = await readFile(htmlPath, 'utf8');
      sourceKind = 'html';
    } else if (await exists(jsonPath)) {
      const spec = JSON.parse(await readFile(jsonPath, 'utf8'));
      const type = spec.type || slot.chart;
      if (!type) throw new Error(`Slot "${slot.id}" JSON spec is missing "type"`);
      const merged = { id: spec.id || `slot-${slot.id}`, ...(slot.width ? { width: slot.width } : {}), ...spec };
      fragment = renderChart(type, merged);
      sourceKind = 'json->svg';
      chartType = type;
    } else {
      missing.push(slot.id);
      continue;
    }

    out = out.replace(slot.raw, () => fragment);
    filled.push({ id: slot.id, sourceKind, chartType, width: slot.width });
  }

  if (missing.length) {
    throw new Error(`Missing slot assets in ${resolve(slotsDir)} for: ${missing.join(', ')} (expected <id>.svg, <id>.html, or <id>.json)`);
  }

  // Inject the Visual World, its selected layout CSS, and Interaction CSS as the base layer
  // (before author <style> tags unless <!-- @theme --> specifies an exact slot).
  const interactCss = includeInteract ? renderInteractionCSS({ wrapStyleTag: true }) : '';
  const headInject = `${themeStyle}\n${interactCss}`;
  if (/<!--\s*@theme\s*-->/.test(out)) {
    out = out.replace(/<!--\s*@theme\s*-->/, () => headInject);
  } else if (/<head\b[^>]*>[\s\S]*?<style\b/i.test(out)) {
    out = out.replace(/(<head\b[^>]*>[\s\S]*?)(<style\b)/i, (_, headPrefix, styleOpen) => `${headPrefix}${headInject}\n${styleOpen}`);
  } else if (/<\/head>/i.test(out)) {
    out = out.replace(/<\/head>/i, () => `${headInject}\n</head>`);
  } else {
    out = `${headInject}\n${out}`;
  }

  // Inject Interaction runtime script
  if (includeInteract) {
    const runtime = `${renderInteractionRuntimeScript({ wrapScriptTag: true })}\n<script>if(window.IgInteract){window.IgInteract.init(document.body);}</script>`;
    if (/<!--\s*@interact\s*-->/.test(out)) {
      out = out.replace(/<!--\s*@interact\s*-->/, () => runtime);
    } else if (/<\/body>/i.test(out)) {
      out = out.replace(/<\/body>/i, () => `${runtime}\n</body>`);
    } else {
      out += `\n${runtime}`;
    }
  }

  return { html: out, theme: theme.id, layout, polarity, slotCount: filled.length, slots: filled };
}

function parseArgs(argv) {
  const opts = { shell: null, slots: null, out: null, inspect: null, theme: null, polarity: 'international', noInteract: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (a === '--no-interact') { opts.noInteract = true; continue; }
    if (a === '--inspect' && argv[i + 1]) { opts.inspect = resolve(argv[++i]); continue; }
    if (a === '--shell' && argv[i + 1]) { opts.shell = resolve(argv[++i]); continue; }
    if (a === '--slots' && argv[i + 1]) { opts.slots = resolve(argv[++i]); continue; }
    if (a === '--theme' && argv[i + 1]) { opts.theme = argv[++i]; continue; }
    if (a === '--layout') {
      if (!argv[i + 1] || argv[i + 1].startsWith('-')) throw new Error('--layout requires a report layout ID');
      opts.layout = argv[++i]; continue;
    }
    if (a === '--polarity' && argv[i + 1]) { opts.polarity = argv[++i]; continue; }
    if (a === '--out' && argv[i + 1]) { opts.out = resolve(argv[++i]); continue; }
  }
  return opts;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.inspect && (!opts.shell || !opts.slots || !opts.theme))) {
    console.log(`Usage:
  node scripts/assemble-report.mjs --inspect <shell.html> [--slots <dir>]
  node scripts/assemble-report.mjs --shell <shell.html> --slots <dir> --theme <world-id> [--layout <id>] [--polarity international|cn-market] [--no-interact] --out <report.html>

Use --layout custom for shell-authored CSS or run \`node scripts/theme-pack.mjs --list-layouts\` for options. Omitting --layout preserves legacy layout CSS. Pass --no-interact when a custom shell does not use IgInteract hooks.`);
    process.exit(opts.help ? 0 : 1);
  }
  if (opts.inspect) {
    console.log(JSON.stringify(await inspectShellSlots(opts.inspect, opts.slots), null, 2));
    process.exit(0);
  }
  const shellHtml = await readFile(opts.shell, 'utf8');
  const res = await assembleReport({
    shellHtml,
    slotsDir: opts.slots,
    themeId: opts.theme,
    layout: opts.layout,
    polarity: opts.polarity,
    includeInteract: !opts.noInteract
  });
  if (opts.out) {
    await mkdir(dirname(opts.out), { recursive: true });
    await writeFile(opts.out, res.html, 'utf8');
    console.log(JSON.stringify({ ok: true, out: opts.out, theme: res.theme, layout: res.layout, polarity: res.polarity, slots: res.slots }, null, 2));
  } else {
    console.log(res.html);
  }
}
