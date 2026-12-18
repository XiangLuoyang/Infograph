#!/usr/bin/env node
// Standalone browser QA & screenshot check for any local HTML dashboard/report.
// Trusted local HTML only; offline Chromium is not a hostile-code sandbox.
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,dirname,join,basename,sep} from 'node:path';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {auditContrast} from './lib/contrast.mjs';
import {archiveLayoutFingerprint,collectLayoutFingerprint,compareLayoutHistory,configuredLayoutHistory,loadLayoutHistory} from './report-layout-fingerprint.mjs';

const hash=b=>createHash('sha256').update(b).digest('hex');

function parseArgs(argv){
 const opts={file:null,out:null,allowNetwork:false,strictContrast:false,checkTabs:true,json:false,viewports:[{id:'desktop',width:1440,height:900},{id:'mobile',width:390,height:844}]};
 for(let i=0;i<argv.length;i++){
  const a=argv[i];
  if(a==='--out'&&argv[i+1]){opts.out=resolve(argv[++i]);continue}
  if(a==='--layout-history'&&argv[i+1]&&!argv[i+1].startsWith('-')){opts.layoutHistory=resolve(argv[++i]);continue}
  if(a==='--no-layout-history'){opts.layoutHistory=null;continue}
  if(a==='--layout-history-limit'&&argv[i+1]){opts.layoutHistoryLimit=Number(argv[++i]);continue}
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

 // Static-first visibility gate: block scroll-triggered opacity:0 sections that turn full-page screenshots/print into blank voids
 const hiddenSections=[];
 for(const el of document.querySelectorAll('section, article, main > div, .reveal, [data-reveal], .chap')){
  if(el.closest('[hidden], template, script, style'))continue;
  const cs=getComputedStyle(el);
  if(cs.display==='none'||cs.visibility==='hidden')continue;
  if(cs.position==='fixed'||cs.position==='absolute')continue;
  if(el.getAttribute('aria-hidden')==='true')continue;
  const r=el.getBoundingClientRect();
  const txt=(el.textContent||'').trim();
  if(r.width>=180&&r.height>=100&&txt.length>=20&&parseFloat(cs.opacity)<0.05){
   // Skip nested children if an ancestor is already flagged
   if(hiddenSections.some(h=>h.el.contains(el)))continue;
   hiddenSections.push({el,height:Math.round(r.height),top:Math.round(r.top),sample:txt.slice(0,48)});
  }
 }
 if(hiddenSections.length){
  blocking.push({
   kind:'scroll-hidden-sections',
   count:hiddenSections.length,
   totalHiddenHeight:hiddenSections.reduce((a,b)=>a+b.height,0),
   samples:hiddenSections.slice(0,5).map(({height,top,sample})=>({height,top,sample})),
   message:'Content sections remain invisible (opacity:0) on initial load/reduced-motion; essential report sections must be visible without scrolling (avoid initial opacity:0 .reveal traps).'
  });
 }

 // Static-first numeric integrity gate: catch unfinished count-up KPIs under reduced-motion/initial snapshot
 const unfinishedCountups=[];
 for(const el of document.querySelectorAll('[data-v],[data-target],[data-to],[data-count],[data-count-to]')){
  if(el.closest('script,style,svg,template,noscript,[hidden]')||/^(INPUT|SELECT|OPTION|BUTTON|TEXTAREA)$/i.test(el.tagName))continue;
  const cs=getComputedStyle(el);
  if(cs.display==='none'||cs.visibility==='hidden'||parseFloat(cs.opacity)<0.05)continue;
  const r=el.getBoundingClientRect();
  if(r.width<=0||r.height<=0)continue;
  const rawAttr=el.getAttribute('data-v')??el.getAttribute('data-target')??el.getAttribute('data-to')??el.getAttribute('data-count')??el.getAttribute('data-count-to');
  const targetNum=Number(String(rawAttr??'').replace(/,/g,'').trim());
  const rawTxt=(el.textContent||'').trim();
  if(!Number.isFinite(targetNum)||targetNum===0)continue;
  if(!/^[$¥€£+-]?\d[\d,.]*%?$/.test(rawTxt))continue;
  const renderedNum=Number(rawTxt.replace(/[$¥€£,%\s]/g,''));
  if(Number.isFinite(renderedNum)&&Math.abs(renderedNum-targetNum)/Math.max(1,Math.abs(targetNum))>0.02){
   unfinishedCountups.push({rendered:rawTxt,expected:String(rawAttr),sample:(el.parentElement?.textContent||rawTxt).trim().slice(0,40)});
  }
 }
 if(unfinishedCountups.length){
  blocking.push({
   kind:'countup-unfinished-kpi',
   count:unfinishedCountups.length,
   samples:unfinishedCountups.slice(0,6),
   message:'KPI numbers are mid-count-up or still 0 under reduced-motion/initial load; render final observed values immediately (especially under prefers-reduced-motion: reduce).'
  });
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
  // Pairwise visible SVG <text> label collision, viewport/container clipping, shape occlusion, and tiny scaled SVG text
  const svgRect=svg.getBoundingClientRect();
  const svgClipHidden=getComputedStyle(svg).overflow!=='visible';
  let clipRight=innerWidth,clipLeft=0,inScroller=false;
  for(let p=svg.parentElement;p&&p!==document.body;p=p.parentElement){
   const pcs=getComputedStyle(p);
   if(/auto|scroll/.test(pcs.overflowX)&&p.scrollWidth>p.clientWidth+10){inScroller=true;break;}
   if(/hidden|clip/.test(pcs.overflowX)){
    const pr=p.getBoundingClientRect();
    clipRight=Math.min(clipRight,pr.right);
    clipLeft=Math.max(clipLeft,pr.left);
   }
  }
  const effRight=inScroller?(svgClipHidden?svgRect.right:Infinity):(svgClipHidden?Math.min(clipRight,svgRect.right):clipRight);
  const effLeft=inScroller?(svgClipHidden?svgRect.left:-Infinity):(svgClipHidden?Math.max(clipLeft,svgRect.left):clipLeft);

  const boxes=[],clippedTexts=[],occludedTexts=[];
  const allShapes=[...svg.querySelectorAll('rect,circle,ellipse,polygon,text')];
  const shapeOrder=new Map(allShapes.map((el,idx)=>[el,idx]));
  const opaqueRects=allShapes.filter(el=>{
   if(el.tagName.toLowerCase()!=='rect')return false;
   const cs=getComputedStyle(el);
   const op=Number(cs.opacity)*Number(cs.fillOpacity??1);
   if(cs.visibility!=='visible'||cs.display==='none'||cs.fill==='none'||cs.fill==='transparent'||op<0.35)return false;
   const rr=el.getBoundingClientRect();
   return rr.width>=4&&rr.height>=4&&rr.width<svgRect.width*0.45&&rr.height<svgRect.height*0.45;
  }).map(el=>({el,ord:shapeOrder.get(el),r:el.getBoundingClientRect()}));

  for(const tn of svg.querySelectorAll('text')){
   const txt=(tn.textContent||'').trim();
   if(!txt)continue;
   const cs=getComputedStyle(tn);
   if(cs.visibility!=='visible'||cs.display==='none'||Number(cs.opacity)===0)continue;
   const r=tn.getBoundingClientRect();
   if(r.width<=1||r.height<=1)continue;
   if(r.height<9)svgTinyTextCount++;
   if(r.right>effRight+3||r.left<effLeft-3){
    if(clippedTexts.length<6)clippedTexts.push({text:txt.slice(0,36),overflowPx:Math.round(Math.max(r.right-effRight,effLeft-r.left))});
   }
   const tOrd=shapeOrder.get(tn)??-1;
   for(const sr of opaqueRects){
    if(sr.ord<=tOrd)continue;
    const ox=Math.min(r.right,sr.r.right)-Math.max(r.left,sr.r.left);
    const oy=Math.min(r.bottom,sr.r.bottom)-Math.max(r.top,sr.r.top);
    if(ox>3&&oy>3&&(ox*oy)/(r.width*r.height)>=0.25){
     if(occludedTexts.length<6)occludedTexts.push(txt.slice(0,36));
     break;
    }
   }
   boxes.push({txt:txt.slice(0,40),r});
  }
  const collisions=[];
  for(let i=0;i<boxes.length&&collisions.length<6;i++){
   const a=boxes[i].r;
   for(let j=i+1;j<boxes.length&&collisions.length<6;j++){
    const b=boxes[j].r;
    const ox=Math.min(a.right,b.right)-Math.max(a.left,b.left);
    const oy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top);
    if(ox>=2&&oy>=4)collisions.push([boxes[i].txt,boxes[j].txt]);
   }
  }
  if(collisions.length)blocking.push({kind:'svg-text-overlap',id:svgId,count:collisions.length,samples:collisions});
  if(clippedTexts.length)blocking.push({kind:'svg-text-clipped',id:svgId,count:clippedTexts.length,samples:clippedTexts});
  if(occludedTexts.length)warnings.push({kind:'svg-text-occluded-by-shape',id:svgId,count:occludedTexts.length,samples:occludedTexts,message:'An opaque SVG <rect> painted later in DOM order covers an earlier <text> label'});
 }
 if(svgTinyTextCount>0)warnings.push({kind:'svg-tiny-text',count:svgTinyTextCount,message:'Rendered SVG text smaller than 9px CSS height after responsive scaling'});

 // Check internal table / card horizontal clipping (catches silently truncated columns inside overflow:hidden containers)
 const clippedTables=[],desktopScrollTables=[];
 for(const [tIdx,tbl] of [...document.querySelectorAll('table')].entries()){
  const tr=tbl.getBoundingClientRect();
  const tcs=getComputedStyle(tbl);
  if(tr.width<=0||tr.height<=0||tcs.visibility!=='visible'||tcs.display==='none')continue;
  let clipParent=null,scrollParent=null;
  for(let p=tbl.parentElement;p&&p!==document.body;p=p.parentElement){
   const pcs=getComputedStyle(p);
   if(/auto|scroll/.test(pcs.overflowX)){scrollParent=p;break;}
   if(/hidden|clip/.test(pcs.overflowX)){clipParent=p;break;}
  }
  const boundRect=clipParent?clipParent.getBoundingClientRect():(scrollParent?scrollParent.getBoundingClientRect():{left:0,right:innerWidth});
  const cells=[...tbl.querySelectorAll('th,td')].filter(c=>{const cr=c.getBoundingClientRect();return cr.width>0&&cr.height>0;});
  const maxCellRight=cells.reduce((m,c)=>Math.max(m,c.getBoundingClientRect().right),tr.right);
  const overflowPx=Math.round(maxCellRight-boundRect.right);
  if(!scrollParent&&overflowPx>4){
   const sampleCell=cells.find(c=>c.getBoundingClientRect().right>boundRect.right+4);
   clippedTables.push({tableIndex:tIdx,overflowPx,sample:(sampleCell?.textContent||'').trim().slice(0,40)});
  }else if(scrollParent&&innerWidth>=1024&&scrollParent.scrollWidth>scrollParent.clientWidth+12){
   desktopScrollTables.push({tableIndex:tIdx,overflowPx:Math.round(scrollParent.scrollWidth-scrollParent.clientWidth)});
  }
 }
 if(clippedTables.length)blocking.push({kind:'clipped-table-overflow',count:clippedTables.length,samples:clippedTables.slice(0,5),message:'Table columns extend past a non-scrollable clipping container and are silently cut off'});
 if(desktopScrollTables.length)warnings.push({kind:'scrollable-desktop-table',count:desktopScrollTables.length,samples:desktopScrollTables.slice(0,5),message:'Table requires horizontal scrolling even on wide desktop viewport'});

 // M4 Viewport-First gate: when window.__SCENE_INSPECT__ is present on desktop, block stages pushed below y=480px (warn above y=320px)
 if(typeof window.__SCENE_INSPECT__==='function'&&innerWidth>=1200){
  const stageCandidates=[...document.querySelectorAll('#stage, [data-stage], .stage, canvas, svg')].map(el=>({el,r:el.getBoundingClientRect()})).filter(x=>x.r.width>=360&&x.r.height>=180);
  if(stageCandidates.length){
   const firstStage=stageCandidates.sort((a,b)=>a.r.top-b.r.top)[0];
   if(firstStage.r.top>480){
    blocking.push({kind:'m4-stage-below-fold',stageTop:Math.round(firstStage.r.top),stageBottom:Math.round(firstStage.r.bottom),viewportHeight:innerHeight,message:'M4 primary visual stage starts below y=480px on desktop; compact header/controls so the primary spatial stage stays cleanly above the fold'});
   }else if(firstStage.r.top>320){
    warnings.push({kind:'m4-stage-low-on-fold',stageTop:Math.round(firstStage.r.top),stageBottom:Math.round(firstStage.r.bottom),viewportHeight:innerHeight,message:'M4 primary visual stage starts relatively low on desktop (y>320px); tighten header/controls for immediate above-the-fold framing'});
   }
  }
 }

 // Anti-monotony & anti-repetition checks across multi-chart reports
 const chartSvgs=svgs.filter(svg=>{
  const r=svg.getBoundingClientRect();
  return r.width>=180&&r.height>=80;
 });
 const chartTypeCounts=new Map();
 const chartTypeSeq=[];
 if(chartSvgs.length>=3){
  let barOnly=0;
  for(const svg of chartSvgs){
   const igType=svg.getAttribute('data-ig-chart')||svg.closest('[data-ig-chart]')?.getAttribute('data-ig-chart')||'';
   if(igType){
    chartTypeSeq.push(igType);
    chartTypeCounts.set(igType,(chartTypeCounts.get(igType)||0)+1);
    if(igType==='direct-bar')barOnly++;
    continue;
   }
   chartTypeSeq.push('custom-svg');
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
    message:'70%+ of charts are plain bar/column charts; run `node scripts/recommend-charts.mjs --brief "..."` to diversify across the 82-chart kit.'
   });
  }
  // Check back-to-back direct-bar or >=50% repetition of any single chart type in >=4-chart reports
  const consecutiveDirectBar=chartTypeSeq.some((t,i)=>i>0&&t==='direct-bar'&&chartTypeSeq[i-1]==='direct-bar');
  const dominantEntry=[...chartTypeCounts.entries()].sort((a,b)=>b[1]-a[1])[0];
  if(consecutiveDirectBar||(chartSvgs.length>=4&&dominantEntry&&dominantEntry[1]>=3&&dominantEntry[1]/chartSvgs.length>=0.5)){
   warnings.push({
    kind:'chart-repetition',
    totalCharts:chartSvgs.length,
    uniqueTypes:chartTypeCounts.size,
    dominantType:dominantEntry?dominantEntry[0]:'direct-bar',
    dominantCount:dominantEntry?dominantEntry[1]:2,
    consecutiveDirectBar,
    message:'Repeated chart type detected in multi-chart report; run `node scripts/recommend-charts.mjs --brief "..."` + `render-chart --schema <type>` to diversify.'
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

 // Detect bundled IgInteract runtime that has zero matching hooks/controls in the DOM
 if(document.querySelector('script[data-ig-interact="runtime"]')){
  const igHookCount=document.querySelectorAll('[data-ig-entity], [data-ig-part], [data-ig-beat], [data-ig-scenario], .fc-node[data-node-id], .ig-hit, [data-ig-sync-group], .ig-range, .ig-seg, .ig-preset, .ig-data-drawer').length;
  if(igHookCount===0){
   warnings.push({kind:'unused-ig-interact',message:'IgInteract runtime/CSS was bundled without any [data-ig-entity], [data-ig-part], [data-ig-beat], [data-ig-scenario], .ig-hit, or .ig-seg/.ig-range/.ig-preset hooks; pass --no-interact to assemble-report.mjs or wire entity hooks.'});
  }
 }

 // Detect tall text-and-table reports that collapse into a Word-like document without meaningful visual encoding
 if(innerWidth>=900){
  const largeSvgs=svgs.filter(s=>{const r=s.getBoundingClientRect();return r.width>=120&&r.height>=80;});
  const largeCanvases=[...document.querySelectorAll('canvas')].filter(c=>{const cs=getComputedStyle(c),r=c.getBoundingClientRect();return cs.visibility==='visible'&&cs.display!=='none'&&r.width>=120&&r.height>=80;});
  const largeImgs=[...document.querySelectorAll('img')].filter(img=>{const cs=getComputedStyle(img),r=img.getBoundingClientRect();return cs.visibility==='visible'&&cs.display!=='none'&&r.width>=160&&r.height>=120;});
  const visualUnits=[...largeSvgs,...largeCanvases,...largeImgs];
  const primaryVisuals=visualUnits.filter(el=>{const r=el.getBoundingClientRect();return r.width>=300&&r.height>=160;});
  const visualHeight=visualUnits.reduce((sum,el)=>sum+el.getBoundingClientRect().height,0);
  if(root.scrollHeight>=2200&&textLen>=1800&&(visualUnits.length===0||(primaryVisuals.length===0&&visualHeight<360)||(visualUnits.length<=1&&visualHeight<280))){
   warnings.push({
    kind:'word-report-collapse',
    scrollHeight:root.scrollHeight,
    textLength:textLen,
    visualCount:visualUnits.length,
    primaryVisualCount:primaryVisuals.length,
    visualHeight:Math.round(visualHeight),
    message:`Long report (${root.scrollHeight}px tall, ${textLen} chars) has only ${visualUnits.length} visual(s) (${primaryVisuals.length} primary >=300x160, ${Math.round(visualHeight)}px total height); encode P0 mechanisms, topologies, or comparisons visually (Routes A1-A4) instead of collapsing into prose and plain tables.`
   });
  }
 }

 return {blocking,warnings,metrics:{textLength:textLen,scrollWidth:root.scrollWidth,scrollHeight:root.scrollHeight,svgCount:svgs.length,chartDiversity:{totalCharts:chartSvgs.length,uniqueIgTypes:chartTypeCounts.size,types:[...chartTypeCounts.keys()]}}};
}

export async function checkReport(file,{out=null,allowNetwork=false,strictContrast=false,checkTabs=true,layoutHistory=null,layoutHistoryLimit=10,viewports=[{id:'desktop',width:1440,height:900},{id:'mobile',width:390,height:844}]}={}){
 if(!Number.isSafeInteger(layoutHistoryLimit)||layoutHistoryLimit<1)throw Error('--layout-history-limit must be a positive integer');
 const absFile=resolve(file);
 const bytes=await readFile(absFile);
 const sha256=hash(bytes);
 const rawHtml=bytes.toString('utf8');
 const hasOwnSwRef=/\bserviceWorker\b/.test(rawHtml);
 const fileDir=dirname(absFile);
 const outDir=out?resolve(out):resolve(fileDir,'check-report-output-'+basename(absFile).replace(/\.[^.]+$/,''));
 await mkdir(outDir,{recursive:true});
 const history=layoutHistory?await loadLayoutHistory(layoutHistory,{file:absFile,sha256,limit:layoutHistoryLimit,viewports}):[];

 let chromium;
 try{
  ({chromium}=await import('playwright'));
 }catch(e){
  return {status:'blocked',reason:'Playwright not installed: '+String(e.message??e),file:absFile,sha256,viewports:[]};
 }

 let browser;
 try{
  browser=await chromium.launch({headless:true});
 }catch(e){
  return {status:'blocked',reason:'Chromium launch failed: '+String(e.message??e),file:absFile,sha256,viewports:[]};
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
   const layoutFingerprint=layoutHistory?await page.evaluate(collectLayoutFingerprint):null;
   const contrast=await auditContrast(page);
   const lowContrast=contrast.results.filter(r=>r.status==='review-low-contrast');

   const blocking=[...audit.blocking];
   const warnings=[...audit.warnings];

   // Detect visible position:sticky/fixed bars that slice through charts, headings, or controls during scroll/export
   const stickyHits=await page.evaluate(()=>{
    const root=document.documentElement;
    const bars=[...document.querySelectorAll('*')].filter(el=>{
     const cs=getComputedStyle(el);
     if(cs.position!=='sticky'&&cs.position!=='fixed')return false;
     if(cs.display==='none'||cs.visibility!=='visible'||Number(cs.opacity)<=0.05)return false;
     const r=el.getBoundingClientRect();
     return r.width>=innerWidth*0.45&&r.height>=24&&r.height<=180;
    });
    if(!bars.length)return [];
    const targets=[...document.querySelectorAll('svg,h1,h2,h3,input[type="range"]')].filter(el=>{
     const cs=getComputedStyle(el);
     if(cs.display==='none'||cs.visibility!=='visible'||Number(cs.opacity)<=0.05)return false;
     const r=el.getBoundingClientRect();
     return r.width>=40&&r.height>=16;
    });
    const probeHits=()=>{
     const found=[];
     for(const bar of bars){
      const br=bar.getBoundingClientRect();
      if(br.height<20||br.bottom<=0||br.top>=innerHeight)continue;
      for(const t of targets){
       if(bar.contains(t)||t.contains(bar))continue;
       const tr=t.getBoundingClientRect();
       const ox=Math.min(br.right,tr.right)-Math.max(br.left,tr.left);
       const oy=Math.min(br.bottom,tr.bottom)-Math.max(br.top,tr.top);
       if(ox>=40&&oy>=12){
        found.push({bar:(bar.id||bar.className||bar.tagName).toString().slice(0,48),target:(t.id||t.tagName).toString().slice(0,48),overlapPx:[Math.round(ox),Math.round(oy)]});
        if(found.length>=5)return found;
       }
      }
     }
     return found;
    };
    const origY=window.scrollY;
    let hits=probeHits();
    if(!hits.length&&root.scrollHeight>innerHeight+200){
     const midTarget=targets.find(t=>{
      const absTop=t.getBoundingClientRect().top+origY;
      return absTop>280&&t.getBoundingClientRect().height>=80;
     })||targets.find(t=>t.getBoundingClientRect().top+origY>280);
     if(midTarget){
      const targetY=Math.max(0,Math.round(midTarget.getBoundingClientRect().top+origY-16));
      window.scrollTo(0,targetY);
      hits=probeHits();
      window.scrollTo(0,origY);
     }
    }
    return hits;
   });
   if(stickyHits.length){
    warnings.push({kind:'sticky-occlusion',count:stickyHits.length,samples:stickyHits,message:'Visible position:sticky/fixed bar overlaps charts, headings, or controls during scroll/export; prefer a non-sticky inline status strip or compact corner inspector that stays clear of full-page screenshots.'});
   }

   const layoutComparison=layoutFingerprint?compareLayoutHistory(vp,layoutFingerprint,history):null;
   if(layoutComparison?.matches.length){
    warnings.push({kind:'layout-similarity',matches:layoutComparison.matches,message:'The initial layout resembles past reports at this viewport. Review whether the repeated composition serves the reader’s task.'});
   }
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
    ...(layoutComparison && {layoutFingerprint,layoutComparison:{compared:layoutComparison.compared}}),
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
  sha256,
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
  if(vp.layoutComparison)lines.push(`    LAYOUT HISTORY: ${vp.layoutComparison.compared} reports compared`);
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
   console.log('Usage: node scripts/check-report.mjs <report.html> [--out <dir>] [--layout-history <qa-dir> | --no-layout-history] [--layout-history-limit <n>] [--viewports desktop=1440x900,mobile=390x844] [--allow-network] [--strict-contrast] [--no-tabs] [--json]');
   process.exit(opts.help?0:1);
  }
  const localHistory=opts.layoutHistory===undefined?await configuredLayoutHistory():null;
  const report=await checkReport(opts.file,{...opts,layoutHistory:opts.layoutHistory??localHistory});
  if(localHistory&&report.status==='pass'){
   await archiveLayoutFingerprint(localHistory,report).catch(error=>console.warn('Layout history could not be saved:',error.message));
  }
  console.log(opts.json?JSON.stringify(report,null,2):formatSummary(report));
  if(report.status!=='pass')process.exitCode=1;
 }catch(e){
  console.error('check-report error:',e.message);
  process.exitCode=1;
 }
}
