// A sheet of 96 × 19 type and a 59 × 310 analav shared by the ten settings.
function stream(seed) {
  let n = seed >>> 0;
  return () => {
    n = (n * 1664525 + 1013904223) >>> 0;
    return n / 4294967296;
  };
}

function wordmark(t) {
  const bone='#e8e2d2',gold='#dcba67',copper='#c5824f',shade='#69503a'
  function box(ctx,ink,x,y,w=1,h=1){ctx.fillStyle=ink;ctx.fillRect(x,y,w,h)}
  // Cut the stems, spurs and lozenges of each capital on an integer grid.
  function stroke(ink,x,y,X,Y,w=1,h=1){
    const length=Math.max(Math.abs(X-x),Math.abs(Y-y),1)
    for(let i=0;i<=length;i++)box(t,ink,Math.round(x+(X-x)*i/length),Math.round(y+(Y-y)*i/length),w,h)
  }
  function stem(x,y=3,end=14,ink=bone){
    box(t,ink,x,y,3,end-y+1);stroke(ink,x-1,y+1,x+2,y-2,2);stroke(ink,x-1,end+1,x+2,end-2,2)
  }
  function foot(x,ink=bone){stroke(ink,x,14,x+3,17,2);stroke(ink,x+3,17,x+6,14,2)}
  stem(2,3,15,gold);stem(9,3,14,gold);stem(16,3,15,gold)
  stroke(gold,4,1,10,7,2,2);stroke(gold,11,1,17,7,2,2);stroke(gold,0,17,6,15,2);stroke(gold,15,17,20,15)
  function bowl(x,open){
    box(t,bone,x,5,3,10);stroke(bone,x,5,x+6,1,2,2);stroke(bone,x+6,1,x+10,4,2,2)
    stroke(bone,x,13,x+5,17,2,2);stroke(bone,x+5,17,x+10,14,2,2)
    box(t,bone,x+9,open?9:4,3,open?6:11);box(t,bone,x+5,5,1,10)
    if(open)stroke(bone,x+6,10,x+12,8,1,2)
  }
  bowl(23,false);bowl(38,true)
  stem(54,3,8);stem(63,3,8);stroke(bone,54,7,59,11,3,2);stroke(bone,63,7,59,11,3,2);box(t,bone,59,10,3,6);foot(57)
  stroke(copper,65,16,67,14,2,2);stroke(copper,67,14,69,16,1,2)
  stem(72);stroke(bone,71,17,75,14,2);stroke(bone,75,14,79,16,2,2);stroke(bone,79,16,82,13,2)
  stem(84,6,16);stem(92,4,16);stroke(bone,84,5,90,1,2,2);stroke(bone,90,1,93,4,2,2);stroke(bone,85,11,93,8,2,2)

}

function bookmark(s, seed) {
  const random = stream(seed ^ 0x693dcc);
  const choose = list => list[Math.floor(random() * list.length)];
  const [bone,gold,copper,shade] = choose([
    ['#e8e2d2','#dcba67','#c5824f','#69503a'],
    ['#f1e5c9','#ebc477','#b5543b','#633e2a'],
    ['#e8e4dc','#dab059','#ac7550','#645644'],
    ['#fff0cf','#d7a457','#c46e42','#703829'],
  ]);
  const sew=(x,y,ink=bone,w=1,h=1)=>{s.fillStyle=ink;s.fillRect(x,y,w,h)};
  const line=(x1,y1,x2,y2,ink=bone)=>{
    const n=Math.max(Math.abs(x2-x1),Math.abs(y2-y1));
    for(let i=0;i<=n;i++)sew(Math.round(x1+(x2-x1)*i/n),Math.round(y1+(y2-y1)*i/n),ink);
  };
  const pitch=choose([3,4,5]);
  const inset=choose([2,3,4]);
  const chain=choose([true,false]);
  for(let y=0;y<272;y++)for(const side of [-1,1]){
    const phase=Math.abs(y%(2*pitch)-pitch);
    sew(29+side*28,y,shade);
    sew(29+side*22,y,y%4?shade:gold);
    sew(29+side*(23+phase),y,phase?copper:bone);
    if(chain)sew(29+side*(28-phase),y,phase===pitch?bone:shade);
  }
  function diamond(y,r,ink){for(let i=-r;i<=r;i++)for(const side of [-1,1])sew(29+i,y+side*(r-Math.abs(i)),ink)}
  function lozenge(y,level){
    diamond(y,20,copper);diamond(y,20-inset,shade);diamond(y,13,bone);diamond(y,9,gold);
    if(level&1)for(const sign of [-1,1]){
      for(let j=-2;j<=2;j++)sew(29+sign*(16-Math.abs(j)),y+j,gold);
      sew(29,y+sign*16,gold);
    }
    if(level&2)for(let i=0;i<8;i++){
      const a=i*Math.PI/4;
      line(29,y,29+Math.round(6*Math.cos(a)),y+Math.round(6*Math.sin(a)),i%2?copper:bone);
      diamond(y,3,gold);
    } else {
      sew(29,y-6,bone,1,13);sew(24,y,bone,11);sew(27,y-4,bone,5);
      for(let i=-2;i<=2;i++)sew(29+i,y+3+Math.floor(i/2),gold);
    }
  }
  const pair=choose([0,1,2,3]), other=choose([0,1]);
  lozenge(25,pair);lozenge(72,other);lozenge(206,other);lozenge(251,pair);
  // Keep the three arms and the position of the inscriptions fixed.
  sew(28,105,gold,3,39);sew(29,105,bone,1,39);
  sew(14,120,bone,31,3);sew(22,113,bone,15,2);
  for(let i=-6;i<=6;i++)sew(29+i,132+Math.floor(i/3),bone,1,2);
  for(let side of [-1,1])line(29+side*17,126,29+side*12,151,copper);
  sew(12,123,bone,1,5);sew(11,125,bone,3,2);sew(45,124,copper,3,3);
  for(let i=0;i<3;i++)sew(25-i*5,144+i*4,bone,9+i*10,2);
  const letters=[[7,2,2,2,2,2,7],[7,4,4,4,4,4,7],[5,5,5,2,5,5,5],[5,5,5,7,5,5,5],[5,5,7,7,7,5,5],[5,5,6,4,6,5,5],[2,5,5,7,5,5,5]]
  for(const [x,y,i] of [[11,105,0],[16,105,1],[39,105,2],[44,105,1],[12,131,3],[17,131,4],[39,131,5],[44,131,6]]){
    letters[i].forEach((row,j)=>{for(let k=0;k<3;k++)if(row&(4>>k))sew(x+k,y+j,bone)})
  }
  // Adam’s head under the steps. The crossing bones are separate from the jaw.
  for(const sign of [-1,1]){
    for(let offset=0;offset<2;offset++)line(29-sign*12,168+offset,29+sign*12,179+offset,bone);
    for(const y of [168,179]){
      sew(29+sign*13-1,y-1,bone,3,2);sew(29+sign*12-1,y+1,bone,3,2);
    }
  }
  const skull=[
    '....#########....',
    '..#############..',
    '.###############.',
    '.###############.',
    '#################',
    '###....###....###',
    '##.....###.....##',
    '##.....###.....##',
    '.##...##.##...##.',
    '.######...######.',
    '..#####...#####..',
    '....#########....',
    '....#.#.#.#.#....',
    '....#.#.#.#.#....',
  ];
  skull.forEach((row,j)=>[...row].forEach((v,i)=>{if(v==='#')sew(21+i,155+j)}));
  for(let x=1;x<=28;x+=2){
    const drop=choose([8,10,11,12]);
    for(const u of [x,58-x]){
      const y=272+Math.floor((28-Math.abs(u-29))*.8);
      sew(u,y+3,u%4===1?shade:copper,1,drop);
      sew(u,y+3+drop,gold);
    }
  }
  for(let x=1;x<=57;x++)sew(x,272+Math.floor((28-Math.abs(x-29))*.8),gold,1,2);
  diamond(278,6,gold);
}

