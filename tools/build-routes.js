// build step: node tools/build-routes.js
// writes one static html per /poetry/<book> and /writing/<slug> route into pages/, copied from index.html with that route's own
// title, description, canonical, og/twitter card, h1 and json-ld (book / creativework + breadcrumbs). the body is untouched,
// so each route looks and behaves exactly like before; seo.js still keeps the tags in sync while you move around.
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');const rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const ctx={window:{},C:new Proxy({},{get:()=>'#000'})};vm.createContext(ctx);
vm.runInContext(rd('js/data.js')+';this.DATA=DATA',ctx);const DATA=ctx.DATA;
// the description helpers come straight from js/seo.js so the static tags match what the page sets itself
const seo=rd('js/seo.js');const fns=seo.split('\n').filter(l=>/^function seo(Clip|BookDesc|PieceDesc)\(/.test(l)).join('\n');
const base=seo.match(/base:'([^']+)'/)[1];const SEOsrc=seo.slice(seo.indexOf('const SEO='),seo.indexOf('};',seo.indexOf('const SEO='))+2);
vm.runInContext(fns+'\n'+SEOsrc+';this.SEO=SEO;this.seoBookDesc=seoBookDesc;this.seoPieceDesc=seoPieceDesc',ctx);
const esc=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const tpl=rd('index.html');const PERSON={'@id':base+'#person'};
function page(route,t,d,h1,ld,type='article'){let h=tpl;
 const rep=(re,v)=>{if(!re.test(h))throw new Error('template changed: '+re);h=h.replace(re,v)};
 rep(/<title>[^<]*<\/title>/,`<title>${esc(t)}</title>`);
 rep(/(<meta name="description" content=")[^"]*/,'$1'+esc(d));
 rep(/(<link rel="canonical" href=")[^"]*/,'$1'+base+route);
 rep(/(<meta property="og:type" content=")[^"]*/,'$1'+type);
 rep(/(<meta property="og:title" content=")[^"]*/,'$1'+esc(t));rep(/(<meta property="og:description" content=")[^"]*/,'$1'+esc(d));
 rep(/(<meta property="og:url" content=")[^"]*/,'$1'+base+route);
 rep(/(<meta name="twitter:title" content=")[^"]*/,'$1'+esc(t));rep(/(<meta name="twitter:description" content=")[^"]*/,'$1'+esc(d));
 rep(/(<h1 id="pg-h1"[^>]*>)[^<]*/,'$1'+esc(h1));
 const j=JSON.stringify({'@context':'https://schema.org','@graph':ld}).replace(/</g,'\\u003c');
 rep(/(<\/script>)(\s*<script src="\/js\/boot\.js\?v=[0-9a-z]+")/,`$1<script type="application/ld+json">${j}</script>$2`);
 const f=path.join(root,'pages',route+'.html');fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,h);return f}
const crumbs=(sec,secName,route,name)=>({'@type':'BreadcrumbList','@id':base+route+'#breadcrumb','itemListElement':[
 {'@type':'ListItem',position:1,name:'otla pages',item:base},{'@type':'ListItem',position:2,name:secName,item:base+sec},{'@type':'ListItem',position:3,name,item:base+route}]});
let n=0;
for(const [name] of DATA.shelf.poetry){const route='poetry/'+DATA.slug(name),t=name.toLowerCase()+' | otla pages',d=ctx.seoBookDesc(name),ps=DATA.books[name]||[];
 page(route,t,d,t.split(' | ')[0],[{'@type':'Book','@id':base+route+'#book',name,url:base+route,description:d,author:PERSON,inLanguage:'en',genre:'poetry',bookFormat:'https://schema.org/EBook',numberOfPages:undefined,isPartOf:{'@id':base+'#website'},
  hasPart:ps.map(p=>({'@type':'CreativeWork',name:p,genre:'poem'}))},crumbs('poetry','the poetry shelf',route,name.toLowerCase())]);n++}
for(const p of DATA.pieces){const route='writing/'+DATA.slug(p.t),t=p.t.toLowerCase()+' | otla pages',d=ctx.seoPieceDesc(p),poem=p.k=='poem';
 page(route,t,d,t.split(' | ')[0],[{'@type':'CreativeWork','@id':base+route+'#work',name:p.t,url:base+route,description:d,author:PERSON,genre:poem?'poem':'essay',isPartOf:{'@id':base+'#website'}},crumbs('writing','the writing room',route,p.t.toLowerCase())]);n++}
// /say-hello: the shelf with the say hello popup open
{const [t,d]=ctx.SEO['say-hello'],route='say-hello';page(route,t,d,'say hello',[{'@type':'ContactPage','@id':base+route+'#page',name:t,url:base+route,description:d,about:PERSON,isPartOf:{'@id':base+'#website'}},
 {'@type':'BreadcrumbList','@id':base+route+'#breadcrumb','itemListElement':[{'@type':'ListItem',position:1,name:'otla pages',item:base},{'@type':'ListItem',position:2,name:'say hello',item:base+route}]}],'website');n++}
// section rooms: the same shelf/wall as /, with their own title, description, canonical, card and breadcrumbs
for(const [k,name,type] of [['stories','the story shelf','CollectionPage'],['writing','the writing room','CollectionPage'],['guestbook','the guestbook wall','WebPage'],['privacy','privacy','WebPage']]){const [t,d]=ctx.SEO[k];
 page(k,t,d,name,[{'@type':type,'@id':base+k+'#page',name:t,url:base+k,description:d,author:PERSON,isPartOf:{'@id':base+'#website'}},
 {'@type':'BreadcrumbList','@id':base+k+'#breadcrumb','itemListElement':[{'@type':'ListItem',position:1,name:'otla pages',item:base},{'@type':'ListItem',position:2,name,item:base+k}]}],'website');n++}
console.log('wrote',n,'route pages into pages/');
