// batch 7 history: every room, book (and spread) and piece has its own real path (/poetry/<book>/<spread>, /writing/<piece>).
// older #/ hash links are still accepted: they are converted to the same path on load and on hashchange.
// rooms, books and pieces opened by the visitor push an entry, so Back closes the book or piece first, then walks the rooms.
const NAV={skip:0};
const ROUTE_RE=/^\/(poetry|stories|writing|guestbook|privacy|about)((?:\/[a-z0-9-]+){0,2})\/?$/;
function routeParts(){if(window.OTLA404)return [];return location.pathname.split('/').filter(Boolean)}
// '#/poetry/x' (legacy form, still used inside the code) becomes '/poetry/x', keeping the query (?rm=1, ?welcome=0)
function toPath(h){if(typeof h!='string')return h;if(h.startsWith('#/'))h='/'+h.slice(2);else if(h.startsWith('#'))return h;return h.split('?')[0]+location.search}
function navPush(h){h=toPath(h);if(location.pathname+location.search===h)return;history.pushState({otla:1},'',h)}
function navRep(h){h=toPath(h);if(location.pathname+location.search===h)return;history.replaceState(history.state,'',h)}
{const rs=history.replaceState.bind(history),ps=history.pushState.bind(history);
 history.replaceState=function(st,t,u){return rs(st,t,u==null?u:toPath(u))};history.pushState=function(st,t,u){return ps(st,t,u==null?u:toPath(u))}}
// a legacy hash route (#/poetry/...) in the address: swap it for the path without a reload
function legacyHash(){const h=location.hash;if(!h.startsWith('#/'))return false;history.replaceState(history.state,'','/'+h.slice(2).replace(/\/+$/,''));return true}
// in-site links (footer privacy and any other <a href="/room">) route in place instead of reloading
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[href]');if(!a||a.target||e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||window.OTLA404||!window.__ready)return;
 const u=new URL(a.getAttribute('href'),location.href);if(u.origin!=location.origin)return;let p=u.pathname;if(u.hash.startsWith('#/'))p='/'+u.hash.slice(2);if(!ROUTE_RE.test(p))return;e.preventDefault();navPush(p);route()});
// a view the visitor opened closes by stepping back (so Back and the on-screen back link agree);
// a view reached by a deep link has nothing of ours behind it, so its url is swapped for the room's instead
function navClose(h){if(APP.instant)return;if(history.state&&history.state.otla){NAV.skip++;history.back()}else navRep(h)}
// overlays register a closer; a route change runs them all (instantly), so nothing stays open behind a new room
APP.closers=new Set();
function onRouteClose(f){APP.closers.add(f);return ()=>APP.closers.delete(f)}
// everything behind an open overlay or book is inert: no focus, no clicks, not read out
function bgInert(v){if(!APP.layers)return;[APP.layers.room,APP.layers.chrome,APP.layers.tail].forEach(l=>{if(v)l.setAttribute('inert','');else l.removeAttribute('inert')})}
function closeAll(){APP.instant=true;APP.busy=false;
 try{if(APP.bookApi&&APP.bookApi.kill)APP.bookApi.kill();[...APP.closers].forEach(f=>{APP.closers.delete(f);try{f()}catch(e){console.error(e)}})}finally{APP.instant=false}
 APP.busy=false;APP.indexOpen=false;APP.pieceApi=null;
 if(APP.layers){[...APP.layers.over.children].forEach(c=>c.remove());APP.layers.over.style.pointerEvents='none';['role','aria-modal','aria-label'].forEach(k=>APP.layers.over.removeAttribute(k))}
 document.body.classList.remove('bookopen','pieceopen');if(APP.view!='room'){APP.view='room';if(APP.layers)chromeVisible(true,1)}bgInert(false);liveSay('')}
