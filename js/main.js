// Router and start
async function route(){if(APP.bookApi&&APP.bookApi.kill)APP.bookApi.kill();const h=location.hash||'#/poetry';const parts=h.slice(2).split('/');
 const adm=document.getElementById('adm');if(parts[0]=='admin'){adminApp();return}if(adm)adm.remove();
 if(parts[0]=='privacy')return privacyPage();
 const i=ROOMS.findIndex(r=>r.id==parts[0]);if(i<0){return notFound()}
 if(APP.view=='state'){[...APP.layers.over.children].forEach(c=>c.remove());APP.layers.over.style.pointerEvents='none';APP.view='room';chromeVisible(true,1)}
 if(APP.view=='room'&&APP.room!=i)goRoom(i)}
async function start(){try{await Promise.race([Promise.all([document.fonts.load('16px Kalam'),document.fonts.load("16px 'EB Garamond'")]),sleep(2500)])}catch(e){}if(Q.get('text')=='1'){await document.fonts.ready;return plainLayout()}if(innerWidth<1024&&!location.hash.startsWith('#/admin')){await document.fonts.ready;return plainLayout()}
 buildStage();if(Q.get('rec')=='1')recCursor();buildChrome();
 const first=(location.hash.slice(2).split('/')[0])||'poetry';const i=Math.max(0,ROOMS.findIndex(r=>r.id==first));
 if(first=='admin'){adminApp();}
 APP.room=i;APP.cur=renderRoom(i);setChrome(i,false);if(!location.hash)history.replaceState(null,'','#/poetry');
 if(Q.get('fail')){APP.cur.root.innerHTML='';flicker()}
 else if(ROOMS.findIndex(r=>r.id==first)<0&&first!='admin'&&first!='privacy')notFound();else if(first=='privacy')privacyPage();
 const r=await loader(Q.get('slow')=='1');if(r=='plain'){return plainLayout()}
 if(Q.get('welcome')!='0'&&!sessionStorage.getItem('otla.in')){sessionStorage.setItem('otla.in','1');await welcome(!!localStorage.getItem('otla.seen'))}
 addEventListener('hashchange',route);
 document.addEventListener('keydown',e=>{if(APP.view!='room'||APP.indexOpen||e.target.closest('input,textarea,select'))return;if(e.key=='ArrowRight')walk(1);if(e.key=='ArrowLeft')walk(-1)});
 {let sx=null,sy=0,st=0;document.addEventListener('touchstart',e=>{if(e.touches.length!=1||APP.view!='room'||APP.indexOpen){sx=null;return}sx=e.touches[0].clientX;sy=e.touches[0].clientY;st=performance.now()},{capture:true,passive:true});
 document.addEventListener('touchend',e=>{if(sx==null)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;sx=null;if(Math.abs(dx)>70&&Math.abs(dy)<Math.abs(dx)*.6&&performance.now()-st<900)walk(dx<0?1:-1)},{capture:true,passive:true})}
 addEventListener('offline',()=>toast('You are offline. Visited rooms still open.'));window.__ready=true}
start();

// print (10-04 rule 1): the open piece prints as its text edition with title and URL; rooms, player and notes stay off paper
addEventListener('beforeprint',()=>{let pr=document.getElementById('print');if(!pr){pr=document.createElement('div');pr.id='print';document.body.appendChild(pr)}pr.innerHTML='';
 const sc=document.querySelector('.scroller');const h=document.createElement('h1');const body=document.createElement('div');body.style.whiteSpace='pre-wrap';
 if(APP.view=='piece'&&sc){h.textContent=sc.getAttribute('aria-label');const lines=[];const w=document.createTreeWalker(sc,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const t=n.textContent.trim();if(t&&!n.parentElement.closest('button'))lines.push(t)}if(lines[0]==h.textContent)lines.shift();body.textContent=lines.join('\n')}
 else{const r=ROOMS[APP.room||0];h.textContent=r.title;body.textContent=''}
 const u=document.createElement('p');u.className='url';u.textContent=location.href.split('?')[0]+location.hash;pr.append(h,body,u)});
