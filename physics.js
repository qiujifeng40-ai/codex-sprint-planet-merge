// Distances are in logical canvas pixels. Angles and spins are in radians.
export const names = ['小陨石','月球','水星','火星','金星','地球','海王星','土星','木星','太阳','终极黑洞'];
export const radii = [15,20,24,29,34,40,47,54,62,71,81];
export const reward = [10,30,60,100,160,240,360,540,850,2500,10000];
export const clamp = (n,min,max) => Math.max(min, Math.min(max,n));
export const STEP = 1/60;
const SUB = 6, DT = STEP/SUB, G = 1350;
export const left = 22, right = 368, top = 188, spawnY = 231, limit = 282;

export class World {
  constructor(floor, emit = () => {}, random = Math.random) {
    this.floor = floor;
    this.emit = emit;
    this.random = random;
    this.balls = [];
    this.sequence = 0;
    this.time = 0;
    this.score = this.merges = this.combo = this.longest = this.danger = 0;
    this.lastMerge = -10;
    this.over = this.revived = false;
    this.uses = {shake:2, laser:2, evolve:2};
    this.nextHit = 0;
  }
  add(level, x, y) {
    const r = radii[level];
    const b = {id:++this.sequence, level, r, mass:r*r, x:clamp(x,left+r,right-r), y:Math.min(y,this.floor-r),
      vx:0,vy:0,spin:0,angle:0,age:0,hit:0,hitAngle:0,impact:0,born:0,supported:false,rest:0};
    this.balls.push(b);
    return b;
  }
  remove(b) {
    this.balls.splice(this.balls.indexOf(b),1);
  }
  // Height of the first circular contact along the aiming ray.
  landing(x,r) {
    let y=this.floor-r;
    for(const b of this.balls) {
      const dx=x-b.x, rr=b.r+r;
      if (Math.abs(dx)<rr) y=Math.min(y,b.y-Math.sqrt(rr*rr-dx*dx));
    }
    return y;
  }
  drop(level,x) {
    if(this.over || this.landing(x,radii[level])<spawnY-1) return false;
    const b=this.add(level,x,spawnY);
    b.vy=42;
    b.spin=(this.random()-.5)*.8;
    return true;
  }
  impact(b,speed,angle) {
    if(speed<95 || (b.hit>.75 && b.impact>speed)) return;
    b.hit=1;
    b.hitAngle=angle;
    b.impact=speed;
    if(this.time>=this.nextHit) {
      this.emit('hit', {speed,level:b.level});
      this.nextHit=this.time+.056;
    }
  }
  impulse(x,y,r,force) {
    for (const b of this.balls) {
      const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy);
      if(!d || d>r+b.r+78) continue;
      const p=force*clamp(1-(d-r-b.r)/78,0,1)*Math.min(1,34/b.r);
      b.vx+=p*dx/d;
      b.vy+=p*(dy/d-.43);
      b.spin+=dx/d*1.1;
    }
  }
  merge(a,b) {
    const x=(a.x+b.x)/2, y=(a.y+b.y)/2, level=a.level+1;
    this.remove(a);
    this.remove(b);
    this.merges++;
    this.combo=this.time-this.lastMerge<1.32 ? this.combo+1 : 1;
    this.longest=Math.max(this.combo,this.longest);
    this.lastMerge=this.time;
    const points=reward[a.level]*Math.min(this.combo,8);
    this.score+=points;
    const nova=level===radii.length;
    this.impulse(x,y,nova?148:radii[level],nova?335:126);
    if(!nova) {
      const c=this.add(level,x,y);
      c.born=1;
      c.vx=(a.vx+b.vx)*.21;
      c.vy=-151-Math.min(58,level*7);
      c.spin=clamp((a.spin+b.spin)*.25,-2,2);
    }
    this.emit('merge',{x,y,level,points,combo:this.combo});
  }
  power(type,b) {
    if(this.over || !this.uses[type] || !this.balls.length) return false;
    if(type!=='shake' && (!this.balls.includes(b) || (type==='evolve' && b.level===10))) return false;
    this.uses[type]--;
    if(type==='shake') {
      for(const p of this.balls) {
        p.vx=(this.random()-.5)*660;
        p.vy=-280-this.random()*265;
        p.spin=(this.random()-.5)*11;
        p.rest=0;
      }
    } else if(type==='laser') {
      this.remove(b);
    } else {
      b.r=radii[++b.level];
      b.mass=b.r*b.r;
      b.born=1;
      b.vy=-70;
      this.walls(b);
      this.impulse(b.x,b.y,b.r,65);
    }
    this.emit(type,b);
    return true;
  }
  revive() {
    if(!this.over || this.revived) return false;
    const targets=this.balls.slice().sort((a,b)=>(a.y-a.r)-(b.y-b.r)).slice(0,3);
    for (const b of targets) this.remove(b);
    this.revived=true;
    this.over=false;
    this.danger=0;
    this.lastMerge=-10;
    this.emit('revive',targets);
    return true;
  }
  walls(b) {
    const {r,x,y}=b;
    if(x<left+r || x>right-r) {
      const n=x<left+r?1:-1;
      b.x=clamp(x,left+r,right-r);
      if(b.vx*n<0) {
        this.impact(b,Math.abs(b.vx),Math.PI/2);
        const t=clamp((b.vy-n*b.spin*r)/3,-Math.abs(b.vx)*.17,Math.abs(b.vx)*.17);
        b.vy-=t; b.spin+=2*n*t/r;
        b.vx*=-.37;
      }
    }
    if(y>=this.floor-r) {
      b.y=this.floor-r;
      b.supported=true;
      if(b.vy>0) {
        this.impact(b,b.vy,0);
        const t=clamp((b.vx-b.spin*r)/3,-b.vy*.32,b.vy*.32);
        b.vx-=t; b.spin+=2*t/r;
        b.vy=b.vy>65?-b.vy*.34:0;
      }
    }
    if(b.y<top+r) {
      b.y=top+r;
      if(b.vy<0) b.vy*=-.2;
    }
  }
  contact(a,b) {
    const dx=b.x-a.x,dy=b.y-a.y,rr=a.r+b.r;
    if(Math.abs(dx)>rr || Math.abs(dy)>rr) return false;
    const d2=dx*dx+dy*dy;
    if(d2>rr*rr) return false;
    if(a.level===b.level) {
      this.merge(a,b);
      return true;
    }
    const d=Math.sqrt(d2), nx=d?dx/d:1, ny=d?dy/d:0;
    if(ny>.32) a.supported=true;
    if(ny<-.32) b.supported=true;
    const w=b.mass/(a.mass+b.mass), m=1-w;
    const depth=Math.max(0,rr-d-.005)*.92;
    a.x-=nx*depth*w; a.y-=ny*depth*w;
    b.x+=nx*depth*m; b.y+=ny*depth*m;
    const vx=b.vx-a.vx,vy=b.vy-a.vy;
    const vn=vx*nx+vy*ny;
    if(vn>=0) return false;
    const j=-vn*(vn < -62 ? 1.32 : 1);
    // Disk inertia I = mr²/2. Tangential slip includes both contact velocities.
    const slip=-vx*ny+vy*nx-a.spin*a.r-b.spin*b.r;
    const t=clamp(-slip/3,-.23*j,.23*j);
    const jx=j*nx-t*ny, jy=j*ny+t*nx;
    a.vx-=jx*w; a.vy-=jy*w;
    b.vx+=jx*m; b.vy+=jy*m;
    a.spin-=2*t*w/a.r; b.spin-=2*t*m/b.r;
    if(vn < -95) {
      const angle=Math.atan2(-nx,ny);
      this.impact(a,-vn,angle);
      this.impact(b,-vn,angle);
    }
    return false;
  }
  solve() {
    const balls=this.balls;
    // Sweep in x. Rebuild immediately after a merge, since the pair is gone.
    for(let pass=0;pass<4;pass++) {
      for(const b of balls) this.walls(b);
      balls.sort(byLeftEdge);
      let changed=false;
      pairs: for(let i=0;i<balls.length-1;i++) {
        const a=balls[i], end=a.x+a.r;
        for(let j=i+1;j<balls.length;j++) {
          const b=balls[j];
          if(b.x-b.r>end) break;
          if(this.contact(a,b)) { changed=true; break pairs; }
        }
      }
      if(changed) pass--;
    }
    for(const b of balls) this.walls(b);
  }
  step() {
    if(this.over) return;
    this.time+=STEP;
    for(const b of this.balls) {
      b.prevX=b.x; b.prevY=b.y;
      b.age+=STEP;
      b.hit=Math.max(0,b.hit-STEP*3.9);
      b.born=Math.max(0,b.born-STEP*3.2);
      b.supported=false;
    }
    for(let i=0;i<SUB;i++) {
      for(const b of this.balls) {
        b.vy=Math.min(1100,b.vy+G*DT);
        b.vx=clamp(b.vx,-740,740);
        b.x+=b.vx*DT;
        b.y+=b.vy*DT;
        b.spin=clamp(b.spin,-13,13);
        b.angle+=b.spin*DT;
      }
      this.solve();
    }
    let warning=false;
    for(const b of this.balls) {
      b.vx*=b.supported?.974:.999;
      b.spin*=b.supported?.965:.998;
      // Prevent subpixel sliding along the floor.
      if(b.supported && Math.abs(b.vx)<.65) { b.vx=0; if(Math.abs(b.spin)<.05) b.spin=0; }
      // A deep stack can carry a non-zero solver impulse at zero net motion.
      // Use resolved motion, with a short tolerance for intermittent contacts.
      const speed=Math.hypot(b.x-b.prevX,b.y-b.prevY)/STEP;
      if(b.y-b.r>=limit || speed>82) b.rest=0;
      else if(speed<36 && b.supported) b.rest=Math.min(.48,b.rest+STEP);
      else b.rest=Math.max(0,b.rest-STEP);
      if(b.rest>.24) warning=true;
    }
    const prev=Math.floor(this.danger);
    this.danger=warning ? this.danger+STEP : 0;
    if(this.danger>=3-1e-8) {
      this.danger=3;
      this.over=true;
      this.emit('over');
    } else if(warning && (this.danger===STEP || Math.floor(this.danger)>prev)) this.emit('warning');
  }
}
function byLeftEdge(a,b) { return a.x-a.r-b.x+b.r; }
