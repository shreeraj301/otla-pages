// Otla Pages motion options: shared drawing and timing helpers
const C={paper:'#f7f3ec',raised:'#fbf7ef',ink:'#2e2a26',inkSoft:'#5a534b',inkFaint:'#675f55',pencil:'#c9c0b3',lamp:'#a86a22',terra:'#a4543a',terraDeep:'#7a3a20',jasmine:'#5f6f4c',mitti:'#82674f',mittiDeep:'#6b4a2e',dusk:'#76627a',wash:'#e9c77a',moss:'#3f6b4a',olive:'#55613a',clay:'#9a4b45',slate:'#5f6f7a',page:'#efe0bf',parch:'#ead3a0',parchLight:'#f1e2bd'};
const NS='http://www.w3.org/2000/svg';
let _s=11;function rnd(){_s=(_s*16807)%2147483647;return _s/2147483647}function jit(a){return (rnd()-.5)*2*a}
function S(tag,at={},p){const e=document.createElementNS(NS,tag);for(const k in at)e.setAttribute(k,at[k]);if(p)p.appendChild(e);return e}
function H(tag,css={},p,html){const e=document.createElement(tag);Object.assign(e.style,css);if(html)e.innerHTML=html;if(p)p.appendChild(e);return e}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const A=(el,kf,o)=>el.animate(kf,Object.assign({fill:'forwards'},o)).finished;
const ease={io:t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,out:t=>1-Math.pow(1-t,3),lin:t=>t,sm:t=>t*t*t*(t*(t*6-15)+10)};
function tween(d,e,fn){return new Promise(r=>{const t0=performance.now();const f=n=>{const t=Math.min(1,(n-t0)/d);fn(e(t),t);t<1?requestAnimationFrame(f):r()};requestAnimationFrame(f)})}
const mid=(a,b)=>`${((a[0]+b[0])/2).toFixed(2)},${((a[1]+b[1])/2).toFixed(2)}`;
function smooth(P,closed=true){if(!closed){let d=`M${P[0]}`;for(let i=1;i<P.length-1;i++)d+=` Q${P[i]} ${mid(P[i],P[i+1])}`;return d+` L${P[P.length-1]}`}
 let d=`M${mid(P[P.length-1],P[0])}`;for(let i=0;i<P.length;i++)d+=` Q${P[i].map(v=>v.toFixed(2))} ${mid(P[i],P[(i+1)%P.length])}`;return d+'Z'}
// wobbly rect; amps = [top,right,bottom,left]
function wobRect(x,y,w,h,amps=[1.4,1.4,1.4,1.4],step=22){const P=[];const ed=(x0,y0,x1,y1,a,st)=>{const L=Math.hypot(x1-x0,y1-y0),n=Math.max(2,Math.round(L/st));for(let i=0;i<n;i++){const t=i/n;P.push([x0+(x1-x0)*t+jit(a*.4),y0+(y1-y0)*t+jit(a)])}};
 const st=a=>a>3?7:step;
 // jitter mostly perpendicular
 const edV=(x0,y0,x1,y1,a)=>{const L=Math.abs(y1-y0),n=Math.max(2,Math.round(L/st(a)));for(let i=0;i<n;i++){const t=i/n;P.push([x0+jit(a),y0+(y1-y0)*t+jit(.4)])}};
 ed(x,y,x+w,y,amps[0],st(amps[0]));edV(x+w,y,x+w,y+h,amps[1]);ed(x+w,y+h,x,y+h,amps[2],st(amps[2]));edV(x,y+h,x,y,amps[3]);return smooth(P)}
