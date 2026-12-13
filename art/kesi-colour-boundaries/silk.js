(() => {
'use strict';
const $=id=>document.getElementById(id), L=Lab.L, bi=(en,zh)=>({en,zh});
const words=[], phrase=(en,zh)=>{const item=bi(en,zh);words.push(item);return item};
const buttonText=(id,o)=>{const el=$(id); if(el.dataset.key!==o.en+Lab.lang){el.dataset.key=o.en+Lab.lang;el.textContent=L(o)}};
const press=(el,val)=>el.setAttribute('aria-pressed',String(val));
const choose=(id,i)=>Array.from($(id).children).forEach((el,j)=>press(el,i===j));
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function surface(w,h){
  const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function gradient(c,x,y,X,Y,...colors){
  const g=c.createLinearGradient(x,y,X,Y);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function stroke(c,path,color,w=1){
  c.strokeStyle=color;c.lineWidth=w;c.stroke(typeof path==='string'?new Path2D(path):path);
}
function shape(c,path,fill,border,w=1){
  const p=typeof path==='string'?new Path2D(path):path;
  c.fillStyle=fill;c.fill(p);if(border)stroke(c,p,border,w);
}
function dot(c,x,y,r,col){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=col;c.fill();
}
// Silk relief. The entire tile is built once. Large surfaces use one pattern fill.
const tile=surface(24,12), t=tile.getContext('2d');
for(let y=0;y<12;y+=6){
  t.fillStyle=gradient(t,0,y,0,y+6,'#0a141c4a','#fff2','#fff0','#18243133');t.fillRect(0,y,24,6);
  for(let x=y;x<24;x+=12){t.fillStyle='#fff2';t.fillRect(x,y+1,3,3);t.fillStyle='#090e2026';t.fillRect(x+4,y,2,6)}
}
function silk(c,w,h,opacity=1){
  c.save();c.globalAlpha=opacity;
  const weave=c.createPattern(tile,'repeat');
  weave.setTransform(new DOMMatrix().scale(.56,.62));
  c.fillStyle=weave;c.fillRect(0,0,w,h);c.restore();
}
function shuttle(c,x,y,thread,s=1){
  c.save();c.translate(x,y);c.scale(s,s);
  shape(c,'M-50 0Q-36 -16 0 -14Q36 -16 50 0Q28 15 0 14Q-28 15 -50 0',
    gradient(c,0,-14,0,14,'#9a5030','#ffdc92','#b26737','#683c28'),'#4d2419',1.7);
  shape(c,'M-30 0Q0 -19 30 0Q0 19 -30 0','#42291e');
  c.fillStyle=thread;c.fillRect(-15,-7,30,14);
  for(let i=-14;i<16;i+=4)stroke(c,'M'+i+' -6l-2 12','#fff8',1.5);
  dot(c,-37,0,2,'#41261e');dot(c,37,0,2,'#41261e');c.restore();
}

// The blossom is an original diagram. Store the bare warp and the finished tapestry
// separately so each frame only copies rectangular strips of the active petal.
const colors=[['#fff2cf','#ffb7a5','#e96b72','#912d48'],['#fffce7','#ffecc0','#e5c390','#be805d'],['#fff7bd','#ffda69','#ee9634','#a1452d']];
const petal='M356 317 C339 287 277 222 280 161 C281 117 309 78 348 72 C365 78 385 54 407 81 C459 144 396 271 356 317Z';
let silkIndex=0,progress=reduced.matches?20:6,running=!reduced.matches;
function tapestry(index,bare){
  const paper=surface(1440,1080),c=paper.getContext('2d');c.scale(2,2);
  c.lineJoin='round';c.lineCap='round';
  c.fillStyle=gradient(c,0,0,700,540,'#102e39','#176065','#143c43');c.fillRect(0,0,720,540);
  const gold='#f6d193',stem='#8d6341';
  function branch(d,w){
    stroke(c,d,'#362e28',w+3);stroke(c,d,stem,w);stroke(c,d,gold,w*.19);
  }
  branch('M650 572 Q587 464 510 450 T355 323 M530 457 Q566 382 629 344 Q677 307 695 214',15);
  branch('M439 429 Q314 464 234 423 Q162 378 51 412 M201 409 Q129 322 99 226 M560 404 Q581 345 556 299',7);
  function leaf(x,y,a,s,pale=false){
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
    shape(c,'M0 0 Q-68 -46 9 -141 Q52 -55 0 0',gradient(c,-30,-50,33,-48,...(pale?['#97824b','#e1c883','#68825f']:['#174c47','#76aa85','#284e42'])),gold,1.3);
    stroke(c,'M0 0 Q-13 -53 9 -141',gold,1.5);
    for(let i=1;i<6;i++)stroke(c,'M-3 '+(-i*16)+'q-11 -7 -19 -20 M-3 '+(-i*16)+'q14 -8 25 -23','#fae3af88',1);
    c.restore();
  }
  leaf(504,450,1.56,1.3);leaf(514,449,1.12,.94,true);leaf(624,346,-.12,.65);
  leaf(234,422,-2.02,1.2);leaf(152,359,-1.18,.95,true);leaf(302,438,-2.72,.63,true);
  leaf(689,239,-.87,.78);leaf(556,329,-.5,.74);
  function bud(x,y,a,s){
    c.save();c.translate(x,y);c.rotate(a);c.scale(s,s);
    shape(c,'M0 0 C-35 -27 -27 -68 4 -99 Q42 -48 0 0',gradient(c,0,-99,0,0,'#fff2cb','#ed8c7e','#a42e47'),gold,2);
    shape(c,'M0 0 Q-26 -9 -27 -45 Q-11 -23 0 -16 Q11 -48 25 -54 Q22 -13 0 0','#798452',gold,1.5);
    stroke(c,'M-12 -27Q10 -46 4 -97','#fbe7c4',1.6);c.restore();
  }
  bud(99,226,-.45,1);bud(696,222,-.04,.78);bud(556,300,.4,.57);bud(56,411,-1.8,.6);
  // Layered side petals, their fine veins converging at the calyx.
  function wing(angle,scaleX,scaleY,shade){
    c.save();c.translate(355,326);c.rotate(angle);c.scale(scaleX,scaleY);
    shape(c,'M0 0 C-52 -34 -109 -183 -53 -227 Q-37 -238 -20 -235 C15 -268 66 -221 66 -153 Q62 -55 0 0',
      gradient(c,-55,-211,30,-12,...shade),'#ffdfad',2);
    for(let i=-3;i<=3;i++)stroke(c,'M0 -5 Q'+(i*17)+' -107 '+(i*14)+' '+(-226+Math.abs(i)*11),'#fff4da65',1.1);
    stroke(c,'M-50 -225 Q-88 -171 -45 -88','#ffefcd',2);c.restore();
  }
  wing(-.53,.93,1.06,colors[0]);wing(.58,1,.96,colors[0]);
  wing(-1.12,.91,1.02,colors[1]);wing(1.22,.94,1.02,colors[1]);
  wing(-1.65,.65,.78,colors[0]);wing(1.77,.68,.77,colors[0]);
  if(bare){
    shape(c,petal,'#11363e',gold,2);
    c.save();c.clip(new Path2D(petal));
    const rails=new Path2D();
    for(let x=280;x<440;x+=8){rails.moveTo(x,61);rails.lineTo(x,322)}
    stroke(c,rails,'#f3d8a2',1.8);c.restore();
  }else{
    shape(c,petal,gradient(c,327,74,381,310,...colors[index]),'#ffe7b5',2);
    for(let i=-3;i<=3;i++)stroke(c,'M356 309Q'+(352+i*25)+' 175 '+(355+i*16)+' '+(87+Math.abs(i)*6),'#fff7d97a',1.6);
    stroke(c,'M295 198Q271 117 341 81','#fff7d9',3);
  }
  for(let i=-6;i<=6;i++){
    const x=354+i*8,y=292-22*Math.cos(i*1.75)-Math.abs(i)*4;
    stroke(c,'M355 334 Q'+(x+1)+' 309 '+x+' '+y,gold,1.7);dot(c,x,y,4,'#80392e');dot(c,x,y-1,3,'#ffd972');
  }
  shape(c,'M354 353Q321 332 303 309Q343 310 356 332Q376 310 413 303Q395 338 354 353','#7a925f',gold,2);
  c.strokeStyle='#efd09899';c.lineWidth=1;c.strokeRect(14,14,692,512);
  c.strokeRect(19,19,682,502);
  for(const x of [26,694])for(const y of [26,514])dot(c,x,y,3,gold);
  silk(c,720,540,.7);
  return paper;
}
const under=tapestry(0,true);
let bloom=tapestry(0,false),trace=false;
const pause=phrase('Pause','暂停'),play=phrase('Play','继续织'),start=phrase('Weave','开始织'),done=phrase('Finished','织好了');
// Outer bounds of the petal path in each 13-unit strip, bottom to top.
// The narrow tip only occupies part of its strip.
const endpoints=[
  [350,364],[340,373],[331,382],[322,389],[313,396],
  [305,403],[298,408],[291,413],[286,418],[282,421],
  [279,424],[278,427],[278,428],[279,428],[281,428],
  [285,427],[291,425],[300,420],[313,413],[338,402]
];
function showFlower(){
  const c=$('flower').getContext('2d'),i=Math.floor(progress),f=progress-i;
  c.drawImage(under,0,0);
  const y=644-26*i;
  if(i>0)c.drawImage(bloom,548,y,330,644-y,548,y,330,644-y);
  if(i<20){
    const [a,b]=endpoints[i],ease=f*f*(3-2*f);
    const next=endpoints[i+1]||endpoints[i],turn=Math.max(0,(f-.82)/.18);
    const x=i%2?b-(b-a)*ease:a+(b-a)*ease;
    const left=i%2?2*x:548,width=i%2?878-left:2*x-left;
    if(f)c.drawImage(bloom,left,y-26,width,26,left,y-26,width,26);
    c.save();c.scale(2,2);
    // A glint follows the silk just laid down.
    const tail=x+(i%2?1:-1)*Math.min(32,(b-a)*ease);
    if(tail!==x)stroke(c,'M'+tail+' '+(y/2-6)+'H'+x,'#fff3c8',3);
    const shift=i%2?next[0]-a:next[1]-b;
    shuttle(c,x+shift*turn,y/2-6-(i<19?13*turn:0),colors[silkIndex][2],.92);c.restore();
  }
  if(+$('progress').value!==i)$('progress').value=i;
  const value=i+' / 20';
  if($('rows').textContent!==value)$('rows').textContent=value;
  buttonText('play',running?pause:i===20?done:i===0?start:play);
  $('play').disabled=i===20;
}
function showStudy(){
  const c=$('study').getContext('2d');
  c.drawImage(bloom,431,70,540,720,0,0,480,640);
  if(trace){
    c.save();c.scale(8/9,8/9);c.translate(-431,-70);c.scale(2,2);
    stroke(c,petal,'#11373d',5);c.setLineDash([6,5]);stroke(c,petal,'white',2);c.restore();
  }
  press($('trace'),trace);
}
function paintFlower(i){
  silkIndex=i;choose('palette',i);bloom=tapestry(i,false);showStudy();showFlower();
}
Array.from($('palette').children).forEach((b,i)=>b.onclick=()=>paintFlower(i));
$('progress').oninput=e=>{running=false;progress=+e.target.value;showFlower()};
$('play').onclick=()=>{if(progress===20)progress=0;running=!running;showFlower();schedule()};
$('again').onclick=()=>{progress=0;running=true;showFlower();schedule()};
$('resetFlower').onclick=()=>{progress=reduced.matches?20:6;running=false;paintFlower(0)};
const pins=document.querySelectorAll('#leafPins .pin');
function showPin(selected){
  pins.forEach(pin=>{
    press(pin,pin===selected);
    $(pin.getAttribute('aria-controls')).hidden=pin!==selected;
  });
}
pins.forEach(pin=>pin.onclick=()=>showPin(pin));
$('zoom').onclick=()=>{
  const zoomed=$('leaf').classList.toggle('zoom');
  press($('zoom'),zoomed);
  $('leafPins').hidden=!zoomed;
  showPin(null);
};
press($('zoom'),false);
$('trace').onclick=()=>{trace=!trace;showStudy()};
document.querySelectorAll('main img').forEach(img=>{
  img.onerror=()=>{img.hidden=true;img.nextElementSibling.hidden=false};
  if(img.complete&&!img.naturalWidth)img.onerror();
});

// The microscope uses the same boundary function for thread paths and measurements.
let pairs=4,fraction=0,stepped=false,tilted=false,first=7,playing=!reduced.matches,singlePair=false;
const aligned=phrase('The turns line up. Light can pass through one longer slit.','折返点排在一条直线上，光能透过一条较长的缝。'),
  offset=phrase('Every two pairs, the turn moves one thread to the right. This breaks up the long slit.','每两组向右移一根经线，长缝就分成了几段。'),
  short=phrase('Add more pairs to see where the turns line up.','再织几组，看看折返点在哪里对齐。'),
  more=phrase('The next pair will move one thread to the right.','下一组的折返点会右移一根经线。'),
  auto=phrase('Play all','连续织'),lastSpan=phrase('Last pair · Petal / ground','最近织好的一组 · 花瓣／底色');
const threadBar=$('threadBar');
for(let i=0;i<16;i++)threadBar.append(document.createElement('i'));
const boundary=i=>first+(stepped?Math.floor(i/2):0);
const edge=i=>32+36*boundary(i);
const warp=surface(1280,800);
{
  const c=warp.getContext('2d');
  c.setTransform(2,0,0,2,0,0);c.lineCap='round';
  c.fillStyle=gradient(c,0,0,640,400,'#15282e','#28434a','#102a31');c.fillRect(0,0,640,400);
  for(let x=50;x<608;x+=36){
    c.fillStyle=gradient(c,x-5,0,x+5,0,'#9f7146','#ffe6b3','#bd975e');c.fillRect(x-5,5,10,390);
  }
  for(const y of [0,377]){
    c.fillStyle=gradient(c,0,y,0,y+23,'#724434','#df9f56','#9d5b3a','#4b302a');c.fillRect(0,y,640,23);
    for(const x of [18,622])dot(c,x,y+11,5,'#f9d290');
  }
}
const woven=surface(1280,800);
function loom(rebuild=false){
  // Cache the completed pairs. Only the moving pair changes between turns.
  const c=(rebuild?woven:$('loom')).getContext('2d');
  c.setTransform(2,0,0,2,0,0);c.lineCap='round';
  c.drawImage(rebuild?warp:woven,0,0,640,400);
  for(let i=rebuild?0:pairs;i<(rebuild?8:Math.min(8,pairs+1));i++){
    const y=353-41*i,x=edge(i);
    if(rebuild&&i>=pairs){
      c.setLineDash([5,6]);stroke(c,'M'+x+' '+(y+20)+'v-39','#fff5dca1',2.5);c.setLineDash([]);
      continue;
    }
    if(i>pairs||i===pairs&&!fraction)continue;
    const f=i<pairs?1:fraction;
    for(let side=0;side<2;side++){
      const sign=side?-1:1,a=side?603:37,b=x-sign*(tilted?24:20);
      if(i){
        const bend='M'+a+' '+(y+31)+'q'+(-sign*17)+' -10 0 -21';
        stroke(c,bend,side?'#31918a':'#ec8276',17);
        stroke(c,bend,side?'#77c5af':'#ffb193',9);
        stroke(c,bend,side?'#c7ead4':'#ffddbe',2.5);
      }
      const path=new Path2D();path.moveTo(a,y+10);
      path.lineTo(b,y+10);path.bezierCurveTo(b+sign*12,y+10,b+sign*12,y-10,b,y-10);
      path.lineTo(a,y-10);
      // Match the thread reveal to the shuttle, including the short curved turn.
      const len=Math.abs(b-a),d=f*(2*len+30),back=d>len+30;
      if(f<1)c.setLineDash([d,3000]);
      stroke(c,path,'#101d2499',20);
      stroke(c,path,side?'#31918a':'#ec8276',17);
      stroke(c,path,side?'#77c5af':'#ffb193',9);
      stroke(c,path,side?'#c7ead4':'#ffddbe',2.5);
      c.setLineDash([]);
      for(let k=0;k<16;k++){
        const wx=50+36*k;
        if((wx>x)!==Boolean(side))continue;
        const under=k%2===0;
        if(d<(under?Math.abs(wx-a):len+30+Math.abs(wx-b)))continue;
        const wy=y+(under?10:-10);
        stroke(c,'M'+wx+' '+(wy-7)+'v14',gradient(c,wx-4,0,wx+4,0,'#bf905f','#fff5ce','#b68b54'),9);
      }
      if(i===pairs){
        const turn=Math.max(0,Math.min(1,(d-len)/30))*Math.PI;
        const sx=d<len?a+sign*d:back?b-sign*(d-len-30):b+sign*9*Math.sin(turn);
        const cx=Math.max(27,Math.min(613,sx-sign*25));
        shuttle(c,cx,y+10*Math.cos(turn),side?'#31918a':'#ec8276',.5);
      }
    }
    if(tilted&&f===1){
      const join=i>0&&edge(i-1)===x;
      stroke(c,'M'+x+' '+(y+(join?24:16))+'V'+(y-16),'#ffe296',10);
      stroke(c,'M'+x+' '+(y+(join?24:16))+'V'+(y-16),'#ffffdf',4);
    }
  }
  if(rebuild)loom();
}
function loomInfo(){
  chooseBoundary();
  $('stop').value=first;$('first').textContent=first+' / 16';
  $('pairs').textContent=pairs+' / 8';
  let run=0,longest=0;
  for(let i=0;i<pairs;i++){run=i&&edge(i-1)===edge(i)?run+1:1;longest=Math.max(run,longest)}
  $('longest').textContent=longest;
  $('why').textContent=L(pairs<2?short:stepped?(pairs===2?more:offset):aligned);
  const n=boundary(Math.max(0,pairs-1));
  $('lastPair').hidden=!pairs;
  Array.from(threadBar.children).forEach((el,i)=>el.className=i<n?'petal':'ground');
  $('spans').textContent=pairs?L(lastSpan)+' · '+n+' / '+(16-n):'';
  buttonText('run',playing?pause:auto);
  $('send').disabled=pairs===8;$('back').disabled=!pairs&&!fraction&&!playing;
  $('full').disabled=pairs===8;$('run').disabled=pairs===8;
  loom(true);
}
function chooseBoundary(){
  press($('straight'),!stepped);press($('step'),stepped);press($('tilt'),tilted);
  $('loom').classList.toggle('angled',tilted);
}
function setPairs(n,animate=false){pairs=n;fraction=0;playing=animate;singlePair=false;loomInfo();schedule()}
$('straight').onclick=()=>{stepped=false;loomInfo()};
$('step').onclick=()=>{stepped=true;loomInfo()};
$('stop').oninput=e=>{first=+e.target.value;loomInfo()};
$('tilt').onclick=()=>{tilted=!tilted;loomInfo()};
$('send').onclick=()=>{
  if(reduced.matches||fraction||playing)return setPairs(Math.min(8,pairs+1));
  singlePair=playing=true;loomInfo();schedule();
};
$('back').onclick=()=>setPairs(fraction?pairs:Math.max(0,pairs-1));
$('full').onclick=()=>setPairs(8);
$('restore').onclick=()=>{first=7;stepped=tilted=false;setPairs(4)};
$('replay').onclick=()=>setPairs(0,true);
$('run').onclick=()=>{singlePair=false;playing=!playing;loomInfo();schedule()};

// Keep the native range controls and their keyboard steps. Restore the exact
// pre-drag model, including any partial row, if the pointer is cancelled.
function reversibleRange(el,snapshot){
  let pending;
  el.addEventListener('pointerdown',e=>{
    if(e.button===0&&e.isPrimary)pending={id:e.pointerId,restore:snapshot()};
  });
  const cancel=e=>{
    if(!pending||e.pointerId!=null&&e.pointerId!==pending.id)return;
    pending.restore();pending=null;schedule();
  };
  window.addEventListener('pointerup',e=>{if(e.pointerId===pending?.id)pending=null},true);
  window.addEventListener('pointercancel',cancel,true);
  window.addEventListener('blur',cancel);
}
reversibleRange($('progress'),()=>{
  const before=progress,wasRunning=running;
  return ()=>{progress=before;running=wasRunning;showFlower()};
});
reversibleRange($('stop'),()=>{
  const before=first;
  return ()=>{first=before;loomInfo()};
});

// A single clock runs only while a moving exhibit is visible.
const visible=new Set(),observer=new IntersectionObserver(entries=>{
  entries.forEach(e=>e.isIntersecting?visible.add(e.target.id):visible.delete(e.target.id));schedule();
});
let raf=0,then=0;
function active(id){return !document.hidden&&visible.has(id)}
function schedule(){
  if(!raf&&((running&&active('flower'))||(playing&&active('loom'))))raf=requestAnimationFrame(tick);
}
function tick(time){
  const dt=then?Math.min(60,time-then):0;then=time;raf=0;
  if(running&&active('flower')){
    progress=Math.min(20,progress+dt/740);if(progress===20)running=false;
    showFlower();
  }
  if(playing&&active('loom')){
    fraction+=dt/(singlePair?1050:1750);
    if(fraction>=1){
      fraction-=1;pairs++;
      if(pairs===8||singlePair){fraction=0;playing=singlePair=false}
      loomInfo();
    }
    else loom();
  }
  schedule();if(!raf)then=0;
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)endDrag(true);schedule()});
reduced.addEventListener('change',()=>{if(reduced.matches){running=playing=false;loomInfo();showFlower()}});

// Drafting board. A stroke is provisional until pointerup, including its cursor position.
const board=$('grid'),guides=['',...'山川宁贺薇吴周欢'],inks=['#144749','#fff0d2','#ec8276','#efba53'];
let guide=1,brush=1,cursor=275,grid=new Uint8Array(576),mask=[],history=[],drag=null;
const penNames=[phrase('Ground','底色'),phrase('Ivory','玉白'),phrase('Rose','胭脂红'),phrase('Gold','金黄')];
const row=phrase('Row','行'),col=phrase('Column','列'),spanText=phrase('Spans in this row','本行彩线段数');
const fillText=phrase('Painted cells','已上色格数');
const sample=new Uint8Array(576);
// A stepped flower over 山. The example and its editable copy share every stitch.
function band(y,x1,x2,ink){sample.fill(ink,24*y+x1,24*y+x2+1)}
for(let y=2;y<=10;y++){
  const w=[0,1,2,2,2,2,1,1,0][y-2];
  band(y,11-w,12+w,y<5?1:2);
  if(y>=5){
    const left=3+Math.floor((y-5)*(y-5)/5);
    band(y,left,Math.min(10,4+y-5),y<7?1:2);
    band(y,Math.max(13,19-y+5),23-left,y<7?1:2);
  }
}
for(let y=10;y<=20;y++){
  band(y,11,12,3);
  if(y>=14){band(y,4,5,3);band(y,18,19,3)}
  if(y>=19)band(y,4,19,3);
}
const guideCanvas=surface(24,24),masks=new Map();
function makeGuide(n){
  guide=n;choose('guides',n);$('stamp').disabled=!guide||!brush;
  if(masks.has(n)){mask=masks.get(n);showGrid();return}
  const c=guideCanvas.getContext('2d',{willReadFrequently:true});
  c.clearRect(0,0,24,24);
  c.font='bold 21px "Microsoft YaHei","PingFang SC","Noto Sans CJK SC",sans-serif';
  const m=c.measureText(guides[n]);
  c.fillText(guides[n],12-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft)/2,12+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
  const data=c.getImageData(0,0,24,24).data;
  mask=Array.from(grid,(_,i)=>data[i*4+3]>95);
  masks.set(n,mask);
  showGrid();
}
function drawGrid(c,cells,editing){
  c.fillStyle=inks[0];c.fillRect(0,0,960,960);
  const paths=Array.from({length:5},()=>new Path2D());
  for(let i=0;i<cells.length;i++){
    const v=cells[i]||(editing&&mask[i]?4:0);
    if(v)paths[v].rect(i%24*40,Math.floor(i/24)*40,40,40);
  }
  paths.forEach((path,i)=>{if(i)shape(c,path,inks[i]||'#618884')});
  silk(c,960,960);
  if(!editing)return;
  const lines=new Path2D();
  for(let x=40;x<960;x+=40){lines.moveTo(x,0);lines.lineTo(x,960);lines.moveTo(0,x);lines.lineTo(960,x)}
  stroke(c,lines,'#d9eae250',1.5);
  const x=cursor%24*40+2,y=Math.floor(cursor/24)*40+2;
  c.strokeStyle='#102531';c.lineWidth=5;c.strokeRect(x,y,36,36);c.setLineDash([9,9]);c.strokeStyle='white';c.strokeRect(x,y,36,36);c.setLineDash([]);
}
function showGrid(){
  const cells=drag?drag.draft:grid;
  drawGrid(board.getContext('2d'),cells,true);
  const y=Math.floor(cursor/24),x=cursor%24;
  let spans=0;
  for(let i=24*y;i<24*y+24;i++)if(cells[i]&&(i%24===0||cells[i]!==cells[i-1]))spans++;
  const count=cells.reduce((n,v)=>n+!!v,0);
  $('position').textContent=(Lab.lang==='zh'?'第 '+(y+1)+' 行，第 '+(x+1)+' 列':L(row)+' '+(y+1)+', '+L(col)+' '+(x+1))+' · '+L(penNames[cells[cursor]]);
  $('areas').textContent=L(spanText)+' '+spans+' · '+L(fillText)+' '+count;
  $('undo').disabled=!history.length;$('clear').disabled=$('save').disabled=!count||!!drag;
  directions.forEach((_,i)=>$('moves').children[i].disabled=![x>0,y>0,y<23,x<23][i]);
  $('saved').textContent='';
}
function selectBrush(n){
  brush=n;choose('brush',n===0?3:n-1);$('stamp').disabled=!guide||!brush;
}
function commit(next,tools){
  if(next.some((v,i)=>v!==grid[i])){
    history.push({cells:grid,tools});if(history.length>80)history.shift();grid=next;
  }
  showGrid();
}
function endDrag(cancel){
  if(!drag)return;
  const {id,draft,start}=drag;drag=null;
  if(board.hasPointerCapture(id))board.releasePointerCapture(id);
  if(cancel){cursor=start;showGrid()}else commit(draft);
}
function cellAt(e){
  const r=board.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*24),y=Math.floor((e.clientY-r.top)/r.height*24);
  return x<0||y<0||x>=24||y>=24?-1:x+y*24;
}
function extend(e){
  if(!drag||e.pointerId!==drag.id)return;
  const i=cellAt(e);
  if(i<0){drag.last=null;return}
  if(i===drag.last)return;
  const from=drag.last??i,x=from%24,y=Math.floor(from/24),dx=i%24-x,dy=Math.floor(i/24)-y;
  const steps=Math.max(1,Math.abs(dx),Math.abs(dy));
  for(let j=0;j<=steps;j++)drag.draft[Math.round(x+dx*j/steps)+24*Math.round(y+dy*j/steps)]=brush;
  drag.last=cursor=i;showGrid();
}
board.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  board.focus({preventScroll:true});board.setPointerCapture(e.pointerId);
  drag={start:cursor,id:e.pointerId,draft:grid.slice()};extend(e);
};
board.onpointermove=extend;
board.onpointerup=e=>{if(e.pointerId===drag?.id){extend(e);endDrag(cellAt(e)<0)}};
board.onpointercancel=board.onlostpointercapture=e=>{if(e.pointerId===drag?.id)endDrag(true)};
window.addEventListener('blur',()=>endDrag(true));
board.addEventListener('blur',()=>endDrag(true));
const directions=['ArrowLeft','ArrowUp','ArrowDown','ArrowRight'];
function move(i){
  if(drag)return;
  const x=cursor%24,y=Math.floor(cursor/24);
  if([x>0,y>0,y<23,x<23][i])cursor+=[-1,-24,24,1][i];
  showGrid();
}
$('put').onclick=()=>{if(!drag){const next=grid.slice();next[cursor]=brush;commit(next)}};
board.onkeydown=e=>{
  const i=directions.indexOf(e.key);
  if(i>=0){e.preventDefault();move(i)}
  else if(e.key===' '||e.key==='Enter'){e.preventDefault();$('put').click()}
  else if(e.key==='Escape')endDrag(true);
};
Array.from($('moves').querySelectorAll('[data-name]')).forEach((b,i)=>b.onclick=()=>move(i));
for(const ch of guides.slice(1)){
  const b=document.createElement('button');b.lang='zh-CN';b.textContent=ch;$('guides').append(b);
}
drawGrid($('sample').getContext('2d'),sample,false);
$('copySample').onclick=()=>{
  endDrag(true);
  const tools={cursor,guide,brush};
  cursor=19*24+8;makeGuide(0);selectBrush(0);commit(sample.slice(),tools);
  board.focus({preventScroll:true});board.scrollIntoView({block:'center'});
};
Array.from($('guides').children).forEach((b,i)=>b.onclick=()=>{endDrag(true);makeGuide(i)});
Array.from($('brush').children).forEach((b,i)=>b.onclick=()=>{endDrag(true);selectBrush((i+1)%4)});
$('stamp').onclick=()=>{endDrag(true);commit(grid.map((v,i)=>mask[i]?brush:v))};
$('undo').onclick=()=>{
  endDrag(true);
  const previous=history.pop();
  if(!previous)return;
  grid=previous.cells;
  if(previous.tools){
    cursor=previous.tools.cursor;selectBrush(previous.tools.brush);makeGuide(previous.tools.guide);
  }else showGrid();
};
$('clear').onclick=()=>commit(new Uint8Array(576));
$('restart').onclick=()=>{endDrag(true);cursor=275;grid.fill(0);history=[];selectBrush(1);makeGuide(1);$('note').value=''};
const download=phrase('PNG ready. Check your downloads.','名牌已生成，请查看下载列表。');
$('note').oninput=()=>{$('saved').textContent=''};
$('save').onclick=()=>{
  const paper=surface(1080,1520),c=paper.getContext('2d');
  c.fillStyle='#fbf5e5';c.fillRect(0,0,1080,1520);
  c.save();c.translate(60,60);drawGrid(c,grid,false);c.restore();
  let y=1094;
  function write(s,size,color){
    c.fillStyle=color;c.font=size+'px Georgia,"Microsoft YaHei",serif';
    let line='';
    for(const unit of s.split(/(\s+|[\u3400-\u9fff])/u)){
      if(!unit)continue;
      if(c.measureText(line+unit).width>950){c.fillText(line,60,y,950);line='';y+=size+12}
      line+=unit;
    }
    c.fillText(line,60,y,950);y+=size+22;
  }
  write(L(bi('My digital name panel','我的数字名牌')),45,'#9d4141');
  const tag=document.querySelector('.labelBox p');
  write(Lab.lang==='zh'?tag.dataset.zh:tag.dataset.en,29,'#164746');
  write($('note').value.trim().replace(/\s+/g,' '),30,'#183434');
  const link=document.createElement('a');link.download='kesi-design.png';link.href=paper.toDataURL();link.click();
  $('saved').textContent=L(download);
};

