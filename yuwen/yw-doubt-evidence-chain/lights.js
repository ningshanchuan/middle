(() => {
'use strict';
const canvas = document.getElementById('lights'), ctx = canvas.getContext('2d');
const layer = document.createElement('canvas'), art = layer.getContext('2d');
const W = 720, H = 510;
layer.width = W*2;
layer.height = H*2;
art.scale(2,2);
let seed = 681;
function rnd() {
  seed = (1664525*seed+1013904223) >>> 0;
  return seed / 4294967296;
}
function fade(c,y,end,...colors) {
  const g = c.createLinearGradient(0,y,0,end);
  colors.forEach((col,i) => g.addColorStop(i/(colors.length-1),col));
  return g;
}
function path(d,fill,stroke,width=1) {
  const p = new Path2D(d);
  if (fill) { art.fillStyle=fill; art.fill(p); }
  if (stroke) { art.strokeStyle=stroke; art.lineWidth=width; art.stroke(p); }
}
function disk(c,x,y,r,color) {
  c.fillStyle=color;
  c.beginPath(); c.arc(x,y,r,0,2*Math.PI); c.fill();
}
function halo(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
  disk(c,x,y,r,g);
}
function willow(x,y,length,lean) {
  const end = x+lean;
  path(`M${x} ${y} q-5 ${length*.53} ${lean} ${length}`,null,'#092633',1.5);
  for(let i=0;i<12;i++){
    const f=i/12, a=x+lean*f*f-9*f*(1-f), b=y+length*f, s=(i%2?-1:1)*(6+rnd()*10);
    path(`M${a} ${b} q${s} 4 ${s*1.6} 32 q${-s*1.6} -17 ${-s*1.6} -32`,'#072436');
  }
}
// Paint the landscape and the sprite atlas once. Frames only composite small cached lights.
function paint() {
  art.fillStyle=fade(art,0,310,'#071933','#103b57','#227281','#9bceb2');
  art.fillRect(0,0,W,H);
  for(let i=0;i<110;i++) disk(art,rnd()*W,rnd()*248,rnd()*1.15,'#b7eee360');
  halo(art,535,114,134,'#c3f7c475');
  disk(art,535,114,47,'#f8f8cf');
  path('M0 220L86 149Q99 143 106 154L132 172 175 161 263 220 332 203 394 216 464 192 519 219 620 159 720 201V308H0Z',fade(art,160,295,'#296579','#91cbb6'));
  path('M0 225Q31 218 60 226T135 211L188 228 250 209Q336 262 377 253L450 223 492 209 532 222 584 198 610 204 667 158 720 141V314H0Z',fade(art,180,300,'#12465b','#5a9d97'));
  path('M0 163L52 182Q85 198 93 222L171 250 237 263 317 291 410 277 457 287 589 235 653 224 720 192V330H0Z',fade(art,202,315,'#0b384b','#236972'));
  art.fillStyle=fade(art,306,470,'#509a96','#17616e','#0c3c50','#081e33');
  art.fillRect(0,306,W,204);
  for(let i=0;i<155;i++){
    const y=308+rnd()*124, x=535+(rnd()-.5)*(y-280)*1.2;
    art.fillStyle=i%4?'#ffeeb43a':'#c8f9be82';art.fillRect(x,y,rnd()*28,.4+rnd()*1.4);
  }
  for(let i=0;i<185;i++){
    art.fillStyle='#97e8d027';art.fillRect(rnd()*W,308+rnd()*104,6+rnd()*66,.5+rnd()*.9);
  }
  // Pavilion, bridge and their reflection.
  const ink='#082b3a';
  path('M0 251Q112 267 153 304L299 321 0 344Z M720 243Q668 269 626 296L558 310 720 316Z',ink);
  path('M360 326Q470 254 570 303L570 312 540 313Q477 277 414 323Z',ink);
  path('M360 315Q470 243 570 292',null,ink,3);
  for(let j=0;j<=13;j++) {
    const u=j/13;
    art.fillStyle=ink;art.fillRect(360+220*u-10*u*u,312-144*u+121*u*u,3,15);
  }
  art.fillStyle='#ffda80';
  art.fillRect(581,253,49,42);
  for (let i=0;i<6;i++) { art.fillStyle=ink; art.fillRect(578+i*11,250,3,47); }
  path('M548 249Q572 253 605 220Q638 253 662 249L645 259H565Z M558 296H650V303H558Z',ink);
  path('M605 212V229 M572 269H640 M573 284H640',null,ink,3);
  for(const x of [568,643]) {
    disk(art,x,268,5,'#ffb656');
    halo(art,x,268,22,'#ff9c4680');
  }
  for(let i=0;i<62;i++){
    art.fillStyle='#ffba444d';art.fillRect(582+rnd()*47,317+rnd()*47,rnd()*13,.9);
  }
  path('M0 0H52Q72 116 38 200T40 373L0 420Z M0 65Q113 49 180 0H238Q194 42 105 58L0 129Z M720 0H679Q631 17 615 61L577 78Q650 52 653 38L720 48Z','#041d2e');
  for(let i=0;i<12;i++) willow(52+13*i,60-i*6,30+rnd()*93,12);
  for(let i=0;i<8;i++) willow(620+14*i,43-i*5,36+rnd()*99,-12);
  path('M0 327Q129 351 293 418Q509 450 720 339V510H0Z','#062737');
  for(let i=0;i<235;i++){
    const x=rnd()*W, y=393+50*Math.sin(x/W*Math.PI)+rnd()*60;
    const h=(24+rnd()*95)*(.5+Math.abs(x-360)/370),lean=(rnd()-.51)*79;
    path(`M${x} ${y} q${lean*.16} ${-h*.86} ${lean} ${-h} q${-lean*.85} 15 ${6-lean} ${h}`,['#104854','#0a3947','#051e30','#062739'][i%4]);
  }
  for(let i=0;i<20;i++){
    const x=i%2?rnd()*146:570+rnd()*150,y=402+rnd()*64,h=70+rnd()*82,dx=rnd()*57-28;
    path(`M${x} ${y}q0 -79 ${dx} ${-h}`,null,'#041e2a',2);
    path(`M${x+dx} ${y-h}l${dx*.3} -22`,null,'#041e2a',7);
  }
}
paint();
const glow=document.createElement('canvas');
glow.width=glow.height=72;
const bulb=glow.getContext('2d');
const gradient=bulb.createRadialGradient(36,36,0,36,36,36);
['#fffde5','#f6ff9b','#c7ff4496','#abff3230','#c0ff4700'].forEach((color,i)=>gradient.addColorStop([0,.08,.15,.37,1][i],color));
bulb.fillStyle=gradient;bulb.fillRect(0,0,72,72);

// Sample only once per character, keeping the same swarm throughout all three readings.
const count=330;
function glyph(text) {
  const sheet=document.createElement('canvas');
  sheet.width=sheet.height=260;
  const pen=sheet.getContext('2d');
  pen.font='bold 232px "KaiTi","STKaiti","Noto Serif CJK SC","Microsoft YaHei",serif';
  const m=pen.measureText(text);
  pen.fillText(text,(260-m.actualBoundingBoxRight+m.actualBoundingBoxLeft)/2,
    (260+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  const pixels=pen.getImageData(0,0,260,260).data, points=[];
  for(let y=0;y<260;y+=2) for(let x=0;x<260;x+=2) {
    if(pixels[4*(260*y+x)+3]>100) points.push([x+177,y+70]);
  }
  // Evenly spaced samples make small strokes legible on phones.
  return Array.from({length:count},(_,i)=>points[Math.floor(i*points.length/count)] || [306,204]);
}
const shapes=['疑','证','辨'].map(glyph);
const flies=Array.from({length:count+75},(_,i)=>{
  const x=rnd()*W, y=100+rnd()*330, f=rnd()*6.28;
  return {x,y,u:x,v:y,f,speed:.45+rnd()*.8,r:i<count?11+rnd()*12:14+rnd()*56};
});
let current=0,moving=false,frame=0,last=0,time=0,age=0;
const cursor={x:0,y:0,at:-10};
function draw(ms) {
  const delta=last ? Math.min(.05,(ms-last)/1000) : .016;
  last=ms;
  if(moving){ time+=delta;age+=delta; }
  const cw=canvas.width,ch=canvas.height;
  ctx.setTransform(cw/W,0,0,ch/H,0,0);
  ctx.globalAlpha=1;
  ctx.drawImage(layer,0,0,W,H);
  const pull = moving ? Math.min(1,age/1.75) : 1;
  const settled=1-(1-pull)**3;
  const influence=Math.max(0,1-(time-cursor.at)/1.4);
  for(let i=0;i<flies.length;i++){
    const p=flies[i], a=p.f+p.speed*time, target=shapes[current][i];
    const wave=Math.sin(a), drift=Math.cos(a*.84);
    let x=target ? target[0]+wave*2 : p.u+wave*32;
    let y=target ? target[1]+drift*2 : p.v+drift*19;
    if(target && moving && pull<1) {
      x+=(p.u-x)*(1-settled);
      y+=(p.v-y)*(1-settled);
    }
    if(influence && moving){
      const dx=x-cursor.x, dy=y-cursor.y, d=Math.hypot(dx,dy)||1;
      const push=Math.max(0,106-d)*influence;
      x+=dx/d*push; y+=dy/d*push;
    }
    const follow=moving ? 1-Math.exp(-delta*6) : 1;
    p.x+=(x-p.x)*follow; p.y+=(y-p.y)*follow;
    ctx.globalAlpha=target ? .83+.17*Math.sin(a*2) : .53+.42*Math.cos(a*2);
    ctx.drawImage(glow,p.x-p.r/2,p.y-p.r/2,p.r,p.r);
  }
  if(moving && influence>.5) {
    // A short ripple also acknowledges taps away from the swarm.
    ctx.globalAlpha=(influence-.5)*.85;
    ctx.strokeStyle='#eaffbb';
    ctx.lineWidth=2;
    ctx.beginPath();
    ctx.arc(cursor.x,cursor.y,9+(1-influence)*146,0,2*Math.PI);
    ctx.stroke();
  }
  if(moving) frame=requestAnimationFrame(draw);
}
function resize(){
  const scale=Math.min(devicePixelRatio||1,2);
  canvas.width=Math.round(canvas.clientWidth*scale);
  canvas.height=Math.round(canvas.clientHeight*scale);
  if(!moving) draw(0);
}
new ResizeObserver(resize).observe(canvas);
canvas.addEventListener('scene',e=>{
  const {stage,running}=e.detail;
  if(stage!==current) {
    current=stage;
    age=running ? 0 : 2;
    cursor.at=-10;
    // On the next transition, start from the glyph actually on screen.
    for(let i=0;i<count;i++) { flies[i].u=flies[i].x; flies[i].v=flies[i].y; }
  } else if(!running && moving) {
    age=2;
    cursor.at=-10;
  }
  cancelAnimationFrame(frame);
  moving=running;
  last=0;
  if(moving) frame=requestAnimationFrame(draw);
  else draw(0);
});
function scatter(e) {
  if(!moving) return;
  const r=canvas.getBoundingClientRect();
  cursor.x=(e.clientX-r.left)*W/r.width;
  cursor.y=(e.clientY-r.top)*H/r.height;
  cursor.at=time;
}
canvas.addEventListener('pointerdown',scatter);
canvas.addEventListener('pointermove',scatter);
canvas.addEventListener('click',()=>{
  if(!moving) canvas.dispatchEvent(new Event('nextrecord'));
});
canvas.addEventListener('keydown',e=>{
  if(e.key!==' ' && e.key!=='Enter') return;
  e.preventDefault();
  if(e.repeat) return;
  if(!moving) canvas.click();
  else { cursor.x=307; cursor.y=200; cursor.at=time; }
});
resize();
})();
