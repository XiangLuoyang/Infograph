#!/usr/bin/env node
// Standalone browser QA & screenshot check for any local HTML dashboard/report.
// Trusted local HTML only; offline Chromium is not a hostile-code sandbox.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,join,basename,sep} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {auditContrast} from '../skills/infograph-master/engine/studio-contrast.mjs';

const hash=b=>createHash('sha256').update(b).digest('hex');

function parseArgs(argv){
 const opts={file:null,out:null,allowNetwork:false,strictContrast:false,checkTabs:true,json:false,viewports:[{id:'desktop',width:1440,height:900},{id:'mobile',width:390,height:844}]};
 for(let i=0;i<argv.length;i++){
  const a=argv[i];
  if(a==='--out'&&argv[i+1]){opts.out=resolve(argv[++i]);continue}
  if(a==='--viewports'&&argv[i+1]){
   opts.viewports=argv[++i].split(',').map((raw,idx)=>{
    const m=/^(?:([a-z0-9_-]+)=)?(\d+)x(\d+)$/i.exec(raw.trim());
    if(!m)throw Error('Invalid viewport format: '+raw+' (use e.g. desktop=1440x900,mobile=390x844)');
    return {id:m[1]||'vp'+(idx+1),width:Number(m[2]),height:Number(m[3])};
   });continue;
  }
  if(a==='--allow-network'){opts.allowNetwork=true;continue}
  if(a==='--strict-contrast'){opts.strictContrast=true;continue}
  if(a==='--no-tabs'){opts.checkTabs=false;continue}
  if(a==='--tabs'){opts.checkTabs=true;continue}
  if(a==='--json'){opts.json=true;continue}
  if(a==='--help'||a==='-h'){opts.help=true;continue}
  if(!a.startsWith('-')&&!opts.file){opts.file=resolve(a);continue}
  throw Error('Unknown argument: '+a);
 }
 return opts;
}

