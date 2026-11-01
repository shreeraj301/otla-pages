const {record}=require('./recorder');
// tablet landscape, 1180x820, touch only
record('clip5','welcome=0#/poetry',async({p,W,tap,swipe,stash})=>{
const SC=Math.min(1180/1280,820/800),OX=(1180-1280*SC)/2,OY=(820-800*SC)/2;
const bb=sel=>p.evaluate(s=>{const e=typeof s=='string'?document.querySelector(s):null;if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},sel).then(c=>c&&[(c[0]-OX)/SC,(c[1]-OY)/SC]);
const btn=t=>p.evaluate(t=>{const e=[...document.querySelectorAll('button,a')].find(b=>b.textContent.trim()==t&&b.offsetParent);if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},t).then(c=>c&&[(c[0]-OX)/SC,(c[1]-OY)/SC]);
const go=async q=>{await stash();await p.goto('http://localhost:47613/index.html?'+q);await p.waitForFunction(()=>window.__ready,null,{timeout:8000}).catch(()=>{});await W(1200)};
await W(1800);
// open a book with a tap, tap the page to turn
await tap(385,408);await W(4200);
await tap(830,400);await W(2000);await tap(840,430);await W(2000);await tap(450,400);await W(2000);
// swipe the page: a full swipe turns, a short one springs back
await swipe(900,540,420,470,900);await W(2200);
await swipe(905,500,800,490,700);await W(2000);
await swipe(400,480,900,450,800);await W(2200);
// tap outside the book closes it
await tap(1150,690);await W(3800);
// swipe between rooms
await swipe(900,150,450,160,420);await W(3600);
await swipe(900,150,450,160,420);await W(3600);
// writing room: open a piece and scroll it with a finger
await tap(327,495);await W(3800);
for(let i=0;i<5;i++){await swipe(640,620,640,300,600);await W(1500)}
await swipe(640,300,640,620,600);await W(1500);
await tap(86,64);await W(2800);
// guestbook: read a note, tap away to close
await swipe(900,150,450,160,420);await W(3600);
await tap(553,395);await W(3600);await tap(1150,740);await W(2000);
// diya off and back on
await tap(1222,74);await W(3600);await tap(1222,74);await W(2800);
// index
await tap(80,48);await W(2400);{const c=await btn('Close');if(c){await tap(c[0],c[1]);await W(2000)}}
// music that cannot play, then keep it quiet
await tap(990,723);await W(4000);{const c=await btn('keep it quiet');if(c){await tap(c[0],c[1]);await W(1800)}}
// offline
await p.context().setOffline(true);await p.evaluate(()=>dispatchEvent(new Event('offline')));await W(3800);
await p.context().setOffline(false);await p.evaluate(()=>dispatchEvent(new Event('online')));await W(1500);
// swipe back to the poetry room
await swipe(450,150,900,160,420);await W(3200);
// states
await p.evaluate(()=>location.hash='#/somewhere-else');await W(4200);
await go('welcome=0&empty=guestbook#/guestbook');await W(3500);
await go('welcome=0&fail=1#/poetry');await W(4500);
await go('welcome=0&taken=1#/poetry');await tap(385,408);await W(4500);
await go('welcome=0&slow=1#/poetry');await W(3000);
},{hold:3000,vw:1180,vh:820,touch:true});
