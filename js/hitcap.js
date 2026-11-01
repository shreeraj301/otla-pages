// QA fix batch: no tap box may reach into a neighbour. every control's invisible 44px box (its ::after) is trimmed,
// side by side, to half the gap between the two controls' visible shapes, and kept off sliders and progress bars.
// layered controls (writing cards, guestbook notes) overlap by design and are left to their z order.
(function(){
 const SEL='.lnk,.ctl,.sound-toggle,.hit,.hit44';
 const OBST='button,a[href],input,textarea,select,[role=button],[role=slider],[role=link],[role=progressbar],[role=scrollbar],.idxlink,'+SEL;
 const VARS=['--hct','--hcr','--hcb','--hcl'];
 const vis=e=>{if(e.closest('[inert]'))return false;const cs=getComputedStyle(e);if(cs.display=='none'||cs.visibility=='hidden')return false;if(cs.pointerEvents=='none'&&!e.matches('[role=slider],[role=progressbar],[role=scrollbar]'))return false;const r=e.getBoundingClientRect();return r.width>0&&r.height>0};
 const layered=e=>e.matches('.card,.note')||!!e.closest('.card,.note');
 function box(e,cs,V){const sc=e.offsetWidth?V.width/e.offsetWidth:(APP.scale||1);const L=parseFloat(cs.left),T=parseFloat(cs.top),W=parseFloat(cs.width),H=parseFloat(cs.height);if([L,T,W,H].some(isNaN))return null;
  let tx=0,ty=0;if(cs.transform&&cs.transform!='none'){const m=new DOMMatrix(cs.transform);tx=m.e;ty=m.f}const ox=V.left+e.clientLeft*sc,oy=V.top+e.clientTop*sc,l=ox+(L+tx)*sc,t=oy+(T+ty)*sc;return {l,t,r:l+W*sc,b:t+H*sc,sc}}
 function run(){if(!document.body)return;const hs=[...document.querySelectorAll(SEL)];hs.forEach(e=>VARS.forEach(v=>e.style.removeProperty(v)));
  const obs=[...document.querySelectorAll(OBST)].filter(vis);const core=new Map(obs.map(e=>[e,e.getBoundingClientRect()]));
  const st=document.getElementById('stage');const lim=st?st.getBoundingClientRect():{left:0,top:0,right:innerWidth,bottom:innerHeight};
  const Lm=Math.max(0,lim.left),Tm=Math.max(0,lim.top),Rm=Math.min(innerWidth,lim.right),Bm=Math.min(innerHeight,lim.bottom);
  // every control's reach (its own box plus its unclipped tap box), so two tap boxes that only meet each other are split too
  const reach=new Map();for(const [o,O] of core){let R={left:O.left,top:O.top,right:O.right,bottom:O.bottom};const c=getComputedStyle(o,'::after');if(c.content&&c.content!='none'&&c.display!='none'&&c.position=='absolute'){const q=box(o,c,O);if(q)R={left:Math.min(R.left,q.l),top:Math.min(R.top,q.t),right:Math.max(R.right,q.r),bottom:Math.max(R.bottom,q.b)}}reach.set(o,R)}
  for(const e of hs){const V=core.get(e);if(!V)continue;const cs=getComputedStyle(e,'::after');if(!cs.content||cs.content=='none'||cs.display=='none'||cs.position!='absolute')continue;
   const P=box(e,cs,V);if(!P)continue;let {l,t,r,b}=P;l=Math.max(l,Math.min(V.left,Lm));t=Math.max(t,Math.min(V.top,Tm));r=Math.min(r,Math.max(V.right,Rm));b=Math.min(b,Math.max(V.bottom,Bm));
   const lay=layered(e);
   for(const [o,O] of core){if(o===e||o.contains(e)||e.contains(o))continue;if(lay&&layered(o))continue;{const X=reach.get(o);if(!(l<X.right&&r>X.left&&t<X.bottom&&b>X.top))continue}
    const E=1,right=V.right<=O.left+E,left=O.right<=V.left+E,below=V.bottom<=O.top+E,above=O.bottom<=V.top+E;
    if(!right&&!left&&!below&&!above)continue;// the visible shapes themselves overlap: nothing a tap box can fix
    const dx=right?O.left-V.right:left?V.left-O.right:-1e9,dy=below?O.top-V.bottom:above?V.top-O.bottom:-1e9;
    if(dx>=dy){if(right)r=Math.min(r,(V.right+O.left)/2);else l=Math.max(l,(O.right+V.left)/2)}
    else{if(below)b=Math.min(b,(V.bottom+O.top)/2);else t=Math.max(t,(O.bottom+V.top)/2)}}
   const k=P.sc||1,c=[(t-P.t)/k,(P.r-r)/k,(P.b-b)/k,(l-P.l)/k];if(c.some(x=>x>.05))c.forEach((x,i)=>e.style.setProperty(VARS[i],Math.max(0,x).toFixed(2)+'px'))}}
 let q=0,t1=0,t2=0;const soon=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;run()});clearTimeout(t1);clearTimeout(t2);t1=setTimeout(run,450);t2=setTimeout(run,1300)};
 window.hitcap=soon;soon.now=run;
 const hook=()=>{if(typeof APP=='undefined'||!APP.fits||!document.getElementById('stage'))return setTimeout(hook,60);APP.fits.add(()=>{soon();return true});
  new MutationObserver(soon).observe(document.getElementById('stage'),{childList:true,subtree:true});addEventListener('resize',soon);addEventListener('popstate',soon);document.fonts&&document.fonts.ready.then(soon);soon()};hook()})();
