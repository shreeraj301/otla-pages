// Book: A1b pull and fly, D3 soft fold open, D4 hardbound spread with the D1 curl (opaque leaf), F3 merged cross, page-turn sound
function clipHalf(poly,m,n,sign){const f=p=>((p[0]-m[0])*n[0]+(p[1]-m[1])*n[1])*sign;const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],fa=f(a),fb=f(b);if(fa>=0)out.push(a);if((fa>=0)!=(fb>=0)){const t=fa/(fa-fb);out.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t])}}return out}
const poly=P=>P.length?'polygon('+P.map(p=>`${p[0].toFixed(1)}px ${p[1].toFixed(1)}px`).join(',')+')':'polygon(0 0,0 0,0 0)';
function bookPages(title){if(REAL[title])return realPages(title);const poems=(DATA.books[title]||[]).map(t=>t.toLowerCase());const n=Math.min(10,poems.length);// spreads: 0 title, 1..n poems, last the end
 const P=[{l:{title,blocks:[3,4,3],num:'1'},r:{blocks:[2],num:'2',contents:poems.slice(0,8)}}];
 for(let i=0;i<n;i++)P.push({l:{title:poems[i],blocks:[5,6,4],num:String(3+i*2)},r:{blocks:[7,6,6],num:String(4+i*2)}});
 P.push({l:{title:poems[n]||'',blocks:[5,4],num:String(3+n*2)},r:{end:1,num:String(4+n*2)}});return P}
