// Otla Pages lo-fi: stage, scaling, sound, pointer overlay, time scale
const Q=new URLSearchParams(location.search);
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches||Q.get('rm')=='1';
const TS=+(Q.get('clock')||1); // time scale for long timers (lockout, 2 minute processing)
const W=1280,HH=800;
const APP={sound:localStorage.getItem('otla.sound')!=='off',busy:false,view:'room',room:0,visited:new Set(),sfx:[]};
function el(tag,cls,parent,html){const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;if(parent)parent.appendChild(e);return e}
function seed(v){_s=v}
// page sounds: fetched and decoded up front into Web Audio buffers, so a turn plays the instant it starts (no new Audio per turn)
const SFX={ctx:null,buf:{},raw:{},el:{}};
// the newer sounds come in variant sets (below). they ship as opus with an mp3 fallback, tested the same way as the music, and load after the first tap
// so the page itself stays as light as before. the older flips and the two old book sounds stay mp3 and load up front as they always did
const SETS={'diya-blowout':['diya-blowout-a','diya-blowout-b','diya-blowout-c'],'diya-relight':['diya-relight-a','diya-relight-b','diya-relight-c'],'cassette-play':['cassette-play-a','cassette-play-b'],'cassette-pause':['cassette-pause-a','cassette-pause-b'],
 'book-open':['book-open-a','book-open-b','book-open'],'book-close':['book-close-a','book-close-b','book-close'],'guestbook-note':['guestbook-note-a','guestbook-note-b']};
const SFX2=new Set(Object.values(SETS).flat().filter(n=>/-[abc]$/.test(n)));
// the two old book sounds were recorded much louder than the flips; their gain brings them to the same level as the rest
const SFXG={'book-open':.13,'book-close':.06};const sfxGain=n=>SFXG[n]||.55;
function sfxOpus(){if(sfxOpus.v==null){try{sfxOpus.v=/probably|maybe/.test(document.createElement('audio').canPlayType('audio/ogg; codecs=opus')||'')}catch(e){sfxOpus.v=false}}return sfxOpus.v}
function sfxUrl(n){return 'sound/'+n+(SFX2.has(n)&&sfxOpus()?'.opus':'.mp3')}
function sfxLoad(name){if(SFX.raw[name])return;SFX.raw[name]=fetch(sfxUrl(name)).then(r=>r.arrayBuffer()).catch(()=>null);
 // a sound that arrives after the audio context exists is decoded as it lands
 if(SFX.ctx)SFX.raw[name].then(ab=>ab&&SFX.ctx.decodeAudioData(ab.slice(0)).then(b=>SFX.buf[name]=b).catch(()=>{}));
 try{const a=new Audio(sfxUrl(name));a.preload='auto';a.volume=sfxGain(name);a.load();SFX.el[name]=a}catch(e){}}
function sfxLazy(){if(SFX.lazyDone)return;SFX.lazyDone=1;const go=()=>SFX2.forEach(sfxLoad);if(window.requestIdleCallback)requestIdleCallback(go,{timeout:1500});else setTimeout(go,300)}
function sfxCtx(){if(SFX.ctx)return SFX.ctx;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;SFX.ctx=new AC();
 Object.keys(SFX.raw).forEach(n=>SFX.raw[n].then(ab=>ab&&SFX.ctx.decodeAudioData(ab.slice(0)).then(b=>SFX.buf[n]=b).catch(()=>{})));return SFX.ctx}
['pointerdown','keydown','touchstart'].forEach(ev=>addEventListener(ev,e=>{if(e.isTrusted)APP.acted=true;const c=sfxCtx();if(c&&c.state=='suspended')c.resume().catch(()=>{});if(e.isTrusted&&APP.sound)sfxLazy()},{capture:true,passive:true}));
sfxLoad('page-turn');['flip2','flip3','flip4','book-close','book-open'].forEach(sfxLoad);
// page turns pick one of four flip sounds at random, never the same one twice in a row
const FLIPS=['page-turn','flip2','flip3','flip4'];let lastFlip=-1;function flipSfx(){let k;do{k=Math.floor(Math.random()*FLIPS.length)}while(k==lastFlip);lastFlip=k;sfx(FLIPS[k])}
function sfx(name,force){APP.sfx.push({name,t:performance.now(),on:APP.sound});if(!APP.sound&&!force)return;sfxLoad(name);const c=sfxCtx();
 if(c&&SFX.buf[name]&&c.state=='running'){const src=c.createBufferSource();src.buffer=SFX.buf[name];const g=c.createGain();g.gain.value=sfxGain(name);src.connect(g).connect(c.destination);src.start(0);return}
 try{const a=SFX.el[name];if(a){a.currentTime=0;a.play().catch(()=>{});SFX.el[name]=a.cloneNode();SFX.el[name].volume=sfxGain(name);SFX.el[name].load()}}catch(e){}}
