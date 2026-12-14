// Room chrome: Index (option D), titles, edge arrows, flower marks, diya sound toggle (G5), music player, footer
const ROOMS=[{id:'poetry',title:'the poetry shelf',help:'poems in their own spines, waiting to be pulled down and read slowly.',name:'poetry shelf'},
 {id:'stories',title:'the story shelf',help:'longer tales, bound and shelved for a quiet evening.',name:'story shelf'},
 {id:'writing',title:'the writing room',help:'poems and essays, pinned where the light is good.',name:'writing room'},
 {id:'guestbook',title:'the guestbook wall',help:'leave a note for whoever comes in after you.',name:'guestbook'}];
function ctl(parent,x,y,w,h,label,sd){const b=H('button',{left:x+'px',top:y+'px',width:w+'px',height:h+'px',pointerEvents:'auto'},parent);b.className='ctl';b.setAttribute('aria-label',label);ring(b,w,h,sd);
 const s=S('svg',{width:w,height:h,viewBox:`0 0 ${w} ${h}`,class:'face',style:'overflow:visible;display:block'},b);return {b,s}}
function buildChrome(){const L=APP.layers.chrome;const ch=APP.chrome={};
 // Index, option D: scribbled three-line mark and the hand word, roughed lamp wash on hover
 const ix=ctl(L,30,26,108,46,'index',31);lampWash(ix.s,2,4,104,38,.7,31);seed(32);
 [14,22,30].forEach((y,i)=>inkPath(ix.s,scrib(12,y,24-(i==1?3:0),.7,9),{'stroke-width':2}));
 const t=S('text',{x:46,y:30,fill:C.mittiDeep,'font-size':21,'font-family':'Kalam'},ix.s);t.textContent='index';
 ix.b.addEventListener('click',()=>openIndex());ch.index=ix.b;
 // room title and helper line
 ch.title=H('div',{position:'absolute',left:'150px',top:'18px',fontFamily:"'EB Garamond',serif",fontWeight:'500',filter:'url(#trough)',fontSize:'44px',lineHeight:'52px',color:C.ink,whiteSpace:'nowrap'},L);
 ch.help=H('div',{position:'absolute',left:'153px',top:'72px',fontFamily:'Kalam,cursive',fontSize:'15px',color:C.inkSoft,whiteSpace:'nowrap'},L);
 // edge arrows
 const arrow=(dir)=>{const x=dir<0?14:W-14-48;const a=ctl(L,x,372,48,60,dir<0?'previous room':'next room',40+dir);lampWash(a.s,4,8,40,44,.65,44+dir);seed(50+dir);
  const d=dir<0?`M30 16 Q22 24 17 30 Q23 37 30 45`:`M18 16 Q26 24 31 30 Q25 37 18 45`;inkPath(a.s,d,{'stroke-width':2.4});
  a.b.addEventListener('click',()=>walk(dir));return a.b};ch.prev=arrow(-1);ch.next=arrow(1);
 const MARK_TILT=[-18,27,-31,12];const PASTEL=['#f1bfb4','#bcd9b8','#f3d98e','#cdbfe6']; // fixed tilt per flower, rotated about its own centre
 // flower marks, one per room, current one inked in
 ch.marks=[];ch.markLabel=H('div',{position:'absolute',left:'540px',top:'700px',width:'200px',textAlign:'center',fontFamily:'Kalam,cursive',fontSize:'17px',color:C.mittiDeep},L);
 const mnav=H('nav',{position:'absolute',left:0,top:0,width:0,height:0},L);mnav.setAttribute('aria-label','rooms');
 const markSay=t=>{ch.markLabel.textContent=t};const markBack=()=>markSay(ROOMS[APP.room].name);
 ROOMS.forEach((r,i)=>{const m=ctl(mnav,566+i*38,732,32,32,r.name,60+i);m.b.title=r.name;['pointerenter','focus'].forEach(ev=>m.b.addEventListener(ev,()=>markSay(r.name)));['pointerleave','blur'].forEach(ev=>m.b.addEventListener(ev,markBack));lampWash(m.s,0,0,32,32,.7,60+i);seed(70+i);
  const P=[];for(let k=0;k<40;k++){const a=k/40*Math.PI*2;const rr=6+5*Math.pow(Math.abs(Math.cos(a*2.5)),.8)+jit(.5);P.push([16+rr*Math.cos(a),16+rr*Math.sin(a)])}const d=smooth(P);
  const bl=S('g',{style:'transform-origin:16px 16px'},m.s);const fg=S('g',{transform:`rotate(${MARK_TILT[i]} 16 16)`},bl);const fill=S('path',{d,fill:PASTEL[i],'fill-opacity':0,filter:'url(#rough)'},fg);inkPath(fg,d,{'stroke-width':1.4});const dot=S('circle',{cx:16,cy:16,r:1.8,fill:C.ink},fg);
  m.b.addEventListener('click',()=>goRoom(i));ch.marks.push({b:m.b,fill,bl,dot})});
 // buy me a coffee link, bottom left (coffee.js): before the player, so the tab order runs left to right
 if(typeof buildCoffee=='function')buildCoffee(APP.layers.tail);
 // music player, bottom right
 buildPlayer(APP.layers.tail);
 const footRight=W-(parseFloat(APP.player.box.style.left)+parseFloat(APP.player.box.style.width));
 ch.foot=H('footer',{position:'absolute',right:footRight+'px',top:'776px',textAlign:'right',fontFamily:'Kalam,cursive',fontSize:'12px',color:C.inkFaint},APP.layers.tail,'otla pages &middot; shreeraj narwade &middot; <a href="/privacy" class="tap44" style="color:inherit;pointer-events:auto">privacy</a>');tap44(ch.foot.querySelector('a'));
 buildDiya(APP.layers.top)}
