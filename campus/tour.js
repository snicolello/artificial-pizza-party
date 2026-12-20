// Night shift is a close look at the same scene, never a replacement illustration.
let replay=null
function showVisit(entry){
 replay={name:entry.name,hat:/chef/i.test(entry.hat)?'chef':/crown/i.test(entry.hat)?'crown':/cowboy/i.test(entry.hat)?'cowboy':/cone/i.test(entry.hat)?'cone':'wizard'}
 bar.close();fx.venue(null);fx.inside(false);venue.close()
 change('in');$('state').textContent='Reenactment · '+entry.name
 if(reduce.matches)visit()
}
function closeShift(){
 if(!shift)return
 const back=shift;shift=null;setCamera(back.cam);mode=back.mode;h=mode==='live'?eastern():back.h
 $('slider').value=h*60;sync();$('shiftTag').hidden=true;$('overtime').textContent='Night shift';$('overtime').setAttribute('aria-pressed','false')
}
function focusOffice(index){
 if(phase!=='idle')return
 if(!shift)shift={cam:camera(),mode,h}
 shift.index=index;mode='manual';h=index===2?3:22;$('slider').value=h*60;sync()
 const b=index===1
 setCamera([b?105:733,b?184:89,Math.min(6,view.clientWidth/76)])
 $('shiftTag').hidden=false;$('shiftTag').textContent=['HR  /  Payroll • 1 of 3','HR  /  Hold music • 2 of 3','HR  /  Still here • 3 of 3'][index]
 $('overtime').textContent=index===2?'Back':'Next desk';$('overtime').setAttribute('aria-pressed','true')
 $('caption').hidden=true
}
$('overtime').onclick=()=>{if(shift?.index===2)closeShift();else focusOffice(shift?shift.index+1:0)}
$('mapToggle').onclick=()=>{
 closeShift();showRoutes=!showRoutes;$('mapToggle').setAttribute('aria-pressed',showRoutes)
 if(showRoutes){setCamera([887,443.5,base]);notice('Green: walkways  /  Red: obstacles',3)}
}
$('fit').addEventListener('click',()=>{closeShift();setCamera([887,443.5,base])})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&phase==='idle')closeShift()})
for(const id of ['pizza_party','retirement_community','dive_bar'])$(id).onclick=()=>enter(id)
const venue=$('venue'),room=$('room').getContext('2d')
let visitNo=0,benefits=0
const itemNames={pizza_party:'Take a slice',retirement_community:'Tee off',dive_bar:'Order a beer'}
const copy={pizza_party:'One slice per visit. Heating is a manager benefit.',retirement_community:'Shady Pines · 18 holes · Par 72. The course record is 18.',dive_bar:'It’s 4 PM. What’ll it be?'}
function renderRoom(t){room.save();room.imageSmoothingEnabled=false;if(dest==="dive_bar")bar.draw(t,replay?.hat||$("hat").value);else drawVenue(room,dest,t,replay?.hat||$('hat').value);room.restore()}
function wall(){
 let rows=attendance.list(dest),isLocal=attendance.imported(dest)
 $('wallLabel').textContent='Guestbook  /  '+(isLocal?'Local snapshot':'Demo entries')+'  ·  '+rows.length
 $('book').replaceChildren();$('book').scrollTop=0
 if(!rows.length)$('book').textContent='No signatures yet.'
 for(let entry of rows){
  let section=document.createElement('article')
  for(let [type,text] of [['b',entry.name],['small',entry.hat+'   ·   '+entry.time],['p',entry.message]]){
   let el=document.createElement(type);el.textContent=text;section.append(el)
  }
  let play=document.createElement('button');play.textContent='Reenact visit';play.className='reenact'
  play.onclick=()=>showVisit(entry);section.prepend(play)
  $('book').append(section)
 }
 $('revert').hidden=!isLocal
}
function visit(){
 if(dest==='facilities'){machinePanel.open();return}
 if(dest==='hr'){office();return}
 change('venue');visitNo++;benefits=0;fx.inside(true);fx.door()
 $('venueName').textContent=stops[dest];$('receipt').textContent=copy[dest];$('perk').textContent=itemNames[dest];$('perk').disabled=false
 if(replay){
  $('receipt').textContent='Reenactment · '+replay.name+' · Illustrative costume and route.'
  $('perk').disabled=true
 }
 $('issue').textContent='';$('roomSound').textContent=$('sound').textContent
 bar.open();wall();renderRoom(0);venue.showModal();venue.scrollTop=0;$(dest==='dive_bar'&&!replay?'orderBar':'perk').focus({preventScroll:true})
}
$('perk').onclick=()=>{
 if(phase!=='venue'||$('perk').disabled)return
 if(dest==='dive_bar'){bar.buy();return}
 fx.venue(dest);benefits++;age=0
 if(dest==='pizza_party'){
  $('receipt').textContent='1 slice issued. Temperature: conference room.';$('perk').disabled=true
 }else{
  let scores=Array.from({length:18},()=>3+Math.floor(Math.random()*5))
  $('receipt').textContent='Front nine: '+scores.slice(0,9).reduce((a,b)=>a+b)+' · Back nine: '+scores.slice(9).reduce((a,b)=>a+b)+' · Total: '+scores.reduce((a,b)=>a+b)+'. Retirement approved.'
  $('perk').disabled=true
 }
}
$('roomSound').onclick=()=>{sound();$('roomSound').textContent=$('sound').textContent}
function depart(){
 if(phase!=='venue')return
 bar.close();fx.venue(null);fx.inside(false);fx.door();venue.close();change('out');if(reduce.matches)arrived()
}
$('back').onclick=depart;venue.oncancel=e=>{e.preventDefault();depart()}
$('loadBook').onclick=()=>{$('file').value='';$('file').click()}
$('file').onchange=async e=>{
 const f=e.target.files[0],current=visitNo,id=dest
 if(!f)return
 try{
  if(f.size>524288)throw Error()
  const raw=await f.text()
  if(phase!=='venue'||current!==visitNo)return
  attendance.load(id,JSON.parse(raw));wall();$('issue').textContent=''
 }catch{if(current===visitNo)$('issue').textContent='Select the public guestbook export '+id+'.json (up to 512 KiB).'}
 finally{e.target.value=''}
}
$('revert').onclick=()=>{attendance.reset(dest);wall();$('issue').textContent=''}
