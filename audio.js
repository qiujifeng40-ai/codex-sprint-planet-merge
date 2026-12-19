// Synthesized on demand. A single gain bus also silences ringing notes.
let ctx,bus,muted=false;
export function enable() {
  try {
    if(!ctx) {
      ctx=new (window.AudioContext || window.webkitAudioContext)();
      bus=ctx.createGain();bus.gain.value=muted?0:.55;bus.connect(ctx.destination);
    }
    if(ctx.state==='suspended') ctx.resume().catch(()=>{});
  } catch { /* Browsers without Web Audio keep the game playable. */ }
}
export function mute(value) {
  muted=value;
  if(bus) bus.gain.setTargetAtTime(muted?0:.55,ctx.currentTime,.01);
}
export const audioState=()=>ctx?.state||'locked';
function note(freq,to,len,amp,delay=0,wave='sine') {
  if(!ctx||muted||!bus) return;
  const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=ctx.createGain();
  o.type=wave;o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+len);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g);g.connect(bus);o.start(t);o.stop(t+len+.01);
}
function chime(root,sequence,interval=.065) {
  sequence.forEach((n,i)=>{
    const f=root*2**(n/12);
    note(f*.96,f,.42,.145,i*interval);
    note(f*2.01,f*2,.22,.036,i*interval);
  });
}
export function sound(type,data={}) {
  if(!ctx || muted) return;
  switch(type) {
    case 'hit': {
      const f=690-data.level*42+Math.min(390,data.speed*.4);
      const v=Math.min(.15,.00019*data.speed);
      note(f,f*.63,.125,v);note(f*1.95,f*1.91,.21,v*.29);
      break;
    }
    case 'drop': note(580,265,.12,.082);break;
    case 'merge': {
      const high=data.level>=10;
      const f=310*2**((data.level+Math.min(9,data.combo*2))/12);
      chime(f,high?[0,4,7,12,16,19,24]:data.combo>1?[0,4,7,12]:[0,4,7],.055);
      note(high?142:235,high?36:122,high?1.35:.22,.23);
      break;
    }
    case 'shake': for(let i=0;i<6;i++) note(128,51,.21,.2,i*.072,'triangle');break;
    case 'laser': note(1760,90,.29,.19,0,'triangle');note(256,38,.24,.24,.08);break;
    case 'evolve': chime(554,[0,7,12,16,19]);break;
    case 'warning': note(845,809,.18,.24);note(845,809,.17,.16,.18);break;
    case 'over': chime(523,[0,-3,-5,-12],.135);break;
    case 'revive': note(92,1460,.75,.16);chime(392,[0,4,7,12,16,19,24],.092);break;
    default: note(766,976,.12,.12);
  }
}
