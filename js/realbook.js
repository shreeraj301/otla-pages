// Real poetry books: covers, spines and interior pages rendered from the final PDFs (books/*.webp, 8 pages per sheet, 4x2)
const REAL={
 'The Universe Between Us':{key:'universe',n:60,bg:'#1b2747',fg:'#efe6d2',acc:'#d9c48f',motif:'stars'},
 'Window Seat, Facing Backward':{key:'window',n:84,bg:'#efe6d4',fg:'#2e2a26',acc:'#b24a36',motif:'window'},
 'Learning You by Heart':{key:'learning',n:162,bg:'#21402f',fg:'#efe6d2',acc:'#d39a8f',motif:'heart'},
 'Two Time Zones From Home':{key:'twotz',n:146,bg:'#2d3160',fg:'#efe6d2',acc:'#d2a64e',motif:'watch'}};
const sheetURL=(key,i)=>'books/'+key+'-'+String(Math.floor(i/8)).padStart(2,'0')+'.webp';
function realPreload(R,idx){(realPreload.c||(realPreload.c=new Set()));idx.forEach(i=>{if(i<2||i>R.n-2)return;const u=sheetURL(R.key,i);if(realPreload.c.has(u))return;realPreload.c.add(u);const im=new Image();im.decoding='async';im.src=u;(realPreload.keep||(realPreload.keep=[])).push(im)})}
// spreads: interior pages 3..n-1 of the PDF (page 2 is the blank inside of the cover in all four); the half title opens on the right
function realPages(title){const R=REAL[title],last=R.n-2,k=R.key,P=[{l:{img:-1,key:k},r:{img:2,key:k}}];for(let i=3;i<=last;i+=2)P.push({l:{img:i,key:k},r:{img:i+1<=last?i+1:-1,key:k}});P.real=R;return P}
function realPage(pw,ph,side,o){const key=o.key;const e=H('div',{position:'absolute',left:0,top:0,width:pw+'px',height:ph+'px',background:C.page,overflow:'hidden'});
 if(o.img>=0){const c=(o.img%8)%4,r=Math.floor((o.img%8)/4);H('div',{position:'absolute',inset:0,backgroundImage:`url(${sheetURL(key,o.img)})`,backgroundSize:'400% 200%',backgroundPosition:`${c/3*100}% ${r*100}%`,backgroundColor:C.page},e)}
 const g=side=='r';H('div',{position:'absolute',inset:0,background:`linear-gradient(${g?90:270}deg,rgba(46,42,38,.26),rgba(46,42,38,.08) 5%,rgba(46,42,38,0) 16%,rgba(46,42,38,0) 96%,rgba(46,42,38,.05))`,pointerEvents:'none'},e);
 const s=S('svg',{width:pw,height:ph,style:'position:absolute;left:0;top:0;overflow:visible;pointer-events:none'},e);seed(g?33:34);inkPath(s,wobRect(0,0,pw,ph,[.8,.8,.8,.8],26),{'stroke-width':1,opacity:.45,filter:''});return e}
// cover: the real front (or back) cover image inside a hand-drawn wobbly edge
function realCover(w,h,R,back){const s=S('svg',{width:w,height:h,viewBox:`0 0 ${w} ${h}`,style:'position:absolute;left:0;top:0;overflow:visible'});const id='rc'+R.key+(back?'b':'f')+(++realCover.n);
 seed(back?61:62);const d=wobRect(1.5,1.5,w-3,h-3,[1,1,1,1],30);const cp=S('clipPath',{id},S('defs',{},s));S('path',{d},cp);
 S('path',{d,fill:R.bg},s);const im=S('image',{x:0,y:0,width:w,height:h,preserveAspectRatio:'none','clip-path':`url(#${id})`},s);im.setAttribute('href','books/'+R.key+(back?'-back':'-front')+'.webp');
 inkPath(s,d,{'stroke-width':1.8,filter:''});return s}
realCover.n=0;
// spine: colours, title and motif taken from the real cover, drawn in the rough shelf style
function realSpine(w,h,R){const s=S('svg',{width:w,height:h,viewBox:`0 0 ${w} ${h}`,style:'position:absolute;left:0;top:0;overflow:visible'});seed(R.n*3+7);
 const d=wobRect(1.2,1.2,w-2.4,h-2.4,[.8,.8,.8,.8],30);S('path',{d,fill:R.bg},s);washPath(s,d,R.bg,.5);inkPath(s,d,{'stroke-width':1.3,filter:''});
 inkPath(s,`M3 ${h*.12} Q${w/2} ${h*.12+jit(1)} ${w-3} ${h*.12}`,{stroke:R.acc,'stroke-width':.9,filter:''});inkPath(s,`M3 ${h*.88} Q${w/2} ${h*.88+jit(1)} ${w-3} ${h*.88}`,{stroke:R.acc,'stroke-width':.9,filter:''});
 const m=R.motif,cx=w/2,my=h*.065;
 if(m=='stars'){[[-4,-2,1.1],[3,2,.8],[5,-3,.6]].forEach(([dx,dy,r])=>S('circle',{cx:cx+dx,cy:my+dy,r,fill:R.acc},s))}
 else if(m=='window'){inkPath(s,wobRect(cx-5.5,my-4,11,8,[.4,.4,.4,.4],10),{stroke:R.acc,'stroke-width':1,filter:''})}
 else if(m=='heart'){S('path',{d:`M${cx} ${my+3.5} C${cx-6} ${my-1} ${cx-3} ${my-5} ${cx} ${my-2} C${cx+3} ${my-5} ${cx+6} ${my-1} ${cx} ${my+3.5}Z`,fill:R.acc},s)}
 else{S('circle',{cx,cy:my,r:4,fill:'none',stroke:R.acc,'stroke-width':1},s);inkPath(s,`M${cx} ${my} L${cx} ${my-2.6} M${cx} ${my} L${cx+1.8} ${my+.8}`,{stroke:R.acc,'stroke-width':.8,filter:''})}
 const t=S('text',{x:0,y:0,'text-anchor':'middle','dominant-baseline':'central',fill:R.fg,'font-size':Math.min(11.5,w*.42),'font-family':'EB Garamond','font-style':'italic','letter-spacing':'.4',transform:`translate(${cx} ${h*.5}) rotate(90)`},s);t.textContent=Object.keys(REAL).find(k=>REAL[k]===R).toLowerCase();
 const fit=()=>{try{const L=t.getComputedTextLength(),room=h*.7;if(L>room)t.setAttribute('font-size',(+t.getAttribute('font-size')*room/L).toFixed(2))}catch(e){}};requestAnimationFrame(fit);
 const a=S('text',{x:cx,y:h*.94,'text-anchor':'middle',fill:R.acc,'font-size':6.5,'font-family':'EB Garamond','letter-spacing':'.6'},s);a.textContent='sn';return s}
