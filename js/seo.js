// per-route title, description, canonical and the one h1 of each view (path routes; goRoom uses replaceState, so that is watched too)
const SEO={base:'https://otlapages.com/',
 poetry:['the poetry shelf | otla pages','my poems, in hand-bound books on a quiet shelf. pull one down and read slowly.'],
 stories:['the story shelf | otla pages','my longer stories, bound and shelved for a quiet evening.'],
 writing:['the writing room | otla pages','my poems and essays, pinned to a hand-drawn wall.'],
 guestbook:['the guestbook wall | otla pages','leave a note on my guestbook wall for whoever comes in after you. i read every one before it goes up.'],
 about:['about me | otla pages',"ai-native product designer with an architecture background. i design and build tools that make complicated things feel simple, and i write the poems and essays on otla pages."],
 'say-hello':['say hello | otla pages','write to me: a hello, a thought about something you read, a question, or a note about the site. i read every one.'],
 privacy:['privacy | otla pages','how i treat your visit to otla pages: no accounts, no tracking cookies, visits counted without knowing who you are, and form notes kept in a private sheet.'],
 nf:['page not found | otla pages','this page wandered off. there is a gap on my shelf where it used to be. head back to the shelf and pick another book.']};
// one description per book and piece, from the data: a book lists its first poems, a poem quotes its opening lines, an essay its teaser
function seoClip(t,n){t=t.replace(/<br\s*\/?>/g,' / ').replace(/<[^>]+>/g,'').replace(/\u2014|\u2013/g,', ').replace(/\s+/g,' ').trim().toLowerCase();if(t.length<=n)return t;t=t.slice(0,n);return t.slice(0,t.lastIndexOf(' ')).replace(/[\s,;:/.]+$/,'')+'...'}
function seoBookDesc(name){const ps=(DATA.books||{})[name]||[];const first=ps.slice(0,3).map(x=>x.toLowerCase()).join(', ');return seoClip(name+', a hand-bound book of '+ps.length+' of my poems on the otla pages shelf. it opens with '+first+'.',158)}
function seoPieceDesc(p){if(p.k=='poem'){const tx=(DATA.poemTexts||{})[p.t]||'';return seoClip(p.t+', a poem i wrote: '+tx,158)}const te=(DATA.teasers||{})[p.t]||'';return seoClip(p.t+', an essay i wrote. '+te,158)}
function seoMeta(sel,v){const e=document.querySelector(sel);if(e)e.content=v}
function seoSync(){const parts=routeParts();const k=window.OTLA404?'nf':(parts[0]||'poetry');const m=SEO[k]||SEO.nf;
 let t=m[0],d=m[1];
 if(!window.OTLA404&&parts[1]&&typeof DATA!='undefined'){const bk=k=='poetry'&&(DATA.shelf.poetry||[]).find(([n])=>DATA.slug(n)==parts[1]);const pc=k=='writing'&&(DATA.pieces||[]).find(x=>DATA.slug(x.t)==parts[1]);
  if(bk){t=bk[0].toLowerCase()+' | otla pages';d=seoBookDesc(bk[0])}else if(pc){t=pc.t.toLowerCase()+' | otla pages';d=seoPieceDesc(pc)}}
 document.title=t;
 const path=window.OTLA404?null:(!parts.length||(parts[0]=='poetry'&&!parts[1]))?'':parts[0]=='poetry'?'poetry/'+parts[1]:parts.slice(0,2).join('/');
 seoMeta('meta[name=description]',d);seoMeta('meta[property="og:description"]',d);seoMeta('meta[name="twitter:description"]',d);seoMeta('meta[property="og:title"]',t);seoMeta('meta[name="twitter:title"]',t);if(path!=null)seoMeta('meta[property="og:url"]',SEO.base+path);
 let c=document.querySelector('link[rel=canonical]');if(path!=null){if(!c){c=document.createElement('link');c.rel='canonical';document.head.appendChild(c)}c.href=SEO.base+path}else if(c)c.remove();
 const h=PGH1.el;if(h)h.textContent=t.split(' | ')[0];seoH1()}
// exactly one h1: the hidden page h1 steps aside while a view shows its own visible h1 (404, privacy, states)
// it is taken out of the page (not just hidden) so there is never a second h1 in the document
const PGH1={el:document.getElementById('pg-h1'),home:null};if(PGH1.el)PGH1.home=PGH1.el.parentNode;
function seoH1(){const h=PGH1.el;if(!h||!PGH1.home||!PGH1.home.isConnected)return;const other=[...document.querySelectorAll('h1')].some(e=>e!==h&&e.isConnected&&!e.closest('#print'));if(other&&h.isConnected)h.remove();else if(!other&&!h.isConnected)PGH1.home.prepend(h)}
{const rs=history.replaceState.bind(history);/* the path conversion in nav.js runs first */history.replaceState=function(){const r=rs(...arguments);seoSync();return r};
 const ps=history.pushState.bind(history);history.pushState=function(){const r=ps(...arguments);seoSync();return r};
 addEventListener('popstate',seoSync);addEventListener('hashchange',seoSync);new MutationObserver(()=>seoH1()).observe(document.body,{childList:true,subtree:true});seoSync()}
