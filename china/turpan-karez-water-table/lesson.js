(() => {
 'use strict';
 const B=(en,zh)=>({en,zh});
 const words={
  flow:B('Water reaches the outlet','水可沿下坡路径到达出口'),
  flowWhy:B('A groundwater-contact reach connects to the outlet through a continuously falling floor. The dashes trace that route.','接触地下水的渠段，经连续下坡的渠底连接出口。短线标出这条输水路径。'),
  dry:B('Groundwater contact is lost','暗渠失去地下水接触'),
  dryWhy:B('Every tunnel floor lies at or above the local water table. This model has no groundwater inflow.','各处渠底都不低于当地水位。本模型中，暗渠没有地下水流入。'),
  rise:B('Contact remains; a flat or rising reach interrupts delivery','仍有地下水接触，平段或高点影响输水'),
  riseWhy:B('Some floor touches groundwater. Flat or rising reaches interrupt every continuously falling route. Ponding is outside this model.','部分渠底接触地下水。平段或上坡段使路径不再连续下坡。本模型未模拟积水过程。'),
  partial:B('Some contact reaches can supply the outlet','部分接触渠段可向出口供水'),
  partialWhy:B('A downstream contact reach has a falling route. Flat or rising reaches interrupt routes from other contact reaches.','下游有接触渠段经下坡路径连接出口。另一些接触渠段的路径受到平段或高点影响。'),
  pause:B('Pause animations','暂停动画'), resume:B('Resume animations','继续动画'), reduced:B('Reduced motion','已减少动态效果'),
  unsaved:B('No saved line. Save one before changing the water level.','尚未保存水位线。改变水位前，可先保存一条。'),
  saved:B('Saved line shown as pale dots. Change the water level to compare.','浅色点线表示已保存水位。改变水位即可比较。'),
  yes:B('Below water','低于水位'), no:B('Above water','高于水位'), level:B('At water level','与水位相平'), outlet:B('Outlet','出口'),
  a:B('A tunnel depth below land','A 点暗渠距地面的深度'),b:B('B tunnel depth below land','B 点暗渠距地面的深度'),c:B('C tunnel depth below land','C 点暗渠距地面的深度'),
  diagram:B('A karez beneath sloping land','倾斜地面下的坎儿井'),
  diagramDesc:B('The dashed water table, tunnel floor, and fixed land use the same elevation reference. Three handles adjust depth.','虚线水位、渠底和固定地面采用同一高程基准。三个圆点用于调整深度。'),
  fan:B('A schematic alluvial fan and oasis, without map scale','冲积扇与绿洲示意图，无地图比例'),
  shaft:B('A shaft used to lift excavated material and reach a tunnel','竖井用于提土和通向暗渠'),
  modelAlt:B('Museum scale model: rows of shaft openings lead from a mountain front toward fields and a pond.','博物馆沙盘：成列的井口从山前通向农田与蓄水池。'),
  galleryAlt:B('A lit underground museum gallery in Turpan, photographed in 2005.','2005 年拍摄的吐鲁番博物馆地下展廊，灯光照亮通道。'),
  photoFail:B('The photograph could not load. Its description and source link remain available below.','照片未能加载。下方仍可阅读说明并打开原始文件。')
 };
 const questions=[
  {q:B('What marks the top of the saturated zone?','饱和带的上界叫什么？'),options:[B('The water table','地下水位'),B('The land surface','地面'),B('The bottom of every shaft','每个竖井的底部')],answer:0,explain:B('Below the water table, connected pores and cracks are filled with water. Groundwater occupies these spaces.','地下水位以下，孔隙和裂隙充满水。地下水就储存在这些空间中。')},
  {q:B('What lets collected water move toward the outlet?','进入暗渠的水靠什么流向出口？'),options:[B('Gravity along a falling tunnel','重力和向下倾斜的暗渠'),B('Wind blowing down every shaft','从每个竖井吹入的风'),B('Desert heat pushing water uphill','沙漠热量把水推向高处')],answer:0,explain:B('A falling floor provides a gravity-flow route. The outlet emerges where the ground becomes low enough.','渠底沿流向降低，提供重力输水路径。地面降到相应高度时，暗渠露出地表。')},
  {q:B('At A, the floor is 8 m and the water table is 6 m. What follows?','A 点渠底高程为 8 米，水位为 6 米。结果怎样？'),options:[B('The floor is 2 m above the water table','渠底高出水位 2 米'),B('The floor is 2 m below the water table','渠底低于水位 2 米'),B('The water rises 14 m','水升高 14 米')],answer:0,explain:B('Subtract 6 from 8: the difference is 2 m. The floor is higher, so groundwater contact is lost.','8 减 6 等于 2 米。渠底比水位高，因此这里失去地下水接触。')},
  {q:B('What is a main purpose of the shafts?','竖井的主要用途是什么？'),options:[B('Provide access and remove excavated soil','供人通行和运出土石'),B('Make new groundwater','制造新的地下水'),B('Pump water using sunlight alone','仅靠阳光抽水')],answer:0,explain:B('Workers use shafts during excavation and maintenance. Groundwater enters where the underground works meet water-bearing ground.','竖井供开凿和维修使用。地下工程接触含水地层的地方才能有地下水渗入。')},
  {q:B('How can an alluvial fan help recharge groundwater?','冲积扇怎样有利于地下水补给？'),options:[B('Water infiltrates connected pores in sand and gravel','水沿砂砾层中连通的孔隙入渗'),B('Fan-shaped land creates water','扇状地形会产生水'),B('Every fan is an underground lake','每个冲积扇下面都是地下湖')],answer:0,explain:B('Streams deposit sediment at mountain fronts. Permeable sand and gravel allow some stream water to infiltrate.','河流在山前堆积沉积物。透水的砂砾层使一部分河水能够下渗。')},
  {q:B('Why bury much of the channel in a hot, dry place?','炎热干旱地区为什么把许多渠段修在地下？'),options:[B('Sheltering water reduces evaporation during transport','遮蔽水面，减少输水时的蒸发'),B('Burial makes recharge unlimited','埋在地下使补给无限增加'),B('Burial removes the need for maintenance','埋在地下就无需维护')],answer:0,explain:B('A buried channel reduces exposure to hot air. Water supply still depends on recharge and groundwater conditions.','暗渠减少水面与热空气的接触。水源仍取决于补给和地下水状况。')},
  {q:B('What can the 2005 scale-model photograph establish?','2005 年的沙盘照片能说明什么？'),options:[B('The displayed arrangement of shafts and fields','沙盘所展示的井口与农田排列'),B('The current discharge of all karez','所有坎儿井目前的出水量'),B('The exact depth of every real shaft','每口真实竖井的准确深度')],answer:0,explain:B('The photograph shows a museum display on that date. It has no usable scale for real shaft depths.','照片展示了当时的博物馆沙盘。图中没有可用于测量真实井深的标尺。')},
  {q:B('Why does this model report contact length, without a real discharge?','为什么模型报告接触长度，却不报告真实出水量？'),options:[B('Discharge also needs permeability, recharge, and channel information','出水量还需要透水性、补给和渠道资料'),B('Contact length always equals litres per second','接触长度总等于每秒出水升数'),B('Gravity can never move groundwater','重力无法使地下水移动')],answer:0,explain:B('Length describes geometry. Flow also depends on how easily water enters and moves through the system.','长度描述的是几何关系。流量还取决于水进入和流经工程的难易程度。')}
 ];

 // Illustrative geometry: horizontal metres, elevation metres; never a discharge calculation.
 const xs=[100,350,600,730], distances=[0,500,1000,1260], land=[14.5,10.5,6.2,1], baseWater=[10,7,4,-1.5];
 const defaults=[6.5,5.5,3.7], mins=[3.5,1.5,.4],maxs=[10.5,8.5,5];
 const state={depth:defaults.slice(),drop:0,shafts:true,saved:null,compare:null,paused:false};
 const $=s=>document.querySelector(s), local=o=>Lab.L(o), y=e=>430-20*e, eps=1e-8;
 const fixedText=(selector,text)=>{const el=$(selector);if(el.dataset.lastText!==text){el.textContent=text;el.dataset.lastText=text;}};
 const path=points=>points.map((p,i)=>(i?'L':'M')+p[0].toFixed(3)+' '+p[1].toFixed(3)).join(' ');
 const point=(i,t,es)=>[xs[i]+(xs[i+1]-xs[i])*t,y(es[i]+(es[i+1]-es[i])*t)];
 function calculate(depth=state.depth,drop=state.drop){
  const es=land.map((v,i)=>i<3?+(v-depth[i]).toFixed(6):1),ws=baseWater.map(v=>+(v-drop).toFixed(6));
  let contact=0,connected=0,start=null;const wet=[];
  for(let i=0;i<3;i++){
   const a=ws[i]-es[i],b=ws[i+1]-es[i+1];let t0=0,t1=1;
   if(a<=eps&&b<=eps)continue;
   if(a<=eps)t0=-a/(b-a);else if(b<=eps)t1=a/(a-b);
   t0=Math.max(0,Math.min(1,t0));t1=Math.max(0,Math.min(1,t1));
   if(t1-t0<eps)continue;
   const length=(distances[i+1]-distances[i])*(t1-t0);
   let downhill=true;for(let j=i;j<3;j++)if(es[j+1]>=es[j]-eps)downhill=false;
   wet.push({i,t0,t1,length,downhill});contact+=length;
   if(downhill){connected+=length;if(!start)start={i,t:t0};}
  }
  let route=[];if(start){route=[point(start.i,start.t,es)];for(let i=start.i+1;i<4;i++)route.push([xs[i],y(es[i])]);}
  return {es,ws,wet,contact,connected,route,status:contact<eps?'dry':!start?'rise':connected<contact-eps?'partial':'flow'};
 }
 window.Karez={state,calculate};
 const svgNS='http://www.w3.org/2000/svg';
 function addPath(host,d){const el=document.createElementNS(svgNS,'path');el.setAttribute('d',d);host.appendChild(el);}
 const fixedTexts=Object.values(words).concat(questions.flatMap(q=>[q.q,...q.options,q.explain]));
 // The shared block reader omits standalone labels, legends, links, and control buttons.
 // Capture their original English before translation; no slider values enter this pool.
 const staticTexts=[...document.querySelectorAll('header.kz-hero [data-zh],main [data-zh]')]
  .filter(el=>!el.closest('[data-read-live],svg'))
  .flatMap(el=>[[el.textContent.trim(),'en'],[el.dataset.zh,'zh']]);
 if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(fixedTexts.flatMap(o=>[[o.en,'en'],[o.zh,'zh']]).concat(staticTexts));
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function motion(){
  document.body.classList.toggle('kz-paused',state.paused||document.hidden);
  document.body.classList.toggle('kz-no-motion',reduced.matches);
  fixedText('#motionToggle',local(reduced.matches?words.reduced:state.paused?words.resume:words.pause));
  $('#motionToggle').disabled=reduced.matches;
  $('#motionToggle').setAttribute('aria-pressed',String(!state.paused&&!reduced.matches));
  // A reduced-motion preference always keeps the exhibit static.
 }
 function draw(){
  const m=calculate(),fmt=n=>n.toFixed(1),unit=Lab.lang==='zh'?'米':'m';
  $('#waterDrop').value=state.drop;$('#dropValue').textContent=`${state.drop?'−':''}${fmt(state.drop)} ${unit}`;
  $('#waterDrop').setAttribute('aria-valuetext',`${fmt(state.drop)} ${unit}`);
  const water=[[0,y(11.2-state.drop)],...xs.map((x,i)=>[x,y(m.ws[i])]),[800,y(-2.5-state.drop)]];
  $('#aquiferFill').setAttribute('d',path(water)+' L800 550 L0 550Z');$('#waterLine').setAttribute('d',path(water));
  const tunnel=path(xs.map((x,i)=>[x,y(m.es[i])]));$('#tunnelEdge').setAttribute('d',tunnel);$('#tunnelInner').setAttribute('d',tunnel);
  $('#contacts').replaceChildren();$('#routes').replaceChildren();
  m.wet.forEach(w=>addPath($('#contacts'),path([point(w.i,w.t0,m.es),point(w.i,w.t1,m.es)])));
  if(m.route.length)addPath($('#routes'),path(m.route));
  $('#openWater').setAttribute('stroke',m.route.length?'#18b1b8':'#856e51');$('#openTracers').style.visibility=m.route.length?'visible':'hidden';
  const count=Math.round(m.contact);
  $('#contactValue').textContent=(Lab.lang==='zh'?count.toLocaleString('zh-CN')+' 米':count.toLocaleString('en-US')+' m');
  fixedText('#flowState',local(words[m.status]));fixedText('#flowReason',local(words[m.status+'Why']));
  $('#modelTable').replaceChildren();
  m.es.forEach((e,i)=>{
   const tr=document.createElement('tr'),diff=m.ws[i]-e;
   const label=i<3?'ABC'[i]:local(words.outlet),touch=diff>eps?words.yes:Math.abs(diff)<eps?words.level:words.no;
   [label,fmt(land[i]),fmt(e),fmt(m.ws[i]),local(touch)].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.appendChild(td);});
   $('#modelTable').appendChild(tr);
  });
  'ABC'.split('').forEach((letter,i)=>{
   const input=$('#depth'+letter),button=$('#handle'+letter),h=y(m.es[i]);input.value=state.depth[i];$('#depth'+letter+'Value').textContent=fmt(state.depth[i])+' '+unit;
   input.setAttribute('aria-valuetext',fmt(state.depth[i])+' '+unit);
   button.style.left=(xs[i]/8)+'%';button.style.top=(h/4.9)+'%';
   button.setAttribute('aria-label',local(words[letter.toLowerCase()]));button.setAttribute('aria-valuenow',fmt(state.depth[i]));button.setAttribute('aria-valuetext',fmt(state.depth[i])+' '+unit);
   $('#shaft'+letter).setAttribute('d',`M${xs[i]} ${y(land[i])}V${h}`);
  });
  document.body.classList.toggle('kz-no-shafts',!state.shafts);$('#shaftToggle').setAttribute('aria-pressed',String(state.shafts));
  $('#lowCompare').setAttribute('aria-pressed',String(state.compare!==null));
  const saved=$('#savedLine');saved.toggleAttribute('hidden',state.saved===null);
  if(state.saved!==null){const sw=baseWater.map(v=>v-state.saved);saved.setAttribute('d',path([[0,y(11.2-state.saved)],...xs.map((x,i)=>[x,y(sw[i])]),[800,y(-2.5-state.saved)]]));}
  fixedText('#savedHint',local(state.saved===null?words.unsaved:words.saved));
  $('#clearSection').disabled=state.saved===null;
  $('#savedNote').textContent=state.saved===null?'':Lab.lang==='zh'?`浅色点线为保存的水位线：降低 ${fmt(state.saved)} 米。当前降低 ${fmt(state.drop)} 米。`:`Pale dotted line: saved drop ${fmt(state.saved)} m. Current drop: ${fmt(state.drop)} m.`;
  motion();
 }
 function stopDrag(restore=true){
  if(!drag)return;const prev=drag;drag=null;
  if(restore){state.depth=prev.depth;state.drop=prev.drop;state.compare=prev.compare;cancelledEdit=prev.el;}
  if(prev.el.hasPointerCapture(prev.id))prev.el.releasePointerCapture(prev.id);draw();
 }
 function reset(){stopDrag(false);state.depth=defaults.slice();state.drop=0;state.compare=null;state.saved=null;state.shafts=true;state.paused=false;draw();}
 let drag=null,cancelledEdit=null;
 function beginDrag(e,el){
  if(e.button!==0||drag)return false;
  cancelledEdit=null;
  drag={id:e.pointerId,el,depth:state.depth.slice(),drop:state.drop,compare:state.compare};
  return true;
 }
 function bindRange(el,apply){
  el.addEventListener('pointerdown',e=>beginDrag(e,el));
  el.addEventListener('input',e=>{
   if(cancelledEdit===el){draw();return;}
   const value=Number(e.target.value);
   if(drag&&drag.el!==el)stopDrag();
   apply(value);draw();
  });
  el.addEventListener('keydown',e=>{
   if(/^(Arrow|Page|Home$|End$)/.test(e.key)){if(drag)stopDrag();cancelledEdit=null;}
  });
 }
 Lab.ready(()=>{
  'ABC'.split('').forEach((letter,i)=>{
   const button=document.createElement('button');button.type='button';button.id='handle'+letter;button.className='kz-handle';button.textContent=letter;
   button.setAttribute('role','slider');button.setAttribute('aria-orientation','vertical');button.setAttribute('aria-valuemin',mins[i]);button.setAttribute('aria-valuemax',maxs[i]);button.setAttribute('data-read-live','');button.setAttribute('aria-describedby','handleHelp');
   $('#handleLayer').appendChild(button);
   bindRange($('#depth'+letter),value=>{state.depth[i]=value;});
   button.addEventListener('keydown',e=>{
    let v=state.depth[i];if(e.key==='ArrowDown'||e.key==='ArrowRight')v+=.1;else if(e.key==='ArrowUp'||e.key==='ArrowLeft')v-=.1;else if(e.key==='Home')v=mins[i];else if(e.key==='End')v=maxs[i];else return;
    e.preventDefault();if(drag)stopDrag();state.depth[i]=Math.round(Math.max(mins[i],Math.min(maxs[i],v))*10)/10;draw();
   });
   button.addEventListener('pointerdown',e=>{if(beginDrag(e,button)){button.focus();button.setPointerCapture(e.pointerId);}});
   button.addEventListener('pointermove',e=>{
    if(!drag||drag.el!==button||drag.id!==e.pointerId)return;
    const box=$('#sectionSvg').getBoundingClientRect(),sy=(e.clientY-box.top)/box.height*490;
    const depth=land[i]-(430-sy)/20;
    state.depth[i]=Math.round(Math.max(mins[i],Math.min(maxs[i],depth))*10)/10;draw();
   });
  });
  document.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)stopDrag(false);});
  document.addEventListener('pointercancel',e=>{if(drag?.id===e.pointerId)stopDrag(true);});
  document.addEventListener('lostpointercapture',e=>{if(drag?.id===e.pointerId&&drag.el===e.target)stopDrag(true);});
  bindRange($('#waterDrop'),value=>{state.drop=value;state.compare=null;});
  $('#lowCompare').addEventListener('click',()=>{stopDrag();if(state.compare!==null){state.drop=state.compare;state.compare=null;}else{state.compare=state.drop;state.drop=4;}draw();});
  $('#shaftToggle').addEventListener('click',()=>{stopDrag();state.shafts=!state.shafts;draw();});
  $('#motionToggle').addEventListener('click',()=>{stopDrag();state.paused=!state.paused;motion();});
  $('#reset').addEventListener('click',reset);
  $('#replay').addEventListener('click',()=>{reset();const scene=$('#scene');scene.style.setProperty('--kz-replay','1');scene.querySelectorAll('#routes path,#openTracers').forEach(p=>{p.style.animation='none';void p.getBoundingClientRect();p.style.animation='';});});
  $('#saveSection').addEventListener('click',()=>{stopDrag();state.saved=state.drop;draw();});
  $('#clearSection').addEventListener('click',()=>{stopDrag();state.saved=null;draw();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape')stopDrag(true);});
  window.addEventListener('blur',()=>stopDrag(true));
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopDrag(true);motion();});
  if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>entries.forEach(entry=>entry.target.classList.toggle('kz-offscreen',!entry.isIntersecting)),{rootMargin:'100px'});
   document.querySelectorAll('#scene,.kz-landscape,.kz-shaft-art').forEach(el=>observer.observe(el));
  }
  reduced.addEventListener('change',motion);
  $('#modelPhoto').addEventListener('error',e=>photoError(e.target));$('#galleryPhoto').addEventListener('error',e=>photoError(e.target));
  Lab.quiz($('#karezQuiz'),questions,{count:8});
  $('#karezQuiz .feedback').setAttribute('role','status');
  $('#karezQuiz .explain').setAttribute('aria-live','polite');
  const markLive=()=>$('#karezQuiz').querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
  new MutationObserver(markLive).observe($('#karezQuiz'),{childList:true,subtree:true});markLive();
  draw();
 });
 function photoError(img){
  if(img.nextElementSibling?.classList.contains('kz-failed'))return;
  const p=document.createElement('p');p.className='kz-failed kz-caption';p.dataset.en=words.photoFail.en;p.dataset.zh=words.photoFail.zh;p.textContent=local(words.photoFail);img.insertAdjacentElement('afterend',p);
 }
 Lab.onLang(()=>{
  stopDrag();
  [['sectionTitle','diagram'],['sectionDesc','diagramDesc'],['fanTitle','fan'],['shaftTitle','shaft']].forEach(([id,k])=>$('#'+id).textContent=local(words[k]));
  $('#modelPhoto').alt=local(words.modelAlt);$('#galleryPhoto').alt=local(words.galleryAlt);
  document.querySelectorAll('[data-aria-zh]').forEach(el=>{if(!el.dataset.ariaEn)el.dataset.ariaEn=el.getAttribute('aria-label');el.setAttribute('aria-label',Lab.lang==='zh'?el.dataset.ariaZh:el.dataset.ariaEn);});
  if($('#handleA'))draw();
 });
})();
