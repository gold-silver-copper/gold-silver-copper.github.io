// A little counted-thread home page, laid out like a sampler.
export function mount(root){
  root.id='sampler'
  root.innerHTML=`<style>
    body{padding:0}
    #sampler{position:relative;max-width:none;isolation:isolate;margin:0;min-height:100svh;display:flex;flex-direction:column;align-items:center;text-align:center;color:#e8e2d2;padding:clamp(54px,12vh,135px) 40px 97px}
    #sampler canvas{display:block;image-rendering:pixelated}
    #sampler .field{width:100%;height:100%;position:absolute;inset:0;z-index:-1}
    #sampler h1{width:min(80%,520px);margin:0 auto}
    #sampler .birds{width:100%}
    #sampler .thread{font:700 13px/1.3 var(--mono);letter-spacing:.18em;margin:12px 0 30px;color:#d6d0c4}
    #sampler .thread span:first-child{color:#d6b452}#sampler .thread span:last-child{color:#cf8855}
    #sampler nav{gap:7px}
    #sampler nav a{display:grid;place-items:center;min-height:37px;padding:9px 13px;font:bold 12px/1 var(--mono);letter-spacing:.055em;color:#e8e2d2;background:#0c0a08;border:1px solid #716651;border-top-color:#ad946a;box-shadow:inset 0 -2px #2e251c}
    #sampler nav a:is(:hover,:focus-visible){color:black;background:#e9ce92;border-color:#fff1d8;box-shadow:none}
    #sampler .other{margin-top:8px}#sampler .other a{font-size:11px;border-color:#57402f;color:#dca674;text-transform:none;min-height:33px;padding:7px 15px}
    #sampler article{margin-top:clamp(48px,9vh,105px);display:flex;flex-direction:column;align-items:center}
    #sampler p{font:400 clamp(14px,1.6vw,16px)/1.85 var(--mono);max-width:49ch;letter-spacing:-.015em;margin:0 auto;text-wrap:balance}
    #sampler .flourish{width:108px;margin-top:28px}
    @media(max-width:750px){#sampler{padding:76px 20px 93px}#sampler h1{width:min(88%,410px)}#sampler .thread{font-size:11px;letter-spacing:.1em;margin:12px 0 25px}#sampler nav{gap:5px}#sampler nav a{padding:9px 7px;font-size:11px}#sampler .other a{padding:8px 10px}#sampler p{max-width:36ch}}
    @media(max-width:495px){#sampler .top{width:min(100%,320px);display:grid;grid-template-columns:repeat(6,1fr)}#sampler .top a{grid-column:span 2}#sampler .top a:nth-child(4){grid-column:2/4}#sampler p{max-width:29ch}}
  </style>
  <canvas class="field" aria-hidden="true"></canvas>
  <h1 aria-label="MOGY.LA"><canvas class="birds" width="130" height="25" aria-hidden="true"></canvas></h1>
  <div class="thread"><span>gold</span> + silver + <span>copper</span></div>
  <nav class="top" aria-label="Projects"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a></nav>
  <nav class="other" aria-label="More"><a href="./embroidery.html">Embroidery</a><a href="./lab.html">Lab</a><a href="./#archive">Archive</a></nav>
  <article><p>Glad you found my website. I make games and tools for working with languages. I also like to see how much embroidery I can get out of a few lines of code.</p>
  <canvas class="flourish" width="54" height="11" aria-hidden="true"></canvas></article>`
  const [field,title,sign]=[...root.querySelectorAll('canvas')].map(el=>el.getContext('2d'))
  const wool='#050404',bone='#e8e2d2',gold='#deb85b',copper='#b87344',dim='#5c4534'
  function bit(ctx,x,y,ink,w=1,h=1){ctx.fillStyle=ink;ctx.fillRect(x,y,w,h)}
  function stamp(ctx,rows,x,y,ink,flip=false){
    rows.forEach((row,j)=>{
      for(let i=0;i<row.length;i++)if(row[i]==='#')bit(ctx,x+(flip?-i:i),y+j,ink)
    })
  }
  const bird=[
    '.............###',
    '............#####',
    '...........###.###',
    '...........######',
    '..........#######',
    '##......###.####',
    '.########.######',
    '..#####.########',
    '...##.######.##',
    '....#####.####',
    '...###.######',
    '..##..######',
    '.##.....#.#',
    '##......#.#',
    '.......##.##'
  ]
  for(const side of [1,-1]){
    const x=side===1?0:129
    stamp(title,bird,x,5,bone,side<0)
    for(let i=0;i<3;i++)bit(title,x+side*(17+i),8,gold)
    for(let i=3;i<=20;i++)bit(title,x+side*i,20,copper)
    for(let i=0;i<4;i++)bit(title,x+side*(18+i),20-i,gold)
    for(let i=0;i<3;i++)bit(title,x+side*(6+i),9-i,copper)
  }
  const font=[
    [65,99,119,127,107,99,99,99,99], [62,99,99,99,99,99,99,99,62],
    [62,99,96,96,111,99,99,99,62], [99,99,99,54,28,28,28,28,28],
    [0,0,0,0,0,0,0,112,112], [96,96,96,96,96,96,96,96,127], [28,54,99,99,99,127,99,99,99]
  ]
  let pos=29
  for(const [n,rows] of font.entries()){
    rows.forEach((row,j)=>{
      for(let i=0;i<7;i++)if(row&(64>>i))bit(title,pos+i,8+j,n===4?gold:bone)
    })
    pos+=n===4?7:11
  }
  // A three-bar cross on stepped Golgotha, flanked by alternating thread diamonds.
  function cross(ctx,x,y,ink){
    bit(ctx,x,y-7,ink,1,14);bit(ctx,x-2,y-5,ink,5);bit(ctx,x-4,y-2,ink,9)
    for(let i=-2;i<=2;i++)bit(ctx,x+i,y+2+Math.floor(i/2),ink)
    bit(ctx,x-2,y+6,ink,5);bit(ctx,x-4,y+7,ink,9)
  }
  function diamond(ctx,x,y,r,ink){
    for(let i=-r;i<=r;i++)for(const j of [-1,1])bit(ctx,x+i,y+j*(r-Math.abs(i)),ink)
  }
  for(let i=0;i<5;i++)diamond(sign,7+10*i,5,i===2?5:3,i===2?gold:copper)
  bit(sign,27,5,bone)
  function weave(){
    const canvas=field.canvas
    const w=canvas.width=Math.ceil(canvas.clientWidth/2),h=canvas.height=Math.ceil(canvas.clientHeight/2)
    const cx=Math.floor(w/2), edge=w<280?5:13
    field.fillStyle=wool;field.fillRect(0,0,w,h)
    for(const side of [-1,1]){
      const x=side<0?edge:w-1-edge
      for(let y=2;y<h;y+=4){bit(field,x,y,dim);bit(field,x,y+1,dim)}
      for(let y=19;y<h-14;y+=28){
        diamond(field,x,y,4,copper);bit(field,x,y,gold)
        if(w>305){
          cross(field,x-side*16,y+13,dim)
          diamond(field,x-side*16,y+13,12,'#302318')
        }
      }
      const y=side<0?17:h-14
      for(let i=cx%40;i<w;i+=40){
        if(i<edge+11||i>w-edge-11)continue
        cross(field,i,y,copper)
        diamond(field,i,y,10,dim)
        for(const dx of [-1,1]){
          diamond(field,i+dx*15,y,3,dim)
          bit(field,i+dx*15,y,gold)
        }
      }
    }
  }
  const observer=new ResizeObserver(weave)
  observer.observe(root);weave()
}
