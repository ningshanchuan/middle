/* Synthetic practice recordings, 30 fps. The image scale is 500 SVG units/m.
   One deterministic model supplies the film, sampled marks, graphs and downloads.
   Tracking edits never change the underlying film. No remote media are required. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const pair = (en,zh) => ({en,zh});
const fps=30, last=120, step=6, mass=.5, release=12;
const runs=[{id:'A',v:1.10,a:.40},{id:'B',v:1.05,a:.36},{id:'C',v:1.15,a:.44}];
const words={
  play:pair('▶ Play','▶ 播放'), pause:pair('Ⅱ Pause','Ⅱ 暂停'),
  push:pair('Pushing →','推杆推动 →'), coast:pair('Coasting · resistance ←','滑行 · 阻力 ←'), rest:pair('At rest','已停下'),
  scaleOK:pair('The bracket spans 0 to 100 cm. One image pixel represents 0.002 m.','线段从 0 对到 100 厘米。图上每像素代表 0.002 米。'),
  scaleShort:pair('The bracket ends before 100 cm. Treating it as one meter overestimates distance and force.','线段还没到 100 厘米。把它当作一米，会高估距离和阻力。'),
  scaleLong:pair('The bracket passes 100 cm. Treating it as one meter underestimates distance and force.','线段超过 100 厘米。把它当作一米，会低估距离和阻力。'),
  good:pair('The selected frames are all coasting. A falling line supports a backward net force.','所选帧都在滑行阶段。直线向下倾斜，说明合力向后。'),
  pushFit:pair('This fit includes the push. The rod adds a forward force. Select coasting frames to estimate resistance.','拟合包括推车阶段。推杆还施加向前的力。请选择滑行段来估算阻力。'),
  restFit:pair('This fit includes stopping or rest. Resistance is not described by one constant slope across these stages.','拟合包括停车过程或停车后的帧。这些阶段不能用同一个恒定斜率描述阻力。'),
  rising:pair('These marks give a level or rising fit. Recheck the body marks before estimating resistance.','这些标记得到水平或上升的拟合直线。请核对车身标记后再估算阻力。'),
  noisy:pair('The marks scatter around the line. Recheck any shifted marker; the force is an approximate estimate.','标记对应的速度点偏离直线。请检查移位的标记；阻力值是近似估计。'),
  rangeGood:pair('This range summarizes three synthetic runs. It is not a confidence interval or a real measurement.','这个范围概括了三次模拟结果。它不代表置信区间，也不是真实测量。'),
  rangeBad:pair('Choose coasting frames for every run before reporting a resistance range.','先为三次录像都选取滑行帧，再报告阻力范围。'),
  limit:pair('Model limit: level track, fixed camera, nearly constant total resistance while rolling.','模型限制：轨道水平，相机固定，滑行时总阻力近似不变。'),
  seek:pair('Film frame','录像帧号'), offset:pair('Crosshair offset in image pixels','十字线偏移量，单位为图像像素'),
  scene:pair('Cart film. Diamond marks show the push; circles show coasting; squares show rest.','小车录像。菱形表示推车阶段，圆点表示滑行阶段，方块表示停车后。'),
  chart:pair('Velocity against time. Filled markers belong to the selected fit.','速度随时间变化的图像。实心标记参与拟合。'),
  alt:pair('Successive images of a yellow ball trace smaller and smaller bounces.','黄色小球的连续球影，记录了高度逐渐降低的弹跳轨迹。'),
  zoom:pair('Zoom into the first bounce','放大第一次弹跳'), unzoom:pair('Show the full photograph','显示完整照片'),
  run:pair('Select run','选择录像'), noted:pair('Lab note ready below.','实验记录已生成，见下方。'),
  changed:pair('Position pinned. The next sample is ready.','位置已标记。已移到下一取样帧。'), reset:pair('Reference settings restored.','已恢复标准设置。'),
  lastPin:pair('Final position pinned. Replay or restore automatic marks to start again.','最后一个位置已标记。可重放或恢复自动标点。'),
  restored:pair('Automatic marks restored for this run.','已恢复这次录像的自动标点。'),
  draft:pair('Crosshair moved. Select Pin & step to save this position.','十字线已移动。点“标记并继续”保存位置。'),
  discarded:pair('Unpinned crosshair movement discarded.','未保存的十字线移动已撤销。'),
  cancelled:pair('Control change cancelled. Previous settings restored.','操作已取消，已恢复原设置。'),
  live:pair('Read current measurements','朗读当前测量值')
};
const L=k=>Lab.L(words[k]);
let run=0, frame=0, playing=false, px=500, first=12, end=72, draft=0;
let prevTime=0, raf=0, elapsedFrame=0, lastPaint=-1, selectedSample=-1, reportOpen=false, statusKey='';
const edits=runs.map(()=>new Map());
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
const f=(v,n=2)=>Math.abs(v)<.5*10**(-n)?(0).toFixed(n):v.toFixed(n);
function stopFrame(r){return release+fps*r.v/r.a;}
function position(r,n){
  const t=n/fps, tr=release/fps;
  if(n<release)return .5*(r.v/tr)*t*t;
  const dt=Math.min(t-tr,r.v/r.a);
  return .5*r.v*tr+r.v*dt-.5*r.a*dt*dt;
}
function filmX(r,n){return 100+500*position(r,n);}
function mark(r,i){return edits[r].get(i)??Math.round(filmX(runs[r],i*step));}
function velocities(r){return Array.from({length:last/step},(_,i)=>{
  const a=mark(r,i),b=mark(r,i+1);
  return {i,n:i*step,t:(i+.5)*step/fps,x:(a-100)/px,nextX:(b-100)/px,v:(b-a)/px/(step/fps)};
});}
function fit(r){
  const all=velocities(r), pts=all.filter(p=>p.n>=first&&p.n+step<=end);
  const mt=pts.reduce((a,p)=>a+p.t,0)/pts.length,mv=pts.reduce((a,p)=>a+p.v,0)/pts.length;
  const den=pts.reduce((a,p)=>a+(p.t-mt)**2,0);
  const a=pts.reduce((s,p)=>s+(p.t-mt)*(p.v-mv),0)/den,b=mv-a*mt;
  const rms=Math.sqrt(pts.reduce((s,p)=>s+(p.v-a*p.t-b)**2,0)/pts.length);
  const key=first<release?'pushFit':end>stopFrame(runs[r])?'restFit':a>=0?'rising':rms>.025?'noisy':'good';
  return {all,pts,a,b,rms,key,valid:key==='good'||key==='noisy',force:mass*Math.abs(a)};
}
function nearest(){return clamp(Math.round(frame/step),0,last/step);}
function phase(n){return n<release?'push':n<stopFrame(runs[run])?'coast':'rest';}
function syncDraft(){const i=nearest();draft=mark(run,i)-Math.round(filmX(runs[run],i*step));$('offset').value=clamp(draft,-8,8);drawLens();}
function drawLens(){
  // A click sets a draft only. No dragging or pointer-move changes measurements.
  $('cross').setAttribute('transform',`translate(${draft} 0)`);
  $('offset').setAttribute('aria-valuetext',`${f(draft,1)} ${Lab.lang==='zh'?'图像像素':'image px'}`);
  $('offsetOut').textContent=`${f(draft,1)} px`;
}
function status(key){
  statusKey=key;$('coastStatus').textContent=key&&key!=='noted'?L(key):'';
  $('reportStatus').textContent=key==='noted'?L(key):'';
}
function frameValue(n){return Lab.lang==='zh'?`第 ${n} 帧，${f(n/fps)} 秒`:`Frame ${n}, ${f(n/fps)} seconds`;}
function film(){
  const x=filmX(runs[run],frame);
  $('cart').setAttribute('transform',`translate(${x} 238)`);
  const angle=(x-100)/20*180/Math.PI;
  ['leftWheel','rightWheel'].forEach(id=>$(id).setAttribute('transform',`rotate(${angle})`));
  $('rod').setAttribute('transform',`translate(${frame<release?x-73:filmX(runs[run],release)-73-(frame-release)*7} 0)`);
  $('rod').style.opacity=frame<release?1:Math.max(0,1-(frame-release)/8);
  $('span').setAttribute('d',`M100 379v-10m0 5H${100+px}m0-5v10`);
  const dots=[];
  for(let i=0;i<=Math.floor(frame/step);i++){
    const n=i*step,mx=mark(run,i), manual=edits[run].has(i);
    const color=manual?'#ffffff':'#76f6d8';
    if(n<release)dots.push(`<path d="M${mx} 277l6 6-6 6-6-6z" fill="${color}"/>`);
    else if(n>=stopFrame(runs[run]))dots.push(`<rect x="${mx-4}" y="279" width="8" height="8" fill="${color}"/>`);
    else dots.push(`<circle cx="${mx}" cy="283" r="${manual?5.5:4.5}" fill="${color}"/>`);
  }
  $('trail').innerHTML=dots.join('');
  $('pointer').setAttribute('d',`M${x} 254V298`);
  $('phase').textContent=L(phase(frame));
  $('frameNo').textContent=String(Math.round(frame));
  $('time').textContent=`${f(frame/fps)} s`;
  // Readout follows the last committed marks, linearly interpolated between samples.
  const i=Math.min(19,Math.floor(frame/step)), u=frame/step-i;
  $('position').textContent=`x = ${f(((1-u)*mark(run,i)+u*mark(run,i+1)-100)/px,3)} m`;
  $('seek').value=Math.round(frame);$('plotSeek').value=Math.round(frame);
  ['seek','plotSeek'].forEach(id=>$(id).setAttribute('aria-valuetext',frameValue(Math.round(frame))));
  $('prev').disabled=frame<=0;$('next').disabled=frame>=last;$('back').disabled=nearest()===0;
  $('plotTime').textContent=`${Math.round(frame)} · ${f(frame/fps)} s`;
  const sample=nearest();
  $('sample').textContent=`${sample*step} · ${f(sample*step/fps)} s`;
  if(sample!==selectedSample){selectedSample=sample;syncDraft();}
  $('play').textContent=L(playing?'pause':'play');
  $('play').setAttribute('aria-pressed',String(playing));
  const cursor=$('chart').querySelector('.cursor');
  if(cursor){const width=Number($('chart').dataset.width),cx=48+frame/last*(width-64);cursor.setAttribute('x1',cx);cursor.setAttribute('x2',cx);}
  interval();
}
function interval(){
  const p=velocities(run)[Math.min(19,Math.floor(frame/step))];
  $('interval').textContent=Lab.lang==='zh'
    ?`${p.n}–${p.n+step} 帧：(${f(p.nextX,3)} − ${f(p.x,3)}) 米 ÷ 0.20 秒 = ${f(p.v,2)} 米/秒`
    :`Frames ${p.n}–${p.n+step}: (${f(p.nextX,3)} − ${f(p.x,3)}) m ÷ 0.20 s = ${f(p.v,2)} m/s`;
}
function chart(){
  const result=fit(run),svg=$('chart'),w=Math.max(290,Math.round(svg.getBoundingClientRect().width)),h=Math.round(svg.getBoundingClientRect().height)||285;
  svg.dataset.width=w;svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  const left=48,right=w-16,top=20,bottom=h-30;
  const ymax=Math.max(1.2,...result.all.map(p=>p.v))*1.08,ymin=Math.min(-.08,...result.all.map(p=>p.v))-.02;
  const X=t=>left+t/4*(right-left),Y=v=>bottom-(v-ymin)/(ymax-ymin)*(bottom-top);
  const out=[`<rect class="fitband" x="${X(first/fps)}" y="${top}" width="${X(end/fps)-X(first/fps)}" height="${bottom-top}"/>`];
  for(let t=0;t<=4;t++)out.push(`<path class="gridline" d="M${X(t)} ${top}V${bottom}"/><text x="${X(t)}" y="${h-7}" text-anchor="middle">${t}</text>`);
  const ystep=ymax>1.8?.5:.3;
  for(let v=0;v<=ymax;v+=ystep)out.push(`<path class="gridline" d="M${left} ${Y(v)}H${right}"/><text x="${left-9}" y="${Y(v)+5}" text-anchor="end">${f(v,1)}</text>`);
  out.push(`<path class="fitline" d="M${X(result.pts[0].t)} ${Y(result.a*result.pts[0].t+result.b)}L${X(result.pts.at(-1).t)} ${Y(result.a*result.pts.at(-1).t+result.b)}"/>`);
  for(const p of result.all){
    const selected=p.n>=first&&p.n+step<=end,cla=`point${selected?' selected':''}`;
    if(p.n<release)out.push(`<path class="${cla}" d="M${X(p.t)} ${Y(p.v)-5}l5 5-5 5-5-5z"/>`);
    else if(p.n+step>stopFrame(runs[run]))out.push(`<rect class="${cla}" x="${X(p.t)-4}" y="${Y(p.v)-4}" width="8" height="8"/>`);
    else out.push(`<circle class="${cla}" cx="${X(p.t)}" cy="${Y(p.v)}" r="4.5"/>`);
  }
  out.push(`<line class="cursor" x1="${X(frame/fps)}" x2="${X(frame/fps)}" y1="${top}" y2="${bottom}"/>`);
  svg.innerHTML=out.join('');
  $('acc').textContent=`${f(result.a,3)} m/s²`;
  $('force').textContent=result.valid?`${f(result.force,3)} N`:'—';
  $('diagnosis').textContent=L(result.key);
  $('diagnosis').classList.toggle('warn',result.key!=='good');
  $('startOut').textContent=`${first} · ${f(first/fps)} s`;
  $('endOut').textContent=`${end} · ${f(end/fps)} s`;
  $('start').value=first;$('end').value=end;
  $('start').setAttribute('aria-valuetext',frameValue(first));$('end').setAttribute('aria-valuetext',frameValue(end));
  $('plotRun').textContent=Lab.lang==='zh'?`录像 ${runs[run].id}`:`Run ${runs[run].id}`;
  $('rows').innerHTML=result.all.map(p=>`<tr class="${p.n>=first&&p.n+step<=end?'infit':''}"><td>${p.n}–${p.n+step}</td><td>${f(p.x,3)} → ${f(p.nextX,3)}</td><td>${f(p.t,2)}</td><td>${f(p.v,2)}</td></tr>`).join('');
}
function repeats(){
  const fits=runs.map((_,r)=>fit(r)),valid=fits.every(o=>o.valid),max=Math.max(.25,...fits.map(o=>o.force));
  $('bars').innerHTML=fits.map((o,r)=>`<div class="barrow"><button data-take="${r}" aria-pressed="${run===r}" aria-label="${L('run')} ${runs[r].id}">${runs[r].id}</button><div class="bartrack" aria-hidden="true"><span class="barfill" style="width:${100*o.force/max}%"></span></div><span class="barvalue" data-read-live>${o.valid?f(o.force,3)+' N':'—'}</span></div>`).join('');
  document.querySelectorAll('[data-take]').forEach(b=>b.onclick=()=>{
    select(+b.dataset.take);
    $('track').scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
    $('play').focus({preventScroll:true});
  });
  const lo=Math.min(...fits.map(o=>o.force)),hi=Math.max(...fits.map(o=>o.force));
  $('bounds').textContent=valid?`${f(lo,3)}–${f(hi,3)} N`:'—';
  $('spread').textContent=valid?(Lab.lang==='zh'?`极差 = ${f(hi,3)} − ${f(lo,3)} = ${f(hi-lo,3)} 牛`:`Spread = ${f(hi,3)} − ${f(lo,3)} = ${f(hi-lo,3)} N`):'—';
  $('rangeNote').textContent=L(valid?'rangeGood':'rangeBad');
  if(reportOpen){
    const head=Lab.lang==='zh'?'模拟数据实验记录':'Synthetic-data lab note';
    const settings=Lab.lang==='zh'?`标尺：${px} 像素/米；30 帧/秒；小车质量 0.50 千克。\n所选帧：${first}–${end}。`:`Scale: ${px} px/m; 30 fps; cart mass 0.50 kg.\nSelected frames: ${first}–${end}.`;
    const lines=fits.map((o,i)=>`${runs[i].id}: a = ${f(o.a,3)} m/s²; F = ${o.valid?f(o.force,3)+' N':'—'}`);
    const range=Lab.lang==='zh'?`范围：${valid?f(lo,3)+'–'+f(hi,3)+' 牛':'—'}`:`Range: ${valid?f(lo,3)+'–'+f(hi,3)+' N':'—'}`;
    $('report').textContent=[head,settings,...lines,range,L(valid?'rangeGood':'rangeBad'),L('limit')].join('\n');
  }
}
function analysis(){
  $('px').textContent=`${px} px/m`;
  $('scale').setAttribute('aria-valuetext',Lab.lang==='zh'?`每米 ${px} 个图像像素`:`${px} image pixels per meter`);
  $('ratio').textContent=`1 px = ${f(1/px,5)} m`;
  $('scaleNote').textContent=L(px===500?'scaleOK':px<500?'scaleShort':'scaleLong');
  $('count').textContent=String(edits[run].size);
  document.querySelectorAll('[data-run]').forEach(b=>{b.setAttribute('aria-pressed',String(+b.dataset.run===run));b.setAttribute('aria-label',L('run')+' '+runs[+b.dataset.run].id);});
  chart();repeats();film();
}
function animate(now){
  raf=0;
  if(!playing)return;
  if(!prevTime)prevTime=now;
  elapsedFrame=Math.min(last,elapsedFrame+Math.min(80,now-prevTime)*fps/4000);prevTime=now;
  frame=Math.round(elapsedFrame);
  // Pause at the end. Charts have a cursor only; data never accumulate on a wall clock.
  if(frame>=last){playing=false;frame=last;}
  const n=Math.round(frame);
  if(n!==lastPaint||!playing){lastPaint=n;film();}
  if(playing)raf=requestAnimationFrame(animate);
}
function setPlaying(on){
  if(raf)cancelAnimationFrame(raf);raf=0;prevTime=0;
  if(on&&frame>=last){frame=0;selectedSample=-1;}
  playing=on;elapsedFrame=frame;
  if(on)raf=requestAnimationFrame(animate);
  film();
}
function seek(n){setPlaying(false);frame=clamp(Number(n),0,last);selectedSample=-1;status('');film();}
function replay(){frame=0;selectedSample=-1;status('');setPlaying(!reduced.matches);}
function select(r){run=r;draft=0;selectedSample=-1;analysis();replay();}
function reset(){
  setPlaying(false);run=0;frame=0;first=12;end=72;px=500;draft=0;selectedSample=-1;
  edits.forEach(m=>m.clear());$('scale').value=500;reportOpen=false;$('report').hidden=true;analysis();status('reset');
}
function fixedText(){
  $('seek').setAttribute('aria-label',L('seek'));
  $('offset').setAttribute('aria-label',L('offset'));
  $('scene').setAttribute('aria-label',L('scene'));
  $('chart').setAttribute('aria-label',L('chart'));
  $('ball').alt=L('alt');
  const zoomed=document.querySelector('.photobox').classList.contains('zoomed');
  $('zoom').textContent=L(zoomed?'unzoom':'zoom');
  $('readValues').textContent=L('live');
  drawLens();
  if(statusKey)status(statusKey);
}
const questions=[
 {q:pair('Six frame steps at 30 fps take how long?','每秒 30 帧的录像中，相隔六帧的时间是多久？'),options:[pair('0.20 s','0.20 秒'),pair('5 s','5 秒'),pair('30 s','30 秒')],answer:0,explain:pair('Divide six by thirty. Playback speed does not change the recorded time interval.','6 ÷ 30 = 0.20。慢放不会改变录像中记录的时间间隔。')},
 {q:pair('A 1 m ruler spans 500 image pixels. How far is 100 pixels?','一米对应 500 个图像像素。100 个像素代表多长？'),options:[pair('5 m','5 米'),pair('0.20 m','0.20 米'),pair('100 m','100 米')],answer:1,explain:pair('Each pixel represents 1 ÷ 500 m. Multiply by 100 to get 0.20 m.','每像素代表 1 ÷ 500 米。乘以 100，得到 0.20 米。')},
 {q:pair('The cart moves 0.212 m in 0.20 s. What is its average velocity?','小车在 0.20 秒内向右移动 0.212 米。平均速度是多少？'),options:[pair('0.0424 m/s','0.0424 米/秒'),pair('0.94 m/s','0.94 米/秒'),pair('1.06 m/s','1.06 米/秒')],answer:2,explain:pair('Divide displacement by elapsed time: 0.212 ÷ 0.20 = 1.06 m/s, rightward.','位移除以时间：0.212 ÷ 0.20 = 1.06 米/秒，方向向右。')},
 {q:pair('Which frames are suitable for estimating coasting resistance?','估算滑行阻力，应该选哪些帧？'),options:[pair('After release and before stopping','推杆松开后、小车停下前'),pair('Only while the rod pushes','只选推杆推动时'),pair('Only after the cart rests','只选停车以后')],answer:0,explain:pair('During the coast, no rod pushes the cart. The level-track model links slowing to resistance.','滑行时，推杆不再推车。水平轨道模型把减速与阻力联系起来。')},
 {q:pair('A velocity graph slopes downward while velocity stays positive. What happens?','速度保持为正，速度图像却向下倾斜。小车怎样运动？'),options:[pair('It moves left faster','向左运动，越来越快'),pair('It moves right and slows','向右运动，越来越慢'),pair('It has already stopped','已经停下')],answer:1,explain:pair('Positive velocity means rightward motion. A negative slope means that velocity is decreasing.','正速度表示向右运动。负斜率表示速度在减小。')},
 {q:pair('Mass is 0.50 kg and acceleration is −0.40 m/s². What is the resistance magnitude?','质量为 0.50 千克，加速度为 −0.40 米/秒²。阻力大小是多少？'),options:[pair('0.80 N','0.80 牛'),pair('−0.20 N','−0.20 牛'),pair('0.20 N','0.20 牛')],answer:2,explain:pair('Magnitude is nonnegative: 0.50 × 0.40 = 0.20 N. The force points left.','大小是非负数：0.50 × 0.40 = 0.20 牛。阻力方向向左。')},
 {q:pair('The calibration bracket is too short but is called 1 m. What happens to the force estimate?','定标线段太短，却把它当作一米。估算阻力会怎样？'),options:[pair('It is too large','偏大'),pair('It is too small','偏小'),pair('It stays unchanged','不变')],answer:0,explain:pair('Each image pixel is assigned too much distance. Velocity changes and force are overestimated.','每像素被赋予了过长的距离。速度变化量和阻力都会被高估。')},
 {q:pair('Three estimates are 0.18, 0.20 and 0.22 N. What can you report?','三次估计为 0.18、0.20、0.22 牛。可以怎样报告？'),options:[pair('Exactly 0.20 N in every real experiment','真实实验每次都恰好为 0.20 牛'),pair('Range 0.18–0.22 N; spread 0.04 N','范围 0.18–0.22 牛；极差 0.04 牛'),pair('The air drag alone is 0.22 N','只有空气阻力，大小为 0.22 牛')],answer:1,explain:pair('The range spans the three estimates. It cannot identify separate resistance sources or guarantee future results.','范围覆盖这三次估计。它不能区分各项阻力，也不能保证以后的结果。')}
];
Lab.ready(()=>{
  // Keep an inventory of fixed bilingual strings. All value readouts are explicitly live.
  const fixed=[...document.querySelectorAll('header [data-zh],main [data-zh],main [data-nav]')].map(el=>{
    const d=el.dataset;return pair(d.en??d.nav??el.textContent,d.zh??d.navZh);
  });
  const read=document.createElement('button');read.id='readValues';read.type='button';$('plot').querySelector('.card').appendChild(read);
  read.onclick=()=>{
    const text=[$('time').textContent,$('position').textContent,$('interval').textContent,$('acc').textContent,$('force').textContent].join('. ');
    // Dynamic values use native speech only. Never register numeric variants for recording.
    if(!window.speechSynthesis)return;
    speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(text);u.lang=Lab.lang==='zh'?'zh-CN':'en-US';
    // These changing strings are never in a recording inventory; speech falls back to the browser.
    Object.getPrototypeOf(speechSynthesis).speak.call(speechSynthesis,u);
  };
  $('play').onclick=()=>setPlaying(!playing);$('replay').onclick=replay;$('reset').onclick=reset;
  ['seek','plotSeek'].forEach(id=>$(id).addEventListener('input',e=>seek(e.target.value)));
  $('prev').onclick=()=>seek(Math.round(frame)-1);$('next').onclick=()=>seek(Math.round(frame)+1);
  document.querySelectorAll('[data-run]').forEach(b=>b.onclick=()=>select(+b.dataset.run));
  $('scale').addEventListener('input',e=>{px=+e.target.value;analysis();});
  $('short').onclick=()=>{px=400;$('scale').value=px;analysis();};
  $('align').onclick=()=>{px=500;$('scale').value=px;analysis();};
  $('offset').addEventListener('input',e=>{setPlaying(false);draft=+e.target.value;drawLens();status('draft');});
  $('lens').addEventListener('click',e=>{
    setPlaying(false);const point=$('lens').createSVGPoint();point.x=e.clientX;point.y=e.clientY;
    draft=clamp(Math.round(point.matrixTransform($('lens').getScreenCTM().inverse()).x),-8,8);$('offset').value=draft;drawLens();status('draft');
  });
  $('center').onclick=()=>{setPlaying(false);draft=0;$('offset').value=0;drawLens();status('draft');};
  $('offset').addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();syncDraft();status('discarded');}});
  $('back').onclick=()=>seek(Math.max(0,nearest()*step-step));
  $('pin').onclick=()=>{
    const i=nearest();edits[run].set(i,Math.round(filmX(runs[run],i*step))+draft);
    seek(Math.min(last,(i+1)*step));analysis();status(i===last/step?'lastPin':'changed');
  };
  $('auto').onclick=()=>{edits[run].clear();selectedSample=-1;analysis();status('restored');};
  $('start').addEventListener('input',e=>{first=+e.target.value;if(first>end-18)end=first+18;analysis();});
  $('end').addEventListener('input',e=>{end=+e.target.value;if(end<first+18)first=end-18;analysis();});
  $('whole').onclick=()=>{first=0;end=72;analysis();};
  $('coast').onclick=()=>{first=12;end=72;analysis();};
  $('stopped').onclick=()=>{first=12;end=120;analysis();};
  // A browser-cancelled range gesture restores its starting values.
  ['seek','plotSeek','scale','offset','start','end'].forEach(id=>{
    const el=$(id);let before=null;
    el.addEventListener('pointerdown',()=>{before={frame,px,first,end,draft};});
    el.addEventListener('pointerup',()=>{before=null;});
    el.addEventListener('pointercancel',()=>{
      if(!before)return;
      setPlaying(false);({frame,px,first,end,draft}=before);before=null;
      $('scale').value=px;selectedSample=nearest();$('offset').value=draft;drawLens();analysis();status('cancelled');
    });
  });
  $('chart').addEventListener('click',e=>{const r=$('chart').getBoundingClientRect();seek(Math.round((e.clientX-r.left-48)/(r.width-64)*last));});
  $('standard').onclick=()=>{reset();};
  $('copy').onclick=()=>{reportOpen=true;$('report').hidden=false;repeats();status('noted');};
  $('zoom').onclick=()=>{const box=document.querySelector('.photobox');box.classList.toggle('zoomed');$('zoom').setAttribute('aria-pressed',String(box.classList.contains('zoomed')));fixedText();};
  $('ball').addEventListener('error',()=>{$('missingPhoto').hidden=false;document.querySelector('.photobox').hidden=true;$('zoom').hidden=true;});
  if($('ball').complete&&!$('ball').naturalWidth)$('ball').dispatchEvent(new Event('error'));
  // Decorative paths are created once; there is no per-frame texture work.
  $('woods').innerHTML=Array.from({length:31},(_,i)=>`<use href="#fir" transform="translate(${i*41-15} ${199+9*Math.sin(i*.7)}) scale(${.5+.25*(1+Math.sin(i*2.3))})"/>`).join('');
  $('stars').innerHTML=Array.from({length:11},(_,i)=>`<circle cx="${50+i*99}" cy="${20+20*(1+Math.sin(i*4.1))}" r="1.3"/>`).join('');
  Lab.quiz($('quiz'),questions,{count:8});
  // Shared quiz counters and the final score use the live read-aloud path.
  const quizLive=()=>$('quiz').querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
  new MutationObserver(quizLive).observe($('quiz'),{childList:true,subtree:true});quizLive();
  $('quiz').querySelector('.feedback').setAttribute('role','status');
  $('quiz').addEventListener('click',e=>{
    if(e.target.closest('.opt'))$('quiz').querySelector('.qnext').focus();
    if(e.target.closest('.qnext'))($('quiz').querySelector('.opt:not(:disabled)')||$('quiz').querySelector('.qnext')).focus();
  });
  Lab.onLang(()=>{fixedText();analysis();});
  const resize=new ResizeObserver(()=>chart());resize.observe($('chart').parentElement);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)setPlaying(false);});
  reduced.addEventListener('change',()=>{if(reduced.matches)setPlaying(false);});
  const pool=questions.flatMap(q=>[q.q,...q.options,q.explain,pair(Lab.UI.wrong.en+q.options[q.answer].en,Lab.UI.wrong.zh+q.options[q.answer].zh)]);
  const clips=[...fixed,...Object.values(words),...pool,pair('CC BY-SA 3.0','CC BY-SA 3.0'),Lab.UI.right,Lab.UI.nextQ,Lab.UI.again];
  const rows=langs=>clips.flatMap(s=>langs.map(lang=>[Lab.speechNorm?Lab.speechNorm(s[lang]):s[lang],lang]));
  Lab.readAll(()=>Lab.collectAll&&Lab.registerPool?[]:rows([Lab.lang]));
  if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(rows(['en','zh']));
  fixedText();analysis();
  if(!reduced.matches)setPlaying(true);
  // Read-only hooks support functional checks and creation of the matching local films.
  window.CoastExhibit={snapshot:()=>({run,frame,playing,px,first,end,draft,fit:fit(run),marks:edits.map(m=>[...m]),positions:runs.map(r=>Array.from({length:121},(_,n)=>filmX(r,n)))}),renderFrame:(r,n)=>{run=r;seek(n);analysis();}};
});
})();
