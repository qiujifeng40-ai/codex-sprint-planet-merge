// All art is drawn locally. Cache static paint, animate the individual layers.
export const TAU=Math.PI*2;
export const hue=['#ffbb91','#ffefc7','#79deff','#ff846e','#ffd461','#52ffdb','#669fff','#ffcf80','#ffac86','#ffac19','#d977ff'];
const palette=[
  ['#ffe4b6','#cf977c','#8e5d59','#47294e','#fff1c2'],
  ['#fffffa','#fff5d4','#cfbfd0','#796da6','#ffffd8'],
  ['#f3ffff','#a3e8ff','#588bd9','#39419f','#bcffff'],
  ['#ffcf82','#ff7555','#ed3b51','#911f54','#ffb18b'],
  ['#fff796','#ffc94d','#fc8924','#c03d29','#fff9a3'],
  ['#8dffff','#27bfed','#1765d9','#353ab0','#a2fff5'],
  ['#91faff','#359efa','#284ad6','#251279','#82eaff'],
  ['#fffbc7','#ffdc7f','#df873e','#ae4e5e','#fff3ac'],
  ['#fff1c1','#f4b98a','#d87657','#863451','#fff2be'],
  ['#ffffb0','#ffdf35','#ff8b09','#f04222','#fff985'],
  ['#623997','#1f103f','#0b041b','#050110','#e4a4ff']
];
export function rand(seed) {
  return () => ((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
}
export function surface(w,h,d=1) {
  const c=document.createElement('canvas');
  c.width=Math.round(w*d); c.height=Math.round(h*d);
  const ctx=c.getContext('2d');
  ctx.scale(c.width/w,c.height/h);
  return ctx;
}
export function gradient(g,colors) {
  colors.forEach((a,i)=>Array.isArray(a)?g.addColorStop(...a):g.addColorStop(i/(colors.length-1),a));
  return g;
}
export const linear=(c,x,y,u,v,...a)=>gradient(c.createLinearGradient(x,y,u,v),a);
export const radial=(c,x,y,r,...a)=>gradient(c.createRadialGradient(x,y,0,x,y,r),a);
export function path(c,d,fill,stroke,width=1) {
  const p=typeof d==='string'?new Path2D(d):d;
  if(fill) { c.fillStyle=fill; c.fill(p); }
  if(stroke) { c.lineWidth=width; c.strokeStyle=stroke; c.stroke(p); }
}
export function oval(c,x,y,rx,ry,fill,stroke,width=1,tilt=0) {
  c.beginPath(); c.ellipse(x,y,rx,ry,tilt,0,TAU);
  if(fill) { c.fillStyle=fill; c.fill(); }
  if(stroke) { c.strokeStyle=stroke; c.lineWidth=width; c.stroke(); }
}
export const dot=(c,x,y,r,f,s,w)=>oval(c,x,y,r,r,f,s,w);
export function shine(c,x,y,r,color,ratio=.78) {
  c.beginPath();
  c.moveTo(x,y-r);
  for(let i=0;i<4;i++) {
    const a=(i-1)*TAU/4, b=a+TAU/4;
    c.bezierCurveTo(x+Math.cos(a)*r*.23*ratio,y+Math.sin(a)*r*.23,
      x+Math.cos(b)*r*.23*ratio,y+Math.sin(b)*r*.23,x+Math.cos(b)*r*ratio,y+Math.sin(b)*r);
  }
  c.fillStyle=color; c.fill();
}
export function halo(c,x,y,r,color,alpha=1) {
  c.save(); c.globalAlpha*=alpha;
  dot(c,x,y,r,radial(c,x,y,r,color,color+'00'));
  c.restore();
}
function band(c,y,h,color,slant=0,curve=12) {
  c.beginPath();
  c.moveTo(-120,y-slant);
  c.bezierCurveTo(-50,y-slant+curve,22,y+curve,120,y+slant);
  c.lineTo(120,y+h+slant);
  c.bezierCurveTo(38,y+h+curve,-50,y+h-slant+curve,-120,y+h-slant);
  c.closePath(); c.fillStyle=color;c.fill();
}
function crater(c,x,y,r,moon=false) {
  c.save(); c.translate(x,y); c.rotate(Math.atan2(y,x));
  const w=r*Math.sqrt(1-Math.min(.82,(x*x+y*y)/10400));
  oval(c,1,2,w+1,r+1,moon?'#fff8df':'#ffe4bb8c');
  oval(c,0,0,w,r,moon?'#bbaec05e':linear(c,0,-r,0,r,'#693f45ab','#b5766391'),moon?'#b6a5b456':'#7a574e57',1.5);
  c.restore();
}
function rocks(c,l) {
  const spots=[[56,-47,17],[76,-22,6],[30,-71,8],[-65,41,9],[-40,63,16],[-11,79,6],[-79,-4,12],[63,56,17],[-27,-71,7]];
  for(const [x,y,r] of spots) crater(c,x,y,r*(l===1?1.15:1),l===1);
  if(l===1) {
    path(c,'M-87 -37Q-47 -57 -39 -34T-9 -39Q1 -49 17 -44Q35 -24 22 -17T-32 -7T-87 -37','#b4a6ba35');
    shine(c,34,-54,10,'#ffffff');
  }
}
function earth(c) {
  const land=linear(c,0,-97,0,80,'#e8ff88','#69ee92','#25bd88','#189379');
  const chunks=[
    'M-95 -15L-84 -52L-61 -77Q-42 -93 -9 -92L-10 -83L1 -78L-7 -68L-24 -65L-28 -54L-43 -51L-54 -32L-45 -26L-50 -20L-67 -26L-69 -16L-56 -6L-42 -5L-32 6L-24 10L-27 16L-39 12L-58 -1L-76 -5Z',
    'M-48 15L-30 9L-13 15L-8 25L11 31L8 40L-2 45L-5 57L-19 62L-26 81L-35 81L-39 57L-49 48L-57 31Z',
    'M101 -53L68 -78L49 -81L42 -70L26 -68L20 -55L34 -51L26 -44L30 -37L17 -31L22 -22L41 -26L54 -17L47 -10L35 -14L26 -5L33 9L46 14L57 9L65 23L75 13L71 -2L89 -19L100 -21Z',
    'M50 52L66 39L75 42L81 53L65 68L53 64L44 68L42 59Z','M-6 -86L13 -90L24 -86L14 -71L-2 -74Z'];
  for(const d of chunks) {
    path(c,d,land,'#bfff9a',1.5);
  }
  c.rotate(-.16);
  for(const [x,y,w] of [[24,-57,62],[-42,-26,46],[-52,55,51],[39,37,28],[3,79,73],[75,2,32]]) {
    oval(c,x,y,w/2,2.9,'#ffffffab');
    oval(c,x-7,y-3,w*.24,3.2,'#f5ffffa4');
  }
}
function texture(c,l) {
  const rng=rand(300+l);
  c.save();
  if(l===0||l===1) rocks(c,l);
  if(l===2) {
    c.rotate(-.48);
    for(let i=0;i<19;i++) band(c,rng()*190-115,1+rng()*7,i%3?'#ffffff39':'#5991c74a',0,29);
    for(const [x,y,r] of [[50,-34,12],[72,-16,6],[-70,9,8],[28,68,9],[-33,-69,7]]) shine(c,x,y,r,'#f2ffffd4');
  }
  if(l===3) {
    c.rotate(-.21);
    band(c,-59,13,'#ffdc8052',0,16);
    band(c,-36,9,'#ffb76873',0,-5);
    band(c,21,16,'#ab21362b',-4,16);
    path(c,'M-100 43 Q-70 27 -17 46 T106 31L95 45Q38 77 -20 53T-104 60Z','#ffba735b');
    for(const [x,y,r] of [[64,-45,12],[54,-28,6],[-53,38,9],[-66,23,5],[39,67,8]]) {
      oval(c,x,y,r,r*.75,'#9125414f');
    }
  }
  if(l===4||l===7||l===8) {
    c.rotate(l===4?-.32:l===7?-.24:.115);
    const colors=l===8?['#ac483b91','#fff3cebe','#ffe7ad9b','#bd5832a1','#fff7d9d0']:['#fffbc887','#ff8c3044','#fffbbbaf','#ff90434d','#fff5a958'];
    for(let i=0,y=-125;y<103;i++) {
      const h=2+rng()*(l===8?14:9);
      const curve=l===4?Math.sin(i*.4)*26+9:13;
      band(c,y,h,colors[i%5],l===4?Math.sin(i)*10:0,curve);
      y+=h+rng()*7;
    }
    if(l===8) {
      for(let i=0;i<9;i++) oval(c,48,38,32-2.55*i,16-i*1.19,['#fff1ce','#df7947','#ffc089','#cf4b32','#e56845'][i%5],null,1,-.17);
    }
  }
  if(l===5) earth(c);
  if(l===6) {
    c.rotate(.24);
    for(let i=0;i<36;i++) band(c,rng()*211-114,1+rng()*4,i%5?'#8df5ff30':'#4d339c4d',0,16);
    oval(c,-47,47,27,8,'#30248896');
    path(c,'M-84 47Q-45 27 -25 49 Q-39 40 -64 49T-84 47','#b7ffffb0');
    path(c,'M-12 -40Q14 -54 86 -42Q32 -42 14 -38Z','#c4ffffa8');
  }
  if(l===9) {
    for(let i=0;i<175;i++) {
      const x=rng()*200-100,y=rng()*200-100;
      oval(c,x,y,rng()*9,1+rng()*4,i%3?'#fff68a67':'#ff76183a',null,1,rng()*6);
    }
  }
  if(l===10) {
    dot(c,0,0,98,radial(c,0,0,98,'#050114',[.71,'#0c0323'],[.9,'#4c167a'],'#ffd8af'));
  }
  for(let i=0;i<45;i++) {
    const x=rng()*196-98,y=rng()*196-98;
    if(Math.abs(y)>35||Math.abs(x)>63) dot(c,x,y,.6+rng()*1.7,'#ffffff59');
  }
  c.restore();
}
function paint(l,d) {
  const c=surface(206,206,d); c.translate(103,103);
  const [light,mid,base,dark,rim]=palette[l];
  c.save();
  dot(c,0,0,99,radial(c,-29,-40,145,light,[.46,mid],[.8,base],dark));
  c.clip();
  texture(c,l);
  dot(c,0,0,100,radial(c,-11,-21,118,'#ffffff00',[.55,'#00000000'],[.92,dark+'91'],dark+'b0'));
  dot(c,0,0,100,radial(c,0,0,100,'#ffffff00',[.78,'#ffffff00'],[.93,rim+'35'],rim+'c7'));
  c.restore();
  dot(c,0,0,98,null,linear(c,0,-100,0,100,'#ffffff',rim+'88',rim),3.1);
  return c.canvas;
}
function glass(d) {
  const c=surface(206,206,d); c.translate(103,103);
  c.lineCap='round';
  oval(c,-15,-53,66,35,linear(c,-26,-88,-20,-31,'#ffffff99','#ffffff00'),null,1,-.31);
  path(c,'M-81 -29 Q-72 -58 -42 -72',null,'#ffffffc9',9.5);
  oval(c,-54,-58,15,7.6,'#ffffffeb',null,1,-.67);
  oval(c,-26,-79,7,4.1,'#ffffffea',null,1,-.25);
  dot(c,-77,-13,3,'#ffffffb0');
  path(c,'M-42 80Q19 107 70 53Q29 83 -42 80Z','#ffffff62');
  path(c,'M64 55Q80 39 83 22',null,'#fffbe3b5',4.5);
  dot(c,58,62,3,'#ffffffad');
  return c.canvas;
}
const bodies=[], faces=new Map(), glows=[], reflections=[];
function face(l,mood,d) {
  const key=l*10+mood;
  if(faces.has(key)) return faces.get(key);
  const c=surface(160,112,d); c.translate(80,48);
  c.lineCap=c.lineJoin='round';
  const dark=l===10?'#fff5cc':l===6?'#101345':'#321936';
  const wide=l===0?1.12:l>=7?.89:1;
  c.scale(wide,wide);
  for(const i of [-1,1]) {
    c.save();c.scale(i,1);
    oval(c,50,23,18,10,l===3?'#ff3e5ba9':'#ff728e98');
    for(let j=-1;j<=1;j++)
      path(c,'M'+(j*7+51)+' 20l-3 5',null,'#ffced3bb',2.8);
    if(mood===1) {
      path(c,'M24 7Q34 11 45 6',null,dark,6.5);
    } else if(mood===3||(!mood && l===1)) {
      path(c,'M23 9Q34 -10 45 8',null,dark,7.5);
    } else if(!mood && l===3 && i===1) {
      path(c,'M43 -3L26 5L44 11',null,dark,7.8);
    } else {
      if(l===3 || l===8) path(c,'M27 -15L40 -20',null,dark,4.5);
      oval(c,34,4,mood===2?11.8:10.2,mood===2?17:14.7,dark);
      dot(c,34-3*i,-1,4.1,l===10?'#562980':'white');
      dot(c,34+3*i,10,2.1,l===10?'#562980':'#aa9abe');
    }
    c.restore();
  }
  if(mood===2 || (!mood && l===0)) oval(c,0,22,7,8,dark);
  else if(mood===3 || l===3 || l===5 || l===9) {
    path(c,'M-13 16Q0 20 13 16Q12 35 0 35T-13 16',dark,dark,4);
    path(c,'M-8 29Q-1 22 8 29Q1 37 -8 29','#ff8798');
  } else if(l===4 || l===7 || l===10)
    path(c,'M-15 17Q-8 30 0 18Q8 30 15 17',null,dark,5.7);
  else path(c,'M-12 16 Q0 32 12 16',null,dark,6);
  faces.set(key,c.canvas); return c.canvas;
}
function ring(c,l,t,front) {
  c.save(); c.rotate(l===7?-.29:-.2);
  const start=front?0:Math.PI,end=start+Math.PI;
  const hole=l===10;
  const g=hole?linear(c,-155,0,155,0,'#cd57ff','#ffd59d','#fff8bd','#ff82f7','#995fff'):
    linear(c,-158,0,158,0,'#fffbd5','#ffd163','#fff5c9','#f7aa5a','#fffce0');
  c.globalAlpha*=.85;
  function arc(rx,w,color,a=start,b=end) {
    c.beginPath(); c.ellipse(0,0,rx,rx*(hole?.245:.305),0,a,b);
    c.strokeStyle=color; c.lineWidth=w; c.stroke();
  }
  if(hole) {
    arc(129,42,'#d35aff44');arc(133,27,'#ff82ea6b');
    arc(128,16,g);arc(132,5,'#fffce5');arc(158,3,g);
    c.beginPath(); c.rect(-180,front?0:-80,360,80); c.clip();
    for(let i=0;i<10;i++) {
      const a=t*(2+i%4)+i*2.74;
      arc(121+i*4,2.6,i%2?'white':'#ffc949',a,a+.72);
    }
  } else {
    arc(127,22,'#ffab5d77');arc(127,14,g);arc(149,6,g);
    arc(134,2,'#fffbe6');arc(158,1.8,'#fff6bdd9');
    if(front) shine(c,-111,29,11,'white');
  }
  c.restore();
}
function corona(c,t) {
  c.save();c.rotate(t*.14);
  for(let i=0;i<30;i++){
    c.rotate(TAU/30);
    const h=117+8*Math.sin(i*25.31+t*2.7);
    path(c,'M-16 -92 Q-5 -110 -6 -'+h+' Q9 -109 14 -90',linear(c,0,-h,0,-90,'#fff8a474','#ffaf21ee'));
    if(i%7===0) oval(c,0,-99,15,18+4*Math.sin(t*3+i),null,'#ffd459a1',3);
  }
  c.restore();
}
export function planet(c,l,x,y,r,t=0,options={}) {
  const {angle=0, mood=0, squash=0, axis=0, glow=1}=options;
  const d=l>=7?1.8:1.25;
  if(!bodies[l]) bodies[l]=paint(l,d);
  if(!reflections[d]) reflections[d]=glass(d);
  if(!glows[l]) {
    const g=surface(192,192);
    dot(g,96,96,96,radial(g,96,96,96,hue[l],[.58,hue[l]+'bc'],hue[l]+'00'));
    glows[l]=g.canvas;
  }
  c.save(); c.translate(x,y); c.scale(r/100,r/100);
  if(glow) {
    c.save();c.globalAlpha*=glow*(l>=9?.78:.55);
    const v=l===9?192+11*Math.sin(3*t):l===10?182:146;
    c.drawImage(glows[l],-v,-v,v*2,v*2);c.restore();
  }
  if(squash) {c.rotate(axis); c.scale(1+squash,1/(1+squash)); c.rotate(-axis);}
  if(l===9) corona(c,t);
  if(l===10) {
    for(let i=0;i<2;i++) {
      const u=(t*.58+i*.5)%1;
      dot(c,0,0,108+u*58,null,'rgba(242,167,255,'+(.6-.6*u)+')',1.5);
    }
  }
  if(l===7 || l===10) ring(c,l,t,false);
  c.save();c.rotate(angle);
  c.drawImage(bodies[l],-103,-103,206,206);
  c.drawImage(face(l,mood,d),-80,l===7||l===10?-58:-46,160,112);
  c.restore();
  if(l!==10) c.drawImage(reflections[d],-103,-103,206,206);
  if(l===7 || l===10) ring(c,l,t,true);
  c.restore();
}