function candle(p, frame) {
  const ink=(x,y,w,h,color)=>{p.fillStyle=color;p.fillRect(x,y,w,h)};
  p.clearRect(0,0,13,35);
  const tilt=[0,0,1,0,0,-1,0,0][frame%8];
  ink(6,2,1,30,'#8c5935');
  ink(6+tilt,tilt?2:1,1,3,'#d98338');
  ink(5,4,3,4,'#efaf48');ink(4,5,5,2,'#dc863e');ink(6,4,1,3,'#fff7cd');
  ink(5,10,3,19,'#be803c');ink(5,10,2,18,'#ebc575');ink(5,10,1,12,'#fff1c9');
  ink(4,11,1,3,'#ebc575');ink(8,11,1,6,'#b9783b');
  ink(2,28,9,1,'#f4d58a');ink(3,29,7,1,'#945f39');ink(5,30,3,3,'#c88f49');
  ink(4,32,5,1,'#cf944e');ink(2,33,9,1,'#e0b25c');ink(1,34,11,1,'#805431');
}
function knot(p,t) {
  p.clearRect(0,0,40,40);
  for(let i=0;i<240;i++){
    const u=2*Math.PI*i/240, a=2*u+t*.00025, r=11+5*Math.cos(3*u+t*.001);
    p.fillStyle=Math.sin(3*u+t*.001)>0?'#e8e2d2':'#dcba67';
    p.fillRect(Math.round(19.5+r*Math.cos(a)),Math.round(19.5+r*Math.sin(a)),1,1);
  }
}

export function createKit(seed) {
  const block=(name,w,h,alt)=>()=>`<canvas class="${name}" width="${w}" height="${h}" style="image-rendering:pixelated" ${alt?`role="img" aria-label="${alt}"`:'aria-hidden="true"'}></canvas>`;
  return {
    seed, random:stream(seed),
    mark:block('mark',96,19,'MOGY.LA'),
    cloth:block('cloth',59,310,'Three-barred cross over Adam’s skull and crossed bones'),
    candle:block('candle',13,35), knot:block('knot',40,40),
    draw(root) {
      const pens=name=>[...root.querySelectorAll('canvas.'+name)].map(el=>el.getContext('2d'));
      for(const p of pens('mark'))wordmark(p);
      for(const p of pens('cloth'))bookmark(p,seed);
      const flames=pens('candle'), knots=pens('knot');
      const calm=matchMedia('(prefers-reduced-motion: reduce)');
      let timer;
      function paint(){
        const t=calm.matches?0:performance.now();
        flames.forEach((p,i)=>candle(p,Math.floor(t/(176+33*i))+i*2));
        knots.forEach(p=>knot(p,t));
      }
      function start(){
        clearInterval(timer);
        paint();
        if(!calm.matches&&!document.hidden)timer=setInterval(paint,90);
      }
      calm.addEventListener('change',start);
      document.addEventListener('visibilitychange',start);
      start();
    },
  };
}