function scrib(x,y,w,amp=2.1,wl=8){const P=[];let i=0;for(let xx=0;xx<=w;xx+=wl/2,i++)P.push([x+xx+jit(.6),y+(i%2?-amp:amp)+jit(.7)]);return smooth(P,false)}
function setup(code,name){document.body.style.cssText='margin:0;background:'+C.paper+';overflow:hidden';
 const st=H('div',{position:'relative',width:'1280px',height:'800px',overflow:'hidden',background:C.paper,fontFamily:"'EB Garamond',serif"},document.body);st.id='stage';
 st.insertAdjacentHTML('beforeend',`<svg width="0" height="0" style="position:absolute"><defs>
 <filter id="rough" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.045" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="wet" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency="0.022" numOctaves="3" seed="9"/><feDisplacementMap in="SourceGraphic" scale="7" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="0.8"/></filter>
 <filter id="bleed" x="-40%" y="-40%" width="180%" height="180%"><feTurbulence type="fractalNoise" baseFrequency="0.03" numOctaves="3" seed="2"/><feDisplacementMap in="SourceGraphic" scale="16" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation="3"/></filter>
 <filter id="trough" x="-2%" y="-10%" width="104%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="6"/><feDisplacementMap in="SourceGraphic" scale="1.1" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="rough2" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="13"/><feDisplacementMap in="SourceGraphic" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter>
 <filter id="rwash" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".012" numOctaves="2" seed="7" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .80  0 0 0 0 .66  0 0 0 0 .38  0 0 0 .9 -.32" result="b"/><feComposite in="b" in2="SourceGraphic" operator="in"/></filter>
 <filter id="rgrain"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="1" seed="3" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .09 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
 <filter id="rpool"><feGaussianBlur stdDeviation="6"/></filter>
 <filter id="grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="5"/><feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0.07 0"/></filter>
 </defs></svg>`);
 const g=S('svg',{width:1280,height:800,style:'position:absolute;left:0;top:0;pointer-events:none;z-index:900'},st);S('rect',{width:1280,height:800,filter:'url(#grain)'},g);
 const lb=H('div',{position:'absolute',left:'40px',top:'30px',zIndex:950,fontFamily:"'Inter','Noto Sans',sans-serif",fontSize:'13px',letterSpacing:'.14em',textTransform:'uppercase',color:C.lamp,fontWeight:600},st,`${code} &middot; ${name}`);
 window.stage=st;return st}
function inkPath(svg,d,o={}){return S('path',Object.assign({d,fill:'none',stroke:C.ink,'stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round',filter:'url(#rough)'},o),svg)}
function washPath(svg,d,col,op=.38,o={}){return S('path',Object.assign({d,fill:col,'fill-opacity':op,stroke:'none',filter:'url(#wet)'},o),svg)}
// ---------- cursor
const cur={x:0,y:0,el:null};
function initCursor(x=1320,y=860){cur.el=H('div',{position:'absolute',left:0,top:0,width:'24px',height:'28px',zIndex:999,pointerEvents:'none'},stage,`<svg width="24" height="28" viewBox="0 0 24 28" style="overflow:visible"><path d="M3 2 L3.4 21 L8 16.6 L11.6 24.6 L15 23.1 L11.6 15.4 L18 15.1 Z" fill="${C.raised}" stroke="${C.ink}" stroke-width="1.6" stroke-linejoin="round"/></svg>`);cur.x=x;cur.y=y;place()}
function place(s=1){cur.el.style.transform=`translate(${cur.x-3}px,${cur.y-2}px) scale(${s})`}
async function moveTo(x,y,d=800,onf){const x0=cur.x,y0=cur.y;await tween(d,ease.io,p=>{cur.x=x0+(x-x0)*p;cur.y=y0+(y-y0)*p;place();onf&&onf()})}
async function click(){const r=H('div',{position:'absolute',left:cur.x-14+'px',top:cur.y-14+'px',width:'28px',height:'28px',borderRadius:'50%',border:`1.5px solid ${C.lamp}`,zIndex:998,pointerEvents:'none'},stage);
 A(r,[{transform:'scale(.3)',opacity:.9},{transform:'scale(1.5)',opacity:0}],{duration:420,easing:'ease-out'}).then(()=>r.remove());
 await tween(90,ease.out,p=>place(1-.14*p));await tween(120,ease.out,p=>place(.86+.14*p))}
