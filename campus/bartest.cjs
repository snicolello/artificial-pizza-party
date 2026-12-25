const { once } = require('node:events')
const { tmpdir } = require('node:os')
const { mkdtempSync, rmSync, readFileSync } = require('node:fs')
const { createInterface } = require('node:readline')
const assert = require('node:assert/strict')
const { execFileSync, spawn } = require('node:child_process')
const { createServer } = require('node:http')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
const mode = process.argv[2] || 'offline'
const linked = mode === 'linked', pages = mode === 'pages'
const endpoint = 'http://127.0.0.1:8787/bar'
const origin = 'http://127.0.0.1:4173'

// Use the page's DevTools socket directly. Only the installed browser and
// Node built-ins are needed, even when no JS packages are on the campus path.
async function run(socket) {
  const errors = [], requests = [], pending = new Map()
  const loaded = Promise.withResolvers()
  let serial = 0
  socket.onmessage = ({data}) => {
    const {id, result, error, method, params} = JSON.parse(data)
    if(id) {
      const {resolve, reject} = pending.get(id)
      pending.delete(id)
      if(error) reject(Error(error.message))
      else resolve(result)
    } else if(method === 'Page.loadEventFired') {
      loaded.resolve()
    } else if(method === 'Runtime.exceptionThrown') {
      errors.push(params.exceptionDetails.text)
    } else if(method === 'Network.requestWillBeSent') {
      const {url, postData:body, method:verb} = params.request
      // Exclude only inline artwork and the browser's own icon lookup.
      if(params.type==='Image' && url.startsWith('data:image/')) return
      if(params.type==='Other' && verb==='GET' && url===origin+'/favicon.ico') return
      requests.push({url, body, type:params.type})
    }
  }
  socket.onclose = () => {
    loaded.resolve()
    for(const {reject} of pending.values()) reject(Error('Chromium disconnected'))
  }
  function send(method, params={}) {
    assert.equal(socket.readyState,WebSocket.OPEN,'Chromium disconnected')
    return new Promise((resolve,reject) => {
      const id = ++serial
      pending.set(id,{resolve,reject})
      socket.send(JSON.stringify({id,method,params}))
    })
  }
  async function evaluate(fn, ...args) {
    const expression = '('+fn+')(...'+JSON.stringify(args)+')'
    const {result,exceptionDetails} = await send('Runtime.evaluate', {
      expression, awaitPromise:true, returnByValue:true, userGesture:true
    })
    if(exceptionDetails) throw Error(exceptionDetails.exception?.description || exceptionDetails.text)
    return result.value
  }
  const viewport = width => send('Emulation.setDeviceMetricsOverride',{width,height:844,deviceScaleFactor:1,mobile:false})
  const motion = value => send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value}]})
  const ready = id => evaluate(async id => {
    const deadline = performance.now()+9000
    while(!document.querySelector('#'+id+':enabled')?.getClientRects().length) {
      if(performance.now()>deadline) throw Error('Control unavailable: '+id)
      await new Promise(requestAnimationFrame)
    }
  },id)
  async function click(id) {
    const point = await evaluate(id => {
      const el = document.querySelector(id.startsWith('#') || id.startsWith('[') ? id : '#'+id)
      el.scrollIntoView({block:'center',behavior:'instant'})
      const rect = el.getBoundingClientRect()
      const x = rect.x+rect.width/2, y = rect.y+rect.height/2
      if(el.disabled || !el.contains(document.elementFromPoint(x,y))) throw Error('Cannot click '+id)
      return {x,y}
    },id)
    for(const type of ['mousePressed','mouseReleased'])
      await send('Input.dispatchMouseEvent',{...point,type,button:'left',clickCount:1})
  }
  const text = id => evaluate(id => document.getElementById(id).innerText,id)
  const select = (id,value) => evaluate((id,value) => {
    const el = document.getElementById(id)
    el.value = value
    if(el.disabled || el.value!==value) throw Error('Cannot select '+value)
    el.dispatchEvent(new Event('change',{bubbles:true}))
  },id,value)
  await send('Runtime.enable')
  await send('Network.enable')
  await send('Page.enable')
  if(!linked && !pages) await send('Network.emulateNetworkConditions',{
    offline:true,latency:0,downloadThroughput:-1,uploadThroughput:-1
  })
  await viewport(390)
  await motion('reduce')
  const url = linked ? origin+'/bar.html' : pages ? origin+'/index.html' : pathToFileURL(resolve('dist/facilities.html')).href
  const navigation = await send('Page.navigate',{url})
  assert(!navigation.errorText,navigation.errorText)
  await loaded.promise
  await ready('go')
  const policy = await evaluate(()=>document.querySelector('meta[http-equiv]').content)
  if(pages) assert(policy.includes("connect-src 'none';"))
  if(linked) assert(policy.includes('connect-src '+endpoint+';'))

  // Drop a real response after the register has committed. Hold another one
  // until a new session is active. Keep the real network/CORS path intact.
  await evaluate(linked => {
    window.pours = 0
    const effect = fx.bar
    fx.bar = kind => { if(kind==='order') window.pours++; return effect(kind) }
    if(!linked) return
    const send = window.fetch
    let lost = false
    window.fetch = async (...args) => {
      const {action} = JSON.parse(args[1].body)
      if(window.down) throw Error('offline')
      const response = await send(...args)
      if(action==='order' && response.ok) {
        if(!lost) { lost=true; await response.text(); throw Error('lost') }
        if(window.hold) await new Promise(resolve => {
          window.release=resolve
          window.hold()
        })
      }
      return response
    }
  }, linked)
  async function enter() {
    await click('dive_bar'); await ready('orderBar')
    assert.equal(await text('dueBar'),'')
  }
  await enter()
  for(const width of [320,390,430,768,1440]) {
    await viewport(width)
    assert(await evaluate(w=>innerWidth===w && venue.scrollWidth<=venue.clientWidth,width))
  }
  await viewport(390)
  await click('orderBar')
  if(linked) {
    await ready('orderBar')
    assert.equal(await text('orderBar'),'Retry order')
    assert(await evaluate(()=>menuBar.disabled))
    assert.equal(await evaluate(()=>window.pours),0)
    execFileSync(process.execPath,['../worker/scripts/bar-test.mjs','--interleave'],{stdio:'inherit'})
    await motion('no-preference')
    await click('orderBar')
    await ready('printBar')
    await motion('reduce')
    const attempts = requests.filter(r=>r.body && JSON.parse(r.body).action==='order')
    assert(attempts.length===2 && attempts[0].body===attempts[1].body)
  }
  await ready('printBar')
  assert.equal(await evaluate(()=>window.pours),1)
  assert.equal(await text('dueBar'),'DUE $18,469.86')
  await click('printBar'); await ready('ask')
  await click('promptBar'); await send('Input.insertText',{text:'synthetic-private-707 HR <b>abc</b>'})
  await click('ask'); await ready('ask')
  assert.match(await text('louSays'),/duck/i)
  assert.equal(await evaluate(()=>promptBar.value),'')
  assert.equal(await text('dueBar'),'DUE $18,469.86')
  await click('promptBar'); await send('Input.insertText',{text:'Can I play golf?' }); await click('ask'); await ready('ask')
  assert.match(await text('louSays'),/18/)
  await click('roomSound'); await click('roomSound')
  await click('#book button')
  assert(await evaluate(()=>booth.hidden && perk.disabled))
  for(const type of ['keyDown','keyUp'])
    await send('Input.dispatchKeyEvent',{type,key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
  await ready('go')
  await viewport(1440)
  await select('hat','chef'); await enter()
  await select('menuBar','water'); await click('orderBar'); await ready('printBar')
  assert.equal(await text('dueBar'),linked?'DUE $18,477.86':'DUE $18,472.86')
  assert.match(await text('roundsBar'),/1 · \$3\.00/)
  if(linked) {
    await evaluate(()=>{window.held = new Promise(resolve=>window.hold=resolve)})
    await click('orderBar'); await evaluate(()=>window.held)
    await click('back'); await ready('go'); await enter()
    await evaluate(()=>window.release())
    await evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    assert.equal(await text('dueBar'),'')
    assert.equal(await evaluate(()=>window.pours),2)
    await click('back'); await ready('go')
    await evaluate(()=>window.down=true); await enter()
    assert.equal(await text('orderBar'),'Retry connection')
    await click('[data-chat=shift]'); assert.match(await text('louSays'),/4:01/)
    await evaluate(()=>window.down=false); await click('orderBar'); await ready('orderBar')
    assert.equal(await text('orderBar'),'Order')
    assert.equal(await text('dueBar'),'')
    const stats = await (await fetch('http://127.0.0.1:8787/api/stats')).json()
    assert.equal(stats.total_visits,1)
    assert.equal(stats.dive_bar.drinks_served,4)
    assert.equal(stats.dive_bar.outstanding_tabs_cents,1450)
  } else {
    await motion('no-preference')
    await click('orderBar'); await motion('reduce')
    await ready('orderBar')
    assert.equal(await text('dueBar'),'DUE $18,475.86')
  }
  await click('back'); await click('pizza_party'); await click('perk')
  assert(await evaluate(()=>booth.hidden && perk.disabled)); assert.match(await text('receipt'),/slice/)
  assert.deepEqual(errors,[])
  assert(!JSON.stringify(requests).includes('synthetic-private-707'))
  for(const r of requests) {
    assert(r.url===url || (pages && r.url===origin+'/park.png') || (linked && r.url===endpoint),
      'Unexpected '+r.type+' request to '+new URL(r.url).pathname)
  }
  if(!linked) assert.equal(requests.length,pages?2:1)
  console.log(mode,'passed: 320/390/430/768/1440 layout, mobile and desktop receipts, effects, private chat, reenactment and network policy')
}

async function main(){
  assert(['offline','linked','pages'].includes(mode))
  const server = createServer((req,res)=>{
    if(pages && req.url==='/park.png') return res.writeHead(200,{'Content-Type':'image/png'}).end(readFileSync('../site/campus/park.png'))
    if(pages && req.url==='/index.html') return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(readFileSync('../site/campus/index.html'))
    if(!linked || req.url!=='/bar.html') return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(readFileSync('dist/bar.html'))
  })
  if(linked||pages) await new Promise((resolve,reject)=>server.once('error',reject).listen(4173,'127.0.0.1',resolve))
  const profile = mkdtempSync(resolve(tmpdir(),'campus-bar-'))
  const executable = process.env.CHROME || 'chromium'
  const browser = spawn(executable, [
    '--headless','--disable-gpu','--disable-background-networking','--no-first-run',
    '--remote-debugging-port=0','--user-data-dir='+profile,'about:blank'
  ],{stdio:['ignore','ignore','pipe'],windowsHide:true})
  const closed = new Promise(resolve=>browser.once('close',resolve))
  const timeout = setTimeout(()=>browser.kill(),45000)
  let socket
  try {
    const lines = createInterface({input:browser.stderr})
    const port = await new Promise((resolve,reject)=>{
      browser.once('error',reject)
      lines.on('line',line=>{
        const match = line.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)/)
        if(match) resolve(match[1])
      })
      lines.once('close',()=>reject(Error('Chromium did not start. Check CHROME.')))
    })
    const target = await fetch('http://127.0.0.1:'+port+'/json/new?about:blank',{method:'PUT'})
    assert(target.ok,'Chromium could not create a test page')
    socket = new WebSocket((await target.json()).webSocketDebuggerUrl)
    await once(socket,'open')
    await run(socket)
  } finally {
    clearTimeout(timeout)
    socket?.close()
    browser.kill()
    await closed
    if(linked||pages) server.close()
    rmSync(profile,{recursive:true,force:true,maxRetries:5})
  }
}
main().catch(error=>{console.error(error);process.exitCode=1})
