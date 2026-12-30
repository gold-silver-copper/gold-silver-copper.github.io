// Selvedge. A single strip of counted thread, reflected across the page.
export function mount(root) {
  root.id = 'selvage';
  root.innerHTML = `<style>
    #selvage {max-width:none;margin:0;min-height:100svh;padding:clamp(19px,5vh,60px) 15px 64px;display:flex;flex-direction:column;align-items:center;color:#eee5cf;isolation:isolate}
    #selvage > canvas {position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;z-index:-1}
    #selvage nav {display:grid;grid-template-columns:repeat(5,1fr);gap:5px;max-width:100%;background:#080705}
    #selvage nav a {background:#100e0a;color:#f1eadb;box-shadow:none;text-transform:none;font:13px/1 var(--mono);letter-spacing:.02em;border:1px solid #574f44;border-top-color:#ba9d69;min-height:40px;padding:12px;text-align:center}
    #selvage nav a:is(:hover,:focus-visible) {color:#100d0a;background:#e8d6af}
    #selvage .book {width:min(400px,57vw);margin:auto;padding:clamp(28px,8svh,84px) 0;text-align:center}
    #selvage h1 {font:400 clamp(40px,7vw,73px)/1.08 var(--ustav);margin:15px auto 5px;letter-spacing:.02em}
    #selvage h1 span {color:#c79640}
    #selvage .maker {display:flex;align-items:center;justify-content:center;gap:10px;letter-spacing:.11em;font-size:13px;color:#8e7756}
    #selvage .maker b {color:#dec578;font-weight:400} #selvage .maker b:nth-child(2){color:#dbd6cb} #selvage .maker b:nth-child(3){color:#d28e60}
    #selvage .letter {font:17px/1.6 Georgia,serif;color:#d5cbb8;max-width:35ch;margin:30px auto}
    #selvage .more {display:flex;flex-wrap:wrap;justify-content:center;gap:8px 20px;font:13px var(--mono);padding-top:10px}
    #selvage .more a {display:block;padding:10px 1px;text-decoration-color:#947e59;text-underline-offset:6px}
    #selvage .seal {width:50px;height:50px;image-rendering:pixelated}
    @media(max-width:650px){#selvage nav{grid-template-columns:repeat(6,1fr);width:min(100%,370px)}#selvage nav a{grid-column:span 2;padding:13px 3px;font-size:12px}#selvage nav a:nth-child(n+4){grid-column:span 3}#selvage .book{width:74vw}#selvage .letter{font-size:16px;margin:20px auto}#selvage .more{gap:6px 12px;font-size:12px}#selvage .maker{gap:6px;font-size:11px}}
  </style>
  <canvas aria-hidden="true"></canvas>
  <nav aria-label="Programs"><a href="./lantern/">Lantern</a><a href="./gunfight/">Gunfight</a><a href="./chinarl/">ChinaRL</a><a href="./szczja/app/index.html" title="Scripted coding-agent demo">szczja</a><a href="./ruthenian/">Ruthenian</a></nav>
  <div class="book">
    <canvas class="seal" width="25" height="25" aria-hidden="true"></canvas>
    <h1>MOGY<span>.</span>LA</h1>
    <div class="maker"><b>gold</b>·<b>silver</b>·<b>copper</b></div>
    <p class="letter">Welcome to my corner of the web. I write games, invent languages and teach the browser to play music. Sometimes I teach it to sew.</p>
    <div class="more"><a href="./embroidery.html">Embroidery</a><a href="./lab.html">Lab</a><a href="./#archive">Archive</a></div>
  </div>`;
  const [cloth,seal]=root.querySelectorAll('canvas');
  const c=cloth.getContext('2d'), pen=seal.getContext('2d');
  const bone='#c6bca2', copper='#a06343', gold='#cca050', dark='#473a2c';
  function paint(){
    const k=innerWidth<620?1:innerWidth<1060?2:3;
    const w=cloth.width=Math.ceil(innerWidth/k),h=cloth.height=Math.ceil(innerHeight/k);
    function stitch(x,y,ink){
      c.fillStyle=ink;
      for(const u of [x,w-x-1]) c.fillRect(u,y,1,1);
    }
    function diamond(x,y,r,ink){
      for(let n=-r;n<=r;n++)for(const sign of [1,-1])stitch(x+n,y+sign*(r-Math.abs(n)),ink);
    }
    function cross(x,y){
      for(let i=-15;i<=15;i++)stitch(x,y+i,bone);
      for(let i=-4;i<=4;i++)stitch(x+i,y-10,bone);
      for(let i=-10;i<=10;i++)stitch(x+i,y-4,bone);
      for(let i=-6;i<=6;i++)stitch(x+i,y+6+Math.round(i/3),bone);
      for(let i=-8;i<=8;i++)stitch(x+i,y+15+2*Math.floor(Math.abs(i)/3),gold);
    }
    function rosette(x,y){
      for(let i=-13;i<=13;i++)for(let j=-13;j<=13;j++){
        const a=Math.max(Math.abs(i),Math.abs(j)),b=Math.min(Math.abs(i),Math.abs(j));
        if(a+b===13||a===9&&b<5)stitch(x+i,y+j,bone);
        if(a===b&&a<=8||a+b===6||a-b===5&&a<=8)stitch(x+i,y+j,gold);
        if((a===11&&b>=7||a===b&&a>8)&&(a+b)%2===0)stitch(x+i,y+j,copper);
      }
    }
    const margin=Math.max(6,Math.floor(w*.09));
    const count=innerWidth<660?1:Math.max(1,Math.floor((w/2-215/k)/57));
    const start=innerWidth<660?Math.min(20,margin-4):Math.max(24,Math.floor((w/2-213/k-count*57)/2+28));
    for(let index=0;index<count;index++){
      const x=start+index*57;
      for(let i=-1;i<h/56+1;i++){
        const y=56*i+17+28*(index%2);
        diamond(x,y,22,dark);diamond(x,y,20,index%2?copper:bone);
        if((i+index)%2)cross(x,y);else rosette(x,y);
        diamond(x,y+28,3,gold);stitch(x,y+28,bone);
      }
      for(let y=0;y<h;y++)for(const s of [-1,1]){
        if(y%4!==3)stitch(x+s*25,y,dark);
        if(y%6===1)stitch(x+s*23,y,gold);
        if(y%8===4)diamond(x+s*19,y,2,copper);
      }
    }
  }
  // A single 25-pixel bobbin turns above the printer's mark.
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  let timer;
  function bobbin(t=0) {
    pen.clearRect(0,0,25,25);
    for(let i=0;i<150;i++){
      const u=2*Math.PI*i/150, a=2*u+t*.00025, r=7+3.3*Math.cos(3*u+t*.001);
      pen.fillStyle=Math.sin(3*u+t*.001)>0?bone:gold;
      pen.fillRect(Math.round(12+r*Math.cos(a)),Math.round(12+r*Math.sin(a)),1,1);
    }
  }
  function motion(){clearInterval(timer);bobbin();if(!calm.matches)timer=setInterval(()=>bobbin(performance.now()),90)}
  calm.onchange=motion;motion();paint();addEventListener('resize',paint);
}
