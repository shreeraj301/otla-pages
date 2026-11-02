// say hello (batch 8): the say-hello google form, rebuilt as a popup in the same sheet as the guestbook 'leave a note'.
// answers post straight to the form's /formResponse, so they land in its linked sheet. /say-hello opens it over the shelf.
const SAYHI={form:'https://docs.google.com/forms/d/e/1FAIpQLSeqh9mgmManylcyqXI-yE9yZqFEj8Qk8EDyIR_ZoOydz6dq6A/',
 opts:['just saying hi...','something i wrote stayed with you...','feedback on the site...','a question for me?','remove a guestbook note'],open:false};
function helloDots(scope){scope.querySelectorAll('.hl-opt .dot').forEach((d,i)=>{d.innerHTML='';const s=S('svg',{width:20,height:20,'aria-hidden':'true'},d);seed(200+i*13);
 inkPath(s,'M10 2C14.9 1.8 18.2 5.1 18 10.2 17.8 14.9 14.4 18.2 9.8 18 5.1 17.8 1.8 14.5 2 9.9 2.2 5.3 5.5 2.2 10 2Z',{'stroke-width':1.5,class:'ink'});
 S('path',{d:'M10 6C12.7 5.8 14.2 7.6 14 10.2 13.8 12.7 12 14.2 9.8 14 7.4 13.8 5.9 12.2 6.1 9.8 6.3 7.6 7.8 6.2 10 6Z',fill:C.terraDeep,class:'fillp',filter:'url(#rough)'},s)})}
