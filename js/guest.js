// Guestbook wall: approved notes among filler notes, pinned welcome, leave a note (validation, 3 per 10 minutes, offline kept, draft kept, waiting for approval)
function gbNotes(){if(Q.get('empty')=='guestbook')return [];return DATA.notes}
function guestRoom(root){const out={};const BX=200,BY=118,BW=840,BH=540;seed(404);
 const ps=S('svg',{width:W,height:HH,style:'position:absolute;left:0;top:0;overflow:visible;pointer-events:none'},root);const d=wobRect(BX,BY,BW,BH,[1.4,1.4,1.4,1.4],40);S('path',{d,fill:C.shelfBack},ps);washPath(ps,d,C.mitti,.42);inkPath(ps,d,{'stroke-width':2});inkPath(ps,wobRect(BX+10,BY+10,BW-20,BH-20,[1,1,1,1],40),{'stroke-width':1,opacity:.5});
 const notes=gbNotes();const mine=JSON.parse(localStorage.getItem('otla.mine')||'[]');
 // a guestbook filling up: loose clusters of notes that overlap, varied sizes and angles, pins and tape in different spots; real notes sit on top
 const FILL=[[214,128,120,142,7],[334,124,116,138,-6],[420,196,124,148,-8],[620,126,126,146,-3],[706,214,118,140,9],[936,128,92,130,-5],[902,292,124,150,-4],[214,300,128,152,5],[496,300,120,146,-9],[786,318,124,150,4],[512,480,128,152,7],[398,494,118,140,-4],[668,492,126,150,-7],[770,470,120,148,10],[914,494,112,140,3],[226,500,116,138,-7]];
 const REAL=[[236,146,136,160,-4],[512,150,132,154,3.5],[808,136,138,162,-2.5],[372,330,134,156,5],[648,346,136,160,-5.5],[262,478,132,154,2.5],[880,452,134,156,6]];
 if(!notes.length){emptyWall(root,'Be the first to leave a note.','The board is waiting. Notes appear here once Shreeraj has read them.')}
 const items=FILL.map((f,i)=>({f,n:null,i})).filter(o=>notes.length||!(o.f[0]<840&&o.f[0]+o.f[2]>440&&o.f[1]<430&&o.f[1]+o.f[3]>300));
 notes.slice(0,REAL.length).forEach((n,j)=>items.push({f:REAL[j],n,i:20+j}));
 items.forEach(({f,n,i})=>{const [x,y,w,h]=f,rot=f[4];
  const e=H(n?'button':'div',{position:'absolute',left:x+'px',top:y+'px',width:w+'px',height:h+'px',padding:0,border:'none',background:'transparent',transform:`rotate(${rot}deg)`,cursor:n?'pointer':'default',outline:'none',pointerEvents:n?'auto':'none',zIndex:n?10+i:1+i},root);e.className=n?'ctl note':'';e.style.position='absolute';
  if(n)ring(e,w,h,600+i);const s=S('svg',{width:w,height:h,style:'position:absolute;left:0;top:0;overflow:visible'},e);seed(610+i);const nd=wobRect(0,0,w,h,[1,1,1,1],16);
  S('path',{d:`M3 ${h+1} Q${w/2} ${h+6} ${w-3} ${h+1}`,fill:'none',stroke:'rgba(46,42,38,.16)','stroke-width':4},s);
  if(n){roughFill(s,nd,n.pinned?C.parchLight:C.raised);washPath(s,wobRect(-4,-4,w+8,h+8,[3,3,3,3],14),C.wash,.5,{class:'wash',opacity:0});inkPath(s,nd,{'stroke-width':1.5});inkPath(s,wobRect(1,.6,w-1.6,h-1,[1.3,1.3,1.3,1.3],16),{'stroke-width':.9,opacity:.5,filter:'url(#rough2)'})}
  else{S('path',{d:nd,fill:['#f8f1e2','#f3e6cc','#f6ecd8','#efe2c6'][i%4]},s);inkPath(s,nd,{'stroke-width':1,stroke:'#b9ad9c'})}
  const px=Math.round(w*(.22+((i*37)%56)/100)),tape=(i%4==1);
  if(tape)S('rect',{x:px-18,y:-6,width:36,height:12,fill:'rgba(233,201,120,.6)',transform:`rotate(${((i*13)%17)-8} ${px} 0)`},s);
  else if(n){S('circle',{cx:px,cy:7,r:4.6,fill:n.pinned?C.lamp:C.terra},s);S('circle',{cx:px-1.4,cy:5.6,r:1.4,fill:'#fff',opacity:.45},s)}
  else{S('circle',{cx:px,cy:7,r:3.8,fill:C.terra,opacity:.55},s)}
  if(n){const fit=clampWords(n.t,w-20,'14px Kalam',4);const col=H('div',{position:'absolute',left:'10px',top:'18px',width:w-20+'px'},e);col.className='case';
   H('div',{fontFamily:'Kalam,cursive',fontSize:'14px',lineHeight:'17.5px',color:C.ink,textAlign:'left'},col,fit.text+(fit.cut&&!/[.…]$/.test(fit.text)?'…':''));
   if(fit.cut)H('div',{marginTop:'5px',fontFamily:'Kalam,cursive',fontSize:'12.5px',color:C.terraDeep,textDecoration:'underline',textDecorationColor:C.terra,textUnderlineOffset:'2px',textAlign:'left'},col,'open to read');
   H('div',{position:'absolute',right:'12px',bottom:'9px',fontFamily:'Kalam,cursive',fontSize:'14px',color:C.terraDeep,transform:'rotate(-4deg)'},e,n.by).className='case';
   const z=e.style.zIndex;e.addEventListener('pointerenter',()=>e.style.zIndex=200);e.addEventListener('pointerleave',()=>e.style.zIndex=z);e.addEventListener('focus',()=>e.style.zIndex=200);e.addEventListener('blur',()=>e.style.zIndex=z);
   e.setAttribute('aria-label','Note from '+n.by);e.addEventListener('click',()=>openNote(n))}
  else for(let k=0;k<4;k++)inkPath(s,scrib(12,26+k*18,(k==3?.5:.8)*(w-24),1.2,7),{stroke:'#c9c0b3','stroke-width':1})});
 // pending notes of this visitor, shown only to them
 mine.slice(-1).forEach(m=>{const e=H('div',{position:'absolute',left:'1066px',top:'456px',width:'160px',fontFamily:'Kalam,cursive',fontSize:'15px',lineHeight:'19px',color:C.mittiDeep},root,'Your note is waiting for Shreeraj to read it. Only you can see this.')});
 // leave a note: terracotta tab on the board edge
 const t=ctl(root,1062,150,132,120,'Leave a note',650);t.b.style.pointerEvents='auto';seed(651);const td=wobRect(0,0,120,104,[1,1,4,1],12);washPath(t.s,td,C.terra,.5);const tw=washPath(t.s,td,C.wash,.6,{class:'wash'});inkPath(t.s,td);
 const tt=S('text',{x:60,y:44,'text-anchor':'middle',fill:C.terraDeep,'font-size':21,'font-family':'Kalam'},t.s);tt.textContent='leave';const tt2=S('text',{x:60,y:70,'text-anchor':'middle',fill:C.terraDeep,'font-size':21,'font-family':'Kalam'},t.s);tt2.textContent='a note';
 t.b.addEventListener('click',()=>openNoteForm());return out}
