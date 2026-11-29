// New CLI production runs require a frozen contract. Historical fixtures/records
// without this fingerprint remain legacy; they cannot resume under a changed bundle.
export const REVIEW_POLICY='frozen-review-v1';
export const POLICY_PATH='skills/infograph-master/engine/production-review-policy.mjs';
const ensure=(ok,msg)=>{if(!ok)throw Error(msg)};
export function requiresFrozenReview(run){
 return run?.workflow==='production'&&(run.reviewPolicy===REVIEW_POLICY||Object.hasOwn(run.preflight?.files??{},POLICY_PATH));
}
export function requireProductionReview(run,input){
 if(!requiresFrozenReview(run)||run.task==='critique')return;
 ensure(input?.browserContract!=null,'new production run requires frozen browserContract before build');
 if(input.quality?.semanticInteraction===true)ensure(input.browserContract.cases?.some(c=>c.kind==='interaction'),'semantic interaction requires at least one transition case');
}
export function requireVerifiedReview(run,plan){
 if(requiresFrozenReview(run)&&run.task!=='critique')ensure(plan?.browserContract?.version===1&&typeof plan.browserContract.sha256==='string','verified frozen browser contract required');
}