function setChrome(i,anim){const r=ROOMS[i],ch=APP.chrome;
 const swap=(e,txt)=>{if(!anim||RM){e.textContent=txt;return}A(e,[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-4px)'}],{duration:260}).then(()=>{e.textContent=txt;e.getAnimations().forEach(a=>a.cancel());A(e,[{opacity:0,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.2,.72,.24,1)'})})};
 swap(ch.title,r.title);swap(ch.markLabel,r.name);ch.help.style.display='none';
 ch.marks.forEach((m,k)=>{const sel=k==i,was=m.fill.getAttribute('fill-opacity')>.5;m.b.setAttribute('aria-current',sel?'true':'false');A(m.fill,[{fillOpacity:m.fill.getAttribute('fill-opacity')},{fillOpacity:sel?.95:0}],{duration:anim?520:1});m.fill.setAttribute('fill-opacity',sel?.95:0);m.dot.setAttribute('fill',sel?'#a86a22':C.ink);
  if(sel&&!was&&anim&&!RM)A(m.bl,[{transform:'scale(.82) rotate(-8deg)'},{transform:'scale(1.12) rotate(3deg)',offset:.6},{transform:'scale(1) rotate(0)'}],{duration:620,easing:'cubic-bezier(.2,.72,.24,1)'})})}
