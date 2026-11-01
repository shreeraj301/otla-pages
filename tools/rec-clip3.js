const {record}=require('./recorder');
record('clip3','welcome=0&rec=1#/writing',async({p,mv,click,key,W})=>{
const tb=i=>p.evaluate(i=>{const t=document.querySelectorAll('.trk')[i];if(!t)return null;const r=t.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},i);
const knot=()=>p.evaluate(()=>{const r=document.querySelector('.knot').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
const wheel=async(n,d=30)=>{for(let k=0;k<n;k++){await p.mouse.wheel(0,d);await W(22)}};
const wheelTo=async i=>{for(let g=0;g<60;g++){const c=await tb(i);if(!c||c[1]<520)return c;await wheel(4)}};
const hoverT=async(i,ms=2400)=>{const c=await tb(i);if(!c)return;await mv(c[0]+4,c[1]+6,900);await W(ms);await mv(c[0]-150,c[1]+40,800);await W(700)};
const back=async()=>{await mv(130,150,1200);await mv(86,64,700);await W(1900);await click(86,64,120);await W(2600)};
const drag=async(dy,ms)=>{const k=await knot();await mv(k[0],k[1],1000);await W(350);await p.mouse.down();const t0=Date.now();for(;;){let t=Math.min(1,(Date.now()-t0)/ms);const e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;await p.mouse.move(k[0]+Math.sin(t*3)*2,k[1]+dy*e);if(t>=1)break;await W(8)}await W(200);await p.mouse.up();await mv(k[0]+60,k[1]+dy+20,500)};
await W(1200);
// flower marks with their tilt
await mv(620,748,1300);await W(1100);await mv(470,600,900);await W(300);
// open a pinned piece into the C5 parchment
await mv(327,495,900);await W(1500);await click(327,495,150);await W(3600);
// wheel
await mv(600,430,800);await W(500);
await wheelTo(0);await W(1800);await hoverT(0);
await mv(600,430,700);await wheelTo(1);await W(1600);await hoverT(1,2600);
// drag the margin thread
await drag(170,1600);await W(1900);
const c2=await tb(2);if(c2&&c2[1]<700)await hoverT(2,2200);
// click the thread to jump
await mv(974,690,1100);await W(500);await click(974,690,150);await W(2200);
for(const i of [3,4,5]){const c=await tb(i);if(c&&c[1]>120&&c[1]<720)await hoverT(i,2000)}
await click(974,260,1100);await W(2200);
// keyboard
await mv(1110,520,900);await W(400);
await key('PageDown');await W(1500);await key('ArrowDown');await W(500);await key('ArrowDown');await W(500);await key('ArrowDown');await W(1200);
await key('PageUp');await W(1500);await key(' ');await W(1800);
// B5 back tab, back to the wall
await back();
// see all: pieces open on top of the list, Back returns to the list
const row=t=>p.evaluate(t=>{const e=[...document.querySelectorAll('.lnkrow')].find(b=>b.textContent.includes(t));if(!e)return null;const r=e.lastChild.getBoundingClientRect();return [r.x+Math.min(60,r.width/2),r.y+r.height/2]},t);
const toEnd=async()=>{for(let g=0;g<400;g++){const d=await p.evaluate(()=>{const s=APP.pieceApi&&APP.pieceApi.sc;return s?s.scrollHeight-s.clientHeight-s.scrollTop:0});if(d<4)return;await wheel(4)}};
await mv(1104,140,1300);await W(1300);await click(1104,140,120);await W(2200);
{const c=await row('Being Understood');await mv(560,340,1000);await W(500);await mv(c[0],c[1],1100);await W(1200);await click(c[0],c[1],120);await W(3600)}
// the understood essay with its own four trinkets
await mv(600,430,800);
for(const i of [0,1,2,3]){await wheelTo(i);await W(1700);await hoverT(i,i%2?2000:2600);await mv(600,430,600)}
// the end of the essay: its own Substack and Medium posts
await toEnd();await W(1200);{const l=await p.evaluate(()=>{const e=[...document.querySelectorAll('a.lnk')].find(a=>a.textContent=='Substack');if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});if(l){await mv(l[0],l[1],1000);await W(1600);await mv(l[0]+90,l[1],600);await W(1600)}}
await mv(1110,520,800);await key('PageUp');await W(1400);await key('ArrowDown');await W(400);await key('ArrowDown');await W(1200);
await back();await W(800);
// a poem from the list: no other places listed at its end
{const c=await row('three feet away');await mv(c[0],c[1],1200);await W(1100);await click(c[0],c[1],120);await W(3600)}
await mv(600,430,800);await toEnd();await W(2200);
await back();await W(800);
// Back on the list returns to the wall
await back();
await mv(640,600,1000);
},{hold:4000});
