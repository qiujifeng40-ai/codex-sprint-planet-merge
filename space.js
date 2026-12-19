import {TAU,rand,linear,radial,path,dot,oval,shine,halo,surface} from './planets.js';
import {top,limit} from './physics.js';

export function box(c,x,y,w,h,r,fill,stroke,width=1) {
  const p=new Path2D();
  p.roundRect(x,y,w,h,r);path(c,p,fill,stroke,width);
  return p;
}
function nebula(c,h,random) {
  // A tilted, turbulent band of emission clouds with many octaves of stardust.
  const grid=Float32Array.from({length:65536},random);
  function noise(x,y) {
    const ix=Math.floor(x),iy=Math.floor(y);
    let u=x-ix, v=y-iy;
    u=u*u*(3-2*u);v=v*v*(3-2*v);
    const i=ix+256*iy;
    return (grid[i&65535]*(1-u)+grid[(i+1)&65535]*u)*(1-v)
      +(grid[(i+256)&65535]*(1-u)+grid[(i+257)&65535]*u)*v;
  }
  const g=surface(390,h,1.25), {width:w,height:k}=g.canvas, pixels=g.createImageData(w,k);
  for(let j=0;j<k;j++) {
    for(let i=0;i<w;i++) {
      let x=i/w,y=j/k;
      const p=x*4.2,q=y*7.9;
      let n=0,s=1,weight=.5;
      for(let m=0;m<7;m++,s*=2.15,weight*=.56) n+=weight*noise(p*s,q*s);
      const cloud=Math.pow(n,2.55),waviness=noise(p*.42,q*.8)-.5;
      const z=y-.7+.25*x+.13*waviness+.08*(n-.5);
      const z2=y-.14-.08*x+.16*waviness;
      const mist=Math.exp(-z*z*34)*.38+Math.exp(-z*z*180)*.9+Math.exp(-z2*z2*95)*.57+.085;
      const hue=noise(p*.85+8,q*.84);
      const a=cloud*mist*(.6+Math.abs(x-.5)*1.48);
      const pink=hue**2*1.5;
      const b=4*(j*w+i);
      pixels.data[b]=Math.min(251,8+a*(82+pink*226));
      pixels.data[b+1]=Math.min(236,8+a*88);
      pixels.data[b+2]=Math.min(255,44+a*(393-pink*43));
      pixels.data[b+3]=255;
    }
  }
  g.putImageData(pixels,0,0);
  c.save(); c.globalCompositeOperation='screen'; c.globalAlpha=1;
  c.drawImage(g.canvas,0,0,390,h);
  c.restore();
}

