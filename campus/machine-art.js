// Facilities · illustrated service elevation. 400 x 210 logical pixels.
// This display reports the supplied state. All order logic stays outside the illustration.
function drawMachine(c,t,s) {
  c.save(); c.scale(2,2); c.imageSmoothingEnabled=false;
  const {round:R,floor:F,cos:C,sin:S,PI}=Math, tau=PI*2, ink='#20162b', white='#fff5d4';
  const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(1-C(clamp(x)*PI))/2;
  let seed=563;
  const rand=n=>(seed=seed*16807%2147483647)%n;
  function b(x,y,w,h,k=ink){c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(h))}
  function cut(x,y,w,h,k){b(x+1,y,w-2,h,k);b(x,y+1,w,h-2,k)}
  function row(x,y,w,h,colors){colors.forEach((k,i)=>b(x,y+F(h*i/colors.length),w,F(h*(i+1)/colors.length)-F(h*i/colors.length),k))}
  function line(x,y,X,Y,k,w=1){let n=Math.max(1,R(Math.max(Math.abs(X-x),Math.abs(Y-y))));for(let i=0;i<=n;i++)b(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,k)}
  function oval(x,y,w,h,k){for(let i=-h;i<=h;i++){const d=R(w*Math.sqrt(1-(i/(h+.35))**2));b(x-d,y+i,2*d+1,1,k)}}
  function halo(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');b(x-r,y-r,2*r,2*r,g)}
  function glint(x,y,k){b(x-2,y,5,1,k);b(x,y-2,1,5,k)}
  const letters={A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101311110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e','!':'04040404040004',':':'00040000000400','.':'00000000000404','-':'0000001f000000'};
  function label(text,x,y,col=ink,s=1){
    let l=R(x-(text.length*6-1)*s/2);
    for(let ch of text){const rows=letters[ch];if(rows)for(let j=0;j<7;j++){let mask=parseInt(rows.slice(2*j,2*j+2),16);for(let i=0;i<5;i++)if(mask&(16>>i))b(l+i*s,y+j*s,s,s,col)}l+=6*s}
  }
  const age=Math.max(0,s.age), ring=s.action==='ding'?age:99, run=s.action==='order'?age:99;
  const tone={cold:'#72ecff',warm:'#ffca50',hot:'#ff5138'};
  const color=tone[s.actual]||'#77f9cd';
  const dials={cold:-1.03,warm:0,hot:1.03};
  function bolt(x,y){
    b(x-2,y-1,5,4,'#0f2b39');b(x-1,y-2,3,4,'#8eafb0');b(x-1,y-2,2,1,'#ddf4cf');b(x-1,y,3,1,'#4e6d71')
  }
  function stripes(x,y,w,h){
    b(x,y,w,h,ink);
    for(let k=0;k<h;k++)for(let i=0;i<w-12;i+=12)b(x+i+k,y+k,6,1,'#e7a240')
  }
  function pipe(x,y,len,vertical=false,copper=false){
    const colors=copper?['#512739','#9e4840','#ea8950','#ffcc78','#be6142','#803c3d','#4c2433']:['#213146','#385468','#638493','#9bb6b5','#587082','#3c5165','#2c374d'];
    const draw=(a,d,w,h,k)=>vertical?b(x+d,y+a,h,w,k):b(x+a,y+d,w,h,k);
    draw(0,-1,len,9);
    colors.forEach((k,j)=>draw(0,j,len,1,k));
    for(let i=10;i<len-4;i+=44){
      draw(i,-2,6,11);draw(i+1,-1,4,9,colors[4]);draw(i+2,-1,1,9,colors[2]);draw(i+1,1,4,2,colors[3])
    }
  }
  function lamp(x,y,col,on=true){
    cut(x-4,y-4,9,10);cut(x-3,y-3,7,7,on?col:'#3e4050');b(x-1,y-2,2,1,on?white:'#6b6c79');
    if(on)halo(x,y,14,col+'75')
  }
  // Indigo cinderblock back room, cast iron pipes and conduit.
  b(0,0,400,210,'#151527');
  for(let j=0;j<14;j++)for(let i=0;i<=14;i++){
    let x=i*31-(j%2)*15, y=j*13;
    b(x,y,30,12,['#35465b','#304054','#2c3b51','#27374c'][rand(4)]);
    b(x+1,y,28,1,'#9cbabe13');b(x+rand(21),y+5,rand(7),1,'#171f3233')
  }
  for(let x of [16,64,328,380])pipe(x,-4,171,true,x===64||x===380);
  pipe(-10,17,430);pipe(276,31,129,false,true);pipe(-10,121,420,false,true);
  for(let x of [114,320])for(let i=0;i<125;i++){
    let u=i/125;b(x+i-71,31*S(u*PI)+2+12*u,2,3,ink)
  }
  b(0,0,400,6,'#131727');b(0,6,400,2,'#4b5262');
  row(0,166,400,44,['#192233','#27374c','#3a4556','#384255','#343951','#323a50']);
  for(let i=0;i<150;i++)b(rand(400),174+rand(36),1+rand(10),1,i%2?'#0e1c3444':'#829eb932');
  for(let j=0;j<4;j++)b(0,166+j*13,400,1,'#162739');
  for(let x=0;x<470;x+=44)line(x,166,x+R((x-200)*.21),210,'#1d2539');
  oval(205,179,148,15,'#1b192d');oval(203,178,130,11,'#141325');
  // Safety board. The number wheel has long since jammed.
  cut(5,42,73,59);b(7,44,69,55,'#e5ddb0');b(9,46,65,13,'#9c353a');
  label('DAYS SINCE',41,49,white);label('INCIDENT',41,62,'#4c2b30');
  b(19,72,44,23,'#886548');
  for(let x of [21,35,49]){b(x,73,12,20);label('0',x+6,76,'#f4da9e',2);b(x,83,12,1,'#61454c')}
  for(let i=0;i<15;i++)b(7+rand(66),45+rand(52),1,1,'#9d3d376e');
  // Maintenance valve and oil leakage.
  for(let i=0;i<4;i++)line(40,124,40+12*C(i*PI/2),124+12*S(i*PI/2),'#e85542',3);
  for(let j=0;j<64;j++)b(39+12*C(j*tau/64),123+12*S(j*tau/64),4,4,j>32?'#ef6850':'#a33045');
  bolt(41,125);b(15,146,10,22,'#253142');b(17,145,6,21,'#4f636e');b(18,148,1,18,'#819195');
  oval(20,183,16,3,'#112834');b(10,182,7,1,'#a36d9f');
  let drip=(t*.65)%1;
  if(drip<.8)b(19,166+26*drip*drip,2,4,'#77d7bd');
  else b(20-(drip-.8)*42,183,(drip-.8)*84,1,'#6899a0');
  // Clipboard from purchasing.
  cut(323,46,73,74,'#161623');b(325,48,69,69,'#985740');b(328,51,63,62,'#ffebbb');
  b(347,45,24,9,'#4e4e60');b(349,46,20,6,'#acbbb3');b(353,47,12,2,'#3f3b45');
  label('PO 0042',359,58,'#5a4854');b(333,68,53,1,'#ae8c72');
  label('QTY',359,72,'#624854');label('600',359,81,'#ae3541',2);
  b(331,98,57,12,'#ba4443');label('APPROVED',359,100,white);
  // Footings, flanges, cast enamel body.
  for(let x of [90,269]){
    cut(x,168,42,16);b(x+4,172,34,8,'#456174');b(x+5,175,29,2,'#98abb1');
    b(x+1,181,40,3,ink)
  }
  cut(76,84,18,68);cut(79,86,13,64,'#476973');
  for(let y=91;y<147;y+=9)b(79,y,9,4,'#2b3444');
  cut(309,65,14,91);cut(310,69,11,83,'#466575');
  for(let y=75;y<146;y+=8)b(313,y,8,4,'#223442');
  // Stack and flywheel perched on the chassis.
  pipe(109,13,27,true,true);pipe(134,8,39,true);
  b(165,24,47,16);b(167,26,43,13,'#467785');
  for(let i=170;i<210;i+=6)b(i,27,3,9,'#1d2d42');
  c.save();c.translate(0,run<.6?R(S(run*39)):0);
  cut(83,36,233,140);cut(86,38,227,135,'#1b4957');cut(88,38,223,130,'#2d727a');
  cut(89,39,221,126,'#419393');b(91,39,217,3,'#7ed3bb');b(89,42,2,119,'#69bcaa');
  b(92,166,216,2,'#2e666a');
  for(let i=0;i<88;i++)b(90+rand(217),42+rand(120),rand(4)+1,1,i%2?'#175564':'#74b7a4');
  for(let x of [93,305])for(let y of [46,161])bolt(x,y);
  // A polished brass service bell and solenoid hammer.
  const shake=ring<1?R(S(ring*66)*4*Math.exp(-ring*3)):0;
  cut(221,28,78,11);b(224,29,72,3,'#8e5641');b(225,29,70,1,'#ffe1a2');
  c.save();c.translate(shake,0);
  b(254,5,10,7);b(255,6,8,3,'#e8983e');b(256,6,4,2,white);
  oval(259,26,26,17,ink);oval(259,26,24,15,'#a34c2a');oval(257,26,21,15,'#e68622');
  oval(255,25,17,14,'#ffc443');oval(252,23,11,11,'#ffe590');
  b(245,18,3,6,white);b(248,16,4,3,white);b(278,20,2,7,'#f8b451');
  b(229,27,61,11,'#214953');cut(228,26,62,9);b(230,27,58,5,'#ea8a2a');b(231,27,56,2,'#ffe896');b(231,32,56,1,'#9d4b2e');
  // Mask the underside of the dome where it meets the brass lip.
  b(232,34,53,3,ink);b(235,37,52,2,'#7ed3bb');b(236,39,49,5,'#419393');
  if(ring<.75){
    halo(259,19,53,'#ffcd5c65');
    for(let i=0;i<3;i++){let x=225-i*5-R(ring*7);line(x,14,x-2,19,'#ffe288',2);line(x-2,19,x,23,'#ffe288',2)}
  }
  c.restore();
  const hammer=299-(ring<.21?R(11*(1-ring/.21)):0);
  line(304,36,hammer,21,ink,4);line(305,36,hammer+1,21,'#a6aba0',2);
  oval(hammer,20,6,6,ink);oval(hammer,20,5,5,'#de4638');b(hammer-3,17,4,2,'#ffb171');
  // Dial and identity plaque.
  cut(101,46,78,24);b(103,48,74,20,'#ecb348');label('DING',138,51,'#382338',2);
  cut(96,75,85,80,'#1a4959');cut(97,76,83,77,'#6db8aa');cut(99,77,79,74,'#355e66');
  oval(138,109,30,30,'#142b3a');oval(138,109,28,28,'#597783');oval(138,109,26,26,'#ecd7a1');
  for(let j=-13;j<=13;j++){let q=j*.11;line(138+19*S(q),109-19*C(q),138+23*S(q),109-23*C(q),j<-4?'#347897':j>4?'#c53531':'#c28327',2)}
  for(let j=-6;j<=6;j++){let q=j*.22;line(138+16*S(q),109-16*C(q),138+18*S(q),109-18*C(q),ink)}
  label('SET',138,119,'#705549');
  const angle=dials[s.dial]+S(t*12)*.025;
  line(138,109,138+22*S(angle),109-22*C(angle),'#8d1f31',2);oval(138,109,5,5,ink);bolt(138,109);
  for(let i=0;i<3;i++){let key=['cold','warm','hot'][i];lamp(115+23*i,144,tone[key],key===s.dial)}
  // Duct tape, with lifted corner.
  for(let i=0;i<27;i++){let y=150+F(i*.29);b(88+i,y,1,9,'#95a4a5');b(88+i,y+1,1,1,'#d2dacc');b(88+i,y+8,1,1,'#627483')}
  b(112,157,4,3,'#f6e8c7');
  // Output enclosure. Independent actual-state indicator and heat lamps.
  cut(186,46,112,112,ink);cut(188,48,108,108,'#263d4d');
  b(191,50,102,20,'#0e202e');b(191,70,102,1,'#6a95a2');
  label('OUT',209,56,'#90b2ac');
  let status=run<.55?'...':s.actual?s.actual.toUpperCase():'---';
  label(status,258,53,run<.55?'#fff5bc':color,2);
  b(192,76,100,67,'#171428');b(194,79,96,60,'#321f39');
  for(let x=199;x<290;x+=7)b(x,79,2,47,'#211830');
  let brightness=run<.58?S(run*34)>0:!!s.actual;
  cut(197,80,90,6);b(199,81,86,3,brightness?color:'#846044');
  if(brightness)halo(242,94,58,color+'6b');
  for(let x of [194,286]){b(x,87,4,45,'#3f4355');b(x,87,1,45,'#849396')}
  for(let i=0;i<7;i++)b(198,115+i*4,88,2,'#604652');
  // Sliding steel tray and stamped paper plate.
  const out=run<.27?1-ease(run/.27):ease((run-.27)/.68);
  const yy=126+R(out*35);
  for(let j=0;j<yy-118;j++){
    const w=R(42+j*.35);b(242-w,118+j,w*2,1,ink);b(244-w,118+j,w*2-4,1,j%6<2?'#70818d':'#485668')
  }
  c.save();c.translate(242,yy);
  cut(-59,-3,118,14);b(-57,-1,114,9,'#7b8996');b(-57,-1,114,2,'#c8d2bf');stripes(-55,2,110,5);
  c.translate(0,-4);
  oval(0,-5,54,11,'#273242');oval(0,-7,53,11,'#91a2b5');oval(0,-9,53,11,'#f9f4d2');
  oval(0,-9,46,8,'#bcc2bb');oval(0,-8,44,7,'#e0ddc5');
  if(s.actual && run>=.27) {
    const cold=s.actual==='cold', hot=s.actual==='hot';
    // Steam on the warm slice. Convection and dripping cheese on hot.
    c.save();c.beginPath();c.rect(-48,80-yy+4,96,100);c.clip();
    if(!cold)for(let u=0;u<(hot?5:2);u++){
      for(let i=0;i<(hot?27:16);i++){
        let x=-15+u*(hot?9:23)+3*S(i*.25-t*4+u*3);
        if(S(t*4+i*.5+u)>-.72)b(x,-36-i,hot?3:2,2,hot?'#ffe2b0a3':'#fff4ce80')
      }
    }
    c.restore();
    oval(0,-9,36,6,'#a9928a');
    for(let j=0;j<31;j++){
      let w=R((31-j)*1.08), x=10-R(j*.86);
      b(x-w,-35+j,w*2+2,5,'#723336');b(x-w,-35+j,w*2+2,3,cold?'#a66951':'#ec5c2c');
      b(x-w+1,-35+j,w*2,1,cold?'#ffd679':hot?'#ffa91b':'#ffcd39');
    }
    for(let [x,y] of [[-9,-25],[10,-26],[25,-28],[1,-17],[-10,-11]]){oval(x,y,5,3,'#8b222a');oval(x,y-1,5,3,'#df3425');b(x-2,y-3,3,1,'#ff8962')}
    cut(-26,-41,72,10,'#6d2930');cut(-25,-40,70,8,'#c26526');cut(-25,-40,70,5,'#f9a337');
    for(let i=0;i<24;i++)b(-23+rand(65),-39+rand(5),1+rand(4),1,i%2?'#ffe18a':'#a75322');
    if(cold){
      c.save();c.beginPath();c.rect(-48,80-yy+4,96,100);c.clip();
      for(let j=0;j<35;j++){let x=-24+j*2;b(x,-41,2,1+rand(4),'#92e9ff');b(x,-41,2,1+rand(2),white)}
      for(let i=0;i<5;i++)b(-15+i*12,-39,2,4+rand(7),'#bafaff');
      for(let i=0;i<7;i++)glint(-34+rand(70),-62+(t*10+rand(18))%21,'#bff7ff');
      c.restore()
    }
    if(hot) {
      for(let [u,v] of [[-15,-5],[2,-12],[20,-20]]){let len=5+R(3*S(t*4+u));b(u,v,3,len,'#ffbe25');oval(u+1,v+len,2,2,'#ffcf28')}
      halo(2,-20,49,'#ff6d223d')
    }
  }
  c.restore();
  for(let j=0;j<4;j++)lamp(306,58+18*j,'#93fead',j===F((t*4)%4)||ring<.55);
  c.restore();
  // Shipping crate, awaiting the next 599.
  cut(334,142,68,43);b(336,144,64,38,'#a15e3d');
  for(let i=0;i<4;i++)b(336,145+i*9,63,7,'#bf8051');
  for(let u of [339,389])b(u,144,6,38,'#e29c59');
  b(350,151,34,24,'#f5ce89');label('1 OF',367,155);label('600',367,165);
  // Battered floor stencils and shift lighting.
  for(let i=0;i<2;i++){
    let x=i===0?62:290;
    for(let j=0;j<45;j++)if(rand(6))b(x+j,196,1,3,'#c4a172');
    for(let j=0;j<9;j++){b(i===0?98+j:299-j,190+j,2,2,'#c4a172');b(i===0?98+j:299-j,204-j,2,2,'#c4a172')}
  }
  label('FACILITIES',200,193,'#8b96a0');
  for(let x of [62,354]){
    b(x-39,0,78,10);b(x-37,0,74,5,'#779297');b(x-34,5,68,3,'#b8feec');halo(x,4,76,S(11*t+x)>0.76?'#91ede633':'#91ede62d')
  }
  c.restore()
}
