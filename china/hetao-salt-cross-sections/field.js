(() => {
'use strict';
const $ = id => document.getElementById(id);
const all = selector => Array.from(document.querySelectorAll(selector));
const pair = (en, zh) => ({en,zh});
const {L} = Lab;
const bank = [];
function item(en,zh) {
  const value = pair(en,zh);
  bank.push(value);
  return value;
}
const words = {
  play:item('Play','播放'), pause:item('Pause','暂停'), again:item('Play again','再播放'),
  zoom:item('Zoom in ×2','放大到 2 倍'), wide:item('Full view','查看全图'),
  leftSample:item('Previous sampling station','移到左侧取样点'),
  rightSample:item('Next sampling station','移到右侧取样点'),
  photo:item('White salt deposits on a wooden post and the ground around it.','木桩下部和周围地面都覆盖着白色的盐壳。'),
  diagram:item('Water carries salt down between corn roots in a soil cross section.','土壤剖面中，水带着盐穿过玉米根系向下渗。'),
  start:item('Salt sits near the surface. Press Play to send water into the soil.','盐分集中在表层附近。点“播放”，让水渗进土里。'),
  shallow:item('Water enters the gaps between soil grains and dissolves salts.','水进入土粒之间的空隙，溶解一部分盐。'),
  roots:item('Follow the bright trail. Water carries some salt down past the upper roots.','沿着金色轨迹看，水带着一部分盐穿过浅层根系。'),
  deep:item('Water has passed the deepest roots. Some salt still remains among them.','水已经渗到根系下方。根系周围仍有一部分盐。'),
  dry:item('The outlet is 1.6 m below ground. Water can flow straight into the well.','出口在地表下 1.6 米处。水可以顺着暗管直接流入集水井。'),
  high:item('The outlet is now 1.2 m below ground. Water must rise 40 cm to spill out.','出口现在距地表 1.2 米。水要沿弯管上升 40 厘米才能流出。'),
  gap:item('No sample here. Move one step sideways to a sampled column.','这里没有取样。横向移动一格，就能看到取样列。'),
  up:item('EC rose to a higher band in the solid frame. More salts may have collected here.','实线框内的电导率升档了。这里可能积聚了更多可溶性盐。'),
  down:item('EC fell to a lower band in the solid frame. Water may have carried salts away.','实线框内的电导率降档了。水可能带走了部分盐。'),
  same:item('EC stayed in the same band in the solid frame. Smaller changes can hide within a band.','实线框内的电导率仍在同一档。区间内仍可能有变化。'),
  missing:item('No sample','未取样'),
  meter:pair('m','米'), cm:pair('cm','厘米'),
  rise:item('Higher EC band','电导率升档'), fall:item('Lower EC band','电导率降档'),
  level:item('Same EC band','电导率同档'),
  ecLabel:item('EC (µS/cm)','电导率（微西门子/厘米）'),
  moistureLabel:item('Moisture (%)','相对含水率（%）'),
  overlap:item('Both frames cover the same layer.','两个框选中了同一土层。')
};
const unit = (v,u) => v+' '+L(words[u]);
const ns = 'http://www.w3.org/2000/svg';
function svg(parent, name, attrs) {
  const node = document.createElementNS(ns,name);
  for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,v);
  parent.append(node);
  return node;
}
const use = (parent,id,x,y,scale) => svg($(parent),'use',{href:'#'+id,transform:'translate('+x+' '+y+') scale('+scale+')'});
const clamp = (v,limit) => Math.max(0,Math.min(limit,v));

// The front is a teaching sketch, independent of the two dated observations.
const streams=[], specks=[];
for(let i=0; i<30; i++){
  const x = (i*113+11)%1000;
  if(x<435 || x>637) use('trees','poplar',x,122+5*Math.sin(i),.42+.46*(i%5)/4);
}
for(let i=0;i<15;i++){
  const x=8+71*i;
  use('plants','corn',x,168,.68+.26*Math.sin(i*3.6)**2);
  use('roots','root',x,169,.8+.48*Math.cos(i)**2);
  const path=svg($('streams'),'path',{d:'M'+(x+17)+' 0 q-19 -30 0 -62 t-4 -82 t5 -75 t1 -58'});
  streams.push(path);
  for(let j=0;j<5;j++){
    const k=i*5+j;
    specks.push({node:use('salts','crystal',0,0,1), x:x+j*14, y:181+(k*23)%49,
      speed:.14+((k*47)%83)/100, size:.54+(k%4)*.16});
  }
}
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const seep=$('seep');
// A single highlighted path winds through the root zone. Cache its geometry.
const trail=$('trail');
trail.setAttribute('d','M494 184 C453 222 544 253 504 303 S475 352 505 410');
const pathLength=trail.getTotalLength();
trail.setAttribute('stroke-dasharray',pathLength+' '+pathLength);
const tracerPoints=Array.from({length:121},(_,i)=>{
  const distance=pathLength*Math.max(0,i-8)/112;
  return {distance,point:trail.getPointAtLength(distance)};
});
let running=!motion.matches, depth=running?10:49, frame=0, last=0, onScreen=true;
function drawFlow(){
  const y=168+depth*2.25;
  const line='M0 '+y+' q80 '+(Math.min(12,depth))+' 160 0 t160 0 t160 0 t160 0 t160 0 t160 0 t160 0';
  $('front').setAttribute('d',line);
  $('wet').setAttribute('d',line+' V168H0Z');
  $('pool').style.opacity=depth ? .91 : .15;
  $('frontLabel').style.setProperty('--front',(y/460*100)+'%');
  const shown=Math.round(depth);
  const val=unit(shown,'cm');
  const message=L(shown===0&&!running?words.start:shown<25?words.shallow:shown<=75?words.roots:words.deep);
  if($('journey').dataset.message!==message){
    $('journey').dataset.message=message;
    $('journey').textContent=message;
  }
  const a=tracerPoints[Math.floor(depth)], b=tracerPoints[Math.ceil(depth)];
  const lerp=(u,v)=>u+(v-u)*(depth%1);
  $('tracer').setAttribute('transform','translate('+lerp(a.point.x,b.point.x)+' '+lerp(a.point.y,b.point.y)+')');
  trail.setAttribute('stroke-dashoffset',pathLength-lerp(a.distance,b.distance));
  if($('frontLabel').textContent!==val || +seep.value!==shown) {
    seep.value=Math.round(depth);
    seep.setAttribute('aria-valuetext',val);
    $('frontLabel').textContent=val;
  }
  for(let i=0;i<streams.length;i++){
    streams[i].setAttribute('stroke-dashoffset',depth*1.6+i*23);
  }
  $('streams').setAttribute('transform','translate(0 '+(y-6)+') scale(1 '+Math.max(0,(y-177)/277)+')');
  for(const s of specks){
    const travel=Math.max(0,y-s.y)*s.speed;
    const x=s.x+Math.sin(travel/25+s.y)*12;
    s.node.setAttribute('transform','translate('+x+' '+(s.y+travel)+') scale('+s.size+')');
  }
}
function animate(t){
  frame=0;
  if(!running||!onScreen) return;
  if(last) depth=Math.min(120,depth+Math.min(64,t-last)*.009);
  last=t;
  drawFlow();
  if(depth===120) setRun(false);
  else frame=requestAnimationFrame(animate);
}
function setRun(next){
  running=next;
  cancelAnimationFrame(frame);
  last=0;
  $('play').textContent=L(running?words.pause:depth===120?words.again:words.play);
  if(running&&onScreen) frame=requestAnimationFrame(animate);
}
function seek(n,play=false){depth=n;setRun(play);drawFlow()}
$('play').onclick=()=>seek(depth===120?0:depth,!running);
$('replay').onclick=()=>seek(0,true);
$('rewind').onclick=()=>seek(0);
seep.oninput=()=>seek(+seep.value);
const marker=$('frontLabel');
let scrub=null;
function scrubTo(e){
  if(scrub?.id!==e.pointerId)return;
  const delta=(e.clientY-scrub.y)*460/($('land').clientHeight*2.25);
  seek(Math.round(clamp(scrub.depth+delta,120)));
}
function cancelScrub(){
  if(!scrub)return;
  const old=scrub;
  scrub=null;
  seek(old.depth,old.running);
}
marker.onpointerdown=e=>{
  if(scrub||!e.isPrimary||e.button!==0)return;
  scrub={id:e.pointerId,depth,running,y:e.clientY};
  marker.setPointerCapture(e.pointerId);
  setRun(false);
};
marker.onpointermove=scrubTo;
marker.onpointerup=e=>{if(scrub?.id===e.pointerId){scrubTo(e);scrub=null}};
marker.onpointercancel=marker.onlostpointercapture=e=>{if(scrub?.id===e.pointerId)cancelScrub()};
motion.addEventListener('change',()=>{
  if(motion.matches){
    setRun(false);
    $('spill').getAnimations?.().forEach(anim=>anim.cancel());
  }
});
new IntersectionObserver(([entry])=>{
  onScreen=entry.isIntersecting;
  setRun(running);
}).observe($('land'));

// Approximate classes at six sampled stations, ordered by the seven layer
// boundaries in section 1.3. Rows are read from the published contours, not
// raw instrument values. No readings are interpolated between stations.
// Each pair is before / after. The first plot is FD, the second is CD.
const plots=[
 [
  {ec:['134444','012311','012211','012201','112210','111110','102110'],
   wet:['122310','021211','132232','032302','233323','232221','332322']},
  {ec:['110211','010111','111211','111311','112110','012110','112100'],
   wet:['111111','122322','333333','133312','333333','133331','233312']}
 ],
 [
  {ec:['224331','121320','111110','101110','101110','000010','100000'],
   wet:['111111','111111','122111','101220','313333','211122','112121']},
  {ec:['010011','010010','111010','111111','001001','000000','000000'],
   wet:['121111','132233','233223','331333','132333','111223','001122']}
 ]
];
const layers=['0–3','3–10','10–30','30–50','50–70','70–100','100–120'];
const stations=['0','5','10','15','20','25'];
const ec=['<425','425–875','875–1325','1325–1775','≥1775'];
const wet=['<60','60–80','80–90','≥90'];
const colors=['#d1e0d9','#fada90','#ffaf5c','#ff7660','#ff4773'];
const sizes=[6,10,14,18,22];
const lengths=[6,12,18,24];
const blue='#62dcff';
function legend(id,labels,water){
  labels.forEach((label,i)=>{
    const holder=document.createElement('span');
    const sample=document.createElement('i');
    sample.style.setProperty('--color',water?blue:colors[i]);
    sample.style.setProperty('--w',(water?lengths[i]:sizes[i])+'px');
    if(water)sample.style.setProperty('--h','4px');
    holder.append(sample,label);
    $(id).append(holder);
  });
}
legend('saltscale',ec,false);
legend('wetscale',wet,true);
const initial=()=>({mode:0,x:6,a:0,b:3,water:false});
let state=initial(), drag=null;
const charts=['before','after'].map(id=>{
  const host=$(id);
  const headline=document.createElement('div');
  headline.className='live';
  host.before(headline);
  const graph=svg(host,'svg',{viewBox:'0 0 300 245',preserveAspectRatio:'none','aria-hidden':'true'});
  for(let j=0;j<6;j++)svg(graph,'path',{d:'M'+(25+j*50)+' 0v245',stroke:'#bad8df',opacity:'.17'});
  for(let i=1;i<7;i++)svg(graph,'path',{d:'M0 '+i*35+'h300',stroke:'#bad8df',opacity:'.15'});
  const cells=Array.from({length:7},(_,i)=>stations.map((_,j)=>{
    const g=svg(graph,'g',{transform:'translate('+(25+j*50)+' '+(17.5+i*35)+')'});
    return {salt:svg(g,'rect',{rx:2}), water:svg(g,'rect',{fill:blue,y:10,height:4,rx:2})};
  }));
  // Keep the EC squares square when the chart grows wider than its viewBox.
  new ResizeObserver(([{contentRect:{width,height}}])=>{
    if(!width || !height)return;
    const ratio=300*height/(245*width);
    for(const row of cells)for(const cell of row){
      cell.salt.setAttribute('transform','scale('+ratio+' 1)');
      cell.water.setAttribute('transform','scale('+ratio+' 1)');
    }
  }).observe(graph);
  const outline=(color,dash)=>svg(graph,'rect',{rx:5,fill:'none',stroke:color,'stroke-width':2,'stroke-dasharray':dash,'vector-effect':'non-scaling-stroke',width:38,height:32});
  const b=outline('#ffe899','5 3'),a=outline('white','none');
  for(const [cls,values] of [['ticks',stations],['layers',layers]]){
    const group=document.createElement('div');
    group.className=cls;
    for(const v of values){
      const span=document.createElement('span');
      span.textContent=v;
      group.append(span);
    }
    host.append(group);
  }
  return {graph,headline,cells,a,b};
});
function showMode(){
  const cd=state.mode===1;
  all('[data-mode]').forEach(button=>button.setAttribute('aria-pressed',+button.dataset.mode===state.mode));
  const height=cd?170:218;
  $('retained').setAttribute('d','M0 '+(height-25)+'Q182 '+(height-23)+' 344 '+(height-2)+'V300H0Z');
  if($('spill').dataset.level!==String(height)){
    $('spill').getAnimations?.().forEach(anim=>anim.cancel());
    $('spill').dataset.level=height;
    $('spill').setAttribute('d','M415 '+height+'Q448 '+height+' 448 265');
    if(!motion.matches && $('spill').animate)$('spill').animate([{strokeDashoffset:0},{strokeDashoffset:-80}],{duration:1250,iterations:2});
  }
  const pipe='M362 218H376V'+height+'H415';
  $('tube').setAttribute('d',pipe);
  $('bend').setAttribute('d',pipe);
  $('line').setAttribute('d','M300 '+height+'H475');
  $('lift').style.display=cd?'':'none';
  $('rise').textContent=unit(cd?'+40':0,'cm');
  $('outcome').textContent=L(cd?words.high:words.dry);
}
function render(){
  const {x,a,b,mode,water}=state;
  const sample=x%2===0, col=x/2, pairPlots=plots[mode];
  const dist=unit(x*2.5,'meter');
  $('selection').textContent=(mode?'CD':'FD')+' · '+dist+' · '+unit(layers[a],'cm');
  $('leftSample').disabled=x===0;
  $('rightSample').disabled=x===10;
  const band=(p,row)=>sample?ec[p.ec[row][col]]:'—';
  const moist=(p,row)=>sample?wet[p.wet[row][col]]+'%':'—';
  const frame=(el,row)=>{
    el.setAttribute('x',(sample?6:16)+25*x);
    el.setAttribute('width',sample?38:18);
    el.setAttribute('y',1.5+row*35);
  };
  $('water').setAttribute('aria-pressed',water);
  $('wetkey').hidden=!water;
  $('tip').hidden=!water;
  for(const [input,out,val,label] of [['station','xval',x,dist],['layer','yval',a,unit(layers[a],'cm')],['other','zval',b,unit(layers[b],'cm')]]){
    $(input).value=val;
    $(input).setAttribute('aria-valuetext',label);
    $(out).textContent=label;
  }
  charts.forEach(({graph,cells,a:white,b:compare,headline},i)=>{
    const plot=pairPlots[i];
    if(graph.dataset.config!==mode+'-'+water){
      cells.forEach((row,r)=>row.forEach((cell,c)=>{
        const k=+plot.ec[r][c], size=sizes[k];
        const length=lengths[plot.wet[r][c]];
        cell.salt.setAttribute('fill',colors[k]);
        cell.salt.setAttribute('x',-size/2);
        cell.salt.setAttribute('y',-size/2-(water?2:0));
        cell.salt.setAttribute('width',size);
        cell.salt.setAttribute('height',size);
        cell.water.setAttribute('width',length);
        cell.water.setAttribute('x',-length/2);
        cell.water.style.display=water?'':'none';
      }));
      graph.dataset.config=mode+'-'+water;
    }
    frame(white,a);frame(compare,b);
    compare.style.display=b===a?'none':'';
    headline.textContent=sample?band(plot,a)+L(pair(' µS/cm',' 微西门子/厘米'))+(water?' · '+moist(plot,a):''):L(words.missing);
  });
  $('position').textContent=(mode?'CD':'FD')+' · '+dist+' · '+L(words.ecLabel)+(water?' + '+L(words.moistureLabel):'');
  const shift=r=>sample?pairPlots[1].ec[r][col]-pairPlots[0].ec[r][col]:0;
  $('readings').innerHTML=(a===b?[a]:[a,b]).map(r=>{
    const diff=shift(r);
    const icon=!sample?'—':diff>0?'↑':diff<0?'↓':'→';
    const key=!sample?words.missing:diff>0?words.rise:diff<0?words.fall:words.level;
    const values=pairPlots.map(p=>'<td>'+band(p,r)+(water?'<span>'+moist(p,r)+'</span>':'')+'</td>').join('');
    return '<tr><th scope="row"><i class="frame-icon"></i>'+layers[r]+'</th>'+values+
      '<td><span role="img" aria-label="'+L(key)+'">'+icon+'</span></td></tr>';
  }).join('');
  const change=shift(a);
  $('trend').textContent=L(!sample?words.gap:change>0?words.up:change<0?words.down:words.same)+(a===b?' '+L(words.overlap):'');
}
for(const [id,key] of [['station','x'],['layer','a'],['other','b']]){
  $(id).oninput=()=>{state[key]=+$(id).value;render()};
}
// A touch may become a scroll after a native range has already emitted input.
// Keep a cancelled native drag from writing another value while still held.
let activeSlider=null;
for(const slider of all('main input[type=range]')){
  let reverted=null;
  slider.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return;
    reverted=null;
    activeSlider={slider,id:e.pointerId,value:slider.value,running,depth,restore(){
      reverted=this.value;
      if(slider===seep)seek(this.depth,this.running);
      else{slider.value=this.value;slider.oninput()}
    }};
    if(slider===seep)setRun(false);
  });
  slider.addEventListener('input',e=>{
    if(reverted===null)return;
    e.stopImmediatePropagation();
    slider.value=slider===seep?Math.round(depth):reverted;
  },true);
  slider.addEventListener('keydown',e=>{if(e.key!=='Escape')reverted=null});
}
function finishSlider(e,cancel){
  if(!activeSlider || (e && activeSlider.id!==e.pointerId))return;
  if(cancel)activeSlider.restore();
  activeSlider=null;
}
window.addEventListener('pointerup',e=>finishSlider(e,false),true);
window.addEventListener('pointercancel',e=>finishSlider(e,true),true);
window.addEventListener('lostpointercapture',e=>finishSlider(e,true),true);
function cancelDrag(){
  if(!drag)return;
  state.x=drag.x;state.a=drag.a;drag=null;render();
}
for(const {graph} of charts){
  const move=e=>{
    if(!drag||e.pointerId!==drag.id||drag.graph!==graph)return;
    const rect=graph.getBoundingClientRect();
    const x=clamp(Math.round(12*(e.clientX-rect.left)/rect.width-1),10);
    const a=clamp(Math.floor(7*(e.clientY-rect.top)/rect.height),6);
    if(x!==state.x||a!==state.a){state.x=x;state.a=a;render()}
  };
  graph.onpointerdown=e=>{
    if(drag||!e.isPrimary||e.button!==0)return;
    drag={graph,id:e.pointerId,x:state.x,a:state.a};
    graph.setPointerCapture(e.pointerId);
    move(e);
  };
  graph.onpointermove=move;
  graph.onpointerup=e=>{if(drag?.id===e.pointerId){move(e);drag=null}};
  graph.onpointercancel=graph.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag()};
}
function cancelEdits(){
  finishSlider(null,true);
  cancelDrag();
  cancelScrub();
}
window.addEventListener('blur',cancelEdits);
window.addEventListener('keydown',e=>{if(e.key==='Escape')cancelEdits()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelEdits()});
all('[data-mode]').forEach(b=>b.onclick=()=>{cancelDrag();state.mode=+b.dataset.mode;showMode();render()});
$('water').onclick=()=>{cancelDrag();state.water=!state.water;render()};
for(const [id,step] of [['leftSample',-1],['rightSample',1]]){
  $(id).onclick=()=>{
    cancelDrag();
    state.x=clamp(state.x+step*(state.x%2?1:2),10);
    render();
    if($(id).disabled)$(step<0?'rightSample':'leftSample').focus({preventScroll:true});
  };
}
$('reset').onclick=()=>{cancelDrag();state=initial();showMode();render()};
for(const [id,x] of [['example',6],['neighbor',8]])$(id).onclick=()=>{
  cancelDrag();
  state={...initial(),x,a:3,b:0};
  showMode();render();
  const panels=document.querySelector('.plates');
  panels.focus({preventScroll:true});
  panels.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});
};
function zoom(){
  $('zoomLabel').textContent=L($('zoom').getAttribute('aria-pressed')==='true'?words.wide:words.zoom);
}
$('zoom').onclick=()=>{
  $('zoom').setAttribute('aria-pressed',$('zoom').getAttribute('aria-pressed')!=='true');
  zoom();
};
const photo=$('zoom').querySelector('img');
photo.onerror=()=>{$('zoom').hidden=true;$('photoFallback').hidden=false};
if(photo.complete&&!photo.naturalWidth) photo.onerror();
Lab.onLang(()=>{
  if(!Lab.topic)document.title=L(pair('Salt Below the Irrigated Field','河套灌区，灌水前后的盐分剖面'))+' · '+L(Lab.UI.home);
  document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  if(Lab.subject)document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
  // The shared footer otherwise prints the catalog's Chinese-only standard in English.
  const standard=document.querySelector('.lab-footer p');
  if(standard&&Lab.topic)standard.textContent=$('alignment').textContent;
  for(const id of ['leftSample','rightSample']){
    $(id).title=L(words[id]);
    $(id).setAttribute('aria-label',L(words[id]));
  }
  photo.alt=L(words.photo);
  $('zoom').setAttribute('aria-describedby','photoCaption');
  $('land').setAttribute('role','img');
  $('land').setAttribute('aria-label',L(words.diagram));
  drawFlow();setRun(running);render();showMode();zoom();
});

