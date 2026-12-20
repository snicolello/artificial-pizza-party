from check import *
import json
with sync_playwright() as p:
 b=launch(p)
 for w in (390,1366):
  a=page(b,w,844,True)
  a.click('#night')
  def snap(n):
   a.wait_for_timeout(150);a.screenshot(path=f'/tmp/{n}-{w}.png')
  snap('home')
  for i in range(4):
   a.click('#overtime');snap('office'+str(i))
  a.click('#mapToggle');snap('paths');a.click('#mapToggle')
  for id in ['pizza_party','retirement_community','dive_bar']:
   a.click('#'+id,timeout=2000);a.click('#orderBar' if id=='dive_bar' else '#perk',timeout=2000);snap(id)
   print(w,id,a.inner_text('#receipt'))
   a.click('#back')
  a.click('#go');a.click('#cancel')