const quiz=[
  [bi('Which threads run the whole length of our loom?','模型中，哪些线贯穿织机的上下两端？'),
   bi('The upright warp','竖着的经线'),bi('Only the rose weft','只有红色纬线'),bi('Only the ground weft','只有底色纬线'),
   bi('Warp stays stretched on the loom. Each weft crosses only its own region.','经线贯通上下。每种颜色的纬线只在自己的色块内穿行。')],
  [bi('The petal shuttle reaches the edge of its colour. What happens next in this model?','花瓣的梭子到了色块边缘，接下来怎样走？'),
   bi('It turns back around an edge warp.','绕过边上的经线，折回去。'),bi('It crosses the rest of the cloth.','继续穿过剩下的布面。'),bi('It cuts the warp.','剪断经线。'),
   bi('The neighbouring weft fills the ground. The two colours turn separately.','相邻的纬线织出底色。两边的彩线分别折回。')],
  [bi('Why do we call this weft discontinuous?','“通经断纬”的“断”指什么？'),
   bi('A colour can stop partway across the cloth.','一种颜色的纬线可以不到另一边就折回。'),bi('The weaver cuts every return.','每次回梭都得剪断纬线。'),bi('Each warp stops at a petal.','每根经线都在花瓣处断开。'),
   bi('Each weft turns at its colour boundary. The same thread can come back on the next row.','纬线织到色块边缘就折回。下一行可以接着用同一根线。')],
  [bi('A row has 16 warp threads. The petal covers 9. How many belong to the ground?','一行共 16 根经线，花瓣占了 9 根。底色占几根？'),
   bi('7','7 根'),bi('9','9 根'),bi('16','16 根'),
   bi('The regions share the width without overlapping. Subtract 9 from 16 to get 7.','两个色块互不重叠。16 减 9 得 7。')],
  [bi('Each number gives the petal width in warp threads. Which sequence leaves the longest straight slit?','数字表示每组花瓣占的经线根数。两色互不搭接时，哪组会留下最长的直缝？'),
   bi('7, 7, 7, 7','7、7、7、7'),bi('7, 7, 8, 8','7、7、8、8'),bi('7, 8, 9, 10','7、8、9、10'),
   bi('All four turns line up in one place. A weaver could interlock the colours to shorten the slit.','四次折返都在同一处。织工可以用搭梭缩短缝隙。')],
  [bi('The left edge stays fixed. The petal spans grow from 5 to 7 to 9. How does its contour change?','左边不动。花瓣依次占 5、7、9 根经线。轮廓怎么变？'),
   bi('Its right edge steps outwards.','右边逐级向外移。'),bi('Its right edge stays straight up.','右边保持竖直。'),bi('Its right edge steps inwards.','右边逐级向内收。'),
   bi('Each span includes two more warp threads. The result is a widening petal.','每次多织过两根经线，花瓣就逐渐变宽。')],
  [bi('Which detail does the Palace Museum record confirm about the flower album?','关于花卉册，哪一项有故宫藏品记录的支持？'),
   bi('Brushwork helped shade the branches and leaves.','枝叶的明暗用笔渲染过。'),bi('Every petal took exactly 20 rows.','每片花瓣正好织了 20 行。'),bi('The emperor wove every leaf himself.','每一开都是皇帝亲手织的。'),
   bi('The record mentions brush shading. The 20 rows belong to our model. Qianlong wrote the poems.','藏品记录提到了用笔渲染。20 行是模型设定。乾隆是诗的作者。')],
  [bi('Which label gives credit and explains a modern change?','哪张展签既交代了来源，又说明了自己的改动？'),
   bi('I turned a magnolia from the Palace Museum’s Qing album into a gold character.','我把故宫清代花卉册里的玉兰改成了金色的字。'),bi('Original Qing name panel by the emperor.','清代皇帝亲制的名牌原件。'),bi('An old flower in my favourite colours.','一朵古老的花，用了我喜欢的颜色。'),
   bi('A label can name the source, identify the borrowed shape and explain the new design.','展签可以写明出处、借鉴的形状和新的设计。')]
].map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));

