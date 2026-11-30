// Rooms: tall rough shelves (filler spines plus real books at random spots), the writing room, the guestbook wall
const FR={x:266,y:116,w:748,h:558};// shelf frame
function shelfRoom(root,kind){const out={books:[],spines:[]};seed(kind=='poetry'?101:202);
 const ps=S('svg',{width:W,height:HH,style:'position:absolute;left:0;top:0;overflow:visible;pointer-events:none'},root);out.ps=ps;
 const fd=wobRect(FR.x,FR.y,FR.w,FR.h,[1.2,1.2,1.2,1.2],40);S('path',{d:fd,fill:C.shelfBack},ps);S('path',{d:fd,fill:C.raised,'fill-opacity':.6},ps);inkPath(ps,fd,{'stroke-width':2});
 const rowH=FR.h/3;for(let r=1;r<3;r++){const y=FR.y+rowH*r;inkPath(ps,`M${FR.x} ${y} Q${FR.x+FR.w/2} ${y+jit(1.5)} ${FR.x+FR.w} ${y+jit(.6)}`,{'stroke-width':2})}
 inkPath(ps,`M${FR.x+4} ${FR.y+FR.h+3} L${FR.x+FR.w-4} ${FR.y+FR.h+3}`,{'stroke-width':1,opacity:.5});
 const real=kind=='poetry'?DATA.shelf.poetry:[];// real books land at random spots across the three shelves
 const slots=[[0,.62],[1,.14],[2,.48],[1,.8]];
 for(let r=0;r<3;r++){const base=FR.y+rowH*(r+1)-2;let x=FR.x+12;const want=real.map((b,i)=>slots[i][0]==r?[b,slots[i][1],i]:null).filter(Boolean);let wi=0;
  while(x<FR.x+FR.w-30){const isReal=wi<want.length&&x>FR.x+FR.w*want[wi][1];let w,h,el;
   if(isReal){const [[title,col0],,idx]=want[wi++];const col=REAL[title]?REAL[title].bg:col0;w=27;h=rowH-28+jit(3);el=H('button',{position:'absolute',left:x+'px',top:base-h+'px',width:w+'px',height:h+'px',transformOrigin:'50% 100%',padding:0,border:'none',background:'transparent',cursor:'pointer',outline:'none'},root);el.className='spine';el.setAttribute('aria-label',title+', one of my books, book '+(idx+1)+' of '+real.length);
    const glow=H('div',{position:'absolute',left:-60+'px',top:h-40+'px',width:w+120+'px',height:'70px',background:`radial-gradient(closest-side,${C.wash},transparent)`,opacity:0,pointerEvents:'none'},el);
    el.appendChild(REAL[title]?realSpine(w,h,REAL[title]):spineArt(w,h,col));const fr=S('svg',{class:'ring',width:w+16,height:h+16,viewBox:`-8 -8 ${w+16} ${h+16}`,style:'position:absolute;left:-8px;top:-8px;opacity:0;overflow:visible;pointer-events:none'},el);const rd=wobRect(-5,-5,w+10,h+10,[1,1,1,1],12);inkPath(fr,rd,{stroke:C.raised,'stroke-width':5,filter:''});inkPath(fr,rd,{stroke:C.ink,'stroke-width':2});
    const b={el,glow,x,y:base-h,w,h,color:col,title,idx,fr};out.books.push(b);out.spines.push(b);wireSpine(b,out)}
   else{w=15+Math.round(rnd()*9);h=rowH-34-rnd()*46;const lean=x>FR.x+FR.w-60?0:(rnd()<.06?-3:0);el=H('div',{position:'absolute',left:x+'px',top:base-h+'px',width:w+'px',height:h+'px',transformOrigin:'0 100%',transform:lean?`rotate(${lean}deg)`:'',pointerEvents:'none'},root);
    const s=S('svg',{width:w,height:h,style:'overflow:visible;position:absolute'},el);const d=wobRect(.8,.8,w-1.6,h-1.6,[.6,.7,.6,.7],30);S('path',{d,fill:C.raised},s);inkPath(s,d,{stroke:'#b9ad9c','stroke-width':1.1});
    if(rnd()<.5)inkPath(s,`M3 ${8+rnd()*6} L${w-3} ${9+rnd()*6}`,{stroke:'#c9c0b3','stroke-width':.9});out.spines.push({el,x,y:base-h,w,h})}
   x+=w+2+Math.round(rnd()*3)}}
 return out}
