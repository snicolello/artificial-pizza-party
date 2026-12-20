// Campus employee. Coordinates are in 3px cells, origin is the midpoint between shoe soles.
// Twelve poses per 0.64 s stride, ground contact on poses 0 and 6. No wall clock or mutable state.
// Directions 0 front, +/-1 side, +/-2 rear. Negative faces left.
// Draw to the pixel grid even at fractional scales; no image or sheet dependencies.
function drawPerson(c,x,y,t,walking,dir,scale=1,hat='wizard') {
  if (!(scale>0)) return;
  const rear=Math.abs(dir)===2, walk=!!walking, pitch=scale*3;
  const front = !dir, R=Math.round, frame=Math.floor(t*18.75+1e-7), p=(frame%12+12)%12;
  const bob=walk?[0,1,1,0,-1,-1][p%6]:+(Math.cos(t*3)<-.68);
  const tilt=walk?[0,1,1,0,-1,-1][(p+5)%6]:0;
  const swing=walk?[4,4,3,0,-3,-4,-4,-4,-3,0,3,4][p]:0;
  const ink='#161329',sky='#fff6da',cer='#cbcce1',shade='#8987ae',pant='#41415f',gold='#ffcd4b';
  c.save();c.translate(R(x),R(y));c.scale(dir<0?-1:1,1);
  function b(x,y,w,h,k=ink) {
    const l=R(x*pitch), u=R((y-44)*pitch);
    c.fillStyle=k;c.fillRect(l,u,R((x+w)*pitch)-l,R((y+h-44)*pitch)-u)
  }
  function cut(x,y,w,h,k=ink){b(x+1,y,w-2,h,k);b(x,y+1,w,h-2,k)}
  function segment(x,y,a,d,width,k) {
    let n=Math.max(Math.abs(x-a),Math.abs(y-d),1);
    for(let i=0;i<=n;i++)b(R(x+(a-x)*i/n)-(width>>1),R(y+(d-y)*i/n)-(width>>1),width,width,k)
  }
  function leg(near) {
    const z=(p+(near?0:6))%12, moving=walk&&!front;
    const hip=(near?-1:2), offset=moving?[6,4,2,0,-2,-4,-6,-6,-5,-3,1,4][z]:near?-3:2;
    const ankle=offset+(near?-1:0), h=41-(moving?[0,0,0,0,0,0,0,1,2,3,2,1][z]:0);
    const knee=R((ankle+hip)/2)+(moving?[1,2,2,1,1,0,0,1,2,3,2,1][z]:0), ky=37+bob;
    const col=near?pant:'#29273f';
    for(let w of [5,3]){
      segment(hip,34+bob,knee,ky,w,w===5?ink:col);
      segment(knee,ky,ankle,h,w,w===5?ink:col);
    }
    let shoe=ankle+(front&&near?-4:-2);
    cut(shoe,h-1,7,4);b(shoe,h+2,6,1);
    b(shoe+1,h,5,2,near?'#30314c':'#252136');b(shoe+3,h,2,1,near?'#73748e':'#53546b')
  }
  function sleeve(near) {
    const arm=near?-6:6,x=arm+(near?-swing:swing),y=(near?31:33)-(Math.abs(swing)>2?1:0);
    segment(arm,29,x,y,5,ink);
    segment(arm,29,x,y,3,near?cer:shade);
    b(x-1,y-1,3,1,near?sky:cer);
    cut(x-2,y,5,4);b(x-1,y+1,3,2,'#f39e5c');b(x,y+1,2,1,'#ffe798');
    if(near){
      c.save();c.translate(R(x*pitch),R((y+3)*pitch));
      b(-2,0,5,2);b(-1,0,3,1,'#955333');b(-1,1,3,1,ink);
      cut(-5,2,11,7);b(-4,3,9,5,'#773c36');b(-4,3,7,2,'#cb7541');b(-4,6,7,2,'#9d4d32');
      b(3,3,1,5,'#502631');b(-3,3,4,1,'#ffac60');b(-1,5,2,1,gold);
      c.restore()
    }
  }
  leg(false);leg(true);
  c.translate(0,R(bob*pitch));
  if(!front)sleeve(false);
  cut(-6,26,13,10);b(-5,27,11,7,shade);b(-3,27,9,7,cer);b(-2,27,7,6,sky);
  b(-5,34,10,1,'#322b40');b(0,34,2,1,gold);
  if(rear) {
    b(-4,28,9,1,shade);b(0,29,1,4,cer);b(1,30,1,3,'#fffdf1');
    b(-1,34,5,1,'#372b40')
  } else {
    const a=front?0:3;
    b(a-2,27,5,2,shade);b(a-1,27,3,3,'#a32056');b(a-1,28,3,1,'#ff88b2');
    const tail=a+(walk?[0,-1,-1,-2,-2,-1][p%6]:0);
    segment(a,30,tail,33,3,'#ae174e');segment(a,30,tail,33,2,'#fc397c');b(tail,35,1,1,'#87194f');
  }
  if(front)sleeve(false);
  sleeve(true);
  // Chamfered CRT casing, vent slots, glass and status light.
  cut(-11,12,23,16);cut(-10,13,21,14,shade);cut(front?-10:-7,13,front?21:18,14,cer);
  if(rear) {
    // Vented CRT back, dark recessed cable bay and a tiny inventory label.
    cut(-10,13,19,14,cer);b(9,14,2,12,shade);b(10,15,1,10,sky);
    cut(-10,15,16,11,shade);cut(-9,15,14,10,'#b1afc4');
    b(-8,15,12,1,sky);b(-8,16,12,1,cer);
    for(let i=-7;i<=3;i+=2)b(i,17,1,3,'#4b496a');
    b(-7,21,6,3,sky);b(-6,22,4,1,shade);
    b(0,21,4,3,ink);b(1,22,2,1,'#e68f45');b(6,17,2,6,shade);
  } else {
    cut(front?-9:-6,13,front?20:17,13,sky);
    if(!front){for(let i=0;i<3;i++)b(-10,18+i*2,3,1,'#44415b');b(-10,15,3,1,cer)}
    const left=front?-8:-5,w=front?17:15;
    cut(left,14,w,12,shade);cut(left,15,w,10,ink);cut(left+1,16,w-2,8,'#17223c');
    b(left+2,16,w-4,1,'#303855');b(left+1,17,1,2,'#405572');b(left+2,17,1,1,'#5c748c');
    b(7,26,2,1,'#19e1c4');b(4,26,2,1,'#717694');
    const blink=t%3.83>2.73&&t%3.83<2.87;
    for(let eye of front?[-4,3]:[0,6]){
      const hh=blink?1:4,yy=blink?20:18;
      b(eye-1,yy,4,hh,'#195277');b(eye,yy,2,hh,'#27eaff');b(eye,yy,1,hh,'#b8fff9');
    }
  }
  // Keep the crown of each hat within the same 44-cell height at rest.
  c.translate(0,R(Math.max(0,-bob)*pitch));
  if(hat==='crown'){
    const amber='#cc661d',glint='#fff2a0';
    b(-9,7,19,7);b(-10,3,3,7);b(8,3,3,7);
    for(let i=-8;i<=8;i+=4){
      const h=i===0?0:Math.abs(i)===8?1:3;
      cut(i-1,h,3,3);b(i,h+1,1,1,glint);b(i-1,h+2,3,8-h);
      b(i-2,h+5,5,3);b(i,h+2,1,6-h,gold);b(i-1,h+5,3,3,gold)
    }
    b(-8,8,17,5,amber);b(-8,8,17,1,glint);b(-8,9,17,3,gold);
    for(let j of [-6,0,6]){
      b(j-1,9,3,3,'#a84531');b(j,9,1,2,j?'#4de8ff':'#ff4263');b(j-1,10,1,1,glint)
    }
    b(-7,12,14,1,glint)
  } else if(hat==='cone'){
    const orange='#ff6e21',orangeShade='#ac2b29';
    for(let row=0;row<12;row++){
      const width=1+Math.floor(.56*row);
      b(-width-1,row,2*width+3,2);
      if(!row)continue;
      const tape=row===4||row===5||row===9||row===10;
      b(-width,row,2*width+1,1,tape?sky:orange);
      b(-width,row,Math.max(1,width>>1),1,tape?shade:orangeShade);
      b(width-1,row,1,1,tape?'#fff':'#ffc761')
    }
    cut(-10,11,21,4);b(-9,12,19,2,orangeShade);b(-6,12,15,1,orange)
  } else if(hat==='chef'){
    cut(-8,6,17,8);b(-7,7,15,6,sky);b(-7,7,2,6,shade);
    for(const [i,j] of [[-7,2],[7,2],[0,0]]){
      cut(i-5,j+1,11,6);cut(i-4,j,9,8);
      cut(i-4,j+2,9,4,cer);cut(i-3,j+1,7,6,cer);
      cut(i-3,j+1,7,5,'#fffdf0')
    }
    b(-7,7,15,2,cer);b(-5,8,13,1,sky);b(-5,9,13,1,cer);
    for(const i of [-5,-2,2,5])b(i,7,1,2,shade);
    b(3,10,4,2,'#fff')
  } else if(hat==='cowboy'){
    const brn='#a34e2a',tan='#df8842',hi='#ffbf64';
    cut(-8,1,17,11);cut(-7,0,7,4);cut(1,0,7,4);
    b(-7,2,15,9,brn);b(-6,1,5,2,tan);b(2,1,5,2,tan);b(-4,3,11,6,tan);
    b(-5,2,9,2,'#6f3526');b(2,2,4,1,hi);b(5,4,2,4,hi);
    b(-7,8,15,2,'#402433');b(3,8,2,2,gold);
    cut(-13,9,27,5);b(-10,12,21,3);
    for(let side of [-1,1]){
      const i=side<0?-14:10;
      cut(i,7,5,5);b(i+1,8,3,3,tan);b(i+1,8,2,1,hi)
    }
    b(-11,10,23,3,brn);b(-9,12,19,2,'#6f3526');b(-10,10,21,1,tan);b(-5,10,13,1,hi)
  } else {
    c.translate(0,-R(pitch));
    // Bent cone and tip trail the body's rise and fall by one pose.
    const tip=walk?-1:+(Math.sin(t*2)>.4);
    b(-10,10,20,3);b(-8,8,16,3);b(-7,6,13,3);b(-6,4,10,3);
    b(-5,2,8,3);b(-6+tip,1+Math.max(0,tilt),7,3);b(-8+tip,2+tilt,4,2);b(-9+tip,3+tilt,3,2);
    const violet='#693aca',purp='#43218a',lit='#a068ee';
    b(-8,10,16,2,purp);b(-7,9,14,2,purp);b(-6,7,11,2,purp);b(-5,5,8,2,purp);b(-4,3,6,2,purp);
    b(-5+tip,2+tilt,5,2,violet);b(-7+tip,3+tilt,3,1,lit);
    b(-3,3,5,3,violet);b(-4,5,7,3,violet);b(-4,7,9,3,violet);b(-5,9,12,2,violet);
    b(0,3,1,2,lit);b(2,5,1,2,lit);b(4,7,1,2,lit);b(6,9,1,2,lit);
    b(-8,10,16,2,'#8b275d');b(-5,10,12,1,'#d83d76');b(2,10,3,2,gold);b(3,10,1,1,'#772052');
    cut(-12,11,25,4);b(-11,12,23,2,purp);b(-9,12,19,1,lit);b(-5,13,13,1,violet);
    function star(u,v){b(u-1,v,3,1,gold);b(u,v-1,1,3,gold);b(u,v,1,1,sky)}
    star(-2,5);star(2,8);b(-5,8,1,1,gold);b(-8,12,1,1,gold);b(8,12,1,1,gold);
    star(-8+tip,5+tilt);
  }
  c.restore()
}
