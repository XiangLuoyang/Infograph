#!/usr/bin/env node
/**
 * Deterministic M4 Information Scene Tier Router (V2.1)
 * Replaces prompt-heavy LLM runtime selection with factual thresholds calibrated by
 * experiments/scene-engine-ab/ AND 3-model blind tests (MiniMax / GLM / Luna):
 *   - <= 250 moving objects + state-scrubbing/sliders (no complex multi-stage camera choreography):
 *       tier1a-svg (0 KB external runtime — pure JS model.js + SVG/Canvas + native rAF).
 *   - <= 250 moving objects + complex synchronized camera/multi-stage choreography (--choreography complex):
 *       tier1b-svg-gsap (~72 KB GSAP ONLY for camera/UI choreography; model.js still owns truth).
 *   - > 250 moving objects / 2.5D worlds / GPU fog-blending: tier2-pixi-gsap.
 *   - True 3D occlusion/orbit/elevation: tier3-three.
 */

import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export function routeScene({
  entityCount = 20,
  spatialMode = '2d-diagram',
  needsContinuousFlow = false,
  needsScrubTimeline = false,
  choreography = 'none',
  narrativeExplanation = true
} = {}) {
  const count = Number.isFinite(Number(entityCount)) ? Number(entityCount) : 20;
  const spatial = ['2d-diagram', '2.5d-world', '3d-geometry'].includes(spatialMode) ? spatialMode : '2d-diagram';
  const flow = Boolean(needsContinuousFlow);
  const timeline = Boolean(needsScrubTimeline);
  const choreo = ['none', 'basic', 'complex'].includes(choreography) ? choreography : 'none';
  const narrative = Boolean(narrativeExplanation);

  const truthDoc = narrative ? ['skills/narrative-design/tests/protocol.md'] : [];
  const verifyCommands = [
    'node scripts/check-scene.mjs <out/index.html>',
    'node scripts/check-report.mjs <out/index.html> --out <out/qa>'
  ];

  if (spatial === '3d-geometry') {
    return {
      tier: 'tier3-three',
      renderer: 'Three.js (WebGL 3D) + HTML Inspector',
      delivery: 'self-contained-dir (local vendor + desktop/mobile screenshots)',
      loadOnly: ['skills/infograph-master/references/scene-contract.md', 'skills/infograph-master/references/scene-tier3.md', ...truthDoc],
      verifyCommands,
      reason: 'True 3D geometry, occlusion, orbit camera, or elevation semantics requested.'
    };
  }

  if (spatial === '2.5d-world' || count > 250 || (flow && count > 150)) {
    return {
      tier: 'tier2-pixi-gsap',
      renderer: 'PixiJS + GSAP (GPU 2D/2.5D Scene Graph) + HTML Inspector',
      delivery: 'self-contained-dir (local vendor + desktop/mobile screenshots)',
      loadOnly: ['skills/infograph-master/references/scene-contract.md', 'skills/infograph-master/references/scene-tier2.md', ...truthDoc],
      verifyCommands,
      reason: `High-density dynamic motion or 2.5D world exceeds vector threshold (entities=${count}, spatial=${spatial}, flow=${flow}).`
    };
  }

  if (choreo === 'complex') {
    return {
      tier: 'tier1b-svg-gsap',
      renderer: 'SVG + HTML Overlay + GSAP Camera Choreography (~72 KB local vendor; model.js still owns state truth)',
      delivery: 'single-file-html or self-contained-dir + desktop/mobile screenshots',
      loadOnly: ['skills/infograph-master/references/scene-contract.md', 'skills/infograph-master/references/scene-tier1.md', ...truthDoc],
      verifyCommands,
      reason: `Crisp vector scene (entities=${count} <= 250) with complex multi-stage camera choreography explicitly requested (choreography=complex).`
    };
  }

  return {
    tier: 'tier1a-svg',
    renderer: 'SVG / Canvas 2D + HTML Overlay + Native JS (0 KB external runtime)',
    delivery: 'single-file-html (zero external dependencies) + desktop/mobile screenshots',
    loadOnly: ['skills/infograph-master/references/scene-contract.md', 'skills/infograph-master/references/scene-tier1.md', ...truthDoc],
    verifyCommands,
    reason: timeline
      ? `Deterministic state-scrubbing timeline (entities=${count} <= 250, choreography=${choreo}) runs cleanly in zero-dependency tier1a-svg without a 72 KB GSAP runtime.`
      : `Crisp vector/canvas interactive scene within zero-dependency threshold (entities=${count}, spatial=${spatial}).`
  };
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log('Usage: node scripts/route-scene.mjs --entities <n> --spatial <2d-diagram|2.5d-world|3d-geometry> --flow <true|false> --timeline <true|false> [--choreography <none|basic|complex>] [--narrative <true|false>]');
    process.exit(0);
  }
  const get = (flag, fallback) => {
    const idx = args.indexOf(flag);
    return idx >= 0 && args[idx + 1] ? args[idx + 1] : fallback;
  };
  const input = {
    entityCount: Number(get('--entities', '20')),
    spatialMode: get('--spatial', '2d-diagram'),
    needsContinuousFlow: get('--flow', 'false') === 'true',
    needsScrubTimeline: get('--timeline', 'false') === 'true',
    choreography: get('--choreography', 'none'),
    narrativeExplanation: get('--narrative', 'true') !== 'false'
  };
  console.log(JSON.stringify({ input, decision: routeScene(input) }, null, 2));
}