function chromeVisible(v,d=500){[APP.layers.chrome,APP.layers.tail].forEach(L=>{L.style.visibility='visible';A(L,[{opacity:getComputedStyle(L).opacity},{opacity:v?1:0}],{duration:RM?1:d}).then(()=>{if(!v)L.style.visibility='hidden'})})}
// G5-natural diya sound toggle (approved): irregular flicker, gutter, ember, smoke wisp, spark relight
const DIYA_LABEL={on:'page sounds on',off:'page sounds off',helpOn:'tap to turn off',helpOff:'tap to turn on'}; // swap the diya wording here
function fbm(seed){const a=vnoise(seed),b=vnoise(seed+17),c=vnoise(seed+41);return t=>a(t)*.55+b(t*2.17)*.3+c(t*4.73)*.15}
function vnoise(sd){const g=[];for(let i=0;i<512;i++)g.push(Math.abs(Math.sin(i*127.1+sd*311.7)*43758.5453%1));return x=>{const i=Math.floor(x),f=x-i,u=f*f*(3-2*f);const a=g[i&511],b=g[(i+1)&511];return (a+(b-a)*u)*2-1}}
function buildDiya(Lyr){const btn=H('button',{pointerEvents:'auto'},Lyr);btn.className='sound-toggle';btn.setAttribute('aria-pressed',String(APP.sound));btn.setAttribute('aria-label','page sounds '+(APP.sound?'on':'off'));
 const hw=S('svg',{class:'hwash',width:'100%',height:'100%',preserveAspectRatio:'none',viewBox:'0 0 160 52',style:'position:absolute;overflow:visible'},btn);seed(63);washPath(hw,wobRect(4,4,152,44,[3,3,3,3],12),C.wash,.5);
 const rs=S('svg',{class:'ring',width:'100%',height:'100%',preserveAspectRatio:'none',viewBox:'0 0 160 60',style:'position:absolute;inset:0;overflow:visible'},btn);seed(61);const rd=wobRect(2,2,156,56,[1.2,1.2,1.2,1.2],12);inkPath(rs,rd,{stroke:C.raised,'stroke-width':5,'vector-effect':'non-scaling-stroke',filter:''});inkPath(rs,rd,{stroke:C.ink,'stroke-width':2,'vector-effect':'non-scaling-stroke'});
 const s=S('svg',{width:54,height:60,viewBox:'0 0 60 60',class:'diya',style:'overflow:visible;display:block;position:relative'},btn);
 const glow=S('circle',{cx:30,cy:25,r:17,fill:C.wash,opacity:.4,filter:'url(#bleed)'},s);
 const bowl='M10 37 C14 48 46 48 50 37 C41 40.5 19 40.5 10 37Z';const bowlLight=washPath(s,'M14 40 C22 43 38 43 46 40',C.wash,.6);washPath(s,bowl,C.terra,.55);inkPath(s,bowl);inkPath(s,'M27 37 L30 35 L33 37',{'stroke-width':1.2});
 const fl=S('g',{},s);const fw=washPath(fl,'',C.wash,1);const core=washPath(fl,'',C.lamp,.6);const fo=inkPath(fl,'',{'stroke-width':1.3});
 const ember=S('circle',{cx:30,cy:35.2,r:1.5,fill:'#c8452a',opacity:0},s);const emGlow=S('circle',{cx:30,cy:35,r:3.6,fill:'#e0703a',opacity:0,filter:'url(#bleed)'},s);
 const spark=S('circle',{cx:30,cy:34.5,r:1.2,fill:'#fff3c4',opacity:0},s);
 const smokeG=S('g',{},s);const SEG=34;const segs=[];for(let i=0;i<SEG;i++)segs.push(S('path',{fill:'none',stroke:'#8d8478','stroke-linecap':'round',opacity:0},smokeG));
 const word=H('span',{},btn);word.className='word';word.innerHTML=`<span class="w-on">${DIYA_LABEL.on}</span><span class="w-off">${DIYA_LABEL.off}</span>`;const hp=H('span',{},btn);hp.className='help';hp.innerHTML=`<span class="h-on">${DIYA_LABEL.helpOn}</span><span class="h-off">${DIYA_LABEL.helpOff}</span>`;btn.dataset.lbl=APP.sound?'on':'off';let lblT=0;const setLbl=(v,d)=>{clearTimeout(lblT);if(!d){btn.dataset.lbl=v;return}lblT=setTimeout(()=>btn.dataset.lbl=v,d)};
 const seedBase=10,nSway=fbm(seedBase+1),nH=fbm(seedBase+2),nB=fbm(seedBase+3),nW=fbm(seedBase+4),nG=vnoise(seedBase+5),nS=fbm(seedBase+6);
 // state
 let ang=0,vel=0,gust=0,nextGust=performance.now()+1200+Math.random()*2000,last=performance.now();
 let L=1,mode='lit',t0=0,lean=0,flare=0,emberA=0,smoke=[],emitting=false,emitUntil=0,relight=null;
 const flamePath=(h,bx,wd)=>{// base at wick, tip bends more than the body
  const by=36,ty=by-23*h,mx=30+bx*.45;const hw=5.5*wd;
  return `M30 ${by} C${30-hw} ${by-5*h} ${mx-hw*.75} ${by-13*h} ${30+bx} ${ty} C${mx+hw*.75} ${by-13*h} ${30+hw} ${by-5*h} 30 ${by}Z`};
 const corePath=(h,bx,wd)=>{const by=35,ty=by-11*h,hw=2.6*wd;return `M30 ${by} C${30-hw} ${by-3*h} ${30-hw*.6+bx*.2} ${by-7*h} ${30+bx*.35} ${ty} C${30+hw*.6+bx*.2} ${by-7*h} ${30+hw} ${by-3*h} 30 ${by}Z`};
 function draw(now){const dt=Math.min(.05,(now-last)/1000);last=now;const t=now/1000;
  // sway: layered noise drives a damped spring, gusts kick it
  if(now>nextGust&&mode=='lit'){gust=(Math.random()<.5?-1:1)*(4+Math.random()*7);nextGust=now+2200+Math.random()*4500}
  const drive=nSway(t*1.1)*3.2+nSway(t*3.3+20)*1.1+gust+lean;gust*=Math.exp(-dt*2.6);
  vel+=(-55*(ang-drive)-6.5*vel)*dt;ang+=vel*dt;
  let h=1+nH(t*2.1)*.07+nH(t*6.3+5)*.035-Math.abs(gust)*.008,wd=1+nW(t*2.7)*.06-(h-1)*.5;let br=.86+nB(t*2.5)*.1+nB(t*8+3)*.04;
  // guttering on the way out
  if(mode=='out'){const p=Math.min(1,(now-t0)/780);const gutter=nG(t*22)*.18*p;lean=-7*p;
   const fl2=p>.62&&p<.78?Math.sin((p-.62)/.16*Math.PI)*.35:0;L=Math.max(0,(1-p)**1.4*(1+gutter)+fl2*(1-p)*1.6);br*=.7+.3*(1-p)+fl2;
   if(p>=1){mode='dark';L=0;lean=0}}
  if(mode=='in'){const p=Math.min(1,(now-t0)/520);const back=1+2.2*Math.pow(p-1,3)+1.2*Math.pow(p-1,2);L=Math.max(0,back*(1+nG(t*18)*.12*(1-p)));if(p>=1){mode='lit';L=1}}
  const bx=Math.sin(ang*Math.PI/180)*23*h*.9*(L>0?1:0);
  const hh=h*L,ww=wd*(0.55+.45*Math.min(1,L));
  if(L>.01){fw.setAttribute('d',flamePath(hh,bx,ww));fo.setAttribute('d',flamePath(hh,bx,ww));core.setAttribute('d',corePath(hh,bx,ww*.95));fl.style.opacity=Math.min(1,L*1.4)}else fl.style.opacity=0;
  core.setAttribute('fill-opacity',.4+.32*br);fo.setAttribute('stroke-opacity',.6+.4*Math.min(1,L));
  // glow follows the flame intensity
  const I=Math.min(1.3,L)*br;glow.setAttribute('opacity',(.26+.2*br)*I);glow.setAttribute('r',13+5*I+nB(t*3)*.6);glow.setAttribute('cx',30+bx*.3);bowlLight.setAttribute('fill-opacity',.25+.4*I);
  // ember
  if(emberA>0){const e=emberA*(.85+nG(t*9)*.15);ember.setAttribute('opacity',e);emGlow.setAttribute('opacity',e*.55)}else{ember.setAttribute('opacity',0);emGlow.setAttribute('opacity',0)}
  // smoke wisp: particles leave the wick, rise, drift with noise, widen and thin out
  if(emitting&&now<emitUntil&&now-(smoke.at(-1)?.b||0)>45)smoke.push({b:now,x:30,y:34});if(now>=emitUntil)emitting=false;
  smoke=smoke.filter(p=>now-p.b<3200);
  smoke.forEach(p=>{const a=(now-p.b)/1000;p.y=34-a*11-a*a*1.5;p.x=30+nS(a*.9+p.b*.0007)*a*5.5+nS(t*.6+p.y*.08)*a*2.2});
  for(let i=0;i<SEG;i++){const a=smoke[i],b=smoke[i+1];const sg=segs[i];if(!a||!b){sg.setAttribute('opacity',0);continue}
   const age=(now-a.b)/3200;const strength=Math.min(1,(emitUntil-a.b)/900);const op=Math.max(0,(1-age)**1.8*.55*Math.min(1,age*12))*Math.max(.15,strength);
   sg.setAttribute('d',`M${a.x} ${a.y} L${b.x} ${b.y}`);sg.setAttribute('stroke-width',.7+age*3.2);sg.setAttribute('opacity',op)}
 }
 let raf;const loop=now=>{draw(now);raf=requestAnimationFrame(loop)};
 const still=()=>{fw.setAttribute('d',flamePath(1,0,1));fo.setAttribute('d',flamePath(1,0,1));core.setAttribute('d',corePath(1,0,1));glow.setAttribute('opacity',.36)};
 if(RM)still();else raf=requestAnimationFrame(loop);
 const dimDiya=v=>s.style.filter=v?'grayscale(1) opacity(.75)':'';
 const off=(quiet)=>{btn.setAttribute('aria-pressed','false');btn.setAttribute('aria-label','page sounds off');setLbl('off',RM||quiet?0:360);if(RM||quiet){mode='dark';L=0;fl.style.opacity=0;glow.setAttribute('opacity',0);dimDiya(1);return}
  mode='out';t0=performance.now();
  setTimeout(()=>{emberA=1;emitting=true;emitUntil=performance.now()+1300;const e0=performance.now();const f=()=>{const p=(performance.now()-e0)/1500;emberA=Math.max(0,1-p)**1.3;if(p<1&&mode!='in')requestAnimationFrame(f);else if(mode!='in')emberA=0};f()},620);
  setTimeout(()=>{if(mode=='dark')dimDiya(1)},2400)};
 const on=()=>{btn.setAttribute('aria-pressed','true');btn.setAttribute('aria-label','page sounds on');setLbl('on',RM?0:260);dimDiya(0);if(RM){mode='lit';L=1;still();fl.style.opacity=1;return}
  emitting=false;emberA=0;spark.style.transformOrigin='30px 34.5px';spark.setAttribute('opacity',1);A(spark,[{opacity:1,transform:'scale(.4)'},{opacity:1,transform:'scale(1.6)',offset:.4},{opacity:0,transform:'scale(.6)'}],{duration:200,easing:'ease-out'}).then(()=>spark.setAttribute('opacity',0));
  setTimeout(()=>{mode='in';t0=performance.now();vel=6},110)};
 btn.addEventListener('click',()=>{APP.sound=!APP.sound;localStorage.setItem('otla.sound',APP.sound?'on':'off');APP.sfx.push({name:APP.sound?'sound-on':'sound-off',t:performance.now()});APP.sound?on():off();sfxSet(APP.sound?'diya-relight':'diya-blowout',true);if(APP.sound)sfxLazy();if(!APP.sound&&APP.player)musicQuiet()});
 if(!APP.sound)off(true);APP.diya=btn}
