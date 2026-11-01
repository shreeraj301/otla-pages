const {record}=require('./recorder');
record('clip2-v2','welcome=0&rec=1#/poetry',async({p,mv,click,key,W})=>{
await W(1000);
await mv(560,430,1200);await mv(385,408,700);await W(1500);await click(385,408,200);await W(4200);
// click outside the book closes it
await mv(1150,690,1300);await W(700);await click(1150,690,100);await W(3800);
// reopen, clicks on the pages
await mv(385,408,1300);await W(1100);await click(385,408,150);await W(4200);
await click(830,400,1100);await W(1900);await click(840,430,300);await W(1900);
await click(450,400,1100);await W(1900);
// slow drag, the curl follows the pointer
await mv(900,540,1200);await W(1100);await p.mouse.down();await W(200);
await mv(760,520,1100);await W(500);await mv(600,500,1300);await W(700);await mv(420,470,1200);await W(300);await p.mouse.up();await W(2000);
// a drag released early springs back
await mv(905,500,1300);await W(900);await p.mouse.down();await W(200);await mv(800,490,900);await W(900);await p.mouse.up();await W(1800);
// a quick flick
await mv(890,460,700);await W(800);await p.mouse.down();await W(120);await mv(690,450,130);await p.mouse.up();await W(2200);
// drag the left page back
await mv(400,480,1300);await W(900);await p.mouse.down();await W(200);await mv(620,470,1200);await mv(900,450,900);await p.mouse.up();await W(2200);
// arrow keys still turn, Esc closes
await mv(1100,600,900);await key('ArrowRight');await W(1800);await key('ArrowLeft');await W(1800);await key('Escape');await W(3600);
// the cross still closes
await mv(767,222,1300);await W(1000);await click(767,222,150);await W(4200);
await mv(985,140,1100);await mv(992,102,500);await W(1300);await click(992,102,100);await W(3200);
},{hold:4000});
