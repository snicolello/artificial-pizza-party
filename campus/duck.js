const quack=(()=>{
const c=document.querySelector('#duck').getContext('2d'),pi=Math.PI,S=Math.sin,C=Math.cos,ink='#200e42',mint='#59ffe4',pink='#ff4096',gold='#ffe74d',w='#fffbea';
function group(x,y,r,s,f){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()}
function fill(a,b=0){c.fillStyle=a;c.fill();if(b){c.lineWidth=b;c.strokeStyle=ink;c.stroke()}}
function oval(x,y,a,b,col,l=0){c.beginPath();c.ellipse(x,y,a,b,0,0,7);fill(col,l)}
function box(x,y,a,b,r,col,l=0){c.beginPath();c.roundRect(x,y,a,b,r);fill(col,l)}
function poly(p,col,l=0){c.beginPath();for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();fill(col,l)}
function grad(y,h,...arr){let g=c.createLinearGradient(0,y,0,y+h);arr.forEach((a,i)=>g.addColorStop(i/(arr.length-1),a));return g}
function txt(t,x,y,n,a,l=0,font='900 italic '){c.textAlign='center';c.font=font+n+'px Arial';if(l){c.strokeStyle=ink;c.lineWidth=l;c.strokeText(t,x,y)}c.fillStyle=a;c.fillText(t,x,y)}
function q(x){return Math.min(1,Math.max(0,x))}
function ease(x){return .5-.5*C(pi*q(x))}
function star(x,y,r,a){group(x,y,0,r,()=>poly([0,-1,.17,-.17,.76,0,.17,.17,0,1,-.17,.17,-.76,0,-.17,-.17],a))}
function render(t,idle=false){
c.lineJoin='round';box(0,0,1120,630,0,grad(0,630,'#100935','#432487','#911e85','#160a3d'))
for(let i=0;i<90;i++)star(i*353%1119,i*i*73%434,4+3*S(i+t*4),i%3?w:mint)
for(let i=-10;i<=10;i++)poly([560+42*i,420,563+42*i,420,564+151*i,630,560+151*i,630],'#ac65de')
for(let i=0;i<7;i++)box(0,420+4.3*i*i,1120,2,0,'#b86ede')
box(0,412,1120,6,0,pink);box(0,406,1120,3,0,mint)
let done=!idle&&t>=5.85, u=idle?-1:t, dip=S(pi*q((u-4.3)/.91)), bob=5*S(t*4),gulp=S(pi*q((u-3.38)/.65)),bite=S(pi*q((u-1.12)/1.05))+S(pi*q((u-2.55)/.95))
function title(s,y,n){txt(s,560,y+8,n,pink,14);txt(s,560,y,n,grad(y-n*.8,n,w,'#a9faff','#5376cf',w,'#bc90ff'),6)}
if(!done)title('QUACK-256',109,104)
else group(560,85,0,1+.08*S(pi*q((t-5.85)/.28)),()=>group(-560,-85,0,1,()=>title('FEEDBACK RECEIVED!',104,78)))
oval(566,508,466,31,'#180833aa')
group(187,358,0,1,()=>{
box(-111,-106,216,248,20,'#341453',7);box(-108,-111,196,235,19,grad(-111,240,'#a88df2','#6743be','#382470'),6)
box(-85,-87,150,48,6,ink);txt('HR  /  07',-10,-54,26,mint,0,'bold ')
box(-83,-11,151,105,8,'#23143a',4);box(-60,7,105,9,3,'#a99cdf');for(let i=0;i<3;i++)oval(-43+i*34,56,9,9,(i+Math.floor(t*4))%3?pink:gold)
box(72,-86,33,110,7,ink);box(84,-76,6,89,2,mint)
oval(-12,-135,31,31,Math.floor(t*5)%2?pink:'#ff9487',6);box(-54,-123,85,15,4,ink)})
let x=582+dip*24,y=354+bob+dip*31
group(x,y,-.12*dip,1,()=>{
for(let i of [-1,1])oval(i*51,138,52,19,'#ff831d',6)
poly([61,21,168,-18,130,75,86,100],gold,6)
oval(8,42,141,103-dip*24,grad(-64,212,'#fff782','#ffcf12','#ef8507'),7)
poly([-106,-17,-20,-16,-60,45],w,4);poly([-68,13,-46,15,-43,84,-65,101,-83,81],pink,5)
group(58,22,done?-1.07+.2*S(9*t):.31,1,()=>{oval(22,12,77,47,'#f5a512',6);oval(18,3,67,39,gold);if(done)oval(73,-14,23,16,gold,4)})
group(-32,-78-26*gulp,-.14*gulp+.12*bite,1,()=>{
oval(0,0,107+gulp*11,100+gulp*15,grad(-100,209,'#ffffaa','#ffdb12','#ffae12'),7)
oval(16,-74,35,9,'#fffdd6')
for(let j of [-65,0]){oval(j,-13,25,33,w,4);oval(j-8,-10,11,19,ink);oval(j-11,-18,4,6,w);box(j-26,-47,51,8,4,ink)}
if(bite>.01)oval(-106,43,71,7+32*bite,ink)
group(-51,47,bite*-.36,1,()=>oval(-55,3,69,16,'#ff6918',5))
oval(-111,30-13*bite,79,19,'#ff9221',5);oval(-100,23-13*bite,6,3,'#a74015')
})})
if(u>=0&&u<1.83){let a=ease(u/1.84);group(230+233*a,316-91*S(pi*a),-.16+6.5*a,Math.min(1,a*6+.1,10*(1-a)),()=>{box(-49,-62,98,124,4,w,5);txt('IDEA',0,-24,25,pink);for(let j=0;j<4;j++)box(-34,-7+j*14,65,5,2,ink)})}
if(u>1.95&&u<3.24){let a=ease((u-1.95)/1.3);group(266+193*a,312-121*S(pi*a),a*6.45,Math.min(1,a*9+.1,12*(1-a)),()=>{box(-16,-10,90,21,4,gold,4);for(let j of [37,59])box(j,0,14,25,1,gold);oval(-25,0,30,30,gold,5);oval(-26,0,12,12,ink);star(-39,-20,21,w)})}
if(u>=4.77){let a=ease((u-4.77)/.88);group(682+235*a,402-112*S(pi*a)+19*a,6.283*a,Math.min(1,5*a),()=>{
box(-73,-72,146,150,8,'#6d57fa',6);box(-43,-69,85,54,3,'#c8bcff');box(4,-66,23,43,2,ink);box(-55,-5,110,69,5,w);txt('.TRD',0,42,38,ink)
for(let j=-1;j<=1;j++)for(let k=0;k<13;k++)oval(j*30+5*S(k*.5+t*6),-85-k*4,4,5,'#ffffda88')})}
if(done)for(let i=0;i<78;i++)group(i*173%1118,((t-5.85)*(136+i%7*30)+i*29)%631,t*6+i,1,()=>box(0,0,7,15,1,[pink,mint,gold][i%3]))
let m=idle?'YOUR VOICE MATTERS':u<1.9?'PROCESSING SUGGESTION':u<3.45?'DISCARDING ENCRYPTION KEY':u<4.88?'DIGESTING FEEDBACK':u<5.85?'GENERATING .TRD':'YOUR INPUT HAS BEEN ELIMINATED'
box(52,542,1016,66,13,ink,3);txt(m,560,587,37,done?gold:mint,0,'bold ')
for(let j=0;j<630;j+=4)box(0,j,1120,1,0,'#07003119')
}
;return render})();