// opt-in music player, option C cassette card: tape window with two reels, gold progress line (click or drag to seek), prev / play-pause / next, gold off
// audio: two or more decks through Web Audio gains; every change is an equal-power crossfade that starts from wherever the gains are right now
const TRACKS=[{name:'the night yard',where:"you're in the night yard",dur:1004.32,src:'music/night-yard.mp3'},{name:'the overnight flight',where:"you're on the overnight flight",dur:300.06,src:'music/overnight-flight.mp3'},{name:'cherry blossom',where:"you're under the cherry blossoms",dur:808.0,src:'music/cherry-blossom.mp3',opus:'music/cherry-blossom.opus?v=20261116a'},{name:'space',where:"you're in space",dur:900.0,src:'music/space.mp3',opus:'music/space.opus?v=20261116a'},{name:'minecraft',where:"you're in a minecraft world",dur:846.0,src:'music/minecraft.mp3',opus:'music/minecraft.opus'},{name:'eren and mikasa',where:"you're with eren and mikasa",dur:900.0,src:'music/eren-and-mikasa.mp3',opus:'music/eren-and-mikasa.opus'}];function canPlayOpus(){if(canPlayOpus.v==null){try{canPlayOpus.v=/probably|maybe/.test((document.createElement('audio').canPlayType('audio/ogg; codecs=opus')||''))}catch(e){canPlayOpus.v=false}}return canPlayOpus.v}function trackSrc(t){return (t.opus&&canPlayOpus())?t.opus:t.src}
const GOLD='#83531a',XF=3,MVOL=.32;
function buildPlayer(L){const P=APP.player={i:0,state:'idle',decks:[]};const PX=958,PY=680,PWd=272,PHt=88;
 const box=H('div',{position:'absolute',left:PX+'px',top:PY+'px',width:PWd+'px',height:PHt+'px',pointerEvents:'auto'},L);P.box=box;
 const s=S('svg',{width:PWd,height:PHt,style:'position:absolute;left:0;top:0;overflow:visible'},box);
 const circ=(g,cx,cy,r,sd,w=1.6)=>{seed(sd);const c=[];for(let k=0;k<=16;k++){const a=k/16*Math.PI*2;c.push([cx+r*Math.cos(a)+jit(.6),cy+r*Math.sin(a)+jit(.6)])}return inkPath(g,smooth(c),{'stroke-width':w})};
 seed(101);inkPath(s,wobRect(1,1,PWd-2,PHt-2,[1,1,1,1],22),{'stroke-width':1.5});seed(102);inkPath(s,wobRect(12,8,248,30,[1,1,1,1],16),{'stroke-width':1.1});
 P.reels=[[32,23,103],[240,23,105]].map(([cx,cy,sd])=>{const g=S('g',{class:'reel',style:`transform-origin:${cx}px ${cy}px`},s);circ(g,cx,cy,8,sd,1.3);circ(g,cx,cy,2.5,sd+1,1);inkPath(g,`M${cx} ${cy-7} L${cx} ${cy-3.5} M${cx+6} ${cy+3.6} L${cx+3} ${cy+1.8} M${cx-6} ${cy+3.6} L${cx-3} ${cy+1.8}`,{'stroke-width':1});return g});
 // title sits in the tape window, clipped with padding so it never runs under the reels
 {const nb=H('div',{},box);nb.className='pname';
  const live=H('span',{},nb);live.className='sr';live.setAttribute('aria-live','polite');
  const mk=()=>{const layer=H('div',{},nb);layer.className='pname-layer';layer.setAttribute('aria-hidden','true');
   const track=H('div',{},layer);track.className='pname-track';
   const a=H('span',{},track);a.className='pname-text';
   const b=H('span',{},track);b.className='pname-dup';b.setAttribute('aria-hidden','true');
   return {layer,track,a,b}};
  const ly=[mk(),mk()];let cur=0;ly[0].a.textContent='music, if you like';live.textContent='music, if you like';ly[1].layer.style.opacity=0;
  const GAP=48,SPEED=36,PAUSE=1.8,reduce=()=>RM||matchMedia('(prefers-reduced-motion: reduce)').matches;
  const layout=slot=>{const {layer,track,a,b}=slot;track.getAnimations().forEach(an=>an.cancel());track.style.transform='';b.textContent='';b.hidden=true;layer.classList.remove('is-long','is-reduce');
   const avail=layer.clientWidth,tw=a.scrollWidth;
   if(tw<=avail+0.5)return
   layer.classList.add('is-long');
   if(reduce()){layer.classList.add('is-reduce');return}
   b.textContent=a.textContent;b.hidden=false;b.style.marginLeft=GAP+'px';
   const dist=tw+GAP,dur=(PAUSE+dist/SPEED)*1000,hold=PAUSE/(PAUSE+dist/SPEED);
   track.animate([{transform:'translateX(0)',offset:0},{transform:'translateX(0)',offset:hold},{transform:`translateX(-${dist}px)`,offset:1}],{duration:dur,iterations:Infinity,easing:'linear'})};
  const setName=v=>{if(ly[cur].a.textContent==v)return;live.textContent=v;
   if(RM){ly[cur].a.textContent=v;layout(ly[cur]);return}
   const nx=1-cur;ly[nx].a.textContent=v;layout(ly[nx]);ly[nx].layer.style.opacity=1;ly[cur].layer.style.opacity=0;cur=nx};
  P.name={get textContent(){return ly[cur].a.textContent},set textContent(v){setName(v)}};
  const refit=()=>{layout(ly[0]);layout(ly[1]);return true};APP.fits.add(refit);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(refit);else requestAnimationFrame(refit);
  try{matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',refit)}catch(e){}}
 // progress line, x 44..228 at y 48; the hit strip is taller than the line
 const X0=44,X1=228,LY=48;seed(107);inkPath(s,`M${X0} ${LY} Q120 47.5 ${X1} ${LY}`,{'stroke-width':.9,opacity:.45});
 P.bar=S('path',{d:`M${X0} ${LY} L${X0} ${LY}`,fill:'none',stroke:GOLD,'stroke-width':2.2,'stroke-linecap':'round'},s);P.knob=circ(S('g',{},s),0,0,3,108,1.4).parentNode;P.knob.setAttribute('transform',`translate(${X0} ${LY})`);
 P.t0=H('div',{position:'absolute',left:'10px',top:'40px',width:'32px',fontFamily:'Kalam,cursive',fontSize:'11px',lineHeight:'14px',color:C.inkSoft},box,'0:00');
 P.t1=H('div',{position:'absolute',left:'230px',top:'40px',width:'32px',textAlign:'right',fontFamily:'Kalam,cursive',fontSize:'11px',lineHeight:'14px',color:C.inkSoft},box,'0:00');
 /* QA fix: the seek box sits 3px higher so it ends where the player buttons begin *//* audit fix (16 nov): the hit strip is 28px tall (target size). it grows upward into the lower edge of the tape window, where nothing is clickable, and stops where the player buttons begin; the drawn line stays thin */const hit=H('div',{position:'absolute',left:X0-6+'px',top:LY-22+'px',width:X1-X0+12+'px',height:'28px',cursor:'pointer',touchAction:'none'},box);hit.setAttribute('role','slider');hit.setAttribute('aria-label','seek');hit.tabIndex=0;P.seek=hit;seekAria(0,0);
 const frac=e=>{const r=hit.getBoundingClientRect();return Math.max(0,Math.min(1,(e.clientX-r.left-6*r.width/(X1-X0+12))/(r.width*(X1-X0)/(X1-X0+12))))};let drag=null;
 hit.addEventListener('pointerdown',e=>{e.preventDefault();hit.setPointerCapture(e.pointerId);drag=frac(e);drawProg(drag)});
 hit.addEventListener('pointermove',e=>{if(drag==null)return;drag=frac(e);drawProg(drag)});
 const upd=e=>{if(drag==null)return;const f=drag;drag=null;musicSeek(f)};hit.addEventListener('pointerup',upd);hit.addEventListener('pointercancel',upd);
 hit.addEventListener('keydown',e=>{const st=e.key=='ArrowRight'?10:e.key=='ArrowLeft'?-10:0;if(!st)return;e.preventDefault();const du=musicDur(),d=musicLive(),now=d?d.a.currentTime:(APP.player.pend&&APP.player.pend.i==APP.player.i?APP.player.pend.f*du:0);if(du>0)musicSeek(Math.max(0,Math.min(1,(now+st)/du)))});
 P.dragging=()=>drag!=null;
 // controls row
 const y=54,z=30;const icon=(x,lab,sd,draw)=>{const c=ctl(box,x,y,z,z,lab,sd);lampWash(c.s,0,0,z,z,.6,sd+1);draw(c.s);return c.b};
 const prevD=g=>{inkPath(g,`M${z*.26} ${z*.24} L${z*.27} ${z*.76}`,{'stroke-width':1.6});inkPath(g,`M${z*.76} ${z*.24} L${z*.36} ${z*.5} L${z*.76} ${z*.76} Z`,{'stroke-width':1.6})};
 const nextD=g=>{inkPath(g,`M${z*.74} ${z*.24} L${z*.73} ${z*.76}`,{'stroke-width':1.6});inkPath(g,`M${z*.24} ${z*.24} L${z*.64} ${z*.5} L${z*.24} ${z*.76} Z`,{'stroke-width':1.6})};
 P.prevB=icon(80,'previous song',111,prevD);P.nextB=icon(162,'next song',113,nextD);
 const pb=ctl(box,121,y,z,z,'play music',115);lampWash(pb.s,-2,-2,z+4,z+4,.6,116);circ(pb.s,z/2,z/2,15,109);P.icon=inkPath(pb.s,'',{'stroke-width':1.7});P.btn=pb.b;
 P.setIcon=pl=>{P.icon.setAttribute('d',pl?`M${z*.38} ${z*.27} L${z*.37} ${z*.73} M${z*.62} ${z*.27} L${z*.63} ${z*.73}`:`M${z*.36} ${z*.26} L${z*.76} ${z*.5} L${z*.36} ${z*.74} Z`);pb.b.setAttribute('aria-label',pl?'pause music':'play music')};P.setIcon(false);
 const off=H('button',{position:'absolute',left:'204px',top:'58px',fontFamily:'Kalam,cursive',fontSize:'13px',lineHeight:'18px',color:GOLD,pointerEvents:'auto'},box,'<span style="border-bottom:1px solid '+GOLD+'">music off</span>');off.className='lnk hit tap';tap44(off,{down:true});off.style.color=GOLD;P.off=off;
 [pb.b,P.prevB,P.nextB].forEach(b=>b.classList.add('pctl'));pb.b.addEventListener('click',()=>{if(P.state=='playing'){sfxSet('cassette-pause');musicPause();return}const lit=APP.sound;musicTry(P.i);// pressing play with the diya out relights it first; the click waits a beat so the two do not pile up
  if(lit)sfxSet('cassette-play');else setTimeout(()=>sfxSet('cassette-play'),350)});P.prevB.addEventListener('click',()=>musicSkip(-1));P.nextB.addEventListener('click',()=>musicSkip(1));
 // track lengths are written into TRACKS (measured from the files with ffprobe), so the time shows before anything plays
 // and no audio is fetched until a song is actually played
 if(P.t1&&P.state!='playing'&&P.state!='paused')P.t1.textContent=fmt(TRACKS[P.i].dur);off.addEventListener('click',()=>musicStop());
 const tick=()=>{requestAnimationFrame(tick);const d=musicDeck();if(!d||P.dragging())return;const du=d.a.duration;if(isFinite(du)&&du>0){drawProg(d.a.currentTime/du);
   if(P.state=='playing'&&!d.out&&!d.looping&&d.a.currentTime>du-XF-.2){d.looping=true;musicTry(P.i,0,true,true)}}};requestAnimationFrame(tick)}
const fmt=t=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
function seekAria(cur,dur){const h=APP.player&&APP.player.seek;if(!h)return;dur=isFinite(dur)?Math.round(dur):0;cur=Math.round(Math.min(cur||0,dur));h.setAttribute('aria-valuemin','0');h.setAttribute('aria-valuemax',String(dur));h.setAttribute('aria-valuenow',String(cur));h.setAttribute('aria-valuetext',fmt(cur)+' of '+fmt(dur))}
function drawProg(f){const P=APP.player,du=musicDur();const x=44+184*f;P.bar.setAttribute('d',`M44 48 L${x.toFixed(1)} 48`);P.knob.setAttribute('transform',`translate(${x.toFixed(1)} 48)`);if(du>0){P.t0.textContent=fmt(f*du);P.t1.textContent=fmt(du);seekAria(f*du,du)}}
function musicDeck(){const P=APP.player;return P&&P.decks.filter(d=>!d.out).slice(-1)[0]}
// bug fix (16 nov): the deck of the track the player is on (P.i) once its length is known, and that length (the file's own, else the one in TRACKS)
function musicLive(){const P=APP.player,d=musicDeck();return d&&d.i==P.i&&isFinite(d.a.duration)?d:null}
function musicDur(){const P=APP.player,d=musicLive();return d?d.a.duration:(TRACKS[P.i].dur||0)}
function musicCtx(){const P=APP.player;if(!P.ctx){const AC=window.AudioContext||window.webkitAudioContext;P.ctx=new AC();P.master=P.ctx.createGain();P.master.gain.value=MVOL;P.master.connect(P.ctx.destination)}if(P.ctx.state=='suspended')P.ctx.resume().catch(()=>{});return P.ctx}
// gain envelope bookkeeping so a new fade always starts from the exact current level (no dip, no jump on rapid presses)
function gNow(d){const c=APP.player.ctx.currentTime,e=d.env;if(!e)return d.g.gain.value;const p=Math.max(0,Math.min(1,(c-e.t)/e.d));return e.f(p)}
function fade(d,to,dur){const ctx=APP.player.ctx,from=gNow(d),t=ctx.currentTime+.01;let g=d.g.gain;
 // firefox will not cancel a gain curve that is still running, so a fresh gain node takes over instead of throwing
 try{g.cancelScheduledValues(0);g.setValueAtTime(from,t)}catch(e){const n=ctx.createGain();n.gain.value=from;try{d.src.disconnect()}catch(_){}d.src.connect(n);n.connect(APP.player.master);try{d.g.disconnect()}catch(_){}d.g=n;g=n.gain;g.setValueAtTime(from,t)}
dur=Math.max(.05,dur);
 const f=to>from?p=>from+(to-from)*Math.sin(p*Math.PI/2):p=>to+(from-to)*Math.cos(p*Math.PI/2);const N=64,curve=new Float32Array(N);for(let i=0;i<N;i++)curve[i]=f(i/(N-1));
 try{g.setValueCurveAtTime(curve,t,dur)}catch(e){g.linearRampToValueAtTime(to,t+dur)}d.env={t,d:dur,f};return dur}
function newDeck(i){const P=APP.player,ctx=musicCtx();const a=new Audio();a.crossOrigin='anonymous';a.preload='auto';a.src=trackSrc(TRACKS[i]);const src=ctx.createMediaElementSource(a),g=ctx.createGain();g.gain.value=0;src.connect(g);g.connect(P.master);const d={a,g,src,i,env:null};P.decks.push(d);
 // a seek made while nothing was playing (or while this track was loading) starts the track there
 if(P.pend&&P.pend.i==i){const at=P.pend.f*(TRACKS[i].dur||0);P.pend=null;try{a.currentTime=at}catch(e){}a.addEventListener('loadedmetadata',()=>{if(Math.abs(a.currentTime-at)>1)a.currentTime=at},{once:true})}
 return d}
function retire(d,dur){d.out=true;fade(d,0,dur);clearTimeout(d.kt);d.kt=setTimeout(()=>{d.a.pause();d.a.removeAttribute('src');try{d.g.disconnect()}catch(e){}const P=APP.player;P.decks=P.decks.filter(x=>x!==d)},dur*1000+200)}
async function musicTry(i,failed=0,xf=false,loop=false){const P=APP.player;if(!APP.sound&&APP.diya)APP.diya.click();i=((i%TRACKS.length)+TRACKS.length)%TRACKS.length;
 const cur=musicDeck();
 // resume a paused deck of the same track instead of restarting it
 if(!xf&&cur&&cur.i==i&&P.state=='paused'){P.state='playing';try{await cur.a.play()}catch(e){}fade(cur,1,.6);musicUI();return}
 P.i=i;const tr=TRACKS[i];if(P.state!='playing'&&!xf)P.name.textContent='finding '+tr.name+'...';
 // bug fix (16 nov): a track that finishes loading after a newer request (next, previous, another play) must not take over;
 // before, a slow first track could retire the newer one and keep playing under the new track's name
 const my=P.req=(P.req||0)+1;
 const g0=P.gen||0;const d=newDeck(i);let ok=true;try{await d.a.play()}catch(e){ok=false}
 if(P.req!==my){retire(d,.05);return}
 // pause or sound off pressed while this track was loading can abort its play(): not a failure. keep it paused (so play resumes it), or drop it after a stop
 if(!ok&&(P.gen||0)!=g0&&!d.out){if(P.state=='paused'){P.decks.filter(x=>x!==d&&!x.out).forEach(x=>retire(x,.3));d.a.pause();musicUI()}else retire(d,.05);return}
 // pause or music off pressed while this track was still loading: respect it instead of starting anyway
 if(ok&&(P.gen||0)!=g0&&!d.out){P.decks.filter(x=>x!==d&&!x.out).forEach(x=>retire(x,.3));if(P.state=='paused'){fade(d,0,.05);d.a.pause();musicUI()}else retire(d,.05);return}
 if(!ok||!musicDeck()||d.out){if(d.out)return;retire(d,.05);if(failed+1<TRACKS.length&&!xf)return musicTry(i+1,failed+1);P.state='failed';P.name.textContent='the music is resting';P.setIcon(false);musicReels();return showMusicFail()}
 const wasPlaying=P.state=='playing';P.decks.filter(x=>x!==d&&!x.out).forEach(x=>retire(x,wasPlaying?XF:.3));
 fade(d,1,wasPlaying||loop?XF:1.2);P.state='playing';musicUI()}
// next and previous work in every state: the line and the time switch at once, then the track starts (or crossfades if one is playing)
function musicSkip(dir){const P=APP.player;const i=((P.i+dir)%TRACKS.length+TRACKS.length)%TRACKS.length;P.i=i;P.req=(P.req||0)+1;P.pend=null;P.name.textContent=TRACKS[i].where;
 const du=TRACKS[i].dur;P.bar.setAttribute('d','M44 48 L44 48');P.knob.setAttribute('transform','translate(44 48)');P.t0.textContent='0:00';P.t1.textContent=isFinite(du)?fmt(du):'0:00';
 // QA fix: rapid presses only move the line; the track starts 220ms after the last press, so no pile of half-loaded decks
 clearTimeout(P.skt);P.skt=setTimeout(()=>musicTry(P.i,0,true),220)}
function musicSeek(f){f=Math.max(0,Math.min(.995,+f||0));const P=APP.player,d=musicLive();
 // nothing of this track is playing yet: remember the spot, and the track starts there when it plays
 if(!d){P.pend={i:P.i,f};drawProg(f);return}
if(P.state!='playing'){d.a.currentTime=f*d.a.duration;drawProg(f);return}
 // short gentle dip around the jump
 fade(d,0,.18);clearTimeout(P.st);P.st=setTimeout(()=>{d.a.currentTime=f*d.a.duration;d.looping=false;fade(d,1,.35)},200)}
// bug fix (16 nov): pause every live deck (an older track still sounding while the next one loads used to keep playing)
function musicPause(){const P=APP.player,d=musicDeck();if(!d)return;P.gen=(P.gen||0)+1;P.state='paused';const live=P.decks.filter(x=>!x.out);live.forEach(x=>fade(x,0,.5));clearTimeout(P.pt);P.pt=setTimeout(()=>{if(P.state=='paused')live.forEach(x=>x.a.pause())},560);musicUI()}
// sound off (the diya): music stops sounding in every state. a skip waiting to start is cancelled, a playing track pauses,
// and a first track that is still loading is dropped (before, those two cases started playing with the sound off)
function musicQuiet(){const P=APP.player;clearTimeout(P.skt);if(P.state=='playing')musicPause();else if(P.state!='paused'&&P.decks.some(d=>!d.out)){P.req=(P.req||0)+1;musicStop()}}
function musicStop(){const P=APP.player;if(!P)return;P.gen=(P.gen||0)+1;P.pend=null;P.decks.forEach(d=>{if(!d.out)retire(d,P.ctx?.8:.05)});P.state='idle';P.name.textContent='music, if you like';P.setIcon(false);musicReels();setTimeout(()=>{if(P.state=='idle'){drawProgIdle()}},900)}
function drawProgIdle(){const P=APP.player;P.bar.setAttribute('d','M44 48 L44 48');P.knob.setAttribute('transform','translate(44 48)');P.t0.textContent='0:00';const du=TRACKS[P.i].dur;P.t1.textContent=isFinite(du)?fmt(du):'0:00';seekAria(0,du)}
function musicUI(){const P=APP.player;P.name.textContent=TRACKS[P.i].where;P.setIcon(P.state=='playing');musicReels()}
function musicReels(){const P=APP.player;P.reels.forEach(r=>r.classList.toggle('spin',P.state=='playing'&&!RM))}

// batch 7: a small text control gets a real 44x44 css px box (at the current stage scale) from padding,
// with an equal negative margin so the words do not move; the underline and hover tint sit on the inner span
function tap44(el,o={}){el.style.padding='0';el.style.margin='0';el.classList.add('hit44');if(o.down)el.classList.add('down');if(el.tagName=='A')el.style.display='inline-block';APP.fits.add(()=>window.hitcap&&hitcap())}
