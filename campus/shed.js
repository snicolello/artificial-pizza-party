// Facilities • corrugated steel, a well-used roll-up and a permit to ding.
// Static geometry is in campus pixels. Lights follow the same dusk factor as HR.
function drawShed(c,t,n){
 c.save()
 const R=Math.round,ink='#1b1630',d='#342e41',amber='#ffb744',pale='#fff4bf'
 function tint(a,b){
   const v=i=>parseInt(a.slice(i,i+2),16),k=i=>R(v(i)+(parseInt(b.slice(i,i+2),16)-v(i))*n)
   return 'rgb('+k(0)+','+k(2)+','+k(4)+')'
 }
 function r(x,y,w,h,col=ink){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function line(x,y,X,Y,col=ink,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
 function shape(col,...a){c.fillStyle=col;c.beginPath();for(let j=0;j<a.length;j+=2)c.lineTo(a[j],a[j+1]);c.closePath();c.fill()}
 function halo(x,y,w,h,rgb,z){
   c.save();c.translate(x,y);c.scale(w,h);c.globalCompositeOperation='lighter'
   const g=c.createRadialGradient(0,0,0,0,0,1)
   for(const [i,a] of [[0,z],[.36,z*.4],[1,0]])g.addColorStop(i,'rgba('+rgb+','+a+')')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 // Flagstone spur running from the edge of the main pavement.
 shape(tint('a4765c','26213f'),1039,576,1069,558,1123,576,1102,604)
 shape(tint('eac5a1','584b89'),1040,574,1069,558,1122,577,1101,602)
 for(let j=0;j<4;j++)line(1040+16*j,574+8*j,1068+16*j,559+6*j,tint('b99278','30253d'))
 line(1055,567,1113,590,tint('bd9777','302751'))
 line(1040,575,1100,603,tint('fcd5af','8870b3'))
 shape('#190f3575',1093,593,1111,574,1245,575,1264,598,1150,616)
 // Concrete apron, two exposed faces.
 shape(tint('907562','594366'),1102,588,1121,578,1259,583,1259,598,1150,613,1102,593)
 shape(tint('dfb695','a7808e'),1102,588,1117,579,1259,580,1259,594,1150,609)
 const side=tint('5d666c','322c57'),lit=tint('899793','5b5381'),face=tint('888e8a','47436b'),hi=tint('c6c6a8','8679a0')
 shape(ink,1114,536,1151,551,1256,536,1256,593,1150,607,1114,592)
 for(let j=0;j<34;j++){
   const y=541+R(j*.413)
   r(1115+j,y,1,50,j%4===0?d:j%4===1?lit:side)
 }
 for(let j=0;j<103;j++){
   const y=554-R(j*.133)
   r(1151+j,y,1,51,j%5===0?d:j%5===1?hi:face)
   r(1151+j,y+45,1,5,side)
 }
 // Roller door on west side; left-facing, amber fluorescent light overhead.
 for(let j=0;j<24;j++){
   const u=1117+j,y=546+R(j*.43)
   r(u,y,1,45)
   if(j<2||j>21)continue
   r(u,y+2,1,41,tint('59504e','2f2337'))
   for(let k=0;k<9;k++)r(u,y+4+k*4,1,2,side)
   r(u,y+8,1,14)
   if(j>3&&j<20&&j!==11&&j!==12){
     r(u,y+10,1,9,tint('ffb94f','ff863c'));r(u,y+10,1,3,pale)
   }
   r(u,y+42,1,2,d)
   if(j%6<3)r(u,y+38,1,4,amber)
 }
 r(1125,583,8,2);r(1126,583,6,1,hi)
 line(1119,545,1140,554,ink,5);line(1121,545,1138,552,pale,2)
 r(1142,579,5,8);r(1143,580,3,2,'#36f6b5');r(1143,584,2,2,'#e34f4d')
 // Roof, standing seams and fascia.
 shape(ink,1110,536,1215,521,1259,536,1259,543,1149,558,1110,542)
 shape(tint('727881','463362'),1110,536,1215,521,1259,536,1149,551)
 for(let j=0;j<10;j++){
   let x=1114+j*11,y=536-R(j*1.53)
   line(x,y,x+38,y+14,d,1.6);line(x+1,y-1,x+39,y+13,lit)
 }
 line(1111,536,1149,551,hi,2);line(1149,551,1258,536,hi,2)
 line(1112,540,1149,555,'#c4753b',2);line(1149,555,1258,540,tint('b96337','d1477a'),2)
 // Short capped exhaust and roof fan.
 shape('#1c123574',1192,532,1202,529,1234,534,1214,537)
 r(1192,521,10,13);r(1193,521,7,12,side);r(1197,521,2,12,hi)
 r(1189,519,16,4);r(1191,518,12,2,lit);r(1191,518,8,1,hi)
 r(1211,529,19,10);r(1212,528,18,9,side);r(1214,527,12,2,hi)
 for(let j=0;j<3;j++)r(1214,531+j*2,12,1)
 // Small recessed enamel sign follows the facade's rake. Hand-drawn 4x7 capitals.
 const glyph={F:[15,8,8,14,8,8,8],A:[6,9,9,15,9,9,9],C:[7,8,8,8,8,8,7],
 I:[14,4,4,4,4,4,14],L:[8,8,8,8,8,8,15],T:[15,6,6,6,6,6,6],E:[15,8,8,14,8,8,15],S:[7,8,8,6,1,1,14]}
 c.save();c.translate(1152,556);c.transform(1,-.132,0,1,0,0)
 r(0,0,101,22);r(1,1,99,20,tint('b87640','ec4878'));r(2,2,97,18,'#271931')
 let u=4
 for(let ch of 'FACILITIES'){
   glyph[ch].forEach((bits,j)=>{for(let k=0;k<4;k++)if(bits&(8>>k))r(u+k*2,4+j*2,2,2,tint('ffd79a','fffacc'))})
   u+=ch==='I'?8:10
 }
 // Service bay with striped bumper and narrow lit inspection windows.
 r(5,23,49,27);r(7,25,45,24,side)
 for(let j=0;j<5;j++)r(7,28+j*4,45,1,d)
 for(let j=0;j<4;j++){
   r(9+j*11,26,10,10);r(10+j*11,27,8,7,'#ec762f');r(10+j*11,27,8,4,'#ffdb69')
   r(11+j*11,27,5,2,pale)
 }
 r(10,43,38,3)
 for(let j=0;j<5;j++)shape(amber,11+8*j,46,13+8*j,43,17+8*j,43,15+8*j,46)
 // Conduit, electrical controls, warning triangle.
 r(60,22,2,26);r(60,23,1,24,hi);r(61,44,25,3);r(61,44,24,1,hi)
 r(66,24,16,18);r(67,25,14,16,lit);r(68,25,12,1,hi)
 shape(ink,68,36,74,26,80,36);shape(amber,70,35,74,28,78,35)
 r(73,31,2,2);r(74,34,1,1)
 r(87,24,10,25);r(88,25,8,22,side)
 for(let k=0;k<5;k++)r(89,26+k*3,6,2,d)
 r(89,43,3,2,(t%3<2.7)?'#42ffc7':'#2c405f');r(93,43,2,2,'#e9513d')
 c.restore()
 for(let [x,y] of [[1140,605],[1249,602]]){
   r(x-6,y-3,12,4);shape('#ec5626',x-4,y-3,x-1,y-15,x+1,y-15,x+4,y-3)
   r(x-2,y-10,4,2,pale);r(x-3,y-6,6,2,pale)
 }
 halo(1129,563,27,25,'255,133,20',.13+.48*n)
 halo(1180,582,30,14,'255,119,26',.18+.49*n)
 halo(1202,560,73,24,'255,72,13',.17+.57*n)
 halo(1094,586,34,13,'255,130,33',.39*n)
 halo(1168,609,47,11,'255,102,35',.4*n)
 c.restore()
}