function wireSpine(b,room){const SIb={duration:600,easing:'cubic-bezier(0.2,0.72,0.24,1)'};const lift='translateY(-7px) scale(1.05)';
 const lab=H('div',{position:'absolute',top:b.y+b.h*.28+'px',fontFamily:'Kalam,cursive',fontSize:'18px',lineHeight:'22px',color:C.terraDeep,background:'rgba(251,247,239,.92)',padding:'3px 8px',borderRadius:'4px',whiteSpace:'nowrap',opacity:0,pointerEvents:'none',zIndex:5},b.el.parentNode,b.title);
 lab.className='spine-lab';const touch=matchMedia('(hover:none)').matches;
 if(touch){// batch 7: no hover on touch screens, so the title stays on show beside its spine (same paper tag as the hover label), wrapped to two lines
  const fz=Math.max(18,14/(APP.scale||1));Object.assign(lab.style,{whiteSpace:'normal',width:'max-content',maxWidth:Math.round(fz*7.5)+'px',fontSize:fz+'px',lineHeight:Math.round(fz*1.2)+'px'})}
 requestAnimationFrame(()=>{const lw=lab.offsetWidth;lab.style.left=(b.x+b.w+lw+16>FR.x+FR.w?b.x-lw-12:b.x+b.w+12)+'px'});b.lab=lab;
 const on=()=>{if(APP.busy||b.on)return;b.on=1;A(b.el,[{transform:getComputedStyle(b.el).transform=='none'?'none':getComputedStyle(b.el).transform},{transform:lift}],SIb);A(b.glow,[{opacity:0},{opacity:.35}],SIb);A(lab,[{opacity:0,transform:'translateY(3px)'},{opacity:1,transform:'none'}],{duration:420,easing:SIb.easing});
  APP.tint.style.background=`radial-gradient(ellipse at ${b.x+APP.ox}px ${b.y+b.h/2+APP.oy}px,${b.color}22,${b.color}0d 45%,transparent 80%)`;A(APP.tint,[{opacity:getComputedStyle(APP.tint).opacity},{opacity:1}],{duration:700})};
 const off=()=>{if(!b.on||APP.busy)return;b.on=0;A(b.el,[{transform:lift},{transform:'none'}],{duration:500,easing:SIb.easing});A(b.glow,[{opacity:.35},{opacity:0}],{duration:500});A(lab,[{opacity:1},{opacity:0}],{duration:300});A(APP.tint,[{opacity:getComputedStyle(APP.tint).opacity},{opacity:0}],{duration:700})};
 b.el.addEventListener('pointerenter',()=>{on();prewarm(b)});b.el.addEventListener('pointerleave',()=>{off();prewarmLeave(b)});
 b.el.addEventListener('focus',()=>{if(document.body.classList.contains('kbd')){b.fr.style.opacity=1;on()}});b.el.addEventListener('blur',()=>{b.fr.style.opacity=0;off()});
 b.el.addEventListener('click',()=>openBook(b,room))}