function overlayCard(w,h,label){const L=APP.layers.over;L.style.pointerEvents='auto';APP.view='overlay';chromeVisible(false,300);const root=H('div',{position:'absolute',inset:0},L);const relT=trapFocus(root);const dim=bleed(H('div',{position:'absolute',inset:0,background:'rgba(233,224,206,.6)'},root));
 const card=H('div',{position:'absolute',left:(W-w)/2+'px',top:(HH-h)/2+'px',width:w+'px',height:h+'px'},root);card.setAttribute('role','dialog');card.setAttribute('aria-label',label);
 const s=S('svg',{width:w,height:h,style:'position:absolute;overflow:visible'},card);seed(700);const d=wobRect(0,0,w,h,[1.3,1.3,1.3,1.3],20);S('path',{d,fill:C.raised},s);washPath(s,d,C.wash,.16);inkPath(s,d,{'stroke-width':1.6});inkPath(s,wobRect(1.5,1,w-3,h-2,[1.5,1.5,1.5,1.5],20),{'stroke-width':.9,opacity:.5,filter:'url(#rough2)'});
 if(!RM)A(card,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.2,.72,.24,1)'});
 const close=()=>{document.removeEventListener('keydown',esc,true);root.remove();relT();if(!L.children.length)L.style.pointerEvents='none';APP.view='room';chromeVisible(true,400)};const esc=e=>{if(e.key=='Escape'){e.stopPropagation();close()}};document.addEventListener('keydown',esc,true);
 dim.addEventListener('click',close);backTabCtl(root,(W-w)/2-120,(HH-h)/2,close);return {root,card,close}}
