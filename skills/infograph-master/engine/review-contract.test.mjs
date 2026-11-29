import test from 'node:test';
import assert from 'node:assert/strict';
import {compileReviewContract,assertReviewContract} from './review-contract.mjs';
import {artScopeVerdict,classifyBrowserIssue,summarizeBrowserFailures} from './browser-failure-attribution.mjs';
import {validateBrowserPlan} from '../../../scripts/execution-artifact.mjs';

const inventory=[{id:'sales',page:'p'}];
const plan=()=>({version:1,targetProtocol:'semantic-v1',interactionProtocol:'transition-v1',viewports:[{id:'desktop',width:1440,height:900},{id:'mobile',width:390,height:844}],cases:[{id:'base',kind:'baseline',sliceId:'sales',steps:[],checks:[{target:{scope:'slice',id:'rows'}}]},{id:'sort',kind:'interaction',sliceId:'sales',steps:[{action:'click',target:{scope:'slice',id:'sort'}}],checks:[{target:{scope:'slice',id:'rows'},textIncludes:'A'}],transitions:[{id:'sort',step:0,target:{scope:'slice',id:'rows'},kind:'items',before:['A','B'],after:['B','A'],sourceRef:'synthetic expected order'}]}]});
test('frozen review plan rejects weakening or substitution',()=>{
 const p=plan(),f=compileReviewContract(p,inventory,validateBrowserPlan);
 assert.doesNotThrow(()=>assertReviewContract(p,f));
 assert.doesNotThrow(()=>assertReviewContract(JSON.parse(JSON.stringify(p,(k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).reverse()):v)),f));
 for(const change of [x=>x.cases.pop(),x=>x.cases[0].checks.pop(),x=>x.cases[1].transitions.pop(),x=>x.cases[1].transitions[0].after=['A','B'],x=>x.cases[0].checks[0].target.id='other',x=>x.viewports[1].width=480,x=>delete x.interactionProtocol,x=>x.cases[1].steps[0].target.id='noop',x=>delete x.cases[1].checks[0].textIncludes,x=>x.cases.reverse()]){
  const x=structuredClone(p);change(x);assert.throws(()=>assertReviewContract(x,f),/differs/);
 }
 const x=structuredClone(f);x.plan.viewports[0].width=1024;
 assert.throws(()=>assertReviewContract(p,x),/integrity/);
 assert.throws(()=>assertReviewContract(p,{...f,sha256:'0'.repeat(64)}),/integrity/);
 assert.throws(()=>compileReviewContract({},inventory,validateBrowserPlan));
 assert.throws(()=>compileReviewContract(p,[...inventory,{id:'missing'}],validateBrowserPlan));
 assert.doesNotThrow(()=>assertReviewContract({},undefined));
});
test('ART unresolved dependency does not mask direct style or scope failure',()=>{
 for(const styleApplied of [true,false])for(const unresolved of [[],['missing']])for(const outside of [[],['outside']]){
  assert.deepEqual(artScopeVerdict({styleApplied,unresolved,outside}),{ok:styleApplied&&!unresolved.length&&!outside.length,blocked:styleApplied&&!!unresolved.length&&!outside.length});
 }
 assert.deepEqual(classifyBrowserIssue({kind:'engine-application-blocked'}),{layer:'engine-application',disposition:'dependent-blocked'});
 assert.deepEqual(summarizeBrowserFailures([{status:'fail',issues:[{kind:'essential-target-not-unique'},{kind:'engine-application-blocked'}]},{status:'fail',issues:[{kind:'engine-application-failed'}]},{status:'pass',issues:[]}]),{failedCases:2,direct:{'dom-binding':1,'engine-application':1},dependent:{'engine-application':1},scope:'issue occurrences, not independent root-cause count'});
});