// ---------- paper parts
function pageArt(w,h,o={}){const s=S('svg',{width:w,height:h,viewBox:`0 0 ${w} ${h}`,style:'position:absolute;left:0;top:0;overflow:visible'});
 const d=wobRect(3,3,w-6,h-6,[1.2,1.2,1.2,1.2]);S('path',{d,fill:o.fill||C.page},s);inkPath(s,d);
 const top=o.top||58;let y=top;const blocks=o.blocks||[6,5,6];
 if(o.title){const ls=[].concat(o.title);ls.forEach((l,i)=>{const t=S('text',{x:34,y:top+i*(o.tsize||24)*1.2,fill:C.ink,'font-size':o.tsize||24,'font-family':'EB Garamond'},s);t.textContent=l});y+=ls.length*(o.tsize||24)*1.2+12}
 for(const n of blocks){for(let i=0;i<n&&y<h-40;i++){const ww=(i==n-1?.55:.92)*(w-68);inkPath(s,scrib(34,y,ww),{stroke:C.inkSoft,'stroke-width':1.15});y+=19}y+=22}
 if(o.num){const t=S('text',{x:o.side=='l'?30:w-40,y:h-22,fill:C.inkFaint,'font-size':13,'font-family':'EB Garamond'},s);t.textContent=o.num}
 return s}
function coverArt(w,h,col,title){const s=S('svg',{width:w,height:h,viewBox:`0 0 ${w} ${h}`,preserveAspectRatio:'none',style:'position:absolute;left:0;top:0;overflow:visible'});
 const d=wobRect(2,2,w-4,h-4);S('path',{d,fill:C.page},s);washPath(s,d,col,.82);inkPath(s,d);inkPath(s,wobRect(22,22,w-44,h-44,[1,1,1,1]),{'stroke-width':1.1,opacity:.7});
 const t=S('text',{x:w/2,y:h*.36,'text-anchor':'middle',fill:C.raised,'font-size':30,'font-family':'EB Garamond'},s);t.textContent=title;
 inkPath(s,scrib(w/2-40,h*.36+26,80,1.6),{stroke:C.raised,'stroke-width':1.2});return s}
function spineArt(w,h,col){const s=S('svg',{width:w,height:h,viewBox:`0 0 ${w} ${h}`,preserveAspectRatio:'none',style:'position:absolute;left:0;top:0;overflow:visible'});
 const d=wobRect(1.5,1.5,w-3,h-3,[1,1,1,1],30);S('path',{d,fill:C.page},s);washPath(s,d,col,.8);inkPath(s,d);
 inkPath(s,`M${4} ${h*.18} Q${w/2} ${h*.18+jit(2)} ${w-4} ${h*.18}`,{'stroke-width':1.1});inkPath(s,`M${4} ${h*.8} Q${w/2} ${h*.8+jit(2)} ${w-4} ${h*.8}`,{'stroke-width':1.1});
 inkPath(s,`M${w/2} ${h*.3} L${w/2+jit(1)} ${h*.62}`,{stroke:C.raised,'stroke-width':1.4});return s}
// ---------- shelf
function shelf(sy=560){const root=H('div',{position:'absolute',left:0,top:0,width:'1280px',height:'800px'},stage);
 const ps=S('svg',{width:1280,height:800,style:'position:absolute;left:0;top:0;overflow:visible'},root);
 const pd=wobRect(150,sy,980,16,[1.2,1,1.2,1],40);washPath(ps,pd,C.mitti,.45);inkPath(ps,pd,{'stroke-width':1.8});
 inkPath(ps,`M190 ${sy+16} L196 ${sy+70}`,{'stroke-width':1.5});inkPath(ps,`M1090 ${sy+16} L1084 ${sy+70}`,{'stroke-width':1.5});
 const cols=[C.jasmine,C.mitti,C.dusk,C.slate,C.terra,C.olive,C.clay,C.moss,C.mitti,C.dusk,C.jasmine];
 const books=[];let x=250;
 cols.forEach((c,i)=>{const w=[44,52,40,48,58,42,50,46,40,54,44][i],h=[200,232,186,214,244,196,222,204,190,228,200][i];
  const el=H('div',{position:'absolute',left:x+'px',top:sy-h+'px',width:w+'px',height:h+'px',transformOrigin:'50% 100%'},root);
  const glow=H('div',{position:'absolute',left:-60+'px',top:h-40+'px',width:w+120+'px',height:'70px',background:`radial-gradient(closest-side,${C.wash},transparent)`,opacity:0},el);
  el.appendChild(spineArt(w,h,c));books.push({el,glow,x,y:sy-h,w,h,color:c});x+=w+8+(i==3?14:0)});
 return {root,books,ps}}
