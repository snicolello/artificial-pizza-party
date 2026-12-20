from check import *
import secrets
with sync_playwright() as p:
 b=launch(p)
 a=page(b,390,844,True);errs=[];a.on('pageerror',lambda e:errs.append(str(e)))
 logs=[];a.on('console',lambda m:logs.append(m.text));requests=[];a.on('request',lambda r:requests.append(r.url))
 assert a.evaluate('[eastern(new Date("2026-01-15T17:00Z")),eastern(new Date("2026-07-15T16:00Z")),level(24)-level(0)]')==[12,12,0]
 assert a.is_disabled('#cycle')
 for i in range(2):
  tok=secrets.token_hex(15);a.click('#go');a.fill('#note',tok);a.click('#send' if i==0 else '#cancel')
  assert a.input_value('#note')==''
  assert tok not in str(logs+requests+[a.url,a.content(),a.evaluate('[JSON.stringify(localStorage),JSON.stringify(sessionStorage),performance.getEntriesByType("resource").filter(x=>!x.name.startsWith("data:")).map(x=>x.name)]')])
  a.wait_for_selector('#go:enabled')
 assert not requests and not errs
 print('time, reduced motion, privacy checks passed')
 for w in [320,390,430,768,1366]:
  a.set_viewport_size({'width':w,'height':844});a.wait_for_timeout(150);print(w,a.evaluate('[document.body.scrollWidth,document.body.scrollHeight]'))
 a=page(b,390,844);a.click('#day');a.screenshot(path='/tmp/mob.png')
 a.click('#fit');a.click('#night');a.wait_for_timeout(200);a.screenshot(path='/tmp/fit.png')
 a=page(b,1440,900);a.click('#fit')
 for m,name in [(720,'Noon'),(1060,'Dusk'),(1320,'Night'),(180,'Overnight')]:
  a.evaluate("m=>{slider.value=m;slider.dispatchEvent(new Event('input'))}",m);a.wait_for_timeout(130)
  a.locator('#view').screenshot(path='/tmp/'+name+'.png')
  print(name,a.inner_text('#time'))
 a.click('#live');assert a.evaluate('Math.abs(h-eastern())<.01')