function question(q,right,second,third,explain){
  return {q,options:[right,second,third],answer:0,explain};
}
const quiz=[
 question(pair('Why do many Hetao farms rely on canals?','河套农田为什么需要渠道？'),
  pair('Rain is scarce, and canals bring Yellow River water.','降水少，渠道能引来黄河水。'),
  pair('Canals stop evaporation from all fields.','渠道可以阻止所有农田里的水蒸发。'),
  pair('Rain is abundant, so river water removes all salts.','雨水充足，河水能带走全部盐分。'),
  pair('The flat fields lie near the river in a dry region. Irrigation supplies water that rain alone cannot provide.','这里地势平坦，靠近黄河，气候干燥。引黄灌溉能弥补降水不足。')),
 question(pair('The frame reads 15 m and 30–50 cm. Where is the sample?','取样框显示 15 米和 30～50 厘米。土样取自哪里？'),
  pair('15 m across from the pipe and 30–50 cm below the surface','横向距暗管 15 米，地表下 30～50 厘米'),
  pair('15 m deep and 30–50 cm across','地下 15 米，横向 30～50 厘米'),
  pair('15 m along the drain and 30–50 cm above the field','沿管道走 15 米，地表上方 30～50 厘米'),
  pair('Read horizontal distance in meters. Read the layer down from the soil surface in centimeters.','横轴以米为单位，表示距管距离。纵轴以厘米为单位，从地表向下读。')),
 question(pair('Which comparison best shows a change across the irrigation date?','怎样比较灌水前后的变化更合适？'),
  pair('Use the same FD location and layer on June 22 and July 5.','在 FD 区同一位置、同一土层，比较 6 月 22 日和 7 月 5 日。'),
  pair('Compare two depths on June 22.','只比较 6 月 22 日的两个深度。'),
  pair('Compare the FD surface with deep CD soil on July 5.','比较 7 月 5 日 FD 表土与 CD 深层土。'),
  pair('Irrigation was on June 27. Match distance, layer and drainage setting across the two dates.','6 月 27 日灌水。两次取样的距管距离、土层和排水方式都要对应。')),
 question(pair('The EC band is 875–1325 µS/cm. What can you report?','电导率在 875～1325 微西门子/厘米这一档。可以怎样记录？'),
  pair('An approximate range for conductivity','电导率的大致范围'),
  pair('Exactly 1100 grams of salt','恰好有 1100 克盐'),
  pair('A relative water content of 87.5%','相对含水率为 87.5%'),
  pair('Ions conduct electricity. The map gives a range for the liquid tested. It gives no exact salt mass.','离子能导电。图中能读出浸提液电导率的范围，无法直接读出盐的质量。')),
 question(pair('Blue bars grow longer while the salt squares shrink. What does that suggest?','蓝条变长，表示盐分的方块变小。这说明什么？'),
  pair('Relative water content rose and EC fell.','相对含水率升高，电导率降低。'),
  pair('Both salt and moisture increased.','盐分和水分都增加。'),
  pair('The sampling depth doubled.','取样深度变成原来的两倍。'),
  pair('Water can wet a layer while carrying salts deeper. The bars and squares have separate scales.','水能湿润土层，同时把盐带往深处。蓝条和方块要分开看图例。')),
 question(pair('Which pair keeps drain spacing fixed while testing outlet height?','哪两组可以保持管距不变，比较出口高度的影响？'),
  pair('FD and CD, both at 50 m','管距同为 50 米的 FD 和 CD'),
  pair('FD at 50 m and the raised outlet plot at 25 m','管距 50 米的 FD 和管距 25 米的控制排水组'),
  pair('CD at 50 m and the raised outlet plot at 25 m','管距 50 米的 CD 和管距 25 米的控制排水组'),
  pair('CD raised the outlet by 40 cm. Comparing FD with the 25 m plot also changes spacing.','CD 把出口抬高了 40 厘米。把 FD 和 25 米组相比，管距也变了。')),
 question(pair('One layer lost salt near a drain. What about the same layer 15 m away?','靠近暗管的某一层盐分减少了。距管 15 米处的同一层呢？'),
  pair('Check the matched readings there. Salt varies across the field.','要看那里的对应读数。盐分在田间分布不均。'),
  pair('It must have lost the same amount.','减少量一定相同。'),
  pair('A gap between samples means zero salt.','取样点之间的空白表示没有盐。'),
  pair('Water can move salts both sideways and down. A blank means no sample at that position.','水能横向和向下搬运盐分。空白表示该位置未取样。')),
 question(pair('Why be cautious about recommending one outlet height everywhere?','为什么不能把同一个出口高度推荐给所有农田？'),
  pair('Each setup had one plot, and the plots differed before irrigation.','每种方案只有一块试验田，灌前各田也有差异。'),
  pair('The researchers took no samples after irrigation.','研究人员没有在灌后取样。'),
  pair('The outlet height never changed between setups.','各方案的出口高度完全相同。'),
  pair('More plots and seasons would help test whether this pattern holds elsewhere.','多选几块田，跨季节重复试验，才能看这种现象是否普遍。'))
];
Lab.ready(()=>{
  Lab.quiz($('quiz'),quiz,{count:quiz.length});
  const qt=$('quiz').querySelector('.qtext');
  qt.tabIndex=-1;
  $('quiz').querySelector('.feedback').setAttribute('role','status');
  $('quiz').querySelector('.explain').setAttribute('aria-live','polite');
  $('quiz').addEventListener('click',e=>{
    if(e.target.closest('.qnext'))qt.focus({preventScroll:true});
    if(e.target.closest('.opt'))$('quiz').querySelector('.qnext').focus({preventScroll:true});
  });
  const {UI}=Lab;
  const rows=items=>items.flatMap(o=>(Lab.paragraphClips?Lab.paragraphClips(L(o),Lab.lang):[L(o)]).map(t=>[t,Lab.lang]));
  // Only prose, controls and fixed scales are prerecorded. Numeric probe
  // and animation readouts are left to browser speech.
  Lab.readAll(()=>rows([
    ...all('main [data-zh],header.hero [data-zh]').map(el=>pair(el.dataset.en,el.dataset.zh)),
    ...all('[data-nav]').map(el=>pair(el.dataset.nav,el.dataset.navZh)),
    ...bank,...ec,...wet,...layers,...stations,'60',unit('+40','cm'),unit(0,'cm'),
    pair('Full screen','全屏'),pair('Exit full screen','退出全屏'),
    pair('CGTN · A look into Hetao Irrigation area in Inner Mongolia (YouTube)','中国国际电视台 · 走进河套灌区（英语，YouTube）'),
    L(words.gap)+' '+L(words.overlap),L(words.up)+' '+L(words.overlap),L(words.down)+' '+L(words.overlap),L(words.same)+' '+L(words.overlap),
    UI.right,UI.nextQ,UI.again
  ]));
  if(window.Lab && Lab.collectAll && Lab.registerPool){
    Lab.registerPool(()=>rows([
      ...quiz.flatMap((q,i)=>[q.q,...q.options,q.explain,L(UI.wrong)+L(q.options[q.answer]),
        L(UI.q).replace('{n}',i+1).replace('{t}',quiz.length)]),
      ...Array.from({length:quiz.length+1},(_,i)=>L(UI.done).replace('{s}',i).replace('{t}',quiz.length))
    ]));
  }
});
})();
