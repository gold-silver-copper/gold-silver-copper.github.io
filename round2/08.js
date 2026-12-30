// A tiny pen language; no eval or external interpreter.
const examples=[
  `(repeat 18\n  (repeat 4\n    (go 44) (turn 90))\n  (turn 20))`,
  `(repeat 11\n  (repeat 3\n    (go 80) (turn 120))\n  (turn 98))`,
  `(repeat 36\n  (go 50) (turn 100)\n  (go 20) (turn -70))`
]

function plot(source){
  const tokens=source.match(/[()]|[^()\s]+/g) || []
  let at=0
  function read(depth){
    if(depth>8)throw Error('Use at most eight nested repeats.')
    if(tokens[at++]!=='(')throw Error('Start a command with “(”.')
    const op=tokens[at++]
    if(!['go','turn','repeat'].includes(op))throw Error('Choose go, turn or repeat.')
    const arg=tokens[at++]
    if(!/^-?(?:\d+\.?\d*|\.\d+)$/.test(arg)||Math.abs(Number(arg))>10000)throw Error(`${op} needs a number from −10000 to 10000.`)
    const n=Number(arg),body=[]
    if(op==='repeat'){
      if(!Number.isInteger(n)||n<1||n>360)throw Error('Repeat takes a whole number from 1 to 360.')
      while(tokens[at]==='(')body.push(read(depth+1))
      if(!body.length)throw Error('Put a command inside repeat.')
    }
    if(tokens[at++]!==')')throw Error(`End ${op} with “)”.`)
    return {op,n,body}
  }
  const commands=[],points=[[0,0]]
  while(at<tokens.length)commands.push(read(0))
  let x=0,y=0,a=0,budget=4096
  function run(block){
    for(const {op,n,body} of block){
      if(--budget<0)throw Error('Too many commands. Try fewer repeats.')
      if(op==='repeat')for(let i=0;i<n;i++)run(body)
      if(op==='turn')a=(a+n)%360
      if(op==='go'){
        x+=n*Math.cos(a*Math.PI/180);y+=n*Math.sin(a*Math.PI/180)
        points.push([x,y])
      }
    }
  }
  run(commands)
  const xs=points.map(p=>p[0]),ys=points.map(p=>p[1])
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
  const size=Math.max(right-left,bottom-top)
  if(size<1e-7)throw Error('Try (go 40) to draw a line.')
  return points.map(([x,y])=>[106+188*(x-(left+right)/2)/size,106+188*(y-(top+bottom)/2)/size])
}

