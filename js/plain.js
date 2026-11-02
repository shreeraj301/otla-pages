// Plain layout below 1024px: the same rooms as a calm single column
function plainLayout(){const sk=document.querySelector('.skip');if(sk)sk.remove();document.body.style.overflow='auto';const st=document.getElementById('stage');if(st)st.style.display='none';
 const css=H('style',{},document.head,`#plain{font-family:'EB Garamond',serif;color:#2e2a26;max-width:680px;margin:0 auto;padding:24px 22px 60px}
 #plain h2{font-family:'EB Garamond',serif;font-weight:500;font-weight:400;font-size:36px;margin:28px 0 4px}#plain .help{font:16px Kalam,cursive;color:#5a534b;margin:0 0 16px}
 #plain .top{display:flex;justify-content:space-between;align-items:center}#plain .wm{display:block;width:212px;max-width:55%;height:auto}
 #plain .row{display:flex;gap:12px;align-items:center;padding:12px 4px;border-bottom:1.3px solid #c9c0b3;font-size:20px}
 #plain .sp{width:16px;height:46px;border:1.5px solid #2e2a26;border-radius:2px 3px 2px 3px}#plain .k{font:13px Kalam,cursive;letter-spacing:.12em;color:#83531a;width:46px}
 #plain .note{font-family:Kalam,cursive;font-size:17px;border:1.3px solid #2e2a26;border-radius:4px 7px 3px 6px;padding:12px 14px;margin:10px 0;background:#fbf7ef}`);
 const p=H('div',{},document.body);p.id='plain';const nf=window.OTLA404?`<h2>this page wandered off.</h2><div class="help">there is a gap on the shelf where it used to be. the link may be old, or the page may have moved. <a href="/" style="color:#7a3a20">back to the shelves</a></div>`:'';
 p.innerHTML=`<div class="top"><img class="wm" src="img/wordmark.svg" alt="otla pages" width="212" height="38"><span class="hand" style="color:#2e2a26;font-size:18px">${APP.sound?DIYA_LABEL.on:DIYA_LABEL.off}</span></div>${nf}
 <h2>the poetry shelf</h2>${DATA.shelf.poetry.map(([t,c])=>`<div class="row"><span class="sp" style="background:${c}cc"></span>${t}</div>`).join('')}
 <h2>the story shelf</h2><div class="note">The stories are still being written.</div>
 <h2>the writing room</h2>${DATA.pieces.map(x=>`<div class="row"><span class="k">${x.k}</span>${x.t}</div>`).join('')}
 <h2>the guestbook wall</h2>${DATA.notes.map(n=>`<div class="note case">${escHtml(n.t)}<div style="text-align:right;color:#7a3a20">${escHtml(n.by)}</div></div>`).join('')}
 <h2>about me</h2><img src="/img/portrait.webp?v=20261103a" srcset="/img/portrait.webp?v=20261103a 2x, /img/portrait@3x.webp?v=20261103a 3x" width="150" height="200" loading="lazy" decoding="async" alt="a sketch of me, smiling, in glasses and a jacket" style="display:block;margin:4px 0 10px;mix-blend-mode:multiply"><div class="help" id="plain-about">${ABOUT.bio}</div>${ABOUT.links.map(([k,t,u])=>`<div class="row"><span class="k" style="width:96px;flex:none">${k}</span><a href="${u}"${u[0]=='/'?'':' target="_blank" rel="noopener me"'} style="color:#2e2a26">${t}</a></div>`).join('')}<div class="help" style="margin-top:14px">write to <a href="mailto:${ABOUT.mail}" style="color:#7a3a20">${ABOUT.mail}</a>. the full page: <a href="/about" style="color:#7a3a20">about me</a>. my resume: <a href="/resume" style="color:#7a3a20">resume</a>. or <a href="/say-hello" style="color:#7a3a20">say hello</a></div>`}
// phones: the rooms are drawn for bigger screens, so a short note instead of the rooms (no plain-text link here)
function phonePage(){const sk=document.querySelector('.skip');if(sk)sk.remove();document.body.style.overflow='auto';const st=document.getElementById('stage');if(st)st.style.display='none';
 H('style',{},document.head,`#phone{box-sizing:border-box;min-height:100vh;max-width:520px;margin:0 auto;padding:22vh 28px 60px;color:#2e2a26}
 #phone .wm{display:block;width:211px;max-width:70%;height:auto;margin:0 0 28px}#phone h1{font-family:'EB Garamond',serif;font-weight:500;font-size:34px;line-height:40px;margin:0 0 18px}
 #phone p{font:19px/30px Kalam,cursive;color:#5a534b;margin:0}`);
 {const ph=document.getElementById('pg-h1');if(ph)ph.remove()}const p=H('main',{},document.body);p.id='phone';p.innerHTML='<img class="wm" src="img/wordmark.svg" alt="otla pages" width="211" height="37"><h1>otla pages is a room, not a feed.</h1><p>it\'s drawn for bigger screens. for the full experience, come back on a laptop, desktop or tablet.</p>'}
