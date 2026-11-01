// Clip 8: the guestbook in every state, mouse and typing with the drawn cursor
const {record}=require('./recorder');
record('clip8','welcome=0&rec=1#/guestbook',async({stash,p,mv,click,key,W,bb})=>{
await p.evaluate(()=>['otla.draft','otla.sent','otla.mine','otla.outbox'].forEach(k=>localStorage.removeItem(k)));
const go=async q=>{await stash();await p.goto('http://localhost:47613/index.html?welcome=0&rec=1&'+q);await p.waitForFunction(()=>window.__ready,null,{timeout:8000}).catch(()=>{});await W(1400)};
const bt=re=>p.evaluate(src=>{const r=new RegExp(src,'i');const e=[...document.querySelectorAll('button,a,[role=button]')].reverse().find(e=>{const b=e.getBoundingClientRect();return b.width&&getComputedStyle(e).visibility!='hidden'&&r.test((e.getAttribute('aria-label')||'')+' '+e.textContent)});if(!e)return null;const b=e.getBoundingClientRect();return [Math.round(b.x+b.width/2),Math.round(b.y+b.height/2)]},re.source);
const press=async(re,ms=1100)=>{const c=await bt(re);if(!c){console.error('miss',re);return false}await mv(c[0],c[1],ms);await W(650);await click(c[0],c[1],130);return true};
const at=async(sel,ms=1000)=>{const c=await bb(sel);if(!c){console.error('miss',sel);return}await mv(c[0],c[1],ms);await W(500);await click(c[0],c[1],120)};
const type=async(t,d=55)=>{for(const ch of t){await p.keyboard.type(ch);await W(d+Math.random()*35)}};
const clear=async()=>{await key('Control+a');await W(300);await key('Backspace');await W(600)};
await W(1600);
// the wall: the pinned welcome, a note, a long note with open to read
await press(/Note from Shreeraj/,1300);await W(3600);await press(/^\s*Back$|Back\b/,1000);await W(1800);
await press(/Note from Tanvi/,1100);await W(3400);await key('Escape');await W(1600);
await press(/Note from S\.M\./,1100);await W(3800);await mv(900,640,800);await W(600);await key('Escape');await W(1600);
// leave a note: nothing written
await press(/Leave a note/,1200);await W(1800);await press(/pin it to the wall/,1000);await W(2400);
// too long: the counter turns and the note says how far over
await at('#gb-note',800);await W(400);await p.evaluate(()=>{const n=document.querySelector('#gb-note');n.value='The shelves here feel like an old library at closing time, warm and a little dusty, with every spine holding something somebody meant. I read three of the poems twice and stayed with the one about the window seat for a long while. Thank you for building a quiet room like this one.';n.dispatchEvent(new Event('input'))});await W(400);await type(' Truly.',60);await W(1400);
await press(/pin it to the wall/,1000);await W(2600);
// a link
await at('#gb-note',700);await clear();await type('Loved this. More of my writing at www.my-blog.com',45);await W(800);await press(/pin it to the wall/,900);await W(2600);
// a draft is kept when the card closes
await at('#gb-note',700);await clear();await type('The window seat poem stayed with me all evening',50);await W(900);await at('#gb-name',800);await type('Meera',80);await W(900);
await key('Escape');await W(2000);await press(/Leave a note/,1100);await W(3000);
// offline: kept on this device, sent once when back
await p.context().setOffline(true);await W(500);await press(/pin it to the wall/,1000);await W(3400);
await p.context().setOffline(false);await W(4600);await key('Escape');await W(1800);
// a note that goes in, waiting for Shreeraj to read it
await press(/Leave a note/,1100);await W(1800);await at('#gb-note',700);await clear();await type('Thank you for the quiet. I will come back for the stories.',50);await W(700);
await at('#gb-name',800);await clear();await type('R.K.',90);await W(800);await press(/pin it to the wall/,900);await W(4200);
await press(/back to the board/,1000);await W(3000);await mv(1146,450,1300);await W(2800);
// three notes in a few minutes: the pen rests
await p.evaluate(()=>{const n=Date.now();localStorage.setItem('otla.sent',JSON.stringify([n-120000,n-60000,n-30000]))});
await press(/Leave a note/,1100);await W(1800);await at('#gb-note',700);await type('One more thing I forgot to say',55);await W(600);await press(/pin it to the wall/,900);await W(4200);await key('Escape');await W(1800);
// an empty board (the pending note is cleared so the board is truly empty)
await p.evaluate(()=>localStorage.removeItem('otla.mine'));
await go('empty=guestbook#/guestbook');await W(2600);await mv(640,380,1200);await W(2200);await press(/Leave a note/,1200);await W(2200);await key('Escape');await W(1800);
},{hold:2500}).then(r=>console.log(JSON.stringify(r)));
