from playwright.sync_api import sync_playwright
from pathlib import Path
import os
url=Path('dist/facilities.html').absolute().as_uri()
def launch(p):
 return p.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--disable-gpu'])
def page(b,w=390,h=844,rm=False):
 a=b.new_page(viewport={'width':w,'height':h},timezone_id='America/Los_Angeles',reduced_motion='reduce' if rm else 'no-preference',offline=True)
 a.on('pageerror',lambda e:print(e,flush=True));a.goto(url);a.wait_for_selector('#go:enabled',timeout=5000);return a
if __name__=='__main__':
 with sync_playwright() as p:
  b=launch(p)
  for w in [390,1360]:
   a=page(b,w,844)
   for k in ['day','night']:
    a.click('#'+k);a.wait_for_timeout(220);a.screenshot(path=f'/tmp/{k}{w}.png')
   print(a.evaluate('[cx,cy,k,ox,oy,view.clientWidth,view.clientHeight,document.body.scrollWidth]'))
