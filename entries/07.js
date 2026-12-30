// Seven: the needle's eye. A woven torus becomes a rose or a tunnel.
export function mount(root) {
  root.innerHTML = `<style>
  body {padding:0}
  main {width:100%;max-width:none;min-height:100svh;margin:0;padding:0;display:grid;grid-template-rows:auto 1fr auto;isolation:isolate;position:relative;background:radial-gradient(ellipse 55% 58%,#060306 13%,#060306dd 46%,transparent 95%)}
  #loom {padding:16px 12px 10px;display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:5px;background:#070509db;border-bottom:1px solid #866143}
  #loom a {display:flex;align-items:center;gap:8px;padding:8px 15px;min-height:44px;color:#fff2d6;background:linear-gradient(#271d22,#100d16);border:1px solid #a07c58;text-decoration:none;font:700 14px var(--mono);letter-spacing:.035em;text-transform:none;box-shadow:inset 0 -3px #3e2931}
  #loom a i {font:12px var(--mono);color:#ffc575}
  #loom a:is(:hover,:focus-visible) {background:#fcd89e;color:#151123;box-shadow:none}
  #loom a:is(:hover,:focus-visible) i {color:#151123}
  #loom a:nth-last-child(-n+2) {font-weight:400;border-color:#685669}
  #vault {display:grid;position:relative;place-items:center;min-height:360px;overflow:hidden}
  #vault canvas {position:absolute;width:100%;height:100%;inset:0;z-index:-1;touch-action:pan-y}
  #mark {text-align:center;pointer-events:none;filter:drop-shadow(0 0 16px #000) drop-shadow(0 2px 5px #000)}
  #mark h1 {margin:0;font:400 min(18vw,28vh,260px)/.98 var(--ustav);letter-spacing:-.045em;color:#fff0d5;background:linear-gradient(#82445a 8%,#fff5bf 24%,#e49d65 39%,#743847 49%,#ffd397 50%,#fff9ee 53%,#f2bb8b 63%,#bd5969 80%,#ffeaab 91%);background-clip:text;-webkit-text-fill-color:transparent;-webkit-text-stroke:1px #ffe6b8;filter:drop-shadow(1px 3px #551d31) drop-shadow(2px 3px #36162a);transform:skewX(-7deg);padding:0 .12em}
  #mark p {margin:14px auto 0;color:#fff3d4;letter-spacing:.32em;text-transform:uppercase;font:bold clamp(10px,1.1vw,16px) var(--mono);text-shadow:0 0 8px black}
  #matrix {display:flex;justify-content:center;align-items:center;gap:3px;background:#09060aec;border-top:1px solid #816b53;padding:8px 0 52px}
  #matrix button {font:700 13px var(--mono);letter-spacing:.13em;min-height:44px;padding-inline:14px;cursor:pointer;border:1px solid transparent;background:none;color:#f0dbac;text-transform:uppercase}
  #matrix button[aria-pressed=true]{background:#f4c883;color:#211117}
  #matrix button:hover {border-color:#f4c883}
  @media(max-width:740px){#loom{display:grid;grid-template-columns:1fr 1fr;padding:10px;gap:4px} #loom a{padding:4px 9px;font-size:13px} #mark h1{font-size:19vw} #matrix button{padding-inline:7px;font-size:11px}}
  </style>
  <nav id="loom" aria-label="Software">${[['Lantern','lantern/'],['Gunfight','gunfight/'],['ChinaRL','chinarl/'],['szczja','szczja/app/index.html'],['Ruthenian','ruthenian/'],['Archive','#archive']].map(([text,path],i)=>`<a href="./${path}"><i>0${i+1}</i>${text}</a>`).join('')}</nav>
  <section id="vault"><canvas aria-hidden="true"></canvas><div id="mark"><h1>MOGY.LA</h1><p>gold · silver · copper</p></div></section>
  <div id="matrix" role="group" aria-label="Thread pattern"><button>Halo</button><button>Warp</button><button>Rose</button></div>`;
  const canvas = root.querySelector('canvas'), pen = canvas.getContext('2d');
  const buttons = [...root.querySelectorAll('button')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const { sin, cos, PI, min } = Math;
  const tau = PI * 2;
  let mode = 0, time = 0, dx = 0, dy = 0, frame;
  function draw(ms) {
    const w = canvas.clientWidth, h = canvas.clientHeight, k = min(1.5, devicePixelRatio);
    if (canvas.width !== Math.round(w*k) || canvas.height !== Math.round(h*k)) {
      canvas.width = Math.round(w*k); canvas.height = Math.round(h*k);
    }
    pen.setTransform(k,0,0,k,0,0);
    pen.clearRect(0,0,w,h);
    const size = min(w*.51,h*.64);
    pen.translate(w/2,h/2);
    const t = calm.matches ? 1.8 : ms*.00046;
    time = ms;
    const lines = w < 580 ? 42 : 72;
    for (let j = 0; j < lines; j++) {
      const q = j / lines, b = tau*q, pulse = sin(b*3+t);
      pen.strokeStyle = j % 9 === 0 ? '#fff3c0' : `hsla(${25+34*sin(b-t)},92%,${59+14*pulse}%,${.46+.28*cos(b+t)})`;
      pen.lineWidth = j % 9 === 0 ? 1.55 : .88;
      pen.beginPath();
      for (let i=0; i<=176; i++) {
        const a = i*tau/176;
        let angle = a, x, y;
        if (mode === 1) {
          const z = (q + t*.15)%1, r = .08 + 1.12*z*z;
          angle += z*2 + t*.5;
          const l = r*(1 + .09*cos(6*a));
          x = 1.35*l*cos(angle) + .4*(1-z)*sin(t+z*4);
          y = l*sin(angle) + .3*(1-z)*cos(t+z*5);
        } else {
          const turns = mode ? 8 : 3, strand = b+turns*a+t;
          const r = .65 + .22*cos(strand) + (mode ? .2*sin(8*a+t) : .09*sin(5*a-t));
          angle += .09*sin(b-t);
          x = r*cos(angle)*1.12;
          y = r*sin(angle)*(.76+.12*sin(t))+.22*sin(strand);
        }
        const u = size*(x+dy*y*.22), v = size*(y+dx*x*.18);
        if (!i) pen.moveTo(u,v); else pen.lineTo(u,v);
      }
      pen.stroke();
    }
    // One line of detached running stitches above and below the wordmark.
    for (let j=-1; j<=1; j+=2) for (let i=0;i<240;i++) {
      const x = i/240, phase = tau*x, amp = sin(phase/2);
      const y = j*(.39+.095*amp*sin(5*phase+t)*cos(phase-2*t));
      pen.fillStyle = i%12 ? '#ffbd82' : '#ffefbd';
      pen.fillRect((x-.5)*w, y*size, min(4,w/330), i%12 ? 2 : 6);
    }
    if (!calm.matches) frame = requestAnimationFrame(draw);
  }
  function set(index) {
    mode = index;
    buttons.forEach((b,i)=> b.setAttribute('aria-pressed', i === mode));
    cancelAnimationFrame(frame);
    draw(time);
  }
  buttons.forEach((b,i)=>b.onclick=()=>set(i));
  canvas.onpointermove = e => { dx = 2*e.offsetX/canvas.clientWidth-1; dy = 2*e.offsetY/canvas.clientHeight-1; };
  new ResizeObserver(()=>set(mode)).observe(canvas);
  calm.onchange=()=>set(mode);
  set(0);
}