// ---------- open book
function makeBook(parent,pw,ph,cx,cy,col,title,L,R){const root=H('div',{position:'absolute',left:cx-pw+'px',top:cy-ph/2+'px',width:2*pw+'px',height:ph+'px',perspective:'2600px'},parent);
 const shadow=H('div',{position:'absolute',left:'0',top:ph-6+'px',width:2*pw+'px',height:'26px',background:'radial-gradient(closest-side,rgba(46,42,38,.18),transparent)'},root);
 const right=H('div',{position:'absolute',left:pw+'px',top:0,width:pw+'px',height:ph+'px'},root);right.appendChild(pageArt(pw,ph,R||{title:'',blocks:[7,6,6],num:'7',side:'r'}));
 const cover=H('div',{position:'absolute',left:pw+'px',top:0,width:pw+'px',height:ph+'px',transformOrigin:'0 50%',transformStyle:'preserve-3d'},root);
 const front=H('div',{position:'absolute',inset:0,backfaceVisibility:'hidden'},cover);front.appendChild(coverArt(pw,ph,col,title));
 const back=H('div',{position:'absolute',inset:0,backfaceVisibility:'hidden',transform:'rotateY(180deg)'},cover);back.appendChild(pageArt(pw,ph,L||{title:'Chai at Dusk',blocks:[5,6,4],num:'6',side:'l'}));
 return {root,right,cover,front,back,pw,ph}}
function scribX(sz,seedv){_s=seedv||23;const pts=(x0,y0,x1,y1)=>{const P=[];const n=12;for(let i=0;i<=n;i++){const t=i/n;const px=-(y1-y0),py=(x1-x0),l=Math.hypot(px,py);const o=(i%2?1:-1)*2.2*(i>0&&i<n?1:0);P.push([x0+(x1-x0)*t+px/l*o+jit(.5),y0+(y1-y0)*t+py/l*o+jit(.5)])}return smooth(P,false)};
 const m=sz*.24,M=sz-m;return [pts(m,m,M,M),pts(M,m+1,m+1,M)]}
