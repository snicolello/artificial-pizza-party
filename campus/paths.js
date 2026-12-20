// Coordinates use shoe contact on the 1774 x 887 campus. The same segments drive
// the routing, the accessible tour controls and the optional route overlay.
const campusMap=(()=>{
 const gate=[905,817],fork=[887,626],bend=[1177,482]
 const paths={
 facilities:[gate,fork,[1053,567],[1104,587]],
 hr:[gate,fork,[650,499],[538,463],[410,349]],
 pizza_party:[gate,fork,[850,591]],
 dive_bar:[gate,fork,[1053,567],bend,[1215,482],[1333,502],[1430,504]],
 retirement_community:[gate,fork,[1053,567],bend,[1265,408]],
 chef:[[1038,539],[1195,435]],
 cone:[[1644,832],[1404,861]],
 crown:[[307,840],[477,862]],
 cowboy:[[1482,520],[1490,521]]
 }
 const zones={
 spur:[[1031,574],[1069,553],[1121,577],[1106,607]],
 // Positive walkable surfaces: no implicit travel over the rest of the illustration.
 gate:[[850,839],[840,716],[816,629],[811,595],[940,581],[1010,617],[970,835]],
 left:[[800,641],[511,474],[619,426],[922,606],[867,653]],
 stairs:[[480,493],[380,339],[456,324],[595,466]],
 right:[[882,630],[1000,550],[1151,447],[1246,397],[1277,394],[1277,438],[1103,568],[986,641],[901,657]],
 terrace:[[1155,483],[1190,452],[1252,473],[1400,490],[1520,515],[1514,538],[1302,512]],
 west:[[300,827],[486,847],[492,878],[300,876]],
 east:[[1388,845],[1658,813],[1669,850],[1393,878]]
 }
 const solid={
 workshop:[[1114,592],[1150,609],[1254,595],[1215,573]],
 westCars:[[0,571],[230,611],[422,680],[421,777],[0,726]],
 eastCar:[[1500,631],[1633,600],[1721,685],[1702,758],[1501,707]],
 westFence:[[0,531],[786,713],[791,780],[0,562]],
 eastFence:[[1024,707],[1774,555],[1774,584],[1021,781]],
 westPlanting:[[0,740],[236,794],[290,866],[290,887],[0,887]],
 eastPlanting:[[1110,740],[1323,768],[1364,857],[1082,873]],
 shrub:[[813,551],[885,509],[974,538],[911,581]],
 statue:[[779,397],[886,339],[1068,389],[933,454]],
 barrels:[[1279,445],[1319,452],[1318,487],[1288,483]],
 pond:[[1130,152],[1487,127],[1598,190],[1316,268],[1152,239]]
 }
 function inside([x,y],poly){
 let result=false
 for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  let [a,b]=poly[i],[u,v]=poly[j]
  if((b>y)!==(v>y)&&x<(u-a)*(y-b)/(v-b)+a)result=!result
 }
 return result
 }
 function clear(pt){return Object.values(zones).some(z=>inside(pt,z))&&!Object.values(solid).some(z=>inside(pt,z))}
 function validate(path){
  for(let i=1;i<path.length;i++){
   let [x,y]=path[i-1],[u,v]=path[i],steps=Math.ceil(Math.hypot(x-u,y-v))
   for(let j=0;j<=steps;j++){
    let a=x+(u-x)*j/steps,b=y+(v-y)*j/steps
    for(let [dx,dy] of [[0,0],[-6,0],[6,0],[0,-3],[0,3]])if(!clear([a+dx,b+dy]))throw Error('Outside walkable area at '+[a+dx,b+dy])
   }
  }
 }
 function route(id){
  let path=paths[id];validate(path)
  let distance=0,points=path.map(([x,y],i)=>{if(i)distance+=Math.hypot(x-path[i-1][0],y-path[i-1][1]);return [x,y,distance]})
  return points.map(([x,y,d],i)=>[x,y,id==='hr'?[0,.28,.64,.79,1][i]:d/distance])
 }
 function draw(c,selected){
 c.save()
 for(let [k,poly] of Object.entries(zones)){
 c.beginPath();for(let [x,y] of poly)c.lineTo(x,y);c.closePath();c.fillStyle='#30ffbd36';c.fill()
 }
 for(let poly of Object.values(solid)){c.beginPath();for(let [x,y] of poly)c.lineTo(x,y);c.closePath();c.fillStyle='#ff394345';c.fill();c.strokeStyle='#ff827f';c.lineWidth=2;c.stroke()}
 c.lineJoin='round';c.lineCap='round'
 for(let [id,path] of Object.entries(paths)){
 c.beginPath();for(let [x,y] of path)c.lineTo(x,y);c.lineWidth=9;c.strokeStyle='#071632cc';c.stroke()
 c.lineWidth=4;c.strokeStyle='#8dffe0';c.setLineDash([12,8]);c.stroke();c.setLineDash([])
 }
 for(let [id,text] of Object.entries({facilities:'FACILITIES',hr:'HR',pizza_party:'PIZZA',dive_bar:'DIVE BAR',retirement_community:'GOLF'})){
 let [x,y]=paths[id].at(-1);c.beginPath();c.arc(x,y,9,0,TAU);c.fillStyle='#ffe580';c.fill()
 c.font='bold 24px monospace';c.textAlign='center';let w=c.measureText(text).width+24;c.fillStyle='#111f38';c.fillRect(x-w/2,y-55,w,36);c.fillStyle='#fff59d';c.fillText(text,x,y-29)
 }
 c.restore()
 }
 return {paths,zones,solid,draw,route,clear,validate}
})()