function storyRoom(root){const out=shelfRoom(root,'stories');
 // still being written: a pinned card on the middle shelf (07-07 v2)
 const CR={x:420,y:FR.y+FR.h/3+24,w:440,h:136};out.spines=out.spines.filter(sp=>{const hit=sp.x<CR.x+CR.w+14&&sp.x+sp.w>CR.x-14&&sp.y<CR.y+CR.h&&sp.y+sp.h>CR.y;if(hit)sp.el.remove();return !hit});
 const card=H('div',{position:'absolute',left:CR.x+'px',top:CR.y+'px',width:'440px',height:'136px',zIndex:3},root);const s=S('svg',{width:440,height:136,style:'position:absolute;overflow:visible'},card);seed(55);const d=wobRect(0,0,440,136,[1.2,1.2,1.2,1.2],18);S('path',{d,fill:C.raised},s);washPath(s,d,C.wash,.28);inkPath(s,d);washPath(s,'M214 2 Q220 -4 226 2 Q228 9 220 11 Q212 9 214 2Z',C.terra,.85);
 H('div',{position:'absolute',left:'22px',top:'16px',right:'20px',fontFamily:"'EB Garamond',serif",fontWeight:'500',filter:'url(#trough)',fontSize:'26px',color:C.ink},card,'the stories are still being written.');
 H('div',{position:'absolute',left:'22px',top:'60px',right:'22px',fontFamily:'Kalam,cursive',fontSize:'14.5px',lineHeight:'22px',color:C.inkSoft},card,'Story books will land on these shelves as they are finished. The poetry shelf is full in the meantime.');
 return out}
