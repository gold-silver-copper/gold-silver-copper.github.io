// Vespers: a broadside with a hanging ribbon and a counted-thread predella.
export function mount(root,kit){
  root.id='vespers'
  root.innerHTML=`<style>
    body{padding:0}
    #vespers{position:relative;isolation:isolate;max-width:none;margin:0;padding:50px clamp(54px,7.7vw,160px) 100px;min-height:100svh;color:#ede4cf;display:flex;flex-direction:column}
    #vespers canvas{display:block;image-rendering:pixelated;height:auto}
    #vespers .braid{position:absolute;left:14px;top:14px;width:calc(100% - 28px);height:calc(100% - 72px);pointer-events:none;z-index:-1}
    #vespers .folio{margin:auto;width:min(1120px,100%);display:grid;grid-template-columns:minmax(0,1fr) auto;grid-template-rows:auto 1fr;column-gap:clamp(35px,6vw,88px);flex:auto}
    #vespers nav{display:flex;justify-content:space-between;gap:0;align-items:center;border-bottom:1px solid #70573a;align-self:start;padding-top:10px}
    #vespers nav a{font:400 clamp(17px,1.6vw,23px)/1.2 Georgia,serif;text-transform:none;letter-spacing:0;color:#f1e8d2;background:none;border:none;box-shadow:none;padding:8px 0 14px}
    #vespers sup{color:#d49656;font:400 11px var(--mono);margin-right:5px;vertical-align:super}
    #vespers nav a:is(:hover,:focus-visible){color:#e1b958;box-shadow:0 2px #e1b958}
    #vespers .banner{grid-area:1/2/3/3;display:flex;align-items:center;gap:clamp(8px,1.7vw,25px);align-self:start;margin-top:-9px}
    #vespers .cloth{width:clamp(94px,12svh,144px)}
    #vespers .candle{width:26px}
    #vespers article{align-self:center;padding:clamp(46px,8vh,110px) 0 46px;max-width:750px}
    #vespers h1{margin:0}
    #vespers .mark{width:100%}
    #vespers .sig{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:15px 0 32px;font:400 clamp(18px,2vw,27px)/1 var(--ustav);letter-spacing:.08em;color:#ded9cf}
    #vespers .sig b{font-weight:400;color:#e2bf65}#vespers .sig b:last-child{color:#df8954}
    #vespers .sig::after{content:'';flex:1;height:1px;background:#785630}
    #vespers .knot{width:40px;order:2}
    #vespers p{font:400 clamp(15px,1.4vw,18px)/1.7 var(--mono);max-width:54ch;text-wrap:pretty;margin:0 0 22px;color:#d7cebc}
    #vespers .further{display:flex;gap:12px 26px;flex-wrap:wrap}
    #vespers .further a{color:#ebbd80;font:italic 19px/1.4 Georgia,serif;background:none;text-underline-offset:5px;text-decoration-color:#785538}
    #vespers .further a:is(:hover,:focus-visible){color:#fff2d0;text-decoration:underline}
    #vespers .towel{width:min(1120px,100%);height:92px;margin:18px auto 0}
    @media(max-width:1000px){#vespers .folio{grid-template-columns:minmax(0,1fr) auto;column-gap:24px}#vespers nav{grid-column:span 2;padding-top:0}#vespers .banner{grid-area:2/2;margin:25px 0 0;gap:8px}#vespers .cloth{width:94px}#vespers .candle{width:19px}}
    @media(max-width:690px){#vespers{padding:32px 26px 84px}#vespers .braid{left:6px;top:6px;width:calc(100% - 12px);height:calc(100% - 63px)}#vespers nav a{font-size:clamp(13px,3.8vw,17px);padding:4px 0 10px}#vespers sup{display:block;margin:0 0 4px;font-size:10px}#vespers .folio{column-gap:14px}#vespers .banner{display:grid;grid-template-columns:1fr 1fr;justify-items:center;gap:0 4px}#vespers .cloth{width:clamp(62px,15vw,90px);grid-column:span 2}#vespers .candle{width:15px;grid-row:2;margin-top:5px}#vespers article{padding:35px 0 20px}#vespers .sig{font-size:15px;gap:5px;letter-spacing:0;margin:10px 0 18px}#vespers .knot{width:25px}#vespers p{font-size:14px;line-height:1.65}#vespers .further{gap:8px 15px}#vespers .further a{font-size:16px}#vespers .towel{height:69px}}
  </style>
  <canvas class="braid" aria-hidden="true"></canvas>
  <div class="folio">
    <nav aria-label="Projects"><a href="./lantern/"><sup>i</sup>Lantern</a><a href="./gunfight/"><sup>ii</sup>Gunfight</a><a href="./chinarl/"><sup>iii</sup>ChinaRL</a><a href="./szczja/app/index.html"><sup>iv</sup>szczja</a><a href="./ruthenian/"><sup>v</sup>Ruthenian</a></nav>
    <div class="banner">${kit.candle()}${kit.cloth()}${kit.candle()}</div>
    <article>
      <h1 aria-label="MOGY.LA">${kit.mark()}</h1>
      <div class="sig"><span><b>Gold</b> Silver <b>Copper</b></span>${kit.knot()}</div>
      <p>Welcome to my website. I make games and programming languages. I also like to teach my computer to draw in stitches.</p>
      <div class="further"><a href="./embroidery.html">Embroidery</a><a href="./lab.html">Experiments</a><a href="./#archive">Archive</a></div>
    </article>
  </div>
  <canvas class="towel" aria-hidden="true"></canvas>`
  const braid=root.querySelector('.braid'),towel=root.querySelector('.towel')
  const red='#c16d42',white='#ece1c7',gold='#e5b754',umber='#775137'
  const redFirst=kit.random()>.5, twist=kit.random()>.5?1:0
  const colors=Array.from({length:17},()=>kit.random()<.32?white:gold)
  function frame(){
    const ctx=braid.getContext('2d'),w=braid.width=Math.round(braid.clientWidth/2),h=braid.height=Math.round(braid.clientHeight/2)
    function dot(x,y,c){ctx.fillStyle=c;ctx.fillRect(x,y,1,1)}
    // Two strands pass alternately over one another. A rosette binds each mitre.
    for(let edge=0;edge<4;edge++){
      const len=edge%2?h:w
      const sew=(i,j,c)=>dot([i,w-1-j,w-1-i,j][edge],[j,i,h-1-j,h-1-i][edge],c)
      for(let i=10;i<len-10;i++){
        const d=Math.abs(i-(len>>1)),t=Math.abs(d%12-6),over=(Math.floor(d/6)+twist)%2
        const a=redFirst?red:white,b=redFirst?white:red
        sew(i,0,umber);if(i%2===0)sew(i,9,umber)
        if(t!==3||over)sew(i,2+t,a)
        if(t!==3||!over)sew(i,8-t,b)
        if(d%6===0)sew(i,5,colors[(d/6)%17])
      }
    }
    for(const x of [5,w-6])for(const y of [5,h-6]){
      for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
        const a=Math.abs(i),b=Math.abs(j)
        if(a+b===5||a===b&&a<=3)dot(x+i,y+j,white)
        if(a+b<3)dot(x+i,y+j,a+b===1?red:gold)
      }
    }
  }
  // Cross stitches in four-pixel cells. The paired swans face a flowering tree.
  const swan=['...............rr','.............rwwww','.............ww.wrg','............rwwwww','...........rwww','r..........rwww','wr........rwww','gwr...r..rwwww','rgwr.rrrwwwgww','.rgwwggwwggwww','..rwwwwggwwww','...rgggwwwww','....rwwwwww','.....rrrrr','......g.g','.....gg.gg']
  const half=['g','gg','g...r','w..rrr','w...r','w..w','www....g','w.....ggg','w......g','w..r..w','w..rrw','w..ww','www....r','w....rrr','w...rr','w..w','www','w','rrrrrr','wwwww','rrrg','rrr','ggggg']
  function embroidery(){
    const p=towel.getContext('2d'),n=(Math.floor(towel.clientWidth/(towel.clientHeight/23))|1),mid=n>>1
    towel.width=n*4;towel.height=92
    function stitch(x,y,c){
      p.fillStyle={r:red,g:gold,w:white}[c]
      for(let i=0;i<3;i++){
        p.fillRect(4*x+i,4*y+i,1,1);p.fillRect(4*x+i,4*y+2-i,1,1)
      }
    }
    function motif(rows,x,y,dir){
      rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!=='.')stitch(x+dir*i,j+y,c)}))
    }
    for(const dir of [1,-1]){
      motif(half,mid,0,dir)
      motif(swan,mid+dir*30,5,-dir)
      for(let i=41;i<=mid-6;i+=22){
        for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++){
          const u=Math.abs(x),v=Math.abs(y),d=Math.abs(u-v)
          if((u+v<=6&&d>=3)||(u<=4&&v<=4&&d<=1&&u+v>3))stitch(mid+dir*i+x,12+y,i%44===41?'w':'r')
          if(u+v<=1)stitch(mid+dir*i+x,12+y,'g')
        }
      }
      for(let i=10;i<mid;i++){
        const a=Math.abs(i%6-3)
        stitch(mid+dir*i,1+Math.floor(a/2),i%3?'r':'g')
        if(i%2)stitch(mid+dir*i,22,'r')
      }
    }
  }
  const draw=()=>{frame();embroidery()}
  const observer=new ResizeObserver(draw);observer.observe(root);draw()
  return ()=>observer.disconnect()
}
