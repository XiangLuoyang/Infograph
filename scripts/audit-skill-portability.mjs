import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {posix,resolve} from 'node:path';

const tracked=new Set(execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean));
const root=process.cwd();
const base='skills/infograph-master/';
const docs=[
  'SKILL.md',
  // V2 active production core
  'references/acceptance.md',
  'references/design-principles.md',
  'references/boundary-acceptance.md',
  'references/content-decomposition.md',
  'references/standard-reporting.md',
  'references/flowchart-craft.md',
  'references/metaphor-craft.md',
  'references/scene-contract.md',
  'references/scene-tier1.md',
  'references/scene-tier2.md',
  'references/scene-tier3.md',
  'references/interaction-craft.md',
  'references/enterprise-routes.md',
  // Reconstruction & legacy enterprise layer
  'references/context-guide.md',
  'references/modes.md',
  'references/engineering-assets.md',
  'references/execution-gates.md',
  'references/critique-protocol.md',
  'references/reconstruction-entry.md',
  'references/reverse-design-reconstruction.md',
  'references/system-level-refactoring.md',
  'references/design-dna-sampling.md',
  'references/system-batch-execution.md'
];

const rows=[];
for(const doc of docs){
 const content=await readFile(base+doc,'utf8');
 const refs=[...new Set(content.match(/(?:repo:)?(?:references|engine|visual-intelligence|visual-metaphor-intelligence|skills|benchmark|docs|examples|catalog|assets|scripts)\/[\w./-]+\.(?:md|mjs|json|html|css|py|js|svg|png)\b/g)||[])];
 for(const ref of refs){
  let path;
  if(ref.startsWith('repo:'))path=posix.normalize(ref.slice(5));
  else if(/^(?:docs|examples|catalog|assets|scripts|skills)\//.test(ref))path=posix.normalize(ref);
  else path=posix.normalize(base+ref);
  rows.push({document:base+doc,reference:ref,path,exists:tracked.has(path)||existsSync(resolve(root,path))});
 }
}

// Verify every `infograph-cli <tool>` cited in SKILL.md has both repo-level and skill-local forwarder scripts
const skillSource=await readFile(base+'SKILL.md','utf8');
const cliTools=[...new Set([...skillSource.matchAll(/infograph-cli\s+([a-z0-9-]+)/g)].map(m=>m[1]))];
for(const tool of cliTools){
 const repoScript=`scripts/${tool}.mjs`;
 const skillScript=`${base}scripts/${tool}.mjs`;
 rows.push({document:base+'SKILL.md',reference:`infograph-cli ${tool} (repo)`,path:repoScript,exists:tracked.has(repoScript)||existsSync(resolve(root,repoScript))});
 rows.push({document:base+'SKILL.md',reference:`infograph-cli ${tool} (skill-local)`,path:skillScript,exists:tracked.has(skillScript)||existsSync(resolve(root,skillScript))});
}

// Also verify sibling VMI SKILL.md relative references
const vmiDoc='skills/visual-metaphor-intelligence/SKILL.md';
const vmiSource=await readFile(vmiDoc,'utf8');
const vmiRefs=[...new Set(vmiSource.match(/(?:\.\.\/infograph-master\/|repo:)[\w./-]+\.(?:md|mjs|json|html|css|py)\b/g)||[])];
for(const ref of vmiRefs){
 const path=ref.startsWith('repo:')?posix.normalize(ref.slice(5)):posix.normalize(posix.join('skills/visual-metaphor-intelligence',ref));
 rows.push({document:vmiDoc,reference:ref,path,exists:tracked.has(path)||existsSync(resolve(root,path))});
}

const missing=rows.filter(r=>!r.exists);
console.log(JSON.stringify({version:2,documents:docs.length+1,cliTools:cliTools.length,references:rows.length,missing,rows,limitations:'Explicit qualified paths and SKILL.md infograph-cli tool forwarders checked; indirect/shorthand references and host-specific loading require separate review.'},null,2));
if(missing.length)process.exitCode=1;