function wallRoom(root){const out={cards:[]};const BX=200,BY=118,BW=840,BH=540;seed(303);
 const ps=S('svg',{width:W,height:HH,style:'position:absolute;left:0;top:0;overflow:visible;pointer-events:none'},root);out.ps=ps;
 const d=wobRect(BX,BY,BW,BH,[1.4,1.4,1.4,1.4],40);S('path',{d,fill:C.shelfBack},ps);washPath(ps,d,C.mitti,.42);inkPath(ps,d,{'stroke-width':2});inkPath(ps,wobRect(BX+10,BY+10,BW-20,BH-20,[1,1,1,1],40),{'stroke-width':1,opacity:.5});
 const pieces=Q.get('empty')=='writing'?[]:DATA.pieces;
 if(!pieces.length){emptyWall(root,'the wall is bare for now.','pieces are pinned here as they are written. the shelves next door are full.');return out}
 // a real pinboard: every piece, in loose staggered rows that overlap, each at its own angle; titles stay clear of the overlaps
 const rows=[];{let i=0;const per=[7,7,7,7,7];per.forEach(n=>{rows.push(pieces.slice(i,i+n));i+=n});if(i<pieces.length)rows[rows.length-1]=rows[rows.length-1].concat(pieces.slice(i))}
 let zi=1;rows.forEach((row,r)=>{const n=row.length,w=112,h=118,x0=BX+16+(r%2?22:0),x1=BX+BW-16-w-(r%2?0:22),step=n>1?(x1-x0)/(n-1):0;
  row.forEach((p,j)=>{const i=pieces.indexOf(p);const x=Math.round(x0+j*step+jit(12)),y=Math.round(BY+12+r*98+jit(7)),rot=jit(6.5),z=zi++;
  const c=H('button',{position:'absolute',left:x+'px',top:y+'px',width:w+'px',height:h+'px',padding:0,border:'none',background:'transparent',cursor:'pointer',outline:'none',transform:`rotate(${rot}deg)`,transformOrigin:'50% 8px',zIndex:z},root);c.className='ctl card';c.style.position='absolute';
  ring(c,w,h,400+i);const s=S('svg',{width:w,height:h,style:'position:absolute;left:0;top:0;overflow:visible'},c);seed(410+i);const cd=wobRect(0,0,w,h,[1,1,1,1],18);
  const tint=[C.raised,C.raised,C.parchLight||C.raised,'#f6ead2','#f3e3cf'][i%5];
  S('path',{d:cd,fill:tint},s);washPath(s,wobRect(-4,-4,w+8,h+8,[3,3,3,3],14),C.wash,.55,{class:'wash'});S('path',{d:cd,fill:tint,'fill-opacity':.55},s);inkPath(s,cd,{'stroke-width':1.3});
  S('path',{d:`M2 ${h+1} Q${w/2} ${h+5} ${w-2} ${h+1}`,fill:'none',stroke:'rgba(46,42,38,.18)','stroke-width':3},s);
  if(p.k!='essay')for(let k=0;k<2;k++)inkPath(s,scrib(12,88+k*13,(k==1?.45:.8)*(w-26),1.3,7),{stroke:C.inkSoft,'stroke-width':.9});
  const px=Math.round(w*(.28+rnd()*.44));
  if(rnd()<.3){const tp=S('rect',{x:px-17,y:-6,width:34,height:12,fill:'rgba(233,201,120,.62)',transform:`rotate(${jit(9)} ${px} 0)`},s)}
  else{S('circle',{cx:px,cy:7,r:4.4,fill:rnd()<.8?C.terra:C.lamp},s);S('circle',{cx:px-1.3,cy:5.7,r:1.3,fill:'#fff',opacity:.45},s)}
  H('div',{position:'absolute',left:'11px',top:'15px',width:w-24+'px',fontFamily:"'EB Garamond',serif",fontWeight:'600',fontSize:'10.5px',letterSpacing:'.16em',color:C.gold},c,p.k);
  H('div',{position:'absolute',left:'11px',top:'31px',width:w-24+'px',maxHeight:'40px',overflow:'hidden',display:'-webkit-box',webkitLineClamp:'2',webkitBoxOrient:'vertical',fontFamily:'Kalam,cursive',fontSize:(p.t.length>30?'13px':p.t.length>22?'14px':'15px'),lineHeight:'20px',color:C.ink},c,p.t);{const g=pieceGist(p.t);if(g)H('span',{},c,', '+g).className='sr'}if(p.k=='essay')H('div',{position:'absolute',left:'11px',top:'74px',fontFamily:'Kalam,cursive',fontSize:'12px',lineHeight:'16px',color:C.inkSoft},c,'on substack'); // audit con-003: essays carry on at substack; sits above the next row's overlap, read after the title
  const lifted=`rotate(${rot*.4}deg) translateY(-6px) scale(1.04)`;
  c.addEventListener('pointerenter',()=>{if(APP.busy)return;c.style.zIndex=200;A(c,[{transform:`rotate(${rot}deg)`},{transform:lifted}],{duration:420,easing:'cubic-bezier(.2,.72,.24,1)'})});
  c.addEventListener('pointerleave',()=>{if(APP.busy)return;A(c,[{transform:lifted},{transform:`rotate(${rot}deg)`}],{duration:420,easing:'cubic-bezier(.2,.72,.24,1)'}).then(()=>{if(!c.matches(':hover'))c.style.zIndex=z})});
  c.addEventListener('focus',()=>c.style.zIndex=200);c.addEventListener('blur',()=>c.style.zIndex=z);
  c.addEventListener('click',()=>openPiece(p,c));out.cards.push(c)})});rove(out.cards,'arrow keys move between the pieces');
 const all=H('button',{position:'absolute',left:'1064px',top:'122px',pointerEvents:'auto'},root,'see all '+pieces.length);all.className='lnk hand seeall';all.style.fontSize='19px';all.style.fontFamily='Kalam,cursive';all.addEventListener('click',()=>openAllPieces());
 return out}
function emptyWall(root,head,line){const card=H('div',{position:'absolute',left:'440px',top:'300px',width:'400px',height:'130px'},root);const s=S('svg',{width:400,height:130,style:'position:absolute;overflow:visible'},card);seed(56);const d=wobRect(0,0,400,130,[1.2,1.2,1.2,1.2],18);S('path',{d,fill:C.raised},s);washPath(s,d,C.wash,.28);inkPath(s,d);
 H('div',{position:'absolute',left:'24px',top:'18px',right:'20px',fontFamily:"'EB Garamond',serif",fontWeight:'500',filter:'url(#trough)',fontSize:'27px',color:C.ink},card,head);H('div',{position:'absolute',left:'24px',top:'62px',right:'24px',fontFamily:'Kalam,cursive',fontSize:'14px',lineHeight:'21px',color:C.inkSoft},card,line)}
