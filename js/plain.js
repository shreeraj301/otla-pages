// Plain layout below 1024px: the same rooms as a calm single column
function plainLayout(){const sk=document.querySelector('.skip');if(sk)sk.remove();document.body.style.overflow='auto';const st=document.getElementById('stage');if(st)st.style.display='none';
 const css=H('style',{},document.head,`#plain{font-family:'EB Garamond',serif;color:#2e2a26;max-width:680px;margin:0 auto;padding:24px 22px 60px}
 #plain h1{font-family:'EB Garamond',serif;font-weight:500;font-weight:400;font-size:36px;margin:28px 0 4px}#plain .help{font:16px Kalam,cursive;color:#5a534b;margin:0 0 16px}
 #plain .top{display:flex;justify-content:space-between;align-items:center}#plain .wm{font-size:26px}
 #plain .row{display:flex;gap:12px;align-items:center;padding:12px 4px;border-bottom:1.3px solid #c9c0b3;font-size:20px}
 #plain .sp{width:16px;height:46px;border:1.5px solid #2e2a26;border-radius:2px 3px 2px 3px}#plain .k{font:13px Kalam,cursive;letter-spacing:.12em;color:#83531a;width:46px}
 #plain .note{font-family:Kalam,cursive;font-size:17px;border:1.3px solid #2e2a26;border-radius:4px 7px 3px 6px;padding:12px 14px;margin:10px 0;background:#fbf7ef}`);
 const p=H('div',{},document.body);p.id='plain';
 p.innerHTML=`<div class="top"><span class="wm">Otla Pages</span><span class="hand" style="color:#2e2a26;font-size:18px">${APP.sound?DIYA_LABEL.on:DIYA_LABEL.off}</span></div>
 <h1>the poetry shelf</h1>${DATA.shelf.poetry.map(([t,c])=>`<div class="row"><span class="sp" style="background:${c}cc"></span>${t}</div>`).join('')}
 <h1>the story shelf</h1><div class="note">The stories are still being written.</div>
 <h1>the writing room</h1>${DATA.pieces.map(x=>`<div class="row"><span class="k">${x.k}</span>${x.t}</div>`).join('')}
 <h1>the guestbook wall</h1>${DATA.notes.map(n=>`<div class="note case">${n.t}<div style="text-align:right;color:#7a3a20">${n.by}</div></div>`).join('')}`}
