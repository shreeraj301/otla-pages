// Router and start
async function route(){if(NAV.skip){NAV.skip--;seoSync();pageview();return}
 if(window.OTLA404)return;
 const [id0,slug,spread]=routeParts();const id=id0||'poetry';
 // the url only moved within what is already open (a page turn): nothing to do
 if(APP.bookApi&&APP.bookApi.slug&&id=='poetry'&&slug==APP.bookApi.slug){if(APP.bookApi.goto&&spread)APP.bookApi.goto(Math.max(0,+spread-1));pageview();return}
 if(APP.pieceApi&&APP.pieceApi.slug&&id=='writing'&&slug==APP.pieceApi.slug){pageview();return}
 // Back from an open piece to /writing: the piece closes with its own animation instead of being torn down
 if(APP.pieceApi&&APP.pieceApi.slug&&id=='writing'&&!slug&&(APP.view=='piece'||APP.view=='list')&&document.contains(APP.pieceApi.sc)){const api=APP.pieceApi;const go=(n=0)=>{if(APP.pieceApi!==api)return;if(APP.busy&&n<40)return setTimeout(()=>go(n+1),100);api.back(true)};go();pageview();return}
 closeAll();
 if(id=='privacy'){privacyPage();pageview();return}
 if(id=='about'){aboutPage();pageview();return}
 const i=ROOMS.findIndex(r=>r.id==id);if(i<0){notFound();pageview();return}
 if(APP.room!=i||!APP.cur)goRoom(i,null,true);
 if(slug)await openFromRoute(i,slug,spread);pageview()}
// deep link or Back/Forward to a book or piece: wait for the room, then open it there without pushing a new entry
async function openFromRoute(i,slug,spread){for(let k=0;k<100&&(walking||APP.room!=i||!APP.cur||APP.busy);k++)await sleep(50);
 if(APP.room!=i||APP.view!='room')return;NAV.fromRoute=true;
 try{if(ROOMS[i].id=='poetry'){const b=(APP.cur.books||[]).find(b=>DATA.slug(b.title)==slug);if(!b){navRep('#/poetry');return}
   if(spread){APP.bookAt=APP.bookAt||{};APP.bookAt[b.title]=Math.max(0,Math.min(bookPages(b.title).length-1,(+spread||1)-1))}await openBook(b,APP.cur)}
  else if(ROOMS[i].id=='writing'){const p=DATA.pieces.find(p=>p.id==slug);if(!p){navRep('#/writing');return}const card=(APP.cur.cards||[])[DATA.pieces.indexOf(p)];await openPiece(p,card&&card.isConnected?card:null)}
  else navRep('#/'+ROOMS[i].id)}finally{NAV.fromRoute=false}}
