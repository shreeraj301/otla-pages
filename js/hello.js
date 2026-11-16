// say hello (batch 8): the say-hello google form, rebuilt as a popup in the same sheet as the guestbook 'leave a note'.
// answers post to the guestbook apps script (action=hello), which adds a row to the sheet's 'say hello' tab and answers json.
// 'it is sent' shows only when the script says ok. /say-hello opens it over the shelf.
const SAYHI={
 opts:['just saying hi...','something i wrote stayed with you...','feedback on the site...','a question for me?'],open:false};
function helloDots(scope){scope.querySelectorAll('.hl-opt .dot').forEach((d,i)=>{d.innerHTML='';const s=S('svg',{width:20,height:20,'aria-hidden':'true'},d);seed(200+i*13);
 inkPath(s,'M10 2C14.9 1.8 18.2 5.1 18 10.2 17.8 14.9 14.4 18.2 9.8 18 5.1 17.8 1.8 14.5 2 9.9 2.2 5.3 5.5 2.2 10 2Z',{'stroke-width':1.5,class:'ink'});
 S('path',{d:'M10 6C12.7 5.8 14.2 7.6 14 10.2 13.8 12.7 12 14.2 9.8 14 7.4 13.8 5.9 12.2 6.1 9.8 6.3 7.6 7.8 6.2 10 6Z',fill:C.terraDeep,class:'fillp',filter:'url(#rough)'},s)})}
