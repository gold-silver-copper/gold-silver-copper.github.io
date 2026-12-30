// Desk by candlelight
export function mount(root) {
  root.id='candle-desk'
  root.innerHTML=`<style>
    body{padding:0}
    #candle-desk{margin:0 auto;max-width:none;min-height:100svh;padding:0 0 68px;display:flex;flex-direction:column;align-items:center;color:#eee6d2}
    #candle-desk canvas{display:block;image-rendering:pixelated;max-width:100%}
    #candle-desk .hem{width:100%;height:28px;background-repeat:repeat-x;background-position:center;image-rendering:pixelated}
    #candle-desk .head{width:min(1040px,92%);display:flex;justify-content:space-between;align-items:center;gap:18px;margin:clamp(20px,4vh,46px) 0}
    #candle-desk h1{margin:0;flex:none}
    #candle-desk nav{gap:5px}
    #candle-desk nav a{display:grid;place-items:center;color:#e8e2d2;font:700 12px/1 var(--mono);letter-spacing:0;text-transform:none;padding:10px 12px;min-height:35px;border:1px solid #56493b;border-top-color:#8c7353;background:#0c0b09;box-shadow:inset 0 1px #241d16}
    #candle-desk nav a:nth-child(6){margin-left:12px}
    #candle-desk nav a:nth-child(n+6){color:#e9c17b}
    #candle-desk nav a:is(:hover,:focus-visible){background:#efd596;color:black;border-color:#fff1cf;box-shadow:none}
    #candle-desk article{display:flex;align-items:center;justify-content:center;flex:1;gap:clamp(24px,5vw,72px);width:min(900px,89vw);padding:40px 0 64px}
    #candle-desk .scene{width:clamp(280px,29vw,360px);height:auto;flex:none}
    #candle-desk h3{font:400 clamp(31px,4vw,50px)/1 var(--ustav);margin:0 0 16px}
    #candle-desk p{max-width:40ch;font:400 clamp(14px,1.4vw,16px)/1.8 var(--mono);color:#ccc5b6;margin:0}
    #candle-desk .by{font:bold 13px/1.6 var(--mono);letter-spacing:.1em;margin-top:20px;color:#d3cec2}
    #candle-desk .by b{color:#e4bf59}#candle-desk .by b:last-child{color:#de9055}
    @media(max-width:1050px){#candle-desk .head{flex-direction:column}}
    @media(max-width:760px){#candle-desk .head{margin:18px 0 0}#candle-desk nav{display:grid;grid-template-columns:repeat(4,1fr);width:min(100%,520px);gap:4px}#candle-desk nav a{padding:9px 1px;font-size:11px}#candle-desk nav a:nth-child(6){margin:0}#candle-desk article{flex-direction:column;gap:20px;text-align:center;padding:30px 0}#candle-desk .scene{width:228px}#candle-desk .by{margin-top:12px}#candle-desk h3{margin-bottom:10px}}
  </style>
  <div class="hem"></div>
  <div class="head"><h1 aria-label="MOGY.LA"><canvas width="39" height="7" style="width:156px" aria-hidden="true"></canvas></h1>
    <nav aria-label="Site"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a><a href="./embroidery.html">Embroidery</a><a href="./lab.html">Lab</a><a href="./#archive">Archive</a></nav>
  </div>
  <article>
    <canvas class="scene" width="120" height="92" role="img" aria-label="A tiny computer and candle on an embroidered desk cloth"></canvas>
    <div><h3>Welcome to my desk.</h3>
    <p>I make games, little languages and demos. I like old computers and old books, and sometimes I try to fit one inside the other.</p>
    <div class="by">— <b>gold</b> silver <b>copper</b></div></div>
  </article><div class="hem"></div>`
  const [logo,c]=[...root.querySelectorAll('canvas')].map(el=>el.getContext('2d'))
  const bone='#e8e2d2',gold='#edbc58',copper='#bd7440',dark='#15100e',shade='#6b422b'
  const letters=[[17,27,21,21,17,17,17],[14,17,17,17,17,17,14],[15,16,16,23,17,17,15],[17,17,17,10,4,4,4],[0,0,0,0,0,24,24],[16,16,16,16,16,16,31],[14,17,17,31,17,17,17]]
  letters.forEach((rows,i)=>rows.forEach((row,y)=>{
    logo.fillStyle=i===4?gold:bone
    for(let x=0;x<5;x++)if(row&(16>>x))logo.fillRect(i*6+x-(i>4?2:0),y,1,1)
  }))
  const hem=document.createElement('canvas');hem.width=64;hem.height=28
  const h=hem.getContext('2d')
  function stitch(x,y,ink){
    h.fillStyle=ink
    for(let i=0;i<3;i++){
      h.fillRect(x*4+i,y*4+i,1,1);h.fillRect(x*4+2-i,y*4+i,1,1)
    }
  }
  for(let i=0;i<16;i++){
    stitch(i,0,i%4?shade:copper);stitch(i,6,i%4?shade:copper)
    const d=Math.abs(i-10)
    if(d<=3){stitch(i,d,shade);stitch(i,6-d,shade)}
  }
  for(let y=1;y<=5;y++)stitch(2,y,bone)
  for(let x=0;x<5;x++)stitch(x,3,bone)
  for(const [x,y] of [[1,1],[3,1],[1,4],[3,5],[10,3]])stitch(x,y,gold)
  for(const band of root.querySelectorAll('.hem'))band.style.backgroundImage=`url(${hem.toDataURL()})`

  // Integer isometric coordinates: two across for each row down.
  function rect(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
  function block(x,y,w,d,height,top,left,right){
    for(let u=0;u<w;u++)for(let v=0;v<d;v++){
      const px=x+2*(u-v),py=y+u+v
      if(u===w-1||v===d-1)rect(u===w-1?right:left,px,py,4,height+2)
      rect(top,px,py,4,2)
    }
  }
  // Floor runner, turned legs, desk, then the woven black cloth.
  block(54,36,29,25,1,shade,dark,dark)
  block(54,38,27,23,1,'#241915',copper,shade)
  for(let i=0;i<25;i+=2){
    rect(copper,10+i*2,62+i,3,1);rect('#90522f',61+i*2,86-i,3,1)
  }
  for(const [x,y] of [[52,28],[102,53],[14,47],[64,72]])block(x,y-8,2,2,17,shade,copper,shade)
  block(52,18,27,21,5,'#98613a',copper,shade)
  block(50,17,27,21,2,'#231e1b','#171414','#100d0d')
  for(let i=0;i<27;i++){
    rect(i%3?copper:gold,10+i*2,38+i,2,2)
    if(i%3===0)rect(bone,10+i*2,41+i,2,2)
  }
  for(let i=0;i<20;i++)rect(i%2?shade:gold,103-2*i,44+i,2,1)
  // CRT casing, recessed phosphor and a three-bar cross.
  block(49,23,15,10,4,'#a4987b','#d4c5a9','#7b6d5d')
  block(49,2,15,10,20,'#f1e4c7','#bcb098','#82725d')
  for(let i=0;i<13;i++){
    rect('#66594d',33+i*2,14+i,2,16)
    rect('#171815',33+i*2,15+i,2,14)
    if(i>0&&i<12)rect('#242a22',33+i*2,16+i,2,12)
  }
  for(let i=0;i<9;i++)rect(gold,45,23+i,2,1)
  for(let i=-3;i<=3;i++)rect(bone,45+i*2,26+i,2,1)
  for(let i=-1;i<=1;i++){
    rect(bone,45+i*2,24+i,2,1);rect(bone,45+i*2,29+2*i,2,1)
  }
  for(let i=0;i<5;i++)rect(dark,66+2*i,29-i,1,6)
  rect(gold,57,45,2,1)
  block(32,37,14,5,2,bone,'#a79985','#75644e')
  for(let i=0;i<9;i++)for(let j=0;j<3;j++)rect('#5e5245',32+i*3-j*2,39+Math.floor(i*1.5)+j,2,1)
  block(78,39,4,4,2,copper,gold,shade)
  rect('#b9864b',77,30,5,14);rect('#fbe8b7',77,30,3,13);rect('#fff4c8',77,30,5,1)
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  const behind=c.getImageData(76,20,8,10)
  let tick=0,timer
  function flame(){
    c.putImageData(behind,76,20)
    rect(copper,78,25,4,4);rect(gold,78,24,3,4);rect(bone,79,26,1,3)
    rect(gold,79+[0,0,1,0,-1,0][tick%6],23-tick%2,1,3);tick++
  }
  function motion(){clearInterval(timer);flame();if(!calm.matches)timer=setInterval(flame,310)}
  calm.addEventListener('change',motion);motion()
}
