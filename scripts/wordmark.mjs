// The original 96 × 19 hand-cut bitmap capitals.
export function wordmark(t) {
  const bone='#e8e2d2',gold='#dcba67',copper='#c5824f'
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