// 3 messages per 10 minutes from this browser, counted apart from guestbook notes
function helloRate(){const now=Date.now(),win=10*60*1000/TS;const ts=JSON.parse(localStorage.getItem('otla.hello.sent')||'[]').filter(t=>now-t<win);return {ok:ts.length<3,ts,wait:ts.length?Math.ceil((win-(now-ts[0]))/60000*TS):0}}
function openHello(opts={}){if(SAYHI.open||!APP.layers)return;SAYHI.open=true;const prevView=APP.view;
 const W2=720,H2=742;const o=overlayCard(W2,H2,'say hello');const c=o.card;c.classList.add('hl-card');
 const done=()=>{SAYHI.open=false;APP.view=prevView;if(opts.onClose)opts.onClose()};
 // overlayCard closes on esc, the dim and the back link; restore the view we came from whichever way it closes
 {const mo=new MutationObserver(()=>{if(!o.root.isConnected){mo.disconnect();done()}});mo.observe(o.root.parentNode,{childList:true})}
 H('div',{position:'absolute',left:'52px',top:'34px',fontFamily:"'EB Garamond',serif",fontWeight:'500',filter:'url(#trough)',fontSize:'34px',color:C.ink},c,'say hello');
 const intro=H('div',{position:'absolute',left:'52px',top:'102px',right:'52px',fontFamily:'Kalam,cursive',fontSize:'15px',lineHeight:'21px',color:C.inkSoft},c,"hi, thanks for wandering into otla pages. this little form is for anything you'd like to tell me: a hello, a thought about something you read, a question, or a note about the site. i read every one.");intro.className='hl-intro';
 const f=H('form',{position:'absolute',left:'44px',top:'180px',right:'36px',bottom:'28px',overflowY:'auto',padding:'10px 16px 8px 8px'},c);f.noValidate=true;f.className='hl-form';
 f.innerHTML=`<div class="hl-row"><div><label class="field" for="hl-name">your name (or what i should call you)</label><input id="hl-name" class="inp" name="name" maxlength="120" autocomplete="name"></div>
<div><label class="field" for="hl-mail">your email <span class="hl-sub">(only if you'd like a reply)</span></label><input id="hl-mail" class="inp" name="email" type="email" inputmode="email" maxlength="200" autocomplete="email" aria-describedby="hl-e-mail"><div class="err" id="hl-e-mail"></div></div></div>
<fieldset class="hl-about" id="hl-about" aria-describedby="hl-e-about"><legend class="field">what's this about?</legend><div class="hl-opts">${SAYHI.opts.map(t=>`<label class="hl-opt"><input type="radio" name="topic" value="${t}"><span class="dot"></span><span class="ot">${t}</span></label>`).join('')}</div><div class="err" id="hl-e-about"></div></fieldset>
<label class="field" for="hl-msg">your message</label><textarea id="hl-msg" class="inp" name="message" rows="3" maxlength="4000" style="resize:none;height:100px;overflow:hidden" aria-describedby="hl-e-msg hl-count"></textarea><div style="display:flex;justify-content:space-between"><div class="err" id="hl-e-msg" style="flex:1"></div><div id="hl-count" style="font:14px Kalam,cursive;color:#675f55;margin-top:6px">0 / 4000</div></div>
<div aria-hidden="true" style="position:absolute;left:-9999px;top:auto;width:1px;height:1px;overflow:hidden"><label for="hl-web">website</label><input id="hl-web" name="website" tabindex="-1" autocomplete="off"></div>
<div class="hl-acts"><button class="btnp" type="submit">send it</button><div id="hl-ts"></div><div class="err" id="hl-e-send" role="status"></div></div>`;
 helloDots(f);const hlTs=f.querySelector('#hl-ts');
 // audit fix (16 nov): when cloudflare asks for a click, the check sits beside 'send it' and the intro line steps aside
 // (the form moves up into its place), so the labels and the send button all stay in view without scrolling the form
 const tsOn=on=>{c.classList.toggle('ts-on',on);f.style.top=on?'92px':'180px';if(on)intro.setAttribute('aria-hidden','true');else intro.removeAttribute('aria-hidden');
  if(on){f.scrollTop=0;requestAnimationFrame(()=>{if(f.scrollHeight>f.clientHeight+1)hlTs.scrollIntoView({block:'nearest'})})}};
 const gate=tsMount(hlTs,'hello',null,null,f,'a quick check to keep spam out');
 {const mo=new MutationObserver(()=>{const on=!hlTs.hidden;if(on!=c.classList.contains('ts-on'))tsOn(on)});mo.observe(hlTs,{attributes:true,attributeFilter:['hidden']})}
 const $=s=>f.querySelector(s),name=$('#hl-name'),mail=$('#hl-mail'),msg=$('#hl-msg'),cnt=$('#hl-count'),sub=$('button'),eS=$('#hl-e-send');btnStates(sub,['send it','sending...']);
 // what was typed is kept on this device until it is sent, so a timeout or a closed popup never loses it
 const KEEP='otla.hello';const draft=JSON.parse(localStorage.getItem(KEEP)||'{}');name.value=draft.name||'';mail.value=draft.mail||'';msg.value=draft.msg||'';
 if(draft.about){const r=[...f.querySelectorAll('input[type=radio]')].find(x=>x.value==draft.about);if(r)r.checked=true}
 if(opts.about){const r=[...f.querySelectorAll('input[type=radio]')].find(x=>x.value==opts.about);if(r)r.checked=true}
 const keep=()=>{const r=f.querySelector('input[type=radio]:checked');localStorage.setItem(KEEP,JSON.stringify({name:name.value,mail:mail.value,msg:msg.value,about:r?r.value:''}))};
 // the message box starts at 100px and grows with what is typed or pasted, so it never scrolls inside; the form scrolls instead.
 // its drawn outline is redrawn at the new height, the same way core.js roughen() draws it
 const grow=()=>{const was=msg.offsetHeight;msg.style.height='100px';const h=Math.max(100,Math.ceil(msg.scrollHeight));msg.style.height=h+'px';
  const sv=msg.parentNode.classList.contains('rough-wrap')&&msg.parentNode.querySelector('.rough-svg');if(!sv||+sv.getAttribute('height')==h)return;
  const w=msg.offsetWidth;const keep=_s;seed(w*7+h*3+11);sv.setAttribute('height',h);sv.innerHTML='';const d=wobRect(1,1,w-2,h-2,[1.1,1.1,1.1,1.1],18);
  S('path',{d,fill:'#fbf7ef'},sv);inkPath(sv,d,{'stroke-width':1.6,class:'rb-ink'});inkPath(sv,wobRect(2,1.5,w-3.5,h-3,[1.3,1.3,1.3,1.3],18),{'stroke-width':.9,opacity:.5,filter:'url(#rough2)',class:'rb-ink2'});seed(keep);
  if(h>was&&document.activeElement==msg){const fr=f.getBoundingClientRect(),mr=msg.getBoundingClientRect();const k=fr.height/f.offsetHeight||1;if(mr.bottom>fr.bottom)f.scrollTop+=(mr.bottom-fr.bottom)/k+8}};
 msg.addEventListener('input',()=>requestAnimationFrame(grow));
 // keyboard focus always lands in view inside the scrolling form (the stage is scaled, so measure in form units)
 f.addEventListener('focusin',e=>{const t=e.target;if(t==msg&&t.offsetHeight>f.clientHeight)return;const k=f.getBoundingClientRect().height/f.offsetHeight||1,fr=f.getBoundingClientRect(),r=t.getBoundingClientRect();
  if(r.bottom>fr.bottom)f.scrollTop+=(r.bottom-fr.bottom)/k+12;else if(r.top<fr.top)f.scrollTop-=(fr.top-r.top)/k+12});setTimeout(grow,60);
 const upd=()=>{cnt.textContent=msg.value.length+' / 4000';keep()};upd();f.addEventListener('input',upd);f.addEventListener('change',upd);
 if(draft.msg)$('#hl-e-msg').textContent='we kept the message you started.';
 setTimeout(()=>(draft.msg?msg:name).focus(),RM?0:400);
 const setBad=(inp,id,t)=>{$(id).textContent=t;if(inp){inp.classList.toggle('bad',!!t);inp.setAttribute('aria-invalid',t?'true':'false')}};
 const mailOk=v=>!v||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
 f.addEventListener('change',e=>{if(e.target.type=='radio'){$('#hl-e-about').textContent='';$('#hl-about').classList.remove('bad')}});
 mail.addEventListener('blur',()=>{if(!mailOk(mail.value.trim()))setBad(mail,'#hl-e-mail','that email looks unfinished.')});
 const fail=t=>{eS.textContent=t};
 let sending=false;
 f.addEventListener('submit',async e=>{e.preventDefault();if(sending)return;eS.textContent='';let first=null;
  const m=mail.value.trim(),v=msg.value.trim(),ab=f.querySelector('input[type=radio]:checked');
  if(!mailOk(m)){setBad(mail,'#hl-e-mail','that email looks unfinished.');first=first||mail}else setBad(mail,'#hl-e-mail','');
  // nothing is required: any field can be left empty; only a typed email is checked
  if(first){first.focus();return}
  const r=helloRate();if(!r.ok){eS.textContent=`that is three messages in a few minutes. you can send another in about ${r.wait} minute${r.wait==1?'':'s'}. your words are kept here.`;return}
  if(!navigator.onLine){fail('you are offline. your words are kept here.');return}
  sending=true;sub.disabled=true;btnLabel(sub,'sending...');
  const body=new URLSearchParams();for(const [k,x] of new FormData(f))body.append(k,String(x).trim());body.append('action','hello');body.append('page',location.href.split('?')[0]);body.delete('cf-turnstile-response');body.append('vid',visitorId());
  // honeypot filled: a bot. drop it quietly and never send
  if(body.get('website')){sending=false;sub.disabled=false;btnLabel(sub,'send it');return}
  body.append('ts',await gate.token());body.append('tsr',gate.why());
  const ac=new AbortController(),to=setTimeout(()=>ac.abort(),8000);let ok=false,why='';
  try{const [res]=await Promise.all([fetch(SHEET_URL,{method:'POST',credentials:'omit',body,signal:ac.signal}),sleep(700)]);
   const j=await res.json().catch(()=>null);ok=!!(res.ok&&j&&j.ok===true);if(j&&(j.reason||j.check))console.info('otla say hello reply:',j);
   if(!ok)why=j&&j.error=='busy'?'lots of messages are arriving right now. try again in a little while.':j&&j.error=='bad email'?'that email looks unfinished.':j&&j.error=='empty'?'write something first.':j&&j.error=='captcha'?'the spam check did not pass. try once more in a moment.':'it did not send.'}
  catch(err){why=err&&err.name=='AbortError'?'it took too long to send.':'it did not send.'}finally{clearTimeout(to)}
  sending=false;sub.disabled=false;btnLabel(sub,'send it');
  if(!ok){gate.reset();fail(why+' your words are kept here.');return}
  r.ts.push(Date.now());localStorage.setItem('otla.hello.sent',JSON.stringify(r.ts));localStorage.removeItem(KEEP);
  f.remove();const d=H('div',{position:'absolute',left:'52px',top:'186px',right:'52px'},c);d.setAttribute('role','status');
  const ds=S('svg',{width:46,height:40,style:'display:block;margin-bottom:10px;overflow:visible','aria-hidden':'true'},d);seed(33);inkPath(ds,'M4 22c6 6 10 10 13 14M17 36c6-12 14-24 26-33',{'stroke-width':2.2,stroke:C.terraDeep});
  H('div',{fontFamily:'Kalam,cursive',fontSize:'26px',color:C.ink,marginBottom:'12px'},d,'thank you. it is sent.');
  H('div',{fontFamily:'Kalam,cursive',fontSize:'16px',lineHeight:'26px',color:C.inkSoft,marginBottom:'26px'},d,"i read every one, and if you left an email i'll write back.");
  const b=H('button',{},d,'back to where i was');b.className='btnp';b.addEventListener('click',()=>o.close());b.focus();liveSay('sent. thank you.')});
 return o}
// the text edition has no stage, so its link loads /say-hello and closing goes back to the text edition
// every say hello link on the site opens the popup instead of leaving (a new tab or modified click still goes to /say-hello)
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href="/say-hello"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;if(!APP.layers){try{sessionStorage.setItem('otla.helloFrom',location.href)}catch(_){}return}e.preventDefault();e.stopPropagation();openHello()},true);
