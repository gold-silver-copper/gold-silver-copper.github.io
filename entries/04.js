// The bead engine
export function mount(root) {
  root.id='reliquary'
  root.innerHTML=`<style>
  body{padding-bottom:0}
  #reliquary{margin:0 auto;padding:clamp(14px,3vh,36px) 0 66px;min-height:100svh;max-width:none;display:flex;flex-direction:column;align-items:center;overflow:hidden;color:#fff1ca;--ruby:#f34a29;--foil:#edbf73}
  #reliquary nav{display:grid;grid-template-columns:repeat(6,1fr);width:min(1100px,95vw);gap:0;border-block:3px double #b99258;background:#100805ed}
  #reliquary nav a{padding:13px 0;text-align:center;letter-spacing:.03em;font:400 clamp(16px,1.6vw,25px)/1.1 var(--ustav);color:#fff1ca;text-transform:none;border:none;background:none}
  #reliquary nav a+a{border-left:1px solid #866334}
  #reliquary nav a:hover,#reliquary nav a:focus-visible{color:#100805;background:var(--foil)}
  #reliquary .orbit{width:100%;flex:auto;position:relative;min-height:400px;display:grid;place-items:center;isolation:isolate}
  #reliquary canvas{position:absolute;top:47%;left:50%;width:min(98vw,75svh,870px);transform:translate(-50%,-50%);filter:drop-shadow(1px 3px 3px black);background:radial-gradient(closest-side,#190e08cd,#1507008a 80%,transparent)}
  #reliquary h1{position:absolute;bottom:6%;margin:0;white-space:nowrap;line-height:1;font:400 min(18vw,19svh,208px)/1 var(--ustav);letter-spacing:.015em;text-shadow:0 .02em #a77839,0 .04em #52170d,0 .07em #0d0502,0 0 .08em black,0 0 .2em black;transform:scaleX(1.04);pointer-events:none}
  #reliquary h1 span{color:var(--ruby)}
  #reliquary .rim{position:absolute;left:6vw;top:43%;font:13px var(--mono);letter-spacing:.24em;color:var(--foil);background:#100805da;padding:6px 12px;border-block:1px solid #937345}
  #reliquary .rim.right{left:auto;right:6vw}
  #reliquary .cabinet{display:flex;align-items:center;gap:10px;justify-content:center;padding:3px 14px;background:#0d0804ed;border-block:1px solid #a97f42}
  #reliquary button{border:0;color:var(--foil);font:bold 12px var(--mono);letter-spacing:.11em;text-transform:uppercase;background:none;cursor:pointer;padding:13px 15px}
  #reliquary button:hover{color:white;text-decoration:underline;text-underline-offset:5px}
  #reliquary button[aria-pressed=true]{background:#a62112;color:white}
  @media(max-width:830px){#reliquary nav{grid-template-columns:repeat(3,1fr)}#reliquary nav a:nth-child(n+4){border-top:1px solid #866334}#reliquary nav a:nth-child(4){border-left:0}#reliquary .rim{top:3%;font-size:10px}#reliquary canvas{width:min(99vw,61svh);top:46%}#reliquary h1{bottom:9%;font-size:min(17vw,15svh)}#reliquary button{padding:12px 7px;letter-spacing:0}#reliquary .cabinet{gap:3px;padding-inline:6px}}
  @media(min-width:831px) and (max-aspect-ratio: 3/2){#reliquary .rim{left:1vw;font-size:10px}#reliquary .rim.right{right:1vw}#reliquary canvas{width:min(78vw,74svh)}}
  </style>
  <nav aria-label="Projects"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a><a href="./#archive">Archive</a></nav>
  <div class="orbit">
    <canvas width="1120" height="1120" role="img" aria-label="Rotating knot of gold and garnet beads"></canvas>
    <span class="rim">BEAD ENGINE</span><span class="rim right"></span>
    <h1>MOGY<span>.</span>LA</h1>
  </div>
  <div class="cabinet" role="group" aria-label="Knot and rotation">
    <button>Trefoil</button><button>Star</button><button>Rose</button><button>Hold</button>
  </div>`
  const ctx=root.querySelector('canvas').getContext('2d')
  const buttons=[...root.querySelectorAll('button')]
  const calm=matchMedia('(prefers-reduced-motion: reduce)')
  const tau=2*Math.PI,{sin,cos}=Math
  const metals=[['#ffffed','#fff0ae','#d28a26','#46150a','#ffca6e'],['#fff8dd','#ff8752','#b11306','#330409','#ff4425'],['#ffffff','#eee9d4','#988e85','#201014','#bbaea5']]
  const sprites=metals.map(colors=>{
    const tile=document.createElement('canvas');tile.width=tile.height=96
    const p=tile.getContext('2d'),g=p.createRadialGradient(32,25,1,47,48,47)
    colors.forEach((color,i)=>g.addColorStop([0,.17,.47,.82,1][i],color))
    p.fillStyle=g;p.beginPath();p.arc(48,48,47,0,tau);p.fill()
    p.fillStyle='#fff';p.beginPath();p.ellipse(29,24,11,6,-.65,0,tau);p.fill()
    return tile
  })
  let type=0,t=.4,tilt=0,aim=0,playing=!calm.matches,last=0,id
  ctx.translate(560,560)
  function ring(){
    ctx.save();ctx.rotate(-t*.054)
    ctx.strokeStyle='#dda555';ctx.lineWidth=2
    for(const radius of [452,458,538]){ctx.beginPath();ctx.arc(0,0,radius,0,tau);ctx.stroke()}
    for(let i=0;i<180;i++){
      ctx.rotate(tau/180);ctx.fillStyle=i%15?'#d9a04a':'#ff5427';ctx.fillRect(-1,539,3,i%5?5:15)
    }
    ctx.fillStyle='#ffe1a0';ctx.font='bold 26px monospace';ctx.textAlign='center'
    const text='GOLD   +   SILVER   +   COPPER   +   '.repeat(3)
    for(const ch of text){ctx.fillText(ch,0,-488);ctx.rotate(tau/text.length)}
    ctx.restore()
  }
  function draw(){
    ctx.clearRect(-560,-560,1120,1120);ring()
    const beads=[]
    const tiltAngle=.35*sin(t*.62)+tilt, roll=t*.21-.32
    const petals=[3,5,8][type],count=petals*64
    for(let i=0;i<count;i++){
      const u=i*tau/count, wave=u*petals+t*.47
      const phi=u*(type===2?1:2)+roll
      const radius=(type===2?210:240)+(type===2?143:114)*cos(wave)
      const x=radius*cos(phi),y=radius*sin(phi),z=144*sin(wave)
      const Y=y*cos(tiltAngle)-z*sin(tiltAngle),Z=z*cos(tiltAngle)+y*sin(tiltAngle)
      const k=1800/(1800-Z)
      beads.push({x:x*k,y:Y*k,z:Z,r:(type===0?39:type===1?29:23)*k,metal:i%16===0?2:i%16<5?1:0})
    }
    beads.sort((a,b)=>a.z-b.z)
    for(const {x,y,r,z,metal} of beads){
      ctx.drawImage(sprites[metal],x-r,y-r,r*2,r*2)
      if(z<0){ctx.fillStyle=`rgba(28,4,0,${Math.min(.64,-z/380)})`;ctx.beginPath();ctx.arc(x,y,r*.98,0,tau);ctx.fill()}
    }
  }
  function loop(now){
    if(now-last>=24){t+=Math.min(60,now-last)*.001;last=now;tilt+=(aim-tilt)*.06;draw()}
    id=requestAnimationFrame(loop)
  }
  function select(n){
    type=n
    root.querySelector('.right').textContent=`${[192,320,512][type]} BEADS`
    buttons.slice(0,3).forEach((button,i)=>button.setAttribute('aria-pressed',String(i===type)))
    draw()
  }
  function run(value){
    playing=value;cancelAnimationFrame(id);buttons[3].textContent=playing?'Hold':'Spin'
    if(playing) id=requestAnimationFrame(loop)
  }
  buttons.forEach((button,i)=>button.onclick=()=>i===3?run(!playing):select(i))
  root.onpointermove=e=>{aim=(e.clientX/innerWidth-.5)*1.6}
  root.onpointerleave=()=>{aim=0}
  calm.onchange=()=>run(!calm.matches)
  const title=root.querySelector('h1')
  function fit(){title.style.transform=`scaleX(${Math.min(1.04,root.clientWidth*.94/title.scrollWidth)})`}
  document.fonts.ready.then(fit);window.addEventListener('resize',fit)
  select(0);run(playing)
}
