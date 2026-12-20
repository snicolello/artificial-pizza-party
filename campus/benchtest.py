"""Run from campus/. Pass linked to also require the opted-in local Worker."""
from check import *
import json,sys,subprocess,concurrent.futures
linked='linked' in sys.argv
def call(*args):
 return subprocess.run(['node','../worker/scripts/machine.mjs',*args],capture_output=True,text=True)
with sync_playwright() as p:
 b=launch(p)
 a=b.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce',offline=not linked)
 a.set_default_timeout(6000)
 errors=[]; requests=[]
 a.on('pageerror',lambda e:errors.append(str(e)))
 a.on('request',lambda r:requests.append(r.url))
 a.goto('http://127.0.0.1:8787/facilities.html?worker' if linked else url)
 a.wait_for_selector('#go:enabled');a.click('#facilities')
 a.wait_for_selector('#issueSlice:enabled')
 for w in [320,390,820,1440]:
  a.set_viewport_size(dict(width=w,height=844))
  assert a.evaluate('document.querySelector("#fac").scrollWidth<=document.querySelector("#fac").clientWidth')
 a.click('#bell');a.wait_for_selector('#issueSlice:enabled')
 assert '6 left' in a.inner_text('#tickets')
 a.click('[data-temp=hot]');a.click('#issueSlice');a.wait_for_selector('#stubs tr')
 assert 'cold' in a.inner_text('#stubs')
 if linked:
  ticket=a.input_value('#keyInput')
  with concurrent.futures.ThreadPoolExecutor(2) as pool:
   results=list(pool.map(lambda _:call('order',ticket,'1','warm'),range(2)))
  assert sorted(x.returncode for x in results)==[0,1],results
  assert 'Ticket changed' in next(x.stdout for x in results if x.returncode)
  a.click('#issueSlice');a.wait_for_selector('#logError:not(:empty)')
  a.click('#linkBench summary');a.click('#joinBench');a.wait_for_selector('#stubs tr:nth-child(2)')
  assert 'hot' in a.inner_text('#stubs tr:nth-child(2)')
  a.fill('#keyInput','invalid');a.click('#joinBench');a.wait_for_selector('#logError:not(:empty)')
  assert a.is_disabled('#issueSlice') and a.is_disabled('#bell')
  a.fill('#keyInput',ticket);a.click('#joinBench');a.wait_for_selector('#issueSlice:enabled')
  print('Shared ticket, concurrent order and stale browser protection passed')
 a.click('#writeUp summary');a.fill('#manual','<em>private notes</em>');a.click('#fileManual')
 a.wait_for_selector('#readMe:visible')
 assert a.inner_text('#memo')=='<em>private notes</em>' and a.locator('#memo em').count()==0
 assert a.locator('#stubs tr').count()==0
 a.click('[data-temp=warm]')
 for i in range(3):
  if i:a.check('#claim')
  a.click('#issueSlice');a.wait_for_selector(f'#stubs tr:nth-child({i+1})')
 assert 'PASSED' in a.inner_text('#workPhase') and a.is_disabled('#issueSlice')
 if linked:
  final=json.loads(call('inspect',ticket).stdout)
  assert final['delivered']==2 and len(final['receipts'])==3 and 'queued' not in final
 else:assert requests==[url],requests
 a.keyboard.press('Escape');a.wait_for_selector('#go:enabled')
 a.set_viewport_size(dict(width=390,height=844));a.click('#mapToggle')
 a.evaluate('hit(1104,550)');a.wait_for_selector('#fac:visible')
 a.keyboard.press('Escape');a.wait_for_selector('#go:enabled')
 assert not errors,errors
 print('Browser passed', 'linked' if linked else 'offline')