function makeCross(parent,x,y,sz=44){const el=H('div',{position:'absolute',left:x+'px',top:y+'px',width:sz+'px',height:sz+'px'},parent);
 const s=S('svg',{width:sz,height:sz,viewBox:`0 0 ${sz} ${sz}`,style:'overflow:visible'},el);const ring=S('path',{d:wobRect(3,3,sz-6,sz-6,[1.4,1.4,1.4,1.4],10),fill:C.wash,'fill-opacity':0,stroke:'none',filter:'url(#wet)'},s);
 const ds=scribX(sz);const faint=ds.map(d=>inkPath(s,d,{stroke:C.inkFaint,'stroke-width':1.5,opacity:.4}));
 const full=ds.map(d=>inkPath(s,d,{stroke:C.ink,'stroke-width':2.3,pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':1}));
 return {el,s,faint,full,ring,
  async inkIn(per=170){for(const p of full)await A(p,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:per,easing:'cubic-bezier(.3,.6,.3,1)'})},
  async inkOut(d=200){await Promise.all(full.map(p=>A(p,[{opacity:1},{opacity:0}],{duration:d}))) ; full.forEach(p=>{p.getAnimations().forEach(a=>a.cancel());p.style.opacity=''})}}}
// ---------- trinkets
function trinket(parent,name,x,y,sz,o={}){const el=H('div',{position:'absolute',left:x+'px',top:y+'px',width:sz+'px',height:sz+'px'},parent,TRK[name]);
 const svg=el.querySelector('svg');svg.setAttribute('width',sz);svg.setAttribute('height',sz);svg.style.overflow='visible';svg.style.color=C.ink;
 const ink=[...svg.querySelectorAll('g.ink path')],fill=svg.querySelector('g.fill');ink.forEach(p=>{p.setAttribute('pathLength',1);p.style.strokeDasharray=1;p.style.strokeDashoffset=o.hidden?1:0});
 if(o.hidden||o.nofill)fill.style.opacity=0;return {el,svg,ink,fill,x,y,sz,
  async draw(d=1000){await Promise.all(ink.map(p=>A(p,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:d,easing:'cubic-bezier(.45,.1,.3,1)'})))},
  async colour(d=500,to=1){await A(fill,[{opacity:getComputedStyle(fill).opacity},{opacity:to}],{duration:d,easing:'ease-out'})}}}
// ---------- parchment parts
function rollSVG(w,dia){const s=S('svg',{width:w+30,height:dia+10,viewBox:`-15 -5 ${w+30} ${dia+10}`,style:'position:absolute;overflow:visible'});
 const d=`M6 0 L${w-6} 0 Q${w} ${dia/2} ${w-6} ${dia} L6 ${dia} Q0 ${dia/2} 6 0Z`;S('path',{d,fill:C.parch},s);washPath(s,d,C.wash,.55);
 const wraps=Math.max(1,Math.round(dia/9));for(let i=1;i<=wraps;i++){const yy=dia*i/(wraps+1);inkPath(s,`M14 ${yy} Q${w/2} ${yy+jit(1.5)} ${w-14} ${yy}`,{'stroke-width':.9,opacity:.45})}
 inkPath(s,d);for(const ex of [-6,w-6]){const e=`M${ex} ${dia*.08} Q${ex-6} ${dia/2} ${ex} ${dia*.92} L${ex+12} ${dia*.92} Q${ex+18} ${dia/2} ${ex+12} ${dia*.08}Z`;washPath(s,e,C.lamp,.55);inkPath(s,e,{'stroke-width':1.4})}return s}
function sheetSVG(w,h){const s=S('svg',{width:w,height:h,viewBox:`0 0 ${w} ${h}`,style:'position:absolute;left:0;top:0;overflow:visible'});const d=wobRect(0,0,w,h,[1,3.4,1,3.4]);S('path',{d,fill:C.parch},s);washPath(s,d,C.wash,.25);inkPath(s,d);return s}
function backTab(parent,x,y,w=96,h=120){const el=H('div',{position:'absolute',left:x+'px',top:y+'px',width:w+'px',height:h+'px',transformOrigin:'50% 0'},parent);
 const s=S('svg',{width:w,height:h,viewBox:`0 0 ${w} ${h}`,style:'overflow:visible'},el);_s=77;
 const P=[[0,0],[w,0],[w+jit(1),h*.5],[w+jit(1),h*.82]];for(let i=0;i<=10;i++)P.push([w-(w*i/10),h*.86+(i%2?8:-4)+jit(4)]);P.push([jit(1),h*.5]);
 const d=smooth(P);const bleed=S('path',{d,fill:C.terra,'fill-opacity':.5,filter:'url(#bleed)',opacity:0},s);S('path',{d,fill:C.parchLight},s);
 const wash=washPath(s,d,C.terra,.38);const ink=inkPath(s,d,{pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':0});
 const t=S('text',{x:w/2,y:h*.36,'text-anchor':'middle',fill:C.terraDeep,'font-size':22,'font-family':'Kalam'},s);t.textContent='back';
 const arr=inkPath(s,`M${w*.78} ${h*.6} Q${w*.5} ${h*.6+jit(2)} ${w*.22} ${h*.6} M${w*.22} ${h*.6} L${w*.36} ${h*.5} M${w*.22} ${h*.6} L${w*.36} ${h*.7}`,{stroke:C.terraDeep,'stroke-width':2,pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':0});
 return {el,s,wash,ink,arr,bleed}}
async function finish(){await sleep(350);window.__done=true}

// R2 rougher: double-pass wobbly ink (second pass a fresh lighter wobble) and a painted paper fill (wash, pooled edge, grain)
function ink2(svg,dfn,o={}){const a=inkPath(svg,dfn(),Object.assign({'stroke-width':1.8},o));const b=inkPath(svg,dfn(),Object.assign({'stroke-width':1.05,opacity:.5,filter:'url(#rough2)'},o));return [a,b]}
function roughFill(svg,d,fill){S('path',{d,fill},svg);S('path',{d,fill:'#fff',filter:'url(#rwash)',opacity:.38},svg);S('path',{d,fill:'none',stroke:'rgba(176,138,80,.16)','stroke-width':10,filter:'url(#rpool)'},svg);S('path',{d,fill:'#fff',filter:'url(#rgrain)'},svg)}
