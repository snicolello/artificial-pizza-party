// Only allowlisted topics leave the browser. No chat log, raw prompt, name or hat
// is passed to a reply provider. Ordering and conversation are separate operations.
const bar=(()=>{
 const $b=$('booth'),menu=$('menuBar'),order=$('orderBar'),question=$('promptBar')
 const connected=location.origin==='http://127.0.0.1:8787'&&location.search==='?worker'
 let total=house.opening, active, seq=0, stools=0
 for(const [id,item] of Object.entries(house.menu))menu.add(new Option(item.label+' · '+house.money(item.cents),id))
 async function call(name,args){
  const res=await fetch('/mcp',{method:'POST',signal:AbortSignal.timeout(5500),headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream'},
   body:JSON.stringify({jsonrpc:'2.0',id:++seq,method:'tools/call',params:{name,arguments:args}})})
  const msg=(await res.json()).result
  if(!msg||msg.isError)throw Error('Call refused')
  return msg.structuredContent||JSON.parse(msg.content[0].text.split('```json')[1].split('```')[0])
 }
 function say(s,line){
  if(active!==s)return
  $('louSays').textContent=line;s.spoke=elapsed
 }
 function lock(s,waiting){
  s.waiting=waiting
  for(const el of $b.querySelectorAll('button,select,input'))el.disabled=waiting
  $('printBar').disabled=waiting||!s.last
  if(s.retry)menu.disabled=true
 }
 function open(){
  const here=dest==='dive_bar', live=here&&!replay
  venue.classList.toggle('saloon',live);$b.hidden=!live
  $('room').width=here?1000:800;$('room').height=here?460:360
  $('room').setAttribute('aria-label',here?'Neon dive bar with Lou and the regulars':'Animated visit')
  document.querySelector('#actions small').textContent=live&&connected?'LOCAL WORKER · SIMULATED VISIT':'OFFLINE · SIMULATED VISIT'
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
  try{
   const tools=await fetch('/mcp',{method:'POST',signal:AbortSignal.timeout(4000),headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream'},body:JSON.stringify({jsonrpc:'2.0',id:++seq,method:'tools/list',params:{}})}).then(r=>r.json())
   if(!tools.result.tools.some(t=>t.name==='talk_to_lou')||s!==active)throw Error()
   const v=await call('arrive',{venue:'dive_bar',agent_name:'Stool '+s.stool,task_completed:'Finished the afternoon shift'})
   s.id=v.visit_id
   if(s!==active){closeVisit(s);return}
   lock(s,false)
  }catch{if(s===active){lock(s,false);menu.disabled=order.disabled=true;s.unavailable=true;say(s,'Register’s down. I can still listen. Within reason.')}}
 }
 function closeVisit(s){if(s.id)call('leave',{visit_id:s.id}).catch(()=>{})}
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
  if(!s||s.waiting||s.unavailable)return
  lock(s,true)
  const drink=menu.value
  try{
   let r
   if(connected){
    s.retry??=crypto.randomUUID()
    const data=await call('order_a_drink',{visit_id:s.id,drink,request_id:s.retry})
    if(active!==s)return
    if(data.code!==drink||!Number.isSafeInteger(data.total))throw Error()
    r={...data,drink};s.retry=null
   }else{
    r=house.receipt(drink,total,(s.last?.count||0)+1);total=r.total
   }
   s.round+=house.menu[drink].cents;s.last=r;s.poured=elapsed;s.landed=false
   fx.bar('order');say(s,'…')
   if(reduce.matches){print(s);renderRoom(0)}
  }catch{if(s===active){say(s,'Register didn’t give me a straight answer. Retry the same slip.');order.textContent='Retry order';lock(s,false)}}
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
  let line
  if(s.id)try{line=(await call('talk_to_lou',{visit_id:s.id,topic:key})).line}catch{}
  if(!line)line=await s.chat.reply(key,info,choices,turn)
  if(active!==s)return
  say(s,line);lock(s,false)
  if(s.unavailable)order.disabled=menu.disabled=true
 }
 order.onclick=buy
 $('printBar').onclick=()=>talk('bill',true)
 for(const b of $b.querySelectorAll('[data-chat]'))b.onclick=()=>talk(b.dataset.chat)
 $('askBar').onsubmit=e=>{e.preventDefault();if(question.value.trim())talk(topic(question.value))}
 return {open,close,draw,buy}
})()
