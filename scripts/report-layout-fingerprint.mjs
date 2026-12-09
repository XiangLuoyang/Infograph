import { createHash, randomUUID } from 'node:crypto';
import { mkdir, readFile, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import { homedir } from 'node:os';
import { join, resolve } from 'node:path';

export async function configuredLayoutHistory() {
  const configDir = process.env.INFOGRAPH_CONFIG_DIR || join(homedir(), '.config', 'infograph');
  try {
    const path = (await readFile(join(configDir, 'layout-history'), 'utf8')).trim();
    return path ? resolve(configDir, path) : null;
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}

export async function archiveLayoutFingerprint(historyDir, report) {
  const id = createHash('sha256').update(report.file).digest('hex');
  const dir = join(historyDir, id);
  await mkdir(dir, { recursive: true, mode: 0o700 });
  const { file, sha256, status } = report;
  const viewports = report.viewports.map(({ viewport, layoutFingerprint }) => ({ viewport, layoutFingerprint }));
  const temp = join(dir, `${randomUUID()}.tmp`);
  try {
    await writeFile(temp, JSON.stringify({ file, sha256, status, viewports }) + '\n', { mode: 0o600, flag: 'wx' });
    await rename(temp, join(dir, 'report.json'));
  } finally {
    await rm(temp, { force: true });
  }
}

// Runs inside Chromium against the initial rendered layout, before the tab sweep.
export function collectLayoutFingerprint() {
  const roles = {
    kicker: '.ig-kicker, .kicker, .eyebrow',
    title: 'h1, [role="heading"][aria-level="1"]',
    heading: 'h2, h3, [role="heading"]',
    'kpi-strip': '.ig-kpis, .kpis, .kpi-grid, .kpi-strip, .hero-stats, [data-kpis]',
    kpi: '.ig-kpi, .kpi, .metric, [data-kpi]',
    verdict: '.ig-verdict, .verdict, .hero-thesis',
    navigation: 'nav, [role="tablist"]',
    controls: 'form, fieldset, [data-ig-controls]',
    table: 'table, [role="table"]',
    visual: 'figure, [data-ig-chart], svg, canvas, img, video, iframe',
    text: 'p, blockquote, ul, ol'
  };
  const compositeRoles = new Set(['kpi-strip', 'kpi', 'verdict', 'navigation', 'controls', 'table', 'visual']);
  const selectors = Object.entries(roles);
  const candidates = document.querySelectorAll(['[data-ig-layout-role]', ...Object.values(roles)].join(','));
  const blocks = [];
  const composites = new Set();
  const viewportWidth = document.documentElement.clientWidth;
  const scrollHeight = Math.max(innerHeight, document.documentElement.scrollHeight);

  for (const el of candidates) {
    const explicit = el.getAttribute('data-ig-layout-role');
    const explicitRole = Object.hasOwn(roles, explicit);
    const role = explicitRole ? explicit : selectors.find(([, selector]) => el.matches(selector))?.[0];
    if (!role || !el.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let ancestor = el.parentElement;
    while (ancestor && !composites.has(ancestor)) ancestor = ancestor.parentElement;
    if (ancestor) continue;

    const rect = el.getBoundingClientRect();
    const left = Math.max(0, rect.left + scrollX);
    const right = Math.min(viewportWidth, rect.right + scrollX);
    const top = Math.max(0, rect.top + scrollY);
    const bottom = Math.min(scrollHeight, rect.bottom + scrollY);
    if (right - left < 24 || bottom - top < 10 || (role === 'visual' && !explicitRole && bottom - top < 40)) continue;

    if (compositeRoles.has(role)) composites.add(el);
    blocks.push({ role, left, right, top, bottom });
  }

  // Order rows by position, then read across each row. Use relative boxes so CSS tokens and text
  // edits can change a few pixels without changing what the comparison recognizes as a layout.
  const row = block => Math.round(block.top / (innerHeight * 0.04));
  blocks.sort((a, b) => row(a) - row(b) || a.left - b.left || a.top - b.top);
  const percent = (value, total) => Math.round(100 * value / total);
  const sample = height => {
    const unique = new Map();
    for (const { role, left, right, top, bottom } of blocks) {
      if (top >= height || (bottom > height && height - top < 24)) continue;
      const box = [percent(left, viewportWidth), percent(top, height), percent(right - left, viewportWidth), percent(Math.min(bottom, height) - top, height)];
      // A visual may be built from multiple layers with the same footprint.
      unique.set(`${role}:${box.join(',')}`, { role, box });
      if (unique.size >= 100) break;
    }
    return [...unique.values()];
  };
  return { version: 1, fold: sample(innerHeight), full: sample(scrollHeight) };
}

async function findReports(dir, files) {
  const entries = await readdir(dir, { withFileTypes: true }).catch(error => {
    if (error.code === 'ENOENT') return [];
    throw error;
  });
  for (const entry of entries) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) await findReports(path, files);
    else if (entry.isFile() && entry.name === 'report.json') files.push(path);
  }
}

function validFingerprint(fingerprint) {
  return fingerprint?.version === 1 && ['fold', 'full'].every(scope => {
    const blocks = fingerprint[scope];
    return Array.isArray(blocks) && blocks.length <= 100 && blocks.every(block =>
      typeof block?.role === 'string' && Array.isArray(block.box) && block.box.length === 4 && block.box.every(Number.isFinite)
    );
  });
}

export async function loadLayoutHistory(dir, { file, sha256, limit, viewports }) {
  const paths = [];
  await findReports(resolve(dir), paths);
  const recent = [];
  for (const path of paths) {
    const info = await stat(path).catch(error => {
      if (error.code !== 'ENOENT') throw error;
    });
    if (info) recent.push({ path, time: info.mtimeMs });
  }
  recent.sort((a, b) => b.time - a.time || a.path.localeCompare(b.path));

  const sameViewport = (a, b) => a.width === b.width && a.height === b.height;
  const reports = [];
  const knownFiles = new Set([file]);
  const knownHashes = new Set([sha256]);
  for (const { path } of recent) {
    let report;
    try {
      report = JSON.parse(await readFile(path, 'utf8'));
    } catch (error) {
      if (error instanceof SyntaxError || error.code === 'ENOENT') continue;
      throw error;
    }
    if (report?.status !== 'pass' || typeof report.file !== 'string' || typeof report.sha256 !== 'string' || !Array.isArray(report.viewports)) continue;
    if (knownFiles.has(resolve(report.file)) || knownHashes.has(report.sha256)) continue;
    const entries = report.viewports.filter(entry => entry?.viewport && validFingerprint(entry.layoutFingerprint) &&
      viewports.some(viewport => sameViewport(viewport, entry.viewport)));
    if (!entries.length) continue;
    reports.push({ file: report.file, viewports: entries });
    knownFiles.add(resolve(report.file));
    knownHashes.add(report.sha256);
    if (reports.length === limit) break;
  }
  return reports;
}

// The large visual structure anchors the comparison. Copy and auxiliary chrome carry less weight.
const roleWeights = { kicker: 0.25, text: 0.25, verdict: 0.25, navigation: 0.35, controls: 0.4, heading: 0.5, title: 1.5, visual: 1.5 };
const textRoles = new Set(['kicker', 'title', 'heading', 'text']);
const weight = block => Object.hasOwn(roleWeights, block.role) ? roleWeights[block.role] : 1;

function blockSimilarity(a, b) {
  if (a.role !== b.role) return 0;
  const [ax, ay, aw, ah] = a.box;
  const [bx, by, bw, bh] = b.box;
  const closeness = (a, b, range) => Math.max(0, 1 - Math.max(0, Math.abs(a - b) - 5) / range);
  // Text width can follow line length while the page's reading order stays the same.
  if (textRoles.has(a.role)) {
    return 0.55 * closeness(ax, bx, 38) + 0.3 * closeness(ay, by, 55) + 0.15 * closeness(ah, bh, 55);
  }
  return 0.28 * closeness(ax, bx, 38) + 0.2 * closeness(ay, by, 60) +
    0.38 * closeness(aw, bw, 45) + 0.14 * closeness(ah, bh, 60);
}

function sequenceSimilarity(a, b) {
  // Weighted longest common subsequence. An unmatched block counts against the score.
  let previous = new Float64Array(b.length + 1);
  for (const block of a) {
    const next = new Float64Array(b.length + 1);
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.max(next[j - 1], previous[j], previous[j - 1] + weight(block) * blockSimilarity(block, b[j - 1]));
    }
    previous = next;
  }
  const totalWeight = blocks => blocks.reduce((total, block) => total + weight(block), 0);
  return previous[b.length] / Math.max(totalWeight(a), totalWeight(b));
}

export function compareLayoutHistory(viewport, fingerprint, reports) {
  const matches = [];
  let compared = 0;
  for (const report of reports) {
    const prior = report.viewports.find(({ viewport: v }) => v.width === viewport.width && v.height === viewport.height);
    if (!prior) continue;
    const past = prior.layoutFingerprint;
    const scopes = ['fold', 'full'].filter(scope => fingerprint[scope].length >= 4 && past[scope].length >= 4);
    if (!scopes.length) continue;
    compared++;

    const scores = {};
    for (const scope of scopes) {
      const score = sequenceSimilarity(fingerprint[scope], past[scope]);
      if (score >= 0.85) scores[scope] = Number(score.toFixed(3));
    }
    if (Object.keys(scores).length) matches.push({ file: report.file, scores });
  }
  const maxScore = match => Math.max(...Object.values(match.scores));
  matches.sort((a, b) => maxScore(b) - maxScore(a));
  return { compared, matches: matches.slice(0, 3) };
}