export function twinkle(c,x,y,size,color) {
  halo(c,x,y,size*2.5,color,.46);
  shine(c,x,y,size,color);
  dot(c,x,y,size*.19,'white');
}
function distantWorld(c,x,y,r,tilt,colors,ring=false) {
  c.save(); c.translate(x,y);c.scale(r,r);c.rotate(tilt);
  halo(c,0,0,1.36,colors[0],.43);
  function rings(start) {
    for(const [radius,line,opacity] of [[1.42,.13,.3],[1.49,.04,.58],[1.65,.022,.68],[1.32,.04,.66],[1.76,.008,.78]]) {
      c.beginPath(); c.ellipse(0,0,radius,radius*.218,0,start,start+Math.PI);
      c.strokeStyle='rgba(221,203,255,'+opacity+')';c.lineWidth=line;c.stroke();
    }
  }
  if(ring) rings(Math.PI);
  c.save();
  dot(c,0,0,1,radial(c,.61,-.92,1.89,...colors));
  c.clip();
  for(let i=0;i<19;i++) {
    const y=-1+i*.11;
    c.beginPath(); c.moveTo(-1,y); c.quadraticCurveTo(.3,y+.4,1,y-.05);
    c.strokeStyle=i%3===0?'#12105221':'#ffd1ff0f';c.lineWidth=.03+(i%5)*.017;c.stroke();
  }
  dot(c,-.18,.26,1.14,radial(c,-.53,.72,1.44,'#21114eab','#100a4b80','#30166600'));
  c.restore();
  dot(c,0,0,.995,null,linear(c,.43,-1,-.32,.62,'#ffffffeb','#ffddff71','#e397ff08'),.016);
  if(ring) {
    rings(0);
    twinkle(c,1.43,.095,.079,'#fff2fc');
  }
  c.restore();
}
function comet(c,x,y,length,angle,color) {
  c.save();c.translate(x,y);c.rotate(angle);
  c.beginPath();c.moveTo(0,1);c.lineTo(length,0);c.lineTo(0,-1);
  c.fillStyle=linear(c,0,0,length,0,color,color+'00');c.fill();
  halo(c,0,0,9,color,.49);dot(c,0,0,1.45,'#fffceb');
  c.restore();
}
function constellation(c,coords) {
  c.beginPath();
  for(const [x,y] of coords) c.lineTo(x,y);
  c.lineWidth=.7;c.strokeStyle='#a5c8ff55';c.stroke();
  for(const [x,y] of coords) {
    halo(c,x,y,6,'#c3edff',.5);
    dot(c,x,y,1.35,'#d4eaff');
  }
}
export function sky(c,h) {
  const random=rand(1083);
  c.fillStyle=linear(c,0,0,0,h,'#130f46','#080b37','#0b0a30','#21114e','#100931');
  c.fillRect(0,0,390,h);
  nebula(c,h,random);
  halo(c,-20,h*.72,245,'#7f29e1',.43);
  halo(c,417,h*.51,215,'#5e3fe7',.33);
  halo(c,321,110,157,'#264ce2',.32);
  c.save();
  c.globalCompositeOperation='screen';
  for(let i=0;i<1960;i++) {
    const x=random()*390,y=random()*h,s=random();
    c.globalAlpha=.17+random()*.7;
    const color=['#97cfff','#fff1ff','#efb5ff','#fff9cf'][i%4];
    dot(c,x,y,.19+s**6*.94,color);
    if(s>.956) halo(c,x,y,4,color,.7);
  }
  for(let j=0;j<320;j++) {
    const x=random()*390,y=h*(.71-x/1510+(random()+random()-1)*.12);
    dot(c,x,y,random()*.63,'#fff5ff');
  }
  c.restore();
  const dy=(h-844)*.47;
  c.save(); c.translate(0,dy);
  c.globalAlpha=.84;
  distantWorld(c,35,394,49,-.36,['#ffe1ff','#c186ff','#6142b8','#24226d'],true);
  c.globalAlpha=.82;
  distantWorld(c,330,527,19,.12,['#adfbff','#649dea','#453db3','#17155d']);
  c.globalAlpha=.75;
  distantWorld(c,91,327,6,-.48,['#ffedee','#ff92a2','#a44295','#693585']);
  c.globalAlpha=.9;
  constellation(c,[[238,359],[264,338],[297,348],[329,314],[348,316]]);
  constellation(c,[[41,529],[71,552],[65,573],[88,585],[124,569]]);
  comet(c,268,434,92,-.54,'#ffe5f1');
  comet(c,295,443,56,-.54,'#cecdff');
  comet(c,95,474,57,-.57,'#a3ecff');
  comet(c,131,341,47,-.5,'#ffe2ff');
  c.restore();
  comet(c,236,47,63,-.49,'#f8c4ff');
  comet(c,211,31,43,-.49,'#a3deff');
  for(let i=0;i<42;i++) twinkle(c,random()*390,random()*h,1.8+random()**2*4,i%2?'#ffedbc':'#c7e9ff');
  // A curved luminous horizon beneath the chamber.
  const f=h-124;
  c.save();
  const g=radial(c,186,f+484,633,'#1f1657',[.68,'#4830a0'],[.79,'#9f6bff'],[.794,'#ffc1fc'],[.802,'#b879ff9e'],[.854,'#8a52ff38'],'#816fff00');
  c.fillStyle=g; c.fillRect(0,f-150,390,292);
  for(let i=0;i<270;i++) {
    const x=random()*390,y=f-21+(x-186)**2/995+(random()+random()-1)*38;
    dot(c,x,y,random()*1,'#b6b4ff9e');
  }
  c.fillStyle=linear(c,0,f,0,h,'#160c5000','#150d45ac','#100c32ef');
  c.fillRect(0,f,390,h-f);
  c.restore();
}
export function chamber(c,f) {
  const y=top+1,bottom=f+11;
  c.save();
  // Two glass layers and an illuminated base, with a dark clear center.
  c.shadowColor='#768cff'; c.shadowBlur=19;
  box(c,13,y,364,bottom-y,28,null,'#a4a6ff78',3);
  c.shadowBlur=0;
  box(c,13,y,364,bottom-y,28,linear(c,0,y,0,f,'#343b9559','#12154038','#060d3340','#29176d3b'),
    linear(c,0,y,0,bottom,'#c3f2ff','#717cf1','#938bff','#95ecff'),1.45);
  box(c,17,y+4,356,bottom-y-9,24,null,'#cadcfd54',1);
  box(c,21,y+7,348,bottom-y-17,20,null,linear(c,0,y,0,bottom,'#849efd49','#a3d4ff80','#dab3ff75','#dbfeff'),1);
  for(const side of [1,-1]) {
    c.save();
    if(side===-1) {c.translate(390,0); c.scale(-1,1);}
    box(c,14.3,y+25,6.4,bottom-y-51,3,linear(c,14,0,21,0,'#90cfff36','#809eff6b','#3e4dce3f','#8cebff75'));
    for(const [v,length,alpha] of [[y+31,52,.9],[y+134,70,.48],[bottom-145,96,.76]]) {
      c.globalAlpha=alpha;
      box(c,15,v,2.1,length,1,linear(c,0,v,0,v+length,'#ccffff00','#edffff','#e6fcff00'));
    }
    c.globalAlpha=1;
    const a=y;
    const cap=new Path2D('M52 '+(a-1)+'h-13a27 27 0 0 0-27 27v15l7 -7 2 -10q2 -13 15 -16l10 -1Z');
    path(c,cap,linear(c,13,a,36,a+31,'#ffffff','#9fdfff','#5975eb','#ba90ff'),'#d4faff',1);
    path(c,'M15 '+(a+27)+'Q16 '+(a+4)+' 39 '+(a+2),null,'#ecffff',1.8);
    path(c,'M11 '+(f-32)+'l9 8Q20 '+(f-1)+' 40 '+(f+1)+'l24 10H38Q11 '+(f+10)+' 11 '+(f-19)+'Z',
      linear(c,9,f-20,39,f+16,'#6fc9ff','#7996ff','#defdff','#4e81fc'),'#b0f3ff',1);
    twinkle(c,22,a+9,5,'#f8ffff');
    twinkle(c,19,f-9,5,'#ecffff');
    c.restore();
  }
  box(c,47,y,296,4,2,linear(c,47,0,343,0,'#bfcfff08','#d4eeffa0','#f2ffffb3','#d4eeffa0','#bfcfff08'));
  box(c,51,f+2,288,8,4,linear(c,0,f+2,0,f+10,'#cbffff','#56c3ff','#5373f3','#a1beff'));
  oval(c,195,f+2,160,13,radial(c,195,f+2,162,'#a4faff66','#77abff00'));
  box(c,37,f-1,316,3,2,linear(c,37,0,353,0,'#84ffff00','#c1ffff','#ffffff','#c1ffff','#84ffff00'));
  for(const x of [87,143,195,247,303]) twinkle(c,x,f+4,x===195?6:3.4,'#eaffff');
  c.restore();
}
export function warningLine(c,danger,time) {
  const pulse=.5+.5*Math.sin(time*12);
  c.save(); c.translate(0,limit);
  c.globalAlpha=danger?.68+.32*pulse:.7;
  if(danger) {
    c.fillStyle=linear(c,0,-45,0,28,'#ff305500','#ff306f6b','#ff305500');
    c.fillRect(21,-45,348,73);
    c.shadowColor='#ff386c';c.shadowBlur=12;
  }
  c.setLineDash([5,5]);
  path(c,'M35 0H355',null,danger?'#ff5974':'#ff849e',danger?2.5:1.35);
  c.setLineDash([]);
  path(c,'M21 -4L31 0L21 4Z M369 -4L359 0L369 4Z','#ff6889','#ffb3c7',.8);
  c.restore();
}
