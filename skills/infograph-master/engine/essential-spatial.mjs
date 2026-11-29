// Browser-context function: no closure imports or authored JavaScript execution.
// Default containment stays strict. Scroll is allowed only by an explicit contract.
export function inspectEssential(el, spatial = null) {
 const tol=2,r=el.getBoundingClientRect(),cs=getComputedStyle(el),issues=[];
 if(!el.getClientRects().length||r.width<=0||r.height<=0||cs.visibility!=='visible'||Number(cs.opacity)===0)issues.push('not-visible');
 let scroll=null;
 const outside=r.left< -tol||r.right>innerWidth+tol;
 if(spatial?.mode==='scroll-x'){
  let matches=[];try{matches=[...document.querySelectorAll(spatial.containerSelector)]}catch{}
  const p=matches.length===1?matches[0]:null;
  if(!p||p===el||!p.contains(el)||p===document.body||p===document.documentElement){issues.push('scroll-container-binding-invalid');}
  else{
   const s=getComputedStyle(p),b=p.getBoundingClientRect(),l=b.left+p.clientLeft,rr=l+p.clientWidth;
   const original=p.scrollLeft,max=Math.max(0,p.scrollWidth-p.clientWidth);
   const visible=p.getClientRects().length>0&&b.width>0&&b.height>0&&s.visibility==='visible'&&Number(s.opacity)>0;
   const bounded=visible&&b.left>=-tol&&b.right<=innerWidth+tol&&p.clientWidth>0;
   const allowed=['auto','scroll'].includes(s.overflowX);
   let leftReach=false,rightReach=false,positions=[];
   try{
    for(const x of [original,-max,max]){
     p.scrollTo({left:x,behavior:'instant'});
     const t=el.getBoundingClientRect();positions.push(p.scrollLeft);
     leftReach ||= t.left>=l-tol&&t.left<=rr+tol;
     rightReach ||= t.right>=l-tol&&t.right<=rr+tol;
    }
   }finally{p.scrollTo({left:original,behavior:'instant'});}
   const moved=max<=tol||Math.max(...positions)-Math.min(...positions)>=max-tol;
   let wrapperClipped=false,intermediateClipped=false;
   for(let a=el.parentElement;a&&a!==p;a=a.parentElement){
    const st=getComputedStyle(a),q=a.getBoundingClientRect();
    if(['hidden','clip','auto','scroll'].includes(st.overflowX)&&(r.left<q.left-tol||r.right>q.right+tol))intermediateClipped=true;
   }
   for(let a=p.parentElement;a&&a!==document.body&&a!==document.documentElement;a=a.parentElement){
    const st=getComputedStyle(a),q=a.getBoundingClientRect();
    if(['hidden','clip','auto','scroll'].includes(st.overflowX)&&(b.left<q.left-tol||b.right>q.right+tol))wrapperClipped=true;
   }
   scroll={bounded,allowed,leftReach,rightReach,moved,wrapperClipped,intermediateClipped,maxScroll:max,positions,restored:Math.abs(p.scrollLeft-original)<=tol};
   if(!bounded||!allowed||!leftReach||!rightReach||!moved||wrapperClipped||intermediateClipped||!scroll.restored)issues.push('scroll-container-unreachable');
  }
 }
 if(outside&&(!scroll||issues.length))issues.push('outside-horizontal-viewport');
 for(let p=el.parentElement;p&&p!==document.body&&p!==document.documentElement;p=p.parentElement){
  const s=getComputedStyle(p),b=p.getBoundingClientRect();
  if(s.display==='none'||s.visibility==='hidden'||Number(s.opacity)===0)issues.push('hidden-ancestor');
  if(['hidden','clip'].includes(s.overflowX)&&(r.left<b.left-tol||r.right>b.right+tol))issues.push('clipped-x');
  if(['hidden','clip'].includes(s.overflowY)&&(r.top<b.top-tol||r.bottom>b.bottom+tol))issues.push('clipped-y');
 }
 return {issues:[...new Set(issues)],text:String(el.innerText??el.textContent??'').slice(0,4000),bounds:[r.x,r.y,r.width,r.height],...(scroll?{scroll}: {})};
}
