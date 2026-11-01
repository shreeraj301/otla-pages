// Deterministic snapshots: Chrome virtual time + seeded Math.random. usage: node snap.js outDir
const {chromium}=require('/workspace/mo/node_modules/playwright');const fs=require('fs');
const OUT=process.argv[2];fs.mkdirSync(OUT,{recursive:true});
const BASE='http://localhost:47613/index.html?';
const S=[ // [name,query,vw,vh,touch,steps]; step: ['t',ms] advance, ['m',x,y] move, ['c',x,y] click, ['k',key], ['s',label] shot, ['w',dy] wheel, ['d',x1,y1,x2,y2,n] drag, ['e',js] eval, ['tap',x,y]
 ['welcome','#/poetry',1280,800,0,[['s','0'],['t',600],['s','600'],['t',1500],['s','2100'],['t',3000],['s','5100']]],
 ['poetry','welcome=0#/poetry',1280,800,0,[['t',1500],['s','rest'],['m',385,408],['t',200],['s','hover200'],['t',600],['s','hover800']]],
 ['book','welcome=0#/poetry',1280,800,0,[['t',1500],['c',385,408],['t',300],['s','open300'],['t',900],['s','open1200'],['t',3000],['s','open'],['c',830,400],['t',250],['s','turn250'],['t',500],['s','turn750'],['t',1500],['s','turned'],
   ['d',900,540,600,500,12,'hold'],['t',16],['s','drag-mid'],['d',600,500,420,470,8],['t',200],['s','drag-rel200'],['t',1500],['s','drag-done'],['k','Escape'],['t',400],['s','close400'],['t',3000],['s','closed']]],
 ['diya','welcome=0#/poetry',1280,800,0,[['t',1500],['m',1222,74],['t',300],['s','hover'],['c',1222,74],['t',200],['s','off200'],['t',500],['s','off700'],['t',1000],['s','off1700'],['t',2000],['s','off3700'],['c',1222,74],['t',150],['s','on150'],['t',400],['s','on550'],['t',1500],['s','on2050']]],
 ['index','welcome=0#/poetry',1280,800,0,[['t',1500],['c',80,48],['t',300],['s','open300'],['t',1500],['s','open'],['m',110,176],['t',400],['s','hover']]],
 ['rooms','welcome=0#/poetry',1280,800,0,[['t',1500],['k','ArrowRight'],['t',400],['s','walk400'],['t',2500],['s','stories'],['k','ArrowRight'],['t',3000],['s','writing'],['m',620,748],['t',500],['s','marks'],['k','ArrowRight'],['t',3000],['s','guestbook']]],
 ['reader','welcome=0#/writing',1280,800,0,[['t',1500],['c',327,495],['t',500],['s','open500'],['t',3000],['s','open'],['m',600,430],['w',600],['t',1200],['s','scroll600'],['w',900],['t',2500],['s','scroll1500'],['m',86,64],['t',500],['s','backhover'],['c',86,64],['t',3000],['s','back']]],
 ['seeall','welcome=0#/writing',1280,800,0,[['t',1500],['e','openAllPieces()'],['t',1500],['s','list'],['e',"[...document.querySelectorAll('.lnkrow')].find(b=>b.textContent.includes('Understood')).click()"],['t',3500],['s','essay'],['e',"APP.pieceApi.sc.scrollTop=1e6"],['t',1500],['s','essay-end'],['k','Escape'],['t',1500],['s','list-again']]],
 ['guestbook','welcome=0#/guestbook',1280,800,0,[['t',1500],['s','wall'],['c',553,395],['t',2500],['s','note'],['k','Escape'],['t',1500],['c',1128,210],['t',1600],['s','form']]],
 ['music','welcome=0#/poetry',1280,800,0,[['t',1500],['c',990,723],['t',4000],['s','fail']]],
 ['notfound','welcome=0#/nowhere',1280,800,0,[['t',3000],['s','a']]],
 ['flicker','welcome=0&fail=1#/poetry',1280,800,0,[['t',3000],['s','a']]],
 ['taken','welcome=0&taken=1#/poetry',1280,800,0,[['t',1500],['c',385,408],['t',3000],['s','a']]],
 ['slow','welcome=0&slow=1#/poetry',1280,800,0,[['t',1500],['s','a']]],
 ['emptygb','welcome=0&empty=guestbook#/guestbook',1280,800,0,[['t',3000],['s','a']]],
 ['privacy','welcome=0#/privacy',1280,800,0,[['t',3000],['s','a']]],
 ['admin','welcome=0#/admin',1280,800,0,[['t',3000],['s','a']]],
 ['tablet','welcome=0#/poetry',1180,820,1,[['t',1500],['s','rest'],['tap',385,408],['t',3500],['s','book'],['tap',1150,690],['t',3500],['sw',900,150,450,160],['t',3500],['s','swiped']]],
 ['plain','welcome=0#/poetry',820,1180,1,[['t',2000],['s','a']]],
];
const only=process.argv[3];
(async()=>{const b=await chromium.launch({args:['--force-device-scale-factor=1']});
for(const [name,q,vw,vh,touch,steps] of S){if(only&&name!=only)continue;
 const ctx=await b.newContext({viewport:{width:vw,height:vh},hasTouch:!!touch});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{
  // drive every Web Animation and CSS transition from virtual time
  const st=new WeakMap();const drive=()=>{const now=performance.now();for(const a of document.getAnimations()){if(!st.has(a)){st.set(a,now-(a.currentTime||0));a.pause()}const t=now-st.get(a);const e=a.effect&&a.effect.getComputedTiming().endTime;if(e!=null&&isFinite(e)&&t>=e){a.finish()}else a.currentTime=t}requestAnimationFrame(drive)};requestAnimationFrame(drive);
  const oa=Element.prototype.animate;Element.prototype.animate=function(...x){const a=oa.apply(this,x);st.set(a,performance.now());a.pause();a.currentTime=0;return a};
  let s=12345;Math.random=()=>{s=(s*1103515245+12345)%2147483648;return s/2147483648}});
 const c=await ctx.newCDPSession(p);
 const adv=ms=>new Promise(r=>{const to=setTimeout(()=>{console.log(name,'adv timeout');r()},15000);c.once('Emulation.virtualTimeBudgetExpired',()=>{clearTimeout(to);r()});c.send('Emulation.setVirtualTimePolicy',{policy:'pauseIfNetworkFetchesPending',budget:ms})});
 const M=async(type,x,y)=>{const pr=c.send('Input.dispatchMouseEvent',{type,x,y,button:type=='mouseMoved'?'none':'left',buttons:type=='mouseReleased'?0:(type=='mousePressed'||down?1:0),clickCount:type=='mouseMoved'?0:1});await adv(16);await pr};let down=0;
 await c.send('Emulation.setVirtualTimePolicy',{policy:'pause',initialVirtualTime:1700000000});
 p.goto(BASE+q).catch(()=>{});await adv(800);
 const sc=Math.min(vw/1280,vh/800),ox=(vw-1280*sc)/2,oy=(vh-800*sc)/2,V=(x,y)=>[x*sc+ox,y*sc+oy];
 const T=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y])=>{const v=V(x,y);return {x:v[0],y:v[1],id:0}})});
 for(const s of steps){const [k,a,b2,c2,d,n]=s;
  if(k=='t')await adv(a);
  else if(k=='s'){await c.send('Emulation.setVirtualTimePolicy',{policy:'pause'});await p.screenshot({path:`${OUT}/${name}-${a}.png`,animations:'allow',caret:'initial'})}
  else if(k=='m'){const v=V(a,b2);await M('mouseMoved',...v)}
  else if(k=='c'){const v=V(a,b2);await M('mouseMoved',...v);down=1;await M('mousePressed',...v);await adv(84);down=0;await M('mouseReleased',...v)}
  else if(k=='k'){const pr=p.keyboard.press(a);await adv(16);await pr}
  else if(k=='w'){for(let i=0;i<a/30;i++){const pr=c.send('Input.dispatchMouseEvent',{type:'mouseWheel',x:640,y:430,deltaX:0,deltaY:30});await adv(16);await pr}}
  else if(k=='d'){const v=V(a,b2),w=V(c2,d);if(!down){await M('mouseMoved',...v);down=1;await M('mousePressed',...v)}for(let i=1;i<=n;i++)await M('mouseMoved',v[0]+(w[0]-v[0])*i/n,v[1]+(w[1]-v[1])*i/n);if(s[6]!=='hold'){down=0;await M('mouseReleased',...w)}}
  else if(k=='e'){const pr=p.evaluate(a);await adv(16);await pr}
  else if(k=='tap'){let pr=T('touchStart',[[a,b2]]);await adv(100);await pr;pr=T('touchEnd',[]);await adv(16);await pr}
  else if(k=='sw'){let pr=T('touchStart',[[a,b2]]);await adv(16);await pr;for(let i=1;i<=10;i++){pr=T('touchMove',[[a+(c2-a)*i/10,b2+(d-b2)*i/10]]);await adv(16);await pr}pr=T('touchEnd',[]);await adv(16);await pr}}
 if(errs.length)console.log(name,'ERR',errs);await ctx.close()}
await b.close();console.log('done')})();
