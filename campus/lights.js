// Night pass in the clean plate's native pixel coordinates. Cache at load.
function paintNight(c,plate,late){
 const w=1774,h=887
 c.save();c.drawImage(plate,0,0,w,h)
 const frame=c.getImageData(0,0,w,h),p=frame.data
 c.fillStyle='black';c.fillRect(0,0,w,h)
 function poly(id,...a){c.fillStyle='rgb('+(id*16)+',0,0)';c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);c.closePath();c.fill()}
 poly(1,0,0,881,0,910,135,824,208,764,276,590,309,690,445,346,522,185,430,0,420)
 poly(1,1090,0,1310,0,1260,99,1100,110)
 poly(2,1163,193,1230,158,1581,155,1581,243,1393,255,1300,256,1195,239)
 poly(3,341,358,532,327,592,347,621,365,649,446,370,514,359,480,291,389)
 poly(4,353,276,476,256,475,340,354,358)
 poly(5,556,487,692,452,896,585,924,585,1140,444,1280,390,1280,472,1193,501,1027,633,1017,674,800,673,780,615)
 poly(5,1194,483,1260,467,1600,524,1740,488,1774,470,1774,523,1607,554,1272,504)
 poly(5,837,697,983,696,985,819,1066,825,1084,887,738,887,752,825,836,817)
 poly(0,785,669,852,626,910,615,967,628,1038,668,1038,694,784,694)
 poly(6,0,660,248,638,558,717,553,824,500,854,614,887,0,887)
 poly(6,1260,719,1642,625,1774,640,1774,887,1215,887,1316,852)
 poly(6,1582,0,1774,0,1724,43,1774,116,1774,179,1697,167,1577,48)
 poly(7,879,188,899,178,896,152,901,142,912,135,922,135,933,149,950,154,954,162,935,164,925,170,925,177,943,185,958,226,953,239,951,263,943,269,956,281,943,285,923,280,909,291,892,291,898,269,890,257,878,250,881,230,867,221,864,208)
 poly(8,852,289,985,291,1008,392,902,415,820,389)
 poly(9,1278,290,1443,237,1689,290,1690,501,1600,523,1276,479)
 poly(10,1326,387,1371,394,1371,445,1326,440)
 poly(10,1471,409,1535,416,1535,470,1470,463)
 poly(10,1419,418,1444,420,1444,451,1419,448)
 poly(11,870,618,906,611,957,622,910,726)
 poly(12,1550,372,1560,354,1580,348,1602,355,1614,371,1616,394,1603,411,1583,417,1563,410,1551,399)
 const offices=[[74,162,69],[709,67,54],[636,162,58],[162,245,69],[553,95,61],[782,136,55]]
 offices.forEach(([x,y,W],k)=>{if(!late||k===1)poly(13,x,y+4,x+W,y-6,x+W,y+45,x,y+55)})
 const areas=c.getImageData(0,0,w,h).data
 function rand(x,y){let a=Math.imul(x,1629381)^Math.imul(y,717677);a=Math.imul(a^a>>>16,0x45d9f3b);return ((a^a>>>15)&65535)/65536}
 function hr(i){return p[i+1]<87&&p[i]>94&&p[i]>p[i+1]*1.98}
 const neon=[]
 for(let y=171;y<=252;y++)for(let x=370;x<485;x++){
  const i=(y*w+x)*4;if(hr(i))neon.push([i,!hr(i-8)||!hr(i+8)||!hr(i-w*8)||!hr(i+w*8)])}
 for(let y=0,i=0;y<h;y++){
 const j=rand(53,y>>1),v=rand(19,y>>2),jit=(j-.5)*11+(v-.5)*13
 for(let x=0;x<w;x++,i+=4){
  const a=areas[i]%16===0?areas[i]/16:0,r=p[i],g=p[i+1],b=p[i+2],Y=(r*3+g*5+b*2)*.1,V=Y/160;
  let R=6+V*16,G=7+V*20,B=20+V*36
  const hot=Math.max(0,r-g-20),leaf=Math.max(0,g-b-15)
  if(a===1){
   const k=V*V
   R=8+k*43;G=7+k*26;B=25+V*64
   if(b>r*.8&&Y<125){R*=.6;G*=.77;B*=.6}
   if(g>r*.92&&b<g*.7||hot>60&&y>100){R+=hot*1.8+leaf*.4;G+=leaf*.1;B+=hot*.35}

  }else if(!a){
   R+=hot*1.58;G+=hot*.22;B+=hot*.51;G+=leaf*.13;B+=leaf*.21
   if(leaf>44&&r>150){R+=leaf*.009*(r-150);G+=leaf*.008*(r-150);B-=leaf*.003*(r-150)}
   if(hot>65&&g>100)G+=(g-100)*1.65
   if(r>221&&g>117&&b<85){R=250;G=g*.95;B=b*.61}
   if(r>150&&b>85){let u=Math.min(1,(r-150)*.02,(b-85)*.05,Math.max(0,(b*1.39-g)*.04));R+=55*u;G+=22*u;B+=60*u}
  }else if(a===4||a===13){
   const u=Math.max(0,Y-27)*1.74
   R=u*.8;G=u*1.38;B=u*1.05+20
   if(a===4){R=u*.33;G=u*1.24;B=u*1.32}
  }else if(a===7){
   R=r*1.11;G=g*.76;B=b+12;if(r>200){R=255;G=g*1.14;B=b*.68}
  }else if(a===8){
   R+=hot*2.9+V*48;G+=hot*1.45;B+=V*26
  }else if(a===9){
   R+=hot*1.41+V*20;G+=V*3;B+=V*35
   if(x>1322&&x<1482&&y>333+(x-1322)*.126&&y<369+(x-1322)*.126&&r>145&&g>122){R=255;G=180;B=243}
  }else if(a===10){
   R=Math.max(18,(r-50)*2.3);G=Math.max(9,(g-41)*2.5);B=20+Math.max(0,b-57)*1.1
  }else if(a===11){R=r*1.14;G=g*1.05;B=b*.66}
  else if(a===12){R=r*1.3;G=g*.73;B=b*1.5}
  else{
    const z=rand(x>>2,y>>1),u=rand(x>>1,y>>1),m=Math.max(0,(V-.28)*1.14)
    R+=V*V*31;B+=V*35
    if(a===2){R=10+V*9;G=8+V*13;B=21+V*52}
    if(a===6){R+=hot*1.25;G+=hot*.2;B+=hot*.49}
    if(a===3&&hot>56){R+=hot*1.1;G+=hot*.25}
    const d=x+jit+(z-.5)*8+(u-.5)*5
    const refl=(a===2?2.25:(a===6?1.15:.83))*Math.max(a===6?.28:.1,m)*(.22+j*.56+u*.14+z*.53)
    const stripe=(off,wide)=>{let k=off/wide;return 1/(1+k*k)}
    let pink=0,cyan=0,amber=0
    if(a===2||a===6){
     const f=(d%216)
     pink=stripe(f-59,9)+stripe(f-25,4)*.68;amber=stripe(f-128,5);cyan=stripe(f-180,3)
    }else if(a===3){
     cyan=(stripe(d-404,32)+stripe(d-513,13)+stripe(d-555,5))*(1-(y-415)*.004)
     amber=stripe(d-608,5)
    }else{
     pink=stripe(d-1435,41)+stripe(d-1352,10)+stripe(d-1600,18)+stripe(d-828,12)+stripe(d-728,17)+stripe(d-1018,19)+stripe(d-1126,9)
     cyan=stripe(d-675,12)+stripe(d-633,10)+stripe(d-966,10)+stripe(d-1180,17)+stripe(d-1521,8)
     amber=stripe(d-891,19)+stripe(d-1069,5)+stripe(d-1306,6)+stripe(d-665,5)+stripe(d-1476,8)
    }
    R+=refl*(pink*244+cyan*7+amber*241);G+=refl*(pink*25+cyan*198+amber*139);B+=refl*(pink*128+cyan*205+amber*24)
    if((pink+cyan+amber)*refl>1.1){G+=69;R+=31;B+=27}
  }
  p[i]=R;p[i+1]=G;p[i+2]=B
 }}
 neon.forEach(([i,edge])=>{p[i]=edge?160:0;p[i+1]=edge?255:156;p[i+2]=edge?255:165})
 c.putImageData(frame,0,0)
 c.globalCompositeOperation='lighter'
 function glow(x,y,rx,ry,rgb,b){
  c.save();c.translate(x,y);c.scale(rx,ry)
  const g=c.createRadialGradient(0,0,0,0,0,1)
  for(let [k,a] of [[0,b],[.27,.52*b],[.59,.17*b],[1,0]])g.addColorStop(k,'rgba('+rgb+','+Math.min(a,1)+')')
  c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
 }
 const cyan='0,199,255',pink='255,0,107',gold='255,125,11'
 function tube(x,y,x2,y2,col,d=2){c.save();c.lineWidth=d;c.strokeStyle='rgb('+col+')';c.shadowColor=c.strokeStyle;c.shadowBlur=7;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke();c.restore()}
 glow(421,214,132,97,cyan,.48);glow(407,321,132,128,cyan,.38)
 for(const [x,y] of [[370,274],[416,267],[454,261]])tube(x-10,y+1,x+12,y-2,cyan,4)
 glow(1412,361,143,74,pink,.74);glow(1426,457,257,138,pink,.23)
 tube(1327,320,1510,347,cyan);tube(1297,368,1489,392,cyan)
 function arc(x,y,X,Y,X2,Y2){c.save();c.beginPath();c.strokeStyle='#00b5de';c.shadowColor='#00bbff';c.shadowBlur=5;c.lineWidth=2;c.moveTo(x,y);c.quadraticCurveTo(X,Y,X2,Y2);c.stroke();c.restore()}
 arc(1327,320,1304,316,1297,368);arc(1510,347,1497,345,1489,392)
 for(let k=0;k<11;k++)arc(1297+k*17.4,368+k*2.2,1301+k*17.4,389+k*2.2,1314+k*17.4,370+k*2.2)
 glow(1581,382,79,79,pink,.48);glow(1417,320,250,44,pink,.33)
 for(const [x,y] of [[1307,401],[1384,412],[581,666],[724,645],[1096,644],[1242,666],[826,365],[1005,364]]){
  glow(x,y,72,70,gold,.5);glow(x,y,25,25,gold,.84);glow(x,y,11,11,'255,245,132',1.6)
 }
 for(const [x,y] of [[1352,419],[1502,440],[1432,435]])glow(x,y,65,70,gold,.58)
 glow(910,643,116,102,gold,.36);glow(910,653,47,75,gold,.31)
 glow(909,276,80,80,gold,.66);glow(917,164,84,69,gold,.24)
 glow(915,822,125,134,gold,.34)
 tube(1282,292,1615,340,pink,2);tube(1615,340,1694,313,pink,2)
 for(const [x,y,X,Y] of [[553,92,606,85],[74,165,133,157],[636,166,684,159],[782,139,826,132],[162,249,220,241],[710,72,755,66]]){
  if(!late||x===710){tube(x+14,y+5,X-12,Y+5,'179,252,171',2);glow(x+28,y+19,56,49,'140,255,172',.12)}
 }
 for(const [x,y] of [[713,118],[636,198],[79,214]])if(!late||x===713)glow(x,y,57,29,'84,162,109',.13)
 glow(1258,206,120,79,pink,.17);glow(646,501,169,78,cyan,.2)
 c.restore()
}
