#!/usr/bin/env node
/**
 * Infograph V2.2 — Tabular Data Profiler & Epistemic Pre-Checker
 * Reads raw .csv / .tsv / .json data BEFORE authoring HTML and reports:
 *   - Column types, missingness, distributions, and extreme-ratio / narrow-rate chart geometry alerts
 *   - Automatic Simpson's Paradox / subgroup reversal detection (aggregate vs. stratified direction flip)
 *   - Automatic Total/合计 row conservation checks
 */
import { readFile } from 'node:fs/promises';
import { resolve, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

export function parseDelimited(text, delimiter = ',') {
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;
  const s = String(text || '').replace(/^\uFEFF/, '');

  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (inQuotes) {
      if (ch === '"' && s[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === delimiter) { row.push(field.trim()); field = ''; }
      else if (ch === '\r') { /* skip CR */ }
      else if (ch === '\n') { row.push(field.trim()); if (row.some((c) => c !== '')) rows.push(row); row = []; field = ''; }
      else field += ch;
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field.trim());
    if (row.some((c) => c !== '')) rows.push(row);
  }
  if (rows.length < 2) return [];
  const headers = rows[0];
  return rows.slice(1).map((r) => {
    const obj = {};
    headers.forEach((h, idx) => { obj[h] = r[idx] ?? ''; });
    return obj;
  });
}

function toNum(v) {
  if (v === null || v === undefined || v === '') return NaN;
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
  const cleaned = String(v).trim().replace(/[,%$¥€£\s]/g, '');
  if (!cleaned) return NaN;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

const WEIGHT_NAME_RE = /(count|weight|n|volume|orders|samples?|population|qty|工单|单量|样本|人数|权重|销量)/i;
const TOTAL_ROW_RE = /^(total|grand\s*total|sum|合计|总计|汇总)$/i;

export function detectSimpsonsParadox(records, { groupCol, strataCol, outcomeCol, weightCol = null }) {
  const clean = records.filter((r) => {
    const g = String(r[groupCol] ?? '').trim();
    const s = String(r[strataCol] ?? '').trim();
    const y = toNum(r[outcomeCol]);
    const w = weightCol ? toNum(r[weightCol]) : 1;
    return g !== '' && s !== '' && Number.isFinite(y) && Number.isFinite(w) && w > 0;
  });
  const groups = [...new Set(clean.map((r) => String(r[groupCol]).trim()))];
  const strata = [...new Set(clean.map((r) => String(r[strataCol]).trim()))];
  if (groups.length !== 2 || strata.length < 2) return null;

  const [gA, gB] = groups;
  const agg = { [gA]: { wy: 0, w: 0 }, [gB]: { wy: 0, w: 0 } };
  const perStratum = new Map();
  for (const st of strata) perStratum.set(st, { [gA]: { wy: 0, w: 0 }, [gB]: { wy: 0, w: 0 } });

  for (const r of clean) {
    const g = String(r[groupCol]).trim();
    const st = String(r[strataCol]).trim();
    const y = toNum(r[outcomeCol]);
    const w = weightCol ? toNum(r[weightCol]) : 1;
    agg[g].wy += y * w;
    agg[g].w += w;
    perStratum.get(st)[g].wy += y * w;
    perStratum.get(st)[g].w += w;
  }

  if (agg[gA].w <= 0 || agg[gB].w <= 0) return null;
  const aggA = agg[gA].wy / agg[gA].w;
  const aggB = agg[gB].wy / agg[gB].w;
  const aggDiff = aggB - aggA;
  if (Math.abs(aggDiff) < 1e-9) return null;
  const aggSign = Math.sign(aggDiff);

  const stratumBreakdown = [];
  for (const [st, pair] of perStratum.entries()) {
    if (pair[gA].w <= 0 || pair[gB].w <= 0) return null;
    const mA = pair[gA].wy / pair[gA].w;
    const mB = pair[gB].wy / pair[gB].w;
    stratumBreakdown.push({
      stratum: st,
      [gA]: Number(mA.toFixed(4)),
      [gB]: Number(mB.toFixed(4)),
      diff: Number((mB - mA).toFixed(4)),
      weightA: pair[gA].w,
      weightB: pair[gB].w
    });
  }

  const allReversed = stratumBreakdown.every((row) => row.diff !== 0 && Math.sign(row.diff) === -aggSign);
  if (!allReversed) return null;

  const aggWinner = aggDiff > 0 ? gB : gA;
  const stratumWinner = aggDiff > 0 ? gA : gB;

  return {
    kind: 'SIMPSON_PARADOX_REVERSAL',
    groupCol,
    strataCol,
    outcomeCol,
    weightCol,
    aggregate: { [gA]: Number(aggA.toFixed(4)), [gB]: Number(aggB.toFixed(4)), winner: aggWinner },
    stratifiedWinner: stratumWinner,
    strata: stratumBreakdown,
    actionRequired: `Aggregate favors "${aggWinner}" (${aggA.toFixed(2)} vs ${aggB.toFixed(2)}), but EVERY stratum favors "${stratumWinner}". FLIP the primary headline and recommendation; show aggregate and stratified comparisons side by side.`
  };
}

export function profileRecords(records, opts = {}) {
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error('Dataset is empty or could not be parsed into records.');
  }

  const columns = Object.keys(records[0]);
  // Separate optional Total/合计 summary row from detail rows
  const firstCol = columns[0];
  const totalRows = records.filter((r) => TOTAL_ROW_RE.test(String(r[firstCol] ?? '').trim()));
  const detailRows = records.filter((r) => !TOTAL_ROW_RE.test(String(r[firstCol] ?? '').trim()));

  const colProfiles = [];
  const alerts = [];
  const chartRecommendations = [];

  for (const col of columns) {
    const rawVals = detailRows.map((r) => r[col]);
    const nonEmpty = rawVals.filter((v) => v !== null && v !== undefined && String(v).trim() !== '');
    const missingCount = detailRows.length - nonEmpty.length;
    const missingPct = detailRows.length ? Number(((missingCount / detailRows.length) * 100).toFixed(1)) : 0;
    const nums = nonEmpty.map(toNum).filter(Number.isFinite);
    const isNumeric = nonEmpty.length > 0 && nums.length / nonEmpty.length >= 0.85;
    const isDate = !isNumeric && nonEmpty.length > 0 && nonEmpty.every((v) => /^\d{4}[-/年](\d{1,2}|Q[1-4])/i.test(String(v).trim()));

    const profile = {
      name: col,
      type: isNumeric ? 'numeric' : (isDate ? 'date' : 'categorical'),
      missingCount,
      missingPct,
      uniqueCount: new Set(nonEmpty.map((v) => String(v).trim())).size
    };

    if (missingPct >= 10) {
      alerts.push({ kind: 'MATERIAL_MISSINGNESS', column: col, missingPct, message: `Column "${col}" has ${missingPct}% missing values; disclose missingness explicitly.` });
    }

    if (isNumeric && nums.length) {
      const sorted = [...nums].sort((a, b) => a - b);
      const min = sorted[0];
      const max = sorted[sorted.length - 1];
      const sum = nums.reduce((a, b) => a + b, 0);
      const mean = sum / nums.length;
      const median = sorted.length % 2 ? sorted[(sorted.length - 1) / 2] : (sorted[sorted.length / 2 - 1] + sorted[sorted.length / 2]) / 2;
      profile.stats = {
        min: Number(min.toFixed(4)),
        max: Number(max.toFixed(4)),
        sum: Number(sum.toFixed(4)),
        mean: Number(mean.toFixed(4)),
        median: Number(median.toFixed(4))
      };

      // Extreme signed variance check (>= 6x ratio between max positive and max negative magnitude)
      const positives = nums.filter((n) => n > 0);
      const negatives = nums.filter((n) => n < 0);
      if (positives.length && negatives.length) {
        const maxPos = Math.max(...positives);
        const maxNeg = Math.max(...negatives.map(Math.abs));
        const ratio = Math.max(maxPos / maxNeg, maxNeg / maxPos);
        if (ratio >= 6) {
          alerts.push({
            kind: 'EXTREME_VARIANCE_RATIO',
            column: col,
            ratio: Number(ratio.toFixed(1)),
            message: `Column "${col}" has a ${ratio.toFixed(1)}x positive/negative magnitude ratio; use variance-split (independent scales) instead of a shared-scale bar chart.`
          });
          chartRecommendations.push({ column: col, chart: 'variance-split', reason: `${ratio.toFixed(1)}x signed extreme variance` });
        }
      }

      // Narrow rate band check (e.g. 44%..46% or 0.81..0.84)
      const spread = max - min;
      const looksPercent100 = min >= 20 && max <= 100 && spread > 0 && spread <= 8;
      const looksPercent1 = min >= 0.2 && max <= 1.0 && spread > 0 && spread <= 0.08;
      if (nums.length >= 3 && (looksPercent100 || looksPercent1)) {
        alerts.push({
          kind: 'NARROW_RATE_BAND',
          column: col,
          min: profile.stats.min,
          max: profile.stats.max,
          message: `Column "${col}" varies inside a narrow band (${profile.stats.min}–${profile.stats.max}); avoid a 0%-origin bar fence — use deviation-bar or synced-trend.`
        });
        chartRecommendations.push({ column: col, chart: 'deviation-bar', reason: 'Narrow rate band near baseline' });
      }
    }

    colProfiles.push(profile);
  }

  // Conservation check against Total/合计 row if present
  const conservationChecks = [];
  if (totalRows.length === 1) {
    const tr = totalRows[0];
    for (const cp of colProfiles.filter((c) => c.type === 'numeric' && c.stats)) {
      const declared = toNum(tr[cp.name]);
      if (!Number.isFinite(declared)) continue;
      // Only check columns that look additive (skip averages/rates with % or rate in name)
      if (/(%|rate|ratio|margin|avg|mean|占比|率|均值)/i.test(cp.name)) continue;
      const diff = Math.abs(declared - cp.stats.sum);
      const tol = Math.max(0.01, Math.abs(declared) * 1e-4);
      const pass = diff <= tol;
      conservationChecks.push({ column: cp.name, declared, computedSum: cp.stats.sum, diff: Number(diff.toFixed(4)), pass });
      if (!pass) {
        alerts.push({
          kind: 'CONSERVATION_DRIFT',
          column: cp.name,
          declared,
          computedSum: cp.stats.sum,
          message: `Total row declares ${declared} for "${cp.name}", but detail rows sum to ${cp.stats.sum} (diff=${diff.toFixed(4)}). Reconcile before charting.`
        });
      }
    }
  }

  // Simpson's Paradox check (explicit flags OR automatic scan across candidate triplets)
  const simpsonFindings = [];
  if (opts.group && opts.strata && opts.outcome) {
    const hit = detectSimpsonsParadox(detailRows, {
      groupCol: opts.group,
      strataCol: opts.strata,
      outcomeCol: opts.outcome,
      weightCol: opts.weight || null
    });
    if (hit) simpsonFindings.push(hit);
  } else {
    const binaryCats = colProfiles.filter((c) => c.type === 'categorical' && c.uniqueCount === 2).map((c) => c.name);
    const strataCats = colProfiles.filter((c) => c.type === 'categorical' && c.uniqueCount >= 2 && c.uniqueCount <= 8).map((c) => c.name);
    const numericCols = colProfiles.filter((c) => c.type === 'numeric').map((c) => c.name);
    const weightCandidate = opts.weight || numericCols.find((n) => WEIGHT_NAME_RE.test(n)) || null;

    for (const g of binaryCats) {
      for (const s of strataCats) {
        if (s === g) continue;
        for (const y of numericCols) {
          if (y === weightCandidate) continue;
          const hit = detectSimpsonsParadox(detailRows, { groupCol: g, strataCol: s, outcomeCol: y, weightCol: weightCandidate });
          if (hit) simpsonFindings.push(hit);
        }
      }
    }
  }

  for (const sf of simpsonFindings) alerts.push(sf);

  return {
    version: 1,
    rowCount: detailRows.length,
    totalSummaryRows: totalRows.length,
    columnCount: columns.length,
    columns: colProfiles,
    conservationChecks,
    simpsonFindings,
    chartRecommendations,
    alerts
  };
}

export async function profileFile(filePath, opts = {}) {
  const abs = resolve(filePath);
  const raw = await readFile(abs, 'utf8');
  const ext = extname(abs).toLowerCase();
  let records;
  if (ext === '.json') {
    const parsed = JSON.parse(raw);
    records = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.rows) ? parsed.rows : (Array.isArray(parsed.data) ? parsed.data : []));
  } else if (ext === '.tsv') {
    records = parseDelimited(raw, '\t');
  } else {
    records = parseDelimited(raw, ',');
  }
  return { file: abs, ...profileRecords(records, opts) };
}

function parseArgs(argv) {
  const opts = { file: null, group: null, strata: null, outcome: null, weight: null, help: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--help' || a === '-h') opts.help = true;
    else if (a === '--group' && argv[i + 1]) opts.group = argv[++i];
    else if (a === '--strata' && argv[i + 1]) opts.strata = argv[++i];
    else if (a === '--outcome' && argv[i + 1]) opts.outcome = argv[++i];
    else if (a === '--weight' && argv[i + 1]) opts.weight = argv[++i];
    else if (!a.startsWith('-') && !opts.file) opts.file = a;
    else throw new Error(`Unknown argument: ${a}`);
  }
  return opts;
}

const isCli = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isCli) {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help || !opts.file) {
    console.log(`Usage:
  node scripts/profile-data.mjs <data.csv|data.tsv|data.json> [--group <col> --strata <col> --outcome <col> [--weight <col>]]`);
    process.exit(opts.help ? 0 : 1);
  }
  const report = await profileFile(opts.file, opts);
  console.log(JSON.stringify(report, null, 2));
}