// phones: a coarse pointer on a small screen. a laptop zoomed to 200% keeps a fine pointer, so it still gets the rooms
function isPhone(){const coarse=matchMedia('(pointer:coarse)').matches,small=Math.min(screen.width,screen.height)<600||innerWidth<768;return (coarse&&small)||innerWidth<600}
async function start(){
 // the drawn rooms take over from the static text copy of this page (it is only there for readers and crawlers without javascript)
 {const t=document.getElementById('txt');if(t)t.remove()}
 // real path routes (/stories, /writing, /guestbook, /privacy, /poetry/<book>) are rewrites to this page: open that view
 // older #/ links are turned into the same real path; a path that is not a route (on the 404) is left alone
 if(window.OTLA404&&location.hash.startsWith('#/')&&ROUTE_RE.test('/'+location.hash.slice(2))){window.OTLA404=0;legacyHash()}else if(!window.OTLA404)legacyHash();
 if(!window.OTLA404&&location.pathname.length>1&&location.pathname.endsWith('/'))history.replaceState(null,'',location.pathname.replace(/\/+$/,''));
 const bare=!window.OTLA404&&!routeParts().length;
 if(Q.get('text')!='1'&&isPhone())return phonePage();/* phones: draw the phone page at once (fonts swap in), no stage wait */
 try{await Promise.race([Promise.all([document.fonts.load('16px Kalam'),document.fonts.load("16px 'EB Garamond'")]),sleep(2500)])}catch(e){}if(Q.get('text')=='1'){await document.fonts.ready;return plainLayout()}
 buildStage();if(Q.get('rec')=='1')recCursor();buildChrome();
 const [first0,slug,spread]=routeParts();const first=first0||'poetry';const i=Math.max(0,ROOMS.findIndex(r=>r.id==first));
 APP.room=i;APP.cur=renderRoom(i);setChrome(i,false);
 if(Q.get('fail')){APP.cur.root.innerHTML='';flicker()}
 else if(window.OTLA404||(ROOMS.findIndex(r=>r.id==first)<0&&first!='privacy'&&first!='about'&&first!='say-hello'))notFound();else if(first=='privacy')privacyPage();else if(first=='about')aboutPage();
 const r=await loader(Q.get('slow')=='1');if(r=='plain'){return plainLayout()}
 // the enter card is only for a first visit to the bare home address; deep links, refreshes and the 404 go straight in
 if(bare&&Q.get('welcome')!='0'&&!sessionStorage.getItem('otla.in')){await welcome(!!localStorage.getItem('otla.seen'))}sessionStorage.setItem('otla.in','1');
 addEventListener('popstate',route);addEventListener('hashchange',()=>{if(legacyHash())route()});
 if(slug&&!window.OTLA404&&ROOMS[i].id==first)openFromRoute(i,slug,spread);pageview();
 // /say-hello: the shelf with the say hello popup open; closing it leaves you on the shelf at /
 if(first=='say-hello'&&!window.OTLA404)openHello({onClose:()=>{let from='';try{from=sessionStorage.getItem('otla.helloFrom')||'';sessionStorage.removeItem('otla.helloFrom')}catch(_){}if(from&&new URL(from).origin==location.origin){location.href=from;return}history.replaceState(null,'','/');seoSync();pageview()}});
 document.addEventListener('keydown',e=>{if(APP.view!='room'||APP.indexOpen||e.target.closest('input,textarea,select'))return;if(e.key=='ArrowRight')walk(1);if(e.key=='ArrowLeft')walk(-1)});
 {let sx=null,sy=0,st=0;document.addEventListener('touchstart',e=>{if(e.touches.length!=1||APP.view!='room'||APP.indexOpen){sx=null;return}sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=performance.now()},{capture:true,passive:true});
 document.addEventListener('touchend',e=>{if(sx==null)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;if(Math.abs(dx)>70&&Math.abs(dy)<Math.abs(dx)*.6&&performance.now()-st<900)walk(dx<0?1:-1)},{capture:true,passive:true})}
 addEventListener('offline',()=>toast('you are offline. visited rooms still open.'));window.__ready=true}
start();

// print (10-04 rule 1): the open piece prints as its text edition with title and URL; rooms, player and notes stay off paper
addEventListener('beforeprint',()=>{let pr=document.getElementById('print');if(!pr){pr=document.createElement('div');pr.id='print';document.body.appendChild(pr)}pr.innerHTML='';
 const sc=document.querySelector('.scroller');const h=document.createElement('h1');const body=document.createElement('div');body.style.whiteSpace='pre-wrap';
 if(APP.view=='piece'&&sc){h.textContent=sc.getAttribute('aria-label');const lines=[];const w=document.createTreeWalker(sc,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.textContent.trim();if(t&&!n.parentElement.closest('button'))lines.push(t)}if(lines[0]==h.textContent)lines.shift();body.textContent=lines.join('\n')}
 else{const r=ROOMS[APP.room||0];h.textContent=r.title;body.textContent=''}
 const u=document.createElement('p');u.className='url';u.textContent=location.origin+location.pathname;pr.append(h,body,u)});
