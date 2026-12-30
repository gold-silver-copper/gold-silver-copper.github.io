// Printer's leaf. A pair of cross-stitched doves beneath the colophon.
export function mount(root,kit) {
  root.id='leaf'
  root.innerHTML=`<style>
    body{padding:0}
    #leaf{--paper:#eee7d3;--ochre:#dcba67;position:relative;max-width:none;margin:0;padding:33px clamp(38px,6vw,110px) 92px;color:var(--paper)}
    #leaf canvas{image-rendering:pixelated;display:block;height:auto}
    #leaf .trim{position:absolute;left:12px;top:12px;width:calc(100% - 24px);height:calc(100% - 72px);pointer-events:none}
    #leaf .leaf{max-width:1030px;margin:auto;display:grid;grid-template-columns:clamp(114px,16svh,145px) 1fr;column-gap:clamp(40px,7vw,95px);grid-template-rows:auto 1fr;min-height:calc(100svh - 125px)}
    #leaf .cloth{grid-area:1/1/3/2;width:100%;align-self:start}
    #leaf nav{justify-content:flex-start;gap:0;margin-top:clamp(14px,3vh,42px);align-items:center}
    #leaf nav a{border:0;color:#e8e2d2;background:none;letter-spacing:.015em;text-transform:none;font:400 clamp(18px,1.8vw,23px)/1 var(--ustav);padding:11px 0;box-shadow:none;text-align:center}
    #leaf nav a::first-letter{color:var(--ochre)}
    #leaf nav i{margin:0 clamp(10px,1.35vw,20px);height:4px;width:4px;transform:rotate(45deg);background:#ab7143}
    #leaf nav a:is(:hover,:focus-visible){color:var(--ochre);text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:1px}
    #leaf article{align-self:center;min-width:0;padding:clamp(38px,7vh,80px) 0 4vh;max-width:610px}
    #leaf h1{margin:0;width:min(100%,580px)}
    #leaf .mark{width:100%}
    #leaf .author{display:flex;align-items:center;gap:12px;letter-spacing:.18em;text-transform:uppercase;font:700 12px var(--mono);margin-top:15px}
    #leaf .author b{color:var(--ochre)}#leaf .author b:last-child{color:#db925c}
    #leaf .knot{width:36px}
    #leaf p{font:400 clamp(21px,2.3vw,27px)/1.48 Georgia,'Times New Roman',serif;max-width:39ch;color:#e2dac7;margin:32px 0 0;text-wrap:pretty}
    #leaf p::first-letter{float:left;font:400 3.05em/.84 var(--ustav);color:var(--ochre);margin:5px 9px 0 0}
    #leaf .end{display:block;margin-top:20px;font:italic 18px Georgia,serif;color:#c79971}
    #leaf .imprint{display:flex;align-items:flex-end;gap:16px;margin:34px 0 12px;width:fit-content;max-width:100%}
    #leaf .birds{width:380px;min-width:0}
    #leaf .candle{width:26px;flex:none}
    #leaf .notes{display:flex;gap:22px;flex-wrap:wrap}
    #leaf .notes a{color:#cfc2a8;font:italic 18px Georgia,serif;text-underline-offset:4px;text-decoration-color:#977449;background:none;padding:7px 0}
    #leaf .notes a:is(:hover,:focus-visible){color:var(--ochre);text-decoration:underline}
    @media(max-width:930px){#leaf .leaf{column-gap:36px}#leaf nav i{margin:0 7px}#leaf nav a{font-size:17px}}
    @media(max-width:760px){#leaf{padding:30px 24px 90px}#leaf .leaf{min-height:calc(100svh - 120px);grid-template-columns:clamp(62px,16vw,100px) 1fr;column-gap:17px}#leaf .trim{left:5px;top:6px;width:calc(100% - 10px);height:calc(100% - 62px)}#leaf nav{grid-area:1/1/2/3;margin:0;justify-content:space-evenly;row-gap:0}#leaf nav i{height:2px;width:2px;margin:0 3px}#leaf nav a{font-size:clamp(14px,3.85vw,19px);letter-spacing:0}#leaf .cloth{grid-row:2;align-self:start;margin-top:28px}#leaf article{padding:30px 0 10px}#leaf .author{font-size:10px;gap:6px;letter-spacing:.04em;margin-top:9px}#leaf .knot{width:25px}#leaf p{font-size:19px;line-height:1.45;margin-top:20px}#leaf p::first-letter{font-size:2.8em}#leaf .end{font-size:16px;margin-top:15px}#leaf .imprint{gap:7px;margin-top:24px}#leaf .candle{width:16px}#leaf .notes{gap:0 12px}#leaf .notes a{font-size:15px}}
  </style>
  <canvas class="trim" aria-hidden="true"></canvas>
  <div class="leaf">
    ${kit.cloth()}
    <nav aria-label="Projects"><a href="./lantern/">Lantern</a><i></i><a href="./gunfight/">Gunfight</a><i></i><a href="./chinarl/">ChinaRL</a><i></i><a href="./szczja/app/index.html">szczja</a><i></i><a href="./ruthenian/">Ruthenian</a></nav>
    <article>
      <h1 aria-label="MOGY.LA">${kit.mark()}</h1>
      <div class="author"><span><b>Gold</b> · Silver · <b>Copper</b></span>${kit.knot()}</div>
      <p>I write programs to play with words, from a dictionary of Ruthenian to a Lisp of my own. When I get tired of words, I make games.</p>
      <span class="end">Thank you for stopping by.</span>
      <div class="imprint" aria-hidden="true">${kit.candle()}<canvas class="birds" width="380" height="88"></canvas>${kit.candle()}</div>
      <div class="notes"><a href="./embroidery.html">Embroidery</a><a href="./lab.html">Experiments</a><a href="./#archive">Archive</a></div>
    </article>
  </div>`
  const thread=['#6c5239','#b87342','#e8e2d2','#dbb85a']
  const colors=Array.from({length:13},()=>kit.random()<.5?1:3)
  const c=root.querySelector('.trim').getContext('2d')
  function frame(){
    const w=c.canvas.width=Math.round(c.canvas.clientWidth/2),h=c.canvas.height=Math.round(c.canvas.clientHeight/2)
    function stitch(x,y,i){c.fillStyle=thread[i];c.fillRect(x,y,1,1)}
    // A chain of diamonds worked outward from the middle of each edge.
    for(const side of [0,1])for(const turn of [0,1]){
      const len=turn?h:w
      const dot=(x,y,i)=>turn?stitch(side?w-1-y:y,x,i):stitch(x,side?h-1-y:y,i)
      for(let i=0;i<len;i++){
        dot(i,0,0)
        if(i<10||i>=len-10)continue
        const d=Math.abs(i-(len>>1)),phase=d%12
        dot(i,4,0)
        if(phase<=3||phase>=9){
          const r=Math.abs(phase-6)-3
          dot(i,4-r,2);dot(i,4+r,2)
          if(phase===0)dot(i,4,colors[(d/12)%13])
        }else if(phase===6)dot(i,4,1)
      }
    }
    for(const x of [4,w-5])for(const y of [4,h-5]){
      for(let i=-4;i<=4;i++)for(const j of [-1,1])stitch(x+i,y+j*(4-Math.abs(i)),3)
      for(let i=-2;i<=2;i++){stitch(x+i,y,2);stitch(x,y+i,2)}
    }
  }
  const a=root.querySelector('.birds').getContext('2d')
  function sew(x,y,k){
    a.fillStyle=thread[k]
    for(let i=0;i<3;i++){a.fillRect(x*4+i,y*4+i,1,1);a.fillRect(x*4+2-i,y*4+i,1,1)}
  }
  const bird=['............##','...........####','...........#.##g','..........#####','#........#####','##......######','###....#ggg###','.#######g#g###','..##g##g#g###','...##gggg###','.....######','......c..c','.....cc..cc']
  const branch=['g','gg','g','#...#','#..##','#.##','###....g','#.....ggg','#..#...#','#..##..#','#...###','#....#','#...#','#..#','#.#','##','#','ccccc','cccc','ccc','cc','cccc']
  for(const side of [-1,1]){
    const lay=(rows,offset,dir,y)=>rows.forEach((row,j)=>[...row].forEach((ch,i)=>{
      if(ch!=='.')sew(47+side*(offset+dir*i),y+j,ch==='#'?2:ch==='c'?1:3)
    }))
    lay(branch,0,1,0);lay(bird,27,-1,8)
    for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
      const x=Math.abs(i),y=Math.abs(j)
      if(x+y===0||(x+y<7&&Math.abs(x-y)>=2&&Math.min(x,y)<3))sew(47+side*39+i,12+j,x+y<3?3:1)
      if(x===y&&x<=4)sew(47+side*39+i,12+j,3)
    }
  }
  const observer=new ResizeObserver(frame);observer.observe(root);frame()
  return ()=>observer.disconnect()
}
