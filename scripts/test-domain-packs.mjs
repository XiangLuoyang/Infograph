import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { renderChoroplethMap, renderProportionalSymbolMap } from '../domain-packs/geospatial/adapter.mjs';
import { checkGeospatialSpec, checkGeospatialSvg } from '../domain-packs/geospatial/checker.mjs';
import { mermaidToProcessIR, dotToProcessIR, openApiToProcessIR } from '../domain-packs/architecture/adapter.mjs';
import { checkArchitectureIR } from '../domain-packs/architecture/checker.mjs';
import { compileFlowchart } from '../skills/infograph-master/visual-intelligence/flowchart-compiler.mjs';

// 1. Validate registry & 4-asset contract presence
const registry = JSON.parse(await readFile(resolve('domain-packs/registry.json'), 'utf8'));
assert.equal(registry.packs.length, 2);
for (const p of registry.packs) {
  assert.ok(existsSync(resolve(p.grammar)), `Missing grammar: ${p.grammar}`);
  assert.ok(existsSync(resolve(p.adapter)), `Missing adapter: ${p.adapter}`);
  assert.ok(existsSync(resolve(p.checker)), `Missing checker: ${p.checker}`);
}

// 2. Geospatial Pack: Valid normalized choropleth (World Equal Earth)
const validChoroSpec = {
  type: 'choropleth-map',
  basemap: 'world-regions',
  projection: 'equalEarth',
  title: '全球新能源渗透率分色图 (R0)',
  subtitle: '按地区归一化占比 (%)',
  unit: '%',
  normalized: true,
  values: { NA: 14.2, SA: 5.8, EU: 26.4, AF: 1.9, ME: 4.1, SAS: 6.5, EAS: 38.7, SEA: 11.4, OC: 12.8 }
};
assert.equal(checkGeospatialSpec(validChoroSpec).status, 'pass');
const choroSvg = renderChoroplethMap(validChoroSpec);
assert.ok(choroSvg.startsWith('<svg') && choroSvg.includes('Equal Earth') && choroSvg.includes('38.7%'));
assert.equal(checkGeospatialSvg(choroSvg).status, 'pass');

// 3. Geospatial Pack: Adversarial raw-total choropleth MUST FAIL normalization gate
const badChoroSpec = {
  type: 'choropleth-map',
  basemap: 'china-regions',
  title: '各区门店总数',
  unit: '家',
  normalized: false,
  values: { EC: 420, SC: 280, NC: 190 }
};
const badChoroCheck = checkGeospatialSpec(badChoroSpec);
assert.equal(badChoroCheck.status, 'fail');
assert.ok(badChoroCheck.blocking.some((b) => b.id === 'choropleth-unnormalized-total'));

// 4. Geospatial Pack: Area-proportional symbol map (China Albers Equal-Area) for raw totals
const propSpec = {
  type: 'proportional-symbol-map',
  basemap: 'china-regions',
  projection: 'albersChina',
  title: '核心枢纽履约总量（面积比例缩放）',
  unit: '万单',
  points: [
    { entity: 'sh', label: '上海', lon: 121.47, lat: 31.23, value: 480 },
    { entity: 'bj', label: '北京', lon: 116.4, lat: 39.9, value: 310 },
    { entity: 'gz', label: '广州', lon: 113.26, lat: 23.13, value: 260 },
    { entity: 'cd', label: '成都', lon: 104.06, lat: 30.67, value: 145, role: 'risk' }
  ]
};
assert.equal(checkGeospatialSpec(propSpec).status, 'pass');
const propSvg = renderProportionalSymbolMap(propSpec);
assert.ok(propSvg.includes('data-ig-area-scaled="true"') && propSvg.includes('Albers Equal-Area') && propSvg.includes('data-ig-entity="sh"'));
assert.equal(checkGeospatialSvg(propSvg).status, 'pass');

// 5. Geospatial Pack: External GeoJSON FeatureCollection ingestion
const customGeoJson = {
  type: 'FeatureCollection',
  features: [
    { type: 'Feature', id: 'Z1', properties: { name: 'Zone A' }, geometry: { type: 'Polygon', coordinates: [[[0, 0], [10, 0], [10, 10], [0, 10], [0, 0]]] } },
    { type: 'Feature', id: 'Z2', properties: { name: 'Zone B' }, geometry: { type: 'Polygon', coordinates: [[[10, 0], [20, 0], [20, 10], [10, 10], [10, 0]]] } }
  ]
};
const extSvg = renderChoroplethMap({ geojson: customGeoJson, projection: 'equalEarth', unit: '%', normalized: true, values: { Z1: 24, Z2: 78 } });
assert.ok(extSvg.includes('Zone A') && extSvg.includes('78%') && checkGeospatialSvg(extSvg).status === 'pass');

