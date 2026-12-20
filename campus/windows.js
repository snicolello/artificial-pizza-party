// Two overtime desks, in the original 1774 x 887 campus projection.
// Leave the glass perimeter and steel dividers visible by clipping each pane.
function drawOvertime(c,t,n,l) {
  const ink='#15152a',edge='#38415a',silver='#90a6b1',white='#fffae6',pink='#ff4d70',blue='#60fff9';
  function desk(cx,cy,lower) {
    const off=lower?n*l:0;
    if(off>=.999)return;
    c.save();
    c.beginPath();
    const bounds=lower?[[76,93],[95,116],[119,140]]:[[711,723],[726,741],[744,761]];
    for(const [a,b] of bounds) {
      const y=x=>(lower?217:118)-Math.floor((x-bounds[0][0])*.15);
      c.moveTo(a,y(a));c.lineTo(a,y(a)-43);c.lineTo(b,y(b)-43);c.lineTo(b,y(b));c.closePath();
    }
    c.clip();
    c.translate(cx,cy);
    c.globalAlpha*=1-off;
    const phase=t+(lower?2.62:0), beat=phase%8, pause=beat>5.5&&beat<7.5;
    const blink=(beat>2.66&&beat<2.82)||(beat>6.9&&beat<7.2);
    const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h)};
    // Background chair, pedestal, desk front. Slats rise one pixel per six.
    r(-9,7,12,20,ink);r(-8,8,8,15,'#514767');r(-7,9,2,9,'#796a91');
    for(let i=-2;i<=4;i++) {
      r(6*i,17-i,6,11,ink);r(6*i,20-i,6,8,'#423753');
      r(6*i,20-i,6,1,'#695a73');r(6*i,17-i,6,2,lower?'#cc9054':'#ba7c5c');
      r(6*i,17-i,6,1,'#ffd98b');
    }
    // Monitor, stand, amber power LED. Dim green lines scroll vertically.
    r(15,13,10,2,ink);r(19,9,3,5,edge);
    r(13,-3,12,14,ink);r(14,-2,10,12,silver);r(15,-2,8,11,edge);
    r(14,-1,7,9,'#142d3b');r(22,-1,1,9,'#697a83');r(15,9,1,1,'#ffcb63');
    for(let i=0;i<4;i++)r(15,i*2,1+((i+Math.floor(phase*2))%5),1,i===1?'#ffcf71':'#44e8be');
    // Shirt, collar, tie and keyboard.
    r(-6,6,13,12,ink);r(-5,7,11,10,silver);r(-3,7,8,9,white);
    r(-1,8,5,2,edge);r(0,9,3,2,pink);r(1,10,1,6,pink);r(0,13,3,4,pink);
    r(5,15,10,2,ink);r(4,16,7,2,edge);r(6,15,6,1,'#757b83');
    for(let i=0;i<4;i++)r(6+i*2,16,1,1,'#cfe3c0');
    // Alternating wrists. A periodic break for a very long look outside.
    const arm=Math.floor(phase*8)%4;
    const a=pause?0:arm===1?4:arm===2?1:0;
    const b=pause?0:arm===3?4:arm===0?1:0;
    c.save();c.translate(-1,0);
    r(5,11,4,4,ink);r(6,12,2,2,white);
    r(8,13-b,5,3,ink);r(9,13-b,3,2,white);
    r(-6,11,5,6,ink);r(-5,11,3,5,silver);r(-4,11,2,3,white);
    r(-4,14,8,4,ink);r(-3,15,6,2,silver);r(-3,15,4,1,white);
    r(2,14-a,6,4,ink);r(3,14-a,4,3,silver);r(3,14-a,3,2,white);
    if(a||b)r((a?5:11),17,1,1,blue);
    c.restore();
    // CRT case, vent slots, indicator and phosphor face.
    c.save();
    c.translate(0,pause?-2:Math.floor(phase*2.5)%4===2?1:0);
    const tilt=lower?1:0;
    if(tilt){r(-10,-6,19,13,ink);r(-9,-7,17,15,ink)}
    r(-9,-6,18,13,ink);r(-8,-7,16,15,ink);
    r(-8,-5,16,11,silver);r(-7,-6,15,12,white);r(-7,5,14,2,silver);
    r(-8,-4,3,9,'#9299ac');r(-8,-5,3,1,'#c6d1db');
    for(let i=0;i<3;i++)r(-8,-2+i*2,2,1,edge);
    r(-5,-5,12,10,edge);r(-4,-4,11,8,'#061329');r(-3,-4,9,1,'#24425a');
    r(-4,-3,1,2,'#386170');r(6,5,1,1,'#f8365d');r(-4,5,5,1,white);
    for(let i of [0,4]) {
      const xpos=(pause?-2:0)+i;
      if(blink)r(xpos,1,2,1,blue);
      else {r(xpos,-1,2,3,blue);r(xpos,-1,1,2,white)}
    }
    if(lower) {
      // Headset and mic on the lower floor.
      r(-7,-9,13,2,ink);r(-9,-8,3,4,ink);r(5,-8,2,3,ink);
      r(-10,-3,4,7,ink);r(-10,-2,3,5,'#3d7188');r(-10,-1,2,3,blue);
      r(-8,3,2,2,ink);r(-6,4,4,1,ink);r(-3,3,2,2,ink);r(-3,3,1,1,pink);
      r(-6,-9,8,1,'#579dab');
    }
    c.restore();
    // Coffee or folders.
    if(lower) {
      r(-20,19,11,3,ink);r(-20,19,9,1,'#ffd98b');
      for(let i=0;i<3;i++){
        const x=-18+i%2;
        r(x,16-i*3,8,3,ink);r(x,16-i*3,7,2,white);r(x,16-i*3,7,1,[pink,'#ffe486',blue][i]);
      }
    } else {
      r(-20,18,12,2,ink);r(-20,18,9,1,'#ffd98b');
      r(-15,13,4,5,ink);r(-14,14,2,3,edge);
      r(-19,12,6,7,ink);r(-18,13,4,5,'#ff9b43');r(-18,14,3,3,'#ffca60');r(-18,13,4,1,'#994533');
      for(let i=0;i<2;i++) {
        let k=(Math.floor(phase*6)+i*5)%10;
        r(-17+Math.round(Math.sin(k)),10-k,1,2,'rgba(255,255,234,.65)');
      }
    }
    // Cool glass reflections under the retained external window bars.
    r(-10,-9,20,34,'rgba(105,197,202,.055)');
    r(14,-2,1,13,'rgba(234,255,255,.13)');
    c.restore();
  }
  desk(733,89,false);
  desk(105,184,true);
}
