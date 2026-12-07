#!/usr/bin/env node
/**
 * Deterministic M4 Information Scene Tier Router
 * Replaces prompt-heavy LLM runtime selection with a 4-field factual check.
 * Empirically calibrated by experiments/scene-engine-ab/ (2026-12-07):
 *   - <= 250 moving objects: SVG + HTML (+ GSAP 72KB for scrub/reverse choreography) wins on crispness, QA & load.
 *   - > 250 moving objects / 2.5D worlds / GPU fog-blending: PixiJS + GSAP holds flat frame times.
 *   - True 3D occlusion/orbit/elevation: Three.js.
 */

export function routeScene({
  entityCount = 20,
  spatialMode = '2d-diagram',
  needsContinuousFlow = false,
  needsScrubTimeline = false
} = {}) {
  const count = Number.isFinite(Number(entityCount)) ? Number(entityCount) : 20;
  const spatial = ['2d-diagram', '2.5d-world', '3d-geometry'].includes(spatialMode) ? spatialMode : '2d-diagram';
  const flow = Boolean(needsContinuousFlow);
  const timeline = Boolean(needsScrubTimeline);

  if (spatial === '3d-geometry') {
    return {
      tier: 'tier3-three',
      renderer: 'Three.js (WebGL 3D) + HTML Inspector',
      delivery: 'self-contained-dir (local vendor + desktop/mobile screenshots)',
      loadOnly: ['references/scene-contract.md', 'references/scene-tier3.md'],
      reason: 'True 3D geometry, occlusion, orbit camera, or elevation semantics requested.'
    };
  }

  if (spatial === '2.5d-world' || count > 250 || (flow && count > 150)) {
    return {
      tier: 'tier2-pixi-gsap',
      renderer: 'PixiJS + GSAP (GPU 2D/2.5D Scene Graph) + HTML Inspector',
      delivery: 'self-contained-dir (local vendor + desktop/mobile screenshots)',
      loadOnly: ['references/scene-contract.md', 'references/scene-tier2.md'],
      reason: `High-density dynamic motion or 2.5D world exceeds vector threshold (entities=${count}, spatial=${spatial}, flow=${flow}).`
    };
  }

  if (timeline) {
    return {
      tier: 'tier1b-svg-gsap',
      renderer: 'SVG + HTML Overlay + GSAP Timeline (~72 KB local vendor or single-file inline)',
      delivery: 'single-file-html or self-contained-dir + desktop/mobile screenshots',
      loadOnly: ['references/scene-contract.md', 'references/scene-tier1.md'],
      reason: `Crisp vector/text narrative (entities=${count} <= 250) with synchronized multi-beat scrub/reverse camera choreography.`
    };
  }

  return {
    tier: 'tier1a-svg',
    renderer: 'SVG + HTML Overlay + Native JS (0 KB external runtime)',
    delivery: 'single-file-html (zero external dependencies) + desktop/mobile screenshots',
    loadOnly: ['references/scene-contract.md', 'references/scene-tier1.md'],
    reason: `Crisp vector/text interactive scene within zero-dependency threshold (entities=${count}, spatial=${spatial}).`
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  if (args.includes('--help') || args.includes('-h')) {
    console.log('Usage: node scripts/route-scene.mjs --entities <n> --spatial <2d-diagram|2.5d-world|3d-geometry> --flow <true|false> --timeline <true|false>');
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
    needsScrubTimeline: get('--timeline', 'false') === 'true'
  };
  console.log(JSON.stringify({ input, decision: routeScene(input) }, null, 2));
}
