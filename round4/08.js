// The diptych: a church ribbon and a linen garden at either hand.
export function mount(root,kit){
  root.id='diptych'
  root.innerHTML=`<style>
    body{padding:0}
    #diptych{position:relative;max-width:none;min-height:100svh;padding:42px clamp(45px,6vw,125px) 96px;display:grid;place-items:center;margin:0;color:#f2ead8}
    #diptych canvas{display:block;height:auto;image-rendering:pixelated}
    #diptych .selvedge{position:absolute;pointer-events:none;left:12px;top:12px;width:calc(100% - 24px);height:calc(100% - 72px)}
    #diptych .spread{width:min(100%,1180px);display:grid;grid-template-columns:var(--ribbon) minmax(0,1fr) var(--ribbon);column-gap:clamp(25px,5vw,85px);grid-template-rows:auto 1fr auto 1fr;--ribbon:clamp(105px,15svh,150px);min-height:calc(100svh - 138px);align-items:start;justify-items:center;text-align:center}
    #diptych .cloth,#diptych .garden{width:100%;grid-row:1/5;grid-column:1}
    #diptych .garden{grid-column:3}
    #diptych nav{grid-column:2;align-items:center;gap:8px clamp(12px,2vw,34px);margin:clamp(20px,4vh,48px) 0 40px}
    #diptych nav a{border:none;background:none;box-shadow:none;text-transform:none;padding:6px 0;font:400 clamp(17px,1.55vw,22px)/1.2 var(--ustav);letter-spacing:.02em;color:#f4e6ca;display:flex;flex-direction:column;align-items:center;gap:9px}
    #diptych nav a::after{content:'';height:3px;width:3px;background:#cc965e;box-shadow:-6px 0 #76452e,6px 0 #76452e,0 -3px #76452e,0 3px #76452e}
    #diptych nav a:is(:hover,:focus-visible){color:#f4ca77}
    #diptych nav a:is(:hover,:focus-visible)::after{background:#ffe9bc;box-shadow:-6px 0 #ebb763,6px 0 #ebb763,0 -3px #ebb763,0 3px #ebb763,-12px 0 #aa7442,12px 0 #aa7442}
    #diptych h1{display:flex;margin:0;grid-column:2;align-self:end;align-items:center;justify-content:center;gap:clamp(12px,2.2vw,36px);width:100%}
    #diptych .mark{width:min(80%,540px);min-width:0}
    #diptych .candle{width:26px;flex:none}
    #diptych article{grid-column:2;align-self:start;display:flex;flex-direction:column;align-items:center;margin:0}
    #diptych .author{font:700 12px var(--mono);letter-spacing:.23em;text-transform:uppercase;color:#d3cfc4;margin:22px 0 0}
    #diptych .author b:first-child{color:#dfbe65}#diptych .author b:last-child{color:#d78a55}
    #diptych .knot{width:40px;margin:30px 0 20px}
    #diptych p{font:400 clamp(20px,1.8vw,26px)/1.53 Georgia,serif;max-width:39ch;text-wrap:balance;margin:0;color:#ede5d3}
    #diptych .further{grid-column:2;align-self:end;display:flex;gap:12px 30px;flex-wrap:wrap;justify-content:center;margin:42px auto clamp(10px,5vh,58px)}
    #diptych .further a{font:400 14px var(--mono);text-decoration:none;color:#d9b579;padding:8px 0;border-block-end:1px dashed #9b6846;background:none}
    #diptych .further a:is(:hover,:focus-visible){border-color:currentColor;color:white}
    @media(max-width:950px){#diptych .spread{--ribbon:96px;column-gap:24px}#diptych nav{column-gap:14px}#diptych .candle{width:19px}}
    @media(max-width:780px){#diptych{padding:30px 24px 84px}#diptych .selvedge{left:6px;top:6px;width:calc(100% - 12px);height:calc(100% - 63px)}#diptych .spread{min-height:calc(100svh - 114px);--ribbon:clamp(62px,15vw,95px);grid-template-rows:auto auto 1fr auto;column-gap:10px;align-content:center}#diptych nav{grid-area:1/1/2/4;gap:8px 10px;margin:0 auto 30px}#diptych nav a{font-size:clamp(14px,3.8vw,17px);letter-spacing:0}#diptych h1{grid-area:2/1/3/4;gap:13px;margin:0 0 30px}#diptych .mark{width:min(75%,340px)}#diptych .candle{width:17px}#diptych .cloth,#diptych .garden{grid-row:3;align-self:center}#diptych article{align-self:center;grid-row:3}#diptych .author{font-size:11px;line-height:1.65;letter-spacing:.13em;margin:0}#diptych .author b{display:block}#diptych .knot{width:32px;margin:16px 0}#diptych p{font-size:clamp(17px,3.5vw,20px);line-height:1.4}#diptych .further{grid-area:4/1/5/4;column-gap:16px;margin:28px 0 0}#diptych .further a{font-size:12px}}
  </style>
  <canvas class="selvedge" aria-hidden="true"></canvas>
  <div class="spread">
    <nav aria-label="Projects"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a></nav>
    ${kit.cloth()}
    <h1>${kit.candle()}${kit.mark()}${kit.candle()}</h1>
    <article>
      <div class="author"><b>Gold</b> Silver <b>Copper</b></div>
      ${kit.knot()}
      <p>Welcome. I make games and languages. This is also where I try my hand at embroidery, with a pixel for every stitch.</p>
    </article>
    <div class="further"><a href="./embroidery.html">Embroidery</a><a href="./lab.html">Experiments</a><a href="./#archive">Archive</a></div>
    <canvas class="garden" width="59" height="310" role="img" aria-label="A rushnyk with two birds, a tree of life and eight-pointed stars"></canvas>
  </div>`
  const ivory='#ebe2cc',gold='#deb461',red=kit.random()>.5?'#c36848':'#b9573b',brown='#754831'
  const linen=root.querySelector('.garden').getContext('2d')
  function sew(x,y,color,w=1,h=1){linen.fillStyle=color;linen.fillRect(x,y,w,h)}
  function diamond(y,r,c){for(let i=-r;i<=r;i++)for(const d of [-1,1])sew(29+i,y+d*(r-Math.abs(i)),c)}
  // An eight-pointed rose within a square of hooked diamonds.
  function rose(y){
    diamond(y,20,brown);diamond(y,18,red)
    for(const u of [-1,1])for(const v of [-1,1]){
      for(let i=0;i<=7;i++)for(let j=0;j<=7;j++){
        const a=Math.min(i,j),b=Math.max(i,j)
        if(a>0&&b>a&&b-a<=4){
          const ink=b-a===4||a===1?gold:ivory
          sew(29+u*(i+a),y+v*(j+a),ink)
        }
        if(a+b<4)sew(29+u*i,y+v*j,a+b<2?gold:red)
      }
      for(let i=0;i<5;i++){
        sew(29+u*(11+i),y+v*15,ivory);sew(29+u*15,y+v*(11+i),ivory)
      }
      sew(29+u*12,y+v*12,gold,1,1)
    }
  }
  for(let y=0;y<272;y++)for(const s of [-1,1]){
    const k=Math.abs(y%8-4)
    sew(29+s*28,y,brown);sew(29+s*22,y,y%2?brown:red)
    sew(29+s*(23+k),y,ivory)
    if(k===4)sew(29+s*24,y,gold)
    if(k===0)sew(29+s*26,y,red)
  }
  for(const y of [22,250])rose(y)
  const bird=['...........c.c','............c','..........wwww','.........ww.wwg','.........wwww','w.......wwww','ww.....wwww','wgw...wggww','cwgwwggwwww','ccwwgwwwww','..cwwwwww','.cc..c.c','cc..cc.cc']
  const tree=['g','gg','gc...c','gc..cc','g..cc','w.cc','ww.....g','w.....gcg','w..w...g','w..ww..w','w...www','w..ww','www','w','w....c','w...cc','w..cc','w.cc','ww','w','g','cccc','ccc','cc','ggg']
  function pattern(rows,x,y,dir,scale){
    rows.forEach((row,j)=>[...row].forEach((char,i)=>{
      if(char==='.')return
      const ink={w:ivory,g:gold,c:red}[char]
      sew(x+i*dir*scale,y+j*scale,ink,scale,scale)
      if(scale===2)sew(x+i*dir*scale,y+j*scale,brown)
    }))
  }
  for(const s of [1,-1]){
    for(const y of [50,200]){
      pattern(bird,29+s*20,y+4,-s,1);pattern(tree,29,y-6,s,1)
    }
    pattern(tree,29,109,s,2)
  }
  for(const y of [89,181]){
    diamond(y,12,gold);diamond(y,8,ivory);diamond(y,5,red)
    for(const s of [-1,1]){
      for(let i=-4;i<=4;i++)sew(29+i,y+s*(4-Math.abs(i)),ivory)
      for(let i=-3;i<=3;i++)sew(29+s*(17-Math.abs(i)),y+i,red)
    }
  }
  for(let x=1;x<58;x++){
    const d=28-Math.abs(29-x),y=272+Math.floor(d*.8)
    sew(x,y,red,1,2);sew(x,y+3,gold)
    if(x%2)sew(x,y+5,x%4===1?brown:ivory,1,6+Math.floor(kit.random()*5))
  }
  diamond(278,6,gold)

  const frame=root.querySelector('.selvedge'),p=frame.getContext('2d')
  const width=kit.random()<.5?8:10
  function border(){
    const W=frame.width=Math.round(frame.clientWidth/2),H=frame.height=Math.round(frame.clientHeight/2)
    function bit(x,y,ink){p.fillStyle=ink;p.fillRect(x,y,1,1)}
    // The meander turns a right angle at each end of a six-stitch run.
    for(const side of [-1,1])for(const vertical of [false,true]){
      const len=vertical?H:W
      const edge=(i,j,c)=>vertical?bit(side<0?j:W-1-j,i,c):bit(i,side<0?j:H-1-j,c)
      for(let i=8;i<len-8;i++){
        const k=Math.abs(i-(len>>1))%width
        edge(i,0,brown);if(i%2===0)edge(i,7,brown)
        edge(i,k<width/2?2:5,red)
        if(k===0||k===width/2){edge(i,3,red);edge(i,4,red)}
        if(k===2)edge(i,5,ivory)
        if(k===width/2+2)edge(i,2,gold)
      }
    }
    for(const x of [4,W-5])for(const y of [4,H-5]){
      for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
        const a=Math.abs(i),b=Math.abs(j)
        if(a===b||a*b===0)bit(x+i,y+j,a+b<=2?gold:ivory)
        if(a+b===3&&a*b)bit(x+i,y+j,red)
      }
    }
  }
  const observer=new ResizeObserver(border);observer.observe(root);border()
  return ()=>observer.disconnect()
}
