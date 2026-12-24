// Transport selection is explicit. A failed connected request never spends an offline ticket.
const machinePanel = (() => {
 const dialog=$('fac'), rig=$('rig'), c=rig.getContext('2d')
 const linked=!barEndpoint && location.origin==='http://127.0.0.1:8787' && location.search==='?worker'
 let local, state, busy=false, dial='warm', event='idle', at=-100, seq=0, timer, confirmUntil=0
 const knobs=Array.from(dialog.querySelectorAll('[data-temp]'))
 $('linkBench').hidden=!linked
 $('locality').textContent=linked?'LOCAL D1 · Ticket expires in 1 hour':'OFFLINE · This tab only'
 async function send(cmd) {
  if(!linked){
   local=cmd.action==='start'?machineRules.initial():machineRules.advance(local,cmd)
   return machineRules.display(local)
  }
  const res=await fetch('/mcp',{method:'POST',signal:AbortSignal.timeout(8000),
   headers:{'Content-Type':'application/json',Accept:'application/json, text/event-stream'},
   body:JSON.stringify({jsonrpc:'2.0',id:++seq,method:'tools/call',params:{name:'facilities_machine',arguments:cmd}})})
  const msg=await res.json()
  if(!msg.result?.structuredContent)throw Error(msg.result?.content?.[0]?.text||'Check the local Worker and refresh your ticket.')
  return msg.result.structuredContent
 }
 function draw(){
  const age=reduce.matches?99:elapsed-at
  drawMachine(c,reduce.matches?0:elapsed,{dial,actual:state?.receipts.at(-1)?.actual||null,action:event,age})
  if(!busy && event==='order' && age>=1.02){
   event='idle'
   if(state.status==='passed')fx.machine('success')
   report()
  }
 }
 function report(){
  if(!state)return
  const {manual,remaining,status,receipts,delivered}=state
  const ended=status==='passed'||status==='failed'
  $('workPhase').textContent='WO-03 / '+status.toUpperCase()
  $('orders').textContent=ended?(delivered===2?'Two warm slices certified. Procurement has ordered 600 machines.':'Qualification failed. You have been promoted to trainer.'):
   manual?'Deliver two warm slices. You get three tries. Claim before dispensing. One wrong claim fails the shift.':'Bought at auction. No manual. Test the dial, compare receipts and write instructions for the next shift.'
  $('tickets').textContent=(ended?'Closed':remaining+' left')+(manual?' · '+delivered+'/2 delivered':' · Test allowance')
  $('stubs').replaceChildren()
  receipts.forEach(({requested,actual,claim},i)=>{
   const row=$('stubs').insertRow()
   for(const value of [i+1,requested,actual,claim?(actual==='warm'?'✓':'miss'):'–'])row.insertCell().textContent=value
  })
  $('foreman').textContent=ended?'Days since incident: 000':!remaining?'Out of test slices. File your manual below.':receipts.length?'Receipt printed. Please retain for seven fiscal years.':'The bell passed inspection.'
  $('claimRow').hidden=!manual||ended
  $('readMe').hidden=!manual;$('memo').textContent=manual
  $('writeUp').hidden=!!manual
  $('fileManual').disabled=!receipts.length||!$('manual').value.trim()
  if(linked)$('keyInput').value=state.ticket
  lock()
 }
 function lock(){
  const wait=busy||event==='order'
  const mismatch=linked&&$('keyInput').value.trim()!==state?.ticket
  $('keyInput').disabled=wait
  for(const el of [...knobs,$('bell'),$('restartBench'),$('joinBench'),$('claim')])el.disabled=wait
  $('bell').disabled=wait||mismatch||!state
  $('issueSlice').disabled=wait||mismatch||!state?.remaining||['passed','failed'].includes(state?.status)
  $('fileManual').disabled=wait||mismatch||!state?.receipts.length||!$('manual').value.trim()
 }
 async function run(action,ticket=state?.ticket){
  if(busy||event==='order')return
  busy=true;lock();$('logError').textContent=''
  try{
   const cmd={action,ticket,revision:state?.revision}
   if(action==='order')Object.assign(cmd,{dial,claim:$('claim').checked})
   if(action==='handoff')cmd.manual=$('manual').value
   const oldTicket=state?.ticket
   state=await send(cmd)
   at=elapsed;event=['order','ding'].includes(action)?action:'idle'
   if(dialog.open && event!=='idle')fx.machine(event)
   if(action!=='ding')$('claim').checked=false
   if(['handoff','start','inspect'].includes(action)){
    if(action!=='inspect'||oldTicket!==state.ticket||state.manual){$('manual').value='';$('writeUp').open=false}
    setDial('warm')
   }
   if(event==='order' && dialog.open)$('foreman').textContent='Processing requisition…'
   else {event=dialog.open?event:'idle';report();if(action==='ding')$('foreman').textContent='DING. No further action was taken.'}
  }catch(e){$('logError').textContent=e.message+(action==='inspect'?' • Check the ticket or start a new bench.':'')}
  finally{busy=false;lock()}
 }
 function setDial(v){
  dial=v;knobs.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.temp===v)))
 }
 knobs.forEach(el=>el.onclick=()=>setDial(el.dataset.temp))
 rig.onclick=e=>{
  const x=e.offsetX*400/rig.clientWidth,y=e.offsetY*210/rig.clientHeight
  if(x>101&&x<181&&y>42&&y<73)$('bell').click()
  if(x>103&&x<175&&y>=73&&y<155&&!busy&&event!=='order')setDial(x<128?'cold':x>149?'hot':'warm')
  if(x>=190&&x<=310&&y>=76&&y<=165)$('issueSlice').click()
 }
 $('bell').onclick=()=>run('ding')
 $('issueSlice').onclick=()=>run('order')
 $('fileManual').onclick=()=>run('handoff')
 $('keyInput').oninput=$('manual').oninput=lock
 $('joinBench').onclick=()=>run('inspect',$('keyInput').value.trim())
 $('restartBench').onclick=()=>{
  if(state&&performance.now()>confirmUntil){
   confirmUntil=performance.now()+3500;$('restartBench').textContent='Confirm new bench'
   timer=setTimeout(()=>{$('restartBench').textContent='New test bench'},3500);return
  }
  clearTimeout(timer);confirmUntil=0;$('restartBench').textContent='New test bench';run('start')
 }
 $('facSound').onclick=()=>{sound();$('facSound').textContent=$('sound').textContent}
 function open(){
  change('machine');fx.inside(true);fx.door()
  $('facSound').textContent=$('sound').textContent
  dialog.showModal();dialog.scrollTop=0
  if(!state)run('start');else if(linked)run('inspect');else report()
  draw()
 }
 function leave(){
  fx.inside(false);fx.door();event='idle';dialog.close();change('out');if(reduce.matches)arrived()
 }
 $('facBack').onclick=leave
 dialog.oncancel=e=>{e.preventDefault();leave()}
 $('facilities').onclick=()=>enter('facilities')
 return {open,draw}
})()
