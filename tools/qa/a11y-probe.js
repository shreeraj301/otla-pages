const {chromium}=require('/workspace/mo/node_modules/playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:800}});
const dump=async(tag)=>console.log('### '+tag+'\n'+await p.evaluate(()=>{const out=[];document.querySelectorAll('button,a,[role],[tabindex],input,textarea,select,h1,h2,img').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width)return;out.push([e.tagName,e.getAttribute('role')||'',e.getAttribute('tabindex')??'',(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,40),Math.round(r.width)+'x'+Math.round(r.height),e.getAttribute('aria-modal')||'',e.getAttribute('aria-hidden')||''].join(' | '))});return out.join('\n')}));
await p.goto('http://localhost:47613/index.html?welcome=0#/poetry');await p.waitForTimeout(3500);await dump('poetry');
await p.keyboard.press('Tab');await p.keyboard.press('Tab');await p.keyboard.press('Tab');
await p.goto('http://localhost:47613/index.html?welcome=0#/guestbook');await p.waitForTimeout(3500);await dump('guestbook');
await p.goto('http://localhost:47613/index.html?welcome=0#/writing');await p.waitForTimeout(3500);await dump('writing');
await b.close()})()