function domAudit(){
 const blocking=[],warnings=[];
 const root=document.documentElement;
 const textLen=(document.body?.innerText||'').trim().length;
 if(textLen<10)blocking.push({kind:'empty-content',textLength:textLen});
 if(root.scrollWidth>innerWidth+2)blocking.push({kind:'document-overflow-x',scrollWidth:root.scrollWidth,viewportWidth:innerWidth});
 if(root.scrollHeight>18000)warnings.push({kind:'very-tall-page',scrollHeight:root.scrollHeight});

 // Check above-the-fold heading / essential content visibility
 const heading=document.querySelector('h1,h2,[role="heading"]');
 if(!heading){
  warnings.push({kind:'missing-heading',message:'No <h1>/<h2> heading found for document hierarchy'});
 }else{
  const r=heading.getBoundingClientRect();
  if(r.width<=0||r.height<=0)warnings.push({kind:'hidden-heading'});
  else if(r.top>innerHeight)warnings.push({kind:'heading-below-fold',top:Math.round(r.top),viewportHeight:innerHeight});
 }

 // Check SVG viewBox overflow, pairwise SVG text collisions, and tiny scaled SVG labels
 const svgs=[...document.querySelectorAll('svg')].filter(e=>{
  const cs=getComputedStyle(e),r=e.getBoundingClientRect();
  return e.getClientRects().length&&cs.visibility==='visible'&&r.width>0&&r.height>0;
 });
 let svgTinyTextCount=0;
 for(const [index,svg] of svgs.entries()){
  const svgId=svg.id||'svg-'+index;
  const vb=svg.viewBox?.baseVal;
  if(vb&&vb.width>0&&vb.height>0&&getComputedStyle(svg).overflow!=='visible'){
   try{
    const b=svg.getBBox(),tol=2;
    if(b.x<vb.x-tol||b.y<vb.y-tol||b.x+b.width>vb.x+vb.width+tol||b.y+b.height>vb.y+vb.height+tol){
     blocking.push({kind:'svg-viewbox-overflow',id:svgId,bbox:[Math.round(b.x),Math.round(b.y),Math.round(b.width),Math.round(b.height)],viewBox:[vb.x,vb.y,vb.width,vb.height]});
    }
   }catch{warnings.push({kind:'svg-bounds-unavailable',id:svgId})}
  }
  // Pairwise visible SVG <text> label collision check + tiny rendered SVG text warning
  const boxes=[];
  for(const tn of svg.querySelectorAll('text')){
   const txt=(tn.textContent||'').trim();
   if(!txt)continue;
   const cs=getComputedStyle(tn);
   if(cs.visibility!=='visible'||cs.display==='none'||Number(cs.opacity)===0)continue;
   const r=tn.getBoundingClientRect();
   if(r.width<=1||r.height<=1)continue;
   if(r.height<9)svgTinyTextCount++;
   boxes.push({txt:txt.slice(0,40),r});
  }
  const collisions=[];
  for(let i=0;i<boxes.length&&collisions.length<6;i++){
   const a=boxes[i].r;
   for(let j=i+1;j<boxes.length&&collisions.length<6;j++){
    const b=boxes[j].r;
    const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left);
    const oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
    if(ox>=4&&oy>=4)collisions.push([boxes[i].txt,boxes[j].txt]);
   }
  }
  if(collisions.length)blocking.push({kind:'svg-text-overlap',id:svgId,count:collisions.length,samples:collisions});
 }
 if(svgTinyTextCount>0)warnings.push({kind:'svg-tiny-text',count:svgTinyTextCount,message:'Rendered SVG text smaller than 9px CSS height after responsive scaling'});

 // Non-blocking chart-monotony warning: flag >=3-chart views where >=70% of chart SVGs are plain bar/column charts
 const chartSvgs=svgs.filter(svg=>{
  const r=svg.getBoundingClientRect();
  return r.width>=180&&r.height>=80;
 });
 if(chartSvgs.length>=3){
  const NON_BAR_IG=new Set(['synced-trend','deviation-bar','quadrant-bubble','small-multiples','slopegraph','bullet-range','sankey-flow','marimekko','treemap','beeswarm-strip','ridgeline-dist','dumbbell-gap','bump-rank','waffle-unit','funnel-stage','upset-sets','waterfall','heat-matrix','variance-split']);
  let barOnly=0;
  for(const svg of chartSvgs){
   const igType=svg.getAttribute('data-ig-chart')||svg.closest('[data-ig-chart]')?.getAttribute('data-ig-chart')||'';
   if(igType){
    if(igType==='direct-bar')barOnly++;
    else if(!NON_BAR_IG.has(igType)&&/bar/i.test(igType))barOnly++;
    continue;
   }
   const sr=svg.getBoundingClientRect();
   const rects=[...svg.querySelectorAll('rect')].map(el=>{
    const r=el.getBoundingClientRect();
    const cs=getComputedStyle(el);
    return {r,fill:cs.fill,opacity:Number(cs.opacity)};
   }).filter(x=>x.r.width>=3&&x.r.height>=3&&x.fill!=='none'&&x.opacity>0&&x.r.width<sr.width*0.92&&x.r.height<sr.height*0.92);
   const dots=svg.querySelectorAll('circle,ellipse').length;
   const polys=svg.querySelectorAll('polygon,polyline').length;
   const curvePaths=[...svg.querySelectorAll('path')].filter(p=>{
    const d=p.getAttribute('d')||'';
    return (d.length>30&&/[CQSTAZ]/i.test(d))||(d.length>35&&/M[^ML]+L[^ML]+L/i.test(d));
   }).length;
   if(rects.length>=3&&dots<3&&polys===0&&curvePaths===0){
    // Verify rects align along a shared left edge (horizontal bars) or shared bottom baseline (vertical columns)
    const leftBuckets=new Map(),bottomBuckets=new Map();
    for(const {r} of rects){
     const lx=Math.round(r.left/3)*3,by=Math.round(r.bottom/3)*3;
     leftBuckets.set(lx,(leftBuckets.get(lx)||0)+1);
     bottomBuckets.set(by,(bottomBuckets.get(by)||0)+1);
    }
    const maxAligned=Math.max(0,...leftBuckets.values(),...bottomBuckets.values());
    if(maxAligned/rects.length>=0.65)barOnly++;
   }
  }
  if(barOnly/chartSvgs.length>=0.7){
   warnings.push({
    kind:'chart-monotony',
    barOnlyCount:barOnly,
    totalCharts:chartSvgs.length,
    message:'70%+ of charts are plain bar/column charts; run `node scripts/recommend-charts.mjs` to check whether trends, 2D efficiency, flows, or distributions fit better.'
   });
  }
 }

 // Check tiny body text & numeric tabular-nums advisory
 let tinyTextCount=0,nonTabularNumeric=0;
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const n=walker.currentNode,el=n.parentElement,t=n.textContent.trim();
  if(!t||!el||el.closest('script,style,svg,canvas,template,noscript'))continue;
  const r=el.getBoundingClientRect();
  if(r.width<=0||r.height<=0)continue;
  const cs=getComputedStyle(el);
  if(cs.visibility!=='visible'||Number(cs.opacity)===0)continue;
  const fs=parseFloat(cs.fontSize);
  if(fs>0&&fs<10.5)tinyTextCount++;
  if(/^\s*[$¥€£+-]?\d[\d,.]*%?\s*$/.test(t)&&el.closest('td,th,.kpi,.metric,[data-kpi]')){
   const fvn=cs.fontVariantNumeric||'';
   if(!fvn.includes('tabular-nums'))nonTabularNumeric++;
  }
 }
 if(tinyTextCount>0)warnings.push({kind:'tiny-text',count:tinyTextCount,message:'Visible text smaller than 10.5px may hurt projection/mobile legibility'});
 if(nonTabularNumeric>0)warnings.push({kind:'non-tabular-numerals',count:nonTabularNumeric,message:'Consider font-variant-numeric: tabular-nums on KPI/table numbers'});

 // Flowchart-specific QA checks: duplicate legend, mobile unreadable ultra-wide scroll trap, and desktop wide-scroll advisory
 const fcSvgs=svgs.filter(svg=>svg.classList.contains('fc-svg')||svg.querySelectorAll('.fc-node,[data-node-id]').length>=4);
 if(fcSvgs.length>0){
  const hasVisibleExternalLegend=[...document.querySelectorAll('.legend-card,[aria-label*="图例"],[aria-label*="legend" i]')].some(el=>{
   if(el.closest('svg'))return false;
   const r=el.getBoundingClientRect(),cs=getComputedStyle(el);
   return r.width>20&&r.height>10&&cs.display!=='none'&&cs.visibility==='visible'&&Number(cs.opacity)>0;
  });
  for(const svg of fcSvgs){
   const fcLegend=svg.querySelector('.fc-legend');
   if(fcLegend&&hasVisibleExternalLegend){
    const lr=fcLegend.getBoundingClientRect();
    if(lr.width>10&&lr.height>5){
     warnings.push({kind:'duplicate-flowchart-legend',id:svg.id||'fc-svg',message:'Both SVG built-in .fc-legend and external HTML legend are visible; compile with --embed or --no-legend to keep a single source of truth.'});
    }
   }
   const sr=svg.getBoundingClientRect();
   let scroller=svg.parentElement;
   while(scroller&&scroller!==document.body){
    const scs=getComputedStyle(scroller);
    if(/(auto|scroll)/.test(scs.overflowX)&&scroller.scrollWidth>scroller.clientWidth+20)break;
    scroller=scroller.parentElement;
   }
   const containerRect=(scroller&&scroller!==document.body)?scroller.getBoundingClientRect():{left:0,right:innerWidth,width:innerWidth};
   if(innerWidth<=500&&sr.width>containerRect.width*2.2){
    const fcNodes=[...svg.querySelectorAll('.fc-node,[data-node-id]')];
    const visibleNodes=fcNodes.filter(n=>{
     const nr=n.getBoundingClientRect();
     return nr.width>0&&nr.height>0&&nr.right>containerRect.left+8&&nr.left<containerRect.right-8;
    }).length;
    if(visibleNodes<2){
     warnings.push({kind:'mobile-unreadable-wide-svg',id:svg.id||'fc-svg',svgWidth:Math.round(sr.width),containerWidth:Math.round(containerRect.width),visibleNodes,totalNodes:fcNodes.length,message:`Mobile viewport shows only ${visibleNodes}/${fcNodes.length} flowchart nodes inside a ${Math.round(sr.width)}px-wide scrollable SVG; use direction="DOWN" or a mobile Step-Flow view (check-flowchart.mjs --html).`});
    }
   }else if(innerWidth>800&&sr.width>containerRect.width*1.8){
    warnings.push({kind:'wide-scrollable-svg',id:svg.id||'fc-svg',svgWidth:Math.round(sr.width),containerWidth:Math.round(containerRect.width),message:`Flowchart SVG (${Math.round(sr.width)}px) exceeds container (${Math.round(containerRect.width)}px) by ${(sr.width/Math.max(1,containerRect.width)).toFixed(1)}x; prefer direction="DOWN" or inspect mid/end scroll slices.`});
   }
  }
 }

 return {blocking,warnings,metrics:{textLength:textLen,scrollWidth:root.scrollWidth,scrollHeight:root.scrollHeight,svgCount:svgs.length}};
}

