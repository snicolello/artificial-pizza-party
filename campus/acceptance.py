from check import *
import json
with sync_playwright() as p:
 b=launch(p)
 a=page(b,390,844,True)
 errors=[];out=[];a.on('pageerror',lambda e:errors.append(str(e)));a.on('request',lambda r:out.append(r.url))
 for w in [320,390,430,820,1440]:
  a.set_viewport_size({'width':w,'height':844});a.wait_for_timeout(150);assert a.evaluate('document.body.scrollWidth<=innerWidth')
  a.click('#day');cam=a.evaluate('camera()')
  for i in range(3):
   a.click('#overtime');assert a.evaluate('shift.index')==i; assert a.evaluate('h')==[22,22,3][i]
  a.click('#overtime');assert a.evaluate('h===12');print(w,cam,a.evaluate('camera()'))
 a.set_viewport_size({'width':390,'height':844})
 for id in ['pizza_party','dive_bar','retirement_community']:
  a.click('#'+id)
  assert a.evaluate('phase')=='venue'
  a.click('#orderBar' if id=='dive_bar' else '#perk');a.locator('#book button').first.click()
  assert a.is_disabled('#perk')
  def load(data):
   a.set_input_files('#file',dict(name='demo.json',mimeType='application/json',buffer=json.dumps(data).encode()))
   a.wait_for_timeout(100)
  row=dict(entry_id=1,venue=id,hat_name='Chef',agent_name='Synthetic',hat_rarity='common',message='<em>sample</em>',created_at='2026-12-18T17:00:00.000Z',model=None,task_completed='Synthetic')
  load(dict(venue=id,entries=[row]))
  assert '<em>sample</em>' in a.inner_text('#book') and a.locator('#book em').count()==0
  load(dict(venue='wrong',entries=[]));assert a.inner_text('#issue') and 'Synthetic' in a.inner_text('#book')
  a.click('#revert');assert a.locator('#book article').count()==3
  a.click('#back');assert a.evaluate('phase')=='idle'
 assert not errors and not out,(errors,out)
 print('Offline checks passed')