function pageSVG(pw,ph,side,o){if(o&&o.img!==undefined)return realPage(pw,ph,side,o);const s=hardPage(pw,ph,side,o.contents||o.end?{num:o.num,blocks:[]}:o);
 const x0=side=='r'?44:30;
 if(o.contents){const t=S('text',{x:x0,y:62,fill:C.inkFaint,'font-size':12,'font-family':'Kalam','letter-spacing':'2'},s);t.textContent='contents';o.contents.forEach((c,i)=>{const e=S('text',{x:x0,y:98+i*30,fill:C.ink,'font-size':16,'font-family':'EB Garamond'},s);e.textContent=c.length>30?c.slice(0,29)+'...':c})}
 if(o.end){const t=S('text',{x:pw/2,y:ph/2-10,'text-anchor':'middle',fill:C.ink,'font-size':30,'font-family':'EB Garamond',filter:'url(#trough)'},s);t.textContent='the end';seed(9);inkPath(s,scrib(pw/2-36,ph/2+8,72,1.4),{stroke:C.lamp,'stroke-width':1.6});
  const n=S('text',{x:pw/2,y:ph/2+52,'text-anchor':'middle',fill:C.terraDeep,'font-size':17,'font-family':'Kalam'},s);n.textContent='the cross puts it back';}
 // fit long titles
 const tt=s.querySelector('text[font-size="24"]');if(tt){const cv=pageSVG.cv||(pageSVG.cv=document.createElement('canvas').getContext('2d'));const ff=tt.getAttribute('font-family')||'EB Garamond';const room=pw-Number(tt.getAttribute('x')||30)*2-8;let fs=24;const m=()=>{cv.font=fs+'px "'+ff.replace(/["\']/g,'')+'"';return cv.measureText(tt.textContent).width};while(fs>16&&m()>room){fs--}tt.setAttribute('font-size',fs)}
 return s}
async function openBook(b,room){if(APP.busy)return;APP.busy=true;APP.view='book';document.body.classList.add('bookopen');const st=stage;
 if(Q.get('taken')=='1'){APP.busy=false;APP.view='room';return takenOff(b)}
 if(APP.acted)sfxSet('book-open');// book open sound, only after a real tap or key, so never on a deep-link page load
 const bslug=DATA.slug(b.title),burl=a=>'#/poetry/'+bslug+(a?'/'+(a+1):'');if(!NAV.fromRoute){navPush(burl((APP.bookAt||{})[b.title]||0));pageview()}bgInert(true);APP.bookPan=0;
 const diyaEl=document.querySelector('.sound-toggle');if(diyaEl)diyaEl.style.top=(-(APP.oy||0)+6)+'px';const diyaBack=()=>{if(diyaEl)diyaEl.style.top=''};
 const SIb={duration:600,easing:'cubic-bezier(0.2,0.72,0.24,1)'};const others=room.spines.filter(x=>x!==b);const pw=300,ph=480,cx=640;
 chromeVisible(false,500);A(b.lab,[{opacity:getComputedStyle(b.lab).opacity},{opacity:0}],{duration:250});A(APP.tint,[{opacity:getComputedStyle(APP.tint).opacity},{opacity:0}],{duration:700});
 let P=b._pre;b._pre=null;if(APP._pre&&APP._pre!==b)killPre();APP._pre=null;{const f=bookFit();if(P&&(P.k!=f.k||P.top!=f.top||!P.bk.hs.sp.isConnected)){P.kill();P=null}}
 if(!P)P=buildBook(b);const bk=P.bk;let k=P.k,top=P.top;bk.hs.sp.style.zIndex=20;let dead=false;const undo=[];
 let placeAux=()=>{},noClip=0;const refit=()=>{if(!bk.hs.sp.isConnected)return false;const f=bookFit();({k,top}=f);if(!f.portrait)APP.bookPan=0;else if(!APP.bookPan&&APP.view=='book'&&!P.fly.busy)APP.bookPan=1;if(!P.fly.busy)bk.hs.sp.style.transform=P.fly.fin();placeAux()};APP.fits.add(refit);
 APP.layers.over.style.pointerEvents='auto';
 // reader pages are ready before any motion, so nothing is built or swapped while the book moves
 const hs=bk.hs,sp=hs.sp,B=hs.B;const pages=bookPages(b.title);APP.bookAt=APP.bookAt||{};let at=Math.min(APP.bookAt[b.title]||0,pages.length-1);
 const art=(k,side)=>pageSVG(pw,ph,side,pages[k][side]);if(P.at!==at)fillPages(P,b,at);const Li=P.Li,Ri=P.Ri;
 const gap=H('div',{position:'absolute',left:b.x+'px',top:b.y+'px',width:b.w+'px',height:b.h+'px',background:'rgba(46,42,38,.18)',boxShadow:'inset 4px 0 6px rgba(46,42,38,.38),inset -3px 0 5px rgba(46,42,38,.22),inset 0 6px 8px rgba(46,42,38,.25)',borderRadius:'2px',pointerEvents:'none',opacity:0},b.el.parentNode);b.el.parentNode.insertBefore(gap,b.el);
 const fly=P.fly;b._pre=null;
 const kill=()=>{if(dead)return;dead=true;document.body.classList.remove('bookopen');try{closing=true}catch(e){}undo.forEach(f=>{try{f()}catch(e){}});fly.kill();gap.remove();b.el.getAnimations().forEach(a=>a.cancel());b.el.style.visibility='visible';b.on=0;others.forEach(o=>{o.el.getAnimations().forEach(a=>a.cancel());o.el.style.opacity=''});room.ps.getAnimations().forEach(a=>a.cancel());room.ps.style.opacity='';
  APP.fits.delete(refit);['role','aria-modal','aria-label'].forEach(k=>APP.layers.over.removeAttribute(k));APP.layers.over.style.pointerEvents='none';APP.view='room';APP.busy=false;APP.bookApi=null;APP.bookPan=0;diyaBack();if(typeof backB!='undefined'&&backB)backB.remove();bgInert(false);liveSay('');chromeVisible(true,300);
  // closed by browser Back (or any route change): focus goes back to this book's spine, as with Escape, if it is still on the shelf
  setTimeout(()=>{const a=document.activeElement;if(b.el.isConnected&&APP.view=='room'&&!APP.bookApi&&(!a||a===document.body||!a.isConnected))b.el.focus({preventScroll:true})},0)};APP.bookApi={kill,slug:bslug};
 const moving=v=>{if(v)[...others.map(o=>o.el),room.ps].forEach(e=>e.style.willChange='opacity')}// kept promoted afterwards: dropping the hint re-rasters the whole shelf in one long frame;
 if(!RM){b.el.getAnimations().forEach(a=>a.cancel());moving(true);A(gap,[{opacity:0},{opacity:1}],{duration:500,delay:150});const tl=fly.run(1,others,room.ps);
  // the cover starts opening while the flight settles, so slide, turn and open read as one motion
  await Promise.all([tl.done,(async()=>{await sleep(1060);if(dead)return;flipSfx();await bk.open()})()]);if(dead)return;moving(false)}
 else{b.el.style.visibility='hidden';gap.style.opacity=1;others.forEach(o=>o.el.style.opacity=.2);room.ps.style.opacity=.2;fly.place();bk.leaf.style.visibility='hidden';bk.showLeft(true);await A(fly.fl,[{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'})}
 if(dead)return;
 if(at)hs.setRead(at/(pages.length-1));sp.style.pointerEvents='';
 // batch 7: 'back to shelf' at top left, the same ink-underlined link as every other back link (the old cross at top right is gone).
 // it sits in the band above the book, at the viewport's top on tall screens; Escape and a click outside the book still close it too
 var backB=H('button',{position:'absolute',left:'40px',top:'28px',zIndex:40,pointerEvents:'auto',transformOrigin:'0 0'},APP.layers.book,'<span class="arr" aria-hidden="true">&larr;</span> back to shelf');backB.className='lnk hand backlnk';const btn=backB;
 const placeBack=()=>{if(!backB.isConnected)return false;const z=Math.max(1,15/(19*(APP.scale||1)));backB.style.top=(-(APP.oy||0)+Math.max(22,14/(APP.scale||1)))+'px';backB.style.left=(-(APP.ox||0)+40)+'px';backB.style.transform=z>1?`scale(${z.toFixed(3)})`:''};placeBack();APP.fits.add(placeBack);
 A(btn,[{opacity:0},{opacity:1}],{duration:400});
 // hint line under the book
 const hint=H('div',{position:'absolute',left:pw+B+12+'px',top:ph-4+'px',transformOrigin:'0 0',transform:`scale(${(1/k).toFixed(4)})`,width:'0',textAlign:'left',fontFamily:'Kalam,cursive',fontSize:'15px',lineHeight:'19px',color:C.mittiDeep,whiteSpace:'normal'},sp);const hintIn=H('div',{position:'absolute',left:'0',bottom:'0',width:'118px'},hint,'click a page or use the arrow keys');
 const say=t=>{hintIn.textContent=t;A(hintIn,[{opacity:.2},{opacity:1}],{duration:400})};
 // audit fix (16 nov): the 'contents' link sits above the hint with a clear gap. the hint grows upward from ph-4, so room is kept
 // for its tallest text (3 lines) plus the link's own height; both are scaled by z/k, so the gap is measured in their units
 const cntTop=(z=1)=>ph-4-(Math.max(hintIn.offsetHeight||0,57)+12+((cnt&&cnt.offsetHeight)||27))*z/k;
 // D4 curl, anchored at the gutter; forward and back
 let turning=false,closing=false;const rect=[[0,0],[pw,0],[pw,ph],[0,ph]],Cn=[pw,ph];
 // prep(dir) builds the opaque D1 curl leaf; set(t) places the fold, end(commit) settles or reverts
 const prep=(dir,goto)=>{const to=goto==null?at+dir:goto;const nl=art(dir>0?to:at,'l'),nr=art(dir>0?to:at,'r');let NR,sh,wr,back,set,hl;
  NR=H('div',{position:'absolute',left:0,top:0,width:pw+'px',height:ph+'px',zIndex:2},sp);
  if(dir>0)NR.appendChild(nr);else{NR.appendChild(art(at,'r'));Li.innerHTML='';Li.appendChild(art(to,'l'));Ri.innerHTML='';Ri.appendChild(art(to,'r'))}
  sh=H('div',{position:'absolute',left:0,top:0,zIndex:9,filter:'drop-shadow(-6px 4px 8px rgba(46,42,38,.28))'},sp);wr=H('div',{position:'absolute',left:0,top:0,width:0,height:0,transformOrigin:'0 0'},sh);
  back=H('div',{position:'absolute',left:-pw+'px',top:0,width:pw+'px',height:ph+'px',background:C.page,opacity:1},wr);back.appendChild(dir>0?nl:art(at,'l'));hl=H('div',{position:'absolute',inset:0,background:'linear-gradient(90deg,rgba(46,42,38,0),rgba(46,42,38,.10) 85%,rgba(255,250,240,.35))'},back);
  set=t=>{t=Math.max(.002,Math.min(.998,t));const Pt=[pw-2*pw*t,ph-Math.sin(Math.PI*t)*ph*.3];const m=[(Cn[0]+Pt[0])/2,(Cn[1]+Pt[1])/2];let nx=Cn[0]-Pt[0],ny=Cn[1]-Pt[1];const l=Math.hypot(nx,ny);nx/=l;ny/=l;
   Ri.style.clipPath=poly(clipHalf(rect,m,[nx,ny],-1));const F=clipHalf(clipHalf(rect,m,[nx,ny],1),[0,0],[1,0],1).map(p=>[-p[0],p[1]]);wr.style.clipPath=poly(F);
   const k=2*(m[0]*nx+m[1]*ny);wr.style.transform=`matrix(${-(1-2*nx*nx)},${2*nx*ny},${-2*nx*ny},${1-2*ny*ny},${k*nx},${k*ny})`;
   const lift=Math.sin(Math.PI*t);sh.style.filter=`drop-shadow(${-4-6*lift}px ${3+3*lift}px ${6+8*lift}px rgba(46,42,38,${.18+.16*lift}))`;hl.style.opacity=.6+.4*lift};
  const end=commit=>{if(commit){if(dir>0){Li.innerHTML='';Li.appendChild(nl);Ri.innerHTML='';Ri.appendChild(nr)}at=to;APP.bookAt[b.title]=at;hs.setRead(at/(pages.length-1));navRep(burl(at))}
   else if(dir<0){Li.innerHTML='';Li.appendChild(art(at,'l'));Ri.innerHTML='';Ri.appendChild(art(at,'r'))}
   Ri.style.clipPath='';NR.remove();sh.remove();sayAt(at)};
  return {set,end}};
 const edge=dir=>{if(dir>0&&at>=pages.length-1){say('that was the last page');return 1}if(dir<0&&at<=0){say('this is the first page');return 1}return 0};
 // portrait tablets: one page at a time, large. the spread slides so the page being read sits in the middle
 const single=()=>!!bookFit().portrait,hasL=a=>!pages.real||pages[a].l.img>=0,hasR=a=>!pages.real||pages[a].r.img>=0;
 const setPan=async p=>{if(!single())p=0;APP.bookPan=p;const fr=sp.style.transform,to=fly.fin();sp.style.transform=to;placeAux();sayAt(at);if(!RM&&fr&&fr!=to){noClip++;fly.fl.style.clipPath='';try{await sp.animate([{transform:fr},{transform:to}],{duration:420,easing:'cubic-bezier(.2,.72,.24,1)'}).finished}finally{noClip--;placeAux()}}};
 // QA fix: presses that land while a page is moving are queued (up to 6) instead of dropped
 const SQ=[];let stepping=false;const step=async dir=>{if(closing)return;if(turning||stepping){if(SQ.length<6)SQ.push(dir);return}stepping=true;try{await step0(dir)}finally{stepping=false}if(SQ.length&&!closing)step(SQ.shift())};
 const step0=async dir=>{if(!single())return turn(dir);const p=APP.bookPan||1;
  if(dir>0){if(p<0&&hasR(at))return setPan(1);if(edge(1))return;noClip++;fly.fl.style.clipPath='';try{await turn(1)}finally{noClip--}return setPan(hasL(at)?-1:1)}
  if(p>0&&at>0&&hasL(at))return setPan(-1);if(edge(-1))return;noClip++;fly.fl.style.clipPath='';try{await turn(-1)}finally{noClip--}return setPan(hasR(at)?1:-1)};
 const turn=async (dir,goto)=>{if(turning||(goto==null&&edge(dir)))return;turning=true;sayAt(goto==null?at+dir:goto);const T=prep(dir,goto);
  if(dir>0){T.set(0);flipSfx();if(!RM)await tween(200,ease.out,p=>T.set(.05*p));if(!RM)await tween(1000,ease.io,p=>T.set(.05+.95*p))}
  else{T.set(1);flipSfx();if(!RM)await tween(1100,ease.io,p=>T.set(1-p))}
  T.end(1);turning=false};
 const sayAt=a=>{if(pages.real){const R=pages.real,pg=x=>x.img>=0?x.img+1:null,l=pg(pages[a].l),r=pg(pages[a].r);realPreload(R,[a*2-2,a*2-1,a*2,a*2+1,a*2+2,a*2+3,a*2+4,a*2+5]);const lab=l&&r?'pages '+l+' and '+r:'page '+(l||r);liveSay(lab+' of '+R.n);if(a==pages.length-1)say('the end of the book');else if(a==0)say('click a page or use the arrow keys');else say(lab+' of '+R.n);return}liveSay(a==0?b.title+', cover':'page '+(a*2)+' and '+(a*2+1)+' of '+pages.length*2);if(a==pages.length-1)say('the end of the book');else if(a==0)say('click a page or use the arrow keys');else say('page '+(a*2+1)+' of '+pages.length*2)};
 // corner hotspot cues: a lifted corner on the page under the pointer
 const cue=(side)=>{const c=S('svg',{width:40,height:40,style:`position:absolute;${side>0?'left:'+(pw-40):'left:'+(-pw)}px;top:${ph-40}px;z-index:8;pointer-events:none;opacity:0;transition:opacity 220ms;overflow:visible`},sp);
  const d=side>0?'M40 4 C30 14 18 28 4 40 L40 40 Z':'M0 4 C10 14 22 28 36 40 L0 40 Z';S('path',{d,fill:C.wash,opacity:.55},c);const f=side>0?'M40 4 C33 18 24 30 4 40 C18 36 30 30 40 4 Z':'M0 4 C7 18 16 30 36 40 C22 36 10 30 0 4 Z';S('path',{d:f,fill:C.page,stroke:C.ink,'stroke-width':1.1,style:'filter:drop-shadow(-2px 2px 2px rgba(46,42,38,.25))'},c);return c};
 const cueR=cue(1),cueL=cue(-1);if(at)sayAt(at);
 // contents: index links turn straight to their poem; a small 'contents' link beside the page controls turns back to the index
 const idx0=pages.real&&(LINKS[pages.real.key]||[]).length?spreadOf(Math.min(...LINKS[pages.real.key].map(l=>l[0]))):null;
 const goto=async to=>{if(closing||turning||to==null||to==at)return;await turn(to>at?1:-1,to);if(single())setPan(hasL(at)?-1:1)};sp.addEventListener('otla-goto',e=>goto(e.detail));
 let cnt=null;if(idx0!=null){cnt=H('button',{position:'absolute',left:pw+B+12+'px',top:cntTop()+'px',transformOrigin:'0 0',transform:`scale(${(1/k).toFixed(4)})`,pointerEvents:'auto',fontSize:'15px',zIndex:9},sp,'contents');cnt.className='lnk contentslnk';cnt.setAttribute('aria-label','back to contents');cnt.addEventListener('click',e=>{e.stopPropagation();goto(idx0)})}
 // pointer: outside the real book rect closes, a tap on a page turns it, a drag curls the page under the pointer
 sp.style.touchAction='none';hs.R.style.cursor='grab';hs.L.style.cursor='grab';
 const where=e=>{let [x,y]=toStage(e);x=cx+(x-(cx-(APP.bookPan||0)*pw/2*k))/k;y=top+(y-top)/k;const inB=x>=cx-pw-B&&x<=cx+pw+B&&y>=top-B&&y<=top+ph+B;const pg=y>=top&&y<=top+ph?(x>=cx&&x<=cx+pw?1:x>=cx-pw&&x<cx?-1:0):0;return {x,y,inB,pg}};
 const hov=e=>{if(closing||drag)return;const w=where(e);cueR.style.opacity=w.pg==1&&at<pages.length-1&&!turning?1:0;cueL.style.opacity=w.pg==-1&&at>0&&!turning?1:0};
 let drag=null;
 const down=e=>{if(closing||APP.view!='book')return;if(btn.contains(e.target))return;if(e.target.closest&&e.target.closest('.idxlink,.contentslnk'))return;{const t=e.target,Ly=APP.layers;if((Ly.top&&Ly.top.contains(t))||(Ly.chrome&&Ly.chrome.contains(t)))return}const w=where(e);
  if(!w.inB){e.preventDefault();e.stopPropagation();close();return}
  if(!w.pg)return;if(turning){e.preventDefault();if(single()){const mid=(APP.bookPan||1)>0?cx+pw/2:cx-pw/2;step(w.x>=mid?1:-1)}else step(w.pg>0?1:-1);return}e.preventDefault();drag={side:w.pg,cx0:e.clientX,x0:w.x,t0:performance.now(),hist:[[w.x,performance.now()]],T:null,t:0,id:e.pointerId}};
 const move=e=>{hov(e);if(!drag||e.pointerId!=drag.id)return;if(single())return;const w=where(e);drag.hist.push([w.x,performance.now()]);if(drag.hist.length>6)drag.hist.shift();
  const dir=drag.side>0?1:-1,dx=w.x-drag.x0;
  if(!drag.T){if(Math.abs(dx)<8||Math.sign(dx)!=-dir)return;if(edge(dir)){drag=null;return}if(RM){const d=drag;drag=null;turn(dir);return}turning=true;cueR.style.opacity=0;cueL.style.opacity=0;drag.T=prep(dir);sayAt(at+dir)}
  const t=dir>0?(cx+pw-w.x)/(2*pw):1-(w.x-(cx-pw))/(2*pw);drag.t=Math.max(0,Math.min(1,t));drag.T.set(drag.t)};
 const up=async e=>{if(!drag||e.pointerId!=drag.id)return;const d=drag;drag=null;const dir=d.side>0?1:-1;
  if(single()){const dx=e.clientX-d.cx0;if(Math.abs(dx)>40){step(dx<0?1:-1);return}const w=where(e),mid=(APP.bookPan||1)>0?cx+pw/2:cx-pw/2;step(w.x>=mid?1:-1);return}
  if(!d.T){const w=where(e);if(Math.abs(w.x-d.x0)<8)step(dir);return}
  const h=d.hist,v=h.length>1?(h[h.length-1][0]-h[0][0])/Math.max(1,h[h.length-1][1]-h[0][1]):0;// px per ms
  const prog=dir>0?d.t:1-d.t,flick=-v*dir>.4;
  if(prog>.4||flick){flipSfx();const from=d.t,tgt=dir>0?1:0;await tween(Math.max(260,700*Math.abs(tgt-from)),ease.out,p=>d.T.set(from+(tgt-from)*p));d.T.end(1)}
  else{const from=d.t,tgt=dir>0?0:1;await tween(Math.max(240,620*Math.abs(tgt-from)),t=>1-Math.pow(1-t,3)*Math.cos(t*Math.PI*.35),p=>d.T.set(from+(tgt-from)*p));d.T.end(0)}
  turning=false;if(SQ.length&&!closing&&!stepping)step(SQ.shift())};
 document.addEventListener('pointerdown',down,true);document.addEventListener('pointermove',move,true);document.addEventListener('pointerup',up,true);document.addEventListener('pointercancel',up,true);
 const unhook=()=>{document.removeEventListener('pointerdown',down,true);document.removeEventListener('pointermove',move,true);document.removeEventListener('pointerup',up,true);document.removeEventListener('pointercancel',up,true)};
 // QA fix: space and page down turn forward (shift+space, page up back), home and end jump to the cover and the last page.
 // space on a control the reader tabbed to still presses it; the focus the book gives 'back to shelf' on open does not count
 let tabbed=false;const key=e=>{if(APP.view!='book')return;const t=e.target,onCtl=tabbed&&t&&t!==document.body&&t.closest&&t.closest('button,a[href],input,textarea');
  if(e.key=='Tab')tabbed=true;else if(e.key=='ArrowRight'){e.preventDefault();step(1)}else if(e.key=='ArrowLeft'){e.preventDefault();step(-1)}else if(e.key=='Escape')close()
  else if((e.key==' '&&!onCtl)||e.key=='PageDown'||e.key=='PageUp'){e.preventDefault();e.stopPropagation();step(e.key=='PageUp'||(e.key==' '&&e.shiftKey)?-1:1)}
  else if(e.key=='Home'||e.key=='End'){e.preventDefault();goto(e.key=='Home'?0:pages.length-1)}};const keyUp=e=>{if(APP.view=='book'&&e.key==' '&&!tabbed)e.preventDefault()};document.addEventListener('keyup',keyUp,true);undo.push(()=>document.removeEventListener('keyup',keyUp,true));document.addEventListener('keydown',key);undo.push(()=>{document.removeEventListener('keydown',key);unhook();relT(false)});
 async function close(){if(closing)return;closing=true;SQ.length=0;fly.fl.style.clipPath='';navClose('#/poetry');relT(false);APP.fits.delete(placeBack);if(APP.bookPan){APP.bookPan=0;const fr=sp.style.transform,to=fly.fin();sp.style.transform=to;if(!RM)await sp.animate([{transform:fr},{transform:to}],{duration:320,easing:'cubic-bezier(.45,.05,.3,1)'}).finished}['role','aria-modal','aria-label'].forEach(k=>APP.layers.over.removeAttribute(k));document.removeEventListener('keydown',key);unhook();cueR.remove();cueL.remove();if(cnt)cnt.remove();A(btn,[{opacity:1},{opacity:0}],{duration:180});A(hint,[{opacity:1},{opacity:0}],{duration:200});
  if(RM){await A(fly.fl,[{opacity:1},{opacity:0}],{duration:260});fly.kill();gap.remove();b.el.style.visibility='visible';others.forEach(o=>o.el.style.opacity='');room.ps.style.opacity='';}
  else{bk.setBack(art(at,'l'));moving(true);sfxSet('book-close');const cl=bk.close();await sleep(SOFT.duration*.78);if(dead)return;others.forEach(o=>{o.el.getAnimations().forEach(a=>a.cancel())});room.ps.getAnimations().forEach(a=>a.cancel());
   chromeVisible(true,1000);A(gap,[{opacity:1},{opacity:0}],{duration:380,delay:870}).then(()=>gap.remove());await Promise.all([cl,fly.run(-1,others,room.ps).done]);if(dead)return;b.el.getAnimations().forEach(a=>a.cancel());b.el.style.visibility='visible';fly.kill();moving(false);A(b.glow,[{opacity:getComputedStyle(b.glow).opacity},{opacity:0}],{duration:500});if(b.lab)A(b.lab,[{opacity:getComputedStyle(b.lab).opacity},{opacity:0}],{duration:300});A(APP.tint,[{opacity:getComputedStyle(APP.tint).opacity},{opacity:0}],{duration:700});b.on=0}
  others.forEach(o=>{o.el.getAnimations().forEach(a=>a.cancel());o.el.style.opacity=''});room.ps.getAnimations().forEach(a=>a.cancel());
  dead=true;APP.bookApi=null;APP.fits.delete(refit);APP.layers.over.style.pointerEvents='none';APP.view='room';document.body.classList.remove('bookopen');APP.busy=false;backB.remove();diyaBack();bgInert(false);liveSay('');chromeVisible(true,500);b.el.focus({preventScroll:true})}
 btn.addEventListener('click',close);
 placeAux=()=>{const sg=single(),z=sg?Math.max(1,14/(15*(APP.scale||1))):1,pl=sg&&(APP.bookPan||1)<0?-pw:0;
  if(sg){hint.style.left=pl+8+'px';hint.style.top=ph+B+8+'px';hintIn.style.bottom='auto';hintIn.style.top='0';hintIn.style.width='260px';if(cnt){cnt.style.left=pl+pw-8-cnt.offsetWidth*z/k+'px';cnt.style.top=ph+B+8+'px'}}
  else{hint.style.left=pw+B+12+'px';hint.style.top=ph-4+'px';hintIn.style.bottom='0';hintIn.style.top='';hintIn.style.width='118px';if(cnt){cnt.style.left=pw+B+12+'px';cnt.style.top=cntTop(z)+'px'}}
  hint.style.transform=`scale(${(z/k).toFixed(4)})`;if(cnt)cnt.style.transform=`scale(${(z/k).toFixed(4)})`;
  // QA fix: upright tablets show only the page being read; the neighbour page (and its contents links) is clipped away until it is turned to
  {const f=bookFit(),pan=APP.bookPan||0;if(!f.portrait||!pan||noClip||closing)fly.fl.style.clipPath='';else{const kk=f.k,half=pw/2*kk,x0=cx-half-(pan<0?B*kk:0)-2,x1=cx+half+(pan>0?B*kk:0)+2;fly.fl.style.clipPath=`inset(-400px ${Math.max(0,W-x1).toFixed(1)}px -400px ${Math.max(0,x0).toFixed(1)}px)`}}};
 if(single()){APP.bookPan=at&&hasL(at)?-1:1;sp.style.transform=fly.fin()}placeAux();
 setTimeout(()=>btn.focus({preventScroll:true}),10);{const o=APP.layers.over;o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label',b.title)}const relT=trapFocus(()=>[btn]);APP.busy=false;APP.bookApi={turn,close,kill,slug:bslug,goto:a=>goto(Math.min(pages.length-1,a))}}

// open book reused: built on hover; after the spine lift settles the closed 3D book sits exactly over the shelf spine
// (only its spine face shows, identical to the shelf spine), so it is already painted when the click comes
function buildBook(b){const pw=300,ph=480,cx=640,B=16,Cw=pw+B,Ch=ph+2*B;const {k,top}=bookFit();const R=REAL[b.title];
 const fl=H('div',{position:'absolute',left:0,top:0,width:W+'px',height:HH+'px',perspective:'1700px',perspectiveOrigin:'640px 400px',zIndex:21,pointerEvents:'none',visibility:'hidden'},APP.layers.book);
 const shd=H('div',{position:'absolute',left:0,top:'-23px',width:Cw+'px',height:'46px',background:'radial-gradient(closest-side,rgba(46,42,38,.34),rgba(46,42,38,0))',transformOrigin:'0 50%',willChange:'transform,opacity',opacity:0},fl);
 const bk=hardBook(fl,pw,ph,0,0,b.color,R||b.title.length>18?'':b.title);const sp=bk.hs.sp;
 sp.style.perspective='none';sp.style.transformStyle='preserve-3d';sp.style.transformOrigin='0 0';sp.style.willChange='transform';sp.style.pointerEvents='none';
 const flat=H('div',{position:'absolute',left:0,top:0,width:0,height:0});[...sp.children].filter(c=>c!==bk.leaf).forEach(c=>flat.appendChild(c));sp.insertBefore(flat,sp.firstChild);const floor=flat.firstElementChild;
 const fr=bk.leaf.firstElementChild;if(R)fr.firstElementChild.replaceWith(realCover(Cw,Ch,R));
 else if(b.title.length>18){const svg=fr.querySelector('svg');const words=b.title.split(' ');const half=Math.ceil(words.length/2);[words.slice(0,half).join(' '),words.slice(half).join(' ')].forEach((l,i)=>{const t=S('text',{x:Cw/2,y:Ch*.33+i*34,'text-anchor':'middle',fill:C.raised,'font-size':27,'font-family':'EB Garamond'},svg);t.textContent=l})}
 bk.leaf.style.transform='translateZ(.6px)';
 const fsh=H('div',{position:'absolute',inset:0,background:'linear-gradient(90deg,rgba(46,42,38,.35),rgba(46,42,38,.05))',opacity:0,pointerEvents:'none'},fr);
 // spine face: the shelf spine drawn at shelf size, scaled up so it matches the shelf pixel for pixel when the book is back in its slot
 const s0=b.h/Ch,D=b.w/s0;const spf=H('div',{position:'absolute',left:-D+'px',top:-B+'px',width:D+'px',height:Ch+'px',transformOrigin:'100% 50%',transform:'rotateY(-90deg)'},sp);
 seed(b.idx*13+5);const sa=R?realSpine(b.w,b.h,R):spineArt(b.w,b.h,b.color);sa.style.transformOrigin='0 0';sa.style.transform=`scale(${1/s0})`;spf.appendChild(sa);
 const ssh=H('div',{position:'absolute',inset:0,background:'rgba(46,42,38,.4)',opacity:0},spf);
 const pose=(x,y,z,rz,sc,ry)=>`translate3d(${x.toFixed(2)}px,${y.toFixed(2)}px,${z.toFixed(2)}px) rotateZ(${rz.toFixed(3)}deg) scale(${sc.toFixed(4)}) rotateY(${ry.toFixed(3)}deg) translateY(${-ph/2}px)`;
 const fin=()=>{const f=bookFit();return pose(cx-(f.portrait?(APP.bookPan||0)*pw/2*f.k:0),f.top+f.k*ph/2,0,0,f.k,0)};
 const fromShelf=live=>{if(!live)return {x:b.x+b.w,y:b.y+b.h/2,s0};const lr=APP.layers.room.getBoundingClientRect(),r=b.el.getBoundingClientRect(),q=APP.scale;return {x:(r.right-lr.left)/q,y:((r.top+r.bottom)/2-lr.top)/q,s0:r.height/q/Ch}};
 const N=40;const build=(S0,dir)=>{const f=bookFit(),x0=S0.x,y0=S0.y,s0=S0.s0,x1=cx,y1=f.top+f.k*ph/2,k=f.k;const Cf=[],F=[],SP=[],SH=[];
  for(let i=0;i<=N;i++){const t=i/N;const a=sstep(0,.3,t),m=sstep(.12,.92,t),r=sstep(.2,.88,t),se=sstep(.8,1,t);
   const z=90*a*(1-m)+130*Math.sin(Math.PI*m)*(1-.4*m);const x=x0+(x1-x0)*m+8*a*(1-m),y=y0+(y1-y0)*m-12*a*(1-m)-10*Math.sin(Math.PI*m);
   const sc=s0+(k-s0)*m,ry=90*(1-r)-3*Math.sin(Math.PI*se),rz=-2.6*Math.sin(Math.PI*a)*(1-m)+1.1*Math.sin(Math.PI*m)*(1-se);
   Cf.push({transform:pose(x,y,z,rz,sc,ry)});F.push({opacity:+(.55*(1-r)).toFixed(3)});SP.push({opacity:+(.7*r).toFixed(3)});
   const wf=(1-r)*(D/Cw)+r,by=y+Ch/2*sc-8*sc+z*.22;
   SH.push({transform:`translate3d(${(x-D*sc*(1-r)+z*.1).toFixed(2)}px,${by.toFixed(2)}px,0) scale(${(sc*wf*(1+z/500)).toFixed(4)},${(sc*(1+z/400)).toFixed(4)})`,opacity:+Math.max(0,.12+.5*m*(1-z/320)).toFixed(3)})}
  if(dir<0){Cf.reverse();F.reverse();SP.reverse();SH.reverse()}return {Cf,F,SP,SH}};
 const rest=S0=>pose(S0.x,S0.y,0,0,S0.s0,90);sp.style.transform=rest(fromShelf(false));
 const fly={fl,fin,busy:false,
  show(){sp.style.transform=rest(fromShelf(true));fl.style.visibility='visible'},hide(){fl.style.visibility='hidden'},
  place(){sp.style.transform=fin();fl.style.visibility='visible'},
  flat(v){sp.style.transformStyle=v?'flat':'preserve-3d'},
  run(dir,others,ps){const fwd=dir>0,f=build(fromShelf(fwd),dir);fly.busy=true;fl.style.visibility='visible';sp.style.transform=f.Cf[0].transform;if(fwd)b.el.style.visibility='hidden';
   const o={duration:1250,easing:'linear',fill:'forwards'};const dim=[{opacity:1},{opacity:.22}],od={duration:900,easing:'ease-in-out',fill:'forwards'};
   others.forEach(x=>x.el.animate(fwd?dim:dim.slice().reverse(),od));ps.animate(fwd?dim:dim.slice().reverse(),od);
   // the receding cover and page block fade in just after the pull starts (and out just before landing), so the edge-on sliver never shows beside the spine
   const fo=fwd?[{opacity:0},{opacity:1,offset:.07},{opacity:1}]:[{opacity:1},{opacity:1,offset:.93},{opacity:0}];[flat,fr].forEach(e=>e.animate(fo,{duration:1250,easing:'linear'}));
   floor.animate(fwd?[{opacity:0},{opacity:0,offset:.8},{opacity:1}]:[{opacity:1},{opacity:0,offset:.2},{opacity:0}],{duration:1250});
   fsh.animate(f.F,o);ssh.animate(f.SP,o);shd.animate(f.SH,o);const an=sp.animate(f.Cf,o);
   return {done:an.finished.then(()=>{if(fwd){sp.style.transform=fin();an.cancel();shd.getAnimations().forEach(a=>a.cancel());shd.style.opacity=0}fly.busy=false})}},
  kill(){fl.remove()}};
 const P={bk,k,top,fly,kill(){fl.remove()}};fillPages(P,b,Math.min((APP.bookAt||{})[b.title]||0,bookPages(b.title).length-1));
 if(R)realPreload(R,[1,2,3,4,5]);return P}
function fillPages(P,b,at){const hs=P.bk.hs,pages=bookPages(b.title),art=(k,side)=>pageSVG(300,480,side,pages[k][side]);
 [...hs.L.children].forEach(c=>c.remove());[...hs.R.children].forEach(c=>{if(c.tagName=='svg'||c.dataset.pg)c.remove()});
 P.Li=H('div',{position:'absolute',inset:0},hs.L);P.Ri=H('div',{position:'absolute',inset:0},hs.R);P.Ri.dataset.pg=1;hs.R.style.zIndex=3;P.Li.appendChild(art(at,'l'));P.Ri.appendChild(art(at,'r'));P.bk.setBack(art(at,'l'));P.at=at}
function killPre(){const b=APP._pre;APP._pre=null;if(b&&b._pre){b._pre.kill();b._pre=null}}
// the 3D book is built only on click; hover is just the gentle lift on the shelf
function prewarm(b){}
function prewarmLeave(b){clearTimeout(prewarm.t);clearTimeout(prewarm.s);if(b._pre&&!APP.busy)b._pre.fly.hide();prewarm.t=setTimeout(()=>{if(APP._pre===b&&!APP.busy&&APP.view=='room')killPre()},3000)}
// open books grow to fill the screen: scale the spread to the visible stage (16:10 up to ultrawide), centred
function bookFit(){const Wv=APP.Wx||W,Hv=Math.max(APP.Hx||HH,HH);const vt=(HH-Hv)/2,vb=vt+Hv,sc=APP.scale||1;
 // portrait tablets (taller than wide, not a phone): one page at a time, sized so the printed type reads at about 17px
 if(innerHeight>innerWidth*1.15&&innerWidth>=600){const px=Math.min(innerWidth*.9,640,(innerHeight-170)*300/480),k=px/(300*sc);const top=Math.round(HH/2-240*k-10/sc);return {k,top,portrait:true}}
 // batch 7: a band at the top is kept clear for 'back to shelf', so the link never sits on the pages
 const band=Math.max(74,58/sc),yTop=vt+band,yBot=vb-Math.max(28,20/sc);let k=Math.min((yBot-yTop)/528,(Wv/2-150)/318,2.4);k=Math.max(.9,k);
 const top=Math.round((yTop+yBot)/2-240*k);return {k,top}}
const sstep=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
