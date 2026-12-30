/** A sign for each project, a pair to face each other on the ends of the towel: '#' bone, 'g' gold, 'c' copper. */
export const BROAD = 51, DEEP = 28;
function sew(draw) {
  const cloth = Array.from({length:28}, () => Array(51).fill('.'))
  function box(x,y,w=1,h=1,col='#') {
    for(let j=y;j<y+h;j++) for(let i=x;i<x+w;i++) {
      if(i<=0 || i>=50 || j<=0 || j>=27) throw Error(`${i},${j}`)
      cloth[j][i]=col
    }
  }
  function path(c,w,...coords) {
    for(let i=2;i<coords.length;i+=2) {
      const [x,y,u,v]=coords.slice(i-2,i+2), n=Math.max(Math.abs(x-u),Math.abs(y-v),1)
      for(let k=0;k<=n;k++) box(x+Math.round((u-x)*k/n),y+Math.round((v-y)*k/n),w,w,c)
    }
  }
  function motif(x,y,rows,flip=false) {
    rows.forEach((row,j)=>[...row].forEach((c,i)=>{if(c!==' ')box(x+(flip?-i:i),y+j,1,1,c)}))
  }
  function star(x,y,c='g') { motif(x-2,y-2,[`  ${c}`,` ${c}${c}${c}`,`${c}${c}.${c}${c}`,` ${c}${c}${c}`,`  ${c}`]) }
  function both(fn) { for(const s of [1,-1]) fn((x,y,r)=>motif(s===1?x:50-x,y,r,s===-1),s) }
  draw({box,path,motif,star,both})
  return cloth.map(r=>r.join(''))
}
const face = a=>[a,a.map(r=>[...r].reverse().join(''))]

const melody = sew(({box,motif,star,both})=>{
  both((m,s)=>{
    ;[1,3,6,3,8,4,1].forEach((h,i)=>box(s===1?1+i*2:49-i*2,14-h,1,2*h+1,i%2?'c':'g'))
    star(25+s*7, s===1?4:24,'c')
  })
  for(let i=0;i<16;i++)box(21+i,6-Math.floor(i/4),1,5)
  for(const [x,y] of [[21,21],[34,18]]) {
    box(x,8,3,y-8)
    motif(x-6,y-2,['  #######',' ########','#########','######## ','#######  ',' #####   '])
  }
  star(29,13)
})

const duel = sew(({motif,box,path})=>{
  for(let j=0;j<6;j++)for(let x=36-(j%2)*4;x<=49;x+=8){
    if((j===1&&x<44)||(j===2&&x<44)||(j===3&&x<40))continue
    box(x,2+4*j,Math.min(7,50-x),3,'c')
  }
  motif(1,4,[
    '   ##      ##          ##',
    '    ######################',
    '     #####.........#######',
    '    ######.ggg.ggg.#######',
    '  ########.ggg.ggg.#######',
    ' #########.ggg.ggg.##',
    '####################',
    '###gggg############',
    '##gggggg###..##..##',
    '##gg..gg##...#...##',
    '##gg..gg##....#..##',
    '##gggggg##########',
    '##gggggg#########',
    '##gg..gg##',
    '##g....g##',
    '##gg..gg###',
    '##ggggggg##',
    '###gggggg###',
    ' ###########',
    '  #########'])
  motif(28,2,['   g      g','   gg    gg','    gg  gg','g   ggggg','ggggggggg    g',' ggg###ggggggg','  gg#####ggg',' ggg###ggg','ggggggggggg','g   ggggg  gg','   gg  ggg','  gg    gg','  g      g'])
  for(const [x,y] of [[30,18],[36,15],[29,3],[41,11],[42,5],[25,22]])box(x,y,2,2,'c')
})

const tiger = sew(({both,box,star})=>{
  both(m=>{
    m(6,2,[
      '  ######',
      ' ########    ggggggg',
      '###....####gggg.....',
      '##..cc..#ggggggggg..',
      '##.ccccggggggggggg..',
      '##.ccggggggg........',
      '##..gg...ggggggggg..',
      ' ##ggg.....ggggggg..',
      '  gggggg....ggg.....',
      ' ggggggggg..gggggggg',
      ' gg....ggggggggggggg',
      'gggg.....ggggggggggg',
      'ggggg.###..ggggggggg',
      '  gggg.####.gggggggg',
      ' ##gggg.....gggggggg',
      ' ####ggggggggg......',
      '   ####ggg#####.... ',
      '  ####..########..  ',
      '    ##..##..#####.  ',
      '     #####..#####.  ',
      '       #########..  ',
      '        ###....  ###',
      '          ##########',
      '             #######'])
    m(1,17,['####','  ####','    ##',' ####','###'])
  })
  star(4,11,'c');star(46,11,'c')
})
const bamboo = sew(({both,path,box})=>{
  both(m=>m(1,2,[
    '  gg     g','   gg   gg','   gg  gg','   gg gg','   ggg','  gggg',' gggg gg','gg gg  gg','g  gg   gg','   gg    g','   cc','   gg','   gg    g','   gg  gg','   gg gg','   ggg','  gggg',' ggcc gg','gg gg  gg','g  gg   gg','   gg    g','   gg','   gg','   gg']))
  for(const x of [19,33]) {
    path('#',3,x,2,x-3,8,x-6,11)
    box(x,7,7,3)
    box(x+1,9,3,16)
  }
  path('#',3,35,23,32,23,31,22)
})

