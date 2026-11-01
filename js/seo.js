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
 const h=document.getElementById('pg-h1');if(h)h.textContent=m[0].split(' | ')[0];seoH1()}
// exactly one h1: the hidden page h1 steps aside while a view shows its own visible h1 (404, privacy, states)
function seoH1(){const h=document.getElementById('pg-h1');if(!h)return;const other=[...document.querySelectorAll('h1')].some(e=>e!==h&&e.isConnected&&!e.closest('#print'));h.hidden=other}
{const rs=history.replaceState.bind(history);history.replaceState=function(){const r=rs(...arguments);seoSync();return r};
 addEventListener('hashchange',seoSync);new MutationObserver(()=>seoH1()).observe(document.body,{childList:true,subtree:true});seoSync()}
