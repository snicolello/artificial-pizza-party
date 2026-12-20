// The afternoon shift. Everything except the patrons, drinks, rain, LEDs and
// bartender is painted once onto a small, native-resolution pixel surface.
function drawBar(c,t,hat,s={}){
 const {sin:S,cos:C,round:R,floor:F,PI}=Math, tau=2*PI, ink='#100d21', plum='#29152f',dk='#442039',rose='#ff3980',peach='#ff9d77',pink='#ff85ac',gold='#ffac39',lemon='#ffdf77',ivory='#fff5d4',cyan='#5efaff',violet='#865193';
 let ctx=c,seed=51
 const rng=m=>(seed=seed*16807%2147483647)%m
 function b(x,y,w,h,k=ink){ctx.fillStyle=k;ctx.fillRect(R(x),R(y),R(w),R(h))}
 function box(x,y,w,h,k=ink,q=1){b(x+q,y,w-q*2,h,k);b(x,y+q,w,h-q*2,k)}
 function oval(x,y,w,h,k=ink){for(let j=-h;j<=h;j++){let u=R(w*Math.sqrt(1-j*j/((h+.2)*(h+.2))));b(x-u,y+j,u*2+1,1,k)}}
 function ln(x,y,X,Y,k=ink,z=1){const n=Math.max(1,R(Math.max(Math.abs(x-X),Math.abs(y-Y))));for(let i=0;i<=n;i++)b(x+(X-x)*i/n,y+(Y-y)*i/n,z,z,k)}
 function glow(x,y,w,h,k,a){ctx.save();ctx.translate(x,y);ctx.scale(w,h);ctx.globalAlpha*=a;ctx.globalCompositeOperation='lighter';let g=ctx.createRadialGradient(0,0,0,0,0,1);for(let [v,q] of [[0,'ff'],[.35,'76'],[.67,'25'],[1,'00']])g.addColorStop(v,k+q);b(-1,-1,2,2,g);ctx.restore()}
 function grad(x,y,w,h,...cols){let g=ctx.createLinearGradient(0,y,0,y+h);cols.forEach((v,i)=>g.addColorStop(i/(cols.length-1),v));b(x,y,w,h,g)}
 function led(x,y){b(x-2,y,5,1,ivory);b(x,y-2,1,5,ivory)}
 function at(x,y,d,fn){ctx.save();ctx.translate(R(x),R(y));ctx.scale(d,1);fn();ctx.restore()}
 const glyph={A:[14,17,17,31,17,17,17],B:[30,17,17,30,17,17,30],D:[30,17,17,17,17,17,30],E:[31,16,16,30,16,16,31],I:[31,4,4,4,4,4,31],R:[30,17,17,30,20,18,17],V:[17,17,17,17,17,10,4],T:[31,4,4,4,4,4,4],P:[30,17,17,30,16,16,16],S:[15,16,16,14,1,1,30],L:[16,16,16,16,16,16,31],O:[14,17,17,17,17,17,14],M:[17,27,21,21,17,17,17],F:[31,16,16,30,16,16,16],H:[17,17,17,31,17,17,17],N:[17,25,25,21,19,19,17],C:[15,16,16,16,16,16,15],U:[17,17,17,17,17,17,14],Y:[17,17,10,4,4,4,4]}
 function label(x,y,text,k,m=1,italic=0,edge=0){
   for(const ch of text){if(glyph[ch])glyph[ch].forEach((row,j)=>{for(let i=0;i<5;i++)if(row&(16>>i))b(x+i*m-italic*j-edge,y+j*m-edge,m+edge*2,m+edge*2,k)});x+=6*m}
 }
 function paint(){
  grad(0,0,500,230,'#1c0c22','#741f40','#24112b')
  for(let i=0;i<17;i++)for(let x=-i%2*12;x<500;x+=24){
    b(x,i*9,23,8,['#401733','#5b1e3e','#43213c','#65273c'][rng(4)]);b(x,i*9,22,1,'#ba476538');b(x+rng(13),i*9+3,rng(7)+1,2,'#0c09261e')
  }
  // Rainy campus framing and office windows across the parking lot.
  b(0,0,103,137);b(0,3,99,128,'#83405d')
  grad(0,7,95,118,'#181138','#582577','#ed4584','#352456','#293464')
  for(let x=0;x<94;){let w=9+rng(16),y=22+rng(43);b(x,y,w,70,'#25183f');b(x+2,y-3,6,3)
   for(let i=x+2;i<x+w-3;i+=5)for(let j=y+3;j<91;j+=6)b(i,j,3,3,['#34204d','#342651','#60409a','#1577a5','#fe7294'][rng(5)])
   x+=w+1}
  b(0,89,95,38,'#24205e')
  for(let i=0;i<200;i++){const x=rng(86);b(x,90+rng(33),rng(10)+1,1,[pink+'80','#358dc7','#693d91','#211433'][rng(4)])}
  for(let x of [3,33,75]){b(x,59,2,36);b(x-2,57,6,3,gold);b(x-1,57,4,2,ivory);glow(x,58,14,18,'#fe8226',.85)}
  b(0,4,97,6);b(0,50,96,3);b(0,53,96,1,violet)
  for(const x of [18,57,93]){b(x,7,4,122);b(x,8,1,120,'#63466c')}
  for(let i=0;i<5;i++){b(0,8+i*5,96,4);b(0,11+i*5,96,1,'#5b3965')}
  b(9,9,1,39,'#ad6496');b(8,48,3,5,peach)
  b(0,122,101,9);b(0,122,99,2,violet)
  // Backlit shelves. Bottles have independent shoulders, caps and labels.
  b(105,4,268,129);b(106,6,265,125,'#87383c')
  for(const [x,w] of [[110,63],[178,124],[307,60]]){
    for(let i=0;i<3;i++){
      const y=45+i*37
      grad(x,y-34,w,35,'#150e2b','#3b1732','#b43245','#ff944f')
      b(x,y-33,w,1,'#963655')
      for(let xx=x+2;xx<x+w-6;){
        const W=5+rng(5),H=13+rng(14),v=y-H
        let k=['#792b32','#90402c','#23646a','#793458','#153850','#a3482b','#547457'][rng(7)]
        b(xx,v+7,W,H-7);b(xx+1,v+6,W-2,1);b(xx+F(W/2)-2,v,4,9)
        b(xx+1,v+7,W-2,H-8,k);b(xx+F(W/2)-1,v+1,2,8,k)
        b(xx+F(W/2)-2,v,4,2,[pink,peach,lemon,'#898fd1'][rng(4)])
        b(xx+1,y-9,W-2,5,['#ffbd71','#eb9372','#d86749','#8bb2ad','#d7974b'][rng(5)])
        b(xx+2,y-8,W-4,1,dk);b(xx+1,v+8,1,H-9,'#ffe9b148');b(xx+1,v+7,2,1,ivory)
        xx+=W+1+rng(3)
      }
      b(x-2,y,w+4,5);b(x,y,w,1,peach);b(x,y+2,w,1,'#713345')
      glow(x+w/2,y-4,w*.63,12,'#fc6022',.26)
    }
  }
  b(172,2,136,54);b(175,4,130,48,'#4c1c4f');b(177,6,126,44,'#200e32')
  b(179,8,121,1,rose);b(179,48,122,1,rose)
  ctx.save();ctx.translate(47,0);ctx.scale(.81,1);label(171,14,'DIVE BAR',rose,3,1,1);label(171,14,'DIVE BAR','#fff4dd',3,1);ctx.restore()
  b(183,40,114,1,cyan);b(187,43,106,1,'#1595d1')
  glow(239,23,102,48,'#ff006e',.57);glow(236,42,88,10,'#20afff',.58)
  // Clock permanently committed to happy hour.
  const X=398,Y=32
  oval(X,Y+2,24,24);oval(X,Y,23,23,'#914350');oval(X,Y,22,22,pink);oval(X,Y,21,21);oval(X,Y,19,19,'#ffbf9f');oval(X,Y,17,17,'#ffe8c5')
  for(let j=0;j<12;j++){const a=j*PI/6;ln(X+R(C(a)*16),Y+R(S(a)*16),X+R(C(a)*14),Y+R(S(a)*14),ink,j%3?1:2)}
  ln(X-1,Y-13,X-1,Y,ink,2);ln(X,Y,X+9,Y+5,ink,2);oval(X,Y,2,2,'#c8334d')
  glow(X,Y,41,41,'#ff3f57',.25)
  // Jukebox, back booth and torn vinyl seat.
  b(377,63,42,51);b(379,65,38,47,'#b4775b');b(381,67,34,43,'#332041')
  for(let j=0;j<7;j++)b(384,71+j*5,21+rng(10),1,j===0?gold:'#eecbb7')
  b(424,4,4,128,ink);b(426,0,1,128,'#96476d')
  b(423,0,4,20);b(423,0,1,26,'#c55f65')
  b(425,18,75,1,'#9c527b')
  for(let y of [21,24])b(426,y,77,1,cyan)
  const j=463
  function arch(w,k){oval(j,72,w,w,k);b(j-w,72,w*2+1,67,k)}
  arch(34,ink);arch(31,'#a93e47');arch(29,'#ff9652');arch(27,'#fff39a');arch(25,'#e64144');arch(23,ink);arch(21,cyan);arch(19,'#183960');arch(17,plum)
  oval(j,71,14,14,'#ad4061');oval(j,71,11,11,ink);oval(j,71,8,8,'#462145');oval(j,71,4,4,rose);oval(j,71,1,1,lemon)
  b(443,81,41,20);b(445,83,37,15,'#9f4d48')
  for(let i=0;i<3;i++)for(let x=446;x<480;x+=9)b(x,84+i*5,8,3,i===1?lemon:ivory)
  for(let i=-12;i<13;i+=4){ln(463+i,104,463-i,131,peach);ln(463-i,104,463+i,131,'#8d427b')}
  for(let x of [431,486]){b(x,79,8,27,ink);b(x+2,81,4,23,rose);b(x+3,82,2,21,ivory)}
  glow(j,75,64,70,'#ef215c',.29);glow(454,17,74,29,'#00e4ff',.35)
  // Pendant lights and domed brass fittings.
  for(const x of [70,144,343]){
   const y=x===70?56:29
   b(x-1,0,3,y);b(x,0,1,y,'#87434b')
   b(x-5,y-6,10,9);b(x-3,y-5,2,5,gold)
   for(let p=0;p<11;p++){b(x-5-p,y+p,11+p*2,1);b(x-3-p,y+p,7+p*2,1,p>7?'#ac4853':'#5c2553');b(x-2-p,y+p,3,1,'#e56b49')}
   box(x-17,y+10,35,4);b(x-14,y+12,29,2,lemon);oval(x,y+14,5,3,ivory);glow(x,y+15,38,38,'#ff7624',.7)
  }
  b(0,125,500,14);b(0,126,500,2,'#c35e3f')
  // Rain-soaked neon reflected in a lacquered mahogany counter.
  grad(0,140,500,57,'#86373a','#ab493b','#9f3c43','#57203d')
  for(let i=0;i<400;i++)b(rng(500),141+rng(53),rng(24)+1,1,['#541d3770','#ffd79638','#f06b6930'][rng(3)])
  for(const [x,k] of [[36,'#1bc2ff'],[124,'#ff9417'],[237,'#ed2461'],[331,'#fb770f'],[452,'#14a2ff']]){
    glow(x,163,66,43,k,.54)
    for(let z=0;z<76;z++)b(x+rng(26)-20,141+rng(53),1+rng(19),1,k+'70')
  }
  for(let i=0;i<3;i++){b(0,146+i*20,500,1,'#39142e99');b(0,147+i*20,500,1,'#ff936b90')}
  b(0,195,500,35);b(0,196,500,2,gold);b(0,198,500,1,lemon)
  grad(0,200,500,12,'#8c4237','#52233a','#220f28')
  for(let i=7;i<500;i+=73){b(i,212,68,18,dk);b(i+2,213,64,17,plum)}
  b(0,216,500,1,'#bd503a')
 }
 if(!drawBar.room){
   const room=document.createElement('canvas');room.width=500;room.height=230
   ctx=room.getContext('2d');paint();drawBar.room=room;ctx=c
 }
 c.save();c.scale(2,2);c.imageSmoothingEnabled=false;c.drawImage(drawBar.room,0,0)
 seed=209
 for(let i=0;i<58;i++){
  let x=rng(90),y=(rng(85)+t*(27+rng(33)))%85+33
  if(!(x>15&&x<23||x>53&&x<62||y<54&&y>46))ln(x+1,y,x,y+4,'#91e3ff72')
 }
 for(let i=0;i<8;i++){let m=F(5+S(t*3+i)*3);b(447+i*4,126-m,2,m,cyan)}
 const age=s.orderAge??99, serving=s.served&&age<1.21, shift=S(t*3)
 function glass(x,y,k,small=false){
  ctx.save();ctx.translate(R(x),R(y));if(small)ctx.scale(.73,.73)
  oval(0,0,13,3,'#36102fa6');oval(0,-1,11,2,lemon)
  if(k==='margarita'){
   b(-6,-3,13,2,ivory);b(-1,-13,3,10,cyan)
   for(let i=0;i<=10;i++){b(-i-1,-13-i,3+i*2,1,'#9be7b8');b(-i,-13-i,1+i*2,1,i>7?'#d0ff67':'#92bd3c')}
   b(-13,-24,27,2,ivory);oval(8,-25,5,5,'#539342');oval(8,-25,4,4,'#baff51');ln(5,-27,10,-23,ivory)
  }else{
   const mug=k==='beer',ww=k==='shot'?6:9,H=k==='shot'?14:k==='whiskey'?18:27;
   if(mug){box(7,-22,10,17,ink,2);box(9,-20,6,12,peach);b(9,-18,4,8,dk)}
   b(-ww-1,-H,ww*2+2,H);b(-ww,-H+1,ww*2,H-3,'#9ec4d5')
   b(-ww+1,-H+3,ww*2-2,H-7,({gin:'#98dab7',water:'#669cdb',shirley:'#ff2b54',whiskey:'#a33f15',shot:'#ff7141'})[k]||'#f28314')
   b(-ww+1,-H+1,2,H-4,'#fff6d6b3');b(ww-3,-H+1,1,H-6,ivory);b(-ww,-4,ww*2,1,'#fff3c8')
   if(mug){for(let i=-8;i<=8;i+=4)oval(i,-H+1,3,2+(i*i%3),ivory);b(4,-H,3,8,ivory);for(let i=0;i<5;i++)b(-5+i*2,-6-((i*4+F(8*t))%15),1,2,lemon)}
   else{b(-4,-H+3,6,4,'#fff6d388');b(1,-H+7,4,5,'#c2edff66')}
   if(k==='gin'||k==='shirley'){ln(3,-19,9,-38,'#fff4b3',2);oval(-5,-26,4,4,k==='gin'?'#bded56':'#ec0b43')}
  }
  ctx.restore()
 }
 function headgear(id,x,y) {
  at(x,y,1,()=>{
   if(id==='cowboy'){
    box(-19,-16,38,19,ink,4);box(-17,-14,34,16,'#ad5634',3);b(-15,-13,14,2,peach);b(-18,-6,36,5,'#532138')
    for(let i=0;i<8;i++)b(-32+i*2,-7+i,64-i*4,2,i<2?peach:i>5?ink:'#ce7035')
   }else if(id==='chef'){
    box(-18,-19,36,20);b(-16,-16,32,17,'#d7cce9');b(-14,-18,27,14,ivory)
    for(let j=-1;j<=1;j++){oval(j*13,-18-5*(1-Math.abs(j)),10,10);oval(j*13,-18-5*(1-Math.abs(j)),8,8,ivory)}
    b(-15,-9,30,3,ivory)
   }else if(id==='crown'){
    for(let j=-2;j<=2;j++){let x=j*9;for(let i=0;i<10;i++)b(x-F(i/2),-17+i,1+2*F(i/2),2,lemon);oval(x,-18,2,2,pink)}
    b(-18,-9,37,9,gold);b(-18,-3,37,2,lemon)
    for(let x of [-12,0,12])oval(x,-6,2,2,x?cyan:rose)
   }else if(id==='cone'){
    for(let i=0;i<28;i++){let q=F(i*.48);b(-q,-28+i,1+q*2,1,(i>8&&i<12||i>17&&i<21)?ivory:'#f36720')}
    box(-20,-3,41,5,'#ff8c3b')
   }else{
    for(let i=0;i<31;i++){let q=F(i*.62),x=R(13*(1-i/31)**3);b(x-q-2,i-31,2*q+5,2,ink);b(x-q,i-31,2*q+1,1,'#5c46bd');b(x+q-3,i-31,3,1,'#bd6dff')}
    b(-16,-7,33,5,'#3f1c71');box(-26,-3,53,6,ink,2);b(-24,-2,49,3,'#925de2')
    for(const [x,y] of [[8,-22],[0,-13],[-10,-6],[13,-6]]){b(x-2,y,5,1,lemon);b(x,y-2,1,5,lemon)}
    oval(14,-31,3,3,gold);led(14,-31)
   }
  })
 }
 function patron(x,d,id,phase) {
   let speak=S(t*2.3+phase)>.05
   at(x,137,d,()=>{
    box(-17,-25,35,33,ink,4);box(-14,-22,28,28,'#b689b4',3);b(0,-18,4,18,rose);b(-13,-18,2,21,'#805b8e');b(-9,-16,6,3,peach);b(4,-18,5,4,ivory);b(-4,-18,6,4,ivory)
    const nod=speak?R(S(t*9)*2):0
    at(0,nod-38,1,()=>{
     box(-21,-15,43,31,ink,3);box(-19,-13,39,27,'#b698b6',3);b(-16,-13,31,2,ivory)
     box(-10,-11,29,23,'#f9e8c3');box(-8,-9,26,19)
     for(let j of [1,10]){b(j,-4,3,5,cyan);if(!speak)b(j-1,-5,5,2,cyan)}
     for(let j=0;j<4;j++)b(-17,-6+j*3,5,1,dk)
     b(3,5,7,speak?2+nod:1,cyan);headgear(id,0,-15)
    })
    let h=speak?R(-9+S(t*7)*5):4;ln(7,-5,19,h,ink,7);ln(8,-4,19,h,'#8d7593',4);b(14,h-1,5,7,ivory);box(18,h-3,8,8,'#dd8868',2);b(22,h-5,3,6,lemon)
   })
 }
 patron(35,1,'cowboy',0);patron(110,-1,'cone',PI)
 glass(38,158,'beer',true);glass(109,157,'whiskey',true)
 // Lou, remarkable for his complete indifference to the proceedings.
 const nod=s.talking?R(S(12*t)*2):R(shift), reach=serving?S(age*PI/1.21):0
 at(229,142,1,()=>{
  box(-39,-42,77,46,ink,7);box(-36,-39,71,40,'#c48982',7);b(-25,-39,53,41,'#f8d8ae')
  b(-24,-38,6,32,'#50213e');b(17,-38,6,31,'#50213e');b(-24,-13,48,16,dk)
  for(let x of [-19,19])oval(x,-10,2,2,gold)
  b(-4,-35,9,10,ink);b(-3,-29,7,20,'#b41442');b(-1,-30,3,16,rose)
  for(let j=0;j<5;j++){b(-15,-30+j*4,6-j,2,'#bd837b');b(6+j,-30+j*4,7-j,2,peach)}
  at(0,nod-64,1,()=>{
   box(-39,-25,77,55,ink,6);box(-37,-23,73,51,'#a06884',5)
   b(-32,-23,60,4,peach);b(-37,-17,3,31,'#ec648d')
   box(-26,-22,62,47,'#ffdfb1',4);box(-23,-19,56,39,'#552b46',3);box(-21,-17,53,35,ink,3)
   for(let j=-9;j<13;j+=4)b(-34,j,6,2,dk)
   b(-14,-15,32,1,'#303054');b(-18,-14,12,2,'#362040');b(26,13,3,1,'#382749');b(-19,-13,3,6,'#303054')
   const blink=t%5.2>.18
   for(let x of [-10,10]){
    b(x,-4,11,2,cyan);if(blink){b(x+4,-2,5,4,cyan);b(x+5,-2,2,2,ivory);b(x+1,4,9,1,"#255063")}
    ln(x,-10,x+9,-9,cyan)
   }
   b(1,10,12,2,cyan);if(s.talking)for(let i=0;i<5;i++){const v=1+F(Math.abs(S(t*18+i)*4));b(2+i*2,11-v,1,2*v,cyan)}
   b(24,22,5,2,rose);b(-16,21,11,2,'#c98069')
   b(-17,-28,34,5,ink);b(-14,-27,27,2,'#844768');b(-36,-10,1,7,peach);b(-29,22,5,1,peach);b(-16,21,3,2,'#92485d');b(12,21,3,2,'#92485d')
   glow(4,-2,38,26,'#039bb8',.22)
  })
  // Rolled sleeves, one hand polishes a glass in a figure eight.
  const dx=R(16+reach*16),dy=R(-8+reach*11)
  ln(25,-21,dx+3,dy,ink,13);box(22,-27,17,17,ink,3);box(24,-25,13,13,ivory,3)
  b(26,-16,10,3,'#ef9d87')
  at(dx,dy,1,()=>{
   b(-6,-13,15,21);b(-5,-12,13,18,'#5e90a7');b(-4,-11,3,16,'#cde6ef');b(5,-11,2,15,ivory);b(-5,-12,13,2,ivory);b(-5,4,13,2,cyan)
   box(4,-4,10,10,ink,2);box(5,-3,8,8,'#a06884')
   for(let i=0;i<3;i++)b(4,-3+i*3,6,2,peach)
   if(!serving&&t%3.5>.55&&t%3.5<.8)led(6,-12)
  })
  const wx=R(11+5*S(t*4.9)-reach*31),wy=R(-11+4*S(t*9.8)+reach*8)
  ln(-29,-8,wx-4,wy,ink,11);ln(-29,-6,wx-3,wy+2,'#996174',7)
  box(-39,-26,19,22,ink,3);box(-37,-24,15,17,'#f4b994',2);box(-37,-15,18,7,ivory)
  box(wx-4,wy-4,13,14,ink,2);box(wx-3,wy-3,11,12,ivory,2);b(wx+2,wy+4,8,9,'#cab3bd');b(wx+6,wy+2,4,9,ivory);b(wx+2,wy+9,8,2,rose);b(wx-6,wy-1,5,8,peach);b(wx-6,wy+1,5,1,'#9c4b52');b(wx-6,wy+4,5,1,'#9c4b52');b(wx+3,wy-3,2,7,'#ddb6a9')
 })
 // Apron plaque, collection jar and a napkin.
 box(182,153,38,16);b(183,154,36,13,gold);b(185,155,32,11,dk);label(192,157,'LOU',ivory)
 at(448,168,1,()=>{
  oval(0,0,27,4,'#2b113ab1');box(-19,-40,38,41,ink,5);box(-17,-36,34,34,'#793b56',4)
  b(-16,-39,32,6,pink);b(-14,-37,27,3,dk);b(-15,-31,2,22,peach)
  for(let j=0;j<9;j++)oval((j*7)%24-11,-6-j%4*2,3,1,j%2?gold:lemon)
  b(-14,-28,30,14,ivory);label(-11,-24,'TIPS',ink)
 })
 for(let i=0;i<17;i++)b(146-F(i*.45),170+i,32,1,i<15?'#fad5b3':'#b37486')
 b(145,175,3,5,rose);b(144,174,6,1,rose)
 // Foreground visitor, with a raised hand and identifiable issued headwear.
 at(382,232,1,()=>{
  box(-44,-37,88,43,ink,8);box(-40,-35,80,42,'#856196',7);b(-25,-31,45,31,'#54446e');b(-34,-26,5,29,'#dd80a0');b(-26,-22,60,3,'#a079a2');b(15,-13,3,15,'#7b567b')
  const h=R(S(t*2)*1.1)
  at(0,h-63,1,()=>{
   box(-44,-29,87,63,ink,6);box(-41,-26,81,56,'#826994',4)
   b(-39,-26,76,3,pink);b(36,-22,3,47,cyan);b(-41,-22,4,46,peach)
   box(-38,-22,23,47,'#f2c5a3',3);box(-36,-19,16,38,ink,3)
   b(-33,-3,3,8,cyan);b(-27,12,4,1,cyan)
   b(-14,-22,2,50,dk);box(-9,-19,45,43,'#654766',3)
   for(let j=0;j<8;j++){b(0,-11+j*3,24,2,ink);b(0,-9+j*3,24,1,'#9e708f')}
   b(3,15,15,6,'#c59f90');b(5,16,10,1,dk);b(5,18,6,1,dk)
   headgear(hat,0,-29)
  })
  box(-49,-34,24,29,ink,4);box(-46,-31,18,26,'#c6a2c3',3);box(-56,-45,17,17,ink,3);box(-54,-43,13,12,'#f3a26f',2)
  b(-52,-41,2,7,lemon);b(-48,-42,2,7,lemon);b(-44,-41,2,6,lemon)
 })
 oval(297,178,19,5,ink);oval(297,177,17,4,'#dd9968')
 if(s.served){
  const a=Math.max(0,Math.min(1,(age-.23)/.94)),u=1-(1-a)**3
  glass(257+40*u,146+31*u,s.drink||'beer')
 }
 c.restore()
}
