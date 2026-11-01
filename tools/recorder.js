// 60fps recorder: CDP screencast frames with their own timestamps, resampled to constant 60fps,
// page sounds muxed from APP.sfx at the exact moments they fired.
const {chromium}=require('/workspace/mo/node_modules/playwright');const {execSync}=require('child_process');const fs=require('fs');const path=require('path');
const ROOT='/workspace/book-library/lofi-site';
async function record(name,query,body,{hold=4000,vw=1280,vh=800,touch=false}={}){
 const b=await chromium.launch({args:['--force-device-scale-factor=1','--autoplay-policy=no-user-gesture-required']});
 const p=await b.newPage({viewport:{width:vw,height:vh},hasTouch:touch,isMobile:false});const errs=[];p.on('pageerror',e=>errs.push(e.message));
 if(touch)await p.addInitScript(()=>addEventListener('DOMContentLoaded',()=>{const d=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:44px;height:44px;margin:-22px 0 0 -22px;border-radius:50%;background:rgba(60,40,25,.28);border:2px solid rgba(60,40,25,.45);pointer-events:none;z-index:99999;opacity:0;transition:opacity .15s';document.body.appendChild(d);const on=e=>{if(e.pointerType!='touch')return;d.style.left=e.clientX+'px';d.style.top=e.clientY+'px'};addEventListener('pointerdown',e=>{on(e);if(e.pointerType=='touch')d.style.opacity=1},true);addEventListener('pointermove',on,true);addEventListener('pointerup',e=>{if(e.pointerType=='touch')d.style.opacity=0},true);addEventListener('pointercancel',()=>d.style.opacity=0,true);const s=document.createElement('style');s.textContent='body.rec .cursor,body.rec svg.cur{}';document.head.appendChild(s)}));
 await p.goto('http://localhost:47613/index.html?'+query);await p.waitForFunction(()=>window.__ready,null,{timeout:20000});await p.evaluate(()=>document.fonts.ready);
 let X=1180,Y=770;await p.mouse.move(X,Y);await p.waitForTimeout(600);
 const dir=fs.mkdtempSync('/tmp/frames-');const frames=[];const c=await p.context().newCDPSession(p);
 c.on('Page.screencastFrame',f=>{const fn=path.join(dir,String(frames.length).padStart(6,'0')+'.jpg');fs.writeFileSync(fn,Buffer.from(f.data,'base64'));frames.push({fn,t:f.metadata.timestamp});c.send('Page.screencastFrameAck',{sessionId:f.sessionId}).catch(()=>{})});
 await c.send('Page.startScreencast',{format:'jpeg',quality:95,everyNthFrame:1});
 const W=ms=>p.waitForTimeout(ms);
 // human mouse: time based, curved, eased, updates as fast as the page accepts them
 async function mv(x,y,ms){const sx=X,sy=Y,dx=x-sx,dy=y-sy,L=Math.hypot(dx,dy);if(L<1)return;ms=ms||Math.max(380,Math.min(1100,L*1.5));const bend=(Math.random()-.5)*.16*L,nx=-dy/L,ny=dx/L;const t0=Date.now();
  for(;;){let t=(Date.now()-t0)/ms;if(t>1)t=1;const e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,a=Math.sin(Math.PI*t)*bend;await p.mouse.move(sx+dx*e+nx*a,sy+dy*e+ny*a);if(t>=1)break;await W(4)}X=x;Y=y}
 async function click(x,y,ms){await mv(x,y,ms);await W(240);await p.mouse.down();await W(140);await p.mouse.up()}
 async function key(k,after=0){await p.keyboard.press(k);if(after)await W(after)}
 // touch: stage coords mapped to the viewport, finger dot drawn while touching
 const sc=Math.min(vw/1280,vh/800),ox=(vw-1280*sc)/2,oy=(vh-800*sc)/2,V=(x,y)=>({x:x*sc+ox,y:y*sc+oy});
 const T=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(q=>({...V(q[0],q[1]),radiusX:10,radiusY:10,force:1,id:0}))});
 async function tap(x,y,hold=110){await T('touchStart',[[x,y]]);await W(hold);await T('touchEnd',[]);await W(60)}
 async function swipe(x1,y1,x2,y2,ms=380){await T('touchStart',[[x1,y1]]);const t0=Date.now();for(;;){let t=(Date.now()-t0)/ms;if(t>1)t=1;const e=1-Math.pow(1-t,2);await T('touchMove',[[x1+(x2-x1)*e,y1+(y2-y1)*e]]);if(t>=1)break;await W(8)}await T('touchEnd',[]);await W(60)}
 await W(300);const tStart=Date.now()/1000;
 const kept=[];const getSfx=()=>p.evaluate(()=>APP.sfx.filter(s=>s.name=='page-turn'&&s.on!==false).map(s=>({n:s.name,t:(performance.timeOrigin+s.t)/1000}))).catch(()=>[]);
 await body({stash:async()=>kept.push(...await getSfx()),p,mv,click,key,W,pos:()=>[X,Y],tap,swipe,bb:sel=>p.evaluate(s=>{const e=document.querySelector(s);if(!e)return null;const r=e.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]},sel)});
 await W(hold);const tEnd=Date.now()/1000;
 const sfx0=await p.evaluate(()=>APP.sfx.filter(s=>s.name=='page-turn'&&s.on!==false).map(s=>({n:s.name,t:(performance.timeOrigin+s.t)/1000})));const sfx=kept.concat(sfx0);
 await c.send('Page.stopScreencast');await b.close();
 // concat list with real durations, starting at the first frame at or before tStart
 let i0=0;for(let i=0;i<frames.length;i++)if(frames[i].t<=tStart)i0=i;const fr=frames.slice(i0).filter(f=>f.t<=tEnd);const base=tStart;
 let list='ffconcat version 1.0\n';for(let i=0;i<fr.length;i++){const st=Math.max(fr[i].t,base),en=i+1<fr.length?fr[i+1].t:tEnd;list+=`file '${fr[i].fn}'\nduration ${Math.max(0.001,en-st).toFixed(6)}\n`}list+=`file '${fr[fr.length-1].fn}'\n`;
 fs.writeFileSync(dir+'/list.txt',list);const dur=(tEnd-base).toFixed(3);const out=`${ROOT}/clips/${name}.mp4`;
 const vid=dir+'/v.mp4';execSync(`ffmpeg -y -loglevel error -f concat -safe 0 -i ${dir}/list.txt -t ${dur} -vf "fps=60,scale=1280:800:flags=lanczos:force_original_aspect_ratio=decrease,pad=1280:800:(ow-iw)/2:(oh-ih)/2:color=0x2b2622,format=yuv420p" -c:v libx264 -preset slow -crf 16 -r 60 ${vid}`);
 const hits=sfx.filter(s=>s.t>=base&&s.t<=tEnd);
 if(hits.length){const snd=`${ROOT}/sound/page-turn.mp3`;const ins=hits.map(()=>`-i ${snd}`).join(' ');const fl=hits.map((s,i)=>{const d=Math.round((s.t-base)*1000);return `[${i+1}:a]volume=0.5,adelay=${d}|${d}[a${i}]`}).join(';');
  execSync(`ffmpeg -y -loglevel error -i ${vid} ${ins} -filter_complex "${fl};${hits.map((_,i)=>`[a${i}]`).join('')}amix=inputs=${hits.length}:normalize=0:duration=longest,apad[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart ${out}`)}
 else execSync(`ffmpeg -y -loglevel error -i ${vid} -c copy -movflags +faststart ${out}`);
 const n=fr.length,real=n/(tEnd-base);console.log(JSON.stringify({out,dur,captured:n,capturedFps:+real.toFixed(1),sounds:hits.length,errs}));fs.rmSync(dir,{recursive:true,force:true});return out}
module.exports={record};
