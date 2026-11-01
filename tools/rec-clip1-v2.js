const {record}=require('./recorder');
record('clip1-v2','welcome=0&rec=1#/poetry',async({p,mv,click,key,W})=>{
await W(1400);
await mv(767,222,1300);await W(1500);
await mv(560,300,650);await mv(385,408,650);await W(1300);
await mv(654,592,1000);await W(1300);
await mv(887,408,900);await W(1300);
await click(1241,401,1000);await W(2000);
await click(1241,401,400);await W(1700);await mv(640,330,900);await W(1100);
await click(1241,401,1000);await W(2000);
await mv(1110,300,900);await W(1500);await mv(1241,401,700);await W(200);await click(1241,401,100);await W(2000);
await mv(620,747,1300);await W(500);await click(658,747,450);await W(1900);
await click(696,747,500);await W(1900);
await click(620,747,600);await W(1900);
await click(37,401,1300);await W(2000);
await click(581,747,1100);await W(1800);
await click(1140,300,900);await W(500);await mv(1150,520,600);await W(300);
for(let i=0;i<7;i++){await key('Tab');await W(i<4?1000:850)}
await key('Enter');await W(2000);await key('ArrowLeft');await W(2000);
await mv(1234,34,1300);await W(1800);await click(1234,34,150);await W(3800);await mv(1180,150,600);await W(900);await mv(1233,35,600);await W(900);await click(1233,35,100);await W(2600);await mv(1010,160,700);await W(600);
await mv(80,48,1500);await W(1000);await click(80,48,200);await W(1300);
await mv(110,134,700);await W(500);await mv(110,176,450);await W(450);await mv(110,220,450);await W(450);await mv(110,263,450);await W(600);await mv(140,340,500);await W(700);await mv(140,380,400);await W(700);
await mv(110,220,400);await W(500);await click(108,220,150);
},{hold:4000});
