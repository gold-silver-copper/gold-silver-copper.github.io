// Letters in silk
export function mount(root) {
  const key=[
    ['ЦРЬ СЛВЫ','King of Glory'],['ІС ХС','Jesus Christ'],['НИ КА','conquers'],
    ['К · Т','the spear and the reed'],['МЛ РБ','the place of the skull became paradise'],
    ['Г Г','Mount Golgotha'],['Г А','the head of Adam']
  ]
  root.id='silkkey'
  root.innerHTML=`<style>
    body{padding:0}
    #silkkey{--g:#f1c56e;--ivory:#fcf4e1;max-width:900px;padding:clamp(15px,4vh,42px) 16px 88px;margin:0 auto;text-align:center;color:var(--ivory)}
    #silkkey h1{margin:0 0 18px;display:flex;align-items:center;justify-content:center;gap:18px;font:400 clamp(36px,5.3vw,60px)/1 var(--ustav);letter-spacing:.07em;text-shadow:2px 2px #0d0904,0 0 12px #000}
    #silkkey h1::before,#silkkey h1::after{content:'';height:5px;width:min(13vw,112px);border-block:1px solid #c39251;box-shadow:0 0 4px black}
    #silkkey h1 b{color:var(--g);font-weight:400}
    #silkkey nav a{display:grid;place-items:center;min-height:35px;font:700 12px/1 var(--mono);letter-spacing:.09em;border:1px solid #5b4a36;border-top-color:#a38451;background:#090705eb;padding:8px 12px;color:#eee5cd;box-shadow:inset 0 1px #fff1,0 2px 7px black}
    #silkkey nav a:hover,#silkkey nav a:focus-visible{color:black;background:var(--g)}
    #silkkey article{margin:clamp(32px,8vh,100px) auto 0;max-width:590px;text-shadow:0 0 4px #000,0 0 9px #000;position:relative;isolation:isolate}
    #silkkey article::before{content:'';position:absolute;inset:-30px -15px;z-index:-1;background:radial-gradient(ellipse,#060504f5 20%,#060504dc 54%,transparent 75%)}
    #silkkey h3{margin:0 0 12px;font:400 clamp(28px,4vw,44px)/1.1 var(--ustav);color:var(--g)}
    #silkkey p{font:400 15px/1.7 var(--mono);text-wrap:balance;max-width:55ch;margin:0 auto}
    #silkkey .letters{display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin:24px auto 12px}
    #silkkey button{position:relative;cursor:pointer;color:var(--ivory);padding:8px 10px;font:400 18px/1.1 var(--ustav);border:1px solid #5b4a36;background:#0b0907ed;min-width:46px}
    #silkkey button:is(:hover,:focus-visible){border-color:var(--g);color:var(--g)}
    #silkkey button[aria-pressed=true]{color:#150e06;background:var(--g);border-color:#f7e2bc}
    #silkkey .meaning{display:flex;align-items:center;gap:18px;text-align:left;justify-content:center;margin:24px auto 0;width:max-content;max-width:100%}
    #silkkey canvas{image-rendering:pixelated;display:block;filter:drop-shadow(1px 1px 2px black);width:96px;flex:none}
    #silkkey .gloss{width:265px;max-width:calc(100vw - 156px);font:italic 21px/1.1 Georgia,serif;text-wrap:balance}
    #silkkey strong{font:400 31px/1.5 var(--ustav);display:block;color:var(--g)}
    @media(max-width:690px){#silkkey nav{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}#silkkey nav a{padding:8px 2px;font-size:11px}#silkkey p{font-size:13px}#silkkey article{margin-top:4vh}#silkkey .letters{max-width:310px}#silkkey .gloss{font-size:18px}#silkkey strong{font-size:25px}#silkkey button{font-size:17px;padding:9px 8px}}
    #silkkey .meaning{width:100%;margin-top:14px;gap:12px}
    #silkkey .meaning svg{width:44%;max-width:225px;flex:none;overflow:visible;filter:drop-shadow(1px 2px 2px #000)}
    #silkkey svg text{font:25px var(--ustav);fill:var(--ivory);text-anchor:middle;cursor:pointer;stroke:#070504;stroke-width:4;paint-order:stroke}
    #silkkey svg text.lit{fill:var(--g);stroke:#682607;stroke-width:8;text-decoration:underline}
    #silkkey .gloss{width:46%;max-width:none}
    #silkkey canvas{width:54px;margin-bottom:4px}
    @media(max-width:500px){#silkkey .meaning svg{width:54%}#silkkey .gloss{font-size:16px}#silkkey canvas{width:40px}#silkkey .letters{margin-top:15px}}
  </style>
  <h1><span>MOGY<b>.</b>LA</span></h1>
  <nav aria-label="Projects"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a><a href="./#archive">Archive</a></nav>
  <article>
    <h3>Letters in silk</h3>
    <p>Welcome to my corner of the web. I write games and language tools. I also taught this page to embroider.</p>
    <p style="margin-top:12px">Pick a pair of letters on the analav, the apron of the great schema, to read its meaning.</p>
    <div class="letters" role="group" aria-label="Embroidered letters">${key.map(([word])=>`<button>${word}</button>`).join('')}</div>
    <div class="meaning">
      <svg viewBox="0 0 300 340" role="img" aria-label="The three-barred cross on Golgotha, with spear, reed and the head of Adam">
        <path d="M150 34V270 M130 66H170 M92 108H208 M128 196L172 218 M52 304H92V287H122V270H178V287H208V304H248" stroke="#fcf4e1" stroke-width="5" fill="none" stroke-linecap="square"/>
        <path d="M124 268L84 128 M176 268L216 128" stroke="#fcf4e1" stroke-width="3"/>
        <path d="M84 125L78 142L93 138Z M211 122H222V135H211Z" fill="#fcf4e1"/>
        <circle cx="150" cy="292" r="10" fill="#fcf4e1"/>
        <circle cx="146" cy="290" r="2"/><circle cx="154" cy="290" r="2"/>
        ${[[0,90,43,'ЦРЬ'],[0,218,43,'СЛВЫ'],[1,64,100,'ІС'],[1,236,100,'ХС'],[2,119,154,'НИ'],[2,181,154,'КА'],[3,62,154,'К'],[3,238,154,'Т'],[4,48,290,'МЛ'],[4,252,290,'РБ'],[5,105,269,'Г'],[5,195,269,'Г'],[6,150,332,'Г А']].map(([i,x,y,text])=>`<text data-index="${i}" x="${x}" y="${y}">${text}</text>`).join('')}
      </svg>
      <div class="gloss" aria-live="polite" aria-atomic="true"><canvas width="96" height="96" aria-hidden="true"></canvas><strong></strong><span></span></div>
    </div>
  </article>`
  const ctx=root.querySelector('canvas').getContext('2d')
  const buttons=[...root.querySelectorAll('button')]
  const labels=[...root.querySelectorAll('svg text')]
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  let index=0,angle=.15,last=0,frame
  // Rotate a wire hoop in 3D. The second winding varies with the chosen inscription.
  function draw(){
    ctx.clearRect(0,0,96,96)
    const {sin,cos,PI}=Math
    for(let layer=0;layer<2;layer++){
      ctx.fillStyle=layer?'#ffdf99':'#a27849'
      for(let i=0;i<880;i++){
        const a=i*PI/440,b=a*(index+3)+angle
        const radius=31+10*cos(b),x=radius*cos(a+angle*.35),z=10*sin(b)
        const y=radius*sin(a+angle*.35)
        if((z+y*.4>0)!==Boolean(layer))continue
        ctx.fillRect(Math.round(47+x),Math.round(47+.87*y-.49*z),1,1)
      }
    }
    ctx.fillStyle='#fff2cf'
    for(let i=0;i<7;i++){
      const a=i*PI*2/7
      const side=i===index?3:1
      ctx.fillRect(Math.round(47+45*sin(a))-side/2+.5,Math.round(47-45*cos(a))-side/2+.5,side,side)
    }
  }
  function select(i){
    index=i
    labels.forEach(label=>label.classList.toggle('lit',Number(label.dataset.index)===index))
    buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)))
    root.querySelector('.gloss strong').textContent=key[i][0]
    root.querySelector('.gloss span').textContent=key[i][1]
    draw()
  }
  function rotate(now){
    if(now-last>=75){angle+=Math.min(125,now-last)*.00052;last=now;draw()}
    frame=requestAnimationFrame(rotate)
  }
  buttons.forEach((button,i)=>{
    button.onfocus=button.onclick=button.onpointerenter=()=>select(i)
  })
  labels.forEach(label=>{
    label.onclick=label.onpointerenter=()=>select(Number(label.dataset.index))
  })
  calm.onchange=()=>{cancelAnimationFrame(frame);if(!calm.matches)frame=requestAnimationFrame(rotate)}
  select(0);calm.onchange()
}