function openNote(n){const o=overlayCard(460,330,'Note');H('div',{position:'absolute',left:'40px',top:'40px',right:'40px',fontFamily:'Kalam,cursive',fontSize:'22px',lineHeight:'32px',color:C.ink},o.card,n.t).className='case';H('div',{position:'absolute',right:'40px',bottom:'30px',fontFamily:'Kalam,cursive',fontSize:'20px',color:C.terraDeep},o.card,n.by).className='case'}
function rateOk(){const now=Date.now(),win=10*60*1000/TS;const ts=JSON.parse(localStorage.getItem('otla.sent')||'[]').filter(t=>now-t<win);return {ok:ts.length<3,ts,wait:ts.length?Math.ceil((win-(now-ts[0]))/60000*TS):0}}
function openNoteForm(){const o=overlayCard(560,470,'Leave a note');const c=o.card;const draft=JSON.parse(localStorage.getItem('otla.draft')||'{}');
 H('div',{position:'absolute',left:'40px',top:'30px',fontFamily:"'EB Garamond',serif",fontWeight:'500',filter:'url(#trough)',fontSize:'34px',color:C.ink},c,'Leave a note');
 const f=H('form',{position:'absolute',left:'40px',top:'86px',right:'40px'},c);f.noValidate=true;
 f.innerHTML='<label class="field" for="gb-name">Your name, or initials (optional)</label><input id="gb-name" class="inp" maxlength="40" autocomplete="name"><div class="err" id="gb-e1"></div><label class="field" for="gb-note">Your note</label><textarea id="gb-note" class="inp" rows="4" style="resize:none;height:118px"></textarea><div style="display:flex;justify-content:space-between"><div class="err" id="gb-e2" style="flex:1"></div><div id="gb-count" style="font:14px Kalam,cursive;color:#675f55;margin-top:6px">0 / 280</div></div><button class="btnp" type="submit">pin it to the wall</button>';
 const name=f.querySelector('#gb-name'),note=f.querySelector('#gb-note'),cnt=f.querySelector('#gb-count'),e2=f.querySelector('#gb-e2'),sub=f.querySelector('button');name.value=draft.name||'';note.value=draft.note||'';
 note.setAttribute('aria-describedby','gb-count');let band=0;const upd=()=>{cnt.textContent=note.value.length+' / 280';{const n=note.value.length,bd=n>=280?3:n>=270?2:n>=250?1:0;if(bd>band)liveSay(n>280?'Over 280 characters':(280-n)+' characters left');band=bd}cnt.style.color=note.value.length>280?C.terraDeep:C.inkFaint;localStorage.setItem('otla.draft',JSON.stringify({name:name.value,note:note.value}))};upd();note.addEventListener('input',upd);name.addEventListener('input',upd);
 if(draft.note)e2.textContent='we kept the note you started.';
 setTimeout(()=>(draft.note?note:name).focus(),RM?0:400);let sending=false;
 f.addEventListener('submit',async e=>{e.preventDefault();if(sending)return;const v=note.value.trim();note.classList.remove('bad');
  if(!v){e2.textContent='write a few words first.';note.classList.add('bad');note.focus();return}
  if(v.length>280){e2.textContent='that is '+(v.length-280)+' characters over. Notes fit on a small card.';note.classList.add('bad');note.focus();return}
  if(/https?:\/\/|www\./i.test(v)){e2.textContent='links cannot go on the wall. words only, please.';note.classList.add('bad');note.focus();return}
  const r=rateOk();if(!r.ok){f.remove();H('div',{position:'absolute',left:'40px',top:'96px',right:'40px',fontFamily:'Kalam,cursive',fontSize:'16px',lineHeight:'26px',color:C.inkSoft},c,`<div class="hand" style="font-size:24px;color:#2e2a26;margin-bottom:10px">That is three notes in a few minutes.</div>Rest your pen a little. You can leave another note in about ${r.wait} minute${r.wait==1?'':'s'}. Your words are kept here until then.`);return}
  if(!navigator.onLine){e2.textContent='you are offline. the note is kept on this device and will be sent when you are back.';localStorage.setItem('otla.outbox',JSON.stringify({name:name.value,note:v}));return}
  sending=true;sub.disabled=true;sub.textContent='pinning...';await sleep(900);
  r.ts.push(Date.now());localStorage.setItem('otla.sent',JSON.stringify(r.ts));const mine=JSON.parse(localStorage.getItem('otla.mine')||'[]');mine.push({t:v,by:name.value||'a reader'});localStorage.setItem('otla.mine',JSON.stringify(mine));localStorage.removeItem('otla.draft');
  f.remove();const done=H('div',{position:'absolute',left:'40px',top:'96px',right:'40px'},c);H('div',{fontFamily:'Kalam,cursive',fontSize:'26px',color:C.ink,marginBottom:'12px'},done,'Thank you. Your note is in.');
  H('div',{fontFamily:'Kalam,cursive',fontSize:'16px',lineHeight:'26px',color:C.inkSoft,marginBottom:'26px'},done,'Shreeraj reads every note before it goes on the wall, so it may take a day or two to appear.');
  const b=H('button',{},done,'back to the board');b.className='btnp';b.addEventListener('click',()=>{o.close();if(APP.cur&&APP.room==3){APP.cur.root.remove();APP.cur=renderRoom(3)}});b.focus()});
 addEventListener('online',()=>{const ob=localStorage.getItem('otla.outbox');if(ob){localStorage.removeItem('otla.outbox');toast('Back online. Your note was sent, once.')}},{once:true})}
