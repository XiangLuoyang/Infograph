import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {validateBrowserPlan} from './execution-artifact.mjs';
const dir=mkdtempSync(join(tmpdir(),'ig-production-browser-')),cli=fileURLToPath(new URL('./infograph.mjs',import.meta.url));
const rules=JSON.parse(readFileSync(new URL('../skills/infograph-master/references/execution-gates.json',import.meta.url),'utf8'));
const call=(args,ok=true)=>{const r=spawnSync(process.execPath,[cli,...args],{encoding:'utf8',maxBuffer:8*1024*1024});assert.equal(r.status,ok?0:1,r.stderr||r.stdout);return r.stdout?JSON.parse(r.stdout):null};
const save=(name,value)=>{const p=join(dir,name);writeFileSync(p,typeof value==='string'?value:JSON.stringify(value));return p};
const source=save('brief.txt','synthetic QA fixture'),revision=1,inventory=[{id:'s1',page:'p',ref:'fixture'},{id:'s2',page:'p',ref:'fixture'}];
const production={revision,purpose:'monitor',opportunities:{revision,inventory,slices:inventory.map(x=>({id:x.id,revision,task:'compare',relation:'rank',ref:'fixture',selectedFamily:'bar',rationale:'synthetic',rendererPlan:'SVG',candidates:['bar','dot'],mechanism:'none',expression:'none'}))},quality:{revision,purpose:'monitor',substantial:true,multiRoute:false,mixedModes:false,semanticInteraction:false,richScene:false,areas:Array.from({length:6},(_,i)=>({id:'QD0'+(i+1),applicable:i===5,reason:'synthetic',design:{revision,status:'pass',ref:'fixture'}}))},execution:{revision,purpose:'monitor',substantial:true,records:[...new Set(rules.flatMap(g=>g.requires))].map(key=>({key,revision,status:'pass',ref:'fixture'}))}};
const target=id=>({scope:'slice',id}),global=id=>({scope:'global',id});
const plan={version:1,targetProtocol:'semantic-v1',interactionProtocol:'transition-v1',viewports:[{id:'desktop',width:1440,height:900},{id:'mobile',width:390,height:844}],cases:[{id:'first',sliceId:'s1',kind:'baseline',steps:[],checks:[{target:target('metric'),textIncludes:'10'}]},{id:'second',sliceId:'s2',kind:'baseline',steps:[{action:'click',target:global('nav')}],checks:[{target:target('result'),textIncludes:'20'}]},{id:'change',sliceId:'s1',kind:'interaction',steps:[{action:'click',target:target('update')}],checks:[{target:target('metric'),textIncludes:'30'}],transitions:[{id:'recalc',step:0,target:target('metric'),kind:'number',before:10,after:30,sourceRef:'synthetic fixture expected metric'}]}]};
const numeric=(expected)=>({id:'metric',kind:'number',target:target('metric'),unit:'fixture units',sourceRef:'fixture expected '+expected,expected});
plan.cases[0].semanticProbes=[numeric(10),{id:'hidden',kind:'count',target:target('hidden-result'),unit:'elements',sourceRef:'fixture baseline',expected:0},{id:'missing',kind:'missing',target:target('na'),unit:'ratio',sourceRef:'fixture no baseline',tokens:['—']}];
plan.cases[1].semanticProbes=[{id:'revealed',kind:'count',target:target('result'),unit:'elements',sourceRef:'fixture after navigation',expected:1}];
plan.cases[2].semanticProbes=[numeric(30)];
plan.cases[0].checks.push({target:target('wide'),spatial:{mode:'scroll-x',containerTarget:target('scroll')}});
production.browserContract=plan;
const html='<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><button id="nav" data-ig-target="nav">next</button><section data-ig-slice="s1"><button id="update" data-ig-target="update">change</button><p data-ig-target="hidden-result" hidden>20</p><p id="metric" data-ig-target="metric">10</p><p id="na" data-ig-target="na">—</p><div data-ig-target="scroll" style="max-width:100%;overflow-x:auto"><div data-ig-target="wide" style="width:800px;height:24px">wide fixture</div></div><svg width="200" height="100" viewBox="0 0 200 100"><rect width="100" height="50"/></svg></section><section id="second-slice" data-ig-slice="s2" hidden><p id="result" data-ig-target="result">20</p></section><script>nav.onclick=()=>{document.getElementById("second-slice").hidden=false};update.onclick=()=>{metric.textContent="30"}</script>';
try{
 assert.throws(()=>validateBrowserPlan({...plan,cases:[plan.cases[0]]},inventory),/baseline/);
 assert.throws(()=>validateBrowserPlan({...plan,viewports:[plan.viewports[0],{...plan.viewports[0],id:'wide'}]},inventory),/mobile/);
 const planFile=save('browser.json',plan),p=save('production.json',production);
 const missingContract=join(dir,'missing-contract');call(['start-workflow','create',source,missingContract]);const legacyProduction=structuredClone(production);delete legacyProduction.browserContract;
 assert.equal(call(['run',missingContract,'production-plan',save('missing-contract.json',legacyProduction)],false).status,'blocked');
 const altered=join(dir,'altered-contract');call(['start-workflow','create',source,altered]);call(['run',altered,'production-plan',p]);
 const weak=structuredClone(plan);weak.cases.pop();call(['bind-artifact',altered,save('altered.html',html),save('weak.json',weak)],false);
 function setup(name,content){const run=join(dir,name),output=save(name+'.html',content);call(['start-workflow','create',source,run]);call(['bind-artifact',run,output,planFile],false);call(['run',run,'production-plan',p]);call(['bind-artifact',run,output,planFile]);return {run,output}}
 const good=setup('good',html);
 assert.equal(call(['artifact-status',good.run],false).status,'browser-pending');
 call(['browser-review',good.run],false);
 call(['delivery-check',good.run,good.output],false);
 call(['delivery-check',good.run,good.output,'unverified-draft'],false);
 const pass=call(['browser-review','--trusted',good.run]);assert.equal(pass.cases.length,6);
 const status=call(['artifact-status',good.run]);assert.equal(status.status,'browser-observed-pass');
 assert.deepEqual(status.semanticProbes,{planned:10,observed:10,failed:0});
 // Simulate internally contradictory but rehashed local reports; not an authentication test.
 const reportPath=join(good.run,'artifact','browser','report.json'),receiptPath=join(good.run,'artifact','browser','receipt.json'),originalReport=readFileSync(reportPath),originalReceipt=readFileSync(receiptPath);
 for(const mutate of [
  r=>r.status='observed-fail',
  r=>r.sourceSha256='0'.repeat(64),
  r=>r.cases[0].sliceId='s2',
  r=>r.cases[0].issues.push({kind:'document-overflow-x'}),
  r=>delete r.cases.find(c=>c.caseId==='first'&&c.viewportId==='mobile').observations[1].scroll,
  r=>r.cases.find(c=>c.caseId==='change').transitions=[],
  r=>r.cases[0].status='fail'
 ]){
  const report=JSON.parse(originalReport);mutate(report);const bytes=Buffer.from(JSON.stringify(report));
  writeFileSync(reportPath,bytes);writeFileSync(receiptPath,JSON.stringify({...JSON.parse(originalReceipt),reportSha256:createHash('sha256').update(bytes).digest('hex')}));
  try{call(['artifact-status',good.run],false);}finally{writeFileSync(reportPath,originalReport);writeFileSync(receiptPath,originalReceipt);}
 }
 assert.equal(call(['artifact-status',good.run]).status,'browser-observed-pass');
 call(['delivery-check',good.run,good.output],false);
 const draftHandoff=join(dir,'draft-handoff');
 assert.equal(call(['prepare-handoff',good.run,good.output,draftHandoff,'unverified-draft']).classification,'unverified-draft');
 assert.equal(call(['verify-handoff',good.run,draftHandoff]).eligible,true);
 const draft=call(['critique-task',good.run]);assert.equal(draft.captures.length,6);assert.ok(draft.template.reviews.every(r=>r.status==='not-run'));
 const authored={...draft.template,reviewer:'synthetic test reviewer',reviewerKind:'independent-model',captureReviews:draft.template.captureReviews.map(x=>({...x,observation:'synthetic screenshot observation'})),reviews:draft.template.reviews.map(x=>({...x,status:'pass',ref:'synthetic fixture only',observation:'synthetic rubric observation',captureIds:[draft.captures[0].id]}))};
 call(['critique-submit',good.run,save('wrong-review.json',{...authored,outputSha256:'wrong'})],false);
 const defect=structuredClone(authored);Object.assign(defect.reviews.find(x=>x.check==='composition'),{status:'fail',severity:'major',issue:'synthetic composition defect',repair:'rework composition'});
 const review=call(['critique-submit',good.run,save('review.json',defect)],false);assert.equal(review.status,'repair-required');assert.equal(review.repairRoutes[0].target,'specialist-plan / artifact');
 assert.equal(call(['critique-status',good.run],false).status,'repair-required');
 call(['verify-handoff',good.run,draftHandoff],false);
 const fork=join(dir,'repair');assert.equal(call(['retry-artifact',good.run,fork]).attempt,1);
 const repaired=save('repaired.html',html+'<!-- synthetic repair -->');call(['bind-artifact',fork,repaired,planFile]);call(['browser-review','--trusted',fork]);
 const adapter=fileURLToPath(new URL('./fixtures/synthetic-reviewer-adapter.mjs',import.meta.url));
 const config=(mode,extra={})=>save('adapter-'+mode+'.json',{version:1,attemptId:mode,reviewerId:'synthetic external reviewer',producerId:'synthetic producer',independenceRef:'synthetic process test',authorizationRef:'synthetic test data only',includeSource:false,executable:process.execPath,args:[adapter,mode],timeoutMs:10000,...extra});
 call(['reviewer-run',fork,config('noauth')],false);
 call(['reviewer-run','--trusted-adapter',fork,config('same',{producerId:'synthetic external reviewer'})],false);
 for(const mode of ['invalid','stale','self','reject','nonzero','timeout']){
  const result=call(['reviewer-run','--trusted-adapter',fork,config(mode,mode==='timeout'?{timeoutMs:200}:{})],false);
  assert.equal(result.status,'dispatch-failed');
  assert.equal(call(['critique-status',fork],false).status,'critique-pending');
 }
 const dispatched=call(['reviewer-run','--trusted-adapter',fork,config('valid')]);
 assert.equal(dispatched.status,'review-dispatched');
 assert.equal(dispatched.critique.status,'declared-design-review-complete');
 assert.equal(dispatched.critique.adapterEvidence.identityAuthenticated,false);
 assert.equal(call(['critique-status',fork]).adapterEvidence.requestSha256,dispatched.requestSha256);
 call(['reviewer-run','--trusted-adapter',fork,config('duplicate')],false);
 assert.equal(call(['critique-status',fork]).deliveryEligible,false);
 call(['delivery-check',fork,repaired],false); // semantic evidence is mandatory
 const semanticTask=call(['semantic-task',fork]),semantic=semanticTask.template;
 const probe=semanticTask.runtimeProbes.find(x=>x.viewportId==='desktop'&&x.caseId==='first'&&x.probeId==='metric');assert.equal(probe.observed,10);
 const observationProbe={viewportId:probe.viewportId,caseId:probe.caseId,probeId:probe.probeId,reportSha256:probe.reportSha256};
 const authoredSemantic={...semantic,coverage:semantic.coverage.map(x=>({...x,status:x.category==='expression'?'applicable':'not-applicable',reason:'synthetic static numeric fixture; no comparison or mechanism',ref:'fixture'})),checks:[{id:'metric',kind:'value-parity',claim:'metric matches static source value',sourceRef:'fixture expected 10',unit:'fixture units',expectedValue:10,observationProbe}]};
 call(['semantic-submit',fork,save('semantic-wrong.json',{...authoredSemantic,outputSha256:'wrong'})],false);
 const conflicting=structuredClone(authoredSemantic);conflicting.checks[0].observedValue=11;
 call(['semantic-submit',fork,save('semantic-conflict.json',conflicting)],false);
 const stale=structuredClone(authoredSemantic);stale.checks[0].observationProbe.reportSha256='wrong';
 call(['semantic-submit',fork,save('semantic-stale.json',stale)],false);
 const semanticPass=call(['semantic-submit',fork,save('semantic.json',authoredSemantic)]);
 assert.equal(semanticPass.status,'declared-semantic-checks-pass');assert.equal(semanticPass.results[0].observed,10);assert.equal(semanticPass.runtimeBindings.length,1);
 assert.equal(call(['semantic-status',fork]).status,'declared-semantic-checks-pass');
 assert.equal(call(['delivery-check',fork,repaired]).classification,'reviewed-candidate');
 call(['delivery-check',fork,repaired,'unverified-draft'],false);
 call(['delivery-check',good.run,good.output],false);
 const unrelated=save('unrelated.html','<p>unreviewed</p>');call(['delivery-check',fork,unrelated],false);
 const handoff=join(dir,'handoff');assert.equal(call(['prepare-handoff',fork,repaired,handoff,'reviewed-candidate']).releaseAuthorized,false);
 assert.equal(call(['verify-handoff',fork,handoff]).eligible,true);
 const deliverable=join(handoff,'reviewed-candidate.html');writeFileSync(deliverable,'tampered');call(['verify-handoff',fork,handoff],false);
 writeFileSync(deliverable,readFileSync(repaired));assert.equal(call(['verify-handoff',fork,handoff]).eligible,true);
 const manifest=join(handoff,'handoff.json'),originalManifest=readFileSync(manifest);writeFileSync(manifest,JSON.stringify({...JSON.parse(originalManifest),releaseAuthorized:true}));call(['verify-handoff',fork,handoff],false);writeFileSync(manifest,originalManifest);
 const adapterResponse=join(fork,'artifact','reviewer-dispatch','valid','response.json'),adapterBytes=readFileSync(adapterResponse);
 writeFileSync(adapterResponse,'tampered');call(['verify-handoff',fork,handoff],false);
 writeFileSync(adapterResponse,adapterBytes);assert.equal(call(['verify-handoff',fork,handoff]).eligible,true);
 const semanticOutput=join(fork,'artifact','semantic','output.json'),semanticBytes=readFileSync(semanticOutput);
 writeFileSync(semanticOutput,'tampered');call(['verify-handoff',fork,handoff],false);
 writeFileSync(semanticOutput,semanticBytes);assert.equal(call(['verify-handoff',fork,handoff]).eligible,true);
 const cap=join(good.run,'artifact','browser','desktop--first.png');const png=readFileSync(cap);writeFileSync(cap,'tampered');call(['artifact-status',good.run],false);writeFileSync(cap,png);
 writeFileSync(good.output,html+'<!-- changed -->');call(['artifact-status',good.run],false);
 const noOp=setup('noOp',html.replace('metric.textContent="30"',''));
 const noOpReport=call(['browser-review','--trusted',noOp.run],false);
 assert.ok(noOpReport.cases.some(c=>c.caseId==='change'&&c.issues.some(x=>x.kind==='interaction-transition-failed')));
 call(['delivery-check',noOp.run,noOp.output,'unverified-draft'],false);
 const duplicateTarget=setup('duplicateTarget',html.replace('>10</p>','>10</p><p data-ig-target="metric">10</p>'));
 const duplicateReport=call(['browser-review','--trusted',duplicateTarget.run],false);
 assert.ok(duplicateReport.cases.some(c=>c.issues.some(x=>x.kind==='essential-target-not-unique')));
 call(['delivery-check',duplicateTarget.run,duplicateTarget.output,'unverified-draft'],false);
 const wrongMetric=setup('wrongMetric',html.replace('>10</p>','>100</p>'));
 const wrongRun=call(['browser-review','--trusted',wrongMetric.run],false);
 assert.ok(wrongRun.cases.some(c=>c.issues.some(x=>x.kind==='semantic-probe-failed'&&x.probeId==='metric')));
 assert.equal(call(['artifact-status',wrongMetric.run],false).semanticProbes.failed,2);
 call(['delivery-check',wrongMetric.run,wrongMetric.output,'unverified-draft'],false);
 const bad=setup('bad',html.replace('width="100" height="50"','x="250" width="100" height="50"').replace('>30<','>30<')+'<div style="width:2000px">overflow</div>');
 const fail=call(['browser-review','--trusted',bad.run],false);assert.ok(fail.cases.some(c=>c.issues.some(x=>x.kind==='svg-viewbox-overflow')));assert.ok(fail.cases.some(c=>c.issues.some(x=>x.kind==='document-overflow-x')));
 assert.equal(call(['artifact-status',bad.run],false).status,'browser-observed-fail');
 call(['delivery-check',bad.run,bad.output],false);call(['delivery-check',bad.run,bad.output,'unverified-draft'],false);
 const integrated=join(dir,'integrated-art');call(['start-workflow','create',source,integrated]);
 const artBrief={purpose:'monitor',theme:'Synthetic metric',readerTask:'Inspect metric',density:'normal',evidenceRef:'fixture only'};
 call(['run',integrated,'production-plan',save('integrated-plan.json',{...production,artDirection:{brief:artBrief,selectedId:'technical',selectionReason:'synthetic comparison'}})]);
 assert.deepEqual(call(['integration-task',integrated]).slots.map(x=>x.id),['ART']);
 const raw=save('integrated-template.html',html.replace('<!doctype html>','<!doctype html><html><head>').replace('<meta name="viewport" content="width=device-width,initial-scale=1">','<meta name="viewport" content="width=device-width,initial-scale=1"><!--IG:ART--></head><body data-ig-art="technical">')+'</body></html>');
 call(['bind-artifact',integrated,raw,planFile],false);
 const assembled=join(dir,'integrated.html');assert.equal(call(['assemble-artifact',integrated,raw,assembled]).status,'engine-fragments-assembled');
 assert.equal(call(['bind-artifact',integrated,assembled,planFile]).integration.slots.length,1);
 const integratedReport=call(['browser-review','--trusted',integrated]);
 assert.ok(integratedReport.cases.every(c=>c.integration.some(x=>x.id==='ART'&&x.status==='pass')));
 assert.equal(call(['artifact-status',integrated]).status,'browser-observed-pass');
 console.log('P3a production browser, coverage, crop and hash tests passed');
}finally{rmSync(dir,{recursive:true,force:true})}
