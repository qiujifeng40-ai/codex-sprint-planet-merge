import {TAU,hue,halo,shine,dot,oval,path,linear,radial,planet,rand} from './planets.js';
import {box,warningLine,twinkle} from './space.js';
import {label} from './ui-art.js';
import {radii,limit,spawnY,clamp} from './physics.js';

const rng=rand(3019);
const dust=Array.from({length:48},()=>({x:rng()*350+20,y:rng()*405,s:rng()*3+.9,v:rng()*9+1}));
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
export class Effects {
  constructor() {
    this.list=[]; this.shake=0; this.strength=0; this.banner=null; this.celebration=null;
  }
  add(data) {
    if(this.list.length>450) this.list.shift();
    this.list.push({...data,age:0});
  }
  burst(x,y,l,scale=1) {
    const color=hue[Math.min(10,l)];
    this.add({type:'ring',x,y,r:42+scale*37,color,duration:.58});
    for(let i=0;i<24*scale;i++) {
      const a=rng()*TAU,v=(64+rng()*175)*Math.sqrt(scale);
      this.add({type:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-52,
        duration:.38+rng()*.53,r:rng()*5+2,star:i%3===0,color:[color,'#ffffbd','#fff',color,'#95fbff'][i%5]});
    }
  }
  beam(b,color,delay=0) {
    this.add({type:'beam',x:b.x,y:b.y,color,duration:.44+delay,delay});
  }
  tremor(size,duration) {
    this.shake=this.shakeTime=duration;this.strength=size;
  }
  event(type,b) {
    if(type==='merge') {
      const {x,y,level,points,combo}=b;
      this.burst(x,y,level,Math.min(2,.9+combo*.24));
      // Simultaneous chain reactions can share the same origin. Group close awards.
      const sx=clamp(x,64,326), sy=y-(radii[level]||72)-15;
      let total=points;
      for(let i=this.list.length-1;i>=0;i--) {
        const p=this.list[i];
        if(p.type==='score' && Math.abs(p.x-sx)<95 && Math.abs(p.y-64*p.age/p.duration-sy)<38) {
          total+=p.points;
          this.list.splice(i,1);
        }
      }
      this.add({type:'score',points:total,x:sx,y:sy,duration:1.02});
      if(combo>1) {
        this.banner={age:0,combo};
        this.tremor(Math.min(5,1.6+combo*.7),.26);
      }
      if(level>=10) this.bigBang(level>10);
    }
    if(type==='evolve'||type==='laser') {
      this.beam(b,type==='laser'?'#ff4989':'#59ffec');
      this.burst(b.x,b.y,type==='laser'?3:5,1.38);
      this.tremor(2,.22);
      if(type==='evolve' && b.level===10) this.bigBang(false);
    }
    if(type==='shake') this.tremor(8,.6);
    if(type==='revive') {
      b.forEach((p,i)=>{this.beam(p,'#ffe184',i*.065);this.burst(p.x,p.y,4,1.26);});
      this.tremor(3,.45);
    }
  }
  bigBang(nova) {
    this.celebration={nova,age:0};
    this.tremor(6,.56);
    for(let i=0;i<6;i++) this.burst(32+rng()*323,245+rng()*392,i%2?10:4,1.4);
  }
  update(dt,scene) {
    if(this.shake>0 && !reduced) {
      this.shake-=dt;
      const r=Math.max(0,this.shake/this.shakeTime)*this.strength;
      scene.style.transform=r?'translate('+(Math.sin(this.shake*96)*r)+'px,'+(Math.cos(this.shake*75)*r*.64)+'px)':'';
    }
    if(this.banner && (this.banner.age+=dt)>1.12) this.banner=null;
    if(this.celebration && (this.celebration.age+=dt)>2.15) this.celebration=null;
    let n=0;
    for(const p of this.list) {
      p.age+=dt;
      if(p.age<p.duration) this.list[n++]=p;
    }
    this.list.length=n;
  }
  draw(c,h) {
    for(const p of this.list) {
      const u=p.age/p.duration, t=p.age;
      c.globalAlpha=Math.min(1,(1-u)*2);
      switch(p.type) {
        case 'ring': {
          const r=p.r*(1-(1-u)**3);
          c.globalAlpha=(1-u)**1.6;
          dot(c,p.x,p.y,r,radial(c,p.x,p.y,r,'#fffff488',[.43,p.color+'0d'],p.color+'93'),p.color,3*(1-u));
          dot(c,p.x,p.y,r*.88,null,'#fffedb',2*(1-u));
          break;
        }
        case 'spark': {
          const x=p.x+p.vx*t,y=p.y+p.vy*t+143*t*t,r=p.r*(1-u);
          if(p.star) shine(c,x,y,r*1.6,p.color);
          else dot(c,x,y,r*.48,p.color);
          break;
        }
        case 'score': {
          const y=p.y-64*u;
          c.save(); c.translate(p.x,y);c.scale(1+.16*Math.sin(u*6),1+.16*Math.sin(u*6));
          number(c,'+'+p.points,0,0,23,'#fffdb5');
          c.restore();
          break;
        }
        case 'beam': {
          if(t<p.delay) break;
          const w=31*(1-u)**2+1;
          const g=linear(c,p.x-w,0,p.x+w,0,p.color+'00',p.color,'#fff',p.color,p.color+'00');
          c.fillStyle=g;c.fillRect(p.x-w,191,2*w,p.y-191);
          c.fillStyle='#fff';c.fillRect(p.x-w*.11,191,w*.22,p.y-191);
          shine(c,p.x,p.y,w*2.4,'#fff');
          break;
        }
      }
    }
    c.globalAlpha=1;
    if(this.banner) {
      const {age,combo}=this.banner;
      const scale=1+.22*Math.sin(age*14)*Math.exp(-6*age);
      c.save();c.translate(195,limit+(h-844)*.16+87-26*age);c.rotate(-.075);
      c.scale(scale,scale);c.transform(1,0,-.11,1,0,0);
      c.globalAlpha=Math.min(1,(1.12-age)*4);
      halo(c,0,0,102,'#ff8646',.36);
      for(const side of [-1,1]) {
        shine(c,side*115,7,10,'#ffe54c');shine(c,side*102,-19,5,'white');
      }
      number(c,'COMBO ×'+combo+'!',0,0,32,linear(c,0,-16,0,16,'#fff','#fffba9','#ffa820'),true);
      c.restore();
    }
  }
  festival(c,h) {
    if(!this.celebration) return;
    const {age,nova}=this.celebration;
    c.clearRect(0,0,390,h);c.save();c.translate(195,h*.46);
    c.globalAlpha=Math.min(1,(2.15-age)*2);
    c.save();c.rotate(age*.45);
    for(let i=0;i<32;i++){
      c.rotate(TAU/32);
      path(c,'M0 0L-21 -500H21Z',linear(c,0,-480,0,-60,'#d6b9ff00',i%2?'#ffcc5561':'#ef72ff83'));
    }
    c.restore();
    const radius=age*290+1;
    dot(c,0,0,radius,radial(c,0,0,radius,'#eb86ff00','#c386ff45','#ffffab94'),'#fff1ff',4);
    halo(c,0,0,204,'#8125d0',.94);
    label(c,nova?'超新星湮灭！':'宇宙大爆炸！',0,-7,35,'#ffed90',1000,'#4a176f',7);
    label(c,nova?'双黑洞碰撞':'终极黑洞诞生',0,36,18,'#fff',800,'#361063',4);
    c.globalAlpha=Math.max(0,.78-age*2.45);c.fillStyle='white';c.fillRect(-200,-h,400,2*h);c.restore();
  }
}
function number(c,txt,x,y,size,fill,combo=false) {
  c.font='1000 '+size+'px "Arial Black",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.lineWidth=combo?9:5;c.strokeStyle='#4a196b';c.strokeText(txt,x,y+2);
  if(combo) {c.lineWidth=5;c.strokeStyle='#ef5b43';c.strokeText(txt,x,y);}
  c.fillStyle=fill;c.fillText(txt,x,y);
}
function guide(c,x,y,r,landing,t,active) {
  const end=landing-r;
  c.save();c.globalAlpha=active?1:.85;
  c.lineCap='round';
  if(end>y+r+20) {
    const g=linear(c,x-6,0,x+6,0,'#96faff00','#93eaff44','#96faff00');
    c.fillStyle=g;c.fillRect(x-6,y+r,12,end-y-r);
    c.setLineDash([5,8]);c.lineDashOffset=-t*25;
    c.beginPath();c.moveTo(x,y+r+16);c.lineTo(x,end);
    c.strokeStyle='#c7ffff';c.lineWidth=1.65;c.stroke();c.setLineDash([]);
    path(c,'M'+(x-5)+' '+(y+r+6)+'l5 5 5 -5',null,'#deffff',2.3);
  }
  if(landing>y+r*2+14) {
    c.setLineDash([5,4]);c.lineDashOffset=-t*13;
    dot(c,x,landing,r-.7,'#86e7ff19','#bbf8ff9c',1.35);
    c.setLineDash([]);
    oval(c,x,landing+r-.7,r*.94,3.8,'#8eedff49','#c9fcffa0',1.25);
    shine(c,x,landing+r-1,5,'#f0ffff',2);
  }
  c.restore();
}
export function boardArt(c,h,world,time,current,x,cool,mode,aiming,target,fx) {
  c.clearRect(0,183,390,h-289);
  c.save(); c.lineCap=c.lineJoin='round';
  for(const s of dust) {
    c.globalAlpha=.5+.36*Math.sin(time*1.4+s.x*5);
    const y=283+(s.y+time*s.v)%(world.floor-284);
    shine(c,s.x+Math.sin(s.y+time*.19)*5,y,s.s,'#d1faff');
  }
  c.globalAlpha=1;
  warningLine(c,world.danger,time);
  const r=radii[current], y=spawnY+(aiming?0:Math.sin(time*2.74)*2);
  if(!world.over&&!mode&&!cool) {
    guide(c,x,y,r,world.landing(x,r),time,aiming);
    for(let i of [-1,1]) {
      const u=x+i*(r+11+2*Math.sin(time*3));
      if(u>28&&u<362)
        path(c,'M'+u+' '+(y-4)+'l'+i*4+' 4 '+(-i*4)+' 4',null,'#cef8ffcc',2);
    }
  }
  for(const b of world.balls) {
    if(b.y+b.r>world.floor-6)
      oval(c,b.x,world.floor-1,b.r*.78,3,'#10083498');
    const hit=1-b.hit;
    const squash=Math.sin(hit*Math.PI*2.4)*b.hit*Math.min(.27,b.impact/2950);
    const grow=b.born?1-.37*b.born**3+.14*Math.sin(b.born*6.28)*b.born:1;
    const blink=(time+b.id*2.131)%4.31<.125;
    const mood=b.born>.24?3:b.hit>.64||b.vy>320?2:blink?1:0;
    planet(c,b.level,b.x,b.y,b.r*grow,time,{angle:b.angle,mood,squash,axis:b.hitAngle});
    if(mode && (mode!=='evolve'||b.level!==10)) {
      const color=mode==='laser'?'#ff71ae':'#86ffee';
      c.setLineDash([6,5]);c.lineDashOffset=-time*32;
      dot(c,b.x,b.y,b.r+2,null,color,target===b?3:1.5);c.setLineDash([]);
      if(target===b) {
        dot(c,b.x,b.y,b.r+4,'#ffffff40','#fff',1);
        shine(c,b.x,b.y,9,'white');
      }
    }
  }
  if(!world.over&&!mode&&cool<.17) {
    const scale=clamp(1-cool/.17,.01,1);
    const blink=time%4.7<.135;
    c.save();c.globalAlpha=scale;
    halo(c,x,y,r*1.76,hue[current],.42);
    planet(c,current,x,y,r*scale,time,{angle:Math.sin(time*1.8)*.057,mood:aiming?3:blink?1:0});
    if(!cool) {
      twinkle(c,x+.91*r,y-.67*r,4+1.3*Math.sin(time*3),'#fffbda');
      shine(c,x-.92*r,y+.68*r,3.8,'#fffce0');
    }
    c.restore();
  }
  fx.draw(c,h);
  if(world.danger>0&&!world.over) {
    box(c,141,limit+9,108,32,16,'#871953ec','#ff99b1',1.6);
    label(c,'超出警戒线  '+Math.ceil(3-world.danger),195,limit+24,14,'#fff');
  }
  c.restore();
}
