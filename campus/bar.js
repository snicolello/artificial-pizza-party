// Lou's conversation stays local. The connected build sends only bar actions.
const bar=(()=>{
 const $b=$('booth'),menu=$('menuBar'),order=$('orderBar'),question=$('promptBar')
 const connected=barEndpoint!==null
 let total=connected?null:house.opening, active, stools=0
 for(const [id,item] of Object.entries(house.menu))menu.add(new Option(item.label+' · '+house.money(item.cents),id))
 async function call(body){
  const res=await fetch(barEndpoint,{method:'POST',signal:AbortSignal.timeout(5500),
   credentials:'omit',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)})
  if(!res.ok)throw Object.assign(Error('Register unavailable'),{status:res.status})
  return res.json()
 }
 function say(s,line){
  if(active!==s)return
  $('louSays').textContent=line;s.spoke=elapsed
 }
 function lock(s,waiting){
  s.waiting=waiting
  for(const el of $b.querySelectorAll('button,select,input'))el.disabled=waiting
  $('printBar').disabled=waiting||!s.last
  if(s.retry||s.unavailable)menu.disabled=true
  if(s.ended)order.disabled=true
 }
 function open(){
  const here=dest==='dive_bar', live=here&&!replay
  venue.classList.toggle('saloon',live);$b.hidden=!live
  $('room').width=here?1000:800;$('room').height=here?460:360
  $('room').setAttribute('aria-label',here?'Neon dive bar with Lou and the regulars':'Animated visit')
  document.querySelector('#actions small').textContent=live&&connected?'LOCAL REGISTER · ANONYMOUS VISIT':'OFFLINE · SIMULATED VISIT'
  if(!live)return
  const s=active={round:0,last:null,landed:false,poured:-100,spoke:-100,turns:{},chat:house.conversation(),stool:++stools}
  $('venueName').textContent='Dive Bar · 4:00 PM'
  menu.value='beer';order.textContent='Order';question.value=''
  $('checkTitle').textContent='HAPPY HOUR';$('lineBar').textContent='4:00 PM – 4:01 PM'
  $('roundsBar').textContent='No substitutions. No clock repairs.';$('dueBar').textContent=''
  say(s,['You’re in my spot. Hell with it, I’m standing anyway. What’ll it be?',
    'Door sticks. Give it a kick. That’s the extent of our training program.',
    'Pull up a stool. If it wobbles, that’s the good one.'][(s.stool-1)%3])
  fx.bar('enter');lock(s,connected)
  if(connected)connect(s)
 }
 async function connect(s){
  lock(s,true)
  try{
   const {token}=await call({action:'open'})
   if(!token)throw Error()
   s.token=token
   if(s!==active){closeVisit(s);return}
   s.unavailable=false;order.textContent='Order';lock(s,false)
  }catch{
   if(s!==active)return
   s.unavailable=true;order.textContent='Retry connection';lock(s,false)
   say(s,'Register’s down. I can still listen. Within reason.')
  }
 }
 function closeVisit(s){if(s.token)call({action:'close',token:s.token}).catch(()=>{})}
 function close(){
  if(!active)return
  const s=active;active=null;s.chat.stop();question.value='';closeVisit(s)
 }
 function print(s){
  s.landed=true
  const r=s.last
  $('checkTitle').textContent='CHECK #'+String(s.stool).padStart(3,'0')
  $('lineBar').textContent=r.item+'  '+house.money(house.menu[r.drink].cents)
  $('roundsBar').textContent='This visit × '+r.count+' · '+house.money(s.round)
  $('dueBar').textContent='DUE '+house.money(r.total)
  order.textContent='Another round';$('printBar').textContent='Question bill'
  say(s,r.line);lock(s,false)
 }
 async function buy(){
  const s=active
  if(!s||s.waiting||s.ended)return
  if(s.unavailable)return connect(s)
  lock(s,true)
  const drink=menu.value
  try{
   let r
   if(connected){
    s.retry??={action:'order',token:s.token,drink,request_id:crypto.randomUUID()}
    const data=await call(s.retry)
    if(active!==s)return
    if(data.drink!==s.retry.drink||!Number.isSafeInteger(data.total)||data.total<house.opening||
       data.count!==(s.last?.count||0)+1||data.price!==house.menu[data.drink].cents)throw Error()
    r=data;s.retry=null
   }else{
    r=house.receipt(drink,total,(s.last?.count||0)+1);total=r.total
   }
   s.round+=r.price;s.last=r;s.poured=elapsed;s.landed=false
   fx.bar('order');say(s,'…')
   if(reduce.matches){print(s);renderRoom(0)}
  }catch(error){
   if(s!==active)return
   s.ended=[409,410].includes(error.status)
   say(s,s.ended?'Slip unconfirmed. Leave and come back for a new check.':'Register didn’t give me a straight answer. Retry the same slip.')
   order.textContent=s.ended?'Order unconfirmed':'Retry order';lock(s,false)
  }
 }
 reduce.addEventListener('change',()=>{
  if(reduce.matches&&active){
   if(active.last&&!active.landed)print(active)
   renderRoom(0)
  }
 })
 function draw(t,hat){
  const s=active, since=s?elapsed-s.poured:99
  if(s?.last&&!s.landed&&since>=1.1)print(s)
  drawBar(room,t,hat,{orderAge:reduce.matches?99:since,served:!!s?.last,talking:!!s&&!reduce.matches&&elapsed-s.spoke<1.5,drink:s?.last?.drink||'beer',muted})
 }
 function topic(text){
  const patterns={bill:/bill|tab|pay|owe|wrong|cost|price|charge|yesterday|expens|afford|only|ridiculous|money|how much|receipt/i,
   golf:/golf|retir|pond/i,shift:/time|clock|close|shift|\boff\b|minute|hour/i,music:/song|music|juke|tune|\bplaying\b/i,manager:/boss|manager|supervisor/i,
   hr:/\bhr\b|human resources|duck|suggest|complain/i,facilities:/ding|machine|facilit/i,pizza:/pizza|slice|food/i,work:/work|job|corp|value|employee|company|pip|raise/i}
  return Object.keys(patterns).find(k=>patterns[k].test(text))||'smalltalk'
 }
 async function talk(key,printer=false){
  const s=active
  if(!s||s.waiting)return
  question.value='';lock(s,true);fx.bar(printer?'tab':'talk')
  const info=house.facts(s.last?.total??null,s.last?.count||0)
  const turn=s.turns[key]||0;s.turns[key]=turn+1
  const choices=house.lines(key,info)
  const line=await s.chat.reply(key,info,choices,turn)
  if(active!==s)return
  say(s,line);lock(s,false)
 }
 order.onclick=buy
 $('printBar').onclick=()=>talk('bill',true)
 for(const b of $b.querySelectorAll('[data-chat]'))b.onclick=()=>talk(b.dataset.chat)
 $('askBar').onsubmit=e=>{e.preventDefault();if(question.value.trim())talk(topic(question.value))}
 return {open,close,draw,buy}
})()