Lab.quiz($('quiz'),quiz,{count:quiz.length});
// Shared quiz buttons are replaced when advancing. Keep the keyboard at the question.
const question=$('quiz').querySelector('.qtext');
question.tabIndex=-1;
$('quiz').addEventListener('click',e=>{
  if(e.target.closest('.qnext'))question.focus();
  else if(e.target.closest('.opt'))$('quiz').querySelector('.qnext').focus({preventScroll:true});
});
// While a lesson is still flagged "soon", the shared navigation only shows the subject.
Lab.ready(()=>{
  const crumb=document.querySelector('.lab-nav .crumb');
  if(crumb&&!Lab.topic){
    const title=document.createElement('span');title.className='t';
    title.dataset.zh='/ 缂丝花瓣的边缘是怎么织出来的？';title.textContent='/ How Do You Weave the Edge of a Kesi Petal?';
    crumb.append(title);
  }
});
Lab.onLang(()=>{
  if(!Lab.topic)document.title=document.querySelector('h1').textContent+' · '+L(Lab.UI.home);
  document.querySelectorAll('[data-alt]').forEach(img=>{
    img.dataset.original??=img.alt;
    img.alt=Lab.lang==='zh'?img.dataset.alt:img.dataset.original;
  });
  document.querySelectorAll('[data-name]').forEach(b=>b.setAttribute('aria-label',b.dataset.name.split('|')[Lab.lang==='zh'?1:0]));
  showFlower();loomInfo();showGrid();
});
paintFlower(0);selectBrush(1);makeGuide(1);
observer.observe($('flower'));observer.observe($('loom'));
// Read the source strings so ruby annotations never leak into recordings.
Lab.readAll(()=>[
    ...words.map(item=>[L(item),Lab.lang]),
    [Lab.lang==='zh'?'缂丝花瓣的边缘是怎么织出来的？':'How Do You Weave the Edge of a Kesi Petal?',Lab.lang],
    ...Array.from(document.querySelectorAll('main [data-zh]'),el=>[Lab.lang==='zh'?el.dataset.zh:el.dataset.en,Lab.lang]),
    ...Array.from(document.querySelectorAll('main [data-name]'),el=>[el.getAttribute('aria-label'),Lab.lang]),
    ...Array.from(document.querySelectorAll('main [data-alt]'),el=>[el.alt,Lab.lang]),
    ...[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again].map(ui=>[L(ui),Lab.lang]),
    ...guides.slice(1).map(g=>[g,'zh']),[$('note').placeholder,Lab.lang]]);
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
  Lab.registerPool(()=>quiz.flatMap(q=>[
    ...[q.q,...q.options,q.explain].map(item=>[L(item),Lab.lang]),
    [L(Lab.UI.wrong)+L(q.options[q.answer]),Lab.lang]
  ]));
}
})();
