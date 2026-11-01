// Writing room reader: C5 merged parchment scroll, margin-thread scrollbar on the RIGHT, B5 back tab TOP LEFT, E5 trinkets
const SI=t=>1-Math.pow(1-t,3.2);
// trinkets are seeded by the piece id: 3 to 5 by length, a set and order no other piece shares, spread down the right margin
function hashStr(t){let h=2166136261;for(const c of t){h^=c.codePointAt(0);h=Math.imul(h,16777619)}return h>>>0}
function rngOf(n){let a=n||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const TRK_PLAN={used:new Set(),by:{}};
function trinketPlan(id,SH,top,bot){const key=id+'|'+SH;if(TRK_PLAN.by[key])return TRK_PLAN.by[key];
 const pool=Object.keys(TRK);let salt=0,plan;
 for(;;salt++){const r=rngOf(hashStr(id)+salt*7919);let n=3+(SH>1500?1:0)+(SH>2300?1:0);
  const room=bot-top;while(n>3&&room/n<150)n--;const p=pool.slice();for(let i=p.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[p[i],p[j]]=[p[j],p[i]]}
  const names=p.slice(0,n),sig=names.join(',');if(TRK_PLAN.used.has(sig)&&salt<50)continue;TRK_PLAN.used.add(sig);
  const slot=room/n;plan=names.map((nm,i)=>{const sz=Math.round(Math.min(108,slot-14)*(.8+r()*.2));const x=Math.round(436+r()*(612-436-sz));const y=Math.round(top+i*slot+r()*Math.max(0,slot-sz-10));return{n:nm,x,y,sz,fl:r()<.5,full:r()<.7,trig:r()<.35?'near':'scroll'}});break}
 return TRK_PLAN.by[key]=plan}
async function openPiece(p,card,fromList){if(APP.busy)return;const opener=document.activeElement;APP.busy=true;APP.view='piece';chromeVisible(false,400);
 if(!navigator.onLine){APP.busy=false;if(fromList){APP.view='list'}else{APP.view='room';chromeVisible(true)}return offlinePiece(p)}
 const L=APP.layers.over;L.style.pointerEvents='auto';const root=H('div',{position:'absolute',inset:0},L);
 // unpin: the card floats to the middle and fades as the scroll unrolls
 if(!RM&&card){const r=card.getBoundingClientRect(),sr=stageRect();const g=card.cloneNode(true);g.style.position='absolute';g.style.left=(r.left-sr.left)/APP.scale+'px';g.style.top=(r.top-sr.top)/APP.scale+'px';g.style.zIndex=30;root.appendChild(g);card.style.visibility='hidden';
  await A(g,[{transform:card.style.transform},{transform:'translate('+(576-(r.left-sr.left)/APP.scale)+'px,'+(250-(r.top-sr.top)/APP.scale)+'px) rotate(0deg) scale(1.3)',opacity:1,offset:.7},{transform:'translate('+(576-(r.left-sr.left)/APP.scale)+'px,'+(250-(r.top-sr.top)/APP.scale)+'px) scale(1.4)',opacity:0}],{duration:900,easing:'cubic-bezier(.2,.72,.24,1)'});g.remove()}
 const X=330,Wd=620,TOP=74,BOT=748,VH=BOT-TOP-14;
 const sc=H('div',{left:X-40+'px',top:TOP+16+'px',width:Wd+80+'px',height:VH+'px'},root);sc.className='scroller';sc.tabIndex=0;sc.setAttribute('aria-label',p.t);root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',p.t);
 const cont=H('div',{position:'relative',left:'40px',width:Wd+'px'},sc);
 const body=H('div',{position:'relative',padding:'96px 190px 120px 70px',boxSizing:'border-box',width:Wd+'px'},cont);
 H('div',{fontFamily:"'EB Garamond',serif",fontSize:'36px',lineHeight:'42px',color:C.ink,marginBottom:'10px'},body,p.t);
 H('div',{fontFamily:'Kalam,cursive',fontSize:'18px',color:C.terraDeep,marginBottom:'34px'},body,(p.k=='essay'?'an essay':'a poem')+' by Shreeraj Narwade');
 const LK={'The Psychology of My ‘Gut Feeling’':['https://shreeraj301.substack.com/p/the-psychology-of-my-gut-feeling','https://medium.com/@shreerajnarwade301/the-psychology-of-my-gut-feeling-a3c712c2cfa1'],'What Being Understood Actually Feels Like':['https://shreeraj301.substack.com/p/what-being-understood-actually-feels','https://medium.com/@shreerajnarwade301/what-being-understood-actually-feels-like-530dddfa8e4f']}[p.t]||['https://substack.com/@shreeraj301',''];
 if(p.k=='essay'){const tz=(DATA.teasers||{})[p.t]||'';
  if(tz)(Array.isArray(tz)?tz:[tz]).forEach(t=>H('p',{fontFamily:"'EB Garamond',serif",fontSize:'21px',lineHeight:'34px',color:C.ink,margin:'0 0 26px'},body,t).classList.add('case'));
  else{const slot=H('div',{position:'relative',height:'190px',margin:'0 0 30px',display:'flex',alignItems:'center',justifyContent:'center',textAlign:'center'},body);slot.className='teaser-slot';slot.dataset.teaser='empty';
   const ss=S('svg',{width:360,height:190,style:'position:absolute;left:0;top:0;overflow:visible'},slot);seed(hashStr(p.t)%97);inkPath(ss,wobRect(2,2,356,186,[1.4,1.4,1.4,1.4],12),{stroke:C.pencil,'stroke-width':1.3,'stroke-dasharray':'5 6'});
   H('div',{position:'relative',fontFamily:'Kalam,cursive',fontSize:'15px',lineHeight:'22px',color:C.inkFaint,padding:'0 30px'},slot,'teaser slot, empty for now<br>(DATA.teasers in js/data.js)')}
  const lk=H('div',{marginTop:'8px'},body);
  lk.innerHTML='<a class="lnk keep" target="_blank" rel="noopener" href="'+LK[0]+'" style="font-family:\'EB Garamond\',serif;font-size:22px;font-weight:500">Keep reading on Substack</a>'+(LK[1]?'<div style="margin-top:12px;font-family:Kalam,cursive;font-size:16px;color:'+C.inkFaint+'">or <a class="lnk" target="_blank" rel="noopener" href="'+LK[1]+'">read it on Medium</a></div>':'')}
 else ((DATA.texts&&DATA.texts[p.t])||[]).forEach(t=>H('p',{fontFamily:"'EB Garamond',serif",fontSize:'21px',lineHeight:'34px',color:C.ink,margin:'0 0 26px'},body,t).classList.add('case'));
 await sleep(30);const lc=body.lastElementChild,fits=(lc?lc.offsetTop+lc.offsetHeight:body.offsetHeight)+44<=VH;const SH=Math.max(body.offsetHeight,VH);if(fits){sc.style.overflowY='hidden';sc.dataset.fits='1'}cont.style.height=SH+'px';body.style.position='absolute';body.style.top=0;
 seed(3);const sh=sheetSVG(Wd,SH);cont.insertBefore(sh,body);
 // E5 trinkets in the right margin (text column ends at x 430), seeded by piece id, always inside the sheet
 const spec=trinketPlan(p.id||DATA.slug(p.t),SH,110,SH-110).map(t=>[t.n,t.x,t.y,t.sz,t.trig,t.fl,t.full]);
const Ts=spec.map(([n,x,y,sz,trig,fl,full],i)=>{const wrap=H('div',{position:'absolute',left:x+'px',top:y+'px',width:sz+'px',height:sz+'px'},cont);
  wrap.className='trk';const ws=S('svg',{width:sz,height:sz,style:'position:absolute;left:0;top:0;overflow:visible'},wrap);const wash=S('ellipse',{cx:sz/2,cy:sz*.55,rx:sz*.42,ry:sz*.36,fill:C.wash,filter:'url(#bleed)',opacity:0},ws);
  const t=trinket(wrap,n,0,0,sz,{hidden:!RM});t.ink.forEach(q=>q.style.strokeDashoffset=RM?0:1);t.fill.style.opacity=0;
  if(fl&&!RM)wrap.animate([{transform:'translateY(0) rotate(0deg)'},{transform:`translateY(-${5+i}px) rotate(${i%2?-1.4:1.1}deg)`,offset:.5},{transform:'translateY(0) rotate(0deg)'}],{duration:4300+i*400,delay:-i*900,iterations:Infinity,easing:'ease-in-out'});
  const T=Object.assign(t,{wrap,wash,x,y,sz,trig,full,drawn:RM,hov:false});
  wrap.addEventListener('pointerenter',()=>{T.hov=true;A(wash,[{opacity:wash.getAttribute('opacity')||0},{opacity:.42}],{duration:520,easing:'cubic-bezier(.2,.72,.24,1)'});wash.setAttribute('opacity',.42);if(full)A(t.fill,[{opacity:getComputedStyle(t.fill).opacity},{opacity:1}],{duration:700,easing:'ease-out'})});
  wrap.addEventListener('pointerleave',()=>{T.hov=false;A(wash,[{opacity:.42},{opacity:0}],{duration:900});wash.setAttribute('opacity',0);if(full)A(t.fill,[{opacity:getComputedStyle(t.fill).opacity},{opacity:0}],{duration:1100,easing:'ease-out'})});return T});
 const drawIn=async t=>{t.drawn=true;const n=t.ink.length,per=Math.max(260,1300/n);await Promise.all(t.ink.map((q,k)=>sleep(k*per*.55).then(()=>A(q,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:per,easing:'cubic-bezier(.45,.1,.3,1)'}))))};
 const near=e=>{const [mx,my]=toStage(e);Ts.forEach(t=>{if(t.drawn||t.trig!='near')return;const cx=X+t.x+t.sz/2,cy=TOP+16+t.y-sc.scrollTop+t.sz/2;if(Math.hypot(mx-cx,my-cy)<240)drawIn(t)})};root.addEventListener('pointermove',near);
 const rollT=H('div',{position:'absolute',left:X-12+'px',top:TOP+'px',zIndex:5,pointerEvents:'none'},root),rollB=H('div',{position:'absolute',left:X-12+'px',top:BOT+'px',zIndex:5,pointerEvents:'none'},root);
 const drawRoll=(e,dia,sd)=>{seed(sd);e.innerHTML='';e.appendChild(rollSVG(Wd+24,dia));e.style.transform=`translateY(${-dia/2}px)`};
 const TX=X+Wd+24,TY=TOP+24,TL=BOT-TOP-48;const th=H('div',{left:TX-22+'px',top:TY-14+'px',width:'44px',height:TL+28+'px'},root);th.className='thread';
 th.setAttribute('role','scrollbar');th.setAttribute('aria-orientation','vertical');th.setAttribute('aria-valuemin',0);th.setAttribute('aria-valuemax',100);th.setAttribute('aria-valuenow',0);th.setAttribute('aria-label','Reading progress');th.tabIndex=0;
 const ts=S('svg',{width:44,height:TL+28,style:'overflow:visible;display:block'},th);seed(12);inkPath(ts,wobRect(2,2,40,TL+24,[1.2,1.2,1.2,1.2],16),{stroke:C.lamp,'stroke-width':2,class:'ring'});
 const P=[];for(let yy=14;yy<=TL+14;yy+=24)P.push([22+Math.sin(yy/60)*4+jit(1.2),yy]);P[P.length-1][1]=TL+14;const d=smooth(P,false);
 inkPath(ts,d,{stroke:C.pencil,'stroke-width':1.3,'stroke-dasharray':'3 5'});const line=inkPath(ts,d,{stroke:C.lamp,pathLength:1,'stroke-dasharray':1,'stroke-dashoffset':1,class:'line'});
 const knot=S('circle',{r:5,fill:C.lamp,stroke:C.ink,'stroke-width':1.2,class:'knot',cx:P[0][0],cy:14},ts);const len=line.getTotalLength();
 if(fits)th.style.display='none';const MAX=()=>fits?0:Math.max(1,sc.scrollHeight-sc.clientHeight);let rp=0;
 const sync=()=>{const p=fits?0:sc.scrollTop/MAX();line.style.strokeDashoffset=1-p;const pt=line.getPointAtLength(len*p);knot.setAttribute('cx',pt.x);knot.setAttribute('cy',pt.y);th.setAttribute('aria-valuenow',Math.round(p*100));
  Ts.forEach(t=>{if(!RM&&!t.drawn&&t.trig=='scroll'&&t.y-sc.scrollTop<VH-150){drawIn(t)}})};
 const rolls=()=>{const p=fits?0:sc.scrollTop/MAX();rp=RM?p:rp+(p-rp)*.22;drawRoll(rollT,18+38*rp,8);drawRoll(rollB,58-40*rp,9);if(!RM&&Math.abs(p-rp)>.0005)requestAnimationFrame(rolls);else rolling=false};let rolling=false;
 sc.addEventListener('scroll',()=>{sync();if(!rolling){rolling=true;requestAnimationFrame(rolls)}},{passive:true});
 let glideId=0;const glide=to=>{if(fits)return;to=Math.max(0,Math.min(MAX(),to));if(RM){sc.scrollTop=to;return}const id=++glideId,s0=sc.scrollTop,t0=performance.now();const f=n=>{if(id!=glideId)return;const t=Math.min(1,(n-t0)/750);sc.scrollTop=s0+(to-s0)*SI(t);if(t<1)requestAnimationFrame(f)};requestAnimationFrame(f)};
 const yToScroll=cy=>{const r=th.getBoundingClientRect();return Math.max(0,Math.min(1,((cy-r.top)/APP.scale-14)/TL))*MAX()};
 let drag=null;th.addEventListener('pointerdown',e=>{e.preventDefault();th.focus({preventScroll:true});const r=th.getBoundingClientRect();const ky=+knot.getAttribute('cy')*APP.scale+r.top;
  if(Math.abs(e.clientY-ky)<16*APP.scale){glideId++;drag={off:e.clientY-ky};th.classList.add('dragging');th.setPointerCapture(e.pointerId)}else glide(yToScroll(e.clientY))});
 th.addEventListener('pointermove',e=>{if(drag)sc.scrollTop=yToScroll(e.clientY-drag.off)});
 const end=()=>{if(drag){drag=null;th.classList.remove('dragging')}};th.addEventListener('pointerup',end);th.addEventListener('pointercancel',end);
 th.addEventListener('wheel',e=>{sc.scrollTop+=e.deltaY;e.preventDefault()},{passive:false});
 const keys=e=>{if(e.target.closest&&e.target.closest('.backtab'))return;const pg=sc.clientHeight*.9,m={ArrowDown:40,ArrowUp:-40,PageDown:pg,PageUp:-pg,' ':e.shiftKey?-pg:pg};
  if(e.key in m){glide(sc.scrollTop+m[e.key]);e.preventDefault()}else if(e.key=='Home'){glide(0);e.preventDefault()}else if(e.key=='End'){glide(MAX());e.preventDefault()}else if(e.key=='Escape')back()};
 th.addEventListener('keydown',keys);document.addEventListener('keydown',keys);
 root.addEventListener('wheel',e=>{if(fits){e.preventDefault();return}if(!sc.contains(e.target)&&!th.contains(e.target)){sc.scrollTop+=e.deltaY;e.preventDefault()}},{passive:false});
 drawRoll(rollT,18,8);drawRoll(rollB,58,9);sync();
 // B5 back tab, tug and lift, pinned TOP LEFT of the parchment
 const tab=backTabCtl(root,36,0,back);
 const outside=e=>{if(!root.isConnected){document.removeEventListener('pointerdown',outside,true);return}if(APP.busy||e.button>0)return;const t=e.target;if(sc.contains(t)||th.contains(t)||tab.contains(t)||(APP.layers.top&&APP.layers.top.contains(t)&&!root.contains(t)))return;back()};document.addEventListener('pointerdown',outside,true);
 if(!RM)await Promise.all([A(sc,[{clipPath:'inset(0 0 100% 0)'},{clipPath:'inset(0 0 0 0)'}],{duration:900,easing:'cubic-bezier(.2,.72,.24,1)'}),A(rollB,[{transform:'translateY(-'+(VH)+'px)'},{transform:'translateY(-29px)'}],{duration:900,easing:'cubic-bezier(.2,.72,.24,1)'})]);
 sc.focus({preventScroll:true});const relT=trapFocus(root);APP.busy=false;
 async function back(){if(APP.busy)return;APP.busy=true;relT(false);document.removeEventListener('keydown',keys);document.removeEventListener('pointerdown',outside,true);if(!RM){await A(root,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(14px)'}],{duration:500,easing:'cubic-bezier(.45,.05,.3,1)'})}
  root.remove();if(fromList){APP.view='list';APP.busy=false;APP.justBack=true;setTimeout(()=>APP.justBack=false,0);fromList();if(opener&&opener.isConnected)opener.focus({preventScroll:true});return}L.style.pointerEvents='none';if(card){card.style.visibility='visible';if(!RM)A(card,[{opacity:0},{opacity:1}],{duration:500})}APP.view='room';APP.busy=false;chromeVisible(true,500);card&&card.focus({preventScroll:true})}
 APP.pieceApi={sc,th,glide,back,tab}}
function backTabCtl(parent,x,y,onBack){const w=100,h=126;const b=H('button',{position:'absolute',left:x+'px',top:y+'px',width:w+'px',height:h+'px',padding:0,border:'none',background:'transparent',cursor:'pointer',outline:'none',zIndex:8},parent);b.className='backtab';b.setAttribute('aria-label','Back');
 const tab=backTab(b,0,0,w,h);const shadowOff='drop-shadow(0px 1px 1px rgba(122,58,32,.10))',sh5a='drop-shadow(0px 5px 7px rgba(122,58,32,.20))',sh5b='drop-shadow(0px 8px 5px rgba(122,58,32,.34))',SIe='cubic-bezier(0.2,0.72,0.24,1)';tab.el.style.filter=shadowOff;
 const fr=S('svg',{width:w,height:h,style:'position:absolute;left:0;top:0;overflow:visible;opacity:0;pointer-events:none'},b);seed(93);const rd=wobRect(-6,-6,w+12,h*.86+16,[1,1,1,1],12);inkPath(fr,rd,{stroke:C.raised,'stroke-width':5,filter:''});inkPath(fr,rd,{stroke:C.ink,'stroke-width':2});
 b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))fr.style.opacity=1});b.addEventListener('blur',()=>fr.style.opacity=0);
 const on=async()=>{if(!RM)A(tab.el,[{transform:'translateY(0) rotate(0)',filter:shadowOff,offset:0},{transform:'translateY(-2px) rotate(-1.5deg)',filter:sh5a,offset:.4},{transform:'translateY(3px) rotate(-.5deg)',filter:sh5b,offset:1}],{duration:380,easing:SIe});await A(tab.wash,[{fillOpacity:.38},{fillOpacity:.38,offset:.4},{fillOpacity:.54}],{duration:380,easing:SIe})};
 const off=async()=>{if(!RM)A(tab.el,[{transform:'translateY(3px) rotate(-.5deg)',filter:sh5b},{transform:'translateY(0) rotate(0)',filter:shadowOff}],{duration:340,easing:SIe});await A(tab.wash,[{fillOpacity:.54},{fillOpacity:.38}],{duration:340,easing:SIe})};
 b.addEventListener('pointerenter',on);b.addEventListener('pointerleave',off);b.addEventListener('click',onBack);b.addEventListener('keydown',e=>{if(e.key=='Escape')onBack()});return b}