// analytics: one pageview per route, on the real path (the hash is invisible to analytics)
function routePath(){const p=routeParts();if(window.OTLA404)return location.pathname;if(!p.length||p[0]=='poetry')return p[1]?'/poetry/'+p.slice(1).join('/'):'/';return '/'+p.join('/')}
let lastPV='';function pageview(){const path=routePath();if(path==lastPV)return;lastPV=path;try{const p=routeParts();const route=window.OTLA404?'/404':!p.length?'/':'/'+p[0]+(p[1]?'/[slug]':'')+(p[2]?'/[spread]':'');window.va&&window.va('pageview',{route,path})}catch(e){}}
// batch 7 accessibility wiring, once the stage exists: landmarks, decorative svgs hidden from screen readers,
// the background made inert whenever an overlay (index, piece, form, state page) or a book is open, and the live region cleared when it closes
(function a11yInit(){if(typeof APP=='undefined'||!APP.layers){return setTimeout(a11yInit,50)}
 APP.layers.room.setAttribute('role','main');APP.layers.room.setAttribute('aria-label','otla pages');
 // the two skip links: to the open page's own content, and to its menu (the index, or a page's back tab)
 {const FOC=':is(a[href],button:not([disabled]),input,textarea,select,[tabindex]):not([tabindex="-1"])';
  const vis=e=>e&&!e.closest('[inert],[hidden],[aria-hidden="true"]')&&e.getClientRects().length&&getComputedStyle(e).visibility!='hidden';
  const live=()=>[APP.layers.top,APP.layers.over,APP.layers.book].find(l=>l.querySelector('[role=dialog]')&&l==APP.layers.top)||[APP.layers.over,APP.layers.book].find(l=>l.children.length)||APP.layers.room;
  const first=l=>[...l.querySelectorAll(FOC)].find(vis);
  const menu=()=>{const l=live();if(l!=APP.layers.room){const m=[...l.querySelectorAll(FOC)].find(e=>vis(e)&&/^(index|back)/i.test((e.getAttribute('aria-label')||e.textContent||'').trim()));if(m)return m}return vis(APP.chrome&&APP.chrome.index)?APP.chrome.index:first(live())};
  // the page's own content: its first control that is not the menu (a state page's index sits first in the tab order)
  const page=()=>{const l=live(),mm=menu();return [...l.querySelectorAll(FOC)].find(e=>vis(e)&&e!==mm&&!/^(index)$/i.test((e.getAttribute('aria-label')||'').trim()))||first(l)||(l.setAttribute('tabindex','-1'),l.style.outline='none',l)};
  const go=(e,t)=>{e.preventDefault();const el=t();if(el){document.body.classList.add('kbd');el.focus({preventScroll:true})}};
  // without javascript the links go to the text copy (#txt, #txt-nav); here that copy is gone, so they point at the stage's own regions
  APP.layers.room.id='pg-main';APP.layers.chrome.id='pg-menu';
  document.querySelectorAll('a.skip').forEach(a=>{const m=/nav|menu/.test(a.getAttribute('href'));a.setAttribute('href',m?'#pg-menu':'#pg-main');a.addEventListener('click',e=>go(e,m?menu:page))})}
 // the room chrome (index, titles, arrows, player, footer) and the top layer (sound toggle, loader) are labelled regions, so nothing sits outside a landmark
 APP.layers.chrome.setAttribute('role','region');APP.layers.chrome.setAttribute('aria-label','room controls');APP.layers.tail.setAttribute('role','region');APP.layers.tail.setAttribute('aria-label','music and credits');APP.layers.top.setAttribute('role','region');APP.layers.top.setAttribute('aria-label','page sounds');APP.layers.book.setAttribute('role','region');APP.layers.book.setAttribute('aria-label','open book');
 {const f=APP.layers.tail.querySelector('footer');if(f){f.setAttribute('role','group');f.setAttribute('aria-label','site credits')}}
 const hideSvg=root=>{(root.tagName&&root.tagName.toLowerCase()=='svg'?[root]:[...(root.querySelectorAll?root.querySelectorAll('svg'):[])]).forEach(s=>{if(!s.hasAttribute('role')&&!s.hasAttribute('aria-label')&&!s.closest('[role=img]'))s.setAttribute('aria-hidden','true')})};
 const st=document.getElementById('stage')||document.body;hideSvg(st);
 new MutationObserver(ms=>ms.forEach(m=>m.addedNodes.forEach(n=>{if(n.nodeType==1)hideSvg(n)}))).observe(st,{childList:true,subtree:true});
 let was=false;const sync=()=>{const open=APP.layers.over.children.length>0||APP.view=='book';if(open==was)return;was=open;bgInert(open);if(!open)liveSay('')};
 new MutationObserver(sync).observe(APP.layers.over,{childList:true});new MutationObserver(sync).observe(APP.layers.book,{childList:true});sync()})();

// the trinket drawings (340 kb) only matter inside a piece, so they load the first time one opens (or when the writing room is idle)
let trkP=null;function loadTrinkets(){if(typeof TRK!='undefined')return Promise.resolve();return trkP||(trkP=new Promise(res=>{const s=document.createElement('script');s.src='/vendor/trinkets.js?v=20261103a';s.onload=res;s.onerror=()=>{trkP=null;res()};document.head.appendChild(s)}))}
