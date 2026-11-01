// batch 7 history: every room, book (and spread) and piece has its own url (#/poetry/<book>/<spread>, #/writing/<piece>).
// rooms, books and pieces opened by the visitor push an entry, so Back closes the book or piece first, then walks the rooms.
const NAV={skip:0};
function routeParts(){return (location.hash||'').replace(/^#\/?/,'').split('/').filter(Boolean)}
function navPush(h){if(location.hash===h)return;history.pushState({otla:1},'',h)}
function navRep(h){if(location.hash===h)return;history.replaceState(history.state,'',h)}
// a view the visitor opened closes by stepping back (so Back and the on-screen back link agree);
// a view reached by a deep link has nothing of ours behind it, so its url is swapped for the room's instead
function navClose(h){if(APP.instant)return;if(history.state&&history.state.otla){NAV.skip++;history.back()}else navRep(h)}
// overlays register a closer; a route change runs them all (instantly), so nothing stays open behind a new room
APP.closers=new Set();
function onRouteClose(f){APP.closers.add(f);return ()=>APP.closers.delete(f)}
// everything behind an open overlay or book is inert: no focus, no clicks, not read out
function bgInert(v){if(!APP.layers)return;[APP.layers.room,APP.layers.chrome].forEach(l=>{if(v)l.setAttribute('inert','');else l.removeAttribute('inert')})}
function closeAll(){APP.instant=true;APP.busy=false;
 try{if(APP.bookApi&&APP.bookApi.kill)APP.bookApi.kill();[...APP.closers].forEach(f=>{APP.closers.delete(f);try{f()}catch(e){console.error(e)}})}finally{APP.instant=false}
 APP.busy=false;APP.indexOpen=false;APP.pieceApi=null;
 if(APP.layers){[...APP.layers.over.children].forEach(c=>c.remove());APP.layers.over.style.pointerEvents='none';['role','aria-modal','aria-label'].forEach(k=>APP.layers.over.removeAttribute(k))}
 document.body.classList.remove('bookopen');if(APP.view!='room'){APP.view='room';if(APP.layers)chromeVisible(true,1)}bgInert(false);liveSay('')}
// analytics: one pageview per route, on the real path (the hash is invisible to analytics)
function routePath(){const p=routeParts();if(window.OTLA404)return location.pathname;if(!p.length||p[0]=='poetry')return p[1]?'/poetry/'+p.slice(1).join('/'):'/';return '/'+p.join('/')}
let lastPV='';function pageview(){const path=routePath();if(path==lastPV)return;lastPV=path;try{const p=routeParts();const route=window.OTLA404?'/404':!p.length?'/':'/'+p[0]+(p[1]?'/[slug]':'')+(p[2]?'/[spread]':'');window.va&&window.va('pageview',{route,path})}catch(e){}}
// batch 7 accessibility wiring, once the stage exists: landmarks, decorative svgs hidden from screen readers,
// the background made inert whenever an overlay (index, piece, form, state page) or a book is open, and the live region cleared when it closes
(function a11yInit(){if(!window.APP||!APP.layers){return setTimeout(a11yInit,50)}
 APP.layers.room.setAttribute('role','main');APP.layers.room.setAttribute('aria-label','otla pages');
 const hideSvg=root=>{(root.tagName&&root.tagName.toLowerCase()=='svg'?[root]:[...(root.querySelectorAll?root.querySelectorAll('svg'):[])]).forEach(s=>{if(!s.hasAttribute('role')&&!s.hasAttribute('aria-label')&&!s.closest('[role=img]'))s.setAttribute('aria-hidden','true')})};
 const st=document.getElementById('stage')||document.body;hideSvg(st);
 new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType==1)hideSvg(n)}))).observe(st,{childList:true,subtree:true});
 let was=false;const sync=()=>{const open=APP.layers.over.children.length>0||APP.view=='book';if(open==was)return;was=open;bgInert(open);if(!open)liveSay('')};
 new MutationObserver(sync).observe(APP.layers.over,{childList:true});new MutationObserver(sync).observe(APP.layers.book,{childList:true});sync()})();

// the trinket drawings (340 kb) only matter inside a piece, so they load the first time one opens (or when the writing room is idle)
let trkP=null;function loadTrinkets(){if(typeof TRK!='undefined')return Promise.resolve();return trkP||(trkP=new Promise(res=>{const s=document.createElement('script');s.src='/vendor/trinkets.js';s.onload=res;s.onerror=()=>{trkP=null;res()};document.head.appendChild(s)}))}