const chat = sew(({motif,box,star,both})=>{
  box(6,1,39,21);box(4,3,43,17);box(6,4,39,15,'.');box(8,3,35,17,'.')
  motif(11,21,['##########','#########','#######','#####','###','##'])
  both((m,s)=>star(25+s*15,11,'c'))
  box(24,5,3,4,'g');box(23,5,5,2,'g');box(16,9,19,8);box(18,8,15,10)
  box(14,11,2,4,'g');box(35,11,2,4,'g');box(18,10,15,5,'.')
  for(const x of [20,28]) box(x,11,3,3,'g')
  box(23,16,5,1,'.')
})
const quill = [
  '              gggg','            gggggg','          ggggggg','        ggggg.ggg','       ggggg.gg','      ggggg.g','      gggg.gggg','     gggg.gggg','     ggg.gggg','    ggg.ggg','    gg.gg','    g.ggg','    .gg','   g','  g',' g','g']
const page = sew(({box,motif,star})=>{
  box(3,3,39,22);box(5,8,35,15,'.');box(6,5,2,1,'.');box(10,5,2,1,'.');box(14,5,2,1,'.')
  for(const [y,w] of [[11,15],[15,11],[19,17]])box(8,y,w,2,'c')
  for(let i=0;i<12;i++)box(29+i,16-i,9,5,'.')
  box(33,2,10,9,'.');motif(31,2,quill);box(27,20,4,1,'g');star(46,21)
})
function book(write) {
  return sew(({box,motif,both,star})=>{
    both(m=>{
      m(2,8,['ggg','ggg','ggg',...Array(11).fill('gg'), 'ggggggggggggggg','gggggggggggggggggggg','               gggggggg','                   ggggg'])
      m(6,5,['  ##########','################','###################',...Array(13).fill('###################'),'     ##############','           ########','                ###'])
    })
    if(write) {
      for(const x of [9,29])for(let i=0;i<4;i++) box(x,9+i*3,i===3?8:12,1,'.')
      box(9,9,5,7,'c');star(11,12,'.')
      for(let i=0;i<15;i++)box(27+i,16-i,8,5,'.')
      box(33,3,13,8,'.');motif(30,1,quill)
    } else {
      both(m=>m(7,8,['          ...','         .....','        ..##...','  .    ..####...',' ...  ..##.###...','..... ...#.#......','  .  .............',' ... .............','.....####.........','  . #######.......','  . ##########....']))
      box(20,17,4,10,'c');box(21,25,2,2,'.');star(25,3)
    }
  })
}
const angel = sew(({both,box,motif})=>{
  both(m=>{
    const wing=['###','#####',' ######','  ##.####','   ##.#####','    ##.##.###','     ##.##.####','      ##.##.#####','       ##.##.#####','          ##.##.###','             ##.####','                ####']
    m(6,1,wing);m(6,15,[...wing].reverse())
    m(1,10,['#####',' ########','  ###########','   ##############','     ####..#######','       ####..#####','         ####..###','           ####'])
    m(18,5,['     ggg','   ggggg','  gg    ',' gg   cc','gg  cccc','g  ccc##','g  cc###','g  cc#..','g  cc#..','g  cc###','g   c###','gg   ###',' gg   ##','  gg    ','   ggggg','     ggg'])
  })
})
const needle = sew(({box,path,motif,star})=>{
  box(15,2,3,23);box(11,5,11,2);box(5,10,23,3);path('#',2,10,16,21,20)
  star(6,21,'c');star(27,5,'c')
  path('g',2,28,24,39,13,39,10,43,6,46,6,46,9,42,13,39,13)
  path('c',1,42,10,37,5,37,3,39,1,46,1,49,4,49,13,43,19,43,22,40,25,32,25)
  for(let x=19;x<28;x+=4){path('c',1,x,23,x+2,25);path('c',1,x,25,x+2,23)}
})
export const signs = {lantern:face(melody),gunfight:face(duel),chinarl:[tiger,bamboo],szczja:[chat,page],ruthenian:[book(true),book(false)],embroidery:[angel,needle]}