// room loop: Gallery Walk sideways, infinite
const ROOMFN=[r=>shelfRoom(r,'poetry'),storyRoom,wallRoom,r=>guestRoom(r)];
function renderRoom(i){const root=H('div',{position:'absolute',left:0,top:0,width:W+'px',height:HH+'px'},APP.layers.room);root.dataset.room=ROOMS[i].id;
 if(!navigator.onLine&&!APP.visited.has(i)){offlineRoom(root,i);return {root}}
 APP.visited.add(i);try{return Object.assign(ROOMFN[i](root)||{},{root})}catch(e){console.error(e);root.innerHTML='';flicker(root);return {root}}}
let walking=null,queued=null;
async function goRoom(i,dir,quiet){if(APP.view!='room')return;if(walking){queued=[i,dir,quiet];return}i=(i+4)%4;if(i==APP.room&&APP.cur)return;liveSay('now in the '+ROOMS[i].name.toLowerCase());if(ROOMS[i].id=='writing')setTimeout(loadTrinkets,1200);
 dir=dir||(((i-APP.room+4)%4)<=2?1:-1);const old=APP.cur;APP.room=i;if(quiet)navRep('#/'+ROOMS[i].id);else navPush('#/'+ROOMS[i].id);if(!quiet)pageview();
 const nw=renderRoom(i);APP.cur=nw;setChrome(i,!!old);
 if(old&&!RM){walking=1;const o={duration:900,easing:'cubic-bezier(.45,.05,.3,1)'};A(APP.tint,[{opacity:getComputedStyle(APP.tint).opacity},{opacity:0}],{duration:400});
  await Promise.all([A(old.root,[{transform:'none',opacity:1},{transform:`translateX(${-dir*W*.6}px)`,opacity:0}],o),A(nw.root,[{transform:`translateX(${dir*W*.6}px)`,opacity:0},{transform:'none',opacity:1}],o)]);
  old.root.remove();nw.root.getAnimations().forEach(a=>a.cancel());walking=null;if(queued){const q=queued;queued=null;goRoom(...q)}}
 else if(old)old.root.remove()}
