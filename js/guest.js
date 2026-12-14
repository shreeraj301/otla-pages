// Guestbook wall: approved notes among filler notes, pinned welcome, leave a note (validation, 3 per 10 minutes, offline kept, draft kept, waiting for approval)
// guestbook notes to a google sheet: paste the apps script web app url here (see tools/guestbook-sheet.gs). empty keeps notes on this device only.
const SHEET_URL='https://script.google.com/macros/s/AKfycbztbmF-B-day1uuXX-Qwoj4trrDp_CVOjXDedpRXD32LgzvFRXY-Sqesx0WGyINMaU/exec';
// note names and words are visitor text: always set as text, never as html
function escHtml(t){return String(t==null?'':t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function txt(e,t){e.textContent=t==null?'':String(t);return e}
// cloudflare turnstile, the spam check on both forms (leave a note, say hello).
// >>> THE ONE PLACE FOR THE SITE KEY (public, safe to commit). its allowed hostnames in cloudflare: KEY_HOSTS below. <<<
const TURNSTILE_SITEKEY='0x4AAAAAAGB-R-5GXAFkUaWo';
const KEY_HOSTS=['otlapages.com','otla-pages.shreerajnarwade301.workers.dev','otlapages.vercel.app','otla-pages-lofi.vercel.app','localhost'];
// every other host (branch previews, 127.0.0.1) uses cloudflare's always-pass test key, so previews still work;
// its tokens fail real siteverify, which the sheet script accepts as unverified only while REQUIRE_TURNSTILE is not 'true'
const TURNSTILE_TEST_KEY='1x00000000000000000000AA';
function tsKey(){return KEY_HOSTS.includes(location.hostname)?TURNSTILE_SITEKEY:TURNSTILE_TEST_KEY}
// a random id for this browser, bound into the turnstile token so the sheet script can rate-limit per visitor (no ip is ever seen)
function visitorId(){try{let v=localStorage.getItem('otla.vid');if(!v){v=(crypto.randomUUID?crypto.randomUUID():Math.random().toString(36).slice(2)+Date.now().toString(36)).replace(/[^a-z0-9]/gi,'').slice(0,32);localStorage.setItem('otla.vid',v)}return v}catch(e){return ''}}
let tsP=null;function tsLoad(){if(window.turnstile)return Promise.resolve(window.turnstile);return tsP||(tsP=new Promise(res=>{const s=document.createElement('script');s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';s.async=true;s.onload=()=>res(window.turnstile||null);s.onerror=()=>{tsP=null;res(null)};document.head.appendChild(s)}))}
// mounts the check into box (cloudflare turnstile, execution: execute). it starts as soon as the visitor begins to fill the form
// (form: focusin), so a token is usually waiting by the time they press send. it stays invisible unless cloudflare wants a click;
// then a small paper box shows until the click is done. tokens are single use: reset() after every send.
// gate.why() is a short, non-secret note of what happened (ok, wait, error:<code>, timeout, no-api, ...); it rides along as 'tsr'
// so the sheet script can say why a check failed.
// cap: the caption over the check (each form words its own; the guestbook keeps the wall line)
function tsMount(box,action,onShow,onHide,form,cap){const key=tsKey();const st={tok:'',wait:[],id:null,inter:false,ran:false,why:'wait'};
 const give=t=>{st.tok=t||'';if(st.tok)st.why='ok';st.wait.splice(0).forEach(f=>f(st.tok))};
 if(!key||!box)return {on:false,token:()=>Promise.resolve(''),reset(){},why:()=>'no-key'};
 box.className='ts-box';box.hidden=true;box.innerHTML='<div class="ts-cap"></div><div class="ts-slot"></div>';box.querySelector('.ts-cap').textContent=cap||'a quick check, to keep spam off the wall';
 const ready=tsLoad().then(T=>{if(!T){st.why='no-api';return null}if(!box.isConnected)return null;
  try{st.id=T.render(box.querySelector('.ts-slot'),{sitekey:key,action,cData:visitorId(),theme:'light',appearance:'interaction-only',size:'flexible',execution:'execute',retry:'auto','refresh-expired':'auto',
   callback:t=>give(t),
   // no return value: turnstile then retries on its own (returning true would stop the retry and we would send without a token)
   'error-callback':c=>{st.why='error:'+String(c||'').replace(/[^0-9a-z]/gi,'').slice(0,12)},
   'expired-callback':()=>{st.tok='';st.why='expired'},'timeout-callback':()=>{st.tok='';st.why='interactive-timeout';st.ran=false;try{T.reset(st.id)}catch(e){}},
   'unsupported-callback':()=>{st.why='unsupported';give('')},
   'before-interactive-callback':()=>{st.inter=true;box.hidden=false;onShow&&onShow()},
   // the token arrives through callback right after this; do not stop waiting here
   'after-interactive-callback':()=>{st.inter=false;box.hidden=true;onHide&&onHide()}});return T}catch(e){st.why='render';return null}});
 const run=async()=>{const T=await ready;if(!T||st.id==null||st.ran||st.tok)return;st.ran=true;try{T.execute(st.id)}catch(e){st.why='execute';give('')}};
 if(form)form.addEventListener('focusin',run,{once:true});
 return {on:true,why:()=>st.why,
  // resolves with a token, or '' when none came in time (about 25s, up to 90s while cloudflare waits for a click)
  async token(ms=25000){if(st.tok)return st.tok;const T=await ready;if(!T||st.id==null)return '';run();if(st.tok)return st.tok;
   return new Promise(r=>{st.wait.push(r);const t0=Date.now();const tick=()=>{if(!st.wait.includes(r))return;
    if(box.isConnected&&(Date.now()-t0<ms||(st.inter&&Date.now()-t0<90000))){setTimeout(tick,500);return}
    if(st.why=='wait')st.why=st.inter?'interactive-timeout':'timeout';const i=st.wait.indexOf(r);if(i>=0)st.wait.splice(i,1);r(st.tok||'')};setTimeout(tick,500)})},
  reset(){st.tok='';st.ran=false;st.inter=false;st.why='wait';box.hidden=true;try{if(window.turnstile&&st.id!=null)window.turnstile.reset(st.id)}catch(e){}}}}
// send one note to the sheet; resolves with the script's answer: 'ok', or 'bad page', 'busy', 'empty', 'captcha <reason>', '' (timeout or network error)
async function sheetSend(name,note,ts='',web='',tsr=''){if(!SHEET_URL)return '';try{const b=new URLSearchParams({name:name||'',note,time:new Date().toISOString(),page:location.href.split('?')[0],website:web||'',ts:ts||'',tsr:tsr||'',vid:visitorId()});const ac=new AbortController(),to=setTimeout(()=>ac.abort(),8000);try{const r=await fetch(SHEET_URL,{method:'POST',credentials:'omit',redirect:'follow',body:b,signal:ac.signal});const t=(await r.text()).trim().toLowerCase();if(r.ok&&t!='ok'&&window.console)console.info('otla guestbook reply:',t);return r.ok?t:''}finally{clearTimeout(to)}}catch(e){return ''}}
function gbNotes(){if(Q.get('empty')=='guestbook')return [];return DATA.notes}
function guestRoom(root){const out={};const BX=200,BY=118,BW=840,BH=540;seed(404);
 const ps=S('svg',{width:W,height:HH,style:'position:absolute;left:0;top:0;overflow:visible;pointer-events:none'},root);const d=wobRect(BX,BY,BW,BH,[1.4,1.4,1.4,1.4],40);S('path',{d,fill:C.shelfBack},ps);washPath(ps,d,C.mitti,.42);inkPath(ps,d,{'stroke-width':2});inkPath(ps,wobRect(BX+10,BY+10,BW-20,BH-20,[1,1,1,1],40),{'stroke-width':1,opacity:.5});
 const notes=gbNotes();const mine=JSON.parse(localStorage.getItem('otla.mine')||'[]');
 // a guestbook filling up: loose clusters of notes that overlap, varied sizes and angles, pins and tape in different spots; real notes sit on top
 const FILL=[[214,128,120,142,7],[334,124,116,138,-6],[420,196,124,148,-8],[620,126,126,146,-3],[706,214,118,140,9],[936,128,92,130,-5],[902,292,124,150,-4],[214,300,128,152,5],[496,300,120,146,-9],[786,318,124,150,4],[512,480,128,152,7],[398,494,118,140,-4],[668,492,126,150,-7],[770,470,120,148,10],[914,494,112,140,3],[226,500,116,138,-7]];
 const REAL=[[236,146,136,160,-4],[512,150,132,154,3.5],[808,136,138,162,-2.5],[372,330,134,156,5],[648,346,136,160,-5.5],[262,478,132,154,2.5],[880,452,134,156,6]];
 // the welcome note is pinned for good to the left of the board; its old spot takes a plain filler note
 const pin=notes.find(n=>n.pinned)||DATA.notes.find(n=>n.pinned);
 // the wall holds at most 17 written notes (the pinned welcome note does not count); newest replace oldest. the first 6 take the visitor spots,
 // the rest are written onto clearly visible filler notes in place (same spot, size and tilt; only lifted above the other fillers so they read)
 // SAMPLE NOTES in data.js (sample:1) fill these spots for now; replace them with real notes later
 // where a neighbour overlaps a written filler, its words keep clear of that edge (and the name moves left)
 const CAP=17,SPOTS=[0,1,5,6,7,8,9,10,11,12,4],LIFT={0:21,1:22,8:37,12:24,6:20},
  PAD={5:[20,8,0],4:[10,34,1],9:[10,30,1],13:[36,24,0]};;const written=notes.filter(n=>!n.pinned).slice(-CAP);const rest=written.slice(0,6),extra=written.slice(6);
 const extraAt=i=>{const k=SPOTS.indexOf(i);return k>=0?extra[k]||null:null};
 const items=FILL.map((f,i)=>({f,n:extraAt(i),i}));
 items.push({f:REAL[0],n:extraAt(19),i:19});rest.slice(0,REAL.length-1).forEach((n,j)=>items.push({f:REAL[j+1],n,i:21+j}));
 if(pin)items.push({f:[30,150,150,184,-3],n:pin,i:40,tape:1});
 const NOTES=[];items.forEach(({f,n,i,tape:tp})=>{const [x,y,w,h]=f,rot=f[4];
  const e=H(n?'button':'div',{position:'absolute',left:x+'px',top:y+'px',width:w+'px',height:h+'px',padding:0,border:'none',background:'transparent',transform:`rotate(${rot}deg)`,cursor:n?'pointer':'default',outline:'none',pointerEvents:n?'auto':'none',zIndex:n?(LIFT[i]&&extraAt(i)?LIFT[i]:10+i):1+i},root);e.className=n?'ctl note':'';e.style.position='absolute';
  if(n)ring(e,w,h,600+i);const s=S('svg',{width:w,height:h,style:'position:absolute;left:0;top:0;overflow:visible'},e);seed(610+i);const nd=wobRect(0,0,w,h,[1,1,1,1],16);
  S('path',{d:`M3 ${h+1} Q${w/2} ${h+6} ${w-3} ${h+1}`,fill:'none',stroke:'rgba(46,42,38,.16)','stroke-width':4},s);
  if(n){roughFill(s,nd,n.pinned?C.parchLight:C.raised);washPath(s,wobRect(-4,-4,w+8,h+8,[3,3,3,3],14),C.wash,.5,{class:'wash',opacity:0});inkPath(s,nd,{'stroke-width':1.5});inkPath(s,wobRect(1,.6,w-1.6,h-1,[1.3,1.3,1.3,1.3],16),{'stroke-width':.9,opacity:.5,filter:'url(#rough2)'})}
  else{S('path',{d:nd,fill:['#f8f1e2','#f3e6cc','#f6ecd8','#efe2c6'][i%4]},s);inkPath(s,nd,{'stroke-width':1,stroke:'#b9ad9c'})}
  const px=Math.round(w*(.22+((i*37)%56)/100)),tape=tp||(i%4==1);
  if(tape)S('rect',{x:px-18,y:-6,width:36,height:12,fill:'rgba(233,201,120,.6)',transform:`rotate(${((i*13)%17)-8} ${px} 0)`},s);
  else if(n){S('circle',{cx:px,cy:7,r:4.6,fill:n.pinned?C.lamp:C.terra},s);S('circle',{cx:px-1.4,cy:5.6,r:1.4,fill:'#fff',opacity:.45},s)}
  else{S('circle',{cx:px,cy:7,r:3.8,fill:C.terra,opacity:.55},s)}
  if(n){const pd=(!n.pinned&&extraAt(i)&&PAD[i])||[10,10,0];const fit=clampWords(n.t,w-pd[0]-pd[1],'14px Kalam',4);const col=H('div',{position:'absolute',left:pd[0]+'px',top:'18px',width:w-pd[0]-pd[1]+'px'},e);col.className='case';
   txt(H('div',{fontFamily:'Kalam,cursive',fontSize:'14px',lineHeight:'17.5px',color:C.ink,textAlign:'left'},col),fit.text+(fit.cut&&!/[.…]$/.test(fit.text)?'…':''));
   if(n.pinned)H('div',{marginTop:'5px',fontFamily:'Kalam,cursive',fontSize:'12.5px',color:C.terraDeep,textDecoration:'underline',textDecorationColor:C.terra,textUnderlineOffset:'2px',textAlign:'left'},col,'open to read');
   txt(H('div',{position:'absolute',[pd[2]?'left':'right']:'12px',bottom:'9px',fontFamily:'Kalam,cursive',fontSize:'14px',color:C.terraDeep,transform:'rotate(-4deg)'},e),n.by).className='case';
   const z=e.style.zIndex;const lifted=`rotate(${rot*.4}deg) translateY(-6px) scale(1.04)`,EZ={duration:420,easing:'cubic-bezier(.2,.72,.24,1)'};
   e.addEventListener('pointerenter',()=>{if(APP.busy)return;e.style.zIndex=200;A(e,[{transform:`rotate(${rot}deg)`},{transform:lifted}],EZ)});
   e.addEventListener('pointerleave',()=>{if(APP.busy)return;A(e,[{transform:lifted},{transform:`rotate(${rot}deg)`}],EZ).then(()=>{if(!e.matches(':hover'))e.style.zIndex=z})});e.addEventListener('focus',()=>e.style.zIndex=200);e.addEventListener('blur',()=>e.style.zIndex=z);
   col.setAttribute('aria-hidden','true');e.lastElementChild.setAttribute('aria-hidden','true');H('span',{},e,n.t+', a note from '+n.by+(n.pinned?', open to read':'')).className='sr';NOTES.push({e,x,y});e.addEventListener('click',()=>openNote(n))}
  else for(let k=0;k<4;k++)inkPath(s,scrib(12,26+k*18,(k==3?.5:.8)*(w-24),1.2,7),{stroke:'#c9c0b3','stroke-width':1})});
 // one tab stop for the whole wall; arrows go left to right, row by row, as the notes are seen
 const band=y=>y<250?0:y<420?1:2;NOTES.sort((a,b)=>band(a.y)-band(b.y)||a.x-b.x);rove(NOTES.map(o=>o.e),'arrow keys move between the notes');
 // pending notes of this visitor, shown only to them
 mine.slice(-1).forEach(m=>{const e=H('div',{position:'absolute',left:'1066px',top:'456px',width:'160px',fontFamily:'Kalam,cursive',fontSize:'15px',lineHeight:'19px',color:C.mittiDeep},root,'your note is waiting for me to read it. only you can see it for now.')});
 // leave a note (approved v4): a pen writes 'hello' on the dotted line above 'write a note', one lamp wash behind everything
 writeNoteBtn(root,1052,150);return out}
function overlayCard(w,h,label){const L=APP.layers.over;L.style.pointerEvents='auto';APP.view='overlay';chromeVisible(false,300);const root=H('div',{position:'absolute',inset:0},L);const relT=trapFocus(root);const dim=bleed(H('div',{position:'absolute',inset:0,background:'rgba(233,224,206,.6)'},root));
 const card=H('div',{position:'absolute',left:(W-w)/2+'px',top:(HH-h)/2+'px',width:w+'px',height:h+'px'},root);card.setAttribute('role','dialog');card.setAttribute('aria-label',label);
 const s=S('svg',{width:w,height:h,style:'position:absolute;overflow:visible'},card);seed(700);const d=wobRect(0,0,w,h,[1.3,1.3,1.3,1.3],20);S('path',{d,fill:C.raised},s);washPath(s,d,C.wash,.16);inkPath(s,d,{'stroke-width':1.6});inkPath(s,wobRect(1.5,1,w-3,h-2,[1.5,1.5,1.5,1.5],20),{'stroke-width':.9,opacity:.5,filter:'url(#rough2)'});
 if(!RM)A(card,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.72,.24,1)'});
 const close=()=>{document.removeEventListener('keydown',esc,true);root.remove();relT();if(!L.children.length)L.style.pointerEvents='none';APP.view='room';chromeVisible(true,400)};const esc=e=>{if(e.key=='Escape'){e.stopPropagation();close()}};document.addEventListener('keydown',esc,true);
 dim.addEventListener('click',close);backTabCtl(root,(W-w)/2-120,(HH-h)/2,close);return {root,card,close}}
function openNote(n){const o=overlayCard(460,330,'Note');txt(H('div',{position:'absolute',left:'40px',top:'40px',right:'40px',fontFamily:'Kalam,cursive',fontSize:'22px',lineHeight:'32px',color:C.ink},o.card),n.t).className='case';txt(H('div',{position:'absolute',right:'40px',bottom:'30px',fontFamily:'Kalam,cursive',fontSize:'20px',color:C.terraDeep},o.card),n.by).className='case'}
function rateOk(){const now=Date.now(),win=10*60*1000/TS;const ts=JSON.parse(localStorage.getItem('otla.sent')||'[]').filter(t=>now-t<win);return {ok:ts.length<3,ts,wait:ts.length?Math.ceil((win-(now-ts[0]))/60000*TS):0}}
function openNoteForm(){const o=overlayCard(560,470,'leave a note');const c=o.card;const draft=JSON.parse(localStorage.getItem('otla.draft')||'{}');
 H('div',{position:'absolute',left:'40px',top:'30px',fontFamily:"'EB Garamond',serif",fontWeight:'500',filter:'url(#trough)',fontSize:'34px',color:C.ink},c,'leave a note');
 const f=H('form',{position:'absolute',left:'40px',top:'86px',right:'40px'},c);f.noValidate=true;
 f.innerHTML='<label class="field" for="gb-name">Your name, or initials (optional)</label><input id="gb-name" class="inp" maxlength="40" autocomplete="name"><div class="err" id="gb-e1"></div><label class="field" for="gb-note">Your note</label><textarea id="gb-note" class="inp" rows="4" style="resize:none;height:118px"></textarea><div style="display:flex;justify-content:space-between"><div class="err" id="gb-e2" style="flex:1"></div><div id="gb-count" style="font:14px Kalam,cursive;color:#675f55;margin-top:6px">0 / 280</div></div><div aria-hidden="true" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden"><label for="gb-web">website</label><input id="gb-web" name="website" tabindex="-1" autocomplete="off"></div><div id="gb-ts"></div><button class="btnp" type="submit">pin it to the wall</button>';
 const name=f.querySelector('#gb-name'),note=f.querySelector('#gb-note'),cnt=f.querySelector('#gb-count'),e2=f.querySelector('#gb-e2'),sub=f.querySelector('button');btnStates(sub,['pin it to the wall','pinning...']);name.value=draft.name||'';note.value=draft.note||'';
 const gbTs=f.querySelector('#gb-ts');const gate=tsMount(gbTs,'guestbook',null,null,f);gbTs.classList.add('slip');note.setAttribute('aria-describedby','gb-count');let band=0;const upd=()=>{cnt.textContent=note.value.length+' / 280';{const n=note.value.length,bd=n>=280?3:n>=270?2:n>=250?1:0;if(bd>band)liveSay(n>280?'over 280 characters':(280-n)+' characters left');band=bd}cnt.style.color=note.value.length>280?C.terraDeep:C.inkFaint;localStorage.setItem('otla.draft',JSON.stringify({name:name.value,note:note.value}))};upd();note.addEventListener('input',upd);name.addEventListener('input',upd);
 if(draft.note)e2.textContent='we kept the note you started.';
 setTimeout(()=>(draft.note?note:name).focus(),RM?0:400);let sending=false;
 f.addEventListener('submit',async e=>{e.preventDefault();if(sending)return;const v=note.value.trim();note.classList.remove('bad');
  if(!v){e2.textContent='write a few words first.';note.classList.add('bad');note.focus();return}
  if(v.length>280){e2.textContent='that is '+(v.length-280)+' characters over. notes fit on a small card.';note.classList.add('bad');note.focus();return}
  if(/https?:\/\/|www\./i.test(v)){e2.textContent='links cannot go on the wall. words only, please.';note.classList.add('bad');note.focus();return}
  const r=rateOk();if(!r.ok){f.remove();H('div',{position:'absolute',left:'40px',top:'96px',right:'40px',fontFamily:'Kalam,cursive',fontSize:'16px',lineHeight:'26px',color:C.inkSoft},c,`<div class="hand" style="font-size:24px;color:#2e2a26;margin-bottom:10px">that is three notes in a few minutes.</div>rest your pen a little. you can leave another note in about ${r.wait} minute${r.wait==1?'':'s'}. your words are kept here until then.`);return}
  if(!navigator.onLine){e2.textContent='you are offline. the note is kept on this device and will be sent when you are back.';localStorage.setItem('otla.outbox',JSON.stringify({name:name.value,note:v}));return}
  const hp=f.querySelector('#gb-web');const bot=!!(hp&&hp.value.trim());// honeypot filled: a bot. drop it quietly, never send
  const sent=bot?Promise.resolve('ok'):(async()=>{const tk=await gate.token();return sheetSend(name.value,v,tk,hp?hp.value:'',gate.why())})();
  sending=true;sub.disabled=true;btnLabel(sub,'pinning...');await Promise.all([sleep(900),sent]);const res=await sent;
  if(SHEET_URL&&res!=='ok'){sending=false;sub.disabled=false;btnLabel(sub,'pin it to the wall');gate.reset();localStorage.setItem('otla.outbox',JSON.stringify({name:name.value,note:v}));e2.textContent=/^captcha/.test(res)?'the spam check did not pass. try once more.':res=='busy'?'lots of notes right now. it is kept here; try soon.':'the note could not be sent just now. it is kept on this device; try again in a little while.';return}
  sfxSet('guestbook-note');r.ts.push(Date.now());localStorage.setItem('otla.sent',JSON.stringify(r.ts));const mine=JSON.parse(localStorage.getItem('otla.mine')||'[]');mine.push({t:v,by:name.value||'a reader'});localStorage.setItem('otla.mine',JSON.stringify(mine));localStorage.removeItem('otla.draft');
  f.remove();const done=H('div',{position:'absolute',left:'40px',top:'96px',right:'40px'},c);H('div',{fontFamily:'Kalam,cursive',fontSize:'26px',color:C.ink,marginBottom:'12px'},done,'thank you. your note is in.');
  H('div',{fontFamily:'Kalam,cursive',fontSize:'16px',lineHeight:'26px',color:C.inkSoft,marginBottom:'26px'},done,'i read every note before it goes on the wall, so it may take a day or two to show up.');
  const b=H('button',{},done,'back to the board');b.className='btnp';b.addEventListener('click',()=>{o.close();if(APP.cur&&APP.room==3){APP.cur.root.remove();APP.cur=renderRoom(3)}});b.focus()});
 addEventListener('online',async()=>{const ob=localStorage.getItem('otla.outbox');if(!ob)return;const o2=JSON.parse(ob);
  if(!SHEET_URL){toast('back online. your note is still kept on this device.');return}
  const ok=(await sheetSend(o2.name,o2.note))==='ok';if(ok){localStorage.removeItem('otla.outbox');toast('back online. your note was sent, once.')}else toast('back online, but the note could not be sent yet. it is still kept here.')},{once:true})}
function toast(t,ms=3800){const e=H('div',{position:'absolute',left:'40px',top:'728px',padding:'10px 20px',background:C.raised,border:`1.5px solid ${C.ink}`,borderRadius:'6px 3px 7px 4px',fontFamily:'Kalam,cursive',fontSize:'18px',color:C.ink,zIndex:1500,whiteSpace:'nowrap'},stage,t);e.setAttribute('role','status');if(!RM)A(e,[{opacity:0},{opacity:1}],{duration:300});setTimeout(()=>{A(e,[{opacity:1},{opacity:0}],{duration:400}).then(()=>e.remove())},ms)}

// word-safe clamp: keeps whole words, adds an ellipsis only when cut
function clampWords(t,maxW,font,lines){const cv=clampWords.cv||(clampWords.cv=document.createElement('canvas').getContext('2d'));cv.font=font;const ws=t.split(/\s+/);const out=[];let line='',i=0;
 for(;i<ws.length;i++){const tryL=line?line+' '+ws[i]:ws[i];if(cv.measureText(tryL).width<=maxW)line=tryL;else{out.push(line);line=ws[i];if(out.length==lines)break}}
 if(out.length<lines){out.push(line);return {text:t,cut:false}}
 let last=out[lines-1];while(cv.measureText(last+'...').width>maxW&&last.includes(' '))last=last.slice(0,last.lastIndexOf(' '));out[lines-1]=last.replace(/[,.;:!?]+$/,'')+'...';return {text:out.join(' '),cut:true}}
// leave a note, approved v4 writing hover: the pen glides to the dotted line and writes 'hello' in rough ink (about 0.8s),
// sharing a left edge with 'write a note'; one site lamp wash at 0.7 fades in over 420ms behind everything; 0.3s fade on leave
const HELLO=[[0,0],[3,-2],[6,-8],[9,-16],[8,-19.5],[6,-17],[5,-10],[4,0],[5,-5],[8,-8],[10,-6],[10,-2],[11,0],[13,-1],[16,-4],[18,-7],[16,-8.5],[14,-6],[14,-2],[16,0],[19,-1],[22,-7],[25,-16],[24,-19.5],[22,-17],[21,-9],[21,-2],[23,0],[25,-1],[28,-7],[31,-16],[30,-19.5],[28,-17],[27,-9],[27,-2],[29,0],[31,-1],[33,-4],[35,-7],[37.5,-7],[38.5,-4],[37,-1],[35,0],[33,-2],[34,-5.5],[37,-7],[40,-7],[43,-6.5]];
function writeNoteBtn(root,x,y){const w=150,h=112,X0=16,Y0=70,K=1.6,NIB=[19,73],OFF=[-6,-5];
 const c=ctl(root,x,y,w,h,'leave a note',650);const b=c.b,s=c.s;b.classList.add('nb');b.setAttribute('aria-label','write a note');b.style.pointerEvents='auto';
 lampWash(s,2,-6,146,114,.7,5);
 S('path',{d:'M16 70 C50 71 90 69 130 70',fill:'none',stroke:'#8a8178','stroke-width':1.4,'stroke-dasharray':'1 5','stroke-linecap':'round',filter:'url(#rough)'},s);
 seed(29);const d=smooth(HELLO.map(([a,c2])=>[X0+a*K+jit(.35),Y0+c2*1.3+jit(.35)]),false);
 const se=S('path',{d,fill:'none',stroke:C.ink,'stroke-width':4.5,'stroke-linecap':'round','stroke-linejoin':'round',opacity:0,filter:'url(#wet)'},s);
 const hw=S('path',{d,fill:'none',stroke:C.ink,'stroke-width':1.7,'stroke-linecap':'round','stroke-linejoin':'round',filter:'url(#rough)'},s);
 const g=S('g',{},s);const pd=S('g',{filter:'url(#rough)',transform:'translate(19 73) scale(.8) translate(-19 -73)'},g);
 seed(41);const wob=(a,b2)=>{const P=[];for(let i=0;i<=4;i++){const t=i/4;P.push([a[0]+(b2[0]-a[0])*t+(i&&i<4?jit(.6):0),a[1]+(b2[1]-a[1])*t+(i&&i<4?jit(.6):0)])}return smooth(P,false)};
 const add=(dd,o={})=>S('path',{d:dd,fill:o.fill||'none',stroke:C.ink,'stroke-width':o.w||1.7,'stroke-linecap':'round','stroke-linejoin':'round'},pd);
 add('M58 18 L22 62 L18 74 L29 67 L65 24 Z',{fill:'#fbf7ef',w:0});add(wob([58,18],[22,62]));add(wob([65,24],[29,67]));add(wob([58,18],[65,24]));add('M22 62 Q19 68 18 74 Q23 71 29 67');add(wob([53,24],[60,30]),{w:1.3});S('circle',{cx:19,cy:73,r:1.6,fill:C.ink},pd);
 const t=S('text',{x:16,y:97,'font-size':22,fill:C.ink,'font-family':'Kalam'},s);t.textContent='write a note';
 const L=hw.getTotalLength()||300;hw.style.strokeDasharray=se.style.strokeDasharray=L+' '+L;
 const st={drawn:0,op:0,pen:[0,0],raf:0,mode:'rest'};
 const apply=()=>{hw.style.strokeDashoffset=se.style.strokeDashoffset=L-st.drawn;hw.style.opacity=st.op;g.setAttribute('transform',`translate(${(st.pen[0]+OFF[0]).toFixed(2)} ${(st.pen[1]+OFF[1]).toFixed(2)})`)};
 const tipAt=l=>{const p=hw.getPointAtLength(Math.max(.01,l));return [p.x-NIB[0]-OFF[0],p.y-NIB[1]-OFF[1]]};
 const speed=u=>1+.32*Math.sin(u*Math.PI*2*6.5);
 const run=fn=>{cancelAnimationFrame(st.raf);let last=performance.now();const f=n=>{const dt=Math.min(50,n-last);last=n;if(fn(dt)!==false)st.raf=requestAnimationFrame(f)};st.raf=requestAnimationFrame(f)};
 const enter=()=>{if(RM)return;st.mode='write';se.style.transition='opacity 500ms';se.style.opacity=0;const target=tipAt(st.drawn);
  run(dt=>{st.op=Math.min(1,st.op+dt/150);const dx=target[0]-st.pen[0],dy=target[1]-st.pen[1];
   if(Math.hypot(dx,dy)>.6&&st.drawn<1){const k=Math.min(1,dt/110);st.pen=[st.pen[0]+dx*k,st.pen[1]+dy*k];apply();return}
   const u=st.drawn/L,ramp=Math.min(1,.35+u*4)*Math.min(1,.25+(1-u)*3);st.drawn=Math.min(L,st.drawn+dt*(L/1350)*speed(u)*ramp);st.pen=tipAt(st.drawn);apply();
   if(st.drawn>=L){se.style.transition='opacity 700ms ease';se.style.opacity=.09;const e=tipAt(L),to=[e[0]+6,e[1]-2];setTimeout(()=>{if(st.mode=='write')run(dt=>{const k=Math.min(1,dt/180);st.pen=[st.pen[0]+(to[0]-st.pen[0])*k,st.pen[1]+(to[1]-st.pen[1])*k];apply();if(Math.hypot(to[0]-st.pen[0],to[1]-st.pen[1])<.05)return false})},60);return false}})};
 const leave=()=>{if(RM)return;st.mode='leave';se.style.transition='opacity 400ms';se.style.opacity=0;
  run(dt=>{st.op=Math.max(0,st.op-dt/480);const k=Math.min(1,dt/750*3.2);st.pen=[st.pen[0]*(1-k),st.pen[1]*(1-k)];if(st.op<=0)st.drawn=0;apply();if(st.op<=0&&Math.hypot(...st.pen)<.05){st.pen=[0,0];apply();return false}})};
 b.addEventListener('pointerenter',enter);b.addEventListener('pointerleave',leave);b.addEventListener('focus',()=>{if(b.matches(':focus-visible'))enter()});b.addEventListener('blur',leave);
 b.addEventListener('click',()=>openNoteForm());apply();return b}
