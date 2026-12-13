(() => {
'use strict';
const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const pair = (en, zh) => ({en, zh});
const words = {
  pause:pair('Pause','暂停'), play:pair('Play','播放'), rewind:pair('To gate','回到起点'),
  gate:pair('At the gate','过门时'), now:pair('Speed now','当前速度'), distance:pair('Distance','已走距离'),
  show:pair('Highlight a fin','标出制动片'), hide:pair('Hide outline','隐藏标记'),
  photo:pair('Orange coaster rails curve to the left. Long metal fins lie between them.','橙色的过山车轨道向左弯。两轨之间有细长的金属制动片。'),
  forceFig:pair('Brake force against distance for B','B 车的制动力与距离图'),
  speedFig:pair('Entry energy versus speed at fixed mass','质量一定时动能与速度的关系'),
  massFig:pair('Entry energy versus mass at fixed speed','速度一定时动能与质量的关系'),
  speedAxis:pair('Gate speed (m/s)','过门速度（m/s）'), massAxis:pair('Mass (kg)','质量（kg）'),
  speed:pair('B’s gate speed','B 车的过门速度'),mass:pair('B’s mass','B 车的总质量'),
  speedHint:pair('Slide along the curve. Each extra meter per second adds more energy than the last.','沿曲线移动。速度每增加每秒 1 米，动能的增加量都比上一次大。'),
  speedFact:pair('Triple the speed of the same cart and its kinetic energy grows ninefold.','同一辆车，速度变成 3 倍，动能就变成 9 倍。'),
  massFact:pair('At the same speed, three times the mass means three times the kinetic energy.','速度不变，质量变成 3 倍，动能也变成 3 倍。'),
  massHint:pair('Slide along the line. Each extra half kilogram adds the same amount of energy.','沿直线移动。质量每增加半千克，动能的增加量都相同。'),
  match:pair('Identical runs','两车的运动完全相同'),
  fastTitle:pair('Twice the speed, four times the distance','速度变为两倍，停车距离变为四倍'),
  fastResult:pair('A starts with 2 J and B with 8 J. Each brake removes 2 J per meter. A stops at 1 m and B at 4 m.','A 车过门时有 2 焦动能，B 车有 8 焦。每滑行 1 米，两车的动能都减少 2 焦。A 车滑行 1 米，B 车滑行 4 米。'),
  heavyTitle:pair('Twice the mass, twice the distance','质量变为两倍，停车距离也变为两倍'),
  heavyResult:pair('Both enter at 2 m/s. B carries twice the mass and starts with twice the energy. Equal brakes stop A in 1 m and B in 2 m.','两车都以每秒 2 米的速度过门。B 车的质量和初动能都是 A 车的两倍。制动力相同，A 车滑行 1 米，B 车滑行 2 米。'),
  identical:pair('The gate speeds, masses and brakes match. Both carts follow the same motion.','两车的过门速度、质量和制动力都相同。它们的运动情况也相同。'),
  velocity:pair('Only speed changed','只改变了速度'),
  massTrial:pair('Only mass changed','只改变了质量'),
  square:pair('Both brakes remove 2 J per meter. At fixed mass, stopping distance scales with the square of entry speed.','每滑行 1 米，两车的动能都减少 2 焦。质量不变，停车距离就与过门速度的平方成正比。'),
  linear:pair('Both brakes remove 2 J per meter. At equal speed, the stopping distance scales directly with mass.','两个制动器每米都使动能减少 2 焦。速度相同，停车距离就与质量成正比。'),
  mixed:pair('Two changes at once','同时改变了两个条件'),
  combined:pair('Equal brakes let us compare starting energies. Both mass and speed changed, so we cannot isolate either effect.','制动力相同，可以用停车距离比较初动能。质量和速度都变了，无法单独判断其中一个因素的影响。'),
  sameStop:pair('How can you compare entry energy when stopping distances match?','停车距离相同时怎样比较初动能？'),
  trick:pair('B has twice the mass at the same speed. Its brake also pulls twice as hard. Both stop at 1 m. A starts with 2 J and B with 4 J.','两车的过门速度相同。B 车的质量和制动力都是 A 车的两倍。两车都滑行 1 米。A 车的初动能是 2 焦，B 车的是 4 焦。'),
  unequal:pair('The carts have different brake forces','两车的制动力不同'),
  confound:pair('Each meter removes a different amount of energy from each cart. Compare force times stopping distance instead of distance alone.','两车每滑行一米，减少的动能不同。只看距离就不够了。要比较制动力大小与停车距离的乘积。'),
  brakeOnly:pair('How does brake force affect stopping distance at the same entry energy?','初动能相同时，制动力怎样影响停车距离？'),
  forceOnly:pair('Only the brake changed. A stronger brake removes more energy per meter, shortening the trail.','只改变了制动力。制动力越大，每米减少的动能越多，光痕就越短。'),
  pin:pair('Trail pinned','已叠加轨迹'), clear:pair('Pins cleared','记录已清空'), restore:pair('Restore run','恢复车次'),
  restored:pair('Run restored','已恢复该次设置'),
  time:pair('seconds','秒'),kg:pair('kilograms','千克'),v:pair('meters per second','米每秒'),n:pair('newtons','牛'),
  gateMass:pair('Mass','质量'), brake:pair('Brake force','制动力'), gateSpeed:pair('Entry speed','过门速度'),
  predicted:pair('Predicted stop','预计停车距离'), energy:pair('Entry energy','初动能'),
  return:pair('More physics lessons','更多物理实验'), title:pair('How Far the Cart Slides','小车滑到哪里才停')
};
const L = key => Lab.L(words[key]);
const text = (el, value) => { if (el._value !== value) { el.textContent = value; el._value = value; } };
const short = (n,d=3) => String(+n.toFixed(d));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

// A run is determined by the readings at the gate, even when the display is paused.
function trial(m,v,f) {
  const E = m*v*v/2;
  return {m,v,f,E,d:E/f,stop:m*v/f};
}
function sample(c,t) {
  const speed = t>=c.stop ? 0 : c.v-c.f*t/c.m;
  const left = c.m*speed*speed/2;
  return {speed, left, x:(c.E-left)/c.f};
}
const A = trial(1,2,2);
const presets = {fast:trial(1,4,2), heavy:trial(2,2,2), trick:trial(2,2,4)};
let B = presets.fast, t=0, playing=false, last=0, frame=0, axis='speed';
let history=[], serial=0, scale=4, workScale=8;
const duration = () => Math.max(A.stop,B.stop);
const same = (a,b) => a.m===b.m && a.v===b.v && a.f===b.f;
const extent = value => [1,2,3,4,5,6,8,10,12,16,20,24,28,32].find(k=>k>=value);
const pct = d => 100*d/scale+'%';

function cartShape(c,id) {
  const color = id==='A' ? '#27ccb8' : '#f29736';
  const blocks = Array.from({length:c.m*2-1},(_,i)=>{
    const x=-24+(i%2)*22, y= -Math.floor(i/2)*10;
    return `<g transform="translate(${x} ${y})"><rect y="15" width="21" height="10" rx="2" fill="#a0bacc" stroke="#1f3046" stroke-width="1.5"/><path d="M3 17h15" stroke="#fff"/><rect x="8" y="18" width="5" height="4" rx="1" fill="#45607b"/></g>`;
  }).join('');
  const wheels = [-25,25].map(x=>`<g transform="translate(${x} 48)"><circle r="10.2" fill="#0a1327" stroke="#8495af" stroke-width="1.5"/><circle r="6.6" fill="#496079" stroke="#d8eaf2" stroke-width="2"/><circle r="2.6" fill="var(--glow)"/></g>`).join('');
  return `<svg viewBox="-49 0 98 65" class="cart" aria-hidden="true">
    <rect x="-34" y="23" width="62" height="8" rx="3" fill="#24314b"/>
    ${blocks}
    <path d="M-44 28Q-44 25 -40 25H24L43 34V45H-39Q-44 45 -44 39Z" fill="${color}" stroke="#081628" stroke-width="2"/>
    <path d="M-40 29h64l13 6H-40Z" fill="var(--glow)"/>
    <path d="M-42 42h83" stroke="#132239" stroke-width="4"/>
    <path d="M-44 33h6" stroke="#ff7a68" stroke-width="4"/><path d="M36 35h7" stroke="#ffffe0" stroke-width="5"/>
    <path d="M-14 32l6 6m2-6 6 6m2-6 6 6" stroke="#102944" stroke-width="3"/>
    ${wheels}
    <path d="M-6 47h12l-6 9z" fill="var(--glow)"/><circle cy="58" r="4.5" fill="white" stroke="var(--glow)" stroke-width="2"/>
  </svg>`;
}
function drawLane(id,c) {
  const sparks=[];
  for(let i=1;i<=Math.floor(c.stop*4);i++) {
    sparks.push(`<i class="spark" style="left:${pct(sample(c,i/4).x)}"></i>`);
  }
  const ghosts = id==='A' || !history.length ? '' : '<div class="saved">'+history.map(h=>`<i class="ghost" style="width:${pct(h.run.d)}"></i>`).join('')+'</div>';
  return `<div class="lane">
    <div class="laneTop" data-read-live><span role="img" aria-label="${id} · ${L('gateMass')} ${c.m} kg · ${L('gateSpeed')} ${c.v} m/s · ${L('brake')} ${c.f} N"><b>${id}</b>${c.m} kg · ${c.v} m/s · ${c.f} N</span>
      <span class="readings"><span id="v${id}"></span><strong id="d${id}"></strong></span>
    </div>
    <div class="rail track" aria-hidden="true"><i class="beam"></i><i class="trail"></i>${sparks.join('')}${cartShape(c,id)}</div>
    ${ghosts}
  </div>`;
}
let tracks=[];
function setupTracks() {
  // Keep the 1 m, 2 m and 4 m comparisons on the same ruler.
  scale=extent(Math.max(4,B.d,...history.map(h=>h.run.d)));
  $('lanes').innerHTML=drawLane('A',A)+drawLane('B',B);
  tracks=all('.lane').map((el,i)=>({
    c:i?B:A, id:i?'B':'A', cart:el.querySelector('.cart'), trail:el.querySelector('.trail'),
    sparks:[...el.querySelectorAll('.spark')], lit:-1
  }));
  const steps=scale<5?scale:scale===5?5:scale===6?3:4;
  $('lanes').style.setProperty('--tick',100/(steps*5)+'%');
  $('ruler').innerHTML=Array.from({length:steps+1},(_,i)=>`<span style="left:${100*i/steps}%">${i*scale/steps} m</span>`).join('');
}
function drawTrack(lane,s) {
  const pos=pct(s.x);
  lane.cart.style.left=pos;
  lane.trail.style.width=pos;
  const lit=Math.floor(t*4);
  if (lit!==lane.lit) {
    lane.lit=lit;
    lane.sparks.forEach((spark,i)=>spark.hidden=i>=lit);
  }
  const speed=(s.speed>0 && s.speed<.005?'<0.01':s.speed.toFixed(2))+' m/s';
  const distance=(s.speed===0?short(s.x,4):s.x.toFixed(2))+' m';
  text($('v'+lane.id),speed);
  text($('d'+lane.id),distance);
  $('v'+lane.id).setAttribute('aria-label',L('now')+' '+speed);
  $('d'+lane.id).setAttribute('aria-label',L('distance')+' '+distance);
}
function describe() {
  let keys;
  if(same(A,B)) keys=['match','identical'];
  else if(same(presets.fast,B)) keys=['fastTitle','fastResult'];
  else if(same(presets.heavy,B)) keys=['heavyTitle','heavyResult'];
  else if(same(presets.trick,B)) keys=['sameStop','trick'];
  else if(A.f!==B.f) keys=A.v===B.v && A.m===B.m ? ['brakeOnly','forceOnly'] : [A.d===B.d?'sameStop':'unequal','confound'];
  else if(A.m===B.m) keys=['velocity','square'];
  else if(A.v===B.v) keys=['massTrial','linear'];
  else keys=['mixed','combined'];
  text($('prediction'),short(B.d,4)+' m');
  text($('finding'),L(keys[0]));
  text($('reason'),L(keys[1]));
  const ratio=B.d/A.d;
  text($('ratio'),(ratio===+short(ratio,4)?'':'≈ ')+short(ratio,4)+'×');
  for(const [key,run] of Object.entries(presets)) $(key).setAttribute('aria-pressed',same(run,B));
}
function logRows() {
  const row=(label,c)=>`<tr><th scope="row">${label}</th><td>${c.m}</td><td>${c.v}</td><td>${c.f}</td><td>${short(c.d,4)}</td><td>${c.E}</td></tr>`;
  $('log').innerHTML=row('A',A)+row('B',B)+history.map(h=>row(`<button data-run="${h.n}" aria-label="${L('restore')} ${h.n}">#${h.n}</button>`,h.run)).join('');
  $('clear').disabled=!history.length;
}


const svgLabel = (x,y,n,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}" font-size="14" font-weight="700" fill="var(--ink-2)">${n}</text>`;
function grid(el,xMax,yMax,nx,ny,title) {
  const w=Math.max(210,el.clientWidth), h=Math.min(282,w*.57+65);
  el.setAttribute('viewBox',`0 0 ${w} ${h}`);
  el.setAttribute('aria-label',L(title));
  const X=x=>44+(w-(el.id==='area'?88:65))*x/xMax, Y=y=>h-34-(h-56)*y/yMax;
  let base='';
  for(let i=0;i<=nx;i++){
    const x=i*xMax/nx;
    base+=`<path d="M${X(x)} ${Y(0)}V${Y(yMax)}" stroke="var(--line)"/>`+svgLabel(X(x),Y(0)+21,short(x));
  }
  for(let i=0;i<=ny;i++){
    const y=i*yMax/ny;
    base+=`<path d="M${X(0)} ${Y(y)}H${X(xMax)}" stroke="var(--line)"/>`+svgLabel(X(0)-8,Y(y)+5,short(y),'end');
  }
  base+=`<path d="M${X(0)} ${Y(yMax)}V${Y(0)}H${X(xMax)}" fill="none" stroke="var(--ink-2)" stroke-width="1.5"/>`;
  return {base,X,Y};
}
let workWidth=0;
function workChart() {
  // Retain the axes across all brake settings for this entry energy.
  workScale=B.E<=.5 ? .5 : extent(B.E);
  $('workLane').innerHTML=cartShape(B,'B');
  const {base,X,Y}=grid($('area'),workScale,4,workScale===3?3:workScale===.5?2:4,4,'forceFig');
  const rect=`x="${X(0)}" y="${Y(B.f)}" height="${Y(0)-Y(B.f)}"`;
  workWidth=X(B.d)-X(0);
  $('area').innerHTML=base+`<defs><pattern id="stripe" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><rect width="9" height="9" fill="#efa539" fill-opacity=".55"/><path d="M0 0v9" stroke="#dc8528" stroke-width="3"/></pattern></defs>
    <rect id="done" ${rect} fill="url(#stripe)"/><rect ${rect} width="${workWidth}" fill="none" stroke="var(--ink)" stroke-width="2.5" stroke-dasharray="6 4"/>
    <g id="head"><path d="M0 ${Y(0)}V${Y(B.f)}" stroke="var(--teal)" stroke-width="3"/><circle cy="${Y(B.f)}" r="6" fill="var(--teal)"/></g>`;
}
function energyChart() {
  const speed=axis==='speed';
  const max=speed?5:2.5;
  const calc=x=>speed?B.m*x*x/2:x*B.v*B.v/2;
  const top=extent(calc(max));
  const {base,X,Y}=grid($('curve'),max,top,5,4,speed?'speedFig':'massFig');
  const value=speed?B.v:B.m;
  const x=X(value),y=Y(B.E);
  const path=speed?`M${X(0)} ${Y(0)}Q${X(max/2)} ${Y(0)} ${X(max)} ${Y(calc(max))}`:
      `M${X(0)} ${Y(0)}L${X(max)} ${Y(calc(max))}`;
  const points=Array.from({length:5},(_,i)=>{
    const p=max*(i+1)/5;
    return `<circle cx="${X(p)}" cy="${Y(calc(p))}" r="4.5" fill="var(--surface)" stroke="var(--teal)" stroke-width="2.5"/>`;
  });
  $('curve').innerHTML=base+`<path d="${path}V${Y(0)}H${X(0)}Z" fill="#16ad9e" fill-opacity=".1"/>
    <path d="${path}" stroke="var(--teal)" stroke-width="3.5" fill="none"/>${points.join('')}
    <path d="M${X(0)} ${y}H${x}V${Y(0)}" fill="none" stroke="var(--ink)" stroke-dasharray="5 4" stroke-width="1.5"/>
    <path d="M${x} ${y-9}l9 9-9 9-9-9Z" fill="#ffaf47" stroke="var(--ink)" stroke-width="2"/>`;
  text($('fixed'),speed?L('gateMass')+' · '+B.m+' kg':L('gateSpeed')+' · '+B.v+' m/s');
  text($('axisName'),L(axis+'Axis'));
  text($('pointLabel'),L(axis));
  text($('pattern'),L(axis+'Hint'));
  text($('graphFact'),L(axis+'Fact'));
  text($('focusEnergy'),B.E+' J');
  text($('sample'),`${B.m} kg · ${B.v} m/s → ${B.E} J`);
  $('byMass').setAttribute('aria-pressed',!speed);
  $('bySpeed').setAttribute('aria-pressed',speed);
  $('point').min=speed?1:.5;
  $('point').max=max;
  dial('point',value,speed?'v':'kg');
}
function dial(id,value,unit) {
  const input=$(id);
  input.value=value;
  const units=Lab.lang==='en' && value===1 ? {kg:'kilogram',v:'meter per second',n:'newton'}[unit] : L(unit);
  const result=id==='point'
    ? L('energy')+' '+B.E+(Lab.lang==='zh'?' 焦':' J')
    : L('predicted')+' '+short(B.d,4)+(Lab.lang==='zh'?' 米':' m');
  input.setAttribute('aria-valuetext',value+' '+units+' · '+result);
  text(document.querySelector('output[for="'+id+'"]'),value+' '+({v:'m/s',kg:'kg',n:'N'})[unit]);
}
function updateMotion() {
  const b=sample(B,t);
  drawTrack(tracks[0],sample(A,t));
  drawTrack(tracks[1],b);
  all('.clock').forEach(el=>text(el,t.toFixed(2)+' s'));
  all('.scrub').forEach(el=>{
    el.value=t/duration()*1000;
    el.setAttribute('aria-valuetext',t.toFixed(2)+' '+(Lab.lang==='en' && t.toFixed(2)==='1.00'?'second':L('time')));
  });
  const fill=workWidth*b.x/B.d;
  $('workLane').firstElementChild.style.left=fill+'px';
  $('workLane').style.setProperty('--length',fill+'px');
  $('done').setAttribute('width',fill);
  $('head').setAttribute('transform',`translate(${44+fill} 0)`);
  const work=B.E-b.left;
  text($('initial'),B.E+' J');
  text($('taken'),short(work,4)+' J');
  text($('left'),short(b.left,4)+' J');
  const x=short(b.x,4), w=short(work,4);
  const equals=Math.abs(+x*B.f-w)<1e-10;
  text($('product'),`${B.f} N × ${x} m ${equals?'=':'≈'} ${w} J`);
  all('.play').forEach(el=>text(el,L(playing?'pause':t>=duration()?'rewind':'play')));
}
function tick(now) {
  if(!playing) return;
  if(last) t=Math.min(duration(),t+Math.min(80,now-last)/1000*Math.max(.45,duration()/7));
  last=now;
  if(t>=duration()) playing=false;
  updateMotion();
  if(playing) frame=requestAnimationFrame(tick);
}
function seek(time,run=false) {
  cancelAnimationFrame(frame);
  last=0;
  t=time;
  playing=run;
  updateMotion();
  if(playing) frame=requestAnimationFrame(tick);
}
function refresh() {
  dial('speed',B.v,'v');
  dial('mass',B.m,'kg');
  dial('force',B.f,'n');
  dial('force2',B.f,'n');
  setupTracks();
  describe();
  logRows();
  workChart();
  energyChart();
  updateMotion();
}
function select(run,animate=false) {
  B=run;
  playing=false;
  cancelAnimationFrame(frame);
  t=animate&&!reduced.matches?0:duration();
  refresh();
  if(t===0) seek(0,true);
}
function photoLabel() {
  text($('highlight'),L($('overlay').hasAttribute('hidden')?'show':'hide'));
  $('ride').alt=L('photo');
  $('highlight').setAttribute('aria-pressed',!$('overlay').hasAttribute('hidden'));
}

// Native sliders also work by keyboard. Restore the whole trial on a cancelled gesture.
function slider(input,edit) {
  let before=null, cancelled=false;
  function rollback(e) {
    if(!before || (e.pointerId!=null && before.id!==e.pointerId)) return;
    const saved=before;
    before=null;
    cancelled=true;
    B=saved.B;
    t=saved.t;
    refresh();
    seek(t,saved.playing && !document.hidden && !reduced.matches);
  }
  input.addEventListener('pointerdown',e=>{
    if(!e.isPrimary || e.button!==0) return;
    cancelled=false;
    before={B,t,playing,id:e.pointerId};
  });
  // Capture the release even if the pointer leaves the range.
  window.addEventListener('pointerup',e=>{
    if(before?.id===e.pointerId) before=null;
  },true);
  input.addEventListener('pointercancel',rollback);
  input.addEventListener('lostpointercapture',rollback);
  window.addEventListener('blur',rollback);
  input.addEventListener('keydown',e=>{
    if(e.key==='Escape') rollback(e);
    else cancelled=false;
  });
  input.addEventListener('input',()=>{
    // Some engines deliver another native range input after a cancelled drag.
    if(cancelled) refresh();
    else edit(+input.value);
  });
}
function connect() {
  all('.play').forEach(el=>el.onclick=()=>t>=duration()?seek(0):seek(t,!playing));
  all('.replay').forEach(el=>el.onclick=()=>seek(0,true));
  all('.scrub').forEach(el=>slider(el,value=>seek(value*duration()/1000)));
  for(const id of ['mass','speed','force','force2','point']) {
    slider($(id),value=>{
      const key=id==='point'?axis:id;
      select(trial(key==='mass'?value:B.m,key==='speed'?value:B.v,key.startsWith('force')?value:B.f));
    });
  }
  for(const [id,run] of Object.entries(presets)) {
    $(id).onclick=()=>{axis=id==='fast'?'speed':'mass';select(run,true);};
  }
  $('compareTime').onclick=()=>{
    const play=document.querySelector('.night .play');
    play.focus({preventScroll:true});
    $('strip').scrollIntoView({behavior:'instant'});
    select(trial(1,2,1),true);
  };
  $('bySpeed').onclick=()=>{axis='speed';energyChart();};
  $('byMass').onclick=()=>{axis='mass';energyChart();};
  $('reset').onclick=()=>{
    history=[]; serial=0; axis='speed'; $('status').textContent='';
    select(presets.fast,true);
  };
  $('pin').onclick=()=>{
    history.unshift({n:++serial,run:B});
    history.length=Math.min(3,history.length);
    refresh();
    $('status').textContent=L('pin')+' #'+serial;
  };
  $('clear').onclick=()=>{
    history=[];
    refresh();
    $('status').textContent=L('clear');
    $('pin').focus({preventScroll:true});
  };
  $('log').onclick=e=>{
    const n=Number(e.target.closest('button')?.dataset.run);
    const h=history.find(item=>item.n===n);
    if(!h) return;
    select(h.run);
    $('log').querySelector('[data-run="'+n+'"]').focus({preventScroll:true});
    $('status').textContent=L('restored')+' #'+n;
  };
  $('highlight').onclick=()=>{$('overlay').toggleAttribute('hidden');photoLabel();};
  const lost=()=>{$('missing').hidden=false;$('ride').parentElement.hidden=true;$('highlight').hidden=true;};
  $('ride').onerror=lost;
  if($('ride').complete&&!$('ride').naturalWidth) lost();
  let graphWidth=0;
  const resize = new ResizeObserver(([entry])=>{
    if(graphWidth===entry.contentRect.width) return;
    graphWidth=entry.contentRect.width;
    workChart();
    energyChart();
    updateMotion();
  });
  // The track has the graph's width and a fixed height. Resizing the SVG
  // therefore cannot trigger another notification in the same frame.
  resize.observe(document.querySelector('.workTrack'));
  document.addEventListener('visibilitychange',()=>{if(document.hidden && playing) seek(t);});
  reduced.addEventListener('change',()=>{if(reduced.matches && playing) seek(t);});
}


const questions=[
  {
    q:pair('When should you measure entry speed?','记录过门速度时，应读哪个时刻的速度？'),
    options:[pair('As the cart crosses zero','小车经过零刻度时'),pair('Halfway along the trail','滑行到光痕中点时'),pair('When the cart stops','小车刚停下时')],
    answer:0,explain:pair('Braking starts at the gate. Later readings already include some slowing.','车过门时开始制动。之后的读数已经受制动影响。')
  },
  {
    q:pair('To test mass alone, which two settings must stay fixed?','只研究质量的影响，哪两个条件要保持不变？'),
    options:[pair('Mass and gate speed','质量和过门速度'),pair('Gate speed and brake force','过门速度和制动力'),pair('Stopping distance and time','停车距离和时间')],
    answer:1,explain:pair('Vary the ballast. The same speed and brake let distance reveal the effect of mass.','改变配重，保持速度和制动力相同。这样才能从停车距离看出质量的影响。')
  },
  {
    q:pair('A 2 N brake stops a cart in 4 m. How much kinetic energy did it remove?','制动力为 2 牛，小车滑行 4 米停下。动能减少了多少？'),
    options:[pair('2 J','2 焦'),pair('6 J','6 焦'),pair('8 J','8 焦')],
    answer:2,explain:pair('The rectangle measures 2 N by 4 m. Its area represents 8 J of energy transferred.','长方形的高代表 2 牛，宽代表 4 米。面积表示转移了 8 焦能量。')
  },
  {
    q:pair('Why is the work done by the brake negative?','为什么制动力做负功？'),
    options:[pair('The force points against the motion','制动力与运动方向相反'),pair('The force gets smaller','制动力越来越小'),pair('The trail gets longer','光痕越来越长')],
    answer:0,explain:pair('The force points backward while the cart moves forward. It takes kinetic energy from the cart. The rectangle shows the amount removed.','制动力向后，车向前，所以制动力做负功。长方形面积表示动能减少了多少。')
  },
  {
    q:pair('Speed rises from 2 to 4 m/s. Mass and brake force stay fixed. If the original stopping distance was 1 m, what is the new distance?','速度从每秒 2 米增至每秒 4 米。质量和制动力不变。原来的 1 米停车距离变成多少？'),
    options:[pair('2 m','2 米'),pair('4 m','4 米'),pair('8 m','8 米')],
    answer:1,explain:pair('Kinetic energy scales with speed squared. Twice the speed gives four times the energy and distance.','动能与速度的平方成正比。速度加倍，动能和停车距离都变成原来的四倍。')
  },
  {
    q:pair('Both stop in 1 m. A uses 2 N and B uses 4 N. Which started with more energy?','两车都滑行 1 米停下。A 用 2 牛制动，B 用 4 牛。哪辆车的初动能更大？'),
    options:[pair('A','A 车'),pair('They started equal','两车一样大'),pair('B','B 车')],
    answer:2,explain:pair('B’s brake removes 4 J in that meter. A’s removes only 2 J. Distance alone misses the difference.','这一米中，B 车减少了 4 焦动能，A 车只减少了 2 焦。只看距离会漏掉这个差别。')
  },
  {
    q:pair('At fixed speed, which graph shows energy against mass?','速度不变，动能随质量变化的图像是什么样的？'),
    options:[pair('A rising straight line through zero','过原点的上升直线'),pair('A horizontal line','水平直线'),pair('A curve that gets steeper','越来越陡的曲线')],
    answer:0,explain:pair('Each equal addition of mass adds equal energy. Double the mass and the energy doubles.','质量每增加相同的量，动能的增加量就相同。质量加倍，动能也加倍。')
  },
  {
    q:pair('Why do the spark gaps shrink near the stop?','快停车时，光点间距为什么越来越小？'),
    options:[pair('The gate moves','光电门移动了'),pair('The cart covers less distance each quarter second','小车每四分之一秒走的距离变短了'),pair('The sparks appear more often','光点出现得更频繁了')],
    answer:1,explain:pair('The time between sparks stays fixed. Smaller gaps show that the cart is slowing down.','相邻光点的时间间隔不变。间距变小，说明车速在减小。')
  }
];

Lab.ready(()=>{
  if(reduced.matches) t=duration();
  const quiz=$('quiz');
  Lab.quiz(quiz,questions,{count:questions.length});
  const prompt=quiz.querySelector('.qtext'), next=quiz.querySelector('.qnext');
  prompt.tabIndex=-1;
  quiz.querySelector('.feedback').setAttribute('role','status');
  quiz.querySelector('.explain').id='explanation';
  next.setAttribute('aria-describedby','explanation');
  quiz.addEventListener('click',e=>{
    if(e.target.closest('.opt')) next.focus({preventScroll:true});
    else if(e.target.closest('.qnext')) prompt.focus();
  });
  // Before publication the shared catalog omits this topic from navigation.
  if(!Lab.topic){
    const back=document.createElement('a');
    back.href='../index.html#physics';
    back.setAttribute('data-lab-link','');
    back.dataset.zh=words.return.zh;
    back.textContent=words.return.en;
    document.querySelector('.lab-footer').prepend(back);
    Lab.translate(back.parentElement);
  }
  connect();
  Lab.onLang(()=>{
    if(!Lab.topic) document.title=L('title')+' · '+Lab.L(Lab.UI.home);
    refresh();
    photoLabel();
    $('status').textContent='';
  });

  const fixed=all('header [data-zh],header [data-zh-html],main [data-zh],main [data-zh-html],main [data-nav]').map(el=>{
    const d=el.dataset;
    return pair(d.enHtml??d.en??d.nav??el.textContent,d.zhHtml??d.zh??d.navZh);
  });
  const templates=[Lab.UI.q,Lab.UI.done].map(item=>pair(
    item.en.replace(/\{[nst]\}/g,'…'),item.zh.replace(/\{[nst]\}/g,'…')
  ));
  const clips=[...fixed,...Object.values(words),...templates,pair('CC BY-SA 3.0','CC BY-SA 3.0'),Lab.UI.right,Lab.UI.nextQ,Lab.UI.again];
  const rows=(items,langs)=>items.flatMap(item=>langs.map(lang=>[Lab.speechNorm(item[lang]),lang]));
  Lab.readAll(()=>rows(clips,[Lab.lang]));
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    const pool=questions.flatMap(q=>{
      const correct=q.options[q.answer];
      return [q.q,...q.options,q.explain,pair(Lab.UI.wrong.en+correct.en,Lab.UI.wrong.zh+correct.zh)];
    });
    Lab.registerPool(rows([...clips,...pool],['en','zh']));
  }
  if(!reduced.matches) seek(0,true);
});
})();

