// Warp table: a silent sixteen-step height sequencer.
export function mount(root) {
  root.id='warptable'
  root.innerHTML=`<style>
  body{padding:0}
  #warptable{--green:#d1ff2c;--pink:#ff528a;max-width:none;min-height:100svh;margin:0;padding:3vh 0 65px;display:flex;flex-direction:column;color:#fff}
  #warptable nav{display:grid;grid-template-columns:repeat(6,1fr);gap:2px;margin:0 4vw;counter-reset:port}
  #warptable nav a{display:flex;align-items:center;gap:6px;justify-content:space-between;color:white;background:#060606ef;padding:12px 10px;border:0;border-top:3px solid var(--green);font:bold clamp(12px,1.35vw,20px)/1 var(--mono);letter-spacing:-.04em;text-transform:none}
  #warptable nav a::before{counter-increment:port;content:'0' counter(port);color:var(--green);font-size:11px}
  #warptable nav a:hover,#warptable nav a:focus-visible{background:var(--green);color:black}
  #warptable nav a:is(:hover,:focus-visible)::before{color:black}
  #warptable .field{flex:1;position:relative;min-height:400px;isolation:isolate;display:flex;flex-direction:column;justify-content:space-between;padding:clamp(38px,7vh,100px) 4vw 20px;overflow:hidden}
  #warptable h1{margin:0;width:min(75vw,114vh,1250px);filter:drop-shadow(3px 5px 0 black)}
  #warptable canvas{image-rendering:pixelated;display:block;width:100%}
  #warptable .terrain{height:100%;inset:0;position:absolute;z-index:-1}
  #warptable .readout{align-self:flex-end;background:#050505e8;color:var(--green);font:bold 13px var(--mono);padding:6px 10px;letter-spacing:.06em}
  #warptable .label{display:inline-block;margin:0 0 13px;background:var(--pink);color:#080808;padding:4px 9px;font:bold clamp(11px,1vw,16px) var(--mono);letter-spacing:.06em}
  #warptable .desk{margin:0 4vw;background:#090807f5;border-block:2px solid #fbffe9;padding:12px 0;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:18px}
  #warptable .steps{display:grid;grid-template-columns:repeat(16,1fr);gap:3px}
  #warptable button{position:relative;font:bold 13px var(--mono);color:white;cursor:pointer;background:#272727;border:0;padding:0 12px;height:44px}
  #warptable button:hover{box-shadow:inset 0 0 0 2px white}
  #warptable button:focus-visible{outline:3px solid var(--pink);z-index:1}
  #warptable .steps button{padding:0;min-width:0;background:linear-gradient(to top,var(--green) var(--level),#222 var(--level));color:white;text-shadow:1px 1px black,-1px -1px black}
  #warptable .steps button:nth-child(4n+1){border-left:2px solid #fff}
  #warptable .steps button.active{background:var(--pink);color:black;text-shadow:none}
  #warptable .steps button.active::before{content:'';position:absolute;inset:-8px 0 auto;height:4px;background:var(--pink)}
  #warptable .preset{color:var(--green);text-align:left}
  #warptable .transport{background:white;color:black;width:80px}
  #warptable .caption{margin:6px 4vw 0;font:12px var(--mono);color:#fff;align-self:flex-start;background:black}
  @media(max-width:800px){#warptable nav{grid-template-columns:repeat(3,1fr)}#warptable .desk{grid-template-columns:1fr auto;gap:12px}#warptable .steps{grid-column:span 2;grid-row:1;gap:2px}#warptable h1{width:92vw}#warptable .caption{font-size:10px}#warptable .steps button{font-size:11px}#warptable .field{min-height:340px;padding-top:5vh}#warptable .readout{font-size:11px}}
  </style>
  <nav aria-label="Projects"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a><a href="./#archive">Archive</a></nav>
  <div class="field">
    <canvas class="terrain" aria-hidden="true"></canvas>
    <div><span class="label">WARP TABLE &nbsp; /// &nbsp; VISUAL TRACKER</span>
    <h1 aria-label="MOGY.LA"><canvas class="type" width="408" height="76" aria-hidden="true"></canvas></h1></div>
    <div class="readout" aria-hidden="true"></div>
  </div>
  <div class="desk"><button class="preset" title="Next pattern"></button><div class="steps" role="group" aria-label="Height steps"></div><button class="transport"></button></div>
  <span class="caption">TAP A STEP TO CHANGE THE TERRAIN HEIGHT.</span>`
  const q=name=>root.querySelector('.'+name)
  const letters=[
    [99,119,127,107,99,99,99], [62,99,99,99,99,99,62], [63,96,96,111,99,99,62],
    [99,99,54,28,28,28,28], [0,0,0,0,0,96,96], [96,96,96,96,96,96,127], [28,54,99,99,127,99,99]
  ]
  const title=q('type').getContext('2d')
  for(let k=6;k>=0;k--){
    let x=0
    letters.forEach((rows,i)=>{
      title.fillStyle=k===0?(i===4?'#ff528a':'#f5ffe1'):k%2?'#121100':'#acdd00'
      rows.forEach((bits,y)=>{
        for(let bit=0;bit<7;bit++) if(bits&(64>>bit)) title.fillRect(x+bit*8+k,y*10+k,8,10)
      })
      x+=i===4?24:64
    })
  }
  const patterns=[
    [1,2,3,4,2,1,0,2,3,4,4,2,1,0,2,1],
    [4,0,1,0,4,0,1,0,4,0,1,0,4,0,1,0],
    [0,0,1,1,2,2,3,4,0,0,1,1,2,2,3,4]
  ]
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  let preset=0,t=2.25,playing=!calm.matches,frame,last=0,head=-1
  const pads=patterns[0].map((_,i)=>{
    const b=document.createElement('button');b.textContent=i.toString(16).toUpperCase()
    b.onclick=()=>{
      const row=patterns[preset];row[i]=(row[i]+1)%5
      update();draw()
    }
    q('steps').append(b);return b
  })
  function update(){
    q('preset').textContent=`PATTERN ${['01 / TIDE','02 / COMB','03 / RAMP'][preset]}  >`
    pads.forEach((b,i)=>{
      const level=patterns[preset][i]
      b.style.setProperty('--level',level*25+'%')
      b.setAttribute('aria-label',`Step ${i+1}, height ${level} of 4. Cycle height`)
    })
  }
  const screen=q('terrain').getContext('2d')
  const {sin,cos,floor}=Math
  const dither=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
  const gradient=[[18,23,11],[49,69,17],[98,131,22],[152,190,19],[209,255,44],[247,255,191]]
  let image
  function draw(){
    const {width:w,height:h,data}=image
    data.fill(0)
    const phase=t*2,pattern=patterns[preset],step=floor(phase)%16
    if(head!==step){
      pads[head]?.classList.remove('active');pads[step].classList.add('active');head=step
      q('readout').textContent=`ROW ${step.toString(16).toUpperCase()} / F  +  ${w}×${h}`
    }
    // Project the height field back to front, writing each vertical span as one column.
    for(let x=0;x<w;x++){
      let previous=h
      for(let z=0;z<82;z++){
        const depth=82/(133-z),u=(x/w-.56)*13/depth, v=z*.102-phase*.38
        const cell=(x/w*16+z*.037)%16, n=floor(cell), f=cell-n
        const amp=(pattern[n]*(1-f)+pattern[(n+1)%16]*f)*.25
        const ridge=sin(u*1.1+v)*.37+cos(v*.88-u*.57)*.45+.18*cos(u*2.3+v*1.6)
        const y=floor(h*(.27+depth*(.55-.22*ridge-.24*amp)))
        const lum=Math.min(4.95,Math.max(0,(previous-y)*.5+2+ridge*1.4+amp))
        const stripe=(z%8===0 || Math.abs(f-.5)<.028)
        if(z===0) previous=y
        const hot=n===step && Math.abs(f-.5)<.39
        const bottom=Math.min(h,Math.max(previous,y)+1)
        for(let j=Math.max(0,Math.min(y,previous));j<bottom;j++){
          const rank=dither[(j&3)*4+(x&3)]/16
          const ink=hot?(stripe?[255,212,227]:[255,65,132]):stripe?gradient[5]:gradient[floor(lum+rank)]
          const addr=(j*w+x)*4
          data[addr]=ink[0];data[addr+1]=ink[1];data[addr+2]=ink[2];data[addr+3]=stripe||hot?255:213
        }
        previous=y
      }
    }
    screen.putImageData(image,0,0)
  }
  function resize(){
    const w=screen.canvas.width=Math.min(720,Math.ceil(screen.canvas.clientWidth/2))
    const h=screen.canvas.height=Math.min(420,Math.ceil(screen.canvas.clientHeight/2))
    image=screen.createImageData(w,h);head=-1;pads.forEach(b=>b.classList.remove('active'));draw()
  }
  function loop(now){
    if(now-last>=40){t+=Math.min(now-last,75)/1000;last=now;draw()}
    frame=requestAnimationFrame(loop)
  }
  function run(on){
    playing=on;cancelAnimationFrame(frame);q('transport').textContent=on?'STOP':'RUN'
    if(on)frame=requestAnimationFrame(loop)
  }
  q('transport').onclick=()=>run(!playing)
  q('preset').onclick=()=>{preset=(preset+1)%patterns.length;update();draw()}
  calm.onchange=()=>run(!calm.matches)
  window.addEventListener('resize',resize);update();resize();run(playing)
}
