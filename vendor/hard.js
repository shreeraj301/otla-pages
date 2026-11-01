// Hardbound spread: boards, stacked page edges, curved pages into a bound gutter, headband
let _gid=0;
function hardPage(w,h,side,o={}){const s=S('svg',{width:w,height:h,viewBox:`0 0 ${w} ${h}`,style:'position:absolute;left:0;top:0;overflow:visible'});const id='g'+(++_gid);
 const r=side=='r';const gx=r?0:w,ox=r?w:0;// gutter x, outer x
 const d=`M${gx} 7 Q${r?w*.22:w*.78} -1 ${ox} 0 L${ox} ${h} Q${r?w*.22:w*.78} ${h+1} ${gx} ${h-5} Z`;
 const df=S('defs',{},s);const lg=S('linearGradient',{id,x1:r?0:1,x2:r?1:0,y1:0,y2:0},df);
 [[0,'rgba(46,42,38,.34)'],[.06,'rgba(46,42,38,.14)'],[.2,'rgba(46,42,38,.03)'],[.3,'rgba(46,42,38,0)'],[.93,'rgba(46,42,38,0)'],[1,'rgba(46,42,38,.05)']].forEach(([of,c])=>S('stop',{offset:of,'stop-color':c},lg));
 S('path',{d,fill:C.page},s);if(window.ROUGH)roughPage(s,d,w,h,r,id);else S('path',{d,fill:`url(#${id})`},s);inkPath(s,d,{'stroke-width':1.3});if(window.ROUGH)inkPath(s,wobRect(-1,-1,w+2,h+2,[1.2,1.2,1.2,1.2],26),{'stroke-width':.9,opacity:.35});
 const x0=r?44:30,top=o.top||56;let y=top;if(o.title){const t=S('text',{x:x0,y,fill:C.ink,'font-size':24,'font-family':'EB Garamond'},s);t.textContent=o.title;y+=36}
 for(const n of (o.blocks||[6,5,6])){for(let i=0;i<n&&y<h-44;i++){inkPath(s,scrib(x0,y+(i==0?0:0),(i==n-1?.55:.9)*(w-76)),{stroke:C.inkSoft,'stroke-width':1.15});y+=19}y+=22}
 if(o.num){const t=S('text',{x:r?w-34:26,y:h-20,fill:C.inkFaint,'font-size':13,'font-family':'EB Garamond'},s);t.textContent=o.num}return s}
function stackSVG(w,h,side,thick){const s=S('svg',{width:w+thick+4,height:h+6,style:`position:absolute;top:0;${side=='r'?'left:0':'right:0'};overflow:visible`});const n=Math.max(2,Math.round(thick/2));
 for(let i=n;i>=1;i--){const off=i*thick/n;const x=side=='r'?0:thick+4-off,ww=w+off;const d=wobRect(side=='r'?0:x,off*.35,ww,h,[.5,.5,.5,.5],40);S('path',{d,fill:i%2?'#e6d3a8':C.page},s);inkPath(s,d,{'stroke-width':.8,opacity:.55})}return s}
function hardSpread(parent,pw,ph,cx,top,col,read=.3){const B=16;const sp=H('div',{position:'absolute',left:cx+'px',top:top+'px',width:0,height:0,perspective:'2600px'},parent);
 H('div',{position:'absolute',left:-pw-B-10+'px',top:ph+B-10+'px',width:2*(pw+B+10)+'px',height:'34px',background:'radial-gradient(closest-side,rgba(46,42,38,.22),transparent)'},sp);
 const board=(side)=>{const e=H('div',{position:'absolute',left:(side=='l'?-pw-B:0)+'px',top:-B+'px',width:pw+B+'px',height:ph+2*B+'px'},sp);const s=S('svg',{width:pw+B,height:ph+2*B,style:'overflow:visible;position:absolute'},e);_s=side=='l'?71:72;const d=wobRect(0,0,pw+B,ph+2*B,[1,1,1,1],30);S('path',{d,fill:C.page},s);washPath(s,d,col,.85);if(window.ROUGH)roughBoard(s,pw+B,ph+2*B);inkPath(s,d);if(window.ROUGH)inkPath(s,wobRect(-2,-2,pw+B+4,ph+2*B+4,[1.3,1.3,1.3,1.3],24),{'stroke-width':1.1,opacity:.5});return e};
 const bL=board('l'),bR=board('r');
 const stk=(side,t)=>{const e=H('div',{position:'absolute',left:(side=='l'?-pw-t-4:0)+'px',top:'2px',width:pw+t+4+'px',height:ph+'px'},sp);_s=side=='l'?5:6;e.appendChild(stackSVG(pw,ph,side,t));return e};
 let sL=stk('l',3+10*read),sR=stk('r',3+10*(1-read));
 const L=H('div',{position:'absolute',left:-pw+'px',top:0,width:pw+'px',height:ph+'px',zIndex:2},sp),R=H('div',{position:'absolute',left:0,top:0,width:pw+'px',height:ph+'px',zIndex:2},sp);
 const hb=S('svg',{width:16,height:10,style:'position:absolute;left:-8px;top:-9px;z-index:8;overflow:visible'},sp);for(let i=0;i<4;i++)S('rect',{x:i*4,y:2,width:4,height:7,fill:i%2?C.wash:C.terra},hb);inkPath(hb,'M0 2 Q8 -1 16 2 L16 9 L0 9 Z',{'stroke-width':1.1});
 const setRead=r=>{sL.remove();sR.remove();sL=stk('l',3+10*r);sR=stk('r',3+10*(1-r));L.parentNode.insertBefore(sL,L);L.parentNode.insertBefore(sR,L)};
 return {sp,L,R,bL,bR,get sL(){return sL},get sR(){return sR},setRead,B,hb}}
