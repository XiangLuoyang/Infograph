// Root causes and dependent failures are distinct, but neither is a passing result.
export function artScopeVerdict({styleApplied,unresolved,outside}){
 return {ok:styleApplied&&outside.length===0&&unresolved.length===0,blocked:styleApplied&&outside.length===0&&unresolved.length>0};
}
export function classifyBrowserIssue(issue){
 const k=issue.kind;
 if(k==='engine-application-blocked')return {layer:'engine-application',disposition:'dependent-blocked'};
 if(k==='engine-application-failed')return {layer:'engine-application',disposition:'direct'};
 if(['essential-target-not-unique','semantic-target-scope-failed','action-target-not-unique','scroll-container-binding-invalid'].includes(k))return {layer:'dom-binding',disposition:'direct'};
 if(['outcome-mismatch','interaction-transition-failed'].includes(k))return {layer:'interaction-outcome',disposition:'direct'};
 if(k==='semantic-probe-failed')return {layer:'semantic-probe',disposition:'direct'};
 if(['outside-horizontal-viewport','document-overflow-x','capture-height-limit','svg-viewbox-overflow','svg-bounds-unavailable','not-visible','hidden-ancestor','clipped-x','clipped-y','scroll-container-unreachable'].includes(k))return {layer:'spatial-visibility',disposition:'direct'};
 if(k==='browser-operation-failed')return {layer:'browser-operation',disposition:'direct'};
 if(k==='page-errors'||k==='blocked-resources')return {layer:'runtime',disposition:'direct'};
 return {layer:'unclassified',disposition:'direct'};
}
export function summarizeBrowserFailures(cases){
 const direct={},dependent={};let failedCases=0;
 for(const c of cases){
  if(c.status==='pass')continue;
  failedCases++;
  for(const i of c.issues??[]){
   const {layer,disposition}=classifyBrowserIssue(i),bucket=disposition==='dependent-blocked'?dependent:direct;
   bucket[layer]=(bucket[layer]??0)+1;
  }
 }
 return {failedCases,direct,dependent,scope:'issue occurrences, not independent root-cause count'};
}
