from check import *
import subprocess,base64,sys,time,struct
from pathlib import Path
saloon='bar' in sys.argv
name='Four-OClock' if saloon else 'The-Machine-That-Goes-Ding'
seconds=23 if saloon else 15
w,h=1280,844
dpr=1
with sync_playwright() as p:
 b=launch(p)
 a=b.new_page(viewport={'width':w,'height':h},device_scale_factor=dpr,offline=True)
 a.on('pageerror',lambda e:print(e))
 a.add_init_script("""window.origRAF=window.requestAnimationFrame;window.requestAnimationFrame=f=>{window.frameFn=f;return 1}
 window.T=0; window.waveActions=[];
 """)
 a.goto(url);a.wait_for_selector('#go:enabled',timeout=7000)
 a.evaluate("""()=>{for(let key of ['inside','step','duck','door','clock','venue','machine','bar','setNight']){fx[key]=(...args)=>waveActions.push([T,key,...args])}
 $('slider').value=1230;$('slider').dispatchEvent(new Event('input'));}""")
 session=a.context.new_cdp_session(a)
 fr=16
 out=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',str(fr),'-i','-','-pix_fmt','yuv420p','-c:v','libx264','-threads','4','-preset','veryfast','-crf','17',f'/tmp/{name}.mp4'],stdin=subprocess.PIPE)
 for i in range(seconds*fr):
  a.evaluate("""([i,barFilm])=>{T=i/16;
  const tap=id=>$(id).click()
  if(barFilm){
   if(i===13)tap('dive_bar')
   if(i===149)tap('orderBar')
   if(i===220)tap('printBar')
   if(i===278)tap('printBar')
   if(i===322)document.querySelector('[data-chat=shift]').click()
  }else{
  if(i===20)tap('facilities')
  if(i===90)tap('bell')
  if(i===120)document.querySelector('[data-temp=hot]').click()
  if(i===142)tap('issueSlice')
  if(i===195)tap('bell')
  }
  frameFn(1000+62.5*i)
 }""",[i,saloon])
  raw=session.send('Page.captureScreenshot',{'format':'jpeg','quality':93,'fromSurface':True,'optimizeForSpeed':True})
  out.stdin.write(base64.b64decode(raw['data']))
  if i%50==0:print(i,a.evaluate('[phase,h,shift?.index]'),flush=True)
 out.stdin.close();assert out.wait()==0
 actions=a.evaluate("waveActions")
 # Rebuild the same browser sound graph using its captured event times.
 js=Path('audio.js').read_text().replace('machineCue.stop(); machineCue.disconnect();','machineCue.stop(T);').replace('new Context()', 'window.acx=new OfflineAudioContext(1,'+str(seconds)+'*44100,44100)').replace('ac.currentTime','T').replace('s.start();','s.start(T);').replace("if (ac.state !== 'running') ac.resume().catch(()=>{});","").replace('src.start();','src.start(T);').replace('cue.stop(); cue.disconnect();','cue.stop(T);').replace('o.stop(); clear();','o.stop(T);')
 a.evaluate('()=>{'+js+'}')
 wav=a.evaluate("""async log=>{T=0;fx.unlock();for(let [at,key,...args] of log){T=at;fx[key](...args)}
 let buf=await acx.startRendering(),src=buf.getChannelData(0),data=new Int16Array(src.length);for(let i=0;i<src.length;i++)data[i]=src[i]*32767
 const by=new Uint8Array(data.buffer);let s='';for(let i=0;i<by.length;i+=16384)s+=String.fromCharCode(...by.subarray(i,i+16384));return btoa(s)}""",actions)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i',f'/tmp/{name}.mp4','-f','s16le','-ar','44100','-ac','1','-i','-','-c:v','copy','-c:a','aac','-b:a','128k','-movflags','+faststart','/tmp/'+name+'-final.mp4'],input=base64.b64decode(wav),check=True)
