// An eight-byte calling card. Each row is stored MSB first.
export function mount(root) {
  root.id='eightbyte'
  root.innerHTML=`<style>
    body{padding:0}
    #eightbyte{--mint:#a2f3cc;max-width:1120px;margin:auto;padding:clamp(16px,4vh,44px) 28px 82px;color:#fff7df}
    #eightbyte .mast{display:flex;align-items:center;justify-content:space-between;gap:18px;flex-wrap:wrap}
    #eightbyte h1{margin:0;display:flex;align-items:center;gap:12px;filter:drop-shadow(2px 2px 0 #000) drop-shadow(0 0 5px #000)}
    #eightbyte canvas{image-rendering:pixelated;display:block}
    #eightbyte nav a{display:grid;place-items:center;min-height:36px;padding:8px 11px;font:700 12px/1 var(--mono);letter-spacing:.08em;color:#f9efda;background:#080807ee;border:1px solid #504c40;border-top-color:#918366;box-shadow:inset 0 1px #fff2,0 2px 5px #000}
    #eightbyte nav a:hover,#eightbyte nav a:focus-visible{color:black;background:var(--mint)}
    #eightbyte .page{margin-top:clamp(66px,17vh,185px);max-width:520px;position:relative;isolation:isolate}
    #eightbyte .page::before{content:'';position:absolute;inset:-36px -44px;background:#050404e0;filter:blur(24px);z-index:-1}
    #eightbyte h3{font:bold clamp(24px,3.2vw,38px)/1.15 var(--mono);letter-spacing:-.065em;margin:0 0 18px;text-shadow:0 2px 3px black}
    #eightbyte h3 span{color:var(--mint)}
    #eightbyte p{font:400 clamp(14px,1.5vw,16px)/1.7 var(--mono);max-width:48ch;text-shadow:1px 1px 2px black}
    #eightbyte .stamp{margin-top:36px;padding-top:20px;border-top:1px dashed #90846e;display:grid;grid-template-columns:160px auto;align-items:center;gap:25px}
    #eightbyte .stamp canvas{cursor:crosshair;touch-action:none;outline:1px solid #9e9785;outline-offset:3px}
    #eightbyte .stamp canvas:focus-visible{outline:2px solid var(--mint)}
    #eightbyte h4{color:var(--mint);font:bold 16px var(--mono);margin:0 0 6px}
    #eightbyte .stamp p{font-size:13px;max-width:33ch;color:#e2dbc8}
    #eightbyte button{font:700 12px var(--mono);padding:9px 12px;border:1px solid #a49a85;color:#fffaed;background:#100e0b;cursor:pointer}
    #eightbyte button:first-child{color:#07180f;background:var(--mint);border-color:var(--mint)}
    #eightbyte button:hover{color:#100e0b;background:white}
    #eightbyte .actions{display:flex;gap:8px;flex-wrap:wrap}
    @media(max-width:970px){#eightbyte .mast{justify-content:center}#eightbyte .page{margin:10vh auto 0}}
    @media(max-width:680px){#eightbyte{padding:22px 18px 83px;overflow:hidden}#eightbyte nav{display:grid;grid-template-columns:repeat(3,1fr);width:100%;gap:4px}#eightbyte nav a{padding:8px 0;font-size:11px}#eightbyte .page{margin-top:8vh}#eightbyte .stamp{grid-template-columns:42% 1fr;gap:16px;margin-top:24px}#eightbyte .stamp canvas{width:100%}#eightbyte .stamp p{font-size:12px;line-height:1.5;margin-bottom:8px}#eightbyte h4{font-size:14px}#eightbyte button{padding:9px 7px;font-size:11px}}
  </style>
  <div class="mast">
    <h1 aria-label="MOGY.LA"><canvas width="8" height="8" style="width:32px" aria-hidden="true"></canvas><canvas width="39" height="7" style="width:156px" aria-hidden="true"></canvas></h1>
    <nav aria-label="Projects"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a><a href="./#archive">Archive</a></nav>
  </div>
  <div class="page">
    <h3>Hello, I’m <span>gold<wbr>-silver<wbr>-copper.</span></h3>
    <p>I make games, languages and little things that draw themselves. Even the cloth behind this page is a program.</p>
    <div class="stamp">
      <canvas width="160" height="160" tabindex="0" role="application" aria-label="Eight by eight stamp editor. Arrow keys move, Space toggles a pixel."></canvas>
      <div><h4>Eight bytes of ink</h4>
      <p>Draw a stamp for the top of the page. Tap a square to flip a bit, or drag to paint.</p>
      <div class="actions"><button>Save .rs</button><button>Reset</button></div></div>
    </div>
  </div>`
  const [badge,title,editor]=[...root.querySelectorAll('canvas')].map(c=>c.getContext('2d'))
  const glyphs=[[17,27,21,21,17,17,17],[14,17,17,17,17,17,14],[15,16,16,23,17,17,15],[17,17,17,10,4,4,4],[0,0,0,0,0,24,24],[16,16,16,16,16,16,31],[14,17,17,31,17,17,17]]
  glyphs.forEach((letter,i)=>{
    title.fillStyle=i===4?'#a2f3cc':'#fff8dc'
    letter.forEach((row,y)=>{for(let x=0;x<5;x++) if(row&(16>>x)) title.fillRect(6*i+x-(i>4?2:0),y,1,1)})
  })
  const initial=[0x18,0x5a,0x3c,0xe7,0xe7,0x3c,0x5a,0x18]
  const board=editor.canvas
  let bits=initial.slice(),x=0,y=0,brush=null
  function draw(){
    editor.fillStyle='#302e28';editor.fillRect(0,0,160,160)
    badge.clearRect(0,0,8,8)
    for(let j=0;j<8;j++) for(let i=0;i<8;i++){
      const on=bits[j]&(128>>i)
      editor.fillStyle=on?'#a2f3cc':'#090a08';editor.fillRect(i*20,j*20,19,19)
      if(on){badge.fillStyle=editor.fillStyle;badge.fillRect(i,j,1,1)}
    }
    if(board.matches(':focus-visible')){
      editor.strokeStyle='#ff9869';editor.lineWidth=3;editor.strokeRect(x*20+2.5,y*20+2.5,14,14)
    }
  }
  function paint(e){
    const rect=board.getBoundingClientRect()
    x=Math.min(7,Math.max(0,Math.floor(8*(e.clientX-rect.left)/rect.width)))
    y=Math.min(7,Math.max(0,Math.floor(8*(e.clientY-rect.top)/rect.height)))
    const mask=128>>x
    if(brush===null)brush=!(bits[y]&mask)
    bits[y]=brush?bits[y]|mask:bits[y]&~mask
    draw()
  }
  board.onpointerdown=e=>{if(e.isPrimary){board.setPointerCapture(e.pointerId);brush=null;paint(e)}}
  board.onpointermove=e=>{if(board.hasPointerCapture(e.pointerId))paint(e)}
  board.onlostpointercapture=()=>{brush=null}
  board.onfocus=board.onblur=draw
  board.onkeydown=e=>{
    switch(e.key){
      case 'ArrowLeft':x=(x+7)%8;break
      case 'ArrowRight':x=(x+1)%8;break
      case 'ArrowUp':y=(y+7)%8;break
      case 'ArrowDown':y=(y+1)%8;break
      case ' ':case 'Enter':bits[y]^=128>>x;break
      default:return
    }
    e.preventDefault();draw()
  }
  const [save,reset]=root.querySelectorAll('button')
  reset.onclick=()=>{bits=initial.slice();draw()}
  save.onclick=()=>{
    const rows=bits.map(b=>'    0b'+b.toString(2).padStart(8,'0')+',').join('\n')
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([`// Top row first, high bit on the left.\npub const STAMP: [u8; 8] = [\n${rows}\n];\n`],{type:'text/plain'}))
    link.download='stamp.rs';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  }
  draw()
}
