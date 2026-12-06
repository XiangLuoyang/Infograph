#!/usr/bin/env node
// Automated Route A3 visual metaphor craft & taste linter (zero external dependencies).
// Catches boxed-icon wireframes, contradictory qualitative/calibrated badges, local path leaks,
// missing reduced-motion support, and Track A light-paper grey-on-grey contrast failures.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

function hexToRgb(hex) {
  const clean = hex.replace('#', '');
  const full = clean.length === 3 ? clean.split('').map(c => c + c).join('') : clean;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16)
  ];
}

function luminance(hex) {
  const rgb = hexToRgb(hex);
  if (!rgb) return null;
  const [r, g, b] = rgb.map(v => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrastRatio(hexA, hexB) {
  const la = luminance(hexA);
  const lb = luminance(hexB);
  if (la === null || lb === null) return null;
  const hi = Math.max(la, lb);
  const lo = Math.min(la, lb);
  return (hi + 0.05) / (lo + 0.05);
}

function extractMetaphorScope(html) {
  const tmpl = html.match(/<template\s+id=["']vmi-src["'][^>]*>([\s\S]*?)<\/template>/i);
  if (tmpl) return { scope: 'embedded-template#vmi-src', text: tmpl[1] };
  return { scope: 'full-document', text: html };
}

function detectStageSurfaceHex(text) {
  // Check explicit stage container dark background first (e.g., .stage-box { background: #0a0e14 })
  const stageBoxBg = text.match(/\.stage-(?:box|viewport)[^{]*\{[^}]*background(?:-color)?:\s*(#[0-9a-f]{3,6})/i);
  if (stageBoxBg) return stageBoxBg[1];
  // Check CSS custom properties (--surface, --bg, --paper, --ig-surface)
  const varMatch = text.match(/--(?:surface|bg|paper|ig-surface)\s*:\s*(#[0-9a-f]{3,6})/i);
  if (varMatch) return varMatch[1];
  const bodyBg = text.match(/body[^{]*\{[^}]*background(?:-color)?:\s*(#[0-9a-f]{3,6})/i);
  if (bodyBg) return bodyBg[1];
  return null;
}

export function auditMetaphorHTML(rawHtml) {
  const { scope, text } = extractMetaphorScope(rawHtml);
  const blockers = [];
  const warnings = [];

  const hasCleanPlateImg = /<img[^>]+src=["'][^"']+["'][^>]*>/i.test(text);
  const track = hasCleanPlateImg ? 'Track-B-CleanPlate' : 'Track-A-Procedural';

  // Gate 1: Reject raw VMI scene.mjs wireframe shipped as final presentation art
  const isWireframe =
    /VMI\s*\/\s*P4\s*·\s*QUALITATIVE\s*SCENE/i.test(text) ||
    (/class="halo"/.test(text) && /class="link"/.test(text) && /stroke-dasharray:\s*5\s+5/.test(text));
  if (isWireframe) {
    blockers.push({
      id: 'no-flowchart-wireframe',
      message: 'Detected VMI P4 scene.mjs wireframe (boxed icons + dashed connector links). Use Route A3 Track B or Track A unified physical apparatus instead.'
    });
  }

  // Gate 2: Detect contradictory qualitative-vs-calibrated labels
  const claimsQualitative = /非实测财务数值|定性机制示意|NOT\s+TO\s+SCALE/i.test(text);
  const claimsCalibrated = /按上述公式校准|按规划公式实时计算|按规划公式实时变化|calibrated\s+to\s+formula/i.test(text);
  if (claimsQualitative && claimsCalibrated) {
    blockers.push({
      id: 'contradictory-badge',
      message: 'Contradictory badge detected: artifact declares both qualitative non-measured disclaimer and formula-calibrated geometry. Use "公式联动示意 · 几何高度按规划公式校准，装置外形为示意" for calibrated simulators.'
    });
  }

  // Gate 3: Block machine-local absolute paths in Track B clean plates
  const localPaths = [...text.matchAll(/<img[^>]+src=["']((?:\/Users\/|\/home\/|[A-Za-z]:\\|file:\/\/)[^"']+)["']/gi)].map(m => m[1]);
  if (localPaths.length) {
    blockers.push({
      id: 'local-asset-path',
      message: `Absolute machine-local image paths found (${localPaths.join(', ')}). Use portable relative paths (e.g. ./assets/...) before handoff or commit.`
    });
  }

  // Gate 4: Reduced-motion support required whenever animation/canvas is used
  const hasAnimation = /<canvas\b|requestAnimationFrame|@keyframes|transition\s*:/i.test(text);
  const hasReducedMotion = /prefers-reduced-motion/i.test(text);
  if (hasAnimation && !hasReducedMotion) {
    blockers.push({
      id: 'missing-reduced-motion',
      message: 'Animated canvas/SVG apparatus is missing prefers-reduced-motion support.'
    });
  }

  // Gate 5: Track A material shading & light-paper grey-on-grey contrast guard
  const surfaceHex = detectStageSurfaceHex(text);
  const surfaceLum = surfaceHex ? luminance(surfaceHex) : null;
  if (track === 'Track-A-Procedural') {
    const hasGradient = /<(?:linearGradient|radialGradient)\b/i.test(text);
    if (!hasGradient) {
      blockers.push({
        id: 'flat-cartoon-primitives',
        message: 'Track A procedural apparatus lacks SVG linearGradient/radialGradient material shading (risk of flat cartoon look).'
      });
    }

    if (surfaceLum !== null && surfaceLum > 0.55) {
      // Inspect hardware metal gradients (id matching steel/metal/pipe/housing/frame/shell/valve)
      const metalGrads = [...text.matchAll(/<linearGradient[^>]+id=["']([^"']*(?:steel|metal|pipe|housing|frame|shell|valve)[^"']*)["'][^>]*>([\s\S]*?)<\/linearGradient>/gi)];
      for (const [, gradId, body] of metalGrads) {
        const stops = [...body.matchAll(/stop-color=["']?(#[0-9a-f]{3,6})["']?/gi)].map(m => m[1]);
        if (!stops.length) continue;
        const ratios = stops.map(hex => contrastRatio(hex, surfaceHex)).filter(v => v !== null);
        const maxContrast = Math.max(...ratios);
        const avgContrast = ratios.reduce((a, b) => a + b, 0) / ratios.length;
        if (maxContrast < 4.5) {
          blockers.push({
            id: 'light-paper-grey-soup',
            message: `Track A hardware gradient "#${gradId}" on light surface ${surfaceHex} has weak max contrast (${maxContrast.toFixed(2)}:1 < 4.5:1, avg ${avgContrast.toFixed(2)}:1). Replace pale grey metal with deep charcoal steel (#242C2F -> #445156 -> #1A2022) or dark bronze (#4A3B2C -> #735D47 -> #2E241A).`
          });
        }
      }
    }

    // Warn if open-bracket tank helper pattern or missing glass sheen detected
    if (!/glass|sheen|specular|meniscus/i.test(text)) {
      warnings.push({
        id: 'missing-glass-sheen',
        message: 'No glass/sheen/meniscus layer identifier detected; verify cutaway glass windows have specular highlights and meniscus lines.'
      });
    }
  }

  return {
    scope,
    track,
    surfaceHex,
    pass: blockers.length === 0,
    blockerCount: blockers.length,
    warningCount: warnings.length,
    blockers,
    warnings
  };
}

const isCli = process.argv[1] && resolve(process.argv[1]) === resolve(new URL(import.meta.url).pathname);
if (isCli) {
  const file = process.argv[2];
  if (!file || file === '--help' || file === '-h') {
    console.log('Usage: node scripts/check-metaphor.mjs <artifact.html>');
    process.exit(file ? 0 : 1);
  }
  const abs = resolve(file);
  const raw = await readFile(abs, 'utf8');
  const report = auditMetaphorHTML(raw);
  console.log(JSON.stringify({ file: abs, ...report }, null, 2));
  if (!report.pass) process.exitCode = 1;
}
