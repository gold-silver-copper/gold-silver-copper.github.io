// Copper Lake
export function mount(root) {
  root.id = 'copperlake'
  root.innerHTML = `<style>
  body{padding:0}
  #copperlake{margin:0;max-width:none;padding:clamp(20px,5vh,65px) 0 70px;min-height:100svh;display:grid;grid-template-rows:auto 1fr auto;overflow:hidden;position:relative;text-align:center;color:white;--ice:#92ffff;--rose:#ff92ed}
  #copperlake nav{display:grid;grid-template-columns:repeat(6,1fr);gap:4px;transform:skew(-12deg);width:min(91%,920px);margin:auto}
  #copperlake nav a{padding:14px 0;color:white;text-shadow:2px 2px #210831;font:bold clamp(12px,1.2vw,16px)/1 var(--mono);letter-spacing:.05em;border:1px solid #b0d8ff;border-bottom:3px solid #7543cb;background:linear-gradient(#69579e,#261b51 47%,#120d31 50%,#49318e);box-shadow:0 5px #11072e}
  #copperlake nav a:hover,#copperlake nav a:focus-visible{background:var(--ice);color:#171039;text-shadow:none}
  #copperlake canvas{display:block;width:100%}
  #copperlake .stage{min-height:330px;position:relative;display:grid;place-content:center;grid-template-columns:100%;isolation:isolate}
  #copperlake .depth{position:absolute;inset:0;height:100%;z-index:-1}
  #copperlake h1{pointer-events:none;margin:0 auto;width:min(100%,160vh,1460px);filter:drop-shadow(0 5px 15px #080014)}
  #copperlake .by{font:bold clamp(11px,1.2vw,18px) var(--mono);text-shadow:2px 2px #391373,0 0 6px #000;letter-spacing:.25em;color:var(--ice);margin-bottom:-1.3vw}
  #copperlake .scroll{height:70px;background:#0d0521de;border-block:2px solid var(--rose);box-shadow:0 -4px #472583,0 4px #472583,0 8px var(--ice),0 -8px var(--ice)}
  #copperlake button{padding:10px 17px;font:bold 12px var(--mono);background:#12082a;color:var(--rose);border:1px solid;letter-spacing:.1em;cursor:pointer}
  #copperlake button:hover{color:var(--ice)}
  #copperlake .keys{display:flex;gap:10px;justify-content:center;margin-top:-3vw}
  @media(max-width:700px){#copperlake nav{grid-template-columns:repeat(3,1fr)}#copperlake .keys{margin:12px 0 0}#copperlake .by{margin-bottom:6px}#copperlake .scroll{height:54px}}
  </style>
  <nav aria-label="Projects"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a><a href="./#archive">Archive</a></nav>
  <div class="stage"><canvas class="depth" aria-hidden="true"></canvas>
  <div class="by">/// GOLD · SILVER · COPPER ///</div>
  <h1 aria-label="MOGY.LA"><canvas width="1600" height="606" aria-hidden="true"></canvas></h1>
  <div class="keys"><button>PALETTE : 01</button><button>PAUSE</button></div></div>
  <canvas class="scroll" aria-hidden="true"></canvas>`
  const [sky,logo,scroll] = [...root.querySelectorAll('canvas')].map(el=>el.getContext('2d'))
  const [color,play] = root.querySelectorAll('button')
  const cut = new Path2D(`M0 140V0H41L66 59L91 0H132V140H98V64L66 131L34 64V140Z
    M142 20L162 0H230L250 20V120L230 140H162L142 120Z M178 31V109H214V31Z
    M260 20L280 0H372V31H296V109H338V86H315V57H372V120L352 140H280L260 120Z
    M378 0H417L436 48L458 0H498L455 84V140H417V84Z M473 104H509V140H473Z
    M521 0H558V109H610V140H521Z M617 140L653 0H710L746 140H709L703 112H660L654 140Z M667 83H696L682 23Z`)
  const buffer = document.createElement('canvas')
  buffer.width=1600; buffer.height=420
  const pen=buffer.getContext('2d')
  const palettes=[['#6448db','#4feaff','#fa68dd'],['#bd1726','#ffe08c','#ff771c'],['#118d85','#caff84','#42edff']]
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  let index=0,t=1.1,running=!calm.matches,frame,last=0
  function gradient(c,y,h,colors){
    const g=c.createLinearGradient(0,y,0,y+h)
    colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v))
    return g
  }
  function chrome(a,b,d){
    pen.clearRect(0,0,1600,420)
    pen.save();pen.setTransform(2,0,-.39,2,81,63)
    pen.lineJoin='round'
    for(let i=12;i>=0;i--){
      pen.save();pen.translate(0,i)
      pen.lineWidth=11;pen.strokeStyle=i===12?d:i===0?b:'#14062b';pen.stroke(cut)
      pen.lineWidth=8;pen.strokeStyle=i%4===0?a:'#35175c';pen.stroke(cut)
      pen.restore()
    }
    pen.strokeStyle='#090124';pen.lineWidth=9;pen.stroke(cut)
    pen.strokeStyle=gradient(pen,0,140,['white',b,a,'white',d]);pen.lineWidth=6;pen.stroke(cut)
    pen.strokeStyle='#15062c';pen.lineWidth=2;pen.stroke(cut)
    pen.clip(cut,'evenodd')
    const horizon=65+Math.sin(t)*6
    pen.fillStyle=gradient(pen,0,horizon,['white',a,'#261653',a,b,'white'])
    pen.fillRect(0,0,750,horizon+1)
    pen.fillStyle=gradient(pen,horizon,140-horizon,['#090527','#280a50',d,'#ffe6c2',d,a,'#220b43'])
    pen.fillRect(0,horizon,750,141)
    pen.fillStyle='#12042844'
    for(let y=0;y<140;y+=2)pen.fillRect(0,y,750,.6)
    const x=t*145%1100-210
    const shine=pen.createLinearGradient(x,0,x+94,54)
    ;['#fff0','#fff9','#fff2','#fff7','#fff0'].forEach((v,i)=>shine.addColorStop(i/4,v))
    pen.fillStyle=shine;pen.fillRect(0,0,750,140);pen.restore()
    logo.clearRect(0,0,1600,606)
    logo.drawImage(buffer,0,0)
    for(let y=0;y<176;y+=4){
      logo.globalAlpha=.58*(1-y/176)**1.5
      logo.drawImage(buffer,0,389-y*2,1600,6,Math.sin(y*.18+t*3)*(5+y*.23),410+y,1600,3)
    }
    logo.globalAlpha=1
  }
  function draw(){
    const [a,b,d]=palettes[index]
    chrome(a,b,d)
    const {width:w,height:h}=sky.canvas
    sky.clearRect(0,0,w,h)
    for(let i=0;i<180;i++){
      const z=1-((i*.618+t*.087)%1),r=1.5-z
      const x=w*(.5+.11*Math.cos(i*5)/z),y=h*(.5+.19*Math.sin(i*5)/z)
      sky.fillStyle=i%4?b:'#fff';sky.fillRect(x,y,r*1.8,r*1.8)
      if(i%9===0){sky.fillRect(x-r*3,y,r*7,1);sky.fillRect(x,y-r*3,1,r*7)}
    }
    for(let i=0;i<6;i++){
      const y=h*(.47+.13*Math.sin(t*1.2+i*.47)),bar=Math.max(6,h*.021)
      sky.fillStyle=gradient(sky,y,bar,['#170637',i%2?a:d,'white',i%2?b:a,'#11072c']);sky.fillRect(0,y,w,bar)
    }
    const width=scroll.canvas.width
    scroll.clearRect(0,0,width,80)
    scroll.font='italic 900 37px monospace';scroll.textBaseline='middle'
    const text='WELCOME TO THE COPPER LAKE   +++   MOGY.LA   ///   SILK ON BLACK WOOL   +++   GREETINGS TO THE NIGHT SHIFT   ///   '
    for(let i=0;i<width/24+2;i++){
      const ch=text[(Math.floor(t*4)+i)%text.length], x=i*24-t*96%24, y=40+14*Math.sin(x*.021+t*2)
      scroll.fillStyle=a;scroll.fillText(ch,x+3,y+4)
      scroll.fillStyle=gradient(scroll,y-15,30,[b,'white',d]);scroll.fillText(ch,x,y)
    }
  }
  function resize(){
    sky.canvas.width=sky.canvas.clientWidth;sky.canvas.height=sky.canvas.clientHeight
    scroll.canvas.width=scroll.canvas.clientWidth;scroll.canvas.height=80;draw()
  }
  function animate(now){
    if(now-last>=30){t+=Math.min(.06,(now-last)/1000);last=now;draw()}
    frame=requestAnimationFrame(animate)
  }
  function update(){
    cancelAnimationFrame(frame);play.textContent=running?'PAUSE':'PLAY'
    if(running) frame=requestAnimationFrame(animate)
  }
  play.onclick=()=>{running=!running;update()}
  color.onclick=()=>{index=(index+1)%3;color.textContent=`PALETTE : 0${index+1}`;draw()}
  calm.onchange=()=>{running=!calm.matches;update()}
  window.addEventListener('resize',resize);resize();update()
}