export async function checkReport(file,{out=null,allowNetwork=false,strictContrast=false,checkTabs=true,viewports=[{id:'desktop',width:1440,height:900},{id:'mobile',width:390,height:844}]}={}){
 const absFile=resolve(file);
 const bytes=await readFile(absFile);
 const rawHtml=bytes.toString('utf8');
 const hasOwnSwRef=/\bserviceWorker\b/.test(rawHtml);
 const fileDir=dirname(absFile);
 const outDir=out?resolve(out):resolve(fileDir,'check-report-output-'+basename(absFile).replace(/\.[^.]+$/,''));
 await mkdir(outDir,{recursive:true});

 let chromium;
 try{
  ({chromium}=await import('playwright'));
 }catch(e){
  return {status:'blocked',reason:'Playwright not installed: '+String(e.message??e),file:absFile,sha256:hash(bytes),viewports:[]};
 }

 let browser;
 try{
  browser=await chromium.launch({headless:true});
 }catch(e){
  return {status:'blocked',reason:'Chromium launch failed: '+String(e.message??e),file:absFile,sha256:hash(bytes),viewports:[]};
 }

 const results=[];
 try{
  const url=pathToFileURL(absFile).href;
  for(const [vpIdx,vp] of viewports.entries()){
   const context=await browser.newContext({offline:!allowNetwork,serviceWorkers:'block',acceptDownloads:false,viewport:{width:vp.width,height:vp.height},reducedMotion:'reduce'});
   const page=await context.newPage();
   const pageErrors=[],consoleErrors=[],blockedResources=[];
   page.setDefaultTimeout(5000);
   page.on('pageerror',e=>{
    const msg=String(e.message??e).slice(0,400);
    // Playwright's own serviceWorkers:'block' probe throws inside sandbox="allow-scripts" srcdoc iframes lacking allow-same-origin
    if(!hasOwnSwRef&&/Failed to read the 'serviceWorker' property from 'Navigator'.*sandboxed/i.test(msg))return;
    if(pageErrors.length<20)pageErrors.push(msg);
   });
   page.on('console',msg=>{if(msg.type()==='error'&&consoleErrors.length<20)consoleErrors.push(msg.text().slice(0,400))});
   page.on('dialog',d=>d.dismiss().catch(()=>{}));

   await context.route('**/*',async route=>{
    const reqUrl=route.request().url();
    if(/^(?:about|data|blob):/i.test(reqUrl)){await route.continue();return}
    if(/^file:/i.test(reqUrl)){
     const localPath=resolve(fileURLToPath(reqUrl));
     if(localPath===absFile||localPath.startsWith(fileDir+sep)){await route.continue();return}
     if(blockedResources.length<30)blockedResources.push({type:route.request().resourceType(),url:reqUrl,reason:'outside-report-dir'});
     await route.abort();return;
    }
    if(allowNetwork){await route.continue();return}
    if(blockedResources.length<30)blockedResources.push({type:route.request().resourceType(),url:reqUrl.slice(0,200)});
    await route.abort();
   });

   await page.goto(url,{waitUntil:'load',timeout:10000});
   await page.evaluate(()=>document.fonts?.ready).catch(()=>{});
   await page.waitForTimeout(150);

   const audit=await page.evaluate(domAudit);
   const contrast=await auditContrast(page);
   const lowContrast=contrast.results.filter(r=>r.status==='review-low-contrast');

   const blocking=[...audit.blocking];
   const warnings=[...audit.warnings];
   if(lowContrast.length){
    const item={kind:'low-contrast',count:lowContrast.length,samples:lowContrast.slice(0,8).map(x=>({tag:x.tag,text:x.text.slice(0,60),ratio:Number(x.ratio.toFixed(2)),threshold:x.threshold}))};
    if(strictContrast)blocking.push(item);
    else warnings.push(item);
   }

   const foldFile=join(outDir,`${vp.id}-fold.png`);
   const fullFile=join(outDir,`${vp.id}-full.png`);
   const foldPng=await page.screenshot({fullPage:false,animations:'disabled',caret:'hide',timeout:5000});
   await writeFile(foldFile,foldPng);
   let fullSha=null;
   if(audit.metrics.scrollHeight<=16000){
    const fullPng=await page.screenshot({fullPage:true,animations:'disabled',caret:'hide',timeout:5000});
    await writeFile(fullFile,fullPng);
    fullSha=hash(fullPng);
   }

   // Capture mid/end horizontal scroll slices if a wide flowchart SVG is inside a scrollable desktop container
   const sliceShots=[];
   if(vp.id==='desktop'||vpIdx===0){
    const scrollInfo=await page.evaluate(()=>{
     const svgs=[...document.querySelectorAll('svg.fc-svg, svg')].filter(s=>s.classList.contains('fc-svg')||s.querySelectorAll('.fc-node,[data-node-id]').length>=4);
     for(const svg of svgs){
      let el=svg.parentElement;
      while(el&&el!==document.body){
       const cs=getComputedStyle(el);
       if(/(auto|scroll)/.test(cs.overflowX)&&el.scrollWidth>el.clientWidth*1.5){
        el.setAttribute('data-ig-qa-scroller','1');
        return {maxScroll:el.scrollWidth-el.clientWidth};
       }
       el=el.parentElement;
      }
     }
     return null;
    });
    if(scrollInfo&&scrollInfo.maxScroll>200){
     for(const [label,ratio] of [['mid',0.5],['end',1]]){
      await page.evaluate(r=>{
       const el=document.querySelector('[data-ig-qa-scroller="1"]');
       if(el){el.scrollIntoView({block:'center'});el.scrollLeft=Math.round((el.scrollWidth-el.clientWidth)*r);}
      },ratio);
      await page.waitForTimeout(120);
      const sliceFile=join(outDir,`${vp.id}-svg-${label}.png`);
      const spng=await page.screenshot({fullPage:false,animations:'disabled',caret:'hide',timeout:5000});
      await writeFile(sliceFile,spng);
      sliceShots.push({label,path:sliceFile,sha256:hash(spng)});
     }
     await page.evaluate(()=>{
      const el=document.querySelector('[data-ig-qa-scroller="1"]');
      if(el){el.scrollLeft=0;el.removeAttribute('data-ig-qa-scroller');}
     });
    }
   }

   // Multi-tab sweep on primary desktop viewport so hidden tabs' SVG overlaps, overflows, and errors cannot slip past QA
   const tabReports=[];
   if(checkTabs&&(vp.id==='desktop'||vpIdx===0)){
    const tabSelector='nav button, [role="tab"]';
    const tabMeta=await page.evaluate(sel=>{
     return [...document.querySelectorAll(sel)].map((el,index)=>{
      const r=el.getBoundingClientRect();
      const cs=getComputedStyle(el);
      const visible=r.width>0&&r.height>0&&cs.visibility==='visible'&&cs.display!=='none'&&!el.disabled;
      const active=el.getAttribute('aria-selected')==='true'||el.getAttribute('aria-pressed')==='true'||el.classList.contains('on')||el.classList.contains('active')||el.classList.contains('is-active');
      return {index,label:(el.textContent||'').trim().slice(0,40),visible,active};
     }).filter(t=>t.visible&&t.label);
    },tabSelector);
    if(tabMeta.length>1){
     const seen=new Set();
     for(const tm of tabMeta.slice(0,8)){
      if(tm.active||seen.has(tm.label))continue;
      seen.add(tm.label);
      try{
       await page.locator(tabSelector).nth(tm.index).click({timeout:3000});
       await page.waitForTimeout(350);
       const hasVisibleIframe=await page.evaluate(()=>[...document.querySelectorAll('iframe')].some(f=>{const r=f.getBoundingClientRect();return r.width>40&&r.height>40&&r.left>=0&&r.left<innerWidth;}));
       if(hasVisibleIframe)await page.waitForTimeout(900);
       const tAudit=await page.evaluate(domAudit);
       const tBlocking=tAudit.blocking.map(b=>({...b,tab:tm.label}));
       const tWarnings=tAudit.warnings.map(w=>({...w,tab:tm.label}));
       blocking.push(...tBlocking);
       for(const w of tWarnings){if(w.kind!=='tiny-text'&&w.kind!=='non-tabular-numerals')warnings.push(w);}
       const tabFile=join(outDir,`${vp.id}-tab-${tm.index}.png`);
       let tabShot=null;
       if(tAudit.metrics.scrollHeight<=16000){
        const png=await page.screenshot({fullPage:true,animations:'disabled',caret:'hide',timeout:5000});
        await writeFile(tabFile,png);
        tabShot={path:tabFile,sha256:hash(png)};
       }
       tabReports.push({index:tm.index,label:tm.label,status:tBlocking.length===0?'pass':'fail',blockingCount:tBlocking.length,svgCount:tAudit.metrics.svgCount,screenshot:tabShot});
      }catch(err){
       blocking.push({kind:'tab-switch-error',tab:tm.label,message:String(err.message??err).slice(0,240)});
       tabReports.push({index:tm.index,label:tm.label,status:'fail',blockingCount:1,svgCount:0,screenshot:null});
      }
     }
    }
   }

   if(pageErrors.length)blocking.push({kind:'page-errors',errors:pageErrors});
   if(consoleErrors.length)blocking.push({kind:'console-errors',errors:consoleErrors});
   if(blockedResources.length)blocking.push({kind:'blocked-external-resources',resources:blockedResources});

   results.push({
    viewport:vp,
    status:blocking.length===0?'pass':'fail',
    blocking,
    warnings,
    contrastCounts:contrast.counts,
    metrics:audit.metrics,
    tabs:tabReports,
    screenshots:{fold:{path:foldFile,sha256:hash(foldPng)},full:fullSha?{path:fullFile,sha256:fullSha}:null,slices:sliceShots}
   });
   await context.close();
  }
 }finally{
  await browser.close();
 }

 const report={
  version:1,
  file:absFile,
  sha256:hash(bytes),
  browser:browser.version(),
  status:results.every(r=>r.status==='pass')?'pass':'fail',
  blockingCount:results.reduce((n,r)=>n+r.blocking.length,0),
  warningCount:results.reduce((n,r)=>n+r.warnings.length,0),
  outDir,
  viewports:results,
  scope:'Automated local Chromium QA (layout, overflow, SVG viewBox, console/page errors, offline resource isolation, flat-HTML contrast) + real screenshots. Visual hierarchy, aesthetic judgment and data truth still require inspecting the saved screenshots.'
 };
 await writeFile(join(outDir,'report.json'),JSON.stringify(report,null,2)+'\n');
 return report;
}

