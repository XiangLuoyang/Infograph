import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,existsSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const cli=resolve(root,'scripts/check-report.mjs');
const temp=mkdtempSync(join(tmpdir(),'ig-check-report-'));

function run(args,expectOk=true){
 const r=spawnSync(process.execPath,[cli,...args,'--json'],{encoding:'utf8',maxBuffer:8*1024*1024});
 assert.equal(r.status,expectOk?0:1,r.stderr||r.stdout);
 return JSON.parse(r.stdout);
}

try{
 // 1. Clean self-contained dashboard report with data URI + SVG + tabular-nums
 const goodHtml=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
  *{box-sizing:border-box}body{margin:0;background:#f5f4ef;color:#1d2824;font:15px/1.6 system-ui,sans-serif}
  main{max-width:1120px;margin:auto;padding:24px}
  .kpi{font-variant-numeric:tabular-nums;font-size:28px;font-weight:700}
  svg{max-width:100%;height:auto;display:block}
 </style></head><body><main>
  <h1>Q3 渠道经营简报：泰国库存周转回升至 4.2 周</h1>
  <p>口径：2026 Q3 合成示例数据，单位：万美元 / 周。</p>
  <div class="kpi">104.6%</div>
  <svg width="320" height="120" viewBox="0 0 320 120"><rect x="10" y="20" width="120" height="80" fill="#2c5e4f"/></svg>
  <img alt="inline badge" src="data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2220%22%20height%3D%2220%22%3E%3Ccircle%20cx%3D%2210%22%20cy%3D%2210%22%20r%3D%228%22%20fill%3D%22%232c5e4f%22%2F%3E%3C%2Fsvg%3E">
 </main></body></html>`;
 const goodFile=join(temp,'good.html'),goodOut=join(temp,'good-out');
 writeFileSync(goodFile,goodHtml);
 const good=run([goodFile,'--out',goodOut],true);
 assert.equal(good.status,'pass');
 assert.equal(good.blockingCount,0);
 assert.equal(good.warningCount,0);
 assert.equal(good.viewports.length,2);
 assert.ok(existsSync(good.viewports[0].screenshots.fold.path));
 assert.ok(existsSync(good.viewports[0].screenshots.full.path));
 assert.ok(existsSync(join(goodOut,'report.json')));

 // 2. Broken report: horizontal overflow, SVG viewBox overflow, SVG text overlap, external image, page error
 const badHtml=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>
  <h1>Broken fixture</h1>
  <div style="width:2200px">overflow</div>
  <svg width="200" height="100" viewBox="0 0 200 100"><rect x="240" y="10" width="80" height="50" fill="#000"/><text x="20" y="40" font-size="14">Label A</text><text x="24" y="42" font-size="14">Label B</text></svg>
  <img alt="remote" src="https://example.com/blocked.png">
  <script>throw new Error('intentional synthetic page error')</script>
 </body></html>`;
 const badFile=join(temp,'bad.html'),badOut=join(temp,'bad-out');
 writeFileSync(badFile,badHtml);
 const bad=run([badFile,'--out',badOut],false);
 assert.equal(bad.status,'fail');
 const kinds=new Set(bad.viewports.flatMap(v=>v.blocking.map(b=>b.kind)));
 for(const k of ['document-overflow-x','svg-viewbox-overflow','svg-text-overlap','page-errors','blocked-external-resources']){
  assert.ok(kinds.has(k),'missing expected blocking defect: '+k);
 }

 // 3. Low contrast: warning by default, blocking under --strict-contrast
 const lowContrastHtml=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{background:#ffffff;color:#d8d8d8;font:14px sans-serif}</style></head><body><h1>Low contrast title</h1><p>Hard to read text</p></body></html>`;
 const lcFile=join(temp,'low-contrast.html');
 writeFileSync(lcFile,lowContrastHtml);
 const lcWarn=run([lcFile,'--out',join(temp,'lc-warn')],true);
 assert.equal(lcWarn.status,'pass');
 assert.ok(lcWarn.viewports.some(v=>v.warnings.some(w=>w.kind==='low-contrast')));
 const lcStrict=run([lcFile,'--out',join(temp,'lc-strict'),'--strict-contrast'],false);
 assert.equal(lcStrict.status,'fail');
 assert.ok(lcStrict.viewports.some(v=>v.blocking.some(b=>b.kind==='low-contrast')));

 // 4. Real repo dashboard smoke check (ensures local multi-viewport execution works)
 const realDash=resolve(root,'examples/dashboards/sea_business_dashboard_atlas_v1.html');
 const realOut=join(temp,'real-out');
 const realRes=spawnSync(process.execPath,[cli,realDash,'--out',realOut,'--json'],{encoding:'utf8',maxBuffer:8*1024*1024});
 const realReport=JSON.parse(realRes.stdout);
 assert.equal(realReport.viewports.length,2);
 assert.ok(existsSync(realReport.viewports[0].screenshots.fold.path));

 // 5. Flowchart-specific QA checks: duplicate legend + mobile unreadable wide scrollable SVG
 const badFlowHtml=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
  *{box-sizing:border-box}body{margin:0;background:#fff;color:#111;font:14px/1.5 system-ui,sans-serif}
  .wrap{width:100%;overflow-x:auto}
 </style></head><body><main>
  <h1>Wide Flowchart Fixture</h1>
  <div class="wrap">
   <svg class="fc-svg" width="3200" height="400" viewBox="0 0 3200 400">
    <g class="fc-node" data-node-id="n1"><rect x="40" y="40" width="120" height="44" fill="#111"/><text x="100" y="66" fill="#fff" font-size="13">Start</text></g>
    <g class="fc-node" data-node-id="n2"><rect x="900" y="40" width="120" height="44" fill="#eee"/><text x="960" y="66" fill="#111" font-size="13">Step 2</text></g>
    <g class="fc-node" data-node-id="n3"><rect x="1800" y="40" width="120" height="44" fill="#eee"/><text x="1860" y="66" fill="#111" font-size="13">Step 3</text></g>
    <g class="fc-node" data-node-id="n4"><rect x="2700" y="40" width="120" height="44" fill="#eee"/><text x="2760" y="66" fill="#111" font-size="13">End</text></g>
    <g class="fc-legend"><text x="40" y="380" font-size="12" fill="#333">Built-in Legend</text></g>
   </svg>
  </div>
  <section class="legend-card" aria-label="图例">Duplicate HTML Legend</section>
 </main></body></html>`;
 const badFlowFile=join(temp,'bad-flow.html'),badFlowOut=join(temp,'bad-flow-out');
 writeFileSync(badFlowFile,badFlowHtml);
 const badFlow=run([badFlowFile,'--out',badFlowOut],true);
 const flowWarnKinds=new Set(badFlow.viewports.flatMap(v=>v.warnings.map(w=>w.kind)));
 assert.ok(flowWarnKinds.has('duplicate-flowchart-legend'),'expected duplicate-flowchart-legend warning');
 assert.ok(flowWarnKinds.has('mobile-unreadable-wide-svg'),'expected mobile-unreadable-wide-svg warning');
 assert.ok(flowWarnKinds.has('wide-scrollable-svg'),'expected desktop wide-scrollable-svg warning');
 assert.ok((badFlow.viewports[0].screenshots.slices||[]).length===2,'expected desktop mid/end scroll slices for wide flowchart SVG');

 // 6. M4 Viewport-First blocking gate: stage pushed below y=480px fails as blocking
 const pushedM4Html=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
  body{margin:0;background:#fff;color:#111;font:14px/1.5 system-ui,sans-serif}.spacer{height:640px}
 </style></head><body><main>
  <h1>Pushed M4 Scene</h1>
  <div class="spacer">Oversized hero wall</div>
  <div id="stage"><svg width="640" height="320" viewBox="0 0 640 320"><rect x="10" y="10" width="620" height="300" fill="#eee"/></svg></div>
  <script>window.__SCENE_INSPECT__=()=>({engine:'svg',beatIndex:1,metrics:{x:1},errors:[]});</script>
 </main></body></html>`;
 const pushedFile=join(temp,'pushed-m4.html');
 writeFileSync(pushedFile,pushedM4Html);
 const pushed=run([pushedFile,'--out',join(temp,'pushed-m4-out')],false);
 assert.equal(pushed.status,'fail');
 assert.ok(pushed.viewports[0].blocking.some(b=>b.kind==='m4-stage-below-fold'),'expected blocking m4-stage-below-fold');

 // 7. Static-first visibility gates: scroll-hidden opacity:0 sections + unfinished count-up KPIs must block
 const staticTrapHtml=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
  body{margin:0;background:#fff;color:#111;font:14px/1.6 system-ui,sans-serif;padding:20px}
  .reveal{opacity:0;min-height:220px;margin-top:40px}
  .kpi{font-variant-numeric:tabular-nums;font-size:28px;font-weight:700}
 </style></head><body><main>
  <h1>Scroll &amp; Countup Trap Fixture</h1>
  <div class="kpi"><span class="cu" data-v="145">19</span> m</div>
  <section class="reveal"><h2>Hidden Chapter</h2><p>This substantial chapter remains completely invisible at opacity zero until scroll triggers it.</p></section>
 </main></body></html>`;
 const trapFile=join(temp,'static-trap.html');
 writeFileSync(trapFile,staticTrapHtml);
 const trap=run([trapFile,'--out',join(temp,'static-trap-out')],false);
 assert.equal(trap.status,'fail');
 const trapKinds=new Set(trap.viewports[0].blocking.map(b=>b.kind));
 assert.ok(trapKinds.has('scroll-hidden-sections'),'expected blocking scroll-hidden-sections');
 assert.ok(trapKinds.has('countup-unfinished-kpi'),'expected blocking countup-unfinished-kpi');

 console.log('PASS: check-report standalone browser QA tests (clean, defects, contrast, real dashboard, flowchart QA, M4 fold gate, static-first visibility gates)');
}finally{
 rmSync(temp,{recursive:true,force:true});
}