// 6. Architecture Pack: Mermaid with subgraphs, decision, return loop, and alert end -> ProcessIR -> flowchart-compiler
const mermaidSrc = `
flowchart TD
  subgraph Author[作者]
    A([提交论文])
    R[大修返修]
  end
  subgraph Editor[编辑部]
    B[形式审查]
    C{主题是否符合?}
    D[Desk Reject 拒稿]
    E[外审评审]
    F{录用决策?}
    G([正式录用])
  end
  A --> B
  B --> C
  C -->|不符合| D
  C -->|符合| E
  E --> F
  F -->|需大修| R
  R --> E
  F -->|通过| G
`;
const mermaidIr = mermaidToProcessIR(mermaidSrc, { title: '顶刊审稿链路' });
assert.equal(mermaidIr.lanes.length, 2);
assert.ok(mermaidIr.edges.some((e) => e.role === 'return'), 'Mermaid cycle R->E must auto-tag role="return"');
assert.ok(mermaidIr.nodes.some((n) => n.id === 'D' && n.status === 'alert'), 'Reject terminal must auto-tag status="alert"');
assert.equal(checkArchitectureIR(mermaidIr).status, 'pass');
const compiledMermaid = compileFlowchart(mermaidIr, { direction: 'auto' });
assert.equal(compiledMermaid.audit.hardPass, true);
assert.equal(compiledMermaid.audit.metrics.undeclaredCycles, 0);
assert.equal(compiledMermaid.audit.metrics.nodeOverlaps, 0);

// 7. Architecture Pack: Graphviz DOT -> ProcessIR -> flowchart-compiler
const dotSrc = `
digraph G {
  rankdir=LR;
  subgraph cluster_gw {
    label="Gateway";
    s1 [label="Ingress"];
    s2 [label="Auth Check", shape=diamond];
  }
  subgraph cluster_pay {
    label="Payments";
    s3 [label="Charge API"];
    s4 [label="401 Denied"];
  }
  s1 -> s2;
  s2 -> s3 [label="Valid"];
  s2 -> s4 [label="Invalid"];
}
`;
const dotIr = dotToProcessIR(dotSrc, { title: 'DOT Auth Flow' });
assert.equal(dotIr.lanes.length, 2);
assert.equal(checkArchitectureIR(dotIr).status, 'pass');
assert.equal(compileFlowchart(dotIr, { direction: 'auto' }).audit.metrics.nodeOverlaps, 0);

// 8. Architecture Pack: OpenAPI 3.x JSON -> ProcessIR -> flowchart-compiler
const openApiSpec = {
  openapi: '3.0.3',
  info: { title: 'Checkout Service API' },
  paths: {
    '/orders': {
      post: { operationId: 'createOrder', tags: ['Orders'], responses: { '201': { description: 'OK' }, '422': { description: 'Validation Error' } } }
    },
    '/payments/charge': {
      post: { operationId: 'chargeCard', tags: ['Payments'], responses: { '200': { description: 'OK' }, '502': { description: 'Upstream Timeout' } } }
    }
  }
};
const apiIr = openApiToProcessIR(openApiSpec);
assert.ok(apiIr.lanes.length >= 3);
assert.ok(apiIr.nodes.some((n) => n.status === 'alert'));
assert.equal(checkArchitectureIR(apiIr).status, 'pass');
assert.equal(compileFlowchart(apiIr, { direction: 'auto' }).audit.metrics.nodeOverlaps, 0);

// 9. Architecture Checker: Adversarial orphan + undeclared cycle MUST FAIL
const badArch = checkArchitectureIR({
  nodes: [{ id: 'a', label: 'A', type: 'step' }, { id: 'b', label: 'B', type: 'step' }, { id: 'orphan', label: 'Orphan', type: 'step' }],
  edges: [{ id: 'e1', source: 'a', target: 'b', role: 'primary' }, { id: 'e2', source: 'b', target: 'a', role: 'primary' }]
});
assert.equal(badArch.status, 'fail');
assert.ok(badArch.blocking.some((b) => b.id === 'orphan-nodes'));
assert.ok(badArch.blocking.some((b) => b.id === 'undeclared-cycle'));

console.log('test-domain-packs: PASS (Geospatial choropleth/proportional-symbol/GeoJSON + normalization gate; Architecture Mermaid/DOT/OpenAPI -> ProcessIR + compiler verified)');
