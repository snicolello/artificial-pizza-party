from check import *
from base64 import b64decode
with sync_playwright() as p:
 a=page(launch(p),1366,820)
 for hour in (12,22):
  for name in ('cone','crown'):
   data=a.evaluate("""([hour,name])=>{
   const out=document.createElement('canvas');out.width=976;out.height=390;let c=out.getContext('2d')
   let old=staff,seen=0,low=Infinity,high=0;
   h=hour;const [period,offset,start]=name==='cone'?[4.65,.3,1286]:[3.15,.22,0]
   staff=(x,y,t,walk,dir,size,hat,...args)=>{
    if(hat===name){
     seen++;low=Math.min(low,x);high=Math.max(high,x)
     if(y-140*size<753||y>869||x<300||x>1698||!(x<481||x>1395))throw Error([hat,x,y])
    }
    old(x,y,t,walk,dir,size,hat,...args)
   }
   for(let i=0;i<=300;i++){
     elapsed=(i/150+2-offset)*period;scene()
     if(i%75===0&&i<300)c.drawImage(canvas,start,692,488,195,488*((i/75)%2),195*Math.floor(i/150),488,195)
   }
   staff=old;return [seen,low,high,out.toDataURL().split(',')[1]]}""",[hour,name])
   print(hour,name,data[:3],flush=True);assert data[0]==301
   Path('/tmp/'+name+str(hour)+'.png').write_bytes(b64decode(data[-1]))