export function mount(root){
  root.id='penlang'
  root.innerHTML=`<style>
    body{padding:0}
    #penlang{--paper:#fff6e2;--amber:#ffae6e;--sky:#a3d8ff;color:var(--paper);margin:0 auto;max-width:1030px;padding:clamp(18px,5vh,60px) 22px 84px}
    #penlang .head{display:flex;justify-content:space-between;gap:24px;align-items:center;flex-wrap:wrap}
    #penlang h1{display:flex;align-items:center;font:bold 28px/1 var(--mono);letter-spacing:-.065em;margin:0;text-shadow:2px 2px 0 #080401,0 0 9px black}
    #penlang .mark{width:28px;height:28px;margin-right:12px;image-rendering:pixelated;filter:drop-shadow(2px 2px 1px black)}
    #penlang h1 span{color:var(--amber)}
    #penlang nav a{display:grid;place-items:center;min-height:35px;background:#080808ed;color:var(--paper);border:1px solid #53483c;border-top-color:#917052;box-shadow:inset 0 1px #fff1,0 2px 5px #000;font:700 12px var(--mono);padding:7px 11px;letter-spacing:.08em}
    #penlang nav a:is(:hover,:focus-visible){background:var(--amber);color:#0b0906}
    #penlang article{max-width:640px;margin:clamp(56px,15vh,165px) auto 0;text-shadow:1px 1px #000,0 0 6px black;position:relative;isolation:isolate}
    #penlang article::before{content:'';position:absolute;inset:-22px -35px;filter:blur(23px);background:#070505d9;z-index:-1}
    #penlang h3{margin:0 0 12px;font:bold clamp(22px,3vw,32px)/1.25 var(--mono);letter-spacing:-.05em;text-wrap:balance}
    #penlang h3 b{color:var(--amber)}
    #penlang article p{font:400 15px/1.65 var(--mono);text-wrap:pretty;margin:0 0 24px}
    #penlang .lesson{display:grid;grid-template-columns:1fr 212px;gap:24px;align-items:center}
    #penlang textarea{width:100%;display:block;resize:vertical;min-height:134px;padding:12px 14px;background:#080707ed;color:var(--sky);font:400 16px/1.6 var(--mono);border:0;border-left:3px solid var(--amber);border-radius:0;caret-color:white;white-space:pre;overflow:auto}
    #penlang .tools{display:flex;gap:6px;margin-top:10px}
    #penlang button{font:bold 12px var(--mono);color:var(--paper);border:1px solid #836e58;background:#0c0806;padding:9px 12px;cursor:pointer}
    #penlang button:last-child{margin-left:auto;color:#170e08;background:var(--amber);border-color:var(--amber)}
    #penlang button:is(:hover,:focus-visible){color:black;background:var(--paper)}
    #penlang button:disabled{opacity:.5;cursor:default}
    #penlang .plot{display:block;width:100%;filter:drop-shadow(1px 1px 1px black)}
    #penlang output{display:block;color:#ffab8c;font-size:13px;margin-top:12px}
    @media(max-width:920px){#penlang .head{justify-content:center}#penlang article{margin-top:9vh}}
    @media(max-width:660px){#penlang{padding:18px 16px 75px;overflow:hidden}#penlang .head{gap:14px}#penlang nav{display:grid;grid-template-columns:repeat(3,1fr);width:100%;gap:4px}#penlang nav a{padding:7px 1px;font-size:11px}#penlang article{margin-top:6vh}#penlang .lesson{grid-template-columns:100%;gap:12px}#penlang .plot{width:142px;margin:auto}#penlang article p{font-size:13px;margin-bottom:16px}#penlang textarea{line-height:1.4;min-height:118px}#penlang button{padding:10px}#penlang output:empty{margin:0}}
  </style>
  <div class="head"><h1><canvas class="mark" width="14" height="14" aria-hidden="true"></canvas>MOGY<span>.</span>LA</h1>
    <nav aria-label="Projects"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a><a href="./#archive">Archive</a></nav>
  </div>
  <article>
    <h3><b>(</b>Drawing with parentheses<b>)</b></h3>
    <p>I write Lisps, games and demos. Here’s a tiny language for drawing in the margins. Change a number below: <b>go</b> draws a line, <b>turn</b> takes degrees.</p>
    <div class="lesson">
      <div><textarea rows="4" spellcheck="false" autocapitalize="off" maxlength="1024" aria-label="Drawing program" aria-describedby="pen-error"></textarea>
      <div class="tools"><button>Next sketch</button><button>Reset</button><button>Save SVG</button></div>
      <output id="pen-error" role="status"></output></div>
      <canvas class="plot" width="424" height="424" role="img" aria-label="Your pen drawing"></canvas>
    </div>
  </article>`
  const editor=root.querySelector('textarea'),error=root.querySelector('output')
  const [next,reset,save]=root.querySelectorAll('button')
  const logo=root.querySelector('.mark').getContext('2d'),ctx=root.querySelector('.plot').getContext('2d')
  ctx.scale(2,2)
  let example=0,path=''
  function draw(){
    try{
      const points=plot(editor.value)
      path='M'+points.map(([x,y])=>`${x.toFixed(3)},${y.toFixed(3)}`).join(' ')
      ctx.clearRect(0,0,212,212)
      ctx.lineJoin='round';ctx.lineWidth=1.05;ctx.strokeStyle='#ffae6e'
      ctx.stroke(new Path2D(path))
      logo.clearRect(0,0,14,14);logo.fillStyle='#ffae6e'
      for(let i=1;i<points.length;i++){
        const [x,y]=points[i-1],[u,v]=points[i]
        for(let j=0;j<=16;j++)logo.fillRect(Math.floor((x+(u-x)*j/16)/15.2),Math.floor((y+(v-y)*j/16)/15.2),1,1)
      }
      error.textContent='';editor.removeAttribute('aria-invalid');save.disabled=false
    }catch(e){
      error.textContent=e.message;editor.setAttribute('aria-invalid','true');save.disabled=true
    }
  }
  const drafts=examples.slice()
  function open(){editor.value=drafts[example];draw()}
  next.onclick=()=>{example=(example+1)%examples.length;open()}
  reset.onclick=()=>{drafts[example]=examples[example];open()}
  editor.oninput=()=>{drafts[example]=editor.value;draw()}
  save.onclick=()=>{
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 212 212"><path d="${path}" fill="none" stroke="#ffae6e" stroke-width="1.05" stroke-linejoin="round"/></svg>`
    const link=document.createElement('a')
    link.href=URL.createObjectURL(new Blob([svg],{type:'image/svg+xml'}));link.download='sketch.svg';link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),2000)
  }
  open()
}
