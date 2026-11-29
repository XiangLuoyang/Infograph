// A pre-build review contract is a frozen authored plan, not independent expected-value derivation.
import {createHash} from 'node:crypto';
import {TARGET_PROTOCOL} from './semantic-targets.mjs';
import {INTERACTION_PROTOCOL} from './interaction-transitions.mjs';
const ensure=(ok,msg)=>{if(!ok)throw Error(msg)};
function canonical(x){
 if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return JSON.stringify(x);
 if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';
 ensure(x&&typeof x==='object'&&Object.getPrototypeOf(x)===Object.prototype,'non-JSON review contract value');
 return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
}
export function compileReviewContract(plan,inventory,validate){
 ensure(plan?.targetProtocol===TARGET_PROTOCOL&&plan.interactionProtocol===INTERACTION_PROTOCOL,'frozen review contract requires semantic-v1 and transition-v1');
 validate(plan,inventory);
 const bytes=canonical(plan);
 ensure(Buffer.byteLength(bytes)<=512*1024,'review contract too large');
 return {version:1,plan:JSON.parse(bytes),sha256:createHash('sha256').update(bytes).digest('hex')};
}
export function assertReviewContract(plan,contract){
 if(contract===undefined)return;
 ensure(contract?.version===1&&contract.plan,'invalid frozen review contract');
 const digest=x=>createHash('sha256').update(canonical(x)).digest('hex');
 ensure(digest(contract.plan)===contract.sha256,'frozen review contract integrity mismatch');
 ensure(digest(plan)===contract.sha256,'browser plan differs from frozen pre-build review contract');
}
