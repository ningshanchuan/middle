/* An illustrative estuary model. No station calibration or operational threshold. */
(() => {
 'use strict';
 const B = (en, zh) => ({ en, zh });
 const staticTexts=[...document.querySelectorAll('[data-zh]')].filter(el=>!el.closest('[data-read-live]')).map(el=>[el.textContent,el.dataset.zh]);
 Lab.readAll(()=>staticTexts.flatMap(([en,zh])=>[[en,'en'],[zh,'zh']]));
 const TEXT = {
  pause:B('Pause','暂停'), play:B('Play cycle','播放周期'), add:B('Add freshwater','增加淡水'), undo:B('Restore previous flow','恢复原先流量'), lowerFlow:B('Compare with 1,000 m³/s','比较 1,000 m³/s 来水'),
  show:B('Mark lower-salinity windows','标出低盐时段'), hide:B('Hide window marks','隐藏时段标记'),
  below:B('Below teaching threshold','低于教学阈值'), above:B('At or above teaching threshold','达到或高于教学阈值'),
  base:B('Change flow to compare at the same tidal position.','改变流量，在同一潮汐时刻比较。'),
  higher:B('Higher freshwater flow shifts the salty layer seaward in this model.','在此模型中，增加淡水流量使咸水层向海退去。'),
  lower:B('Lower freshwater flow shifts the salty layer inland in this model.','在此模型中，减少淡水流量使咸水层向内陆伸入。'),
  none:B('No interval falls below the teaching threshold in this cycle.','此周期没有低于教学阈值的时段。'),
  sceneTitle:B('A two-layer estuary','双层河口示意'),
  sceneDesc:B('River water flows toward the sea above a salty lower layer. A white intake samples at a fixed depth.','较淡的河水在咸水层上方向海流动。白色取水口在固定深度采样。'),
  graphTitle:B('Intake salinity over a model cycle','模型周期内的取水口盐度'),
  graphDesc:B('The solid curve uses the controls above. The dashed horizontal line is a fictional threshold. The vertical line marks the current time.','实线由上方控件决定。水平虚线表示虚构阈值。竖线标出当前时刻。'),
  axis:B('Salinity (g/kg)','盐度（g/kg）'),timeAxis:B('Cycle time (h)','周期时刻（h）'),
  pageTitle:B('Saltwater at Pearl River intakes · Genius Classroom','珠江口的咸潮和取水时段 · 天才课堂'),
  next:B('Next question ▶','下一题 ▶'),again:B('Play again ↺','再来一轮 ↺'),right:B('✅ Correct!','✅ 答对了！')
 };
 const QUIZ = [
  {q:B('What does a discharge of 1,000 m³/s describe?','流量 1,000 m³/s 表示什么？'),options:[B('Water volume passing a cross-section each second','每秒通过断面的水体积'),B('Salt mass in each liter','每升水中的盐质量'),B('Distance from the sea','距海洋的距离')],answer:0,explain:B('Discharge is volume per unit time. Salinity describes dissolved salt content.','流量是单位时间的水体积。盐度描述溶解盐的含量。')},
  {q:B('At equal temperature, why can seawater form a lower layer?','相同温度下，海水为什么可形成底层水？'),options:[B('Saltier water is denser','较咸的水密度较大'),B('Salt removes gravity','盐消除了重力'),B('River water cannot mix with seawater','河水完全不能与海水混合')],answer:0,explain:B('Greater salinity raises density at equal temperature. Mixing still occurs.','相同温度下，盐度增加会提高密度。两种水仍会发生混合。')},
  {q:B('Hold tide and intake location constant. What does higher flow do in this model?','潮汐与取水位置不变。此模型中增加流量有什么影响？'),options:[B('Moves the salty layer seaward','使咸水层向海退去'),B('Always raises intake salinity','总使取水口盐度升高'),B('Changes discharge into a salt concentration','把流量变成盐浓度')],answer:0,explain:B('The model reduces salt-layer length as discharge rises. The below-threshold duration can increase or stay unchanged.','模型中，流量增加使咸水层缩短。低于阈值的时长可能增加，也可能不变。')},
  {q:B('What does the model’s 1.0 g/kg line represent?','模型中的 1.0 g/kg 线代表什么？'),options:[B('A fictional line for comparing scenarios','用于比较情景的虚构界线'),B('A drinking-water safety guarantee','饮用水安全保证'),B('Measured data from Pinggang station','平岗泵站的实测数据')],answer:0,explain:B('The line is a teaching choice. It cannot establish water safety or an actual intake rule.','这条线是教学设定，不能判断饮水安全或真实取水条件。')},
  {q:B('The December 4 notice targets over 2,200 m³/s at Wuzhou. What can this establish?','12 月 4 日通知提出梧州段超过 2,200 m³/s。这能说明什么？'),options:[B('A planned daily mean discharge target','计划的日均流量目标'),B('Every estuary intake had low salinity that day','当天所有河口取水口盐度都低'),B('The salinity was 2,200 g/kg','盐度为 2,200 g/kg')],answer:0,explain:B('The notice gives a target at a named river section. Local intake results require later evidence.','通知给出指定河段的目标。当地取水结果需要后续证据。')},
  {q:B('The later report gives 21.49 million m³. Which quantity is this?','后来报道中的 2,149 万 m³ 是哪个量？'),options:[B('Freshwater volume drawn during the operation','本轮调度期间抽取的淡水体积'),B('Salt concentration at an intake','取水口盐浓度'),B('The daily mean discharge at Wuzhou','梧州段日均流量')],answer:0,explain:B('Cubic meters measure volume. Cubic meters per second measure discharge.','立方米表示体积。立方米每秒表示流量。')},
  {q:B('What measurement is needed to check an actual intake window?','核实真实取水时段需要哪项观测？'),options:[B('A continuous, timed water-quality record at the intake depth','取水深度处带时间的连续水质记录'),B('Only the color of a satellite image','只看卫星影像中的颜色'),B('Only an upstream release target','只看上游下泄目标')],answer:0,explain:B('Time and sampling depth link water-quality measurements to the intake. Surface imagery cannot provide that record.','时间和采样深度把水质观测与取水口对应起来。地表影像无法提供这种记录。')},
  {q:B('Why keep reservoirs connected to the water-supply system?','供水系统为什么要连接水库？'),options:[B('Stored water can help supply people between suitable intake windows','蓄水可帮助度过不宜取水的时段'),B('A reservoir guarantees zero salt without testing','水库无须检测就能保证无盐'),B('Storage makes all tides stop','蓄水可让所有潮汐停止')],answer:0,explain:B('Storage buffers changes in intake availability. Treatment, monitoring, and other water needs still matter.','蓄水可调节取水条件变化带来的影响。仍需处理、监测并考虑其他用水需求。')}
 ];
 // Fixed pools only. Numeric readouts and generated time intervals are never registered.
 if (window.Lab && Lab.collectAll && Lab.registerPool) {
  Lab.registerPool([...Object.values(TEXT), ...QUIZ.flatMap(q => [q.q, ...q.options, q.explain])].flatMap(t => [[t.en,'en'],[t.zh,'zh']]));
 }
 Lab.readAll(() => Object.values(TEXT).flatMap(t => [[t.en,'en'],[t.zh,'zh']]));
 Lab.readAll(() => QUIZ.flatMap(q => ['en','zh'].map(lang => [(lang==='zh'?'❌ 不对，正确答案：':'❌ Not quite. Answer: ')+q.options[q.answer][lang],lang])));

 Lab.ready(() => {
  const $ = id => document.getElementById(id), L = key => Lab.L(TEXT[key]);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const defaults = { q:1000, a:1, d:30, t:0 };
  const state = { ...defaults, running:!reduced.matches, marked:false, reference:false };
  let current, reference, visible = true, last = 0, graphWidth = 800, boostPrevious = null;
  const threshold = 1, period = 12;
  const length = (t, q=state.q, a=state.a) => Math.max(4, Math.min(58,44-.012*q+10*a*Math.sin(2*Math.PI*t/period)));
  const boundary = (d, len) => 300-150*Math.pow(Math.max(0,1-d/len),.65);
  const salt = (t, q=state.q, a=state.a, d=state.d) => .05+19.95/(1+Math.exp((boundary(d,length(t,q,a))-250)/6));
  const xOfDistance = d => 25+(60-d)/60*910;
  function intervals(q) {
   const edges = [0,3,9,12], roots = [0,12];
   for (let j=0;j<edges.length-1;j++) {
    let lo=edges[j], hi=edges[j+1], f=salt(lo,q)-threshold, g=salt(hi,q)-threshold;
    if (f*g<0) {
     for (let k=0;k<35;k++) { const mid=(lo+hi)/2, fm=salt(mid,q)-threshold; if (f*fm<=0) hi=mid; else {lo=mid;f=fm;} }
     roots.push((lo+hi)/2);
    }
    if (Math.abs(g)<1e-12 && hi>0 && hi<12) roots.push(hi);
   }
   roots.sort((a,b)=>a-b);
   return roots.slice(0,-1).flatMap((v,i)=>salt((v+roots[i+1])/2,q)<threshold ? [[v,roots[i+1]]] : []);
  }
  function stats(q) {
   const windows=intervals(q);
   return { windows, duration:windows.reduce((n,p)=>n+p[1]-p[0],0), min:salt(9,q),max:salt(3,q) };
  }
  function plot() { return {l:42,r:graphWidth-12,t:30,b:206}; }
  function xy(t,s) {const p=plot();return [p.l+t/12*(p.r-p.l),p.b-s/20*(p.b-p.t)];}
  function curve(q) {return Array.from({length:241},(_,i)=>{const t=i/20;const [x,y]=xy(t,salt(t,q));return `${i?'L':'M'}${x.toFixed(2)},${y.toFixed(2)}`;}).join(' ');}
  const rangeText = s => `${s.min.toFixed(2)} / ${s.max.toFixed(2)} g/kg`;
  const timeText = n => `${n.toFixed(2)} h`;
  const number = n => n.toLocaleString(Lab.lang==='zh'?'zh-CN':'en-US');
  function axes() {
   $('sceneSvg').setAttribute('preserveAspectRatio',matchMedia('(max-width:560px)').matches?'none':'xMidYMid meet');
   $('sceneSvg').style.setProperty('--scene-font',`${Math.max(17,14*960/$('sceneSvg').clientWidth)}px`);
   graphWidth=Math.max(310,Math.round($('graph').clientWidth));
   $('graph').setAttribute('viewBox',`0 0 ${graphWidth} 250`);
   $('graph').setAttribute('data-read-live','');
   const p=plot();
   const grid = [0,5,10,15,20].map(s=>{const [,y]=xy(0,s);return `<path class="grid" d="M${p.l} ${y}H${p.r}"/><text x="${p.l-9}" y="${y+5}" text-anchor="end">${s}</text>`;}).join('');
   const ticks=[0,3,6,9,12].map(t=>{const [x]=xy(t,0);return `<text x="${x}" y="227" text-anchor="middle">${t}</text>`;}).join('');
   $('graphGrid').innerHTML=grid+ticks+`<text x="${p.l}" y="17">${L('axis')}</text><text x="${p.r}" y="248" text-anchor="end">${L('timeAxis')}</text>`;
   const y=xy(0,threshold)[1];$('thresholdLine').setAttribute('d',`M${p.l} ${y}H${p.r}`);
  }
  function renderCurves() {
   current=stats(state.q); reference=stats(1000);
   $('tracePath').setAttribute('d',curve(state.q));$('refPath').setAttribute('d',curve(1000));
   $('refPath').toggleAttribute('hidden',!state.reference);$('referenceRow').hidden=!state.reference;
   $('tableFlow').textContent=`${number(state.q)} m³/s`;
   $('tableRange').textContent=rangeText(current);$('tableDuration').textContent=timeText(current.duration);
   $('refRange').textContent=rangeText(reference);$('refDuration').textContent=timeText(reference.duration);
   $('durationValue').textContent=timeText(current.duration);
   const p=plot();
   $('windowRects').innerHTML=state.marked?current.windows.map(([a,b])=>`<rect class="window" x="${xy(a,0)[0]}" y="${p.t}" width="${xy(b,0)[0]-xy(a,0)[0]}" height="${p.b-p.t}"/>`).join(''):'';
   $('windowBox').hidden=!state.marked;
   $('windowTimes').hidden=!current.windows.length;
   $('windowTimes').textContent=current.windows.map(([a,b])=>`${a.toFixed(2)}–${b.toFixed(2)} h`).join(' · ');
   // Empty-state teaching text stays outside the live-data element.
   let empty=$('noWindows');
   if (!empty) {empty=document.createElement('p');empty.id='noWindows';$('windowBox').appendChild(empty);}
   empty.hidden=!!current.windows.length;empty.textContent=L('none');
   $('effect').textContent=L(state.q>1000?'higher':state.q<1000?'lower':'base');
   $('mark').textContent=L(state.marked?'hide':'show');$('mark').setAttribute('aria-pressed',String(state.marked));
  }
  function playbackUI() {
   $('pause').textContent=L(state.running?'pause':'play');
   $('pause').setAttribute('aria-pressed',String(!state.running));
   $('exhibit').dataset.running=String(state.running && visible && !document.hidden);
  }
  function renderMoment() {
   const len=length(state.t), salinity=salt(state.t);
   // Both the visible layer and numeric sample use boundary(), with identical geometry.
   const pts=Array.from({length:81},(_,i)=>{const d=len*(1-i/80);return [xOfDistance(d),boundary(d,len)];});
   const edge=pts.map(([x,y],i)=>`${i?'L':'M'}${x.toFixed(2)} ${y.toFixed(2)}`).join(' ');
   $('saltEdge').setAttribute('d',edge);
   $('saltShape').setAttribute('d',`${edge} L935 300Z`);
   const frontX=xOfDistance(len), intakeX=xOfDistance(state.d);
   $('frontGroup').setAttribute('transform',`translate(${frontX} 0)`);
   $('mobileIntake').style.left=`${intakeX/960*100}%`;
   $('mobileTip').style.left=`${Math.max(20,Math.min(80,frontX/960*100))}%`;
   $('intakeGroup').setAttribute('transform',`translate(${intakeX} 0)`);
   $('intakeLabel').setAttribute('x',intakeX);
   $('sampleDot').setAttribute('fill',salinity<threshold?'#75e2c8':'#ffc47d');
   const arrowStart=xOfDistance(len*.12), arrowEnd=xOfDistance(len*.55);
   $('lowerArrow').children[0].setAttribute('d',`M${arrowStart} 279H${arrowEnd}`);
   $('lowerArrow').children[1].setAttribute('d',`m${arrowEnd+15} 272-15 7 15 7`);
   const top=90-4*state.a*Math.sin(state.t*Math.PI/6);
   $('surface').setAttribute('d',`M25 ${top}Q200 ${top-3} 380 ${top}T935 ${top}`);
   $('time').value=state.t;
   $('flowValue').textContent=`${number(state.q)} m³/s`;$('tideValue').textContent=`${state.a.toFixed(1)} ×`;
   $('positionValue').textContent=`${state.d} km`;$('timeValue').textContent=timeText(state.t);
   // Preserve the side of the threshold when rounding would display exactly 1.00.
   const saltText=Math.abs(salinity-threshold)<.005?(salinity<threshold?'< 1.00':'≥ 1.00'):salinity.toFixed(2);
   $('salinityValue').textContent=`${saltText} g/kg`;
   $('frontValue').textContent=`${len.toFixed(1)} km`;
   const status=L(salinity<threshold?'below':'above');
   if ($('intakeState').dataset.shown!==status) $('intakeState').textContent=$('intakeState').dataset.shown=status;
   const [x,y]=xy(state.t,salinity),p=plot();
   $('cursorLine').setAttribute('d',`M${x} ${p.t}V${p.b}`);$('cursorDot').setAttribute('cx',x);$('cursorDot').setAttribute('cy',y);
   $('boost').textContent=L(boostPrevious!==null?'undo':state.q>=2000?'lowerFlow':'add');$('boost').setAttribute('aria-pressed',String(boostPrevious!==null));
   for(const [id,text] of [['flow',`${number(state.q)} ${Lab.lang==='zh'?'立方米每秒':'cubic meters per second'}`],['tide',`${state.a.toFixed(1)} ${Lab.lang==='zh'?'倍':'times'}`],['position',`${state.d} ${Lab.lang==='zh'?'千米':'kilometers'}`],['time',`${state.t.toFixed(2)} ${Lab.lang==='zh'?'小时':'hours'}`]])$(id).setAttribute('aria-valuetext',text);
  }
  function renderAll() {axes();renderCurves();renderMoment();playbackUI();}
  const controls=[['flow','q'],['tide','a'],['position','d'],['time','t']];
  for(const [id,key] of controls) {
   const el=$(id);let start, cancelled=false;
   el.setAttribute('aria-describedby','controlHint');
   const cancel=()=>{if(!start)return;state[key]=start.value;el.value=start.value;state.t=start.t;state.running=start.running;boostPrevious=start.boost;start=null;cancelled=true;last=0;renderAll();};
   el.addEventListener('pointerdown',()=>{cancelled=false;start={value:state[key],running:state.running,t:state.t,boost:boostPrevious};state.running=false;playbackUI();});
   el.addEventListener('keydown',e=>{if(e.key==='Escape'){if(start)e.preventDefault();cancel();}else cancelled=false;});
   el.addEventListener('input',()=>{if(cancelled){el.value=state[key];return;}state[key]=+el.value;if(key==='q')boostPrevious=null;state.running=false;playbackUI();if(key!=='t')renderCurves();renderMoment();});
   el.addEventListener('pointercancel',cancel);
   el.addEventListener('lostpointercapture',cancel);
   window.addEventListener('pointerup',()=>{start=null;},true);
   window.addEventListener('blur',cancel);
  }
  $('boost').onclick=()=>{if(boostPrevious!==null){state.q=boostPrevious;boostPrevious=null;}else{boostPrevious=state.q;state.q=state.q>=2000?1000:2000;}$('flow').value=state.q;renderCurves();renderMoment();};
  $('pause').onclick=()=>{state.running=!state.running;last=0;playbackUI();};
  function reset(run) {Object.assign(state,defaults,{running:run,marked:false,reference:false});boostPrevious=null;for(const [id,key] of controls)$(id).value=state[key];$('reference').checked=false;last=0;renderAll();}
  $('reset').onclick=()=>reset(false);$('replay').onclick=()=>reset(true);
  $('mark').onclick=()=>{state.marked=!state.marked;renderCurves();};
  $('reference').onchange=()=>{state.reference=$('reference').checked;renderCurves();};
  if(window.IntersectionObserver) new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;last=0;playbackUI();},{threshold:.05}).observe($('exhibit'));
  document.addEventListener('visibilitychange',()=>{last=0;playbackUI();});
  reduced.addEventListener('change',()=>{if(reduced.matches){state.running=false;playbackUI();}});
  function frame(now) {
   if(state.running && visible && !document.hidden) {
    if(last)state.t=(state.t+Math.min((now-last)/1000,.1)*.45)%period;
    renderMoment();
   }
   last=now;requestAnimationFrame(frame);
  }
  let resizePending=false;
  new ResizeObserver(()=>{if(!resizePending){resizePending=true;requestAnimationFrame(()=>{resizePending=false;renderAll();});}}).observe($('graph'));
  Lab.onLang(()=>{
   document.title=L('pageTitle');
   for(const key of ['sceneTitle','sceneDesc','graphTitle','graphDesc'])$(key).textContent=L(key);
   const image=document.querySelector('img[data-zh-alt]');if(!image.dataset.enAlt)image.dataset.enAlt=image.alt;image.alt=Lab.lang==='zh'?image.dataset.zhAlt:image.dataset.enAlt;
   renderAll();
  });
  Lab.quiz($('intakeQuiz'),QUIZ,{count:8});
  const quiz=$('intakeQuiz');quiz.querySelector('.feedback').setAttribute('role','status');
  const markQuizLive=()=>quiz.querySelectorAll('.qtext [data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
  new MutationObserver(markQuizLive).observe(quiz,{childList:true,subtree:true});markQuizLive();
  quiz.addEventListener('click',e=>{if(e.target.closest('.opt'))quiz.querySelector('.qnext').focus({preventScroll:true});else if(e.target.closest('.qnext'))quiz.querySelector('.opt')?.focus({preventScroll:true});});
  renderAll();requestAnimationFrame(frame);
  // Read-only diagnostics used by the lesson's browser checks.
  window.EstuaryLesson = Object.freeze({snapshot:()=>({...state,salinity:salt(state.t),length:length(state.t),duration:current.duration,windows:current.windows.map(p=>p.slice())}),evaluate:(t,q,a,d)=>({salinity:salt(t,q,a,d),length:length(t,q,a)})});
 });
})();