// Hardbound book with a soft-fold cover (D3 style), opens from closed
const SOFT={duration:850,easing:'cubic-bezier(.45,.05,.3,1)'};
// cover opening: damped spring (about 2 percent overshoot past flat, then a soft settle), sampled into keyframes
const SPRING=(()=>{const d=1050,z=.78,w=7.2,wd=w*Math.sqrt(1-z*z),N=48,kf=[];let half=d*.5,hs=0;for(let i=0;i<=N;i++){const t=i/N*d/1000;let x=1-Math.exp(-z*w*t)*(Math.cos(wd*t)+z*w/wd*Math.sin(wd*t));if(i==N)x=1;if(!hs&&x>=.5){half=i/N*d;hs=1}kf.push({transform:`translateZ(.6px) rotateY(${(-180*x).toFixed(2)}deg)`})}return {d,kf,half}})();
function hardBook(parent,pw,ph,cx,top,col,title){const hs=hardSpread(parent,pw,ph,cx,top,col,0);const B=hs.B;
 hs.L.appendChild(hardPage(pw,ph,'l',{title,blocks:[4,5,4],num:'1'}));hs.R.appendChild(hardPage(pw,ph,'r',{blocks:[7,6,6],num:'2'}));
 const shade=H('div',{position:'absolute',inset:0,background:'linear-gradient(90deg,rgba(46,42,38,.32),rgba(46,42,38,0) 75%)',opacity:0,zIndex:3},hs.R);
 const leaf=H('div',{position:'absolute',left:0,top:-B+'px',width:pw+B+'px',height:ph+2*B+'px',transformOrigin:'0 50%',transformStyle:'preserve-3d',zIndex:9},hs.sp);
 const fr=H('div',{position:'absolute',inset:0,backfaceVisibility:'hidden'},leaf);fr.appendChild(coverArt(pw+B,ph+2*B,col,title));const dk=H('div',{position:'absolute',inset:0,background:'linear-gradient(270deg,rgba(46,42,38,.25),rgba(46,42,38,0))',opacity:0},fr);
 const bk=H('div',{position:'absolute',inset:0,backfaceVisibility:'hidden',transform:'rotateY(180deg)'},leaf);const bs=S('svg',{width:pw+B,height:ph+2*B,style:'position:absolute;overflow:visible'},bk);_s=73;const bd=wobRect(0,0,pw+B,ph+2*B,[1,1,1,1],30);S('path',{d:bd,fill:C.page},bs);washPath(bs,bd,col,.85);inkPath(bs,bd);
 const bp=H('div',{position:'absolute',left:B+'px',top:B+'px',width:pw+'px',height:ph+'px'},bk);bp.appendChild(hardPage(pw,ph,'l',{title,blocks:[4,5,4],num:'1'}));
 leaf.style.willChange='transform';[fr,bk,shade,dk].forEach(e=>e.style.willChange=e===fr||e===bk?'transform':'opacity');const showLeft=v=>{[hs.bL,hs.L,hs.sL].forEach(e=>{e.style.visibility='visible';e.style.opacity=v?1:.001})};showLeft(false);
 const rect={x:cx,y:top-B,w:pw+B,h:ph+2*B};
 return {hs,leaf,rect,
  showLeft,setBack(el){bp.innerHTML='';bp.appendChild(el)},
  async open(){const sp=SPRING;const o={duration:sp.d,easing:'linear'};A(shade,[{opacity:0},{opacity:1,offset:.3},{opacity:0,offset:.7},{opacity:0}],o);A(dk,[{opacity:0},{opacity:1,offset:.6},{opacity:1}],o);const a=leaf.animate(sp.kf,Object.assign({fill:'forwards'},o));setTimeout(()=>showLeft(true),sp.half);await a.finished;leaf.style.visibility='hidden'},
  async close(o=SOFT){leaf.style.visibility='visible';A(shade,[{opacity:0},{opacity:1,offset:.55},{opacity:0}],o);A(dk,[{opacity:1},{opacity:0}],o);const a=leaf.animate([{transform:'translateZ(.6px) rotateY(-180deg)'},{transform:'translateZ(.6px) rotateY(0deg)'}],Object.assign({fill:'forwards'},o));setTimeout(()=>showLeft(false),o.duration*.45);await a.finished}}}
