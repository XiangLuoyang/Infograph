#!/usr/bin/env node
// Controlled Minimal A/B Benchmark Scorer (Baseline vs Infograph).
// Evaluates generated HTML artifacts objectively via check-report.mjs and check-scene.mjs
// and writes a structured JSON + Markdown scorecard.
import { stat, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { checkReport } from './check-report.mjs';
import { checkScene } from './check-scene.mjs';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));

export async function scoreBenchmark(baseDir = resolve(root, 'qa-output/mini-benchmark')) {
  const tasks = [
    { id: 'task1-ev-charging', label: 'Task 1 · EV Charging Q3 Executive Report (M1+M5)', isM4: false },
    { id: 'task2-tcp-bufferbloat', label: 'Task 2 · TCP AIMD & Bufferbloat Simulation (M4)', isM4: true }
  ];
  const arms = ['baseline', 'infograph'];

  const results = [];
  for (const task of tasks) {
    for (const arm of arms) {
      const entry = join(baseDir, task.id, arm, 'index.html');
      const qaOut = join(baseDir, task.id, arm, 'qa');
      if (!existsSync(entry)) {
        results.push({ task: task.id, label: task.label, arm, status: 'missing', entry });
        continue;
      }
      const st = await stat(entry);
      const reportQa = await checkReport(entry, { out: qaOut });
      const sceneQa = task.isM4 ? await checkScene(entry, { out: join(qaOut, 'scene-report.json') }) : null;

      const desktop = reportQa.viewports.find((v) => v.viewport.id === 'desktop') || reportQa.viewports[0];
      const mobile = reportQa.viewports.find((v) => v.viewport.id === 'mobile') || reportQa.viewports[1];

      const row = {
        task: task.id,
        label: task.label,
        arm,
        isM4: task.isM4,
        entry,
        bytes: st.size,
        reportStatus: reportQa.status,
        reportBlocking: reportQa.blockingCount,
        reportWarnings: reportQa.warningCount,
        desktopBlockingKinds: desktop?.blocking.map((b) => b.kind) ?? [],
        desktopWarningKinds: desktop?.warnings.map((w) => w.kind) ?? [],
        mobileBlockingKinds: mobile?.blocking.map((b) => b.kind) ?? [],
        mobileWarningKinds: mobile?.warnings.map((w) => w.kind) ?? [],
        desktopHeight: desktop?.metrics.scrollHeight ?? null,
        mobileHeight: mobile?.metrics.scrollHeight ?? null,
        svgCount: desktop?.metrics.svgCount ?? 0,
        lowContrastDesktop: desktop?.contrastCounts?.['review-low-contrast'] ?? 0,
        sceneStatus: sceneQa?.status ?? null,
        sceneBlocking: sceneQa?.blockingCount ?? null,
        sceneChecks: sceneQa?.checks ?? null,
        screenshots: {
          desktopFold: desktop?.screenshots?.fold?.path ?? null,
          desktopFull: desktop?.screenshots?.full?.path ?? null,
          mobileFold: mobile?.screenshots?.fold?.path ?? null
        }
      };
      results.push(row);
    }
  }

  const lines = [
    '# Infograph Minimal Controlled A/B Pilot Scorecard',
    '',
    `Generated: ${new Date().toISOString()}`,
    '',
    '| Task | Arm | Bytes | Report QA | Blocking | Warnings | SVGs | Low Contrast | M4 Scene QA | Key Findings |',
    '|---|---|---:|---|---:|---:|---:|---:|---|---|'
  ];

  for (const r of results) {
    if (r.status === 'missing') {
      lines.push(`| ${r.task} | ${r.arm} | — | MISSING | — | — | — | — | — | Artifact not found |`);
      continue;
    }
    const findings = [
      ...r.desktopBlockingKinds.map((k) => `D-BLK:${k}`),
      ...r.mobileBlockingKinds.map((k) => `M-BLK:${k}`),
      ...r.desktopWarningKinds.map((k) => `D-WRN:${k}`),
      ...r.mobileWarningKinds.map((k) => `M-WRN:${k}`)
    ];
    const sceneCol = r.isM4
      ? `${String(r.sceneStatus).toUpperCase()} (restore=${r.sceneChecks?.deterministicRestore}, sep=${r.sceneChecks?.scenarioSeparation}, 1st=${r.sceneChecks?.firstFrameCheck})`
      : 'N/A';
    lines.push(
      `| ${r.task} | **${r.arm}** | ${r.bytes.toLocaleString()} | **${r.reportStatus.toUpperCase()}** | ${r.reportBlocking} | ${r.reportWarnings} | ${r.svgCount} | ${r.lowContrastDesktop} | ${sceneCol} | ${findings.length ? findings.join(', ') : 'Clean'} |`
    );
  }

  await mkdir(baseDir, { recursive: true });
  await writeFile(join(baseDir, 'scorecard.json'), JSON.stringify({ generatedAt: new Date().toISOString(), results }, null, 2) + '\n');
  await writeFile(join(baseDir, 'scorecard.md'), lines.join('\n') + '\n');
  return { results, markdown: lines.join('\n') };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = process.argv[2] ? resolve(process.argv[2]) : resolve(root, 'qa-output/mini-benchmark');
  const { markdown } = await scoreBenchmark(dir);
  console.log(markdown);
}
