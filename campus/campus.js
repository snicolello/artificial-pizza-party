'use strict';
const $=s=>document.getElementById(s),canvas=$('world'),ctx=canvas.getContext('2d'),view=$('view'),plate=$('plate'),modal=$('modal'),note=$('note');
const W=1774,H=887,clip=(x,l=0,r=1)=>Math.max(l,Math.min(r,x)),smooth=x=>.5-.5*Math.cos(Math.PI*clip(x)),TAU=Math.PI*2;
const et=new Intl.DateTimeFormat('en-US',{hour:'numeric',minute:'numeric',second:'numeric',hourCycle:'h23',timeZone:'America/New_York'});
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const schedule=[[0,1],[5,1],[6,.79],[9,0],[16,0],[19,.91],[20,1],[24,1]];
function eastern(d=new Date()){const [h,m,s]=et.format(d).split(':').map(Number);return h+m/60+s/3600}
function level(h){let i=1;while(i<schedule.length-1&&schedule[i][0]<h)i++;const [x,a]=schedule[i-1],[y,b]=schedule[i];return a+(b-a)*smooth((h-x)/(y-x))}
let duration=5.1,route=campusMap.route('hr'),dest='hr',origin='go',showRoutes=false,shift=null
const lengths={facilities:3.4,hr:5.1,pizza_party:2.25,retirement_community:4.7,dive_bar:5.8}
const stops={facilities:'Facilities',hr:'HR',pizza_party:'Pizza Party',retirement_community:'Shady Pines',dive_bar:'Dive Bar'}
const patrols=['chef','cone','crown','cowboy'].map(id=>campusMap.route(id))
const labels={idle:'At the gate',in:'Walking to HR',out:'Returning to gate',form:'HR · Employee Relations',duck:'HR · Processing'}
let mode='live',h=eastern(),phase='idle',age=0,elapsed=0,stamp=0,lastStep=-1,armed=false,muted=false,stunt=10,expiry=0,ready=false;
let k=1,cx=887,cy=443.5,ox=0,oy=0,base=1,saved=null;
const camera=()=>[cx,cy,k],setCamera=a=>{[cx,cy,k]=a;position()}
function position(){
 const w=view.clientWidth,b=view.clientHeight; base=Math.min(w/W,b/H);k=clip(k,base,Math.max(6,base*3.2))
 ox=W*k<w?(w-W*k)/2:clip(w/2-cx*k,w-W*k,0)
 oy=H*k<b?(b-H*k)/2:clip(b/2-cy*k,b-H*k,0)
 canvas.style.transform='translate('+Math.round(ox)+'px,'+Math.round(oy)+'px) scale('+k+')'
 cx=(w/2-ox)/k;cy=(b/2-oy)/k
 let pin=$('pin');pin.style.left=ox+905*k+'px';pin.style.top=oy+715*k+'px'
 pin.hidden=phase!=='idle'||ox+905*k<22||ox+905*k>w-22||oy+715*k<22||oy+715*k>b
}
function reset(){
 let w=view.clientWidth,b=view.clientHeight
 k=Math.max(w/W,b/H);cx=w<640?655:887;cy=444;position()
}
function zoom(z){k*=z;position()}
$('plus').onclick=()=>zoom(1.35);$('minus').onclick=()=>zoom(1/1.35);$('fit').onclick=()=>setCamera([887,443.5,base])
function notice(msg,seconds=3){$('caption').hidden=false;$('caption').textContent=msg;expiry=elapsed+seconds}
function hit(x,y){
 if(x<0||y<0||x>W||y>H)return
 if(phase!=='idle')return
 const r=Math.max(37,23/k)
 if(Math.hypot(x-734,y-89)<r||Math.hypot(x-105,y-184)<r){focusOffice(x>350?0:1);return}
 if(showRoutes&&Math.abs(x-1104)<82&&y>=530&&y<=609){enter('facilities');return}
 if(x>=1108&&x<=1260&&y>=518&&y<=614){enter('facilities');return}
 if(Math.hypot(x-1584,y-383)<r){stunt=0;fx.clock();notice('4:01 PM',.9)}
 else if(showRoutes&&Math.hypot(x-1265,y-380)<65)enter('retirement_community')
 else if(showRoutes&&Math.hypot(x-850,y-560)<62)enter('pizza_party')
 else if(x<708&&y<505&&x>150){enter('hr')}
 else if(x>1260&&y>236&&y<565)enter('dive_bar')
 else if(x>803&&x<1030&&y<411)notice('Our founder. He took the key with him.')
 else if(y>580&&Math.abs(x-907)<188)enter('pizza_party')
 else if(x>1120&&y<277||x>1170&&x<=1260&&y<444)enter('retirement_community')
 else if(y>655)notice('Reserved parking. All spaces. All hours.')
 else notice('Select HR to file a suggestion.')
}
let drag
view.onpointerdown=e=>{if(phase!=='idle')return;view.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy,moved:false}}
view.onpointermove=e=>{if(!drag||drag.id!==e.pointerId)return;let a=e.clientX-drag.x,b=e.clientY-drag.y;if(Math.hypot(a,b)>5)drag.moved=true;if(drag.moved){cx=drag.cx-a/k;cy=drag.cy-b/k;position()}}
view.onpointercancel=()=>drag=null
view.onpointerup=e=>{if(!drag||drag.id!==e.pointerId)return;let b=view.getBoundingClientRect();if(!drag.moved)hit((e.clientX-b.left-2-ox)/k,(e.clientY-b.top-2-oy)/k);drag=null}
view.onwheel=e=>{if(!e.ctrlKey&&phase==='idle'){e.preventDefault();zoom(e.deltaY>0?.92:1.08)}}
const hours=t=>{let m=Math.floor((t+24)%24*60+1e-6);return (Math.floor(m/60)%12||12)+':'+String(m%60).padStart(2,'0')+(m<720?' AM':' PM')+' ET'}
function sync(){
 let s=hours(h);if($('time').textContent!==s)$('time').textContent=s
 if(mode!=='manual')$('slider').value=Math.floor(h*60)
 $('slider').setAttribute('aria-valuetext',s)
 for(let id of ['day','night','live','cycle'])$(id).setAttribute('aria-pressed',mode===id)
 $('cycle').textContent=mode==='cycle'?'Pause':'Cycle'
}
for(let [id,t] of [['day',12],['night',22],['live',null],['cycle',null]])$(id).onclick=()=>{mode=id==='cycle'&&mode==='cycle'?'manual':id;h=t??(mode==='live'?eastern():h);if(t!==null)$('slider').value=h*60;sync()}
$('slider').oninput=e=>{mode='manual';h=+e.target.value/60;sync()}
function motion(){if(reduce.matches&&mode==='cycle')mode='manual';$('cycle').disabled=reduce.matches;sync()}
reduce.addEventListener('change',motion);motion()
function sound(){muted=!muted;fx.mute(muted);$('roomSound').textContent=$('inside').textContent=$('sound').textContent=muted?'Sound off':'Sound on'}
$('inside').onclick=$('sound').onclick=sound
for(let evt of ['pointerdown','keydown'])document.addEventListener(evt,()=>fx.unlock(),{capture:true})
function change(next){
 phase=next;age=0;lastStep=-1;$('state').textContent=next==='in'?'Walking to '+stops[dest]:(next==='venue'||next==='machine')?stops[dest]:labels[next]
 for(let id of ['facilities','go','hat','plus','minus','fit','pizza_party','dive_bar','retirement_community','mapToggle','overtime'])$(id).disabled=phase!=='idle'
 $('caption').hidden=true;position()
}
function enter(id='hr'){
 if(!ready||phase!=='idle')return
 closeShift();dest=id;origin=id==='hr'?'go':id;route=campusMap.route(id);duration=lengths[id]
 saved=camera();drag=null;change('in');if(reduce.matches)visit()
}
$('go').onclick=()=>enter('hr')
function office(){
 change('form');fx.door();fx.inside(true);modal.className='';$('form').hidden=false;$('duck').hidden=$('skip').hidden=true
 note.value='';$('msg').textContent='280 characters';modal.showModal();$('cancel').focus()
}
function leave(){
 if(phase!=='duck'&&phase!=='form')return
 note.value='';fx.stopDuck();fx.inside(false);fx.door();modal.close();change('out');if(reduce.matches)arrived()
}
function arrived(){replay=null;change('idle');setCamera(saved);$(origin).focus({preventScroll:true})}
modal.oncancel=e=>{e.preventDefault();leave()}
$('cancel').onclick=$('skip').onclick=leave
note.oninput=()=>$('msg').textContent=(280-note.value.length)+' left'
$('send').onclick=()=>{
 if(phase!=='form')return
 if(!note.value.trim()){note.focus();$('msg').textContent='Add a note first.';return}
 note.value='';$('msg').textContent='';change('duck');$('form').hidden=true;$('duck').hidden=$('skip').hidden=false;modal.className='playing';$('skip').focus()
 if(!reduce.matches)fx.duck();quack(reduce.matches?8:0)
}
function point(q){let i=1;while(i<route.length-1&&route[i][2]<q)i++;let [x,y,a]=route[i-1],[u,v,b]=route[i];return [x+(u-x)*(q-a)/(b-a),y+(v-y)*(q-a)/(b-a)]}
function light(x,y,r,color,alpha){
 ctx.save();ctx.globalCompositeOperation='lighter';let g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,color);g.addColorStop(1,color+'00');ctx.globalAlpha=alpha;ctx.fillStyle=g;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore()
}
function staff(x,y,t,walk,dir,size,hat,n,a=1){
 ctx.save();ctx.globalAlpha=a;ctx.fillStyle='#10091d70';ctx.beginPath();ctx.ellipse(x-6,y+1,46*size,10*size,0,0,TAU);ctx.fill()
 drawPerson(ctx,x,y,t,walk,dir,size,hat)
 ctx.restore()
}
function clock(){
 if(stunt>2.2)return
 let u=reduce.matches?0:smooth((stunt-.55)/.55)-smooth((stunt-1.6)/.45)
 ctx.save();ctx.translate(1584,383)
 if(stunt<1.38){ctx.fillStyle='#100e2b';ctx.fillRect(-44,-69,88,25);ctx.font='bold 17px monospace';ctx.fillStyle='#ffdf58';ctx.fillText('4:01 PM',-35,-52);ctx.rotate(.105);ctx.fillStyle='#3c1525';ctx.fillRect(-2,-26,4,28);ctx.rotate(-.105)}
 if(u>0){ctx.beginPath();ctx.rect(-90,-62,135,145);ctx.clip();ctx.translate(-108+110*u,51-69*u);ctx.fillStyle='#27233a';ctx.fillRect(-113,0,117,13);ctx.fillStyle='#eee3cb';ctx.fillRect(-21,-2,12,17);ctx.fillStyle='#f6b466';ctx.fillRect(-10,-4,20,19);ctx.fillRect(0,-17,7,20)}
 ctx.restore()
}
function layer(){let el=document.createElement('canvas');el.width=W;el.height=H;return el}
const dark=layer(),late=layer(),street=layer(),road=street.getContext('2d');let lastKey=''
function scene(){
 let n=level(h),l=smooth((h-1.2)/1.6)*(1-smooth((h-3.5)/1.5)),key=Math.round(n*160)+'/'+Math.round(l*90)
 if(lastKey!==key){road.globalAlpha=1;road.drawImage(plate,0,0);if(n>0){road.globalAlpha=n;road.drawImage(dark,0,0);if(l>0){road.globalAlpha=l;road.drawImage(late,0,0)}}lastKey=key}
 ctx.drawImage(street,0,0);let t=reduce.matches?0:elapsed
 let q=phase==='in'?clip(age/duration):phase==='out'?1-clip(age/duration):0
 let [x,y]=point(q)
 if((phase==='in'||phase==='out')&&!reduce.matches){
 let z=smooth(q*6)
 let target=Math.max(saved[2],Math.min(1.24,view.clientWidth/425))
 setCamera([saved[0]*(1-z)+x*z,saved[1]*(1-z)+(y-60)*z,saved[2]*(1-z)+target*z])
 }
 if(n>0){light(1425,368,140,'#fc0861',n*(.12+.05*Math.sin(t*5)));light(419,219,100,'#16ddff',n*.09);light(912,661,70,'#ff7922',n*.15)}
 for(let i=0;i<18;i++){ctx.fillStyle='rgba(225,234,255,'+(.21+.15*Math.sin(t*3+i))+')';ctx.fillRect(1234+(i*97%268)+5*Math.sin(t+i),171+(i*19%60),6+(i%5)*4,1)}
 let vis=dest==='hr'?smooth((q-.93)/.07):0
 if(vis){ctx.fillStyle='#201733';ctx.fillRect(412-36*vis,278,73*vis,66);light(410,342,82,'#ffae43',.44*vis)}
 drawOvertime(ctx,t,n,l)
 drawShed(ctx,t,n)
 if(showRoutes)campusMap.draw(ctx,dest)
 const walker=(x1,y1,x2,y2,period,offset,size,hat)=>{
  let b=(t/period+offset)%2,frac=1-Math.abs(b-1),up=(y2<y1)===(b<1),dir=((x2>x1)===(b<1)?1:-1)*(up?2:1)
  staff(x1+(x2-x1)*frac,y1+(y2-y1)*frac,t+offset,!reduce.matches,reduce.matches?0:dir,size,hat,n)
 }
 const ends=p=>[...p[0].slice(0,2),...p[1].slice(0,2)]
 walker(...ends(patrols[0]),4.5,.4,.46,'chef')
 walker(...ends(patrols[1]),4.65,.3,.55,'cone')
 walker(...ends(patrols[2]),3.15,.22,.52,'crown')
 staff(...patrols[3][0].slice(0,2),t,false,0,.5,'cowboy',n)
 const east=dest==='facilities'||dest==='dive_bar'||dest==='retirement_community'
 const facing=phase==='in'?(east&&q>.28?2:-2):phase==='out'?(east&&q>.28?-1:1):0
 staff(x,y,t,phase!=='idle',facing,.66-.156*q,replay?.hat||$('hat').value,n,1-smooth((q-.955)/.044))
 // Restore the illuminated masonry and slice in front of the path.
 ctx.save();ctx.beginPath()
 for(let [a,b] of [[777,622],[955,592],[1041,642],[1044,774],[1016,772],[1016,711],[960,692],[929,692],[910,726],[890,693],[849,693],[798,709],[797,778],[765,778]])ctx.lineTo(a,b)
 ctx.closePath();ctx.clip();ctx.drawImage(street,0,0);ctx.restore()
 for(let j=0;j<14;j++){
  let b=(t*.074+j*.363)%1,X=(j*383%1774)+b*130+16*Math.cos(t*1.73+j),Y=b*850
  if(X>350&&X<1010&&j%2===0)continue
  ctx.fillStyle=['#e48523','#efa543','#c3521e'][j%3];ctx.fillRect(X,Y,4+Math.sin(t*3+j)*2,3);ctx.fillRect(X+4,Y-2,2,3)
 }
 clock()
}
let lastClock=-1
function tick(now){
 if(!ready||document.hidden)return
 let dt=stamp?Math.min(.15,(now-stamp)/1000):0
 if(dt<.029&&stamp)return requestAnimationFrame(tick)
 stamp=now;age+=dt;elapsed+=dt;stunt+=dt
 if(mode==='cycle')h=(h+dt*.72)%24
 if(mode==='live'&&elapsed-lastClock>.5){h=eastern();lastClock=elapsed}
 if(expiry<elapsed)$('caption').hidden=true
 if(phase==='in'||phase==='out'){
 let next=Math.floor(age/.32)
 if(next!==lastStep){lastStep=next;fx.step()}
 if(age>=duration||reduce.matches){if(phase==='in')visit();else arrived()}
 }
 if(phase==='duck'){
 if(age>=(reduce.matches?1.4:8.35))leave()
 else if(!reduce.matches)quack(age)
 }else if(phase==='machine'){machinePanel.draw()}else if(phase==='venue'){if(!reduce.matches)renderRoom(age)}else if(phase!=='form'){sync();fx.setNight(level(h));scene()}
 requestAnimationFrame(tick)
}
document.addEventListener('visibilitychange',()=>{fx.suspend(document.hidden);stamp=0;if(!document.hidden&&ready)requestAnimationFrame(tick)})
window.addEventListener('pagehide',()=>{note.value='';fx.stopDuck();fx.suspend(true)})
window.addEventListener('pageshow',()=>fx.suspend(document.hidden))
window.addEventListener('resize',position)
plate.decode().then(()=>{
 paintNight(dark.getContext('2d'),plate,false);paintNight(late.getContext('2d'),plate,true)
 reset();change('idle');ready=true;scene();requestAnimationFrame(tick)
})