// 3 messages per 10 minutes from this browser, counted apart from guestbook notes
function helloRate(){const now=Date.now(),win=10*60*1000/TS;const ts=JSON.parse(localStorage.getItem('otla.hello.sent')||'[]').filter(t=>now-t<win);return {ok:ts.length<3,ts,wait:ts.length?Math.ceil((win-(now-ts[0]))/60000*TS):0}}
function openHello(opts={}){if(SAYHI.open||!APP.layers)return;SAYHI.open=true;const prevView=APP.view;
 const W2=720,H2=664;const o=overlayCard(W2,H2,'say hello');const c=o.card;c.classList.add('hl-card');
 const done=()=>{SAYHI.open=false;APP.view=prevView;if(opts.onClose)opts.onClose()};
 // overlayCard closes on esc, the dim and the back link; restore the view we came from whichever way it closes
 {const mo=new MutationObserver(()=>{if(!o.root.isConnected){mo.disconnect();done()}});mo.observe(o.root.parentNode,{childList:true})}
 H('div',{position:'absolute',left:'40px',top:'26px',fontFamily:"'EB Garamond',serif",fontWeight:'500',filter:'url(#trough)',fontSize:'34px',color:C.ink},c,'say hello');
 H('div',{position:'absolute',left:'40px',top:'70px',right:'40px',fontFamily:'Kalam,cursive',fontSize:'15px',lineHeight:'21px',color:C.inkSoft},c,"hi, thanks for wandering into otla pages. this little form is for anything you'd like to tell me: a hello, a thought about something you read, a question, or a note about the site. i read every one.");
 const f=H('form',{position:'absolute',left:'40px',top:'120px',right:'40px'},c);f.noValidate=true;f.className='hl-form';
 f.innerHTML=`<div class="hl-row"><div><label class="field" for="hl-name">your name (or what i should call you)</label><input id="hl-name" class="inp" name="entry.1630599147" maxlength="120" autocomplete="name"></div>
<div><label class="field" for="hl-mail">your email <span class="hl-sub">(only if you'd like a reply)</span></label><input id="hl-mail" class="inp" name="entry.201000033" type="email" inputmode="email" maxlength="200" autocomplete="email" aria-describedby="hl-e-mail"><div class="err" id="hl-e-mail"></div></div></div>
<fieldset class="hl-about" id="hl-about" aria-describedby="hl-e-about"><legend class="field">what's this about? <span class="hl-req">(needed)</span></legend><div class="hl-opts">${SAYHI.opts.map(t=>`<label class="hl-opt"><input type="radio" name="entry.375707533" value="${t}"><span class="dot"></span><span class="ot">${t}</span></label>`).join('')}</div><div class="err" id="hl-e-about"></div></fieldset>
<label class="field" for="hl-msg">your message <span class="hl-req">(needed)</span></label><textarea id="hl-msg" class="inp" name="entry.698935702" rows="3" maxlength="4000" style="resize:none;height:80px" aria-describedby="hl-e-msg hl-count"></textarea><div style="display:flex;justify-content:space-between"><div class="err" id="hl-e-msg" style="flex:1"></div><div id="hl-count" style="font:14px Kalam,cursive;color:#675f55;margin-top:6px">0 / 4000</div></div>
<label class="field" for="hl-note">which note? (the name on it and a few words from it) <span class="hl-sub" style="display:block">only if you're asking to remove a guestbook note</span></label><input id="hl-note" class="inp" name="entry.489842012" maxlength="300">
<div class="hl-acts"><button class="btnp" type="submit">send it</button><div class="err" id="hl-e-send" role="status"></div></div>`;
 helloDots(f);
 const $=s=>f.querySelector(s),name=$('#hl-name'),mail=$('#hl-mail'),msg=$('#hl-msg'),note=$('#hl-note'),cnt=$('#hl-count'),sub=$('button'),eS=$('#hl-e-send');
 // what was typed is kept on this device until it is sent, so a timeout or a closed popup never loses it
 const KEEP='otla.hello';const draft=JSON.parse(localStorage.getItem(KEEP)||'{}');name.value=draft.name||'';mail.value=draft.mail||'';msg.value=draft.msg||'';note.value=draft.note||'';
 if(draft.about){const r=[...f.querySelectorAll('input[type=radio]')].find(x=>x.value==draft.about);if(r)r.checked=true}
 if(opts.about){const r=[...f.querySelectorAll('input[type=radio]')].find(x=>x.value==opts.about);if(r)r.checked=true}
 const keep=()=>{const r=f.querySelector('input[type=radio]:checked');localStorage.setItem(KEEP,JSON.stringify({name:name.value,mail:mail.value,msg:msg.value,note:note.value,about:r?r.value:''}))};
 const upd=()=>{cnt.textContent=msg.value.length+' / 4000';keep()};upd();f.addEventListener('input',upd);f.addEventListener('change',upd);
 if(draft.msg)$('#hl-e-msg').textContent='we kept the message you started.';
 setTimeout(()=>(draft.msg?msg:name).focus(),RM?0:400);
 const setBad=(inp,id,t)=>{$(id).textContent=t;if(inp){inp.classList.toggle('bad',!!t);inp.setAttribute('aria-invalid',t?'true':'false')}};
 const mailOk=v=>!v||/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
 f.addEventListener('change',e=>{if(e.target.type=='radio'){$('#hl-e-about').textContent='';$('#hl-about').classList.remove('bad')}});
 mail.addEventListener('blur',()=>{if(!mailOk(mail.value.trim()))setBad(mail,'#hl-e-mail','that email looks unfinished. leave it empty if you do not need a reply.')});
 const fallback=t=>{eS.textContent=t+' ';const a=document.createElement('a');a.href=SAYHI.form+'viewform';a.target='_blank';a.rel='noopener';a.className='lnk';a.style.fontSize='inherit';a.textContent='open the google form instead';eS.appendChild(a)};
 let sending=false;
 f.addEventListener('submit',async e=>{e.preventDefault();if(sending)return;eS.textContent='';let first=null;
  const m=mail.value.trim(),v=msg.value.trim(),ab=f.querySelector('input[type=radio]:checked');
  if(!mailOk(m)){setBad(mail,'#hl-e-mail','that email looks unfinished. leave it empty if you do not need a reply.');first=first||mail}else setBad(mail,'#hl-e-mail','');
  if(!ab){$('#hl-e-about').textContent='pick what this is about.';$('#hl-about').classList.add('bad');first=first||f.querySelector('input[type=radio]')}
  if(!v){setBad(msg,'#hl-e-msg','write a few words first.');first=first||msg}else setBad(msg,'#hl-e-msg','');
  if(first){first.focus();return}
  const r=helloRate();if(!r.ok){eS.textContent=`that is three messages in a few minutes. you can send another in about ${r.wait} minute${r.wait==1?'':'s'}. your words are kept here.`;return}
  if(!navigator.onLine){fallback('you are offline. your words are kept here.');return}
  sending=true;sub.disabled=true;const lab=sub.querySelector('span')||sub;lab.textContent='sending...';
  const body=new URLSearchParams();for(const [k,x] of new FormData(f))body.append(k,String(x).trim());
  const ac=new AbortController(),to=setTimeout(()=>ac.abort(),8000);let ok=false,why='';
  try{await Promise.all([fetch(SAYHI.form+'formResponse',{method:'POST',mode:'no-cors',credentials:'omit',body,signal:ac.signal}),sleep(700)]);ok=true}catch(err){why=err&&err.name=='AbortError'?'it took too long to send.':'it did not send.'}finally{clearTimeout(to)}
  sending=false;sub.disabled=false;lab.textContent='send it';
  if(!ok){fallback(why+' your words are kept here.');return}
  r.ts.push(Date.now());localStorage.setItem('otla.hello.sent',JSON.stringify(r.ts));localStorage.removeItem(KEEP);
  f.remove();const d=H('div',{position:'absolute',left:'40px',top:'128px',right:'40px'},c);d.setAttribute('role','status');
  const ds=S('svg',{width:46,height:40,style:'display:block;margin-bottom:10px;overflow:visible','aria-hidden':'true'},d);seed(33);inkPath(ds,'M4 22c6 6 10 10 13 14M17 36c6-12 14-24 26-33',{'stroke-width':2.2,stroke:C.terraDeep});
  H('div',{fontFamily:'Kalam,cursive',fontSize:'26px',color:C.ink,marginBottom:'12px'},d,'thank you. it is sent.');
  H('div',{fontFamily:'Kalam,cursive',fontSize:'16px',lineHeight:'26px',color:C.inkSoft,marginBottom:'26px'},d,"i read every one, and if you left an email i'll write back.");
  const b=H('button',{},d,'back to where i was');b.className='btnp';b.addEventListener('click',()=>o.close());b.focus();liveSay('sent. thank you.')});
 return o}
// every say hello link on the site opens the popup instead of leaving (a new tab or modified click still goes to /say-hello)
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href="/say-hello"]');if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||!APP.layers)return;e.preventDefault();e.stopPropagation();openHello()},true);
