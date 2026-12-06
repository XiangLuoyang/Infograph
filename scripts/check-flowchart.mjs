#!/usr/bin/env node
// CLI compiler, geometry/taste auditor, and offline studio bundler for ProcessIR flowcharts.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileFlowchart, buildFlowchartThemesFromWorlds } from '../skills/infograph-master/visual-intelligence/flowchart-compiler.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const viDir = resolve(root, 'skills/infograph-master/visual-intelligence');

async function loadThemes() {
  const legacy = JSON.parse(await readFile(resolve(viDir, 'flowchart-themes.json'), 'utf8')).themes;
  const worlds = JSON.parse(await readFile(resolve(viDir, 'report-themes.json'), 'utf8'));
  return buildFlowchartThemesFromWorlds(worlds, legacy);
}

async function loadPresets() {
  const raw = await readFile(resolve(viDir, 'flowchart-presets.json'), 'utf8');
  return JSON.parse(raw).presets;
}

async function buildStandaloneStudio() {
  const { build } = await import('esbuild');
  const htmlPath = resolve(viDir, 'flowchart-studio.html');
  const html = await readFile(htmlPath, 'utf8');
  const matches = [...html.matchAll(/<script type="module">([\s\S]*?)<\/script>/g)];
  if (matches.length !== 1) throw new Error('Expected single module script in flowchart-studio.html');
  const entry = matches[0][1];
  const result = await build({
    stdin: { contents: entry, resolveDir: viDir, sourcefile: 'flowchart-studio-entry.mjs', loader: 'js' },
    bundle: true,
    write: false,
    format: 'iife',
    platform: 'browser',
    target: 'es2022',
    absWorkingDir: root
  });
  const js = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
  const output = html.slice(0, matches[0].index) + '<script>' + js + '</script>' + html.slice(matches[0].index + matches[0][0].length);
  const outPath = resolve(root, 'examples/flowcharts/flowchart_craft_studio.html');
  await mkdir(dirname(outPath), { recursive: true });
  await writeFile(outPath, output, 'utf8');
  return outPath;
}

function parseArgs(argv) {
  const opts = { file: null, preset: null, theme: 'editorial-print', svgOut: null, json: false, buildStudio: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--preset' && argv[i + 1]) { opts.preset = argv[++i]; continue; }
    if (a === '--theme' && argv[i + 1]) { opts.theme = argv[++i]; continue; }
    if (a === '--svg' && argv[i + 1]) { opts.svgOut = resolve(argv[++i]); continue; }
    if (a === '--json') { opts.json = true; continue; }
    if (a === '--build-studio') { opts.buildStudio = true; continue; }
    if (a === '--help' || a === '-h') { opts.help = true; continue; }
    if (!a.startsWith('-') && !opts.file) { opts.file = resolve(a); continue; }
    throw new Error('Unknown argument: ' + a);
  }
  return opts;
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    console.log(`Usage:
  node scripts/check-flowchart.mjs <process-ir.json> [--theme <id>] [--svg <out.svg>] [--json]
  node scripts/check-flowchart.mjs --preset <channel-governance|agent-orchestration|editorial-newsroom|clinical-triage> [--theme <id>] [--svg <out.svg>]
  node scripts/check-flowchart.mjs --build-studio`);
    return;
  }

  if (opts.buildStudio) {
    const outPath = await buildStandaloneStudio();
    console.log(`Built standalone studio: ${outPath}`);
    return;
  }

  const themes = await loadThemes();
  if (!themes[opts.theme]) {
    throw new Error(`Unknown theme "${opts.theme}". Available: ${Object.keys(themes).join(', ')}`);
  }

  let ir;
  if (opts.preset) {
    const presets = await loadPresets();
    if (!presets[opts.preset]) {
      throw new Error(`Unknown preset "${opts.preset}". Available: ${Object.keys(presets).join(', ')}`);
    }
    ir = presets[opts.preset];
  } else if (opts.file) {
    ir = JSON.parse(await readFile(opts.file, 'utf8'));
  } else {
    throw new Error('Provide a ProcessIR JSON file, --preset <id>, or --build-studio. Use --help for details.');
  }

  const compiled = compileFlowchart(ir, { theme: opts.theme, themes });
  if (opts.svgOut) {
    await mkdir(dirname(opts.svgOut), { recursive: true });
    await writeFile(opts.svgOut, compiled.svg, 'utf8');
  }

  const report = {
    id: compiled.meta.id,
    theme: compiled.theme.id,
    canvas: { width: compiled.canvas.width, height: compiled.canvas.height },
    svgWritten: opts.svgOut || null,
    audit: compiled.audit
  };

  if (opts.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(`[flowchart-qa] ${report.id} (${report.theme}) -> ${report.canvas.width}x${report.canvas.height}`);
    console.log(`  Hard Pass: ${report.audit.hardPass ? 'PASS' : 'FAIL'} | Taste Score: ${report.audit.tasteScore}/100`);
    const m = report.audit.metrics;
    console.log(`  Nodes: ${m.nodeCount} | Edges: ${m.edgeCount} | Overlaps: ${m.nodeOverlaps} | Piercings: ${m.edgeNodePiercings} | Label Collisions: ${m.labelNodeOverlaps + m.labelLabelOverlaps} | Crossings: ${m.crossings} | Whitespace: ${Math.round(m.whitespaceRatio * 100)}%`);
    for (const c of report.audit.critique) console.log(`  - ${c}`);
    if (opts.svgOut) console.log(`  SVG saved: ${opts.svgOut}`);
  }

  if (!compiled.audit.hardPass) process.exitCode = 1;
}

main().catch(err => {
  console.error(err.message || err);
  process.exitCode = 1;
});
