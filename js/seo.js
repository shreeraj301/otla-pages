// per-route title, description, canonical and the one h1 of each view (hash routes; goRoom uses replaceState, so that is watched too)
const SEO={base:'https://otla-pages-lofi.vercel.app/',
 poetry:['the poetry shelf | otla pages','poems by shreeraj narwade in hand-bound books on a quiet shelf. pull one down and read slowly.'],
 stories:['the story shelf | otla pages','longer tales by shreeraj narwade, bound and shelved for a quiet evening.'],
 writing:['the writing room | otla pages','poems and essays by shreeraj narwade, pinned to a hand-drawn wall.'],
 guestbook:['the guestbook wall | otla pages','leave a note on the otla pages guestbook wall for whoever comes in after you.'],
 privacy:['privacy | otla pages','otla pages privacy: no accounts, no tracking cookies, visits counted without knowing who you are.'],
 nf:['page not found | otla pages','this page wandered off. there is a gap on the shelf where it used to be.']};
function seoSync(){const k=window.OTLA404?'nf':((location.hash.slice(2).split('/')[0])||'poetry');const m=SEO[k]||SEO.nf;
 document.title=m[0];const d=document.querySelector('meta[name=description]');if(d)d.content=m[1];
 const parts=location.hash.slice(2).split('/').filter(Boolean);let t=m[0];
 if(!window.OTLA404&&parts[1]&&typeof DATA!='undefined'){const bk=(DATA.shelf.poetry||[]).find(([n])=>DATA.slug(n)==parts[1]);const pc=(DATA.pieces||[]).find(x=>DATA.slug(x.t)==parts[1]);const nm=bk?bk[0]:pc?pc.t:null;if(nm){t=nm.toLowerCase()+' | otla pages';document.title=t}}
 const path=window.OTLA404?null:(!parts.length||(parts[0]=='poetry'&&!parts[1]))?'':parts[0]=='poetry'?'poetry/'+parts[1]:parts.slice(0,2).join('/');
 let c=document.querySelector('link[rel=canonical]');if(path!=null){if(!c){c=document.createElement('link');c.rel='canonical';document.head.appendChild(c)}c.href=SEO.base+path}else if(c)c.remove();
 const h=document.getElementById('pg-h1');if(h)h.textContent=t.split(' | ')[0];seoH1()}
// exactly one h1: the hidden page h1 steps aside while a view shows its own visible h1 (404, privacy, states)
function seoH1(){const h=document.getElementById('pg-h1');if(!h)return;const other=[...document.querySelectorAll('h1')].some(e=>e!==h&&e.isConnected&&!e.closest('#print'));h.hidden=other}
{const rs=history.replaceState.bind(history);history.replaceState=function(){const r=rs(...arguments);seoSync();return r};
 const ps=history.pushState.bind(history);history.pushState=function(){const r=ps(...arguments);seoSync();return r};
 addEventListener('popstate',seoSync);addEventListener('hashchange',seoSync);new MutationObserver(()=>seoH1()).observe(document.body,{childList:true,subtree:true});seoSync()}
