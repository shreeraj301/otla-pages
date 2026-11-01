const {record}=require('./recorder');
record('clip4','welcome=0&rec=1#/guestbook',async({p,mv,click,key,W,bb})=>{
const type=async(t,d=55)=>{for(const ch of t){await p.keyboard.type(ch);await W(d+Math.random()*40)}};
const go=async q=>{await p.goto('http://localhost:47613/index.html?'+q);await p.waitForFunction(()=>window.__ready,null,{timeout:8000}).catch(()=>{});await W(1200)};
await W(1200);
// diya: hover wash, out with ember and smoke, relight with the spark
await mv(1234,34,1500);await W(1900);await click(1234,34,150);await W(4200);
await mv(1000,150,900);await W(800);await mv(1233,35,900);await W(900);await click(1233,35,100);await W(2800);await mv(1000,170,900);await W(900);
// guestbook: read a note
await mv(553,395,1100);await W(1300);await click(553,395,120);await W(3800);await key('Escape');await W(1800);
await mv(827,388,1000);await W(1100);await click(827,388,120);await W(3400);await key('Escape');await W(1600);
// leave a note: empty, a link, then a real note
await mv(1128,210,1200);await W(1300);await click(1128,210,120);await W(1600);
let s=await bb('form button');await click(s[0],s[1],1100);await W(2200);
await type('Lovely place, read more at www.example.com',40);await W(500);await click(s[0],s[1],900);await W(2600);
const n=await bb('#gb-note');await click(n[0],n[1],800);await key('Control+a');await key('Backspace');await W(400);
await type('Read three poems on my lunch break. The window seat one stayed with me all afternoon.',38);await W(800);
const nm=await bb('#gb-name');await click(nm[0],nm[1],900);await type('Ritu',90);await W(600);
s=await bb('form button');await click(s[0],s[1],1000);await W(3600);
const bk=await bb('.btnp');if(bk){await mv(bk[0],bk[1],1000);await W(900);await click(bk[0],bk[1],100);await W(2200)}
// music that cannot play
await mv(990,723,1300);await W(900);await click(990,723,120);await W(4200);
{const q=await p.evaluate(()=>{const e=[...document.querySelectorAll('button.lnk')].find(b=>b.textContent=='keep it quiet');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});if(q){await mv(q[0],q[1],1000);await W(800);await click(q[0],q[1],100);await W(1600)}else console.error('no fail note')}
await mv(900,500,1000);await W(600);
// offline
await p.context().setOffline(true);await p.evaluate(()=>dispatchEvent(new Event('offline')));await W(3600);
await mv(1128,210,1200);await W(700);await click(1128,210,120);await W(1600);
{const q=await bb('#gb-note');await click(q[0],q[1],800)}await type('Back again tonight.',60);s=await bb('form button');await click(s[0],s[1],1000);await W(3400);await key('Escape');await W(1500);
await p.context().setOffline(false);await p.evaluate(()=>dispatchEvent(new Event('online')));await W(3000);
// a page that does not exist
await p.evaluate(()=>location.hash='#/somewhere-else');await W(4200);await mv(640,520,1200);await W(1500);
// the light flickered
await go('welcome=0&rec=1&fail=1#/poetry');await W(4500);await mv(640,500,1200);await W(1500);
// a book taken off the shelf
await go('welcome=0&rec=1&taken=1#/poetry');await mv(385,408,1300);await W(1200);await click(385,408,120);await W(4500);
// slow loading
await go('welcome=0&rec=1&slow=1#/poetry');await W(3000);
},{hold:4000});