// flyer between a shelf spine and the closed book rect
async function fly(st,b,R,col,title,dir,o,others,ps){const fl=H('div',{position:'absolute',left:R.x+'px',top:R.y+'px',width:R.w+'px',height:R.h+'px',transformOrigin:'0 0',zIndex:21},st);
 fl.appendChild(coverArt(R.w,R.h,col,title));const fs=spineArt(b.w,b.h,col);fs.setAttribute('width',R.w);fs.setAttribute('height',R.h);fl.appendChild(fs);
 const from=`translate(${b.x-b.w*.025-R.x}px,${b.y-20-b.h*.05-R.y}px) scale(${b.w*1.05/R.w},${b.h*1.05/R.h})`;const fwd=dir>0;
 others.forEach(x=>{const dx=(x.x<b.x?-1:1)*8;const k=[{transform:'none',opacity:1},{transform:`translateX(${dx}px)`,opacity:.2}];A(x.el,fwd?k:k.reverse(),{duration:o.duration*(fwd?.68:1),easing:o.easing})});
 const pk=[{opacity:1},{opacity:.2}];A(ps,fwd?pk:pk.reverse(),{duration:o.duration*(fwd?.68:1),easing:o.easing});
 if(fwd)A(fs,[{opacity:1},{opacity:0}],{duration:o.duration*.6,easing:'ease-in-out'});else A(fs,[{opacity:0},{opacity:1}],{duration:o.duration*.7,delay:o.duration*.3,easing:'ease-in-out'});
 const k=[{transform:from},{transform:'none'}];await A(fl,fwd?k:k.reverse(),o);return fl}

// ROUGH: subtle watercolour wash (blotchy opacity, pooling at edges), faint grain, softer uneven gutter
function roughDefs(s){if(s.querySelector('#rwash'))return;const df=S('defs',{},s);
 const f=S('filter',{id:'rwash',x:'-5%',y:'-5%',width:'110%',height:'110%'},df);S('feTurbulence',{type:'fractalNoise',baseFrequency:.012,numOctaves:2,seed:7,result:'n'},f);S('feColorMatrix',{in:'n',type:'matrix',values:'0 0 0 0 .80  0 0 0 0 .66  0 0 0 0 .38  0 0 0 .9 -.32',result:'b'},f);S('feComposite',{in:'b',in2:'SourceGraphic',operator:'in'},f);
 const g=S('filter',{id:'rgrain'},df);S('feTurbulence',{type:'fractalNoise',baseFrequency:.9,numOctaves:1,seed:3,result:'n'},g);S('feColorMatrix',{in:'n',type:'matrix',values:'0 0 0 0 .3  0 0 0 0 .25  0 0 0 0 .2  0 0 0 .09 0'},g);S('feComposite',{in2:'SourceGraphic',operator:'in'},g);
 const p=S('filter',{id:'rpool'},df);S('feGaussianBlur',{stdDeviation:6},p)}
function roughPage(s,d,w,h,r,id){roughDefs(s);const lg=s.querySelector('#'+id);[...lg.children].forEach(x=>x.remove());
 [[0,'rgba(46,42,38,.22)'],[.035,'rgba(46,42,38,.12)'],[.11,'rgba(46,42,38,.05)'],[.24,'rgba(46,42,38,0)'],[.95,'rgba(46,42,38,0)'],[1,'rgba(46,42,38,.04)']].forEach(([of,c])=>S('stop',{offset:of,'stop-color':c},lg));
 S('path',{d,fill:'#fff',filter:'url(#rwash)',opacity:.5},s);
 S('path',{d,fill:`url(#${id})`,filter:'url(#rpool)'},s);
 S('path',{d,fill:'none',stroke:'rgba(176,138,80,.16)','stroke-width':10,filter:'url(#rpool)'},s);
 S('path',{d,fill:'#fff',filter:'url(#rgrain)'},s)}
function roughBoard(s,w,h){roughDefs(s);const d=`M0 0H${w}V${h}H0Z`;
 S('path',{d,fill:'none',stroke:'rgba(80,30,14,.22)','stroke-width':12,filter:'url(#rpool)'},s);
 S('path',{d,fill:'#fff',filter:'url(#rwash)',opacity:.35,style:'mix-blend-mode:multiply'},s);S('path',{d,fill:'#fff',filter:'url(#rgrain)'},s)}
