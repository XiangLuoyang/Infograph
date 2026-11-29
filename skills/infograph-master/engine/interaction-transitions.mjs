// Bounded, read-only, step-indexed DOM transition evidence. No authored JS.
import {compileSemanticTarget,inspectTargetScope,TARGET_PROTOCOL} from './semantic-targets.mjs';
import {parseSemanticNumber} from './runtime-semantic-probes.mjs';
export const INTERACTION_PROTOCOL='transition-v1';
const ensure=(ok,msg)=>{if(!ok)throw Error(msg)};
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
const finite=x=>typeof x==='number'&&Number.isFinite(x);
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const text=x=>typeof x==='string'&&x.length<=200&&x===x.trim();
export function compileTransitionPlan(plan){
 const strict=plan.interactionProtocol===INTERACTION_PROTOCOL;
 ensure(strict||plan.interactionProtocol===undefined,'unknown interaction protocol');
 ensure(!strict||plan.targetProtocol===TARGET_PROTOCOL,'transition-v1 requires semantic-v1');
 const result=new Map();
 for(const c of plan.cases){
  const raw=c.transitions;
  if(!strict){ensure(raw===undefined,'transitions require transition-v1');result.set(c.id,[]);continue;}
  ensure(c.kind==='interaction'?Array.isArray(raw)&&raw.length>=1&&raw.length<=12:raw===undefined,'interaction case requires 1–12 transitions; baseline cannot declare transitions');
  const ids=new Set();
  const entries=(raw??[]).map(p=>{
   ensure(p&&typeof p==='object'&&!Array.isArray(p)&&Object.keys(p).every(k=>['id','step','target','kind','before','after','sourceRef','tolerance','scale','prefix','suffix'].includes(k)),'invalid transition fields');
   ensure(id(p.id)&&!ids.has(p.id)&&Number.isInteger(p.step)&&p.step>=0&&p.step<c.steps.length&&typeof p.sourceRef==='string'&&p.sourceRef.trim().length>0&&p.sourceRef.length<=1000,'invalid transition identity, step or evidence source');ids.add(p.id);
   const binding=compileSemanticTarget(p.target,c.sliceId,{allowGlobal:false});
   ensure(p.kind==='visibility'?p.target.id===undefined:p.target.id!==undefined,'visibility transition requires slice root; other transitions require named slice target');
   if(p.kind==='number'){
    const t=p.tolerance??0;
    ensure(finite(p.before)&&finite(p.after)&&finite(t)&&t>=0&&Math.abs(p.before-p.after)>2*t&&finite(p.scale??1)&&(p.scale??1)>0,'numeric transition requires disjoint expected ranges');
    ensure(['prefix','suffix'].every(k=>p[k]===undefined||typeof p[k]==='string'&&p[k].length<=32),'invalid numeric transition unit');
   }else{
    ensure(['tolerance','scale','prefix','suffix'].every(k=>p[k]===undefined),'numeric options only for number transitions');
    if(p.kind==='visibility')ensure(typeof p.before==='boolean'&&typeof p.after==='boolean'&&p.before!==p.after,'visibility transition requires distinct boolean states');
    else if(p.kind==='text')ensure(text(p.before)&&text(p.after)&&p.before!==p.after,'text transition requires distinct expected text');
    else if(p.kind==='items'){
     const valid=v=>Array.isArray(v)&&v.length<=200&&v.every(id)&&new Set(v).size===v.length;
     ensure(valid(p.before)&&valid(p.after)&&!equal(p.before,p.after),'item transition requires distinct unique ordered identities');
    }else throw Error('unknown transition kind');
   }
   return {...p,...binding};
  });
  result.set(c.id,entries);
 }
 return result;
}
// Executed inside browser on the selected root. Includes hidden duplicate detection.
export function readTransitionDOM(els,kind){
 const visible=e=>{const r=e.getBoundingClientRect();if(!e.getClientRects().length||r.width<=0||r.height<=0)return false;for(let a=e;a;a=a.parentElement){const s=getComputedStyle(a);if(s.display==='none'||s.visibility!=='visible'||Number(s.opacity)===0)return false;}return true;};
 if(kind==='visibility'){
  if(els.length!==1||els[0].parentElement?.closest('[data-ig-slice]'))return {error:'visibility transition requires one unique non-nested slice root'};
  return {visible:visible(els[0])};
 }
 if(els.length!==1||!visible(els[0]))return {error:'transition requires one unique visible target'};
 const root=els[0];
 if(kind!=='items')return {text:String(root.innerText??root.textContent??'').trim().slice(0,201)};
 const nodes=[...root.querySelectorAll('[data-ig-item]')],ids=nodes.map(e=>e.getAttribute('data-ig-item'));
 if(nodes.length>200||ids.some(x=>!x||!/^[A-Za-z0-9_-]{1,64}$/.test(x))||new Set(ids).size!==ids.length||nodes.some(e=>e.parentElement?.closest('[data-ig-item]')||e.closest('[data-ig-slice]')!==root.closest('[data-ig-slice]')))return {error:'invalid, duplicate, nested or cross-slice item identity'};
 return {items:nodes.filter(visible).map(e=>e.getAttribute('data-ig-item'))};
}
export async function observeTransition(page,p){
 try{if(p.kind!=='visibility'){const scope=await inspectTargetScope(page,p);if(!scope.ok)return {error:scope.reason};}return await page.locator(p.selector).evaluateAll(readTransitionDOM,p.kind);}catch(e){return {error:String(e.message??e).slice(0,300)};}
}
export function evaluateTransition(p,before,after){
 const result={id:p.id,step:p.step,kind:p.kind,sourceRef:p.sourceRef,expected:{before:p.before,after:p.after},observed:{before:null,after:null},status:'fail',reason:''};
 if(!before||!after||before.error||after.error)return {...result,reason:before?.error??after?.error??'missing transition observation'};
 const read=o=>p.kind==='visibility'?(typeof o.visible==='boolean'?o.visible:null):p.kind==='number'?parseSemanticNumber(o.text,p):p.kind==='text'?(text(o.text)?o.text:null):Array.isArray(o.items)&&o.items.length<=200&&o.items.every(id)&&new Set(o.items).size===o.items.length?o.items:null;
 const b=read(before),a=read(after),match=(x,y)=>x!==null&&(p.kind==='number'?Math.abs(x-y)<=(p.tolerance??0):equal(x,y));
 const ok=match(b,p.before)&&match(a,p.after)&&!equal(b,a);
 return {...result,observed:{before:b,after:a},status:ok?'pass':'fail',reason:ok?'':!match(b,p.before)?'precondition mismatch':!match(a,p.after)?'postcondition mismatch':'state did not change'};
}
export function verifyTransitionEvidence(planned,observed,passing){
 ensure(Array.isArray(observed)&&observed.length<=planned.length,'invalid transition evidence');
 const seen=new Set();
 for(const o of observed){const p=planned.find(x=>x.id===o?.result?.id);ensure(p&&!seen.has(p.id)&&equal(o.result,evaluateTransition(p,o.before,o.after)),'transition replay mismatch');seen.add(p.id);if(passing)ensure(o.result.status==='pass','failed transition cannot pass case');}
 if(passing)ensure(seen.size===planned.length,'passing case missing transition evidence');
}