function formatSummary(report){
 const lines=[
  `Report QA: ${report.status.toUpperCase()} — ${report.file}`,
  `SHA-256: ${report.sha256.slice(0,16)}… | Blocking: ${report.blockingCount} | Warnings: ${report.warningCount}`,
  `Artifacts: ${report.outDir}`
 ];
 for(const vp of report.viewports){
  lines.push(`  [${vp.viewport.id} ${vp.viewport.width}x${vp.viewport.height}] ${vp.status.toUpperCase()} | scroll=${vp.metrics.scrollWidth}x${vp.metrics.scrollHeight} | svgs=${vp.metrics.svgCount} | contrast(pass=${vp.contrastCounts.pass}, low=${vp.contrastCounts['review-low-contrast']})`);
  for(const b of vp.blocking)lines.push(`    BLOCK: ${b.kind} ${JSON.stringify(b)}`);
  for(const w of vp.warnings)lines.push(`    WARN:  ${w.kind} ${JSON.stringify(w)}`);
  lines.push(`    SHOTS: ${vp.screenshots.fold.path}${vp.screenshots.full?' | '+vp.screenshots.full.path:''}`);
  if(vp.tabs?.length){
   lines.push(`    TABS (${vp.tabs.length} audited): ${vp.tabs.map(t=>`${t.label}[${t.status.toUpperCase()}]`).join(', ')}`);
  }
 }
 return lines.join('\n');
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 try{
  const opts=parseArgs(process.argv.slice(2));
  if(opts.help||!opts.file){
   console.log('Usage: node scripts/check-report.mjs <report.html> [--out <dir>] [--viewports desktop=1440x900,mobile=390x844] [--allow-network] [--strict-contrast] [--no-tabs] [--json]');
   process.exit(opts.help?0:1);
  }
  const report=await checkReport(opts.file,opts);
  console.log(opts.json?JSON.stringify(report,null,2):formatSummary(report));
  if(report.status!=='pass')process.exitCode=1;
 }catch(e){
  console.error('check-report error:',e.message);
  process.exitCode=1;
 }
}