// one variant from a set, at random, never the same one twice in a row (the same idea as the page turns). force plays it with the sound off:
// only the diya's own blow-out uses that, since it is the sound of the switch itself
const LASTV={};function sfxSet(set,force){const L=SETS[set];let k=0;if(L.length>1)do{k=Math.floor(Math.random()*L.length)}while(k==LASTV[set]);LASTV[set]=k;sfx(L[k],force)}
// two-tone focus ring (ink outer, paper inner) as an svg inside a control
function ring(btn,w,h,sd=91){const s=S('svg',{class:'ring',width:w+12,height:h+12,viewBox:`-6 -6 ${w+12} ${h+12}`},btn);seed(sd);const d=wobRect(-3,-3,w+6,h+6,[1,1,1,1],10);inkPath(s,d,{stroke:C.raised,'stroke-width':5,filter:''});inkPath(s,d,{stroke:C.ink,'stroke-width':2});return s}
// roughed lamp wash blob used for hover
function lampWash(svg,x,y,w,h,op=.55,sd=5){seed(sd);const d=wobRect(x,y,w,h,[3,3,3,3],12);return washPath(svg,d,C.wash,op,{class:'wash'})}
function buildStage(){const st=setup('','');st.lastElementChild.remove();// drop the reference label
 document.body.style.overflow='hidden';st.style.position='absolute';st.style.left='0';st.style.top='0';
 APP.ox=0;APP.oy=0;APP.fits=new Set();
 // desktop fit: exact 16:10 viewports keep the original letterbox path untouched; any other aspect grows the stage
 // to fill the viewport (same scale, no distortion) and centres the 1280x800 design inside it
 const fit=()=>{const s=Math.min(innerWidth/W,innerHeight/HH,1.5);APP.scale=s;document.documentElement.style.setProperty('--s',s.toFixed(4));const Wx=innerWidth/s,Hx=innerHeight/s,wide=Wx-W>.5||Hx-HH>.5;
  if(!wide){st.style.transform=`translate(${(innerWidth-W*s)/2}px,${(innerHeight-HH*s)/2}px) scale(${s})`;if(!APP.wide)return;}
  else st.style.transform=`translate(0px,0px) scale(${s})`;
  APP.wide=wide;APP.Wx=wide?Wx:W;APP.Hx=wide?Hx:HH;APP.ox=(APP.Wx-W)/2;APP.oy=(APP.Hx-HH)/2;
  st.style.width=APP.Wx+'px';st.style.height=APP.Hx+'px';
  const gr=st.querySelector(':scope>svg>rect[filter="url(#grain)"]'),g=gr&&gr.parentNode;if(g){g.setAttribute('width',APP.Wx);g.setAttribute('height',APP.Hx);g.firstElementChild.setAttribute('width',APP.Wx);g.firstElementChild.setAttribute('height',APP.Hx)}
  if(APP.layers)Object.values(APP.layers).forEach(l=>{l.style.left=APP.ox+'px';l.style.top=APP.oy+'px'});
  APP.fits.forEach(f=>{if(f()===false)APP.fits.delete(f)})};
 fit();addEventListener('resize',fit);APP.refit=fit;
 APP.layers={};const ZL=['room','chrome','over','book','top'];// stacking stays room, chrome, over, book, top; the dom (tab) order puts the sound toggle and the room chrome before the room
 /* tail (audit a11y-002): music player and footer, after the room in tab order, stacked with the chrome */['top','chrome','room','tail','over','book'].forEach(n=>{APP.layers[n]=H('div',{position:'absolute',left:0,top:0,width:W+'px',height:HH+'px',zIndex:10+ZL.indexOf(n=='tail'?'chrome':n)*20,pointerEvents:n=='room'?'auto':'none'},st)});if(APP.wide)fit();
 wallLayer(st);APP.tint=H('div',{position:'absolute',inset:0,opacity:0,pointerEvents:'none',zIndex:5},st);
 return st}
// viewport rect of the 1280x800 design frame (equals the stage rect on 16:10 screens)
function stageRect(){return (APP.layers?APP.layers.top:stage).getBoundingClientRect()}
// let a full-frame element (dim / page backdrop) bleed to the viewport edges on non-16:10 screens.
// its background moves to a child backdrop behind its content, so nothing inside shifts
function bleed(el){let bd=null;const f=()=>{if(!el.isConnected&&bd)return false;if(!APP.ox&&!APP.oy&&!bd)return;
  if(!bd){bd=H('div',{position:'absolute',zIndex:-1,pointerEvents:'auto',background:el.style.background});el.style.isolation='isolate';el.style.background='transparent';el.insertBefore(bd,el.firstChild)}
  Object.assign(bd.style,{left:-APP.ox+'px',top:-APP.oy+'px',width:APP.Wx+'px',height:APP.Hx+'px'})};
 f();APP.fits.add(f);return el}
