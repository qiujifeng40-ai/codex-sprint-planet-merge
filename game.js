import {World,STEP,names,radii,clamp,left,right,spawnY,limit} from './physics.js';
import {planet,shine,rand} from './planets.js';
import {sky,chamber,twinkle} from './space.js';
import {header,toolsArt} from './ui-art.js';
import {Effects,boardArt} from './effects.js';
import {enable,sound,mute,audioState} from './audio.js';

const $=id=>document.getElementById(id);
const scene=$('scene'),board=$('board'),veil=$('veil');
const toolKeys=['shake','laser','evolve'];
const toolNames=['引力震荡','激光清除','精准进化'];
const key='planetMerge.v1';
let best=0,unlocked=4,muted=false;
try {
  const p=JSON.parse(localStorage.getItem(key));
  if(p) {
    best=Math.max(0,Number(p.best)||0);
    unlocked=clamp(Math.floor(p.unlocked)||4,4,10);
    muted=p.muted===true;
  }
} catch {}
function save() {
  try { localStorage.setItem(key,JSON.stringify({best,unlocked,muted})); } catch {}
}
mute(muted);
let world,fx,height,ratio,ctx,head,bar,full,dialog='',mode='',pointer=null,target=null;
let current,next,aim=195,cooldown=0,time=0,fps=0,tipEnd=0,drops=0;
let touched=false,focusBefore,renderedScore=-1,streak=1,lastType=-1;
const fit=(el,w,h)=>{
  el.width=Math.round(w*ratio);
  el.height=Math.round(h*ratio);
  const c=el.getContext('2d');
  c.scale(el.width/w,el.height/h);return c;
};
function layout() {
  const insets=getComputedStyle(document.body);
  const safeTop=parseFloat(insets.paddingTop)||0, safeBottom=parseFloat(insets.paddingBottom)||0;
  const w=innerWidth,h=innerHeight-safeTop-safeBottom;
  const frame=w>=540?18:0;
  const old=height;
  height=w>=540?844:clamp(Math.round(390*h/w),708,940);
  const scale=Math.min((w-2*frame)/390,(h-2*frame)/height);
  const game=$('game');
  game.style.height=height+'px';
  game.style.top=(safeTop+h/2)+'px';
  game.style.transform='translate(-50%,-50%) scale('+scale+')';
  const d=clamp(devicePixelRatio*scale,1,3);
  if(height===old&&ratio===d) return;
  ratio=d;
  if(world) {
    const dy=height-old;
    world.floor+=dy;
    for(const b of world.balls) b.y=Math.max(spawnY,b.y+dy);
  }
  const bg=fit($('sky'),390,height);
  sky(bg,height);chamber(bg,height-124);
  head=fit($('headArt'),390,185);bar=fit($('toolArt'),390,111);
  board.style.height=(height-296)+'px';
  ctx=fit(board,390,height-296);ctx.translate(0,-185);
  full=fit($('festival'),390,height);
  if(world) { updateHeader();updateTools();if(dialog) showPanel(dialog); }
}
function pick() {
  // Gently discourage long runs without suppressing pairs.
  const weights=[27,26,22,16,9];
  if(streak>=2 && lastType!==-1) weights[lastType]/=2*streak;
  let val=Math.random()*weights.reduce((a,b)=>a+b,0);
  const l=weights.findIndex(v=>(val-=v)<0);
  streak=l===lastType?streak+1:1;
  lastType=l; return l;
}
function updateScore() {
  const s=world.score;
  if(s===renderedScore) return;
  renderedScore=s;
  for(const [id,v] of [['score',s],['best',best]]) {
    const el=$(id);
    el.value=String(v);el.style.fontSize=Math.min(28,108/String(v).length)+'px';
  }
  if(s>0) {
    $('score').classList.remove('pop');
    void $('score').offsetWidth;
    $('score').classList.add('pop');
  }
}
function updateHeader() {
  header(head,muted,next,unlocked);
  $('sound').setAttribute('aria-pressed',String(muted));
  $('sound').setAttribute('aria-label',muted?'开启声音':'静音');
  $('next').setAttribute('aria-label','下一颗 · '+names[next]);
  updateScore();
}
function updateTools() {
  toolsArt(bar,world.uses,mode);
  for(const [i,k] of toolKeys.entries()) {
    $(k).disabled=!world.uses[k];
    $(k).setAttribute('aria-pressed',String(mode===k));
    $(k).setAttribute('aria-label',toolNames[i]+'，剩余 '+world.uses[k]+' 次');
  }
}
function message(text,duration=1.3) {
  $('tip').hidden=!text;
  $('tip').textContent=text;
  tipEnd=duration?time+duration:0;
}
function setMode(value) {
  mode=value;target=null;pointer=null;
  message(mode? (mode==='laser'?'点击天体清除':'点击天体进化')+'  ·  再点道具取消':'',0);
  updateTools();
}
function event(type,data) {
  sound(type,data);
  if(type==='hit') return;
  fx.event(type,data);
  if(type==='merge'||type==='evolve') {
    const highest=Math.min(10,data.level);
    const discovered=highest>unlocked;
    if(discovered || world.score>best) {
      best=Math.max(best,world.score);
      unlocked=Math.max(highest,unlocked);
      save();
    }
    if(discovered) updateHeader();
    updateScore();
  }
  if(type==='over') { setMode('');showPanel('result'); }
}
function reset(welcome=false) {
  scene.style.transform='';
  world=new World(height-124,event);
  fx=new Effects();
  cooldown=0;drops=0;lastType=-1;streak=1;
  if(welcome) {
    // A starter constellation on arrival. A manual restart always starts empty.
    const f=world.floor;
    for(const [l,x,y,a] of [[1,48,20,-.15],[4,104,34,-.09],[2,162,24,.16],[3,216,29,-.06],[4,280,34,.17],[0,331,15,-.25],[1,134,79,.14]]) {
      const b=world.add(l,x,f-y); b.angle=a;
    }
    current=3;aim=216;
  } else { current=pick();aim=195; }
  next=pick();
  setMode('');updateHeader();
  $('festival').hidden=true;
}
function setAim(value) {
  const r=radii[current];
  aim=clamp(value,left+r,right-r);
}
function drop() {
  if(cooldown>0||dialog||mode||world.over) return;
  if(!world.drop(current,aim)) { message('这里空间不足，换个位置试试',.95);return; }
  sound('drop');
  drops++;current=next;next=pick();cooldown=.35;setAim(aim);updateHeader();
}
function position(e) {
  const r=$('game').getBoundingClientRect();
  return {x:(e.clientX-r.left)*390/r.width,y:(e.clientY-r.top)*height/r.height};
}
function choose({x,y}) {
  let pick=null,min=Infinity;
  for(const b of world.balls) {
    const d=Math.hypot(b.x-x,b.y-y);
    if(d<Math.max(21,b.r+3) && d<min) {pick=b;min=d;}
  }
  return pick;
}
function move(e) {
  if(dialog||world.over) return;
  const p=position(e);
  if(mode) target=choose(p);
  else setAim(p.x);
}
// Permit a drag to start anywhere above the board except interactive HUD controls.
function playArea(e) {
  return e.target===board || (e.target.closest('#hud') && !e.target.closest('button'));
}
scene.addEventListener('pointerdown',e=>{
  if(!playArea(e)) return;
  if(dialog || pointer!==null || !e.isPrimary || e.button!==0) return;
  e.preventDefault();
  pointer=e.pointerId;
  board.setPointerCapture(pointer);
  move(e);
});
scene.addEventListener('pointermove',e=>{
  if(!playArea(e) && pointer===null) return;
  if(pointer===e.pointerId || (pointer===null&&e.pointerType==='mouse')) move(e);
});
board.addEventListener('pointerup',e=>{
  if(pointer!==e.pointerId || dialog) return;
  move(e);pointer=null;
  if(mode) {
    if(target && world.power(mode,target)) setMode('');
    else if(target && target.level===10) message('黑洞已是最高级 · 请选择其他天体',0);
  } else drop();
});
board.addEventListener('pointercancel',()=>{pointer=null;target=null;});
board.addEventListener('contextmenu',e=>e.preventDefault());
for(const k of toolKeys) $(k).onclick=()=>{
  if(dialog) return;
  if(!world.balls.length) { message('先投放一颗天体吧');return; }
  if(k==='shake') {
    setMode('');world.power(k);updateTools();return;
  }
  if(k==='evolve' && world.balls.every(b=>b.level===10)) {
    setMode('');message('黑洞已是最高级');return;
  }
  sound('select');setMode(mode===k?'':k);
};
function crest(which) {
  const c=fit($('crest'),254,98);
  const rng=rand(479);
  for(let i=0;i<21;i++) {
    const x=14+rng()*226;
    twinkle(c,x,30+rng()*57,1.5+rng()*4,i%2?'#ffeb8f':'#f6ecff');
  }
  planet(c,which==='result'?7:which==='guide'?5:3,127,49,38,1,{mood:which==='result'?3:0});
  shine(c,72,40,9,'#fff4a7');shine(c,180,63,7,'#fff');
}
function showPanel(which) {
  if(!dialog) focusBefore=document.activeElement;
  dialog=which;
  pointer=null;target=null;
  veil.hidden=false;scene.inert=true;
  for(const id of ['guide','confirm','result']) $(id).hidden=id!==which;
  $('close').hidden=which==='result';
  $('dialogTitle').textContent=which==='guide'?'进化图谱':which==='confirm'?'重新开始？':'本局结束';
  crest(which);
  if(which==='guide') {
    $('catalog').replaceChildren();
    names.forEach((name,i)=>{
      const el=document.createElement('div'),c=document.createElement('canvas');
      el.className='entry'+(i<=unlocked?' found':'');
      el.setAttribute('aria-label',name+(i<=unlocked?' 已解锁':' 待解锁'));
      const thumb=fit(c,70,61);thumb.imageSmoothingQuality='high';
      planet(thumb,i,35,31,i===7||i===10?19.5:i===9?21:24,.2,{glow:i===9?.35:1});
      el.append(c,name);$('catalog').append(el);
    });
  } else if(which==='result') {
    $('total').textContent=world.score;$('peak').textContent=best;
    $('merges').textContent=world.merges;$('chain').textContent='×'+world.longest;
    $('discovery').textContent=names[unlocked];
    const highest=fit($('highest'),52,48);highest.imageSmoothingQuality='high';
    planet(highest,unlocked,26,24,[7,10].includes(unlocked)?15:19,.25,{glow:.55});
    $('revive').hidden=world.revived;$('spent').hidden=!world.revived;
  }
  $(which==='result'?(world.revived?'again':'revive'):'close').focus({preventScroll:true});
}
function resume() {
  veil.hidden=true;scene.inert=false;dialog='';
  focusBefore?.focus({preventScroll:true});
}
$('sound').onclick=()=>{muted=!muted;mute(muted);save();updateHeader();sound('select');};
$('atlas').onclick=()=>{sound('select');showPanel('guide');};
$('restart').onclick=()=>{sound('select');showPanel('confirm');};
$('cancel').onclick=$('close').onclick=resume;
veil.onclick=e=>{if(e.target===veil && dialog!=='result') resume();};
$('reset').onclick=$('again').onclick=()=>{resume();reset();sound('select');};
$('revive').onclick=()=>{if(world.revive()) {resume();cooldown=.35;}};
window.addEventListener('pointerdown',()=>{if(!touched || audioState()!=='running') {enable();touched=true;}},{capture:true});
window.addEventListener('keydown',e=>{
  enable();
  if(e.key==='Escape') {
    if(dialog && dialog!=='result') resume(); else if(!dialog) setMode('');
  }
  if(dialog||mode||document.activeElement?.tagName==='BUTTON') return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight') setAim(aim+(e.key==='ArrowLeft'?-7:7));
  if(e.code==='Space'||e.key==='Enter') {e.preventDefault();if(!e.repeat) drop();}
});
let previous=0,bank=0,count=0,start=0;
function frame(ms) {
  const dt=previous?Math.min(.1,Math.max(0,(ms-previous)*.001)):0;
  previous=ms;
  if(!start) start=ms; else count++;
  if(ms-start>=750) {fps=1000*count/(ms-start);start=ms;count=0;}
  if(!dialog&&!document.hidden) {
    time+=dt;bank+=dt;
    while(bank+1e-8>=STEP && !dialog) {
      world.step();
      bank-=STEP;
      cooldown=cooldown<=STEP+1e-7?0:cooldown-STEP;
    }
    fx.update(dt,scene);
    if(tipEnd && time>tipEnd) message('',0);
    if(!dialog) boardArt(ctx,height,world,time,current,aim,cooldown,mode,pointer!==null,target,fx);
    if(fx.celebration) {
      $('festival').hidden=false;fx.festival(full,height);
    } else if(!$('festival').hidden) $('festival').hidden=true;
  }
  requestAnimationFrame(frame);
}
function snapshot() {
  return {
    score:world.score,best,unlocked:unlocked+1,muted,audio:audioState(),fps:Math.round(fps*10)/10,
    state:dialog==='result'?'gameover':dialog||'playing',mode,aim,aiming:pointer!==null,
    current:current+1,next:next+1,drops,cooldown,merges:world.merges,
    combo:fx.banner?.combo||0,maxCombo:world.longest,danger:world.danger,revived:world.revived,
    uses:{...world.uses},effects:fx.list.length,elapsed:world.time,
    bounds:{left,right,spawnY,limit,floor:world.floor,height},
    balls:world.balls.map(b=>({id:b.id,name:names[b.level],level:b.level+1,r:b.r,x:b.x,y:b.y,vx:b.vx,vy:b.vy,angle:b.angle,spin:b.spin}))
  };
}
layout();reset(true);
window.addEventListener('resize',layout);
document.addEventListener('visibilitychange',()=>{previous=0;pointer=null;target=null;});
Object.defineProperty(window,'__PLANET_MERGE__',{value:Object.freeze({getState:snapshot,get state(){return snapshot();},get fps(){return fps;}})});
requestAnimationFrame(frame);
