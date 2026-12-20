from check import *
import sys,subprocess
linked='linked' in sys.argv
with sync_playwright() as p:
 b=launch(p)
 a=b.new_page(viewport=dict(width=390,height=844),reduced_motion='reduce',offline=not linked)
 a.set_default_timeout(9000)
 errors=[];requests=[]
 a.on('pageerror',lambda e:errors.append(str(e)))
 a.on('request',lambda r:requests.append((r.url,r.post_data)))
 a.goto('http://127.0.0.1:8787/facilities?worker' if linked else url)
 a.wait_for_selector('#go:enabled')
 def enter():
  a.click('#dive_bar');a.wait_for_selector('#orderBar:enabled')
  assert a.inner_text('#dueBar')==''
 enter()
 for w in [320,390,430,768,1440]:
  a.set_viewport_size(dict(width=w,height=844))
  assert a.evaluate("document.querySelector('#venue').scrollWidth<=document.querySelector('#venue').clientWidth")
 a.set_viewport_size(dict(width=390,height=844))
 a.click('#orderBar');a.wait_for_selector('#printBar:enabled')
 assert a.inner_text('#dueBar')=='DUE $18,469.86'
 a.click('#printBar');a.wait_for_selector('#ask:enabled')
 a.fill('#promptBar','synthetic-private-707 HR <b>abc</b>')
 a.click('#ask');a.wait_for_selector('#ask:enabled')
 assert 'duck' in a.inner_text('#louSays').lower()
 assert a.input_value('#promptBar')=='' and 'synthetic-private-707' not in str(requests)
 assert a.inner_text('#dueBar')=='DUE $18,469.86'
 if not linked:
  a.fill('#promptBar','Can I play golf?');a.click('#ask');a.wait_for_selector('#ask:enabled')
  assert '18' in a.inner_text('#louSays')
 a.click('#roomSound');a.click('#roomSound')
 a.locator('#book button').first.click()
 assert a.is_hidden('#booth') and a.is_disabled('#perk')
 a.keyboard.press('Escape');a.wait_for_selector('#go:enabled')
 if linked:
  subprocess.run(['node','../worker/scripts/bar-test.mjs','--interleave'],check=True)
 a.select_option('#hat','chef');enter()
 a.select_option('#menuBar','water');a.click('#orderBar');a.wait_for_selector('#printBar:enabled')
 assert a.inner_text('#dueBar')==('DUE $18,477.86' if linked else 'DUE $18,472.86') and '1 · $3.00' in a.inner_text('#roundsBar')
 if not linked:
  a.emulate_media(reduced_motion='no-preference')
  a.click('#orderBar');a.emulate_media(reduced_motion='reduce')
  a.wait_for_selector('#orderBar:enabled')
  assert a.inner_text('#dueBar')=='DUE $18,475.86'
 a.click('#back');a.click('#pizza_party');a.click('#perk')
 assert a.is_hidden('#booth') and 'slice' in a.inner_text('#receipt')
 assert not errors,errors
 if not linked:assert len(requests)==1,requests
 print('Bar passed, linked =',linked)
