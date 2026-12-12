// build step, run after build-routes: node tools/build-routes.js && node tools/build-text.js
// puts the words of each view into its static html, between <!--txt--> and <!--/txt-->, so a reader or crawler without
// javascript gets the same rooms as text. everything comes from the site's own data and copy (js/data.js, controls.js,
// rooms.js, states.js, hello.js, reader.js, seo.js); poems go in exactly as they are stored, never edited.
// with javascript on, boot.js marks <html class="js">, site.css keeps the block off screen, and main.js removes it when the
// drawn rooms start, so the illustrated site looks and behaves exactly as before. also writes llms.txt at the site root.
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');const rd=f=>fs.readFileSync(path.join(root,f),'utf8');
const ctx={window:{},C:new Proxy({},{get:()=>'#000'})};vm.createContext(ctx);
vm.runInContext(rd('js/data.js')+';this.DATA=DATA',ctx);const DATA=ctx.DATA;
const seo=rd('js/seo.js');const fns=seo.split('\n').filter(l=>/^function seo(Clip|BookDesc|PieceDesc)\(/.test(l)).join('\n');
const SEOsrc=seo.slice(seo.indexOf('const SEO='),seo.indexOf('};',seo.indexOf('const SEO='))+2);
vm.runInContext(fns+'\n'+SEOsrc+';this.SEO=SEO;this.seoBookDesc=seoBookDesc',ctx);const SEO=ctx.SEO,base=SEO.base;
// pull a piece of copy out of a source file, failing loudly if the source moved
const grab=(file,re,what)=>{const m=rd(file).match(re);if(!m)throw new Error('copy not found ('+what+') in '+file);return m[1]};
const lit=s=>vm.runInNewContext('('+s+')');
const ROOMS=lit(grab('js/controls.js',/const ROOMS=(\[[\s\S]*?\]);/,'ROOMS'));
const ABOUT=lit(grab('js/states.js',/const ABOUT=(\{[\s\S]*?\n mail:'[^']+'\});/,'ABOUT'));
const PRIVACY=lit(grab('js/states.js',/statePage\(\{title:'privacy',line:('(?:[^'\\]|\\.)*')/,'privacy line'));
const STORY=[lit(grab('js/rooms.js',/card,('the stories are still being written\.')\)/,'story card')),lit(grab('js/rooms.js',/card,('Story books will land[^']*')\)/,'story card line'))];
const HELLO=lit(grab('js/hello.js',/c,("hi, thanks for wandering into otla pages\.[^"]*")\)/,'say hello line'));
const LK=lit(grab('js/reader.js',/const LK=(\{[\s\S]*?\})\[p\.t\]/,'substack links'));const LKD=lit(grab('js/reader.js',/\[p\.t\]\|\|(\[[^\]]*\])/,'substack default'));
const HOME_D=grab('index.html',/<meta name="description" content="([^"]*)"/,'home description').replace(/&#39;/g,"'");
const FORM='https://forms.gle/b6qtMNXZrVwM4N6T7';
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const R=k=>ROOMS.find(r=>r.id==k);const url=r=>'/'+r;
const nav=`<nav id="txt-nav" aria-label="otla pages"><ul>${ROOMS.map(r=>`<li><a href="${r.id=='poetry'?'/':url(r.id)}">${r.name}</a></li>`).join('')}<li><a href="/about">about</a></li><li><a href="/resume">resume</a></li><li><a href="/say-hello">say hello</a></li><li><a href="https://buymeacoffee.com/madebyshreeraj" rel="noopener">buy me a coffee</a></li><li><a href="/privacy">privacy</a></li></ul></nav>`;
const room=(k,body='')=>`<h2>${R(k).title}</h2><p>${R(k).help}</p>${body}`;
const books=()=>`<ul>${DATA.shelf.poetry.map(([n])=>`<li><a href="/poetry/${DATA.slug(n)}">${esc(n)}</a>, ${(DATA.books[n]||[]).length} poems</li>`).join('')}</ul>`;
const pieceLink=p=>`<a href="/writing/${DATA.slug(p.t)}">${esc(p.t)}</a>`;
const mailLine=`<p>write to <a href="mailto:${ABOUT.mail}">${ABOUT.mail}</a>, or use <a href="${FORM}" rel="noopener">the say hello form</a>.</p>`;
const V={};
V['']=()=>`<p>${esc(HOME_D)}</p>`+room('poetry',books());
V.stories=()=>room('stories',`<p>${esc(STORY[0])}</p><p>${esc(STORY[1])}</p>`);
V.writing=()=>room('writing',`<ul>${DATA.pieces.map(p=>`<li>${pieceLink(p)}, ${p.k}</li>`).join('')}</ul>`);
V.guestbook=()=>room('guestbook',DATA.notes.map(n=>`<blockquote><p>${esc(n.t)}</p><p>${esc(n.by)}</p></blockquote>`).join(''));
// the privacy line carries one link (cloudflare's privacy policy): it is kept as a link, everything else is escaped text
const PRIV_LINK=(PRIVACY.match(/<a [^>]*href="([^"]+)"[^>]*>([^<]*)<\/a>/)||[]);const PRIV_TXT=PRIVACY.replace(/<a [^>]*>([^<]*)<\/a>/g,'$1');
V.privacy=()=>`<h2>privacy</h2><p>${esc(PRIV_TXT).replace('say hello','<a href="/say-hello">say hello</a>').replace(PRIV_LINK[2]?esc(PRIV_LINK[2]):'\u0000',m=>`<a href="${esc(PRIV_LINK[1])}" rel="noopener">${m}</a>`)}</p>`;
V.about=()=>`<h2>about me</h2><p>${esc(ABOUT.bio)}</p><ul>${ABOUT.links.map(([k,t,u])=>`<li>${esc(k)}: <a href="${esc(u)}"${u[0]=='/'?'':' rel="noopener me"'}>${esc(t)}</a></li>`).join('')}</ul>${mailLine}`;
V['say-hello']=()=>`<h2>say hello</h2><p>${esc(HELLO)}</p>${mailLine}`;
for(const [n] of DATA.shelf.poetry)V['poetry/'+DATA.slug(n)]=()=>`<article><h2>${esc(n)}</h2><p>${esc(ctx.seoBookDesc(n))}</p><h3>contents</h3><ol>${(DATA.books[n]||[]).map(t=>`<li>${esc(t)}</li>`).join('')}</ol></article><p>back to <a href="/">${R('poetry').title}</a></p>`;
for(const p of DATA.pieces)V['writing/'+DATA.slug(p.t)]=()=>{let b;
 if(p.k=='essay'){const tz=(DATA.teasers||{})[p.t];const lk=(LK[p.t]||LKD)[0];b=(tz?(Array.isArray(tz)?tz:[tz]).map(t=>`<p>${t}</p>`).join(''):'')+`<p><a href="${esc(lk)}" rel="noopener">Keep reading on Substack</a></p>`}
 // poem lines exactly as stored in js/data.js (the reader renders the same strings, <br> line breaks included)
 else b=((DATA.texts||{})[p.t]||[]).map(t=>`<p class="poem">${t}</p>`).join('');
 return `<article><h2>${esc(p.t)}</h2><p>${p.k=='essay'?'an essay i wrote':'a poem i wrote'}</p>${b}</article><p>back to <a href="/writing">${R('writing').title}</a></p>`};
const files={'':'index.html',about:'about.html'};for(const k of Object.keys(V))if(!files[k])files[k]='pages/'+k+'.html';
const RE=/<!--txt-->[\s\S]*?<!--\/txt-->/;let n=0;
for(const [k,f] of Object.entries(files)){const fp=path.join(root,f);let h=fs.readFileSync(fp,'utf8');
 const block=`<!--txt--><main id="txt">${nav}${V[k]()}</main><!--/txt-->`;
 if(RE.test(h))h=h.replace(RE,()=>block);else{if(!h.includes('</header>'))throw new Error('no </header> in '+f);h=h.replace('</header>',()=>'</header>\n'+block)}
 fs.writeFileSync(fp,h);n++}
// llms.txt: a plain guide for answer engines, from the same copy
const U=p=>base+p;const L=[];
L.push('# Otla Pages','',`> ${HOME_D}`,'',`Website: ${base}`,`Author: Shreeraj Narwade (${U('about')})`,'',
  'Shreeraj Narwade is an AI-native product designer with an architecture background in India. He designs and builds tools that make complicated, information-heavy things feel simple, like money, paperwork and reading.','',
 '## Rooms','',...ROOMS.map(r=>`- [${r.title}](${r.id=='poetry'?base:U(r.id)}): ${r.help}`),`- [about me](${U('about')}): ${SEO.about[1]}`,`- [resume](${U('resume')}): the resume page, with a pdf download at ${U('shreeraj-narwade-resume.pdf')}`,`- [say hello](${U('say-hello')}): ${SEO['say-hello'][1]}`,`- [privacy](${U('privacy')}): ${SEO.privacy[1]}`,'',
 '## Poetry books','',...DATA.shelf.poetry.map(([n])=>`- [${n}](${U('poetry/'+DATA.slug(n))}): ${ctx.seoBookDesc(n)}`),'',
 '## The writing room','',...DATA.pieces.map(p=>`- [${p.t}](${U('writing/'+DATA.slug(p.t))}): ${p.k}`+(p.k=='essay'?`, keep reading on Substack: ${(LK[p.t]||LKD)[0]}`:'')),'',
 '## The story shelf','',`${STORY[0]} ${STORY[1]}`,'',
 '## About me','',ABOUT.bio,'',...ABOUT.links.map(([k,t,u])=>`- ${k}: [${t}](${u[0]=='/'?U(u.slice(1)):u})`),'',
 '## Say hello','',`- Page: ${U('say-hello')}`,`- Form: ${FORM}`,`- Email: ${ABOUT.mail}`,'',
 '## Machine files','',`- Sitemap: ${U('sitemap.xml')}`,`- This file: ${U('llms.txt')}`,'');
fs.writeFileSync(path.join(root,'llms.txt'),L.join('\n'));
console.log('wrote text into',n,'pages, and llms.txt');
