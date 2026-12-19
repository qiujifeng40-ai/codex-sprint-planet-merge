import {TAU,linear,radial,path,dot,oval,shine,halo,planet} from './planets.js';
import {box,twinkle} from './space.js';

const font='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif';
export function label(c,txt,x,y,size,color='#fff',weight=800,outline='',line=3) {
  c.font=weight+' '+size+'px '+font;
  c.textAlign='center'; c.textBaseline='middle'; c.lineJoin='round';
  if(outline) {c.lineWidth=line;c.strokeStyle=outline;c.strokeText(txt,x,y);}
  c.fillStyle=color;c.fillText(txt,x,y);
}
function star(c,x,y,r,rotate=0) {
  c.save(); c.translate(x,y); c.rotate(rotate); c.scale(r/20,r/20);
  const s='M-3 -17Q0 -23 3 -17L8 -9L17 -7Q23 -6 18 -1L12 6L13 15Q14 21 8 18L0 14L-9 18Q-14 20 -13 14L-12 6L-18 -1Q-23 -6 -17 -7L-7 -9Z';
  c.translate(0,2);
  path(c,s,'#e77a1e','#843334',2.3);
  c.translate(0,-2);
  path(c,s,linear(c,0,-18,4,18,'#fffaca','#ffdc36','#ffac1b'),'#fff6a2',2);
  path(c,'M0 -16L4 -7L0 1L-13 -3L-5 -5Z','#ffffadb8');
  oval(c,-2,-9,2.5,4,'#fffeed',null,1,.47);
  c.restore();
}
function crown(c,x,y) {
  c.save();c.translate(x,y);
  const g=linear(c,0,-7,0,10,'#fff778','#ffa62d','#ff8025');
  path(c,'M-14 -6L-7 0L0 -10L7 0L14 -6L10 8H-10Z',g,'#fff9ac',1.4);
  box(c,-11,7,22,4,2,g,'#fff9a2',1);
  for(const [u,v] of [[-13.7,-6],[0,-10],[13.7,-6]]) dot(c,u,v,2.3,'#ffd839','#fffbd6',.8);
  path(c,'M0 -3L3 1L0 5L-3 1Z','#fa5677','#ffefc4',.9);
  c.restore();
}
function logo(c) {
  c.save();c.translate(40,35);c.rotate(-.35);
  halo(c,0,0,41,'#804bff',.92);
  oval(c,0,1,31,9,null,'#ffbd48',4.7);
  dot(c,0,0,21,radial(c,-7,-12,34,'#ffe6ff','#bf83ff','#663ee6','#ff93df'),'#f9d8ff',1.3);
  path(c,'M-30 1C-25 14 26 14 31 0',null,'#f68331',6);
  path(c,'M-30 0C-25 12 26 12 31 -1',null,'#ffdc4d',4.4);
  path(c,'M-30 -1C-25 10 26 10 31 -2',null,'#fffda1',1.6);
  oval(c,-8,-13,6,2.4,'#ffffffcc',null,1,-.4);
  dot(c,1,-16,1.5,'#fff');
  for(let i of [-1,1]) {
    oval(c,i*7,-3,2.2,3.1,'#21174c');
    dot(c,i*7-.6,-4,.8,'#fff');
    oval(c,i*11,1,3,1.5,'#ff96cb');
  }
  path(c,'M-2 0Q0 3 2 0',null,'#3b1957',1.5);
  c.restore();
  star(c,57,14,6,.22);
  shine(c,13,20,5,'#fffdb9');
  shine(c,64,51,4,'#ecffff');
  c.save(); c.translate(141,25); c.transform(1,-.018,-.125,1,0,0);
  c.scale(1.09,1);
  label(c,'星际合成',0,2,31,'#5139bf',900,'#100e4b',5.5);
  label(c,'星际合成',0,1,31,'#5139bf',900,'#796cff',3.2);
  const g=linear(c,0,-15,0,14,'#fff','#ffffff','#c9f4ff');
  label(c,'星际合成',0,-1,31,g,900);
  c.restore();
  c.save(); c.translate(141,52); c.transform(1,0,-.09,1,0,0);
  const title='宇宙大爆炸';
  for(let i=0;i<5;i++)label(c,title[i],(i-2)*16,0,12,'#ffe478',900,'#34215c',2.4);
  path(c,'M-64 0L-45 -1V1Z M64 0L45 -1V1Z','#ffcc4b');
  shine(c,-43,0,3,'#fff2b4');shine(c,43,0,3,'#fff2b4');
  c.restore();
  twinkle(c,215,11,5.8,'#fff7ae');
}
function button(c,x,y,kind,muted) {
  c.save();c.translate(x,y);c.lineCap=c.lineJoin='round';
  dot(c,0,2,19,'#110f41');
  dot(c,0,0,18.8,linear(c,0,-19,0,19,'#6769bebb','#353886ed','#262768ee'),
    linear(c,0,-19,0,19,'#c8e6ff','#a295ff80'),1.2);
  dot(c,0,0,16.3,null,'#e4edff23',1);
  if(kind==='sound') {
    path(c,'M-10 -3L-6 -3L-1 -8Q1 -9 1 -7V7Q1 9 -1 8L-6 3H-10Z','#fff');
    path(c,muted?'M5 -3L11 3M11 -3L5 3':'M5 -4Q9 0 5 4 M8 -7Q15 0 8 7',null,'#fff',2.1);
  } else {
    path(c,'M-7 -4A8.5 8.5 0 1 1 -8 3 M-7 -10V-3H-1',null,'white',2.65);
  }
  c.restore();
}
export function header(c,muted,next,unlocked) {
  c.clearRect(0,0,390,187);
  c.imageSmoothingQuality='high';
  c.lineJoin=c.lineCap='round';
  logo(c);
  button(c,307,34,'sound',muted);button(c,356,34,'restart');
  const fill=linear(c,0,67,0,127,'#33337edb','#1e1c59e8','#222264df');
  const rim=linear(c,0,67,0,127,'#ada4ffbe','#7c94f678','#8b86f097');
  box(c,14,68,235,59,17,fill,rim,1.2);
  box(c,257,68,119,59,17,fill,rim,1.2);
  path(c,'M130 80V115',null,'#b8caff42',1);
  star(c,39,97,14,-.18); crown(c,153,97);
  label(c,'得分',87,84,12,'#d6daff',700);
  label(c,'最高分',203,84,12,'#d6daff',700);
  label(c,'下一颗',287,97,13,'#eeeaff',800);
  dot(c,343,97,23,'#0f1141ac','#928cff85',1);
  planet(c,next,343,97,19.7);
  box(c,14,136,362,43,16,linear(c,0,136,0,179,'#19184bcc','#312764b5'),'#a292ec88',1);
  for(let i=0;i<11;i++) {
    const x=30+i*28.7;
    const active=i<=unlocked;
    if(active) {
      halo(c,x,158,18,'#71a5ff',.58);
      box(c,x-5,172,10,1.8,1,'#9ff9ff');
    }
    c.save();
    if(!active) c.globalAlpha=.76;
    planet(c,i,x,157, i===7||i===10 ?9.5:10.7,0,{glow:active?.7:.3});
    c.restore();
    if(i<10 && i!==7 && i!==6 && i!==9)
      path(c,'M'+(x+13.2)+' 155l2 2 -2 2',null,'#c8cfff86',1.45);
  }
  path(c,'M335 146V169',null,'#c5caff55',1);
  c.save(); c.translate(355,157.5);
  path(c,'M0 -6Q-5 -10 -11 -8V8Q-5 6 0 10Q5 6 11 8V-8Q5 -10 0 -6Z','#8e8ced','#efeaff',1.55);
  path(c,'M0 -6V9M-8 -4L-4 -3M-8 0L-4 1M4 -3L8 -4M4 1L8 0',null,'#fff',1.35);
  c.restore();
}
function vortex(c) {
  c.save();c.translate(0,-1);c.rotate(-.19);
  for(let i=0;i<4;i++) {
    c.rotate(TAU/4);
    path(c,'M-4 3C-16 -3 -3 -23 18 -15C-7 -33 -36 -6 -4 3Z',
      linear(c,0,-20,-4,3,'#ffffff','#c2ffff','#a09cff','#692bda'),'#cbd5ff',.7);
  }
  dot(c,0,0,11,radial(c,-3,-4,14,'#ffe1ff','#c877ff','#6515b6','#311778'),'#fff',1);
  oval(c,-4,-6,4,2,'#ffefff',null,1,-.52);
  path(c,'M-27 5C-22 16 22 8 27 -5',null,'#ffdc6d',2.6);
  star(c,23,-1,6,.4);
  shine(c,-19,-14,5,'#fff6a8');
  shine(c,-19,14,3,'#fff');
  c.restore();
}
function laser(c) {
  c.save();c.rotate(-.61);c.translate(-6,-2);
  c.lineJoin='round'; c.lineCap='round';
  const chrome=linear(c,0,-11,0,10,'#fff','#ffd5fd','#a798fd','#6351d7');
  const pink=linear(c,0,-10,0,9,'#ffcea6','#ff5874','#e9246e','#963197');
  path(c,'M-10 2H1L-5 17Q-6 21 -10 20L-15 18Q-17 17 -15 13Z',chrome,'#6b267e',2);
  path(c,'M-9 9L-12 15',null,'#6f459c',3);
  box(c,-18,-10,31,18,8,pink,'#7b265b',2);
  box(c,-19,-8,28,9,4,chrome);
  box(c,-15,-6,13,4,2,'#ffa740','#fff7bb',1);
  box(c,10,-7,10,12,3,chrome,'#652172',1);
  box(c,6,-12,7,22,3,linear(c,5,-7,13,8,'#fff9b5','#ffab24','#ff7244'),'#ea5166',1.5);
  box(c,18,-9,6,16,3,pink,'#ffefff',1);
  path(c,'M24 -1H38',null,'#ff8299',7);path(c,'M24 -1H38',null,'#fffacd',3);
  shine(c,35,-1,11,'#fff9a3',1);shine(c,35,-1,6,'#fff');
  c.restore();
  shine(c,-23,1,4,'#fffbe6');
}
function crystal(c) {
  c.save();c.translate(0,-4);
  path(c,'M-18 12L0 19L18 12L18 18L0 26L-18 18Z','#51fcff','#2284da',1);
  path(c,'M-19 6L0 14L19 6L19 12L0 20L-19 12Z','#b8ffff','#24bdf5',1);
  const gem='M0 -19L14 -3L0 12L-14 -3Z';
  path(c,gem,linear(c,-12,-9,9,9,'#fffbb8','#feec52','#ff951c'),'#ffffff',2);
  path(c,'M0 -19L5 -3H-6Z','#fffdda');
  path(c,'M0 12L5 -3H-6Z','#ffc21e');
  path(c,'M-14 -3H-6L0 12Z','#ff901f');
  path(c,'M14 -3H5L0 12Z','#fff390');
  shine(c,17,-12,7,'#fffbaa');shine(c,-19,-4,5,'#ffffff');
  path(c,'M-24 9V2M24 7V-1',null,'#63ffe4',2);
  c.restore();
}
const toolNames=['引力震荡','激光清除','精准进化'];
const types=['shake','laser','evolve'];
const colors=[
  ['#e9bdff','#b28bff','#7a48e6','#5431bd','#2c1977'],
  ['#ffcaec','#ff86be','#ed497c','#bf285f','#741444'],
  ['#aafdfd','#47dce5','#109ec4','#1270a7','#143c80']
];
export function toolsArt(c,uses,mode) {
  c.clearRect(0,0,390,111);
  for(let i=0;i<3;i++) {
    c.save();c.translate(14+i*124,13);
    const [rim,light,mid,base,shadow]=colors[i];
    const num=uses[types[i]], selected=mode===types[i];
    if(!num) c.globalAlpha=.46;
    if(selected) {c.shadowColor='#ffec7c';c.shadowBlur=18;}
    box(c,0,3,114,79,22,shadow,selected?'#fff5a3':'#100b42',selected?3:1.8);
    c.shadowBlur=0;
    box(c,0,0,114,78,21,linear(c,0,0,0,78,light,[.22,mid],[.8,base],mid),selected?'#fff8ab':rim,selected?2.6:1.5);
    box(c,3,3,108,71,18,null,'#ffffff4f',1);
    box(c,6,3.8,101,23,16,linear(c,0,3,0,24,'#ffffff4a','#ffffff00'));
    box(c,20,3.6,74,1.7,1,linear(c,20,0,94,0,'#ffffff00','#ffffffaf','#ffffff00'));
    c.save();c.translate(56,27); c.lineCap='round';c.lineJoin='round';
    halo(c,0,0,39,light,.8);
    [vortex,laser,crystal][i](c);
    c.restore();
    label(c,toolNames[i],57,59.9,16,'white',800,shadow+'ab',3);
    dot(c,99,10,11.3,'#592951','#351742',1);
    dot(c,99,8.8,10.8,linear(c,99,-1,99,19,'#fff992','#ffbe37'),'#ffffcb',1.4);
    c.textAlign='center';c.textBaseline='middle';c.font='1000 15px Arial,sans-serif';c.fillStyle='#7f360f';
    c.fillText(num,99,9.8);
    c.restore();
  }
}
