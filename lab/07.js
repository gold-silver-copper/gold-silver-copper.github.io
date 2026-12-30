// A maze sewn from the four edges of each cell. A move leaves a copper stitch behind.
export function mount(root) {
  root.id = 'punch';
  root.innerHTML = `<style>
  #punch {--silk:#f5e9c6; --edge:#665337; --lit:#efc56a; margin:0 auto; max-width:640px; padding:clamp(16px,6vh,58px) 12px 72px; color:var(--silk)}
  #punch nav {display:grid;grid-template-columns:repeat(6,1fr);gap:4px;margin:0 auto 22px}
  #punch nav a {display:grid;place-items:center;min-height:38px;background:#090807f5;padding:8px 3px;letter-spacing:.04em;border:1px solid var(--edge);color:var(--silk);font:700 12px var(--mono);text-transform:none}
  #punch nav a:hover,#punch button:hover {background:var(--silk);color:#090807}
  #punch :focus-visible {outline:2px solid var(--lit);outline-offset:2px}
  #punch article {background:#0b0907f5;margin:auto;max-width:518px;border:1px solid #594933;box-shadow:0 6px 27px #000a;padding:clamp(14px,4vw,31px)}
  #punch h1 {letter-spacing:.03em;font:400 clamp(36px,7vw,54px)/1 var(--ustav);display:flex;align-items:center;gap:14px;margin:0 0 12px;color:var(--silk)}
  #punch h1 canvas{width:40px;height:40px}
  #punch p {margin:0 0 21px;font:14px/1.6 var(--mono);color:#d1c4af}
  #punch .floor {width:100%;image-rendering:pixelated;display:block;cursor:crosshair;touch-action:none;border-block:1px dashed #795f37}
  #punch .rule {display:flex;align-items:center;gap:14px;margin-top:12px;color:var(--lit);font-size:12px;min-height:44px}
  #punch button {margin-left:auto;white-space:nowrap;background:#160e06;border:1px solid #826648;padding:10px;font:12px var(--mono);color:var(--silk);cursor:pointer}
  @media(max-width:590px){#punch nav{grid-template-columns:repeat(3,1fr);margin-bottom:14px} #punch nav a{min-height:42px} #punch p{font-size:13px;margin-bottom:14px}}
  </style>
  <nav aria-label="Projects"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html" title="Scripted demo · no keys">szczja</a><a href="./ruthenian/">Ruthenian</a><a href="./#archive">Archive</a></nav>
  <article>
    <h1><canvas width="40" height="40" aria-hidden="true"></canvas>MOGY.LA</h1>
    <p>I’m gold silver copper. I write games, music and languages. Even the cloth behind this page is a program.</p>
    <canvas class="floor" width="270" height="162" tabindex="0" role="application" aria-label="Guide the white needle through the maze to the gold star with arrows or taps."></canvas>
    <div class="rule"><span role="status">Reach the star. Tap or use arrow keys.</span><button>New maze</button></div>
  </article>`;
  const map = root.querySelector('.floor'), c = map.getContext('2d');
  const status = root.querySelector('[role=status]');
  const cols=15, rows=9, end=cols*rows-1, size=18;
  const exits = new Uint8Array(end+1), thread = [];
  const coord = i => [i%cols*size+9, Math.floor(i/cols)*size+9];
  const next = (i,d) => {
    if((d===0 && i%cols===cols-1)||(d===2 && i%cols===0))return -1;
    const dest=i+[1,cols,-1,-cols][d];
    return dest<0||dest>end ? -1 : dest;
  };
  function paint(){
    c.clearRect(0,0,map.width,map.height);
    c.fillStyle='#b3986a';
    for(let i=0;i<=end;i++){
      const [x,y]=coord(i);
      if(!(exits[i]&1))c.fillRect(x+8,y-9,1,19);
      if(!(exits[i]&2))c.fillRect(x-9,y+8,19,1);
      if(!(exits[i]&4))c.fillRect(x-9,y-9,1,19);
      if(!(exits[i]&8))c.fillRect(x-9,y-9,19,1);
    }
    c.strokeStyle='#e48948';c.lineWidth=2;c.setLineDash([4,2]);c.beginPath();
    for(const i of thread)c.lineTo(...coord(i));
    c.stroke();
    const glyph=(i,mask,ink)=>{
      const [x,y]=coord(i);c.fillStyle=ink;
      mask.forEach((r,j)=>{for(let k=0;k<7;k++)if(r&(1<<k))c.fillRect(x+k-3,y+j-3,1,1)});
    };
    glyph(thread.at(-1),[56,108,68,124,56,16,16],'#fffaeb');
    glyph(end,[8,8,28,127,28,8,8],'#ffbf31');
  }
  function maze(){
    exits.fill(0);thread.length=0;thread.push(0);
    const stack=[0];
    while(stack.length){
      const i=stack.at(-1), choices=[0,1,2,3].filter(d=>next(i,d)>0&&!exits[next(i,d)]);
      if(!choices.length){stack.pop();continue}
      const d=choices[Math.floor(Math.random()*choices.length)], j=next(i,d);
      exits[i]|=1<<d;exits[j]|=1<<((d+2)%4);stack.push(j);
    }
    status.textContent='Reach the star. Tap or use arrow keys.';paint();
  }
  function move(d){
    const i=thread.at(-1);
    if(i===end || !(exits[i]&(1<<d)))return;
    const j=next(i,d);
    if(j===thread.at(-2))thread.pop();else thread.push(j);
    if(j===end)status.textContent=`Sewn in ${thread.length-1} stitches.`;
    paint();
  }
  map.onkeydown=e=>{
    const d=['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].indexOf(e.key);
    if(d<0)return;e.preventDefault();move(d);
  };
  function aim(e){
    const r=map.getBoundingClientRect(),[x,y]=coord(thread.at(-1));
    const dx=(e.clientX-r.left)/r.width*map.width-x,dy=(e.clientY-r.top)/r.height*map.height-y;
    if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
    move(Math.abs(dx)>Math.abs(dy)?dx>0?0:2:dy>0?1:3);
  }
  map.onpointerdown=e=>{map.setPointerCapture(e.pointerId);map.focus();aim(e)};
  map.onpointermove=e=>{if(map.hasPointerCapture(e.pointerId))aim(e)};
  root.querySelector('button').onclick=maze;
  maze();
  const needle=root.querySelector('h1 canvas').getContext('2d'), calm=matchMedia('(prefers-reduced-motion: reduce)');
  function seal(t){
    needle.clearRect(0,0,40,40);
    for(let side=0;side<2;side++) for(let j=0;j<6;j++){
      needle.strokeStyle=side?'#d29843':'#ffebbf';needle.beginPath();
      for(let i=0;i<=96;i++){
        const a=i*Math.PI/48, b=3*a+side*Math.PI+t*.001+j*.24, r=12+4*Math.cos(b);
        needle.lineTo(20+Math.round(r*Math.cos(a*2)),20+Math.round(r*Math.sin(a*2)));
      }
      needle.stroke();
    }
    if(!calm.matches) requestAnimationFrame(seal);
  }
  seal(0);
}
