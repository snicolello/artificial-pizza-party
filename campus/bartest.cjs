const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const { readFileSync } = require('node:fs')
const { execFileSync } = require('node:child_process')
const { createServer } = require('node:http')
const { pathToFileURL } = require('node:url')
const { resolve } = require('node:path')
const mode = process.argv[2] || 'offline'
const linked = mode === 'linked', pages = mode === 'pages'
const endpoint = 'http://127.0.0.1:8787/bar'
const origin = 'http://127.0.0.1:4173'

async function run(browser) {
  const page = await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce',offline:!linked&&!pages})
  page.setDefaultTimeout(9000)
  const errors = [], requests = []
  page.on('pageerror', e => errors.push(e.message))
  page.on('request', r => requests.push({url:r.url(), body:r.postData()}))
  const url = linked ? origin+'/bar.html' : pages ? origin+'/index.html' : pathToFileURL(resolve('dist/facilities.html')).href
  await page.goto(url)
  const ready = id => page.waitForSelector('#'+id+':enabled')
  const click = id => page.click('#'+id)
  const text = id => page.innerText('#'+id)
  await ready('go')
  const policy = await page.locator('meta[http-equiv]').getAttribute('content')
  if(pages) assert(policy.includes("connect-src 'none';"))
  if(linked) assert(policy.includes('connect-src '+endpoint+';'))

  // Drop a real response after the register has committed. Hold another one
  // until a new session is active. Keep the real network/CORS path intact.
  await page.evaluate(linked => {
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
        if(window.hold) await new Promise(resolve => window.release=resolve)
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
    await page.setViewportSize({width,height:844})
    assert(await page.evaluate(()=>venue.scrollWidth<=venue.clientWidth))
  }
  await page.setViewportSize({width:390,height:844})
  await click('orderBar')
  if(linked) {
    await ready('orderBar')
    assert.equal(await text('orderBar'),'Retry order')
    assert(await page.isDisabled('#menuBar'))
    assert.equal(await page.evaluate(()=>window.pours),0)
    execFileSync(process.execPath,['../worker/scripts/bar-test.mjs','--interleave'],{stdio:'inherit'})
    await page.emulateMedia({reducedMotion:'no-preference'})
    await click('orderBar')
    await ready('printBar')
    await page.emulateMedia({reducedMotion:'reduce'})
    const attempts = requests.filter(r=>r.body && JSON.parse(r.body).action==='order')
    assert(attempts.length===2 && attempts[0].body===attempts[1].body)
  }
  await ready('printBar')
  assert.equal(await page.evaluate(()=>window.pours),1)
  assert.equal(await text('dueBar'),'DUE $18,469.86')
  await click('printBar'); await ready('ask')
  await page.fill('#promptBar','synthetic-private-707 HR <b>abc</b>')
  await click('ask'); await ready('ask')
  assert.match(await text('louSays'),/duck/i)
  assert.equal(await page.inputValue('#promptBar'),'')
  assert.equal(await text('dueBar'),'DUE $18,469.86')
  await page.fill('#promptBar','Can I play golf?'); await click('ask'); await ready('ask')
  assert.match(await text('louSays'),/18/)
  await click('roomSound'); await click('roomSound')
  await page.locator('#book button').first().click()
  assert(await page.isHidden('#booth') && await page.isDisabled('#perk'))
  await page.keyboard.press('Escape'); await ready('go')
  await page.setViewportSize({width:1440,height:844})
  await page.selectOption('#hat','chef'); await enter()
  await page.selectOption('#menuBar','water'); await click('orderBar'); await ready('printBar')
  assert.equal(await text('dueBar'),linked?'DUE $18,477.86':'DUE $18,472.86')
  assert.match(await text('roundsBar'),/1 · \$3\.00/)
  if(linked) {
    await page.evaluate(()=>window.hold=true)
    await click('orderBar'); await page.waitForFunction(()=>!!window.release)
    await click('back'); await ready('go'); await enter()
    await page.evaluate(()=>window.release())
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    assert.equal(await text('dueBar'),'')
    assert.equal(await page.evaluate(()=>window.pours),2)
    await click('back'); await ready('go')
    await page.evaluate(()=>window.down=true); await enter()
    assert.equal(await text('orderBar'),'Retry connection')
    await page.click('[data-chat=shift]'); assert.match(await text('louSays'),/4:01/)
    await page.evaluate(()=>window.down=false); await click('orderBar'); await ready('orderBar')
    assert.equal(await text('orderBar'),'Order')
    assert.equal(await text('dueBar'),'')
    const stats = await (await fetch('http://127.0.0.1:8787/api/stats')).json()
    assert.equal(stats.total_visits,1)
    assert.equal(stats.dive_bar.drinks_served,4)
    assert.equal(stats.dive_bar.outstanding_tabs_cents,1450)
  } else {
    await page.emulateMedia({reducedMotion:'no-preference'})
    await click('orderBar'); await page.emulateMedia({reducedMotion:'reduce'})
    await ready('orderBar')
    assert.equal(await text('dueBar'),'DUE $18,475.86')
  }
  await click('back'); await click('pizza_party'); await click('perk')
  assert(await page.isHidden('#booth')); assert.match(await text('receipt'),/slice/)
  assert.deepEqual(errors,[])
  assert(!JSON.stringify(requests).includes('synthetic-private-707'))
  assert(requests.every(r=>r.url===url || (pages && r.url.endsWith('/park.png')) || (linked && r.url===endpoint)))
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
  let browser
  try {
    browser = await chromium.launch({executablePath:process.env.CHROME,args:['--disable-gpu','--disable-background-networking']})
    await run(browser)
  } finally {
    await browser?.close()
    if(linked||pages) server.close()
  }
}
main().catch(error=>{console.error(error);process.exitCode=1})
