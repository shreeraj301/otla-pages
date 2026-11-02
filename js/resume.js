// resume (batch 8): the wall, a hand-inked outline round the paper sheet, tap to zoom, back to where you came from
(function(){
const wall=H('div',{background:WALL_BG+',#f7eedf'},document.body);wall.id='rs-wall';document.body.prepend(wall);
const sh=document.getElementById('sheet'),zw=document.getElementById('rs-zoom');let fr=null;
function frame(){if(fr)fr.remove();const w=sh.offsetWidth,h=sh.offsetHeight;fr=S('svg',{width:w,height:h,class:'rs-frame','aria-hidden':'true'});sh.prepend(fr);
 _s=41;washPath(fr,wobRect(8,12,w,h,[2,2,2,2]),C.mitti,.12);inkPath(fr,wobRect(-3,-3,w+6,h+6,[1.6,1.6,1.6,1.6],22));
 _s=57;const sr=sh.getBoundingClientRect(),z=parseFloat(getComputedStyle(zw).zoom)||1;
 sh.querySelectorAll('h2').forEach(e=>{const r=e.getBoundingClientRect();const x=(r.left-sr.left)/z,yy=(r.bottom-sr.top)/z-3;washPath(fr,wobRect(x-4,yy-6,r.width/z+8,8,[1,1,1,1],12),C.wash,.38)})}
document.fonts.ready.then(frame);addEventListener('resize',()=>{if(!document.body.classList.contains('zoomed'))frame()});
// zoom: the sheet grows 1.7x and the spot you tapped stays under your finger
const Z=1.7;sh.addEventListener('click',e=>{if(e.target.closest('a'))return;const on=!document.body.classList.contains('zoomed');
 const r=sh.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fy=(e.clientY-r.top)/r.height;
 document.body.classList.toggle('zoomed',on);zw.style.width=on?sh.offsetWidth+'px':'';zw.style.maxWidth=on?'none':'';zw.style.zoom=on?Z:'';
 const r2=sh.getBoundingClientRect();scrollBy(r2.left+fx*r2.width-e.clientX,r2.top+fy*r2.height-e.clientY);
 document.getElementById('rs-hint').textContent=on?'tap the page again to zoom out':'tap the page to zoom in, tap again to zoom out'});
// back: step back if we came from inside otla pages, otherwise go to the about page
const bk=document.getElementById('rs-back');bk.addEventListener('click',e=>{try{if(document.referrer&&new URL(document.referrer).origin==location.origin&&history.length>1){e.preventDefault();history.back()}}catch(_){}});
addEventListener('keydown',e=>{if(e.key=='Escape'){if(document.body.classList.contains('zoomed'))sh.click();else bk.click()}});
addEventListener('keydown',()=>document.body.classList.add('kbd'),{once:true});
})();
