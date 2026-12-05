import {readFileSync,writeFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const atlas=JSON.parse(readFileSync(resolve(root,'catalog/visual_representation_atlas.json'),'utf8'));
const ext=JSON.parse(readFileSync(resolve(root,'catalog/extensions/discipline-seeds-2026-11-22.json'),'utf8'));
const golden=JSON.parse(readFileSync(resolve(root,'catalog/verified/golden-six.json'),'utf8'));

const extByMatchedId=new Map();
for(const entry of ext.entries){
 if(entry.matched_v0_id)extByMatchedId.set(entry.matched_v0_id,entry);
}

const goldenByCatalogRef=new Map();
for(const g of golden.entries){
 if(g.catalog_ref)goldenByCatalogRef.set(g.catalog_ref,g);
}

const families=atlas.families.map((f,i)=>({
 id:'F'+String(i+1).padStart(2,'0'),
 cn:f.cn,
 en:f.en,
 question:f.question,
 shape:f.shape,
 engine:f.engine,
 level:f.level
}));

const items=[];
for(const t of atlas.types){
 const matchedExt=extByMatchedId.get(t.id);
 const goldenEntry=goldenByCatalogRef.get(t.id);
 const level=goldenEntry?'L4_prototype':t.verification==='目录直接列示'?'L1':'L0';
 items.push({
  id:t.id,
  track:'baseline',
  familyId:t.family_id,
  family:t.family,
  familyEn:t.family_en,
  domain:matchedExt?matchedExt.domain_zh:t.family,
  zh:t.zh,
  en:t.en,
  question:t.question,
  data:t.data,
  engine:t.engine,
  kind:t.kind,
  dimension:t.dimension,
  level,
  sourceUrl:t.source_url,
  goldenId:goldenEntry?.id??null,
  extId:matchedExt?.id??null
 });
}

for(const e of ext.entries){
 if(e.matched_v0_id)continue;
 const goldenMatch=golden.entries.find(g=>g.name.toLowerCase()===e.en.toLowerCase()||g.chinese===e.zh);
 items.push({
  id:e.id,
  track:'extension',
  familyId:goldenMatch?.id==='circuit'?'F10':goldenMatch?.id==='stratigraphy'?'F09':goldenMatch?.id==='hr'?'F04':goldenMatch?.id==='attack'?'F23':goldenMatch?.id==='rail'?'F02':'EXT',
  family:e.domain_zh,
  familyEn:e.domain,
  domain:e.domain_zh,
  zh:e.zh,
  en:e.en,
  question:e.evidence_scope,
  data:e.domain_zh+'专业结构',
  engine:e.recommended_html_route,
  kind:'专业领域扩展',
  dimension:e.recommended_html_route.includes('Three.js')||e.recommended_html_route.includes('VTK')?'3D/2.5D':'2D/专业符号',
  level:goldenMatch?'L4_prototype':e.evidence_level==='L1_direct_name_observed'?'L1':'L0',
  sourceUrl:e.source_url,
  goldenId:goldenMatch?.id??null,
  extId:e.id
 });
}

const payload={
 meta:{
  baselineCount:atlas.types.length,
  extensionTotal:ext.entries.length,
  extensionNetNew:ext.entries.filter(e=>!e.matched_v0_id).length,
  matchedCount:ext.entries.filter(e=>Boolean(e.matched_v0_id)).length,
  unifiedTotal:items.length,
  familyCount:families.length,
  goldenCount:golden.entries.length,
  generatedFrom:['catalog/visual_representation_atlas.json','catalog/extensions/discipline-seeds-2026-11-22.json','catalog/verified/golden-six.json']
 },
 families,
 goldenSix:golden.entries.map(g=>({id:g.id,name:g.name,chinese:g.chinese,domain:g.domain,semantics:g.semantics,catalogRef:g.catalog_ref})),
 items
};

const out=resolve(root,'catalog/catalog-data.js');
writeFileSync(out,'window.INFOGRAPH_CATALOG = '+JSON.stringify(payload)+';\n','utf8');
console.log('Built catalog/catalog-data.js:',payload.meta);
