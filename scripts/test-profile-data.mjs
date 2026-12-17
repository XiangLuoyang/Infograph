import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseDelimited, profileRecords, profileFile } from './profile-data.mjs';

// 1. Canonical AI Support V2 Simpson's Paradox dataset -> automatic reversal detection!
const simpsonCsv = `version,ticket_type,orders,csat_pct
V1,Simple,4000,90.0
V1,Complex,6000,75.7
V2,Simple,7000,88.0
V2,Complex,3000,72.0
`;
const simpsonReport = profileRecords(parseDelimited(simpsonCsv));
assert.equal(simpsonReport.simpsonFindings.length, 1, 'Must automatically detect Simpson paradox reversal');
const sf = simpsonReport.simpsonFindings[0];
assert.equal(sf.kind, 'SIMPSON_PARADOX_REVERSAL');
assert.equal(sf.aggregate.winner, 'V2');
assert.equal(sf.stratifiedWinner, 'V1');
assert.ok(sf.aggregate.V2 > sf.aggregate.V1, 'Aggregate V2 (83.2) > V1 (81.42)');
assert.ok(sf.strata.every((s) => s.V1 > s.V2), 'Every subgroup favors V1 over V2');

// 2. Extreme variance ratio (>=6x) + narrow rate band + Total/合计 conservation drift + missingness
const financialCsv = `region,delta_profit,margin_pct,revenue
华东,31500,45.8,52.0
华西,4200,45.4,40.5
华南,-331,44.1,32.0
华北,,44.9,10.0
合计,35369,45.1,199.0
`;
const finReport = profileRecords(parseDelimited(financialCsv));
assert.ok(finReport.alerts.some((a) => a.kind === 'EXTREME_VARIANCE_RATIO' && a.column === 'delta_profit'), 'Must flag >=6x extreme variance');
assert.ok(finReport.alerts.some((a) => a.kind === 'NARROW_RATE_BAND' && a.column === 'margin_pct'), 'Must flag narrow rate band');
assert.ok(finReport.alerts.some((a) => a.kind === 'MATERIAL_MISSINGNESS' && a.column === 'delta_profit'), 'Must flag >=10% missingness');
assert.ok(finReport.alerts.some((a) => a.kind === 'CONSERVATION_DRIFT' && a.column === 'revenue'), 'Must flag Total row conservation drift (199 vs 134.5)');

// 3. File-based CLI helper on JSON dataset
const work = await mkdtemp(join(tmpdir(), 'ig-profile-'));
try {
  const jsonPath = join(work, 'sample.json');
  await writeFile(jsonPath, JSON.stringify([
    { segment: 'A', revenue: 40 },
    { segment: 'B', revenue: 60 },
    { segment: 'Total', revenue: 100 }
  ]), 'utf8');
  const fileRep = await profileFile(jsonPath);
  assert.equal(fileRep.rowCount, 2);
  assert.equal(fileRep.conservationChecks.length, 1);
  assert.equal(fileRep.conservationChecks[0].pass, true);
} finally {
  await rm(work, { recursive: true, force: true });
}

console.log('test-profile-data: PASS (automatic Simpson paradox detection, >=6x variance split, narrow-rate band, missingness, and Total conservation checks verified)');
