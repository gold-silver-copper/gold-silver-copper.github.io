// The colophon: two peacocks beside a tree, flanked by votive lights.
const bird = [
  '....+...........+++..',
  '...+o+...........+...',
  '..+o#o+.........###..',
  '.+o###o+.......##.##o',
  '+o##.##o+......###...',
  '.+o###o+.......##....',
  '..+o#o+........##....',
  '...+o+..####..###....',
  '....+..#oooo####.....',
  '....o.##o##o####.....',
  '....o####oo####......',
  '.....#########.......',
  '......##.o.o.........',
  '........oo.oo........',
];
const tree = [
  'o','+#','++#','++','o','o..o','o.###','o..#','o.#','o#....+','o....+++','o..#..+','o.##.#','o..##',
  'o.#','o#','o','++++++','+###+','+oo+','+++','++++'
];

export function mount(root,kit) {
  root.id='margin';
  root.innerHTML=`<style>
  body{padding:0}
  #margin {margin:0 auto;max-width:none;min-height:100svh;position:relative;isolation:isolate;padding:43px clamp(48px,8vw,160px) 92px;background:#070604;color:#eadfc9}
  #margin canvas {image-rendering:pixelated;display:block}
  #margin .edge {position:absolute;inset:10px 10px 55px;width:calc(100% - 20px);height:calc(100% - 65px);pointer-events:none;z-index:-1}
  #margin .page {margin:auto;display:grid;grid-template-columns:clamp(100px,15.5svh,154px) minmax(0,1fr);grid-template-rows:auto 1fr;gap:0 clamp(42px,7vw,96px);width:min(100%,981px);min-height:calc(100svh - 135px)}
  #margin .cloth {width:100%;height:auto;grid-column:1;grid-row:1/3}
  #margin nav {display:flex;justify-content:space-between;gap:2px 8px;align-items:center;min-height:44px;border-bottom:1px solid #534127;align-self:start}
  #margin nav a {color:#f0e5c9;background:transparent;box-shadow:none;padding:13px 2px;border:0;text-transform:none;letter-spacing:0;font:700 clamp(13px,1.25vw,16px) var(--mono)}
  #margin nav a:before{content:'◆';font:12px var(--mono);color:#ac7743;padding-right:9px}
  #margin nav a:is(:hover,:focus-visible){color:#ffd979;box-shadow:inset 0 -2px currentColor}
  #margin article {align-self:center;padding:38px 0 12px}
  #margin h1 {margin:0;width:min(100%,576px)}
  #margin .mark {width:100%;height:auto}
  #margin .by {display:flex;align-items:center;gap:18px;margin-top:12px;color:#ccb785;font:13px var(--mono);letter-spacing:.1em}
  #margin .by b{color:#edd38c}#margin .by b:nth-child(2){color:#d8d4c8}#margin .by b:last-child{color:#dc9060}
  #margin p {font:clamp(19px,1.9vw,25px)/1.52 Georgia,serif;max-width:39ch;margin:25px 0;text-wrap:pretty}
  #margin p::first-letter{float:left;color:#d9b772;font:3em/.87 var(--ustav);margin:4px 8px 0 0}
  #margin .foot {width:min(100%,480px);display:flex;align-items:end;gap:16px;margin:18px 0 26px}
  #margin .foot .silk{min-width:0;flex:auto;width:100%;height:auto}
  #margin .candle{flex:none;width:26px;height:auto}
  #margin footer{display:flex;flex-wrap:wrap;gap:4px 28px;font:italic 19px Georgia,serif}
  #margin footer a{padding:7px 0;text-underline-offset:5px;text-decoration-color:#ab733c}
  @media(max-width:800px){#margin nav a:before{display:none}#margin nav{grid-column:1/3;grid-row:1}#margin .cloth{grid-row:2;margin-top:30px}#margin .page{gap:0 20px}}
  @media(max-width:540px){#margin{padding:18px 20px 75px}#margin .edge{inset:4px 4px 55px;width:calc(100% - 8px);height:calc(100% - 59px)}#margin .page{grid-template-columns:66px minmax(0,1fr);gap:0 12px;min-height:calc(100svh - 93px)}#margin nav{gap:2px}#margin nav a{padding:13px 0;font-size:clamp(10px,2.91vw,13px)}#margin .cloth{align-self:center;margin-top:0}#margin .by{gap:5px;font-size:11px;letter-spacing:0}#margin .knot{width:24px;height:24px}#margin p{font-size:17px;margin:15px 0;line-height:1.45}#margin .foot{gap:3px;margin:10px 0 18px}#margin .candle{width:14px}#margin footer{gap:0 12px;font-size:15px}}
  </style>
  <canvas class="edge" aria-hidden="true"></canvas>
  <div class="page">
    ${kit.cloth()}
    <nav aria-label="Projects"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html">szczja</a><a href="./ruthenian/">Ruthenian</a></nav>
    <article>
      <h1 aria-label="MOGY.LA">${kit.mark()}</h1>
      <div class="by">${kit.knot()}<span><b>gold</b> · <b>silver</b> · <b>copper</b></span></div>
      <p>Greetings! I write little languages, make games and teach my computer to play music. The stitches in the margin are a bit of code, too.</p>
      <div class="foot" aria-hidden="true">${kit.candle()}<canvas class="silk" width="380" height="88"></canvas>${kit.candle()}</div>
      <footer><a href="./embroidery.html">Embroidery</a><a href="./lab.html">Lab</a><a href="./#archive">Archive</a></footer>
    </article>
  </div>`;
  const palette={'#':'#e6dbc2','+':'#ce8650','o':'#e1bd65'};
  const p=root.querySelector('.silk').getContext('2d');
  function xstitch(x,y,c){
    p.fillStyle=palette[c];
    for(let d=0;d<3;d++){p.fillRect(4*x+d,4*y+d,1,1);p.fillRect(4*x+d,4*y+2-d,1,1)}
  }
  for(const sign of [-1,1]) {
    function half(rows,offset,dir,top){
      rows.forEach((row,j)=>[...row].forEach((pt,i)=>{if(pt!=='.')xstitch(47+sign*(offset+i*dir),j+top,pt)}));
    }
    half(tree,0,1,0); half(bird,32,-1,5);
    for(let i=0;i<6;i++)for(const u of [-1,1])for(const v of [-1,1]){
      xstitch(47+sign*41+u*i,11+v*(5-i),'o');
      if(i<3)xstitch(47+sign*41+u*i,11+v*i,'#');
    }
  }
  const canvas=root.querySelector('.edge'), pen=canvas.getContext('2d');
  const pattern=Array.from({length:19},()=>['+','#','o'][Math.floor(kit.random()*3)]);
  const braid=kit.random()<.5;
  function frame(){
    const scale=innerWidth<540?1:2;
    const w=canvas.width=Math.round(canvas.clientWidth/scale),h=canvas.height=Math.round(canvas.clientHeight/scale);
    const dot=(x,y,c)=>{pen.fillStyle=palette[c]||'#69503e';pen.fillRect(x,y,1,1)};
    for(const vertical of [false,true]){
      const len=vertical?h:w;
      const stitch=(x,y,c)=>{for(const f of [0,1])vertical?dot(f?w-1-y:y,x,c):dot(x,f?h-1-y:y,c)};
      for(let i=12;i<len-12;i++){
        const d=Math.abs(i-(len>>1)),n=Math.abs(d%16-8),ink=pattern[Math.floor(d/16)%pattern.length];
        stitch(i,0,'#');if(i%2===0)stitch(i,11);
        for(const s of [-1,1]){
          stitch(i,6+s*(4-n),braid&&n>4?'+':'#');
          if(n===0||n===8)stitch(i,6+s,ink);
          if(n<3)stitch(i,6+s*(2-n),ink);
        }
      }
    }
    for(const cx of [6,w-7])for(const cy of [6,h-7])for(let x=-6;x<=6;x++)for(let y=-6;y<=6;y++){
      const a=Math.abs(x),b=Math.abs(y);
      if(a+b===6||a===b&&a<5)dot(cx+x,cy+y,'#');
      if(a+b<4)dot(cx+x,cy+y,a&&b?'+':'o');
    }
  }
  new ResizeObserver(frame).observe(root);frame();
}
