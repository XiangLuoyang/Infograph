import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {compileBrowserTargets,compileSemanticTarget,inspectTargetScope} from './semantic-targets.mjs';
const target=(id,scope='slice')=>({scope,id});
const make=()=>({targetProtocol:'semantic-v1',cases:[{sliceId:'sales',steps:[{action:'click',target:target('nav','global')}],checks:[{target:target('metric'),spatial:{mode:'scroll-x',containerTarget:target('scroll')}}],semanticProbes:[{id:'probe',target:target('metric')}]}]});
test('semantic compiler is deterministic, strict and legacy-compatible',()=>{
 const p=make(),c=compileBrowserTargets(p).cases[0];
 assert.equal(p.cases[0].checks[0].selector,undefined);
 assert.equal(c.checks[0].selector,c.semanticProbes[0].selector);
 assert.equal(c.checks[0].spatial.containerSelector,compileSemanticTarget(target('scroll'),'sales').selector);
 assert.equal(compileSemanticTarget({scope:'slice'},'sales').selector,'[data-ig-slice="sales"]');
 for(const mutate of [x=>x.targetProtocol='bad',x=>delete x.targetProtocol,x=>x.cases[0].checks[0].selector='.card',x=>x.cases[0].checks[0].rootSelector='body',x=>x.cases[0].checks[0].target.id='a"]',x=>x.cases[0].checks[0].target.sliceId='other',x=>x.cases[0].checks[0].spatial.containerTarget.scope='global',x=>x.cases[0].checks[0].spatial.containerSelector='body',x=>x.cases[0].semanticProbes[0].target.scope='global',x=>x.cases[0].checks=[{target:target('nav','global')}]]){const copy=make();mutate(copy);assert.throws(()=>compileBrowserTargets(copy));}
 const legacy={cases:[{sliceId:'sales',steps:[],checks:[{selector:'.card'}]}]};assert.deepEqual(compileBrowserTargets(legacy),legacy);
});
test('identity survives reorder and rejects wrong, duplicate, nested and hidden scope',async()=>{
 const browser=await chromium.launch(),c=compileBrowserTargets(make()).cases[0],k=c.checks[0];
 const root=inner=>'<section data-ig-slice="sales">'+inner+'</section>',metric='<div data-ig-target="metric" class="card">100</div>',other='<section data-ig-slice="other"><div data-ig-target="metric">999</div></section>',nav='<button data-ig-target="nav">Go</button>';
 try{for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:844}});
  try{
   for(const [name,html,expected] of [['normal',root(metric),true],['reordered',root('<div class="card">x</div>'+metric),true],['other-slice-same-id',other+root(metric),true],['wrong-slice-only',other+root('<p>none</p>'),false],['duplicate-target',root(metric+metric),false],['duplicate-root',root(metric)+root('<p>x</p>'),false],['nested-root',other.replace('</section>',root(metric)+'</section>'),false],['hidden-root','<div style="opacity:0">'+root(metric)+'</div>',false],['missing-root',metric,false],['nested-target',root('<section data-ig-slice="other">'+metric+'</section>'),false]]){
    await page.setContent(nav+html);const scope=await inspectTargetScope(page,k),count=await page.locator(k.selector).count();assert.equal(scope.ok&&count===1,expected,width+' '+name);
   }
   for(const [html,count] of [[nav+root(nav),1],[root(nav),0],[nav+nav+root(metric),2]]){await page.setContent(html);assert.equal(await page.locator(c.steps[0].selector).count(),count);}
  }finally{await page.close();}
 }}finally{await browser.close();}
});
