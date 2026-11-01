// Clip 9: admin in every state (sign in, works, upload, inbox, music, launch checklist), drawn cursor
const {record}=require('./recorder');const F='/workspace/book-library/lofi-site/tools/qa/files/';
record('clip9','welcome=0&rec=1&clock=60#/admin',async({stash,p,mv,click,key,W,bb})=>{
const go=async q=>{await stash();await p.goto('http://localhost:47613/index.html?welcome=0&rec=1&'+q);await W(1600)};
const el=(sel,txt)=>p.evaluate(([s,t])=>{const r=t?new RegExp(t,'i'):null;const e=[...document.querySelectorAll(s)].find(e=>{const b=e.getBoundingClientRect();return b.width&&(!r||r.test((e.textContent+' '+(e.getAttribute('aria-label')||'')).trim()))});if(!e)return null;e.scrollIntoView({block:'nearest'});const b=e.getBoundingClientRect();return [Math.round(b.x+Math.min(b.width/2,60)),Math.round(b.y+b.height/2)]},[sel,txt||'']);
const hit=async(sel,txt,ms=1000)=>{const c=await el(sel,txt);if(!c){console.error('miss',sel,txt);return false}await mv(c[0],c[1],ms);await W(550);await click(c[0],c[1],120);return true};
const rowBtn=async(title,label,ms=1100)=>{const c=await p.evaluate(([t,l])=>{const tr=[...document.querySelectorAll('#adm tr')].find(r=>r.cells[0]&&r.cells[0].textContent.includes(t));if(!tr)return null;const b=[...tr.querySelectorAll('button')].find(b=>b.textContent==l);if(!b)return null;b.scrollIntoView({block:'center'});const r=b.getBoundingClientRect();return [Math.round(r.x+r.width/2),Math.round(r.y+r.height/2)]},[title,label]);if(!c){console.error('miss row',title,label);return}await mv(c[0],c[1],ms);await W(600);await click(c[0],c[1],120)};
const type=async(t,d=60)=>{for(const ch of t){await p.keyboard.type(ch);await W(d+Math.random()*35)}};
const clear=async()=>{await key('Control+a');await W(200);await key('Backspace');await W(400)};
const file=async(sel,name)=>{const c=await el(sel);await mv(c[0],c[1],1000);await W(600);const [fc]=await Promise.all([p.waitForEvent('filechooser'),click(c[0],c[1],120)]);await W(500);await fc.setFiles(F+name)};
await p.evaluate(()=>{['otla.fails','otla.lock','otla.works','otla.inbox','otla.check','otla.mine'].forEach(k=>localStorage.removeItem(k));sessionStorage.clear()});await p.reload();await W(1800);
// sign in: a bad email, no password, wrong passwords until it pauses
await hit('#a-e');await type('shreeraj@otlapages');await W(500);await hit('.btnp','sign in');await W(2200);
await hit('#a-e');await key('End');await type('.com');await W(400);await hit('.btnp','sign in');await W(2200);
for(const w of ['lamp at nine','lamp at 8','lantern','lamp','lamp at seven']){await hit('#a-p',null,600);await type(w,45);await W(300);await key('Enter');await W(1700)}
await W(1200);await hit('#a-f',null,1000);await W(2600);await mv(700,520,900);
await p.waitForFunction(()=>/try again now/.test(document.body.innerText),null,{timeout:30000}).catch(()=>console.error('no unlock'));await W(1800);
await hit('#a-p');await type('lamp at eight',70);await W(500);await hit('.btnp','sign in');await W(2600);
// works: rename, unpublish (kept, then done), publish, delete (kept, then done)
await mv(600,300,900);await W(1200);
await rowBtn('Learning You by Heart','Rename');await W(1400);await clear();await key('Enter');await W(1800);await type('Learning You, by Heart',65);await W(500);await key('Enter');await W(3600);
await rowBtn('Two Time Zones','Unpublish');await W(2000);await hit('#c-no');await W(1400);await rowBtn('Two Time Zones','Unpublish');await W(1600);await hit('#c-yes');await W(2200);
await rowBtn('Two Time Zones','Publish');await W(2000);
await rowBtn('almost her','Delete');await W(2000);await hit('#c-no');await W(1200);await rowBtn('almost her','Delete');await W(1500);await hit('#c-yes');await W(3600);
// upload: wrong type, too large, damaged, a long book past two minutes, keep as draft
await hit('nav a','^Upload$');await W(2000);
await file('#u-f','cover.png');await W(2600);await file('#u-f','full-collection-print.pdf');await W(2800);await file('#u-f','scan-from-phone.pdf');await W(3600);
await file('#u-f','collected-poems.pdf');await W(1800);await p.waitForFunction(()=>/past 2 minutes/.test(document.body.innerText),null,{timeout:20000}).catch(()=>console.error('no 2min'));await W(2400);
await p.waitForSelector('#u-draft',{timeout:20000}).catch(()=>console.error('no ready'));await W(1600);await hit('#u-draft');await W(3000);
// upload at real speed: the connection drops mid upload, resume, pages, publish fails offline, then publishes
await go('#/admin/upload');await hit('#u-room',null,900);await W(400);await p.selectOption('#u-room','Story shelf');await W(1200);
await file('#u-f','new-poems-draft.pdf');await W(350);await p.context().setOffline(true);await W(2400);await p.context().setOffline(false);await W(700);await hit('#u-r');await W(3000);
await p.waitForSelector('#u-pub',{timeout:20000}).catch(()=>console.error('no pub'));await W(1500);await p.context().setOffline(true);await hit('#u-pub');await W(2400);await p.context().setOffline(false);await W(900);await hit('#u-pub');await W(3800);
// guestbook inbox: approve with undo, hide, delete, pages
await hit('nav a','Guestbook inbox');await W(2200);
await rowBtn('','Approve');await W(1600);await hit('#adm button','undo',800);await W(2000);
await rowBtn('','Approve');await W(2200);await rowBtn('','Hide');await W(2200);
await p.evaluate(()=>scrollTo(0,0));await rowBtn('','Delete');await W(2400);
await p.mouse.wheel(0,700);await W(1500);await p.mouse.wheel(0,900);await W(1500);await hit('#adm a','^2$');await W(2400);await p.mouse.wheel(0,1600);await W(1400);await hit('#adm a','next 20');await W(2400);await p.mouse.wheel(0,1200);await W(1600);
await p.evaluate(()=>localStorage.setItem('otla.inbox','[]'));await go('#/admin/inbox');await W(2000);
// music: wrong type, then a track
await hit('nav a','Music');await W(2000);await file('#m-f','voice-memo.aac');await W(2400);await file('#m-f','rain-on-the-tin-roof.mp3');await W(2600);
// launch checklist: tick what is left
await hit('nav a','Launch checklist');await W(2400);
for(const t of ['Music uploaded','Privacy page','Every link','Backups']){await hit('#adm label.chk',t,900);await W(900)}await W(2600);
// sign out
await hit('#adm nav button','Sign out');await W(2800);
await p.evaluate(()=>['otla.works','otla.inbox','otla.check'].forEach(k=>localStorage.removeItem(k)));
},{hold:2000}).then(r=>console.log(JSON.stringify(r)));