function toStage(e){const r=stageRect();return [(e.clientX-r.left)/APP.scale,(e.clientY-r.top)/APP.scale]}
// pointer overlay for recordings: the approved arrow, a hand over draggable things, lamp ring on press
function recCursor(){document.body.classList.add('rec');initCursor(-50,-50);cur.el.style.zIndex=2000;
 const hand=H('div',{position:'absolute',left:0,top:0,zIndex:2000,pointerEvents:'none',opacity:0},stage,`<svg width="30" height="30" viewBox="0 0 30 30"><path d="M9 14 L9 6 Q9 4 11 4 Q13 4 13 6 L13 12 L13 4 Q13 2 15 2 Q17 2 17 4 L17 12 L17 5 Q17 3 19 3 Q21 3 21 5 L21 13 L21 8 Q21 6 23 6 Q25 6 25 8 L25 18 Q25 27 17 27 L15 27 Q10 27 7 22 L4 17 Q3 14 6 14 Q8 14 9 17 Z" fill="${C.raised}" stroke="${C.ink}" stroke-width="1.5" stroke-linejoin="round"/></svg>`);
 let down=false;const upd=e=>{[cur.x,cur.y]=toStage(e);const over=e.target.closest&&e.target.closest('.thread,.grab');cur.el.style.opacity=over?0:1;hand.style.opacity=over?1:0;hand.style.transform=`translate(${cur.x-15}px,${cur.y-12}px) scale(${down?.88:1})`;place(down?.88:1)};
 document.addEventListener('pointermove',upd,true);
 document.addEventListener('pointerdown',e=>{down=true;upd(e);const r=H('div',{position:'absolute',left:cur.x-14+'px',top:cur.y-14+'px',width:'28px',height:'28px',borderRadius:'50%',border:`1.5px solid ${C.lamp}`,zIndex:1998,pointerEvents:'none'},stage);A(r,[{transform:'scale(.3)',opacity:.9},{transform:'scale(1.5)',opacity:0}],{duration:420,easing:'ease-out'}).then(()=>r.remove())},true);
 document.addEventListener('pointerup',e=>{down=false;upd(e)},true)}

// keyboard vs mouse: rings show only after keyboard use; any mouse use clears them
(function(){const b=document.body;let lx=-1,ly=-1;
 document.addEventListener('keydown',e=>{if(['Tab','Enter',' ','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Escape','Home','End'].includes(e.key))b.classList.add('kbd')},true);
 document.addEventListener('pointerdown',()=>b.classList.remove('kbd'),true);
 document.addEventListener('pointermove',e=>{if(lx>=0&&Math.hypot(e.clientX-lx,e.clientY-ly)>6)b.classList.remove('kbd');lx=e.clientX;ly=e.clientY},true)})();
// focus trap for open dialogs; release(true) returns focus to the opener
const TRAPS=[];
function trapFocus(scope){const opener=document.activeElement;const get=typeof scope=='function'?scope:()=>[...scope.querySelectorAll('button,a[href],input,textarea,select,[tabindex]')].filter(e=>e.tabIndex>=0&&!e.disabled&&e.getClientRects().length&&getComputedStyle(e).visibility!='hidden');
 const t={};const k=e=>{if(e.key!='Tab'||TRAPS[TRAPS.length-1]!==t)return;const f=get();if(!f.length)return;e.preventDefault();const i=f.indexOf(document.activeElement);const n=e.shiftKey?(i<=0?f.length-1:i-1):(i<0||i==f.length-1?0:i+1);f[n].focus({preventScroll:true})};
 TRAPS.push(t);window.addEventListener('keydown',k,true);
 return (restore=true)=>{window.removeEventListener('keydown',k,true);const j=TRAPS.indexOf(t);if(j>=0)TRAPS.splice(j,1);if(restore&&opener&&opener.isConnected&&opener!==document.body)opener.focus({preventScroll:true})}}