const walk=dir=>goRoom(APP.room+dir,dir);
// Index drawer (07-25): rooms, works, privacy, say hello. Esc or Close returns focus to the Index button
function openIndex(){if(APP.indexOpen)return;APP.indexOpen=true;const L=APP.layers.over;L.style.pointerEvents='auto';
 const dim=bleed(H('div',{position:'absolute',inset:0,background:'rgba(233,224,206,.55)'},L));
 const dr=H('div',{position:'absolute',left:'0px',top:0,width:'400px',height:HH+'px'},L);dr.setAttribute('role','dialog');dr.setAttribute('aria-label','index');const relT=trapFocus(dr);
 const s=S('svg',{width:400,height:HH,style:'position:absolute;overflow:visible'},dr);seed(501);const d=wobRect(-6,-4,406,HH+8,[1,3,1,1],18);S('path',{d,fill:C.raised},s);washPath(s,d,C.wash,.12);inkPath(s,d,{'stroke-width':1.6});
 // wide screens: the drawer docks to the viewport's left edge and runs full height (contents sit at its top, as on 16:10)
 {const ext=()=>{if(!dr.isConnected)return false;if(!APP.ox&&!APP.oy&&!dr._x)return;dr._x=1;const h=APP.Hx;dr.style.left=-APP.ox+'px';dr.style.top=-APP.oy+'px';dr.style.height=h+'px';
  s.setAttribute('height',h);[...s.querySelectorAll('path')].forEach(p=>p.remove());seed(501);const d2=wobRect(-6,-4,406,h+8,[1,3,1,1],18);S('path',{d:d2,fill:C.raised},s);washPath(s,d2,C.wash,.12);inkPath(s,d2,{'stroke-width':1.6});};ext();APP.fits.add(ext)}
 H('div',{position:'absolute',left:'118px',top:'30px',fontFamily:"'EB Garamond',serif",fontWeight:'500',filter:'url(#trough)',fontSize:'40px',color:C.gold},dr,'index');
 const close={b:H('button',{position:'absolute',left:'40px',top:'44px'},dr,'close')};close.b.className='lnk';close.b.style.fontSize='17px';close.b.setAttribute('aria-label','close');
 let y=118;const item=(t,f,sz=17)=>{const b=H('button',{position:'absolute',left:'40px',top:y+'px'},dr,t);b.className='lnk';b.style.fontSize=sz+'px';b.style.fontFamily="'EB Garamond',serif";b.addEventListener('click',f);y+=sz+22;return b};
 const first=item('poetry shelf',()=>{shut();goRoom(0)},21);item('story shelf',()=>{shut();goRoom(1)},21);item('writing room',()=>{shut();goRoom(2)},21);item('guestbook',()=>{shut();goRoom(3)},21);let going=false;
 y+=10;H('div',{position:'absolute',left:'40px',top:y+'px',fontFamily:"'EB Garamond',serif",fontWeight:'600',fontSize:'17px',letterSpacing:'.12em',color:C.inkFaint},dr,'top works');y+=30; // hand-picked, in order
 DATA.topWorks.list.slice(0,5).forEach(w=>item(w.t.toLowerCase(),async()=>{if(going)return;going=true;await shut();await openWork(w)},17));
 y+=14;item('about',async()=>{if(going)return;going=true;await shut();navPush('#/about');route()},15);
 // audit phase a: resume and portfolio one click from every room (plain links, same look and rhythm as the items)
 {const link=(t,u,ext)=>{const a=H('a',{position:'absolute',left:'40px',top:y+'px'},dr,t);a.href=u;a.className='lnk';a.style.fontSize='15px';a.style.fontFamily="'EB Garamond',serif";if(ext){a.target='_blank';a.rel='noopener me'}y+=15+22;return a};link('resume','/resume');link('portfolio','https://shreerajnarwade.com/',1)}
 item('privacy',async()=>{if(going)return;going=true;await shut();navPush('#/privacy');route()},15);item('say hello',async()=>{if(going)return;going=true;await shut();openHello()},15);
 if(!RM){A(dr,[{transform:'translateX(-420px)'},{transform:'none'}],{duration:620,easing:'cubic-bezier(.2,.72,.24,1)'});A(dim,[{opacity:0},{opacity:1}],{duration:500})}
 setTimeout(()=>first.focus({preventScroll:true}),RM?0:300);
 const key=e=>{if(e.key=='Escape'){e.stopPropagation();shut()}};document.addEventListener('keydown',key,true);dim.addEventListener('click',()=>shut());close.b.addEventListener('click',()=>shut());
 async function shut(){relT(false);document.removeEventListener('keydown',key,true);if(!RM){A(dim,[{opacity:1},{opacity:0}],{duration:400});await A(dr,[{transform:'none'},{transform:'translateX(-420px)'}],{duration:480,easing:'cubic-bezier(.45,.05,.3,1)'})}dim.remove();dr.remove();if(!L.children.length)L.style.pointerEvents='none';APP.indexOpen=false;APP.chrome.index.focus({preventScroll:true})}}

// TOP WORKS: walk to the work's room, then open that exact book or piece there
async function openWork(w){const until=async f=>{for(let k=0;k<80&&!f();k++)await sleep(50)};
 if(APP.view!='room')return;if(APP.room!=w.room){goRoom(w.room)}await until(()=>!walking&&APP.room==w.room&&APP.cur&&!APP.busy);await sleep(60);
 if(w.room==0){const b=(APP.cur.books||[]).find(b=>b.title==w.t);if(b)return openBook(b,APP.cur)}
 const p=DATA.pieces.find(p=>p.t.toLowerCase()==w.t.toLowerCase());if(!p)return;const i=DATA.pieces.indexOf(p);const card=(APP.cur.cards||[])[i]||null;openPiece(p,card&&card.isConnected?card:null)}
