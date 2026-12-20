// WO-02. A single, deterministic draw call for every poster frame, replay and live cutaway.
// Art is authored in 400 x 180 logical pixels, rendered in the supplied 800 x 360 context.
function drawVenue(c,id,t,hat) {
  c.save(); c.scale(2,2); c.imageSmoothingEnabled=false;
  const {round:R,floor:F,cos:C,sin:S,PI}=Math, tau=PI*2, ink='#20162b', white='#fff5d4';
  const phase=(t%8+8)%8,clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>(1-C(clamp(x)*PI))/2;
  let seed=563;
  const rand=n=>(seed=seed*16807%2147483647)%n;
  function b(x,y,w,h,k=ink){c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(h))}
  function cut(x,y,w,h,k){b(x+1,y,w-2,h,k);b(x,y+1,w,h-2,k)}
  function row(x,y,w,h,colors){colors.forEach((k,i)=>b(x,y+F(h*i/colors.length),w,F(h*(i+1)/colors.length)-F(h*i/colors.length),k))}
  function line(x,y,X,Y,k,w=1){let n=Math.max(1,R(Math.max(Math.abs(X-x),Math.abs(Y-y))));for(let i=0;i<=n;i++)b(x+(X-x)*i/n,y+(Y-y)*i/n,w,w,k)}
  function oval(x,y,w,h,k){for(let i=-h;i<=h;i++){const d=R(w*Math.sqrt(1-(i/(h+.35))**2));b(x-d,y+i,2*d+1,1,k)}}
  function halo(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');b(x-r,y-r,2*r,2*r,g)}
  function glint(x,y,k){b(x-2,y,5,1,k);b(x,y-2,1,5,k)}
  function visitor(x,y,d,scale=1.25){c.save();c.scale(.5,.5);drawPerson(c,x*2,y*2,t,false,d,scale,hat);c.restore()}
  const letters={A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101311110f',H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191915131311',O:'0e11111111110e',P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',W:'11111115151b11',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',0:'0e11131519110e',1:'040c040404040e',2:'0e11010204081f',3:'1e01010e01011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e','!':'04040404040004',':':'00040000000400','.':'00000000000404','-':'0000001f000000'};
  function label(text,x,y,col=ink,s=1){
    let l=R(x-(text.length*6-1)*s/2);
    for(let ch of text){const rows=letters[ch];if(rows)for(let j=0;j<7;j++){let mask=parseInt(rows.slice(2*j,2*j+2),16);for(let i=0;i<5;i++)if(mask&(16>>i))b(l+i*s,y+j*s,s,s,col)}l+=6*s}
  }
  if(id==='pizza_party'){
    // Acoustic tile break room, catered by the Compensation Committee.
    row(0,0,400,180,['#91a79e','#b6c4ad','#83958b','#6c7b74']);
    b(0,0,400,85,'#afbfad');
    for(let i=0;i<400;i+=20){b(i,0,1,85,'#99ada2');b(i+1,0,1,85,'#bbc9b3')}
    b(0,0,400,11,'#525f67');b(0,11,400,2,'#82938c');
    for(let i=25;i<400;i+=195){b(i,0,147,7,ink);b(i+2,0,143,5,'#e1e8cb');b(i+5,1,137,2,'#fffef1');halo(i+68,0,104,'#fffabe60')}
    // Vending machine and laminated pricing label.
    b(8,26,81,114,'#57676a');b(5,22,80,114);b(7,24,76,108,'#285259');b(10,27,70,15,'#e8864c');
    label('SODA INC.',45,31,ink);
    b(10,45,53,81,'#182739');b(12,47,49,74,'#304450');
    for(let i=0;i<3;i++)for(let j=0;j<4;j++){
      let x=15+11*j,y=51+i*23;
      let k=['#e96151','#53b9a9','#fdc04c','#7a8cb9'][(j+2*i)%4];
      b(x,y,8,13);b(x+1,y,6,12,k);b(x+1,y,6,1,white);b(x+2,y+1,1,10,'#fff9dc66');b(x+1,y+5,6,2,'#ffeac4');
      b(x-2,y+14,11,2,'#88b8b1');b(x-2,y+16,11,3,ink);b(x+1,y+17,4,1,'#ffcf5a')
    }
    b(66,53,15,28);b(68,55,11,5,'#2e7564');b(69,57,9,1,S(t*3)>0?'#71ffaf':'#328e77');
    for(let i=0;i<9;i++)b(68+(i%3)*4,62+F(i/3)*4,3,3,'#c7cab6');
    b(67,89,13,4);b(68,90,11,1,'#ddc477');
    // Rear countertop.
    for(let i=91;i<400;i+=42){b(i,90,41,41,'#5e5553');b(i+1,91,39,38,'#99755e');b(i+3,94,35,34,'#a48163');b(i+23,97,10,3,'#4d3d40');b(i+23,97,10,1,'#d6d3b4')}
    row(87,82,313,10,['#ede2c9','#bed0c6','#647583','#44474e','#383640']);
    // Bulletin board.
    b(299,20,95,53,'#67837d');b(296,17,95,53,'#643e30');b(299,20,89,47,'#bc7f46');
    b(304,23,78,39,'#fff0b9');b(339,24,3,3,'#cf3b37');
    label('THERMOSTAT',343,27,'#5b5541');label('68 F',343,36,'#d6503d',2);b(347,35,3,3,'#d6503d');b(348,36,1,1,white);
    // Paper pennants and corporate banner.
    b(98,25,188,38,'#556b65');b(95,22,188,38,'#254353');b(97,24,184,34,'#16676e');b(99,26,180,30,'#ffe5ae');
    label('RECORD PROFITS!',189,29,'#b43835',2);label('THANK YOU TEAM',189,46,'#34424a');
    for(let i=0;i<15;i++){
      let u=89+14*i,v=9+7*S(i*PI/14);b(u-7,v,14,1,'#595762');
      for(let j=0;j<6;j++)b(u-5+j+S(t*3+i)*j*.17,v+j,11-2*j,1,['#d95153','#ffcf5f','#128a93','#f18b58'][i%4])
    }
    // Coffeemaker, empty paper cups.
    b(320,74,41,9);b(320,52,7,30);cut(319,51,43,10);b(323,53,35,5,'#405065');b(353,54,3,2,'#ff493c');
    b(327,62,6,3,'#d6ddc6');cut(336,64,23,8,ink);cut(338,66,18,4,'#adc2b2');
    cut(329,63,22,14,'#465464');cut(330,65,19,11,'#c5ddd6');b(331,69,17,6,'#6e392b');b(332,69,15,1,'#b17540');b(332,66,2,6,white);
    b(336,60+(t*15)%8,2,2,'#562714');
    for(let i=0;i<5;i++){b(370,76-i*2,10,6,'#eddac3');b(369,75-i*2,12,1,white)}
    // Checkered floor.
    for(let i=0;i<4;i++)for(let j=0;j<18;j++)b(j*24,131+i*13,24,13,(i+j)%2?'#798584':'#a0a897');
    // One guest behind a break room folding table.
    visitor(132,140,1,1.18);
    b(67,151,327,29,'#554540');b(76,154,278,26,'#9f674d');
    row(60,150,340,8,['#eae6c6','#937457','#4b3941','#392835']);
    for(let i=0;i<36;i++)b(154-i*2.6,115+i,246+i*2.6,1,i<3?'#e3d4ad':'#f4dfbc');
    for(let i=0;i<115;i++)b(150+rand(240),120+rand(30),1+rand(3),1,'#a782574c');
    // Rationing notice.
    b(298,134,90,6,'#a77f60');b(293,104,92,33,'#bc5245');b(295,106,88,29,'#fff6cc');label('ONE SLICE',339,111);label('PER EMPLOYEE',339,123,'#ba473f');
    // Paper plate and slice.
    oval(223,136,52,13,'#be976a');oval(223,133,52,13,'#a0afb6');oval(223,131,52,13,'#fffbe1');oval(223,131,45,10,'#c4cfd1');oval(223,132,42,9,'#fffdf5');
    for(let i=0;i<25;i++){
      let w=R((25-i)*.94);b(226-w-i,116+i,2*w+3,4,'#7d3522');b(226-w-i,115+i,2*w+3,3,'#cc5428');b(227-w-i,115+i,2*w,1,'#ffbc37')
    }
    cut(200,112,53,6,'#873a21');cut(200,110,53,6,'#dc742a');b(202,111,48,2,'#ffc56c');
    for(let [x,y] of [[214,120],[230,120],[219,128],[208,134]]){oval(x,y,4,2,'#be3827');b(x-1,y-1,2,1,'#ff7954')}
    for(let i=0;i<18;i++)b(202+rand(48),111+rand(4),2,1,'#ae4829');
    // A fly keeps coming back to the same slice.
    let x=226+S(t*2)*26,y=98+S(t*4)*6;
    b(x-1,y,4,2,ink);b(x-2,y-2,3,2,'#fff');b(x+2,y-2+R(S(t*30)),2,2,'#fff');
    label('BONUS DISTRIBUTION',224,164,white)
  } else if(id==='retirement_community') {
    row(0,0,400,87,['#6197bd','#76b3d1','#83bdd6','#98cfdd','#b5dfe3','#d2e7cd','#ece8bc']);
    oval(320,25,16,16,'#fff9c2');halo(320,25,62,'#fff8ad99');
    for(let i=0;i<7;i++){let x=(rand(450)+t*(i%3+1)*.8)%480-40,y=7+rand(29);cut(x,y+4,45,4,'#fffbe9');cut(x+7,y,16,6,'#fffbe9');cut(x+14,y-3,13,9,'#fffbe9')}
    for(let x=0;x<400;x++){let s=R(59+8*C(x/33)+4*S(x/13));b(x,s,1,40,'#68969a');b(x,68+6*S(x/26),1,28,'#466c73')}
    function pine(x,y,z,col){
      b(x-1,y-z,3,z,'#694338');
      for(let j=0;j<3;j++)for(let k=0;k<10;k++){let w=R((k+j)*z/48);b(x-w,y-z+z*(.22*j+k*.04),w*2+1,Math.ceil(z*.05),col)}
    }
    for(let i=0;i<65;i++)pine(rand(400),86+rand(6),13+rand(31),['#325f55','#2c5153','#3d7760'][i%3]);
    b(0,87,400,30,'#86af48');oval(48,82,102,12,'#87b34e');
    oval(346,98,116,11,'#488b8b');oval(351,97,117,8,'#75c0b4');
    for(let i=0;i<40;i++)b(252+rand(151)+S(i+t)*3,94+rand(8),rand(9)+1,1,i%3?'#a7dcbf':'#428c85');
    for(let i=0;i<3;i++){
      let x=317+i*16+C(t*.6)*12,y=93+(i%2)*5;
      oval(x,y,5,2,'#ffe05d');b(x+2,y-4,4,4,'#ffe05d');b(x+6,y-2,2,1,'#fe7b27');b(x+4,y-3,1,1)
    }
    for(let x=0;x<400;x++){
      let y=R(101+5*C(x/58)+5*S(x/44));b(x,y,1,93,'#619343');b(x,y+4,1,80,'#7cad45')
    }
    oval(216,148,236,39,'#437945');oval(216,145,234,39,'#afcf5d');oval(216,145,229,37,'#91bd4c');
    for(let i=0;i<180;i++)b(rand(400),111+rand(69),1+rand(3),1,i%2?'#daf4795c':'#366d375c');
    for(let i=0;i<4;i++)pine(12+i*15,113,66+rand(34),i%2?'#234c43':'#2c5c48');
    b(34,67,8,85,'#523b32');b(36,68,3,84,'#996242');
    b(2,75,95,42,'#30283a');b(4,77,91,38,'#c9a661');b(6,79,87,34,'#16484a');
    label('COURSE RECORD',50,82,white);label('STEPHEN',50,92,'#eacf85');label('18 STROKES',50,102,white);
    line(300,135,358,149,'#649441',2);oval(300,135,11,3,ink);
    b(300,49,2,84,'#413b42');b(299,49,1,84,white);
    for(let i=0;i<41;i++){let u=S(t*4-i*.21)*i*.07;b(302+i,49+u,1,23-i*.46,i<3?'#cd3932':'#f44a3c')}
    label('18',312,53,white);
    oval(143,148,31,5,'#609243');visitor(140,149,1,1.29);
    let a=phase;
    const swing=ease((a-.3)/1.2)-ease((a-1.5)/.54)-.35*(ease((a-2.04)/.4)-ease((a-3.2)/1));
    const dx=21-24*swing,dy=Math.sqrt(32*32-dx*dx);
    line(154,126,154+dx,126+dy,'#384045',2);line(154,126,154+dx,126+dy,white);
    b(150+dx,125+dy,8,4,ink);b(151+dx,125+dy,7,2,'#88979f');
    const progress=clamp((a-2.07)/3.1),d=1-(1-progress)**2;
    const x=179+d*117,y=146-d*13;
    if(a<5.34){oval(x+2,y+2,4,1,'#4e743e');oval(x,y+4*ease((a-5.1)/.24),3,3,'#c6d7cb');oval(x,y-1+4*ease((a-5.1)/.24),2,2,'#fffde9')}
    else if(a<6.1)for(let j=-2;j<3;j++)glint(299+j*(a-5.34)*14,132-S((a-5.34)*4)*(12+rand(6)),'#fffcad');
  }
  c.restore()
}