function toast(t,ms=3800){const e=H('div',{position:'absolute',left:'40px',top:'728px',padding:'10px 20px',background:C.raised,border:`1.5px solid ${C.ink}`,borderRadius:'6px 3px 7px 4px',fontFamily:'Kalam,cursive',fontSize:'18px',color:C.ink,zIndex:1500,whiteSpace:'nowrap'},stage,t);e.setAttribute('role','status');if(!RM)A(e,[{opacity:0},{opacity:1}],{duration:300});setTimeout(()=>{A(e,[{opacity:1},{opacity:0}],{duration:400}).then(()=>e.remove())},ms)}

// word-safe clamp: keeps whole words, adds an ellipsis only when cut
function clampWords(t,maxW,font,lines){const cv=clampWords.cv||(clampWords.cv=document.createElement('canvas').getContext('2d'));cv.font=font;const ws=t.split(/\s+/);const out=[];let line='',i=0;
 for(;i<ws.length;i++){const tryL=line?line+' '+ws[i]:ws[i];if(cv.measureText(tryL).width<=maxW)line=tryL;else{out.push(line);line=ws[i];if(out.length==lines)break}}
 if(out.length<lines){out.push(line);return {text:t,cut:false}}
 let last=out[lines-1];while(cv.measureText(last+'...').width>maxW&&last.includes(' '))last=last.slice(0,last.lastIndexOf(' '));out[lines-1]=last.replace(/[,.;:!?]+$/,'')+'...';return {text:out.join(' '),cut:true}}
