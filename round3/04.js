// A printer's leaf, with an embroidered bookmark down its spine.
export function mount(root) {
  root.id='leaf'
  root.innerHTML=`<style>
    body{padding:0}
    #leaf{--paper:#eee7d3;--ochre:#dcba67;max-width:1090px;margin:0 auto;padding:0 32px 68px;display:grid;grid-template-columns:145px 1fr;column-gap:clamp(40px,7vw,95px);grid-template-rows:auto 1fr;min-height:100svh;color:var(--paper)}
    #leaf canvas{image-rendering:pixelated;display:block}
    #leaf .spine{grid-area:1/1/3/2;width:100%;align-self:start}
    #leaf nav{justify-content:flex-start;gap:6px;margin-top:clamp(28px,7vh,84px);align-items:center}
    #leaf nav a{border:1px solid #675338;border-top-color:#987a49;color:#e8e2d2;background:#0b0907;letter-spacing:.015em;text-transform:none;font:400 17px/1 var(--ustav);padding:9px 12px;box-shadow:inset 0 1px #21180f;text-align:center}
    #leaf nav a:nth-child(n+6){border-color:#655d51;color:var(--ochre)}
    #leaf nav a:is(:hover,:focus-visible){background:var(--paper);border-color:var(--paper);color:#110e09;box-shadow:none}
    #leaf article{align-self:center;min-width:0;padding:60px 0 9vh}
    #leaf h1{margin:0;width:min(95%,580px)}
    #leaf h1 canvas{width:100%}
    #leaf .author{letter-spacing:.18em;text-transform:uppercase;font:700 12px var(--mono);margin-top:21px}
    #leaf .author span{color:var(--ochre)}#leaf .author span:last-child{color:#db925c}
    #leaf p{font:400 clamp(21px,2.3vw,27px)/1.48 Georgia,'Times New Roman',serif;max-width:39ch;color:#e2dac7;margin:50px 0 0;text-wrap:pretty}
    #leaf p::first-letter{float:left;font:400 3.05em/.84 var(--ustav);color:var(--ochre);margin:5px 9px 0 0}
    #leaf .end{display:block;margin-top:32px;font:italic 18px Georgia,serif;color:#c79971}
    @media(max-width:1050px){#leaf nav{display:grid;grid-template-columns:repeat(4,1fr);gap:5px}#leaf nav a{padding:10px 3px}#leaf{grid-template-columns:120px minmax(0,1fr);column-gap:40px}}
    @media(max-width:690px){#leaf{padding:0 14px 74px;grid-template-columns:62px 1fr;column-gap:17px;grid-template-rows:auto 1fr}#leaf nav{grid-column:1/3;grid-row:1;margin:18px 0 0;gap:4px}#leaf nav a{font-size:14px;padding:10px 1px}#leaf .spine{grid-row:2;align-self:center;margin-top:12px}#leaf article{padding:42px 0 20px}#leaf h1{width:100%}#leaf .author{font-size:10px;letter-spacing:.055em;margin-top:14px}#leaf p{font-size:19px;line-height:1.45;margin-top:32px}#leaf p::first-letter{font-size:2.8em}#leaf .end{font-size:16px;margin-top:20px}}
  </style>
  <canvas class="spine" width="59" height="310" role="img" aria-label="An embroidered Analav cross with the letters ІС ХС НИ КА"></canvas>
  <nav aria-label="Site"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a><a href="./embroidery.html">Embroidery</a><a href="./lab.html">Lab</a><a href="./#archive">Archive</a></nav>
  <article>
    <h1 aria-label="MOGY.LA"><canvas width="96" height="19" aria-hidden="true"></canvas></h1>
    <div class="author"><span>Gold</span> · Silver · <span>Copper</span></div>
    <p>I write programs to play with words, from a dictionary of Ruthenian to a Lisp of my own. When I get tired of words, I make games.</p>
    <span class="end">Thank you for stopping by.</span>
  </article>`
  const [s,t]=[...root.querySelectorAll('canvas')].map(el=>el.getContext('2d'))
  const bone='#e8e2d2',gold='#dcba67',copper='#c5824f',shade='#69503a'
  function box(ctx,ink,x,y,w=1,h=1){ctx.fillStyle=ink;ctx.fillRect(x,y,w,h)}
  // Cut the stems, spurs and lozenges of each capital on an integer grid.
  function stroke(ink,x,y,X,Y,w=1,h=1){
    const length=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
    for(let i=0;i<=length;i++)box(t,ink,Math.round(x+(X-x)*i/length),Math.round(y+(Y-y)*i/length),w,h)
  }
  function stem(x,y=3,end=14,ink=bone){
    box(t,ink,x,y,3,end-y+1);stroke(ink,x-1,y+1,x+2,y-2,2);stroke(ink,x-1,end+1,x+2,end-2,2)
  }
  function foot(x,ink=bone){stroke(ink,x,14,x+3,17,2);stroke(ink,x+3,17,x+6,14,2)}
  stem(2,3,15,gold);stem(9,3,14,gold);stem(16,3,15,gold)
  stroke(gold,4,1,10,7,2,2);stroke(gold,11,1,17,7,2,2);stroke(gold,0,17,6,15,2);stroke(gold,15,17,20,15)
  function bowl(x,open){
    box(t,bone,x,5,3,10);stroke(bone,x,5,x+6,1,2,2);stroke(bone,x+6,1,x+10,4,2,2)
    stroke(bone,x,13,x+5,17,2,2);stroke(bone,x+5,17,x+10,14,2,2)
    box(t,bone,x+9,open?9:4,3,open?6:11);box(t,bone,x+5,5,1,10)
    if(open)stroke(bone,x+6,10,x+12,8,1,2)
  }
  bowl(23,false);bowl(38,true)
  stem(54,3,8);stem(63,3,8);stroke(bone,54,7,59,11,3,2);stroke(bone,63,7,59,11,3,2);box(t,bone,59,10,3,6);foot(57)
  stroke(copper,65,16,67,14,2,2);stroke(copper,67,14,69,16,1,2)
  stem(72);stroke(bone,71,17,75,14,2);stroke(bone,75,14,79,16,2,2);stroke(bone,79,16,82,13,2)
  stem(84,6,16);stem(92,4,16);stroke(bone,84,5,90,1,2,2);stroke(bone,90,1,93,4,2,2);stroke(bone,85,11,93,8,2,2)

  const sew=(x,y,ink=bone,w=1,h=1)=>box(s,ink,x,y,w,h)
  function diamond(y,r,ink){for(let i=-r;i<=r;i++)for(const side of [-1,1])sew(29+i,y+side*(r-Math.abs(i)),ink)}
  function cross(y,r){
    sew(28,y-r,gold,3,2*r+9);sew(29,y-r,bone,1,2*r+9)
    sew(29-r,y,bone,2*r+1,3);sew(29-(r>>1),y-7,bone,2*(r>>1)+1,2)
    for(let i=-6;i<=6;i++)sew(29+i,y+11+Math.floor(i/3),bone,1,2)
  }
  for(let y=0;y<272;y++)for(const side of [-1,1]){
    sew(29+side*28,y,shade);sew(29+side*22,y,y%4?shade:gold)
    sew(29+side*(24+Math.abs(y%6-3)),y,y%6?copper:bone)
  }
  for(const y of [25,72,205,252]){
    diamond(y,20,copper);diamond(y,17,shade);diamond(y,13,bone);diamond(y,9,gold)
    sew(29,y-6,bone,1,13);sew(24,y,bone,11);sew(27,y-4,bone,5)
    for(let i=-2;i<=2;i++)sew(29+i,y+3+Math.floor(i/2),gold)
  }
  cross(127,15)
  for(let i=0;i<37;i++)for(const side of [-1,1])sew(29+side*(15-Math.floor(i/4)),133+i,copper)
  for(let i=0;i<3;i++)sew(25-i*5,150+i*4,bone,9+i*10,2)
  const letters=[[7,2,2,2,2,2,7],[7,4,4,4,4,4,7],[5,5,5,2,5,5,5],[5,5,5,7,5,5,5],[5,5,7,7,7,5,5],[5,5,6,4,6,5,5],[2,5,5,7,5,5,5]]
  for(const [x,y,i] of [[11,111,0],[16,111,1],[39,111,2],[44,111,1],[12,137,3],[17,137,4],[39,137,5],[44,137,6]]){
    letters[i].forEach((row,j)=>{for(let k=0;k<3;k++)if(row&(4>>k))sew(x+k,y+j,bone)})
  }
  for(let x=1;x<=57;x++){
    const edge=272+Math.floor((28-Math.abs(x-29))*.8)
    sew(x,edge,gold,1,2);if(x%2)sew(x,edge+3,x%4===1?shade:copper,1,8+x%5)
  }
  diamond(278,6,gold)
}
