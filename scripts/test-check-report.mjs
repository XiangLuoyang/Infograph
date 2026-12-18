import assert from 'node:assert/strict';
import {mkdtempSync,writeFileSync,existsSync,mkdirSync,readdirSync,readFileSync,rmSync} from 'node:fs';
import {join,resolve} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

const root=resolve(fileURLToPath(new URL('..',import.meta.url)));
const cli=resolve(root,'scripts/check-report.mjs');
const temp=mkdtempSync(join(tmpdir(),'ig-check-report-'));
const isolatedEnv={...process.env,INFOGRAPH_CONFIG_DIR:join(temp,'unset-config')};

function run(args,expectOk=true,env=isolatedEnv){
 const r=spawnSync(process.execPath,[cli,...args,'--json'],{encoding:'utf8',maxBuffer:8*1024*1024,env});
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
 for(const viewport of good.viewports){
  assert.ok(!Object.hasOwn(viewport,'layoutFingerprint'),'Routine QA should not store layout fingerprints');
  assert.ok(!Object.hasOwn(viewport,'layoutComparison'),'Routine QA should not consult layout history');
 }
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
 const realRes=spawnSync(process.execPath,[cli,realDash,'--out',realOut,'--json'],{encoding:'utf8',maxBuffer:8*1024*1024,env:isolatedEnv});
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

 // 8. Compare rendered geometry across past QA reports, independent of color and copy.
 const history=join(temp,'layout-history');
 const reportHtml=(background,headline,css='',hidden='')=>`<!doctype html><meta charset="utf-8"><style>
  *{box-sizing:border-box}body{margin:0;background:${background};color:#18211f;font:16px/1.5 system-ui}
  main{width:90%;margin:auto;padding:32px 0}h1,p,figure,aside,table{margin:0 0 16px}
  figure{display:grid;place-content:center;height:160px;background:#ccd9d3}
  ${css}
 </style><main>
  <h1>${headline}</h1><p>Use the two regions to compare the underlying observations.</p>
  <div class="panels"><figure data-ig-layout-role="visual">Observed totals</figure><figure data-ig-layout-role="visual">Quarterly trend</figure></div>
  <aside class="ig-verdict">Inspect the comparison for context.</aside>
  <table><tr><th>Period</th><th>Result</th></tr><tr><td>Quarter 1</td><td>77</td></tr></table>
  ${hidden}
 </main>`;
 const priorFile=join(temp,'prior-layout.html');
 const sameFile=join(temp,'same-layout.html');
 const otherFile=join(temp,'other-layout.html');
 const vpArgs=['--viewports','desktop=1440x900'];
 writeFileSync(priorFile,reportHtml('#fff','Quarterly regional demand'));
 writeFileSync(sameFile,reportHtml('#eef6ec','Changes in partner coverage','', '<div style="opacity:0"><h2>Inactive panel</h2><p>Excluded from the fingerprint.</p></div>'));
 writeFileSync(otherFile,reportHtml('#eef6ec','Changes in partner coverage',`.panels{display:grid;grid-template-columns:1fr 1fr;gap:24px;margin-bottom:32px} main{max-width:740px} table{width:100%}`));
 const prior=run([priorFile,'--out',join(history,'prior'),'--layout-history',join(temp,'missing-history'),...vpArgs]);
 assert.equal(prior.viewports[0].layoutComparison.compared,0);
 assert.deepEqual(prior.viewports[0].layoutFingerprint.fold.map(block=>block.role),['title','text','visual','visual','verdict','table']);
 assert.equal(prior.viewports[0].layoutFingerprint.full.length,6);
 const same=run([sameFile,'--out',join(temp,'same-out'),'--layout-history',history,...vpArgs]);
 const similar=same.viewports[0].warnings.find(w=>w.kind==='layout-similarity');
 assert.equal(same.status,'pass');
 assert.equal(same.viewports[0].layoutComparison.compared,1);
 assert.equal(similar?.matches[0].file,priorFile);
 assert.deepEqual(Object.keys(similar.matches[0].scores),['fold','full']);
 const other=run([otherFile,'--out',join(temp,'other-out'),'--layout-history',history,...vpArgs]);
 assert.equal(other.viewports[0].layoutComparison.compared,1);
 assert.ok(!other.viewports[0].warnings.some(w=>w.kind==='layout-similarity'));
 const rerun=run([priorFile,'--out',join(history,'prior'),'--layout-history',history,...vpArgs]);
 assert.equal(rerun.viewports[0].layoutComparison.compared,0);

 // 9. A private configuration collects fingerprints even when QA outputs go elsewhere.
 const configDir=join(temp,'local-config');
 const localEnv={...isolatedEnv,INFOGRAPH_CONFIG_DIR:configDir};
 const localHistory=join(temp,'local history');
 mkdirSync(configDir);
 writeFileSync(join(configDir,'layout-history'),localHistory+'\n');
 const firstLocal=run([priorFile,'--out',join(temp,'first-local-out'),...vpArgs],true,localEnv);
 assert.equal(firstLocal.viewports[0].layoutComparison.compared,0);
 const [recordDir]=readdirSync(localHistory);
 const record=JSON.parse(readFileSync(join(localHistory,recordDir,'report.json'),'utf8'));
 assert.deepEqual(Object.keys(record).sort(),['file','sha256','status','viewports']);
 assert.deepEqual(Object.keys(record.viewports[0]).sort(),['layoutFingerprint','viewport']);
 const secondLocal=run([sameFile,'--out',join(temp,'second-local-out'),...vpArgs],true,localEnv);
 assert.equal(secondLocal.viewports[0].layoutComparison.compared,1);
 assert.ok(secondLocal.viewports[0].warnings.some(w=>w.kind==='layout-similarity'));
 const disabled=run([otherFile,'--out',join(temp,'disabled-out'),'--no-layout-history',...vpArgs],true,localEnv);
 assert.ok(!Object.hasOwn(disabled.viewports[0],'layoutFingerprint'));
 assert.equal(readdirSync(localHistory).length,2);

 // 10. Warn when IgInteract runtime is bundled without any IgInteract hooks/controls
 const unusedInteractHtml=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#fff;color:#111;font:15px/1.6 system-ui}</style></head><body><main><h1>Static Shell</h1><p>Bundled unused runtime fixture.</p><svg width="240" height="80" viewBox="0 0 240 80"><rect x="10" y="10" width="80" height="40" fill="#1e664f"/></svg></main><script data-ig-interact="runtime">window.IgInteract={init(){}};</script></body></html>`;
 const unusedFile=join(temp,'unused-interact.html');
 writeFileSync(unusedFile,unusedInteractHtml);
 const unusedRes=run([unusedFile,'--out',join(temp,'unused-interact-out'),...vpArgs],true);
 assert.equal(unusedRes.status,'pass');
 assert.ok(unusedRes.viewports[0].warnings.some(w=>w.kind==='unused-ig-interact'),'expected unused-ig-interact warning');

 // 11. Warn when a tall long-form report collapses into prose + tables with only 1 small SVG or 2 tiny decorative icons
 const longText='<p>'+'区域渠道与经营基线分析指出，各市场消费需求与履约条件存在显著结构性差异，应按证据分层推进渠道分级准入。'.repeat(4)+'</p>';
 const wordCollapseHtml=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#fff;color:#111;font:15px/1.7 system-ui;padding:32px}section{min-height:460px}</style></head><body><main><h1>区域策略文本报告</h1><svg width="240" height="140" viewBox="0 0 240 140"><rect x="10" y="20" width="80" height="100" fill="#2c5e4f"/></svg>${('<section>'+longText+longText+'</section>').repeat(5)}</main></body></html>`;
 const wordFile=join(temp,'word-collapse.html');
 writeFileSync(wordFile,wordCollapseHtml);
 const wordRes=run([wordFile,'--out',join(temp,'word-collapse-out'),...vpArgs],true);
 assert.equal(wordRes.status,'pass');
 assert.ok(wordRes.viewports[0].warnings.some(w=>w.kind==='word-report-collapse'),'expected word-report-collapse warning');

 const tinyIconsHtml=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#fff;color:#111;font:15px/1.7 system-ui;padding:32px}section{min-height:460px}</style></head><body><main><h1>伪装小图标文本报告</h1><svg width="130" height="90" viewBox="0 0 130 90"><circle cx="65" cy="45" r="30" fill="#2c5e4f"/></svg><svg width="130" height="90" viewBox="0 0 130 90"><rect x="20" y="20" width="90" height="50" fill="#a33c32"/></svg>${('<section>'+longText+longText+'</section>').repeat(5)}</main></body></html>`;
 const tinyIconsFile=join(temp,'word-collapse-tiny-icons.html');
 writeFileSync(tinyIconsFile,tinyIconsHtml);
 const tinyIconsRes=run([tinyIconsFile,'--out',join(temp,'word-collapse-tiny-out'),...vpArgs],true);
 assert.equal(tinyIconsRes.status,'pass');
 assert.ok(tinyIconsRes.viewports[0].warnings.some(w=>w.kind==='word-report-collapse'),'2 tiny icons must not bypass word-report-collapse');

 const substantiveVisualHtml=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>body{margin:0;background:#fff;color:#111;font:15px/1.7 system-ui;padding:32px}section{min-height:460px}</style></head><body><main><h1>含主体可视化的长报告</h1><svg width="640" height="300" viewBox="0 0 640 300"><rect x="20" y="30" width="200" height="220" fill="#2c5e4f"/></svg>${('<section>'+longText+longText+'</section>').repeat(5)}</main></body></html>`;
 const substantiveFile=join(temp,'substantive-visual.html');
 writeFileSync(substantiveFile,substantiveVisualHtml);
 const substantiveRes=run([substantiveFile,'--out',join(temp,'substantive-out'),...vpArgs],true);
 assert.equal(substantiveRes.status,'pass');
 assert.ok(!substantiveRes.viewports[0].warnings.some(w=>w.kind==='word-report-collapse'),'substantive primary visual should not trigger word-report-collapse');

 // 12. Warn when a full-width sticky bar slices through charts/headings during scroll/export
 const stickyHtml=`<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
  *{box-sizing:border-box}body{margin:0;background:#fff;color:#111;font:15px/1.6 system-ui}
  .sticky-focus{position:sticky;top:0;width:100%;height:44px;background:#f7f2ea;border-bottom:1px solid #ccc;padding:10px 24px;z-index:10}
  section{padding:24px;min-height:620px}
 </style></head><body>
  <section><h1>Sticky Occlusion Fixture</h1><p>Lead section above sticky focus bar.</p></section>
  <div class="sticky-focus" id="focus-bar">联动焦点：点击图元聚焦</div>
  <section><h2>全国大区地图</h2><svg id="china-map" width="680" height="360" viewBox="0 0 680 360"><rect x="10" y="10" width="660" height="340" fill="#2c5e4f"/></svg></section>
  <section><h2>底部明细</h2><p>Bottom spacer to ensure page scrolling.</p></section>
 </body></html>`;
 const stickyFile=join(temp,'sticky-occlusion.html');
 writeFileSync(stickyFile,stickyHtml);
 const stickyRes=run([stickyFile,'--out',join(temp,'sticky-out'),...vpArgs],true);
 assert.equal(stickyRes.status,'pass');
 assert.ok(stickyRes.viewports[0].warnings.some(w=>w.kind==='sticky-occlusion'),'expected sticky-occlusion warning for sticky bar covering SVG/heading');

 console.log('PASS: check-report browser QA (layout defects, contrast, flowcharts, M4, static-first, layout similarity, unused interact, word collapse, sticky occlusion, and local opt-in)');
}finally{
 rmSync(temp,{recursive:true,force:true});
}
