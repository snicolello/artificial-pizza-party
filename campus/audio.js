/* The street stays on its own bus. Only page visibility pauses audio time. */
window.fx = (() => {
  let ac, master, street, day, dark, shoe;
  let muted = false, hidden = false, indoors = false, night = 0;
  const ducks = new Set();
  const score = [[0,330],[.22,440],[.44,660],[1.65,155],[2,880],[2.15,1320],
    [3.13,147],[3.43,98],[4.72,88],[5,196],[5.3,392],[5.85,523],[6,659],
    [6.15,784],[6.3,1046],[6.65,784],[6.9,1046]];
  const tau = Math.PI*2, sin = Math.sin;
  function bus(parent, value) {
    const node = ac.createGain();
    node.gain.value = value;
    node.connect(parent);
    return node;
  }
  function volume(node, value, rate) {
    if (!node) return;
    node.gain.cancelScheduledValues(ac.currentTime);
    node.gain.setTargetAtTime(value, ac.currentTime, rate);
  }
  function buffer(sec, fn) {
    const sr = 22050, b = ac.createBuffer(1, Math.round(sec*sr), sr);
    const samples = b.getChannelData(0);
    for (let i=0; i<samples.length; i++) samples[i] = fn(i/sr);
    return b;
  }
  function play(b, parent, loop=false, speed=1) {
    const s = ac.createBufferSource();
    s.buffer = b; s.loop = loop; s.playbackRate.value = speed;
    s.connect(parent); s.onended = () => s.disconnect(); s.start();
  }
  function ambience() {
    // Different loop lengths keep the bird, insects and breeze from lining up.
    let low=0, mid=0;
    play(buffer(7, t => {
      const hiss = Math.random()*2-1;
      low += .042*(hiss-low); mid += .20*(hiss-mid);
      return (mid-low)*(.034+.009*sin(tau*t/7)+.008*sin(tau*3*t/7))*Math.min(1,12*t,12*(7-t));
    }), street, true);
    play(buffer(13, t => {
      const a=t-3.2;
      if (a<0 || a>=.52) return 0;
      const u=a%.26;
      return .006*sin(Math.PI*u/.26)**2*sin(tau*((a<.26?1280:1450)*u+640*u*u));
    }), day, true);
    play(buffer(5, t => {
      const a=t%1.25;
      if (a>.53) return 0;
      return .004*sin(Math.PI*a/.53)**2*sin(tau*13*a)**2*sin(tau*(3140+74*sin(5*t))*a);
    }), dark, true);
    shoe = buffer(.13, t => {
      const body = sin(tau*(144*t-160*t*t));
      const grit = (Math.random()-.5)*Math.exp(-70*t);
      return (.037*body+.031*grit)*Math.exp(-44*t)*Math.min(1,t*500);
    });
  }
  function unlock() {
    const Context = window.AudioContext || window.webkitAudioContext;
    if (!Context || hidden) return;
    if (!ac) {
      try { ac = new Context(); } catch { return; }
      master = bus(ac.destination, muted?0:1);
      street = bus(master, indoors ? .09 : 1);
      day = bus(street, 1-night); dark = bus(street, night);
      ambience();
    }
    if (ac.state !== 'running') ac.resume().catch(()=>{});
    if (inBar && !barSources.has('enter')) bar('enter');
  }
  function note(start, f, level, duration, end=f, type='sine', isDuck=false) {
    const o=ac.createOscillator(), g=bus(master,0);
    o.type=type; o.frequency.setValueAtTime(f,start);
    o.frequency.exponentialRampToValueAtTime(end,start+(isDuck ? .22 : duration*.7));
    g.gain.setValueAtTime(level,start);
    g.gain.exponentialRampToValueAtTime(isDuck ? .001 : .0001,start+duration);
    o.connect(g);
    function clear() {
      o.onended=null; o.disconnect(); g.disconnect(); ducks.delete(cancel);
    }
    function cancel() { o.stop(); clear(); }
    if (isDuck) ducks.add(cancel);
    o.onended=clear; o.start(start); o.stop(start+duration+.01);
  }
  function stopDuck() { for (const cancel of ducks) cancel(); }
  // One short buffer per room. A single stop cuts off even the final delayed clink.
  let cue, machineCue;
  const clips = new Map();
  function makeCue(id) {
    const duration = id==='retirement_community' ? 6 : id==='order' ? 3.6 :
      id==='ding' || id==='success' ? 2.7 : 1.6;
    const b=ac.createBuffer(1,Math.ceil(duration*22050),22050);
    const out=b.getChannelData(0);
    function layer(start,length,render) {
      const offset=Math.round(start*b.sampleRate);
      for (let i=0;i<length*b.sampleRate;i++) {
        const t=i/b.sampleRate;
        out[offset+i] += render(t)*Math.min(1,t*1200,(length-t)*200);
      }
    }
    function strike(start,hz,amp,decay) {
      layer(start,Math.min(6*decay,b.duration-start),t=>amp*sin(tau*hz*t)*Math.exp(-t/decay));
    }
    if (id==='ding' || id==='order' || id==='success') {
      // Slightly split modes make the brass shell shimmer after the hammer falls.
      function bell(start, root, level) {
        for (const [ratio,amp,decay] of [[1,.055,.45],[1.0029,.021,.39],
          [2.32,.019,.21],[2.327,.009,.16],[3.91,.012,.092],[5.82,.006,.043]]) {
          strike(start,root*ratio,amp*level,decay);
        }
        strike(start,332,.053*level,.016);
        strike(start+.036,root,.007*level,.32);
      }
      function clunk(start,hz,level) {
        strike(start,hz,.077*level,.033);
        strike(start,hz*2.43,.034*level,.024);
        strike(start+.013,hz*6.84,.028*level,.015);
        layer(start,.044,t=>level*.069*(Math.random()-.5)*Math.exp(-107*t));
      }
      if (id==='ding') bell(0,1046.5,1);
      if (id==='order') {
        clunk(0,165,1); clunk(.076,256,.65);
        // An eccentric motor winds up, rattles six teeth past the latch, then brakes.
        layer(.09,.66,t=>{
          const a=tau*(76*t+180*t*t-179*t*t*t)+.28*sin(61*t);
          return (.029*sin(a)+.012*sin(3*a)+.006*sin(7*a))*sin(Math.PI*t/.66);
        });
        [.164,.282,.377,.46,.536,.62].forEach((s,i)=>clunk(s,258+31*(i%2),.33));
        clunk(.732,123,1.12); clunk(.783,210,.57);
        bell(.9,1046.5,1);
      }
      if (id==='success') {
        // A very short corporate fanfare resolving into the same bell.
        for (const [s,hz] of [[0,392],[.11,523.25],[.22,659.25],[.33,784]]) {
          strike(s,hz,.049,.098); strike(s,2*hz,.015,.064);
        }
        for (const hz of [261.63,392,659.25,880]) strike(.51,hz,.026,.234);
        bell(.51,1046.5,.9);
      }
    } else if (id==='pizza_party') {
      // The microwave has been on the same circuit as the copier since 1998.
      for (const [start,length,hz] of [[0,.14,1010],[.23,.14,1000],[.46,.36,986]]) {
        layer(start,length,t=>{
          const phase=tau*(hz*t-48*t*t)+.055*sin(tau*60*t);
          return (.047*sin(phase)+.009*sin(3*phase))*Math.exp(-1.9*t);
        });
      }
    } else if (id==='retirement_community') {
      let slow=0,fast=0;
      layer(1.9,.29,t=>{
        const z=Math.random()*2-1;
        slow+=.095*(z-slow); fast+=.59*(z-fast);
        return .085*(fast-slow)*sin(Math.PI*t/.29)**3;
      });
      strike(2.072,605,.094,.024); strike(2.072,2540,.045,.016);
      for (const [start,amp] of [[5.34,.079],[5.42,.044],[5.476,.026]]) {
        strike(start,432,amp,.037); strike(start,1149,.58*amp,.052);
      }
    } else if (id==='dive_bar') {
      // Warm electric piano, Dm9 to G13, then two glasses.
      for (const [start,chord] of [[0,[146.83,349.23,440,523.25,659.25]],
                                   [.35,[98,349.23,493.88,659.25,880]]]) {
        chord.forEach((hz,i)=>layer(start+i*.012,.94,t=>{
          const a=tau*hz*t;
          return (i ? .025 : .048)*sin(a+.65*sin(a*2)*Math.exp(-12*t))*Math.exp(-5*t);
        }));
      }
      for (const start of [.87,.945]) {
        strike(start,start===.87?1630:1810,.031,.114); strike(start,3990,.01,.057);
      }
    } else return;
    return b;
  }
  function venue(id) {
    if (cue) {
      cue.onended=null; cue.stop(); cue.disconnect(); cue=null;
    }
    if (!id || !ac || muted || hidden) return;
    const clip=clips.get(id) || makeCue(id);
    if (!clip) return;
    clips.set(id,clip);
    const src=cue=ac.createBufferSource();
    src.buffer=clip;
    src.connect(master);
    src.onended=()=>{src.disconnect(); if (cue===src) cue=null;};
    src.start();
  }
  function machine(id) {
    if (machineCue) {
      machineCue.onended=null; machineCue.stop(); machineCue.disconnect(); machineCue=null;
    }
    if (!ac || hidden || muted || !['ding','order','success'].includes(id)) return;
    if (!clips.has(id)) clips.set(id,makeCue(id));
    const src=machineCue=ac.createBufferSource();
    src.buffer=clips.get(id); src.connect(master);
    src.onended=()=>{src.disconnect(); if (machineCue===src) machineCue=null;};
    src.start();
  }
  // "Please hold" — four bars of a tired electric piano on the jukebox.
  // Keep the performance in a buffer so playback loops without timer drift.
  const barSources=new Map();
  let inBar=false;
  function barClip(id) {
    const sr=id==='enter'?11025:22050;
    const length={enter:10,order:1.85,tab:.67,talk:.18}[id];
    const b=ac.createBuffer(1,Math.round(sr*length),sr), y=b.getChannelData(0);
    function add(start,len,fn) {
      const first=Math.round(start*sr), n=Math.round(len*sr);
      for(let i=0;i<n;i++)
        y[(i+first)%y.length]+=fn(i/sr)*Math.min(1,i/16,(n-i)/48);
    }
    function ping(s,hz,v,d) {
      add(s,d*5,t=>v*sin(tau*hz*t)*Math.exp(-t/d));
    }
    if (id==='enter') {
      const keys=new Map(), beat=.625;
      function key(pos,midi,level) {
        if (!keys.has(midi)) {
          const key=new Float32Array(sr), w=tau*440*2**((midi-69)/12);
          for(let i=0;i<sr;i++) {
            const t=i/sr, p=w*t+.06*sin(26*t);
            key[i]=Math.min(1,i/72,(sr-i)/256)*Math.exp(-4.8*t)*
              (sin(p)+.22*sin(2.002*p)+.17*sin(3.99*p)*Math.exp(-13*t));
          }
          keys.set(midi,key);
        }
        const samples=keys.get(midi), offset=Math.round(pos*beat*sr);
        for(let i=0;i<sr;i++) y[(i+offset)%y.length]+=samples[i]*level;
      }
      const changes=[[38,53,60,64],[43,53,59,64],[36,52,59,62],[33,55,61,65]];
      changes.forEach(([bass,...chord],j)=>{
        key(j*4,bass,.029); key(j*4+2,bass+7,.021);
        for(const p of [.03,1.63,3.04])
          chord.forEach((n,i)=>key(j*4+p+i*.02,n,p===.03 ? .012 : .008));
      });
      for (const [pos,n] of [[.62,69],[1,72],[2,76],[2.63,74],[4,71],[5.63,67],
        [6,69],[7.63,62],[8,64],[9,67],[9.63,71],[11,69],[12,67],[14,65],[15.63,61]])
        key(pos,n,.019);
      for(let j=0;j<16;j++) {
        let last=0;
        add(j*beat,.12,t=>{
          const r=Math.random()-.5, brush=(r-last)*Math.exp(-36*t);
          last=r; return brush*(j%2 ? .01 : .005);
        });
      }
    } else if(id==='order') {
      // Tap lever, rising column of beer, foam, a wet slide and glass on wood.
      ping(0,486,.057,.022); ping(.034,1290,.035,.019);
      let low=0;
      add(.038,.71,t=>{
        const z=Math.random()-.5;
        low+=.31*(z-low);
        return (.105*low+.025*z)*Math.min(1,18*t,7*(.71-t));
      });
      for(let i=0;i<59;i++) {
        const hz=290+i*10+Math.random()*550;
        add(.05+.011*i,.058,t=>.032*sin(tau*hz*t*(1+5*t))*Math.exp(-88*t));
      }
      add(.73,.37,t=>{
        low+=.19*(Math.random()-.5-low);
        return (.13*low+.023*sin(tau*t*(290-218*t)))*sin(Math.PI*t/.37);
      });
      ping(1.10,153,.094,.052); ping(1.10,339,.045,.041);
      ping(1.102,1460,.044,.136); ping(1.106,3160,.017,.079);
      ping(1.16,1464,.011,.104);
    } else if(id==='tab') {
      for(let i=0;i<15;i++) {
        const s=.029*i+(i>8 ? .071 : 0);
        ping(s,410+(i%3)*36,.044,.009); ping(s,1630,.014,.006);
        add(s,.015,t=>.044*(Math.random()-.5)*Math.exp(-114*t));
      }
      add(.52,.087,t=>.07*(Math.random()-.5)*sin(Math.PI*t/.087));
      ping(.592,227,.057,.014);
    } else {
      for(const [start,hz] of [[0,213],[.088,169]])
        add(start,.08,t=>.037*sin(Math.PI*t/.08)*sin(tau*hz*t+.76*sin(tau*2*hz*t)));
    }
    return b;
  }
  function stopBar() {
    for(const src of barSources.values()) src.stop(ac.currentTime);
    barSources.clear();
  }
  function bar(id) {
    if (id===null) { inBar=false; stopBar(); return; }
    if (id==='enter') inBar=true;
    if (!inBar || !ac || hidden || muted || !['enter','order','tab','talk'].includes(id)) return;
    if (id==='enter' && barSources.has(id)) return;
    const name='bar/'+id;
    if (!clips.has(name)) clips.set(name,barClip(id));
    const src=ac.createBufferSource();
    src.buffer=clips.get(name); src.loop=id==='enter';
    src.connect(master);
    src.onended=()=>{
      src.disconnect();
      if (barSources.get(id)===src) barSources.delete(id);
    };
    if (barSources.has(id)) barSources.get(id).stop(ac.currentTime);
    barSources.set(id,src);
    src.start(ac.currentTime);
  }
  return {
    unlock, stopDuck, venue, machine, bar,
    mute(value) {
      muted=!!value;
      if (muted) { venue(null); machine(null); stopBar(); }
      volume(master, muted?0:1, .004);
      if (!muted && inBar) bar('enter');
    },
    inside(value) { indoors=!!value; if (!indoors) { machine(null); bar(null); } volume(street, indoors ? .09 : 1, .07); },
    setNight(value) {
      const n=Math.min(1,Math.max(0,Number(value)||0));
      if (n===night) return;
      night=n; volume(day,1-night,.16); volume(dark,night,.16);
    },
    suspend(value) {
      hidden=!!value;
      if (hidden) { machine(null); stopBar(); }
      if (ac) (hidden?ac.suspend():ac.resume()).catch(()=>{});
      if (!hidden && inBar) bar('enter');
    },
    step() {
      if (ac && !hidden && !muted) play(shoe,master,false,.94+.12*Math.random());
    },
    door() {
      if (!ac || hidden || muted) return;
      note(ac.currentTime,1046,.048,.45);
      note(ac.currentTime+.094,1318,.033,.58);
    },
    clock() {
      if (!ac || hidden || muted) return;
      note(ac.currentTime,720,.08,.055,170,'triangle');
      note(ac.currentTime+.15,255,.069,.14,845,'triangle');
    },
    duck() {
      stopDuck();
      if (!ac || hidden) return;
      const base=ac.currentTime;
      for (const [t,f] of score)
        note(base+t,f,.19,.36,f<180?f*.39:f,'triangle',true);
    }
  };
})();
