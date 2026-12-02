// buy me a coffee: one drawn link, bottom left, opposite the cassette.
// it opens the buy me a coffee page in a new tab. nothing is loaded from their site, and payment happens there.
const COFFEE_URL='https://buymeacoffee.com/madebyshreeraj',COFFEE_WORDS='buy me a coffee';
function buildCoffee(L){
 // padding: 14 left of the cup, 10 between cup and words, 16 right of the words. the width follows the measured words
 const FS=20,CUP=24,PL=14,GAP=10,PR=16,BH=48;
 const cv=document.createElement('canvas').getContext('2d');cv.font=FS+'px Kalam';
 const TX=PL+CUP+GAP,BW=Math.round(TX+cv.measureText(COFFEE_WORDS).width+PR);
 // 50 from the left edge, the same margin the cassette keeps on the right; bottom edge on the cassette's bottom edge (680 + 88)
 const a=H('a',{left:'50px',top:768-BH+'px',width:BW+'px',height:BH+'px',pointerEvents:'auto',display:'block',textDecoration:'none'},L);
 a.className='ctl coffee'+(RM?' rm':'');a.href=COFFEE_URL;a.target='_blank';a.rel='noopener';a.setAttribute('aria-label',COFFEE_WORDS+', opens in a new tab');
 ring(a,BW,BH,131);
 const s=S('svg',{width:BW,height:BH,viewBox:`0 0 ${BW} ${BH}`,class:'face',style:'overflow:visible;display:block'},a);
 lampWash(s,3,3,BW-6,BH-6,.6,132);
 // the pill: an ink line at the cassette box's weight, then a second, lighter pass with its own wobble (as roughen() does for form buttons)
 seed(133);inkPath(s,wobRect(1,1,BW-2,BH-2,[1,1,1,1],22),{'stroke-width':1.5});
 inkPath(s,wobRect(2,1.5,BW-3.5,BH-3,[1.3,1.3,1.3,1.3],22),{'stroke-width':.9,opacity:.5,filter:'url(#rough2)'});
 // our own takeaway cup, drawn in a 24 x 34 box starting at x = PL, y = 7
 const g=S('g',{transform:`translate(${PL} 7)`},s);
 washPath(g,'M5.4 20 Q9 17.6 12.4 19.6 Q16 21.6 19 19 L17.8 31.4 Q12 33.4 6.4 31.4 Z',C.lamp,.6);
 inkPath(g,'M3.6 12.6 L5.8 32 Q12 34.6 18.2 32 L20.4 12.6',{'stroke-width':1.5});
 inkPath(g,'M2.2 8.2 L21.8 8.2 Q23.4 10.4 21.8 12.6 L2.2 12.6 Q0.6 10.4 2.2 8.2 Z',{'stroke-width':1.4});
 inkPath(g,'M5 8.2 L6 4.4 Q12 3 18 4.4 L19 8.2',{'stroke-width':1.3});
 // steam: three wisps above the lid, shown on hover and keyboard focus (site.css)
 const st=S('g',{class:'steam'},g);
 inkPath(st,'M7 1.2 Q5.2 -1.6 7.2 -4.4 Q8.8 -6.8 7.4 -9.2',{stroke:'#8d8478','stroke-width':1.6});
 inkPath(st,'M12 0.6 Q10 -2.6 12.4 -5.8 Q14.4 -8.6 12.6 -11.8',{stroke:'#8d8478','stroke-width':1.7});
 inkPath(st,'M17 1.2 Q19 -1.6 16.8 -4.4 Q15 -6.8 16.6 -9.2',{stroke:'#8d8478','stroke-width':1.6});
 const t=S('text',{x:TX,y:31,fill:C.mittiDeep,'font-size':FS,'font-family':'Kalam'},s);t.textContent=COFFEE_WORDS;
 APP.coffee=a;return a}