// one polite live region for room changes and page turns (audit A22); visually hidden
// one tab stop for a wall of cards (writing, guestbook): tab lands on one card, arrow keys, home and end move between them
function rove(items,hint){items=items.filter(Boolean);if(!items.length)return;let cur=0;const set=k=>{cur=(k+items.length)%items.length;items.forEach((e,i)=>e.tabIndex=i==cur?0:-1)};set(0);
 if(hint){const h=document.createElement('span');h.className='sr';h.id='rove-'+Math.random().toString(36).slice(2,8);h.textContent=hint;items[0].parentNode.appendChild(h);items.forEach(e=>e.setAttribute('aria-describedby',h.id))}
 items.forEach((e,i)=>{e.addEventListener('focus',()=>set(i));e.addEventListener('keydown',ev=>{const k=ev.key=='ArrowRight'||ev.key=='ArrowDown'?cur+1:ev.key=='ArrowLeft'||ev.key=='ArrowUp'?cur-1:ev.key=='Home'?0:ev.key=='End'?items.length-1:null;
  if(k==null)return;ev.preventDefault();ev.stopPropagation();set(k);items[cur].focus()})})}
// short plain words of a piece for its card's accessible name: a poem's first line, or an essay's opening words
function pieceGist(t){let g='';try{const x=DATA.texts&&DATA.texts[t];if(Array.isArray(x)&&x[0])g=String(x[0]).split(/<br\s*\/?>/i)[0];else if(DATA.teasers&&DATA.teasers[t])g=String(DATA.teasers[t])}catch(e){}
 g=g.replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();if(g.length>110){g=g.slice(0,110);g=g.slice(0,g.lastIndexOf(' '))+'…'}return g}
function liveSay(t){let r=document.getElementById('live');if(!r){r=document.createElement('div');r.id='live';r.className='sr';r.setAttribute('aria-live','polite');document.body.appendChild(r)}r.textContent=t}

// rough ink on every primary button and text field: a double-pass wobbly border and a painted wash, drawn in SVG instead of a CSS border
function roughen(el){if(el._rough||!el.isConnected)return;const w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;el._rough=1;
 const isInp=el.matches('.inp');let host=el;
 if(isInp){host=document.createElement('div');host.className='rough-wrap';host.style.cssText='position:relative;width:100%';el.parentNode.insertBefore(host,el);host.appendChild(el)}
 else if(getComputedStyle(el).position=='static')el.style.position='relative';
 const svg=S('svg',{class:'rough-svg',width:w,height:h,style:'position:absolute;left:0;top:0;overflow:visible;pointer-events:none;z-index:0'});const keep=_s;seed(w*7+h*3+(isInp?11:0));
 const d=wobRect(1,1,w-2,h-2,[1.1,1.1,1.1,1.1],18);
 if(isInp){S('path',{d,fill:'#fbf7ef'},svg)}else S('path',{d,fill:C.lamp,'fill-opacity':.42,filter:'url(#wet)',class:'rb-wash'},svg);
 inkPath(svg,d,{'stroke-width':1.6,class:'rb-ink'});inkPath(svg,wobRect(2,1.5,w-3.5,h-3,[1.3,1.3,1.3,1.3],18),{'stroke-width':.9,opacity:.5,filter:'url(#rough2)',class:'rb-ink2'});seed(keep);
 if(isInp){host.insertBefore(svg,el);el.style.position='relative';el.style.zIndex=1}else{el.insertBefore(svg,el.firstChild);[...el.childNodes].forEach(n=>{if(n!==svg&&n.nodeType==3){const sp=document.createElement('span');sp.style.cssText='position:relative;z-index:1';n.replaceWith(sp);sp.appendChild(n)}})}
 el.classList.add('roughed')}
// form buttons that change their words (send it / sending...): one label span, a width that fits the longest state so the
// drawn paper never has to change size, and the words centred in it (flex), whatever the state
function btnStates(b,labels){const cs=getComputedStyle(b),cv=btnStates.cv||(btnStates.cv=document.createElement('canvas').getContext('2d'));cv.font=cs.fontSize+' '+cs.fontFamily;
 const tw=Math.max(...labels.map(t=>cv.measureText(t).width));b.style.minWidth=Math.ceil(tw+parseFloat(cs.paddingLeft)+parseFloat(cs.paddingRight)+8)+'px';
 b.style.display='inline-flex';b.style.alignItems='center';b.style.justifyContent='center';b.style.whiteSpace='nowrap';b.style.boxSizing='border-box'}
function btnLabel(b,t){let sp=[...b.children].find(c=>c.tagName=='SPAN');if(!sp){b.textContent='';sp=document.createElement('span');sp.style.cssText='position:relative;z-index:1';b.appendChild(sp)}sp.textContent=t}
const roughScan=()=>document.querySelectorAll('.btnp:not(.roughed),.inp:not(.roughed)').forEach(e=>requestAnimationFrame(()=>roughen(e)));
new MutationObserver(roughScan).observe(document.documentElement,{childList:true,subtree:true});
