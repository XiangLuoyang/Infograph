import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,mkdir,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {compileTransitionPlan,evaluateTransition,verifyTransitionEvidence} from './interaction-transitions.mjs';
import {auditProductionHTML} from './production-browser-audit.mjs';
import {validateBrowserPlan} from '../../../scripts/execution-artifact.mjs';

const probe={id:'sort',step:0,target:{scope:'slice',id:'rows'},kind:'items',before:['A','B','C'],after:['C','B','A'],sourceRef:'synthetic fixture expected reverse order'};
const plan=()=>({version:1,targetProtocol:'semantic-v1',interactionProtocol:'transition-v1',viewports:[{id:'desktop',width:1440,height:900},{id:'mobile',width:390,height:844}],cases:[{id:'base',kind:'baseline',sliceId:'sales',steps:[],checks:[{target:{scope:'slice',id:'rows'}}]},{id:'sort',kind:'interaction',sliceId:'sales',steps:[{action:'click',target:{scope:'slice',id:'sort'}}],checks:[{target:{scope:'slice',id:'rows'},textIncludes:'A'}],transitions:[structuredClone(probe)]}]});
test('transition contracts reject weak or ambiguous expectations and replay mutations',()=>{
 assert.doesNotThrow(()=>validateBrowserPlan(plan(),[{id:'sales'}]));
 for(const mutate of [p=>delete p.cases[1].transitions,p=>delete p.interactionProtocol,p=>delete p.targetProtocol,p=>p.cases[1].transitions[0].after=['A','B','C'],p=>p.cases[1].transitions[0].after=['A','A'],p=>p.cases[1].transitions[0].step=1,p=>p.cases[1].transitions[0].target.scope='global',p=>p.cases[1].transitions[0].selector='.card',p=>delete p.cases[1].transitions[0].sourceRef,p=>p.cases[0].transitions=[probe],p=>p.cases[1].transitions.push(probe),p=>Object.assign(p.cases[1].transitions[0],{kind:'number',before:100,after:110,tolerance:5})]){
  const p=plan();mutate(p);assert.throws(()=>validateBrowserPlan(p,[{id:'sales'}]));
 }
 const p=compileTransitionPlan(plan()).get('sort')[0],before={items:probe.before},after={items:probe.after},result=evaluateTransition(p,before,after),e={before,after,result};
 verifyTransitionEvidence([p],[e],true);
 assert.throws(()=>verifyTransitionEvidence([p],[],true));
 assert.throws(()=>verifyTransitionEvidence([p],[e,e],true));
 assert.throws(()=>verifyTransitionEvidence([p],[{...e,after:before}],true));
 assert.throws(()=>verifyTransitionEvidence([p],[{before,after:before,result:evaluateTransition(p,before,before)}],true));
});
test('production browser audit rejects a no-op sort although text assertion passes',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'ig-transition-'));
 try{
  for(const [name,action,expected] of [['correct','[...rows.children].reverse().forEach(e=>rows.append(e))',true],['noop','',false],['wrong','rows.append(rows.firstElementChild)',false]]){
   const file=join(dir,name+'.html'),out=join(dir,name);await mkdir(out);
   await writeFile(file,'<!doctype html><html><head><meta charset="utf-8"></head><body><section data-ig-slice="sales"><button data-ig-target="sort">Sort</button><div data-ig-target="rows"><p data-ig-item="A">A</p><p data-ig-item="B">B</p><p data-ig-item="C">C</p></div></section><script>const rows=document.querySelector("[data-ig-target=rows]");document.querySelector("[data-ig-target=sort]").onclick=()=>{'+action+'}</script></body></html>');
   const report=await auditProductionHTML(file,plan(),out,{trusted:true});
   assert.equal(report.cases.length,4);
   for(const c of report.cases){
    assert.equal(c.status==='pass',c.caseId==='base'||expected,JSON.stringify(c.issues));
    if(c.caseId==='sort'){assert.equal(c.transitions.length,1);assert.equal(c.transitions[0].result.status==='pass',expected);if(!expected)assert.ok(c.issues.some(i=>i.kind==='interaction-transition-failed'));}
   }
  }
 }finally{await rm(dir,{recursive:true,force:true})}
});
