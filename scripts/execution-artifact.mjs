import {summarizeBrowserFailures} from '../skills/infograph-master/engine/browser-failure-attribution.mjs';
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs';
import {resolve,join} from 'node:path';
import {createHash} from 'node:crypto';
import {assertReviewContract} from '../skills/infograph-master/engine/review-contract.mjs';
import {compileTransitionPlan,verifyTransitionEvidence} from '../skills/infograph-master/engine/interaction-transitions.mjs';
import {compileBrowserTargets,TARGET_PROTOCOL} from '../skills/infograph-master/engine/semantic-targets.mjs';
import {verifyIntegratedHTML} from './execution-integration.mjs';
import {validateSemanticProbes,evaluateSemanticProbe} from '../skills/infograph-master/engine/runtime-semantic-probes.mjs';
import {validateVmiRuntimePlan,evaluateVmiRuntime} from '../skills/infograph-master/engine/vmi-runtime-qa.mjs';
const hash=b=>createHash('sha256').update(b).digest('hex');
const read=p=>readFileSync(p);
const json=p=>JSON.parse(read(p).toString('utf8'));
const write=(p,v)=>writeFileSync(p,JSON.stringify(v,null,2)+'\n',{flag:'wx'});
const ensure=(ok,msg)=>{if(!ok)throw Error(msg)};
const text=x=>typeof x==='string'&&x.trim().length>0;
const id=x=>text(x)&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function validateBrowserPlan(raw,inventory){
 const plan=compileBrowserTargets(raw);
 compileTransitionPlan(plan);
 ensure(plan?.version===1&&Array.isArray(plan.viewports)&&plan.viewports.length>=2&&plan.viewports.length<=6,'2–6 viewports required');
 const vp=new Set();
 for(const v of plan.viewports){ensure(id(v.id)&&!vp.has(v.id)&&Number.isInteger(v.width)&&v.width>=320&&v.width<=2560&&Number.isInteger(v.height)&&v.height>=320&&v.height<=1600,'invalid viewport');vp.add(v.id)}
 ensure(plan.viewports.some(v=>v.width>=1024)&&plan.viewports.some(v=>v.width<=480),'desktop and mobile required');
 ensure(Array.isArray(plan.cases)&&plan.cases.length>=1&&plan.cases.length*plan.viewports.length<=100,'invalid browser case count (max 100 captures)');
 const ids=new Set(),coverage=new Set(),expected=new Set(inventory.map(s=>s.id));
 for(const c of plan.cases){
  ensure(id(c.id)&&!ids.has(c.id)&&expected.has(c.sliceId)&&['baseline','interaction'].includes(c.kind),'invalid case identity');
  ids.add(c.id);if(c.kind==='baseline')coverage.add(c.sliceId);
  ensure(Array.isArray(c.steps)&&c.steps.length<=10&&(c.kind!=='interaction'||c.steps.length>0),'invalid actions');
  for(const a of c.steps)ensure(['click','select','fill'].includes(a.action)&&text(a.selector)&&(a.action==='click'||typeof a.value==='string'),'invalid action');
  ensure(Array.isArray(c.checks)&&c.checks.length>0&&c.checks.length<=40,'essential checks required');
  for(const k of c.checks){
   ensure(text(k.selector)&&(k.textIncludes===undefined||text(k.textIncludes)),'invalid essential check');
   if(k.spatial!==undefined)ensure(k.spatial!==null&&typeof k.spatial==='object'&&!Array.isArray(k.spatial)&&k.spatial.mode==='scroll-x'&&text(k.spatial.containerSelector)&&k.spatial.containerSelector.length<=512&&Object.keys(k.spatial).every(x=>['mode','containerSelector'].includes(x)),'invalid explicit scroll spatial policy');
  }
  ensure(c.kind!=='interaction'||c.checks.some(k=>text(k.textIncludes)),'interaction needs a textual outcome assertion');
  if(c.semanticProbes!==undefined)validateSemanticProbes(c.semanticProbes);
 }
 ensure([...expected].every(s=>coverage.has(s)),'each inventory slice needs a baseline case');
 return raw;
}
export function bindArtifact(dir,file,planFile,design){
 ensure(design.status.buildEligible===true,'pre-build eligibility required');
 const bytes=read(resolve(file)),planBytes=read(resolve(planFile)),plan=JSON.parse(planBytes.toString('utf8'));
 ensure(bytes.length>0&&bytes.length<=8*1024*1024,'HTML size limit');
 ensure(/\.html?$/i.test(file),'standalone HTML required');
 validateBrowserPlan(plan,design.inventory);
 assertReviewContract(plan,design.browserContract);
 validateVmiRuntimePlan(plan,design.integration?.runtime);
 const integration=verifyIntegratedHTML(bytes.toString('utf8'),design.integration??{slots:[]});
 const folder=join(dir,'artifact');mkdirSync(folder);
 const receipt={version:1,sourceSha256:design.sourceSha256,designStages:design.stages,outputPath:resolve(file),outputSha256:hash(bytes),planSha256:hash(planBytes),inventory:design.inventory,integration,...(design.browserContract?{browserContractSha256:design.browserContract.sha256}:{}),releaseAuthorized:false};
 writeFileSync(join(folder,'output.html'),bytes,{flag:'wx'});writeFileSync(join(folder,'plan.json'),planBytes,{flag:'wx'});write(join(folder,'receipt.json'),receipt);
 return {status:'artifact-bound',...receipt};
}
export function verifyBinding(dir,design){
 const folder=join(dir,'artifact'),r=json(join(folder,'receipt.json'));
 ensure(design.status.buildEligible===true&&r.sourceSha256===design.sourceSha256&&eq(r.designStages,design.stages)&&eq(r.inventory,design.inventory)&&r.browserContractSha256===design.browserContract?.sha256,'design evidence mismatch');
 ensure(hash(read(join(folder,'output.html')))===r.outputSha256&&hash(read(r.outputPath))===r.outputSha256,'artifact bytes changed');
 ensure(eq(r.integration,verifyIntegratedHTML(read(join(folder,'output.html')).toString('utf8'),design.integration??{slots:[]})),'engine fragment binding mismatch');
 const planBytes=read(join(folder,'plan.json'));ensure(hash(planBytes)===r.planSha256,'browser plan changed');
 const plan=validateBrowserPlan(JSON.parse(planBytes.toString('utf8')),design.inventory);
 assertReviewContract(plan,design.browserContract);
 validateVmiRuntimePlan(plan,design.integration?.runtime);
 return {folder,receipt:r,plan};
}
export async function browserReview(dir,design){
 const {folder,receipt,plan}=verifyBinding(dir,design);
 const qa=join(folder,'browser');mkdirSync(qa);
 let report;
 try{
  const {auditProductionHTML}=await import('../skills/infograph-master/engine/production-browser-audit.mjs');
  report=await auditProductionHTML(join(folder,'output.html'),plan,qa,{trusted:true,integration:design.integration?.runtime});
 }catch(e){const unavailable=e.code==='BROWSER_LAUNCH_FAILED'||(e.code==='ERR_MODULE_NOT_FOUND'&&String(e.message).includes('playwright'));report={version:1,status:unavailable?'blocked':'error',reason:String(e.message??e),cases:[],scope:'browser not completed'}}
 const output={...report,outputSha256:receipt.outputSha256,planSha256:receipt.planSha256,releaseAuthorized:false};
 write(join(qa,'report.json'),output);
 write(join(qa,'receipt.json'),{version:1,reportSha256:hash(read(join(qa,'report.json'))),outputSha256:receipt.outputSha256,planSha256:receipt.planSha256,releaseAuthorized:false});
 return output;
}
export function artifactStatus(dir,design){
 const {folder,receipt,plan:rawPlan}=verifyBinding(dir,design),plan=compileBrowserTargets(rawPlan),qa=join(folder,'browser');
 const result={outputSha256:receipt.outputSha256,releaseAuthorized:false,deliveryEligible:false,scope:'local evidence integrity only, not signed attestation or visual approval'};
 if(!existsSync(qa))return {...result,status:'browser-pending'};
 const qr=json(join(qa,'receipt.json')),bytes=read(join(qa,'report.json')),report=JSON.parse(bytes.toString('utf8'));
 ensure(qr.reportSha256===hash(bytes)&&qr.outputSha256===receipt.outputSha256&&qr.planSha256===receipt.planSha256&&report.outputSha256===receipt.outputSha256&&report.planSha256===receipt.planSha256,'browser evidence mismatch');
 if(report.status==='blocked')return {...result,status:'browser-blocked',reason:report.reason};
 if(report.status==='error')return {...result,status:'browser-error',reason:report.reason};
 ensure(['observed-pass','observed-fail'].includes(report.status)&&report.sourceSha256===receipt.outputSha256&&Array.isArray(report.cases),'invalid browser report identity/status');
 const transitions=compileTransitionPlan(plan);
 const expected=new Set(plan.viewports.flatMap(v=>plan.cases.map(c=>v.id+'--'+c.id))),seen=new Set();
 for(const c of report.cases){
  const key=c.viewportId+'--'+c.caseId;ensure(expected.has(key)&&!seen.has(key),'unknown or duplicate browser case');seen.add(key);
  const caseSpec=plan.cases.find(x=>x.id===c.caseId);
  ensure(c.sliceId===caseSpec.sliceId&&['pass','fail'].includes(c.status)&&Array.isArray(c.issues)&&((c.status==='pass')===(c.issues.length===0&&Boolean(c.capture))),'browser case status contradicts evidence');
  const planned=caseSpec.semanticProbes??[];
  const observed=c.semanticProbes??[];
  ensure(Array.isArray(observed)&&observed.length<=planned.length,'invalid semantic probe evidence');
  const seenProbes=new Set();
  for(const o of observed){
   const p=planned.find(x=>x.id===o.result?.id);
   ensure(p&&!seenProbes.has(p.id)&&eq(o.result,evaluateSemanticProbe(p,o.observation)),'semantic probe replay mismatch');
   seenProbes.add(p.id);
   if(o.result.status!=='pass')ensure(c.status!=='pass'&&c.issues.some(i=>i.kind==='semantic-probe-failed'&&i.probeId===p.id),'failed probe cannot pass browser case');
  }
  verifyTransitionEvidence(transitions.get(c.caseId),c.transitions??[],c.status==='pass');
  if(c.status==='pass'){
   ensure(seenProbes.size===planned.length,'passing case missing semantic probes');
   if(plan.targetProtocol===TARGET_PROTOCOL){
    const checks=plan.cases.find(x=>x.id===c.caseId).checks;
    ensure(Array.isArray(c.observations)&&c.observations.length===checks.length&&checks.every((k,i)=>{const o=c.observations[i];return o.selector===k.selector&&eq(o.target,k.target)&&o.targetScope?.ok===true&&Array.isArray(o.issues)&&o.issues.length===0&&(k.textIncludes===undefined||typeof o.text==='string'&&o.text.includes(k.textIncludes));}),'passing case missing semantic target evidence');
    for(const [i,k] of checks.entries())if(k.spatial?.mode==='scroll-x'){
     const s=c.observations[i].scroll;
     ensure(s&&['bounded','allowed','leftReach','rightReach','moved','restored'].every(x=>s[x]===true)&&s.wrapperClipped===false&&s.intermediateClipped===false&&Number.isFinite(s.maxScroll)&&s.maxScroll>=0&&Array.isArray(s.positions)&&s.positions.length===3&&s.positions.every(Number.isFinite)&&Math.max(...s.positions)-Math.min(...s.positions)>=s.maxScroll-2,'passing case missing valid scroll evidence');
    }
   }
   const rt=design.integration?.runtime,plannedCase=plan.cases.find(x=>x.id===c.caseId),v=plan.viewports.find(x=>x.id===c.viewportId);
   const expectedIntegration=[];
   if(rt?.art)expectedIntegration.push('ART');
   const tier=rt?.spatial?.tiers.find(t=>v.width>=t.minWidth&&v.height>=t.minHeight);
   if(rt?.spatial?.layouts.some(l=>l.tierId===tier?.id&&l.sliceId===plannedCase.sliceId&&l.generated))expectedIntegration.push('SPATIAL');
   expectedIntegration.push(...(rt?.vmi??[]).filter(s=>s.sliceId===plannedCase.sliceId).map(s=>s.id));
   ensure(eq((c.integration??[]).map(x=>x.id),expectedIntegration)&&(c.integration??[]).every(x=>x.status==='pass'),'passing case missing engine application evidence');
   for(const s of (rt?.vmi??[]).filter(s=>s.sliceId===plannedCase.sliceId)){
    const runtimeQA=c.integration.find(x=>x.id===s.id)?.observed?.runtimeQA;
    ensure(runtimeQA?.ok===true&&evaluateVmiRuntime(s,plan.vmiLifecycle[s.id],plannedCase.vmiRuntime?.[s.id],runtimeQA.actual).ok,'passing case missing valid VMI runtime evidence');
   }
  }
  if(c.capture){ensure(c.capture.filename===key+'.png'&&hash(read(join(qa,c.capture.filename)))===c.capture.sha256,'screenshot bytes changed')}
  else ensure(c.status!=='pass','passing case lacks screenshot');
 }
 ensure(seen.size===expected.size,'incomplete browser matrix');
 const passed=report.cases.every(c=>c.status==='pass');
 ensure(report.status===(passed?'observed-pass':'observed-fail'),'browser report status contradicts case matrix');
 return {...result,status:passed?'browser-observed-pass':'browser-observed-fail',cases:report.cases.length,semanticProbes:{planned:plan.viewports.length*plan.cases.reduce((n,c)=>n+(c.semanticProbes?.length??0),0),observed:report.cases.reduce((n,c)=>n+(c.semanticProbes?.length??0),0),failed:report.cases.reduce((n,c)=>n+(c.semanticProbes??[]).filter(o=>o.result.status!=='pass').length,0)},failureAttribution:summarizeBrowserFailures(report.cases),failures:report.cases.filter(c=>c.status!=='pass').map(c=>({caseId:c.caseId,viewportId:c.viewportId,issues:c.issues})),reportSha256:qr.reportSha256};
}
