import test from 'node:test';
import assert from 'node:assert/strict';
import {chromium} from 'playwright';
import {inspectEssential} from './essential-spatial.mjs';
import {validateBrowserPlan} from '../../../scripts/execution-artifact.mjs';

const scroll=containerSelector=>({mode:'scroll-x',containerSelector});
test('explicit scroll policy is validated during binding and replay',()=>{
 const inventory=[{id:'slice'}];
 const plan={version:1,viewports:[{id:'desktop',width:1440,height:900},{id:'mobile',width:390,height:844}],cases:[{id:'base',sliceId:'slice',kind:'baseline',steps:[],checks:[{selector:'#target'}]}]};
 assert.equal(validateBrowserPlan(plan,inventory),plan);
 for(const spatial of [null,{}, {mode:'ignore'}, {mode:'scroll-x'}, {...scroll('#wrap'),ignore:true}]){
  const copy=structuredClone(plan);copy.cases[0].checks[0].spatial=spatial;
  assert.throws(()=>validateBrowserPlan(copy,inventory),/invalid explicit scroll spatial policy/);
 }
 plan.cases[0].checks[0].spatial=scroll('#wrap');
 assert.equal(validateBrowserPlan(plan,inventory),plan);
});

test('explicit scroll permits reachable content without relaxing containment',async()=>{
 const browser=await chromium.launch();
 try{
  for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:844}});
   try{
    for(const [name,css,policy,expected] of [
     ['strict-wide','overflow-x:auto;',null,width===1440],
     ['declared-scroll','overflow-x:auto;',scroll('#wrap'),true],
     ['hidden-clip','overflow-x:hidden;',scroll('#wrap'),false],
     ['wrong-container','overflow-x:auto;',scroll('#other'),false],
     ['duplicate-container','overflow-x:auto;',scroll('.wrap'),false],
     ['page-overflow','overflow-x:visible;',scroll('#wrap'),false],
     ['hidden-target','overflow-x:auto;',scroll('#wrap'),false],
     ['wrapper-clipped','overflow-x:auto;',scroll('#wrap'),false],
     ['nested-scroll','overflow-x:auto;',scroll('#wrap'),false],
    ]){
     const targetstyle='width:800px;height:50px;'+(name==='hidden-target'?'visibility:hidden;':'');
     const outer=name==='wrapper-clipped'?'width:100px;overflow:hidden;':'';
     const innerStart=name==='nested-scroll'?'<div style="width:100px;overflow-x:auto">':'';
     const innerEnd=name==='nested-scroll'?'</div>':'';
     await page.setContent('<style>body{margin:0} #wrap{width:calc(100vw - 20px);margin:10px;'+css+'}</style><div style="'+outer+'"><div id="wrap" class="wrap">'+innerStart+'<div id="target" style="'+targetstyle+'">test</div>'+innerEnd+'</div></div><div id="other" class="wrap"></div>');
     const observed=await page.locator('#target').evaluate(inspectEssential,policy);
     const root=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2);
     assert.equal(observed.issues.length===0&&root,expected,width+' '+name+' '+JSON.stringify(observed));
     if(name==='declared-scroll')assert.equal(observed.scroll.restored,true);
    }
   }finally{await page.close();}
  }
 }finally{await browser.close();}
});
