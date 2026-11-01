// Lamp corner (background option D): warm white wall with a rough amber watercolour wash pooling into the corners.
// Wall only: the wash is the lowest layer of the stage, every surface above it (shelf, books, cards, notes, drawer, spreads) is opaque.
(function(){
const o={base:'#f7eedf',wash:'#c48a4a',f:.005,oct:4,a:.09,bloom:'radial-gradient(ellipse 95% 90% at 50% 45%, rgba(0,0,0,0) 45%, rgba(176,118,52,.19) 100%)'};
C.shelfBack=C.paper;// the shelf keeps its original paper colour
C.paper=o.base;C.gold='#83531a';
const hx=o.wash.match(/\w\w/g).map(h=>(parseInt(h,16)/255).toFixed(3));
const thr=o.sparse?'0 0 0 9 -5.2':'0 0 0 5 -2.1';
const svg=`<svg xmlns='http://www.w3.org/2000/svg' width='1600' height='1000'><filter id='w' x='0' y='0' width='100%' height='100%'>
<feTurbulence type='fractalNoise' baseFrequency='${o.f}' numOctaves='${o.oct}' seed='7' result='n'/>
<feColorMatrix in='n' type='matrix' values='0 0 0 0 ${hx[0]} 0 0 0 0 ${hx[1]} 0 0 0 0 ${hx[2]} ${thr}' result='b'/>
<feTurbulence type='fractalNoise' baseFrequency='.04' numOctaves='2' seed='3' result='r'/>
<feDisplacementMap in='b' in2='r' scale='18' xChannelSelector='R' yChannelSelector='G' result='d'/>
<feMorphology in='d' operator='erode' radius='3' result='e'/>
<feComposite in='d' in2='e' operator='out' result='edge'/>
<feGaussianBlur in='edge' stdDeviation='1.2' result='eb'/>
<feComponentTransfer in='d' result='body'><feFuncA type='linear' slope='${o.a*1.1}'/></feComponentTransfer>
<feComponentTransfer in='eb' result='pool'><feFuncA type='linear' slope='${o.a*2.6}'/></feComponentTransfer>
<feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='11' result='g'/>
<feColorMatrix in='g' type='matrix' values='0 0 0 0 .45 0 0 0 0 .36 0 0 0 0 .25 0 0 0 -.9 .55' result='grain'/>
<feComponentTransfer in='grain' result='gr'><feFuncA type='linear' slope='.06'/></feComponentTransfer>
<feMerge><feMergeNode in='body'/><feMergeNode in='pool'/><feMergeNode in='gr'/></feMerge></filter>
<rect width='100%' height='100%' filter='url(#w)'/></svg>`;
const url='url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
window.WALL_BG=o.bloom+','+url+' center/cover no-repeat';
const css=document.createElement('style');css.textContent=`html,body{background:${o.base}!important}`;document.head.appendChild(css);
})();
function wallLayer(st){const d=H('div',{position:'absolute',inset:'0',pointerEvents:'none',background:window.WALL_BG,zIndex:0});d.id='wall';st.insertBefore(d,st.firstChild);return d}
