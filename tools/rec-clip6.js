const {record}=require('./recorder');
// clip 6: keyboard only, then reduced motion
record('clip6','welcome=0&rec=1#/poetry',async({p,mv,key,W,stash})=>{
const act=()=>p.evaluate(()=>{const e=document.activeElement;return (e.getAttribute('aria-label')||e.textContent||'').trim()});
const tabTo=async(re,{shift=false,gap=650,max=40}={})=>{for(let i=0;i<max;i++){await key(shift?'Shift+Tab':'Tab');await W(gap);if(re.test(await act()))return true}console.error('tabTo miss',re);return false};
const go=async q=>{await stash();await p.goto('http://localhost:47613/index.html?'+q);await p.waitForFunction(()=>window.__ready,null,{timeout:8000}).catch(()=>{});await W(1200)};
await mv(1180,770,10);await W(1500);
// first Tab: the skip link shows, then Tab moves on into the shelf
await key('Tab');await W(1800);
// focus rings walk the shelf
await tabTo(/Universe/,{gap:900});await W(400);await tabTo(/Window Seat/,{gap:900});await tabTo(/Two Time/,{gap:900});await tabTo(/Learning/,{gap:900});
// open a book with Enter, turn with arrows, Esc closes
await tabTo(/Window Seat/,{shift:true,gap:700});await W(600);await key('Enter');await W(4200);
await key('ArrowRight');await W(1800);await key('ArrowRight');await W(1800);await key('ArrowLeft');await W(1800);await key('Escape');await W(3600);
// Index with the keyboard
await tabTo(/^Index$/);await W(500);await key('Enter');await W(1800);
// tab wraps inside the Index: last item back to the first
for(let i=0;i<13;i++){await key('Tab');await W(560)}await key('Shift+Tab');await W(800);await key('Shift+Tab');await W(800);await key('Escape');await W(1800);
// rooms: arrow keys and the Next room button
await tabTo(/Next room/);await W(500);await key('Enter');await W(3200);await key('ArrowRight');await W(3200);
// writing room: open a piece, read with keys, Esc back
await tabTo(/^three feet away/,{gap:500});await W(600);await key('Enter');await W(3800);console.error('R:',await act());
await key('PageDown');await W(1500);await key('ArrowDown');await W(500);await key('ArrowDown');await W(900);await key('Space');await W(1600);await key('PageUp');await W(1400);
// focus trap: Tab cycles text, progress, Back and wraps; never leaves the reader
for(let i=0;i<5;i++){await key('Tab');await W(800)}await key('Shift+Tab');await W(800);await key('Shift+Tab');await W(800);
await tabTo(/^Back$/,{max:3});await W(900);await key('Enter');await W(2800);
// see all 33: open on top of the list, Esc returns to the list, Esc again to the wall
await tabTo(/see all/);await W(500);await key('Enter');await W(2000);
for(let i=0;i<4;i++){await key('Tab');await W(650)}await key('Enter');await W(3600);await key('PageDown');await W(1400);await key('Escape');await W(2000);await key('Tab');await W(700);await key('Escape');await W(2400);
// guestbook: read a note, open the form, type, Esc
await key('ArrowRight');await W(3200);
await tabTo(/Note from Tanvi/,{gap:500});await W(500);await key('Enter');await W(3200);await key('Escape');await W(1800);
await tabTo(/Leave a note/);await W(500);await key('Enter');await W(1800);
for(const ch of 'Asha')  {await p.keyboard.type(ch);await W(110)}await key('Tab');await W(600);
for(const ch of 'Found my way here with only the keyboard.'){await p.keyboard.type(ch);await W(55)}await W(700);await key('Escape');await W(2200);
// diya with the keyboard
await tabTo(/^Sound$/,{gap:450});await W(900);await key('Enter');await W(3800);await key('Enter');await W(2800);
// reduced motion: the same moves, as soft fades
await go('welcome=0&rec=1&rm=1#/poetry');await W(800);
await tabTo(/Window Seat/,{gap:700});await W(500);await key('Enter');await W(2200);await key('ArrowRight');await W(1500);await key('ArrowRight');await W(1500);await key('Escape');await W(2000);
await key('ArrowRight');await W(1800);await key('ArrowRight');await W(1800);
await tabTo(/./,{max:1});await W(400);await tabTo(/./,{max:1});await W(400);await key('Enter');await W(2200);await key('PageDown');await W(1400);await key('Escape');await W(2000);
},{hold:3000});
