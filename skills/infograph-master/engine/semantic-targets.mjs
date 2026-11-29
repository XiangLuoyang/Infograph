// Deterministic selector compilation. Legacy plans remain replayable.
export const TARGET_PROTOCOL='semantic-v1';
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,64}$/.test(x);
const ensure=(v,m)=>{if(!v)throw Error(m)};
const attr=(name,value)=>`[data-ig-${name}="${value}"]`;
export function compileSemanticTarget(target,sliceId,{allowGlobal=true}={}){
 ensure(target&&typeof target==='object'&&!Array.isArray(target)&&Object.keys(target).every(k=>['scope','id'].includes(k)),'invalid semantic target');
 ensure(id(sliceId),'invalid semantic slice identity');
 if(target.scope==='global'){
  ensure(allowGlobal&&id(target.id),'invalid global target');
  return {selector:attr('target',target.id)+':not([data-ig-slice], [data-ig-slice] *)',rootSelector:null};
 }
 ensure(target.scope==='slice'&&(target.id===undefined||id(target.id)),'invalid slice target');
 const rootSelector=attr('slice',sliceId);
 return {selector:target.id===undefined?rootSelector:rootSelector+' '+attr('target',target.id)+':not([data-ig-slice], [data-ig-slice] [data-ig-slice] *)',rootSelector};
}
export function compileBrowserTargets(plan){
 ensure(plan&&Array.isArray(plan.cases),'invalid browser target plan');
 const strict=plan.targetProtocol===TARGET_PROTOCOL;
 ensure(strict||plan.targetProtocol===undefined,'unknown browser target protocol');
 const compile=(item,c,kind)=>{
  ensure(item&&typeof item==='object','invalid browser target item');
  if(!strict){ensure(item.target===undefined&&item.rootSelector===undefined&&item.spatial?.containerTarget===undefined,'semantic target requires semantic-v1 protocol');return item;}
  ensure(item.selector===undefined&&item.target!==undefined&&item.rootSelector===undefined,'semantic-v1 requires target, not selector');
  const {selector,rootSelector}=compileSemanticTarget(item.target,c.sliceId,{allowGlobal:kind!=='probe'});
  let spatial=item.spatial;
  if(spatial!==undefined){
   ensure(kind==='check'&&spatial&&spatial.mode==='scroll-x'&&Object.keys(spatial).every(k=>['mode','containerTarget'].includes(k))&&item.target.scope==='slice','semantic scroll requires slice containerTarget');
   ensure(spatial.containerTarget?.scope==='slice'&&id(spatial.containerTarget.id),'semantic scroll requires named slice container');
   spatial={mode:'scroll-x',containerSelector:compileSemanticTarget(spatial.containerTarget,c.sliceId,{allowGlobal:false}).selector};
  }
  return {...item,selector,rootSelector,...(spatial===undefined?{}:{spatial})};
 };
 return {...plan,cases:plan.cases.map(c=>{
  ensure(Array.isArray(c.steps)&&Array.isArray(c.checks),'invalid case target lists');
  const steps=c.steps.map(x=>compile(x,c,'step')),checks=c.checks.map(x=>compile(x,c,'check'));
  if(strict)ensure(checks.some(x=>x.target.scope==='slice'),'semantic case needs a slice-scoped essential check');
  return {...c,steps,checks,...(c.semanticProbes===undefined?{}:{semanticProbes:c.semanticProbes.map(x=>compile(x,c,'probe'))})};
 })};
}
// Browser locator check; fail closed for duplicate/nested/hidden slice roots.
export async function inspectTargetScope(page,item){
 if(!item.rootSelector)return {ok:true};
 const root=page.locator(item.rootSelector),count=await root.count();
 if(count!==1)return {ok:false,reason:'slice-root-not-unique',count};
 const actual=await root.evaluate(e=>{
  const visible=()=>{const r=e.getBoundingClientRect();if(!e.getClientRects().length||r.width<=0||r.height<=0)return false;for(let p=e;p;p=p.parentElement){const s=getComputedStyle(p);if(s.display==='none'||s.visibility!=='visible'||Number(s.opacity)===0)return false;}return true;};
  return {nested:!!e.parentElement?.closest('[data-ig-slice]'),visible:visible()};
 });
 return {ok:!actual.nested&&actual.visible,reason:actual.nested?'nested-slice-root':actual.visible?null:'slice-root-not-visible',count,...actual};
}
