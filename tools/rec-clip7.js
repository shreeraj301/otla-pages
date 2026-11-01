// Clip 7: every error and empty state, mouse driven with the drawn cursor
const {record}=require('./recorder');
record('clip7','welcome=0&rec=1#/poetry',async({stash,p,mv,click,key,W,bb})=>{
const go=async q=>{await stash();await p.goto('http://localhost:47613/index.html?welcome=0&rec=1&'+q);await p.waitForFunction(()=>window.__ready,null,{timeout:8000}).catch(()=>{});await W(1400)};
const bt=re=>p.evaluate(src=>{const r=new RegExp(src,'i');const e=[...document.querySelectorAll('button,a,[role=button]')].find(e=>{const b=e.getBoundingClientRect();return b.width&&r.test((e.getAttribute('aria-label')||'')+' '+e.textContent)});if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.x+b.width/2),Math.round(b.y+b.height/2)]},re.source);
const press=async(re,ms=1100)=>{const c=await bt(re);if(!c){console.error('miss',re);return false}await mv(c[0],c[1],ms);await W(700);await click(c[0],c[1],130);return true};
// 1 slow first load: the loader, then the plain library offer after 8 seconds
await mv(1000,640,10);await W(1500);await stash();await p.goto('http://localhost:47613/index.html?welcome=0&rec=1&slow=1#/poetry');await W(9800);await mv(760,600,1400);await W(900);await press(/plain library/);await W(3600);
await mv(700,500,900);await p.mouse.wheel(0,700);await W(2200);
// 2 a link that went nowhere
await go('#/nowhere');await W(2200);await mv(520,330,1300);await W(1500);await press(/back to the poetry shelf/);await W(3400);
// 3 the light flickered, pull the cord
await go('fail=1#/poetry');await W(2600);await press(/Light the lamp again/,1300);await W(4200);
// 4 a book taken back for mending
await go('taken=1#/poetry');await W(800);await mv(385,408,1300);await W(900);await click(385,408,130);await W(3800);await press(/back to the shelf/);await W(2600);
// 5 the music would not play: try again, then keep it quiet
await press(/Play music/,1200);await W(4200);await press(/try again/);await W(4400);await press(/keep it quiet/);await W(2200);
// 6 offline: a room not opened yet, back online it opens
await p.context().setOffline(true);await W(400);await press(/Next room/,1200);await W(3800);await mv(860,420,1200);await W(1800);
await p.context().setOffline(false);await W(3600);
// 7 offline: a piece not saved on this device
await press(/Next room/,1000);await W(3600);await p.context().setOffline(true);await W(300);
await press(/^three feet away/,1200);await W(3600);await press(/back to the wall/);await W(2600);await p.context().setOffline(false);await W(800);
// 8 empty walls
await go('empty=writing#/writing');await W(2800);await mv(640,370,1300);await W(2400);
await go('empty=guestbook#/guestbook');await W(2800);await mv(640,370,1300);await W(2400);
},{hold:2500}).then(r=>console.log(JSON.stringify(r)));
