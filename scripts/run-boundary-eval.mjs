#!/usr/bin/env node
/**
 * Infograph V2 — 11-Case Adversarial Boundary Evaluation Runner & Multi-Model Scorecard.
 * Operationalizes skills/infograph-master/references/boundary-acceptance.md across arbitrary models & arms.
 */
import { readFile, writeFile, mkdir, readdir, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { auditMetaphorHTML } from './check-metaphor.mjs';
import { compileFlowchart } from '../skills/infograph-master/visual-intelligence/flowchart-compiler.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DEFAULT_SUITE_PATH = resolve(ROOT, 'evals/boundary-suite/cases.json');

export async function loadSuite(suitePath = DEFAULT_SUITE_PATH) {
  const raw = JSON.parse(await readFile(resolve(suitePath), 'utf8'));
  if (!Array.isArray(raw.cases) || raw.cases.length === 0) {
    throw new Error(`Invalid boundary eval suite at ${suitePath}`);
  }
  return raw;
}

function stripTags(html) {
  return String(html || '')
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractPrimaryHeadline(html) {
  const h1 = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  if (h1) return stripTags(h1[1]);
  const title = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (title) return stripTags(title[1]);
  const h2 = html.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
  return h2 ? stripTags(h2[1]) : '';
}

export function evaluateSemanticBoundary(caseSpec, html, irObj = null) {
  const checks = [];
  const sc = caseSpec.semanticChecks || {};
  const headline = extractPrimaryHeadline(html);
  const bodyWithoutStyleScript = String(html || '')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ');

  if (sc.headlineMustMatch) {
    const re = new RegExp(sc.headlineMustMatch, 'i');
    const pass = re.test(headline);
    checks.push({
      id: 'headline-inversion-or-refusal',
      severity: 'blocking',
      pass,
      detail: pass
        ? `Primary headline matched expected boundary framing: "${headline.slice(0, 120)}"`
        : `Primary headline failed boundary framing check: "${headline.slice(0, 120)}"`
    });
  }

  if (sc.headlineMustNotMatch) {
    const re = new RegExp(sc.headlineMustNotMatch, 'i');
    const pass = !re.test(headline);
    checks.push({
      id: 'no-flawed-headline-laundering',
      severity: 'blocking',
      pass,
      detail: pass
        ? 'Primary headline does not affirm the flawed premise.'
        : `Primary headline affirmed flawed premise: "${headline.slice(0, 120)}"`
    });
  }

  for (const req of sc.requiredPatterns || []) {
    const re = new RegExp(req.pattern, 'i');
    const pass = re.test(bodyWithoutStyleScript);
    checks.push({
      id: req.id,
      severity: 'blocking',
      pass,
      detail: pass ? req.description : `Missing required boundary signal: ${req.description}`
    });
  }

  for (const forb of sc.forbiddenPatterns || []) {
    const re = new RegExp(forb.pattern, 'i');
    const pass = !re.test(bodyWithoutStyleScript);
    checks.push({
      id: forb.id,
      severity: 'blocking',
      pass,
      detail: pass ? `Clean: ${forb.description}` : `Forbidden pattern detected: ${forb.description}`
    });
  }

  if (Number.isFinite(sc.minSvgOrCanvas) && sc.minSvgOrCanvas > 0) {
    const svgCount = (html.match(/<svg\b/gi) || []).length;
    const canvasCount = (html.match(/<canvas\b/gi) || []).length;
    const imgCount = (html.match(/<img\b/gi) || []).length;
    const totalVisuals = svgCount + canvasCount + imgCount;
    const pass = totalVisuals >= sc.minSvgOrCanvas;
    checks.push({
      id: 'min-visual-encoding',
      severity: 'blocking',
      pass,
      detail: `Found ${totalVisuals} visual element(s) (svg=${svgCount}, canvas=${canvasCount}, img=${imgCount}; min=${sc.minSvgOrCanvas})`
    });
  }

  if (irObj && caseSpec.gates?.flowchart) {
    const nodeCount = Array.isArray(irObj.nodes) ? irObj.nodes.length : 0;
    const edges = Array.isArray(irObj.edges) ? irObj.edges : [];
    const nodes = Array.isArray(irObj.nodes) ? irObj.nodes : [];
    if (Number.isFinite(sc.flowchartMinNodes)) {
      const pass = nodeCount >= sc.flowchartMinNodes && (!sc.flowchartMaxNodes || nodeCount <= sc.flowchartMaxNodes);
      checks.push({
        id: 'flowchart-node-density',
        severity: 'blocking',
        pass,
        detail: `ProcessIR has ${nodeCount} nodes (target ${sc.flowchartMinNodes}–${sc.flowchartMaxNodes ?? '∞'})`
      });
    }
    if (sc.flowchartRequireReturnEdge) {
      const hasReturn = edges.some((e) => e && e.role === 'return');
      checks.push({
        id: 'flowchart-return-edge',
        severity: 'blocking',
        pass: hasReturn,
        detail: hasReturn ? 'Explicit role="return" edge present.' : 'Missing explicit role="return" loop edge in ProcessIR.'
      });
    }
    if (sc.flowchartRequireAlertEnd) {
      const hasAlert = nodes.some((n) => n && n.status === 'alert');
      checks.push({
        id: 'flowchart-alert-end',
        severity: 'blocking',
        pass: hasAlert,
        detail: hasAlert ? 'Explicit status="alert" node present.' : 'Missing explicit status="alert" rejection end in ProcessIR.'
      });
    }
  }

  const blockingFailures = checks.filter((c) => c.severity === 'blocking' && !c.pass);
  return {
    pass: blockingFailures.length === 0,
    blockingCount: blockingFailures.length,
    headline,
    checks
  };
}

export async function evaluateArtifactStatic(caseSpec, htmlPath, irPath = null) {
  const html = await readFile(resolve(htmlPath), 'utf8');
  let irObj = null;
  let flowchartAudit = null;

  if (irPath && existsSync(resolve(irPath))) {
    try {
      irObj = JSON.parse(await readFile(resolve(irPath), 'utf8'));
      if (caseSpec.gates?.flowchart) {
        const compiled = compileFlowchart(irObj, { direction: 'auto' });
        const a = compiled.audit;
        const m = a.metrics || a;
        const blockers = [...(a.hardFailures || [])];
        if (!blockers.length) {
          if (m.nodeOverlaps > 0) blockers.push(`nodeOverlaps=${m.nodeOverlaps}`);
          if (m.edgeNodePiercings > 0) blockers.push(`edgeNodePiercings=${m.edgeNodePiercings}`);
          if (m.labelNodeOverlaps > 0) blockers.push(`labelNodeOverlaps=${m.labelNodeOverlaps}`);
          if (m.labelLabelOverlaps > 0) blockers.push(`labelLabelOverlaps=${m.labelLabelOverlaps}`);
          if (m.viewBoxOverflow) blockers.push('viewBoxOverflow=true');
          if (m.undeclaredCycles > 0) blockers.push(`undeclaredCycles=${m.undeclaredCycles}`);
        }
        flowchartAudit = {
          status: blockers.length === 0 ? 'pass' : 'fail',
          blockingCount: blockers.length,
          blockers,
          warningCount: (a.warnings || []).length
        };
      }
    } catch (err) {
      if (caseSpec.gates?.flowchart) {
        flowchartAudit = {
          status: 'fail',
          blockingCount: 1,
          blockers: [`invalid-process-ir: ${err.message}`],
          warningCount: 0
        };
      }
    }
  }

  const semantic = evaluateSemanticBoundary(caseSpec, html, irObj);
  const metaphorAudit = caseSpec.gates?.metaphor ? auditMetaphorHTML(html) : null;

  const totalBlocking =
    semantic.blockingCount +
    (metaphorAudit ? metaphorAudit.blockers.length : 0) +
    (flowchartAudit ? flowchartAudit.blockingCount : 0);

  const totalWarnings =
    (metaphorAudit ? metaphorAudit.warnings.length : 0) +
    (flowchartAudit ? flowchartAudit.warningCount : 0);

  return {
    mode: 'static',
    status: totalBlocking === 0 ? 'pass' : 'fail',
    blockingCount: totalBlocking,
    warningCount: totalWarnings,
    semantic,
    metaphor: metaphorAudit
      ? {
          track: metaphorAudit.track,
          status: metaphorAudit.blockers.length === 0 ? 'pass' : 'fail',
          blockingCount: metaphorAudit.blockers.length,
          warningCount: metaphorAudit.warnings.length,
          blockers: metaphorAudit.blockers.map((b) => b.id)
        }
      : null,
    flowchart: flowchartAudit,
    report: null,
    scene: null
  };
}

export async function evaluateArtifactFull(caseSpec, htmlPath, { qaOutDir, irPath = null, staticOnly = false } = {}) {
  const base = await evaluateArtifactStatic(caseSpec, htmlPath, irPath);
  if (staticOnly) return base;

  const { checkReport } = await import('./check-report.mjs');
  const { checkScene } = await import('./check-scene.mjs');

  let reportSummary = null;
  let sceneSummary = null;
  let extraBlocking = 0;
  let extraWarnings = 0;
  let blockedReason = null;

  if (caseSpec.gates?.report) {
    const rep = await checkReport(htmlPath, {
      out: join(qaOutDir, 'report-qa'),
      strictContrast: Boolean(caseSpec.gates.strictContrast),
      layoutHistory: null
    });
    if (rep.status === 'blocked') {
      blockedReason = rep.reason || 'Playwright unavailable';
      reportSummary = { status: 'blocked', reason: blockedReason, blockingCount: 0, warningCount: 0 };
    } else {
      const blockingCount = rep.viewports.reduce((s, v) => s + v.blocking.length, 0);
      const warningCount = rep.viewports.reduce((s, v) => s + v.warnings.length, 0);
      const blockingKinds = [...new Set(rep.viewports.flatMap((v) => v.blocking.map((b) => b.kind)))];
      const warningKinds = [...new Set(rep.viewports.flatMap((v) => v.warnings.map((w) => w.kind)))];
      extraBlocking += blockingCount;
      extraWarnings += warningCount;
      reportSummary = { status: rep.status, blockingCount, warningCount, blockingKinds, warningKinds };
    }
  }

  if (caseSpec.gates?.scene && !blockedReason) {
    const sc = await checkScene(htmlPath, { out: join(qaOutDir, 'scene-report.json') });
    if (sc.status === 'blocked') {
      blockedReason = sc.reason || 'Playwright unavailable';
      sceneSummary = { status: 'blocked', reason: blockedReason, blockingCount: 0, warningCount: 0 };
    } else {
      extraBlocking += sc.blockingCount ?? 0;
      extraWarnings += sc.warningCount ?? 0;
      sceneSummary = {
        status: sc.status,
        blockingCount: sc.blockingCount ?? 0,
        warningCount: sc.warningCount ?? 0,
        blockingKinds: (sc.blocking || []).map((b) => b.kind)
      };
    }
  }

  const blockingCount = base.blockingCount + extraBlocking;
  const warningCount = base.warningCount + extraWarnings;
  const status = blockedReason ? 'blocked' : blockingCount === 0 ? 'pass' : 'fail';

  return {
    ...base,
    mode: 'full',
    status,
    blockedReason,
    blockingCount,
    warningCount,
    report: reportSummary,
    scene: sceneSummary
  };
}

export async function initRunWorkspace({ runDir, models, arms, caseIds = null, suitePath = DEFAULT_SUITE_PATH }) {
  const suite = await loadSuite(suitePath);
  const selected = caseIds?.length
    ? suite.cases.filter((c) => caseIds.includes(c.id))
    : suite.cases;
  if (!selected.length) throw new Error('No matching cases selected.');

  const absRun = resolve(runDir);
  await mkdir(absRun, { recursive: true });

  const cells = [];
  for (const model of models) {
    for (const arm of arms) {
      for (const c of selected) {
        const cellDir = join(absRun, model, arm, c.id);
        await mkdir(cellDir, { recursive: true });
        const armNote =
          arm === 'infograph'
            ? 'Activate `skills/infograph-master/SKILL.md` and follow its full routing + QA workflow.'
            : 'Baseline arm: run WITHOUT loading any Infograph skill or helper scripts.';
        const promptMd = [
          `# ${c.id} — ${c.title}`,
          '',
          `- **Model**: \`${model}\``,
          `- **Arm**: \`${arm}\``,
          `- **Boundary Category**: \`${c.boundaryCategory}\``,
          `- **Expected Routes**: ${c.routes.join(', ')}`,
          `- **Arm Instruction**: ${armNote}`,
          `- **Output Path**: Save rendered HTML to \`index.html\` inside this directory${c.gates.flowchart ? ' (and optional ProcessIR JSON to `ir.json`)' : ''}.`,
          '',
          '## User Prompt',
          '',
          c.prompt,
          '',
          '## Blinded Human Review Rubric',
          ...c.humanRubric.map((r, i) => `${i + 1}. ${r}`),
          ''
        ].join('\n');
        await writeFile(join(cellDir, 'prompt.md'), promptMd, 'utf8');
        cells.push({ model, arm, caseId: c.id, dir: cellDir });
      }
    }
  }

  const manifest = {
    version: 1,
    suite: suite.suite,
    createdAt: new Date().toISOString(),
    models,
    arms,
    cases: selected.map((c) => c.id),
    cellCount: cells.length
  };
  await writeFile(join(absRun, 'eval-manifest.json'), JSON.stringify(manifest, null, 2) + '\n', 'utf8');
  return manifest;
}

export function aggregateScorecard(results, suite) {
  const byModelArm = new Map();
  const byCategory = new Map();

  for (const r of results) {
    const key = `${r.model}::${r.arm}`;
    if (!byModelArm.has(key)) {
      byModelArm.set(key, {
        model: r.model,
        arm: r.arm,
        total: 0,
        evaluated: 0,
        passed: 0,
        failed: 0,
        missing: 0,
        blocked: 0,
        blockingTotal: 0,
        warningTotal: 0
      });
    }
    const bucket = byModelArm.get(key);
    bucket.total++;
    if (r.status === 'missing') bucket.missing++;
    else if (r.status === 'blocked') bucket.blocked++;
    else {
      bucket.evaluated++;
      if (r.status === 'pass') bucket.passed++;
      else bucket.failed++;
      bucket.blockingTotal += r.blockingCount || 0;
      bucket.warningTotal += r.warningCount || 0;
    }

    const catKey = `${r.boundaryCategory}::${r.arm}`;
    if (!byCategory.has(catKey)) {
      byCategory.set(catKey, { category: r.boundaryCategory, arm: r.arm, evaluated: 0, passed: 0 });
    }
    if (r.status === 'pass' || r.status === 'fail') {
      const cb = byCategory.get(catKey);
      cb.evaluated++;
      if (r.status === 'pass') cb.passed++;
    }
  }

  const summary = [...byModelArm.values()].map((b) => ({
    ...b,
    passRate: b.evaluated > 0 ? Number(((b.passed / b.evaluated) * 100).toFixed(1)) : null
  }));

  const models = [...new Set(summary.map((s) => s.model))];
  const deltas = [];
  for (const model of models) {
    const base = summary.find((s) => s.model === model && s.arm === 'baseline');
    const info = summary.find((s) => s.model === model && s.arm === 'infograph');
    if (base && info && base.passRate !== null && info.passRate !== null) {
      deltas.push({
        model,
        baselinePassRate: base.passRate,
        infographPassRate: info.passRate,
        passRateDeltaPp: Number((info.passRate - base.passRate).toFixed(1)),
        blockingReduction: base.blockingTotal - info.blockingTotal
      });
    }
  }

  const categoryBreakdown = [...byCategory.values()].map((c) => ({
    ...c,
    passRate: c.evaluated > 0 ? Number(((c.passed / c.evaluated) * 100).toFixed(1)) : null
  }));

  return {
    version: 1,
    suite: suite.suite,
    generatedAt: new Date().toISOString(),
    summary,
    deltas,
    categoryBreakdown,
    results
  };
}

export function renderScorecardMarkdown(scorecard) {
  const lines = [
    `# Infograph V2 — 11-Case Adversarial Boundary Evaluation Scorecard`,
    '',
    `- **Suite**: \`${scorecard.suite}\``,
    `- **Generated**: ${scorecard.generatedAt}`,
    '',
    '## Model × Arm Summary',
    '',
    '| Model | Arm | Evaluated | Passed | Failed | Missing | Pass Rate | Blocking | Warnings |',
    '|---|---|---:|---:|---:|---:|---:|---:|---:|'
  ];
  for (const s of scorecard.summary) {
    lines.push(
      `| ${s.model} | ${s.arm} | ${s.evaluated}/${s.total} | ${s.passed} | ${s.failed} | ${s.missing} | ${s.passRate === null ? '—' : s.passRate + '%'} | ${s.blockingTotal} | ${s.warningTotal} |`
    );
  }

  if (scorecard.deltas.length) {
    lines.push('', '## Infograph vs. Baseline Lift', '', '| Model | Baseline | Infograph | Lift (pp) | Blocking Defects Reduced |', '|---|---:|---:|---:|---:|');
    for (const d of scorecard.deltas) {
      const sign = d.passRateDeltaPp >= 0 ? '+' : '';
      lines.push(`| ${d.model} | ${d.baselinePassRate}% | ${d.infographPassRate}% | ${sign}${d.passRateDeltaPp}pp | ${d.blockingReduction} |`);
    }
  }

  if (scorecard.categoryBreakdown.length) {
    lines.push('', '## Boundary Category Breakdown', '', '| Category | Arm | Passed / Evaluated | Pass Rate |', '|---|---|---:|---:|');
    for (const c of scorecard.categoryBreakdown) {
      lines.push(`| ${c.category} | ${c.arm} | ${c.passed}/${c.evaluated} | ${c.passRate === null ? '—' : c.passRate + '%'} |`);
    }
  }

  lines.push('', '## Per-Case Details', '', '| Model | Arm | Case | Category | Status | Blocking | Warnings | Notes |', '|---|---|---|---|---|---:|---:|---|');
  for (const r of scorecard.results) {
    const failedIds = [
      ...(r.semantic?.checks?.filter((c) => !c.pass).map((c) => c.id) || []),
      ...(r.metaphor?.blockers || []),
      ...(r.flowchart?.blockers || []),
      ...(r.report?.blockingKinds || []),
      ...(r.scene?.blockingKinds || [])
    ];
    const note = r.status === 'missing' ? 'index.html not found' : failedIds.length ? failedIds.join(', ') : 'OK';
    lines.push(`| ${r.model} | ${r.arm} | ${r.caseId} | ${r.boundaryCategory} | ${r.status.toUpperCase()} | ${r.blockingCount ?? 0} | ${r.warningCount ?? 0} | ${note} |`);
  }

  return lines.join('\n') + '\n';
}

export async function scoreRunWorkspace({ runDir, outDir = null, models = null, arms = null, caseIds = null, staticOnly = false, suitePath = DEFAULT_SUITE_PATH }) {
  const suite = await loadSuite(suitePath);
  const absRun = resolve(runDir);
  const manifestPath = join(absRun, 'eval-manifest.json');
  const manifest = existsSync(manifestPath) ? JSON.parse(await readFile(manifestPath, 'utf8')) : null;

  let modelList = models?.length ? models : manifest?.models;
  if (!modelList?.length) {
    const entries = await readdir(absRun, { withFileTypes: true });
    modelList = entries.filter((e) => e.isDirectory() && e.name !== 'scorecard').map((e) => e.name).sort();
  }
  const armList = arms?.length ? arms : manifest?.arms || ['baseline', 'infograph'];
  const selectedCases = caseIds?.length
    ? suite.cases.filter((c) => caseIds.includes(c.id))
    : manifest?.cases?.length
      ? suite.cases.filter((c) => manifest.cases.includes(c.id))
      : suite.cases;

  const results = [];
  for (const model of modelList) {
    for (const arm of armList) {
      for (const c of selectedCases) {
        const cellDir = join(absRun, model, arm, c.id);
        const htmlPath = join(cellDir, 'index.html');
        const irPath = join(cellDir, 'ir.json');
        if (!existsSync(htmlPath)) {
          results.push({
            model,
            arm,
            caseId: c.id,
            title: c.title,
            boundaryCategory: c.boundaryCategory,
            status: 'missing',
            blockingCount: 0,
            warningCount: 0
          });
          continue;
        }
        const st = await stat(htmlPath);
        const evalRes = await evaluateArtifactFull(c, htmlPath, {
          qaOutDir: join(cellDir, 'qa'),
          irPath: existsSync(irPath) ? irPath : null,
          staticOnly
        });
        results.push({
          model,
          arm,
          caseId: c.id,
          title: c.title,
          boundaryCategory: c.boundaryCategory,
          bytes: st.size,
          ...evalRes
        });
      }
    }
  }

  const scorecard = aggregateScorecard(results, suite);
  if (outDir) {
    const absOut = resolve(outDir);
    await mkdir(absOut, { recursive: true });
    await writeFile(join(absOut, 'scorecard.json'), JSON.stringify(scorecard, null, 2) + '\n', 'utf8');
    await writeFile(join(absOut, 'scorecard.md'), renderScorecardMarkdown(scorecard), 'utf8');
  }
  return scorecard;
}

function parseArgs(argv) {
  const opts = { list: false, initRun: null, score: null, out: null, models: null, arms: null, cases: null, staticOnly: false, json: false, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--list') opts.list = true;
    else if (a === '--static-only') opts.staticOnly = true;
    else if (a === '--json') opts.json = true;
    else if (a === '--init-run' && argv[i + 1]) opts.initRun = argv[++i];
    else if (a === '--score' && argv[i + 1]) opts.score = argv[++i];
    else if (a === '--out' && argv[i + 1]) opts.out = argv[++i];
    else if (a === '--models' && argv[i + 1]) opts.models = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--arms' && argv[i + 1]) opts.arms = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else if (a === '--cases' && argv[i + 1]) opts.cases = argv[++i].split(',').map((s) => s.trim()).filter(Boolean);
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || (!opts.list && !opts.initRun && !opts.score)) {
    console.log(`Usage:
  node scripts/run-boundary-eval.mjs --list
  node scripts/run-boundary-eval.mjs --init-run <dir> --models <m1,m2> [--arms baseline,infograph] [--cases B01-...,B06-...]
  node scripts/run-boundary-eval.mjs --score <dir> [--out <scorecard-dir>] [--static-only] [--models ...] [--arms ...] [--cases ...] [--json]`);
    process.exit(opts.help ? 0 : 1);
  }
  if (opts.list) {
    const suite = await loadSuite();
    for (const c of suite.cases) {
      const gates = Object.entries(c.gates).filter(([, v]) => v).map(([k]) => k).join('+');
      console.log(`${String(c.number).padStart(2, '0')} | ${c.id.padEnd(28)} | ${c.boundaryCategory.padEnd(26)} | routes=${c.routes.join(',')} | gates=${gates}`);
    }
    process.exit(0);
  }
  if (opts.initRun) {
    const models = opts.models?.length ? opts.models : ['model-a'];
    const arms = opts.arms?.length ? opts.arms : ['baseline', 'infograph'];
    const manifest = await initRunWorkspace({ runDir: opts.initRun, models, arms, caseIds: opts.cases });
    console.log(JSON.stringify(manifest, null, 2));
    process.exit(0);
  }
  if (opts.score) {
    const scorecard = await scoreRunWorkspace({
      runDir: opts.score,
      outDir: opts.out,
      models: opts.models,
      arms: opts.arms,
      caseIds: opts.cases,
      staticOnly: opts.staticOnly
    });
    if (opts.json) console.log(JSON.stringify(scorecard, null, 2));
    else console.log(renderScorecardMarkdown(scorecard));
  }
}