// see all 33: two columns, back tab top left
function openAllPieces(){if(APP.busy)return;APP.view='list';chromeVisible(false,400);const L=APP.layers.over;L.style.pointerEvents='auto';const root=bleed(H('div',{position:'absolute',inset:0,background:WALL_BG+','+C.paper},L));root.classList.add('case');// left exactly as it was (not part of the lowercase pass)
 if(!RM)A(root,[{opacity:0},{opacity:1}],{duration:500});const relT=trapFocus(root);
 H('div',{position:'absolute',left:'170px',top:'36px',fontFamily:"'EB Garamond',serif",fontWeight:'500',filter:'url(#trough)',fontSize:'42px',color:C.ink},root,'All 33 pieces');
 H('div',{position:'absolute',left:'172px',top:'92px',fontFamily:'Kalam,cursive',fontSize:'15px',color:C.inkSoft},root,'Every poem and essay from the wall, newest first.');
 const box=H('div',{position:'absolute',left:'170px',top:'140px',width:'940px',columnCount:2,columnGap:'60px'},root);
 DATA.pieces.forEach((p,i)=>{const r=H('button',{display:'flex',gap:'14px',alignItems:'baseline',width:'100%',padding:'5px 0',background:'none',border:'none',cursor:'pointer',textAlign:'left',breakInside:'avoid',outline:'none'},box);r.className='lnkrow';
  H('span',{fontFamily:'Kalam,cursive',fontSize:'11px',letterSpacing:'.1em',color:C.gold,width:'44px',textTransform:'uppercase'},r,p.k);H('span',{fontFamily:"'EB Garamond',serif",fontSize:'18px',color:C.ink,borderBottom:'1px solid transparent'},r,p.t);
  r.addEventListener('click',()=>openPiece(p,null,()=>r.focus({preventScroll:true})))});
 const st=document.getElementById('lnkrow-css')||H('style',{},document.head,'.lnkrow:hover span:last-child{background:#e9c77a77}.lnkrow:focus-visible{box-shadow:0 0 0 3px #fbf7ef,0 0 0 5px #2e2a26}');st.id='lnkrow-css';
 const back=()=>{relT();root.remove();L.style.pointerEvents='none';APP.view='room';chromeVisible(true);document.removeEventListener('keydown',esc)};const esc=e=>{if(e.key=='Escape'&&APP.view=='list'&&!APP.busy&&!APP.justBack)back()};document.addEventListener('keydown',esc);
 backTabCtl(root,36,0,back)}
