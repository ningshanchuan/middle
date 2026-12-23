(() => {
'use strict';
const $ = id => document.getElementById(id);
const all = selector => [...document.querySelectorAll(selector)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const pair = (en,zh) => ({en,zh});
const L = p => Lab.L(p);
const clamp = (v, lo, hi) => Math.max(lo,Math.min(hi,v));
const htmlTexts = all('header [data-zh],main [data-zh],.textbook').map(el => pair(el.textContent,el.dataset.zh));
const copy = {
 finish:pair('Show result','看雨后'), before:pair('Before rain','看雨前'),
 step:pair('Next slice','下一剖面'),
 pauseRain:pair('Pause','暂停'), resumeRain:pair('Resume','继续'),
 falling:pair('Raining','降雨中'), paused:pair('Storm paused','已暂停'),
 dry:pair('Before rain','降雨前'), done:pair('After rain','降雨后'),
 startHint:pair('Both plots still have all 100 units. Show the result to compare them.','两块田都还有 100 份松土。点“看雨后”比较结果。'),
 stormHint:pair('Watch both soil bars together. The gap shows how much extra soil the strip has kept so far.','比较两根保土量条形图。相差的部分就是草带目前多留住的土。'),
 control:pair('Five streams converge on a slope without grass.','没有草带的坡地上，五股水流汇成一股。'),
 treated:pair('The same slope with a grass strip. Use the strip position slider to move it.','相同的坡地上加了一条草带。可用下方滑块移动草带。'),
 dryControl:pair('Bare slope before rain.','降雨前没有草带的坡地。'),
 dryTreated:pair('Slope with a grass strip before rain.','降雨前有草带的坡地。'),
 zero:pair('This is the 2015 tip. Move uphill to find the 2020 tip.','这里是 2015 年的沟头。往上坡移动，找到 2020 年的沟头。'),
 earlyScan:pair('Watch the 2015 channel narrow and disappear as the line moves uphill.','白线往上坡移动时，看看 2015 年的沟道怎样变窄、消失。'),
 noGap:pair('The strip traps less than half a unit. Rounding hides this small difference.','草带多留住的土不到半份。四舍五入后，差值显示为零。'),
 narrow:pair('The strip already uses the least land. Try widening it and compare the extra soil kept.','草带占地已经最少了。试着加宽草带，比较多留住的土。'),
 close:pair('The flows are about to meet. Try moving the strip a little uphill.','几股水流就要汇合了。试着把草带往坡上移一点。'),
 adjust:pair('Make the two 4 m bars the same length. Watch the image resize with its bar.','让两根 4 米比例尺变得一样长。留意影像和比例尺一起缩放。'),
 matched:pair('The bars match. The 2020 tip still reaches farther south. Zoom alone cannot explain the change.','比例尺相同了。2020 年的沟头仍然更靠南。可见这种变化并非缩放造成的。'),
 pause:pair('Pause scan','暂停扫描'), scan:pair('Scan again','重新扫描'),
 pin:pair('Pin this line','标记此处'), unpin:pair('Clear mark','清除标记'),
 watch:pair('The dashed curve marks the 2015 surface. Watch the gully narrow in cross section as the line moves uphill toward its head.','剖面虚线表示 2015 年的地表。白线向坡上的沟头移动时，留意剖面上的沟怎样变窄。'),
 old:pair('Dashes trace the 2015 rim. Switch to 2020 to see how the edge changed.','虚线描出了 2015 年的沟缘。切换到 2020 年，看看沟缘的变化。'),
 below:pair('Both outlines cross this line. Compare the bank positions here to see widening.','两期沟缘都经过这里。对比两岸位置，就能看出沟道如何变宽。'),
 beyond:pair('Here the 2015 field was still intact. By 2020 the gully had cut into it.','这里在 2015 年还是完整的田地。到 2020 年，侵蚀沟已延伸到这里。'),
 clear:pair('This line is uphill of both tips. The field spans the whole slice.','这里在两个沟头的上坡方向。剖面上没有沟。'),
 pinned:pair('The gold bracket runs from the 2015 tip to your mark. Pin at the 2020 tip to estimate retreat.','金色线段从 2015 年的沟头连到标记处。在 2020 年沟头做标记，就能估算后退距离。'),
 near:pair('The mark is near the 2020 gully head. The gold bracket spans about 3.6 m south from zero, nearly one scale bar.','标记靠近 2020 年沟头。从零点向南约 3.6 米，接近一根比例尺的长度。'),
 valley:pair('Drone photo of a branching gully through crop rows, with the head boxed on the right.','航拍图中，分叉的侵蚀沟穿过农田。右边方框圈出沟头。'),
 strips:pair('Curving green grass strips alternate with bare crop rows on an Iowa farm.','艾奥瓦州的农田里，弯曲的绿草带和裸露的田垄相间排列。'),
 high:pair('Little water has gathered this high up. Try moving the strip farther down the slope.','这里靠近坡顶，汇集的水还少。试着把草带往下坡移。'),
 best:pair('The strip slows several streams before they join. Try a narrower strip to leave more room for crops.','几股径流还没汇集，就被草带减缓了。试着缩窄草带，多留些地种庄稼。'),
 late:pair('Here the water has already gathered speed. Move the strip uphill, before the streams meet.','这里的水流已经很急。把草带往坡上移，试着在汇流前减速。'),
 earlyPhoto:pair('Jiutai in 2015. The dashed rim ends at zero. Water drains out of the head and west down the gully.','2015 年九台航拍图。虚线沟缘止于零点。水从沟头流出，向西顺沟而下。'),
 latePhoto:pair('Jiutai in 2020. The solid rim extends south of the dashed 2015 rim. Water drains out of the head and west down the gully.','2020 年九台航拍图。实线沟缘延伸到 2015 年虚线沟缘以南。水从沟头流出，向西顺沟而下。')
};
const visits = [
 pair('The Songnen Plain stretches across Heilongjiang and Jilin. Its eastern side has extensive black soils. Even gentle slopes can collect runoff over long distances.','松嫩平原地跨黑龙江和吉林。东部黑土分布广。即使坡度小，长坡上也能汇集不少径流。'),
 pair('Three rivers helped build this low plain in eastern Heilongjiang. The Heilong, Songhua and Ussuri rivers deposited sediment here. Low fields can hold excess water.','三江平原位于黑龙江省东部。黑龙江、松花江和乌苏里江带来的泥沙在这里沉积。低洼农田容易积水。'),
 pair('Jiutai is a hilly district of Changchun, Jilin. Ranghu Wang’s team followed one gully head from 2015 to 2020. The team flew nine drone surveys. The head retreated an average of 0.74 m a year.','九台区位于吉林省长春市，地处丘陵。2015 至 2020 年，王让虎团队在这里航拍了九次。他们追踪的这个沟头年均后退 0.74 米。'),
 pair('Peng Jiao’s team tracked 116 gullies in Dongliao County, Jilin, from 2011 to 2021. Heads retreated an average of 3.80 m a year. The sites and years differ, so the rates alone cannot tell us why.','2011 至 2021 年，焦鹏等人在吉林东辽调查了 116 条侵蚀沟。沟头年均后退 3.80 米。地点和年份都不同。只看这两个数，无法判断差异的原因。')
];
let site = 2;
function visit(n){
 site=n;
 all('[data-site]').forEach((b,i)=>b.setAttribute('aria-pressed',i===site));
 $('place').textContent=L(htmlPlaces[n]);
 $('visit').textContent=L(visits[n]);
}
const htmlPlaces=all('[data-site]').map(b=>pair(b.textContent,b.dataset.zh));
all('[data-site]').forEach((b,i)=>b.onclick=()=>visit(i));

// Fig. 13, lower UAV panels. A common origin aligns the shared 2015 trace.
// Each row samples [image y, left rim, right rim] in the later panel.
// The irregular edge is simplified. No depths are inferred from the photos.
const rims=[
 [[275,622,736],[308,639,756],[342,633,718],[381,627,745],[402,632,821],[422,635,794],[456,618,774],[478,612,745],[510,595,763],[530,566,769],[560,576,759],[591,590,734],[622,605,699],[644,622,692],[660,669,669]],
 [[258,760,779],[275,622,797],[308,639,800],[342,633,818],[381,627,834],[402,632,848],[422,635,853],[456,618,821],[478,612,824],[510,595,824],[530,566,829],[560,554,830],[591,556,825],[622,572,821],[644,580,808],[660,575,796],[700,586,769],[740,586,747],[760,594,714],[785,600,705],[800,612,612]]
];
const px=465/12, zero=660;
const trace=rows=>'M'+rows.map(([y,x])=>x+' '+y).concat(rows.slice().reverse().map(([y,,x])=>x+' '+y)).join('L')+'Z';
$('oldLine').setAttribute('d',trace(rims[0]));
$('newLine').setAttribute('d',trace(rims[1]));
$('zoomEdge').setAttribute('d',trace(rims[1]));
function edges(rows,y){
 const i=rows.findIndex(r=>r[0]>=y);
 if(i<=0)return [300,300];
 const a=rows[i-1],b=rows[i],t=(y-a[0])/(b[0]-a[0]);
 return [1,2].map(k=>(a[k]+t*(b[k]-a[k])-290)*600/740);
}
const path=(id,d)=>$(id).setAttribute('d',d);
const plants=Array.from({length:14},(_,i)=>{
 const x=19+i*43;
 $('plants').insertAdjacentHTML('beforeend','<use href="#corn" transform="translate('+x+' 121) scale('+(0.73+0.19*Math.sin(i*4))+')"/>');
 return {x,el:$('plants').lastElementChild};
});
function profile([a,b]){
 const w=b-a, depth=Math.min(125,w*.57),bottom=120+depth;
 const gap=w>0?'L'+a+' 120 Q'+(a+.08*w)+' '+(bottom-depth*.04)+' '+(a+.34*w)+' '+bottom+' H'+(b-.31*w)+' Q'+(b-.08*w)+' '+bottom+' '+b+' 120':'';
 return {w,bottom,surface:'M0 120'+gap+' H600'};
}
let current,oldEdges;
function draw(){
 const [a,b]=current, {surface,w,bottom}=profile(current);
 const width=(w*740/600/px).toFixed(1)+(Lab.lang==='zh'?' 米':' m');
 if($('spanWidth').textContent!==width)$('spanWidth').textContent=width;
 const land=surface+' V302H0Z';
 path('earth',land);
 path('grain',land);
 const d=Math.min(48,(bottom-120)*.7);
 path('black',w>0?'M0 120H'+a+'l'+w*.06+' '+d+'V168H0Z M600 120H'+b+'l-'+w*.06+' '+d+'V168H600Z':'M0 120H600V168H0Z');
 path('turf','M0 120H'+a+'M'+b+' 120H600');
 path('pool',w>22?'M'+(a+.21*w)+' '+(bottom-10)+'h'+w*.58+'l-'+w*.10+' 12h-'+w*.38+'Z':'');
 path('baseline',later?profile(oldEdges).surface:'');
 for(const p of plants)p.el.style.opacity=clamp((Math.max(a-p.x,p.x-b)+1)/9,0,1);
}
const initialY=536;
const startPhase=Math.acos((617-initialY)/196);
let later=true, auto=!reduce.matches, pinned=false, phase=startPhase;
let y=initialY, motion=0, prev=0, visible=false;
function scanLabels(){
 $('scan').textContent=L(reduce.matches?copy.step:auto?copy.pause:copy.scan);
 $('pin').textContent=L(pinned?copy.unpin:copy.pin);
 $('scan').closest('.scanner').classList.toggle('still',!auto||!visible||document.hidden);
 const tip=auto?(later?copy.watch:copy.earlyScan):
  !later?copy.old:Math.abs(y-zero)<1?copy.zero:
  pinned?(Math.abs(y-800)<6?copy.near:copy.pinned):
  y<zero?copy.below:y<800?copy.beyond:copy.clear;
 if($('finding').textContent!==L(tip))$('finding').textContent=L(tip);
}
function move(value){
 y=clamp(value,zero-6.5*px,zero+4*px);
 const tenth=Math.round((y-zero)/px*10);
 const valueText=(tenth>0?'+':'')+(tenth/10).toFixed(1)+(Lab.lang==='zh'?' 米':' m');
 if($('station').textContent!==valueText){
  $('line').value=tenth;
  $('station').textContent=valueText;
  $('line').setAttribute('aria-valuetext',valueText);
 }
 $('blade').setAttribute('transform','translate(0 '+y+')');
 path('measure',pinned?'M477 660H523M500 660V'+y+'m-23 0h46':'');
 oldEdges=edges(rims[0],y);
 current=later?edges(rims[1],y):oldEdges;
 draw();
 if(!auto)scanLabels();
}
function tick(time){
 motion=0;
 const dt=Math.min(55,time-(prev||time));prev=time;
 phase+=dt*.00052;
 move(617-196*Math.cos(phase));
 schedule();
}
function schedule(){
 if(!auto||!visible||document.hidden||reduce.matches){
  cancelAnimationFrame(motion);motion=prev=0;
 }else if(!motion)motion=requestAnimationFrame(tick);
}
function stop(){
 auto=false;pinned=false;
 schedule();
}
function choose(next){
 later=next;
 $('early').setAttribute('aria-pressed',!later);
 $('late').setAttribute('aria-pressed',later);
 $('newPhoto').style.opacity=+later;
 $('flight').setAttribute('aria-label',L(later?copy.latePhoto:copy.earlyPhoto));
 $('newLine').style.opacity=+later;
 $('key20').hidden=!later;
 $('pin').disabled=!later;
 move(y);scanLabels();schedule();
}
$('early').onclick=()=>{stop();choose(false)};
$('late').onclick=()=>{stop();choose(true)};
$('rewind').onclick=()=>{
 stop();phase=startPhase;y=initialY;auto=!reduce.matches;choose(true);
};
$('scan').onclick=()=>{
 if(auto)stop();
 else if(reduce.matches){
  pinned=false;
  y=[-65,-32,-20,0,20,36,40].map(v=>zero+px*v/10).find(station=>station>y+.01)??zero-6.5*px;
 }else {phase=Math.acos(clamp((617-y)/196,-1,1));auto=true;pinned=false}
 move(y);scanLabels();schedule();
};
$('pin').onclick=()=>{const mark=!pinned;stop();pinned=mark;move(y)};
$('line').oninput=e=>{stop();move(zero+px*e.target.value/10)};

// Both direct drags and native sliders preview edits. Only a pointer-up
// commits them. A scroll gesture, lost capture or Escape restores the model.
let activeDrag=null;
function cancelDrag(){
 if(!activeDrag)return;
 const {el,id,restore}=activeDrag;
 activeDrag=null;
 if(el.hasPointerCapture(id))el.releasePointerCapture(id);
 restore();
}
function drag(el,snapshot,update){
 function preview(e){
  if(!update)return;
  const box=el.getBoundingClientRect();
  update((e.clientX-box.left)/box.width,(e.clientY-box.top)/box.height);
 }
 const owns=e=>activeDrag?.el===el&&activeDrag.id===e.pointerId;
 el.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  cancelDrag();
  activeDrag={el,id:e.pointerId,restore:snapshot()};
  if(update)el.setPointerCapture(e.pointerId);
  preview(e);
 });
 el.addEventListener('pointermove',e=>{if(owns(e))preview(e)});
 el.addEventListener('lostpointercapture',e=>{if(owns(e))cancelDrag()});
}
window.addEventListener('pointerup',e=>{
 if(activeDrag?.id===e.pointerId)activeDrag=null;
},true);
window.addEventListener('pointercancel',e=>{
 if(activeDrag?.id===e.pointerId)cancelDrag();
},true);
window.addEventListener('blur',cancelDrag);
window.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag()});
function scanSnapshot(){
 const saved={auto,pinned,y,phase};
 return ()=>{
  stop();auto=saved.auto&&!reduce.matches;pinned=saved.pinned;phase=saved.phase;
  move(saved.y);scanLabels();schedule();
 };
}
drag($('flight'),scanSnapshot,(_,v)=>{
 stop();move(zero+px*Math.round((210+642*v-zero)*10/px)/10);
});
drag($('line'),scanSnapshot);
new IntersectionObserver(([e])=>{
 visible=e.isIntersecting;
 scanLabels();schedule();
}).observe($('slice').querySelector('.scanner'));
document.addEventListener('visibilitychange',()=>{
 if(document.hidden)cancelDrag();
 scanLabels();schedule();syncStorm();
});
reduce.addEventListener('change',()=>{cancelDrag();stop();move(y);scanLabels()});
// All scenarios share a fixed rain duration and field size. The loss index
// is a teaching rule, not a fitted erosion equation or a local forecast.
const settings=['position','width','slope','rainfall'];
function plot(host,angle,mm,benefit,strip,width){
 const id=host.id;
 const drop=26+angle*5;
 const point=(t,r=0,h=0)=>[+(57+380*t-67*r).toFixed(1),+(80+drop*t+110*r+h).toFixed(1)].join(',');
 const quad=(a,b,c,d)=>'M'+point(a,c)+'L'+point(b,c)+'L'+point(b,d)+'L'+point(a,d)+'Z';
 const poly=(d,fill,other='')=>'<path d="'+d+'" fill="'+fill+'" '+other+'/>';
 let svg='<svg viewBox="0 0 480 286" aria-hidden="true"><defs>'+
 '<pattern id="drops'+id+'" width="'+(54-mm*.56)+'" height="80" patternUnits="userSpaceOnUse"><path d="M8 0v17M16 35v17M4 64v13" stroke="#318ca6" stroke-width="2.4" stroke-linecap="round"/></pattern>'+
 '<pattern id="blades'+id+'" width="9" height="10" patternUnits="userSpaceOnUse"><path d="M2 7L3 3L5 7L8 0" stroke="#c2ec69" stroke-width="1.8" fill="none"/></pattern></defs>';
 svg+=poly('M'+point(0,.5)+'L'+point(1,.5)+'v36L'+point(0,.5,36)+'Z','#8c5134');
 svg+=poly('M'+point(0,.5)+'L'+point(1,.5)+'v16L'+point(0,.5,16)+'Z','#422d27');
 svg+=poly('M'+point(1,.5)+'L'+point(1,-.5)+'v36L'+point(1,.5,36)+'Z','#563b2d');
 svg+=poly(quad(0,1,-.5,.5),'#ab7140');
 for(let i=0;i<10;i++){
  const r=i*.1-.49;
  svg+=poly(quad(0,1,r,r+.05),'#71442e');
  svg+=poly(quad(0,1,r+.061,r+.08),'#d9a15c');
 }
 const stream=(d,size,color='#a6faff')=>'<g class="water">'+poly(d,'none','stroke="#137c97" stroke-linecap="round" stroke-width="'+size+'"')+
 poly(d,'none','stroke="'+color+'" stroke-width="'+size*.42+'" stroke-dasharray="21 21" class="ripple"')+'</g>';
 const water=2.4+mm*.073+angle*.14;
 const fork=.7;
 const start=strip===null?1:strip;
 const weaken=1-benefit*.9;
 const paths=[-.41,-.235,0,.235,.41];
 for(const r of paths){
  const join=Math.min(fork,start);
  const flow=t=>point(t,r*(1-Math.pow(t/fork,2)));
  const segment=(a,b)=>'M'+Array.from({length:11},(_,i)=>flow(a+(b-a)*i/10)).join('L');
  svg+=stream(segment(.015,join),water);
  if(join<fork)svg+=stream(segment(join,fork),water*weaken);
 }
 const ditch=water*4.4;
 svg+=poly('M'+point(.68)+'Q'+point(.76,-.16)+' '+point(.85,-.08)+'L'+point(1,-.15)+'L'+point(1,.15)+'Q'+point(.91,.21)+' '+point(.68)+'Z','#4a3025');
 const downstream='M'+point(fork)+'Q'+point(.79,-.04)+' '+point(.85,.02)+'T'+point(1)+'v35';
 if(strip!==null){
  const band=quad(strip-width/2,strip+width/2,-.5,.5);
  svg+=poly(band,'#367136','stroke="#235334" stroke-width="3"');
  svg+=poly(band,'url(#blades'+id+')');
  const p=point(strip,-.36).split(',');
  svg+='<g transform="translate('+p+')"><circle r="17" fill="#fff" stroke="#215d45" stroke-width="3"/><path d="M-4 -6L-10 0L-4 6M4 -6L10 0L4 6" fill="none" stroke="#215d45" stroke-width="3"/></g>';
 }
 svg+=stream(downstream,ditch*.74*weaken,'#f6d78e');
 const meet=point(fork).split(',');
 svg+='<circle cx="'+meet[0]+'" cy="'+meet[1]+'" r="13" stroke="#fff" stroke-width="3" fill="none" stroke-dasharray="5 3"/>';
 svg+='<svg width="480" height="92" overflow="hidden"><rect class="rain" x="32" y="-82" width="400" height="190" fill="url(#drops'+id+')"/></svg>';
 host.innerHTML=svg+'</svg>';
}
// One clock drives both plots, the meters, the comparison and the note.
const bars=all('.meter div');
let stormLoss=0,retained=0,fraction=1,playing=false,stormVisible=false;
let stormFrame=0,lastTime=0,firstView=true;
function progress(f){
 fraction=f;
 const lost=Math.round(stormLoss*f);
 // Tie the saved amount to whole units lost so neither bar can grow in a storm.
 const held=Math.round(retained*lost/stormLoss);
 const values=[100-lost,100-lost+held];
 ['plain','saved'].forEach((id,i)=>{
  const text=values[i]+' / 100';
  if($(id).textContent===text)return;
  $(id).textContent=text;
  bars[i].style.width=values[i]+'%';
 });
 if($('difference').textContent!=='+'+held)$('difference').textContent='+'+held;
}
function stormLabels(){
 const p=+$('position').value,w=+$('width').value;
 const dry=fraction===0&&!playing;
 const finished=fraction===1;
 const hint=retained===0?copy.noGap:p>=70?copy.late:p>55?copy.close:
  p<45?copy.high:w===5?copy.narrow:copy.best;
 $('stage').textContent=L(dry?copy.dry:finished?copy.done:playing?copy.falling:copy.paused);
 $('pulse').textContent=L(reduce.matches?(dry?copy.finish:copy.before):
  playing?copy.pauseRain:finished?pair('Replay storm','重放降雨'):copy.resumeRain);
 $('rain').classList.toggle('dry',dry);
 $('rain').classList.toggle('midStorm',!dry&&!finished);
 $('control').setAttribute('aria-label',L(dry?copy.dryControl:copy.control));
 $('treated').setAttribute('aria-label',L(dry?copy.dryTreated:copy.treated));
 const text=L(dry?copy.startHint:!finished?copy.stormHint:hint);
 if($('report').textContent!==text)$('report').textContent=text;
 $('myNote').toggleAttribute('data-read-live',finished);
 $('myNote').textContent=!finished?text:Lab.lang==='zh'?
  '在模型中，我把草带中心放在距坡顶 '+p+'% 坡长处。草带占地 '+w+'%。一场雨后，多留下约 '+retained+' 份土。':
  'I placed the strip '+p+'% down the model slope. It used '+w+'% of the field. After the storm, it saved about '+retained+' extra soil '+(retained===1?'unit.':'units.');
}
function stormTick(t){
 stormFrame=0;
 progress(Math.min(1,fraction+Math.min(80,t-(lastTime||t))/4200));
 lastTime=t;
 if(fraction===1){playing=false;stormLabels()}
 syncStorm();
}
function syncStorm(){
 const active=playing&&stormVisible&&!document.hidden&&!reduce.matches;
 $('rain').classList.toggle('running',active);
 if(!active){
  cancelAnimationFrame(stormFrame);stormFrame=lastTime=0;
 }else if(!stormFrame)stormFrame=requestAnimationFrame(stormTick);
}
function replay(){
 firstView=false;
 if(reduce.matches)progress(fraction===1?0:1);
 else {
  if(fraction===1)progress(0);
  playing=!playing;
 }
 stormLabels();syncStorm();
}
function calculate(){
 const [p,w,s,r]=settings.map(k=>+$(k).value);
 const effect=p<55?p/55:Math.max(.1,1-(p-55)*.06);
 const benefit=w*.03*effect;
 stormLoss=Math.round(r*(s+3)/10);
 retained=Math.round(stormLoss*benefit+1e-9);
 const zh=Lab.lang==='zh';
 [p+'%',w+'%',s+'°',r+(zh?' 毫米':' mm')].forEach((v,i)=>{
  document.querySelector('output[for="'+settings[i]+'"]').textContent=v;
  $(settings[i]).setAttribute('aria-valuetext',v);
 });
 $('crops').textContent=100-w+'%';
 progress(fraction);
 stormLabels();
 plot($('control'),s,r,0,null,0);
 plot($('treated'),s,r,benefit,p/100,w/100);
 syncStorm();
}
function experiment(){
 firstView=false;playing=false;fraction=1;calculate();
}
function stormSnapshot(){
 const saved={playing,fraction,firstView,values:settings.map(k=>$(k).value)};
 return ()=>{
  settings.forEach((k,i)=>$(k).value=saved.values[i]);
  playing=saved.playing&&!reduce.matches;fraction=saved.fraction;firstView=saved.firstView;
  calculate();
 };
}
settings.forEach(k=>{$(k).oninput=experiment;drag($(k),stormSnapshot)});
$('reset').onclick=()=>{settings.forEach(k=>$(k).value=$(k).defaultValue);experiment()};
$('pulse').onclick=replay;
reduce.addEventListener('change',experiment);
$('hear').onclick=event=>{
 ($('myNote').hasAttribute('data-read-live') ? speakLiveValue : Lab.speak)($('myNote').textContent);
};
drag($('treated'),stormSnapshot,(x,v)=>{
 const rise=26+5*$('slope').value;
 const t=(480*x-57+67*(286*v-80)/110)/(380+67*rise/110);
 const p=clamp(Math.round(t*20)*5,10,90);
 if(p!==+$('position').value){$('position').value=p;experiment()}
});
new IntersectionObserver(([e])=>{
 stormVisible=e.isIntersecting;
 if(stormVisible&&firstView&&!reduce.matches)replay();
 else syncStorm();
}).observe(document.querySelector('.experiments'));
const quiz=[
 ['Which place belongs to the black-soil belt of Northeast China?','哪一地区位于我国东北黑土区？',
 'The Songnen Plain','松嫩平原','The Sichuan Basin','四川盆地','The Yangtze Delta','长江三角洲',
 'The Songnen Plain lies in Heilongjiang and Jilin. Dark, humus-rich topsoil supports grain farming there.','松嫩平原位于黑龙江和吉林两省。富含腐殖质的黑色表土适宜种粮。'],
 ['Why is the dark surface layer so valuable to crops?','为什么黑色表土对庄稼很重要？',
 'Humus helps hold water and nutrients.','腐殖质有助于保水保肥。','It blocks water from entering the soil.','它能阻止水渗进土里。','Its color stops banks from collapsing.','它的颜色能防止沟壁坍塌。',
 'Humus forms as organic remains break down. When topsoil washes away, there is less water and fewer nutrients around crop roots.','生物残体分解后形成腐殖质。表土流失会使根系周围的水分和养分减少。'],
 ['One drone photo fills more of the screen. How can you compare gully sizes fairly?','一张航拍图在屏幕上显得更大。怎样公平比较两期侵蚀沟的大小？',
 'Match ground distances and align a fixed feature.','让相同实地距离在两图上一样长，再对齐固定地物。','Compare the darkest areas on screen.','比较屏幕上最暗的部分。','Make both files the same size in bytes.','让两个文件的字节数相同。',
 'A 4 m bar must look equally long in both views. Shadows can shift with the Sun.','两图中代表 4 米的线段应一样长。阴影会随太阳位置改变。'],
 ['In Jiutai the tip moved uphill about 3.7 m in five years. What changed?','九台这条沟的上端五年间向坡上移了约 3.7 米。这说明什么？',
 'The head retreated about 0.74 m per year on average.','沟头平均每年后退约 0.74 米。','The whole field lost 3.7 m of topsoil.','整块田的表土都变薄了 3.7 米。','The banks widened by 3.7 m every year.','两岸间距每年增加 3.7 米。',
 'Divide distance by time. The tip records lengthwise change. Measuring width requires a line across the gully.','用距离除以时间。沟头位置反映纵向变化。量宽度要沿横跨沟道的线测量。'],
 ['The same transect crossed 4 m of open channel in May and 6 m in October. What does that show?','同一条剖面线上，五月沟宽 4 米，十月沟宽 6 米。可以得出什么结论？',
 'The channel widened by 2 m there.','这里的沟道变宽了 2 米。','The bed dropped by 2 m.','沟底降低了 2 米。','Exactly two tons of soil washed away.','正好流失了两吨土。',
 'The bank-to-bank distance increased. Depth and soil mass require other measurements.','两岸的间距增大了。沟深和流失土量还需要另行测量。'],
 ['Several rows drain into one low spot. Why can a gully start there?','几条田垄的水流向同一处低地。这里为什么容易出现侵蚀沟？',
 'Concentrated runoff can scour a narrow path.','汇集的径流会集中冲刷地面。','Runoff loses all its energy when streams meet.','水流一汇合就失去了全部能量。','The low spot receives all the rain directly.','雨只落在低地上。',
 'Water arrives from a larger area uphill. On a steep slope it can also move faster.','坡上较大范围的水汇集到这里。坡度较大时，水还可能流得更快。'],
 ['How can you isolate the effect of strip position?','怎样单独研究草带位置的影响？',
 'Keep slope, rainfall and strip width fixed.','固定坡角、雨量和草带宽度。','Move the strip and double the rainfall.','移动草带，同时把雨量加倍。','Change slope and strip width together.','同时改变坡度和草带宽度。',
 'Change only the position. A difference in retained soil can then be linked to that change in the model.','只改变位置。在这个模型中，就能把保土量的差异与位置变化联系起来。'],
 ['A farmer widens a contour grass strip. What trade-off should the farmer consider?','农户打算加宽等高草带。要权衡什么？',
 'More soil may stay, with less area for crops.','可能保住更多土，但种庄稼的面积会减少。','A wider strip always doubles grain output.','草带变宽，粮食产量一定翻倍。','The field gains land and no longer needs rain.','田地面积增加，也不再需要雨水。',
 'Grass slows runoff but takes space. A model of erosion alone cannot predict the harvest.','草带减缓径流，也会占地。仅凭侵蚀模型无法预测收成。']
].map(([q,z,a,az,b,bz,c,cz,e,ez])=>({q:pair(q,z),options:[pair(a,az),pair(b,bz),pair(c,cz)],answer:0,explain:pair(e,ez)}));

function align(){
 const z=+$('zoom').value;
 $('adjust').style.setProperty('--zoom',z/100);
 $('magnify').setAttribute('transform','translate(670 716) scale('+z/100+') translate(-670 -716)');
 document.querySelector('output[for="zoom"]').textContent=z+'%';
 $('zoom').setAttribute('aria-valuetext',z+'%');
 $('alignHint').textContent=L(z===100?copy.matched:copy.adjust);
}
$('zoom').oninput=align;
drag($('zoom'),()=>{
 const z=$('zoom').value;
 return ()=>{$('zoom').value=z;align()};
});
function translate(){
 align();
 const textbook=document.querySelector('.textbook');
 textbook.hidden=!!Lab.topic;
 if(Lab.topic){
  const footer=document.querySelector('.lab-footer p');
  if(footer)footer.textContent=textbook.textContent;
 }else document.title=document.querySelector('h1').textContent+' · '+L(Lab.UI.home);
 $('valley').alt=L(copy.valley);
 $('strips').alt=L(copy.strips);
 $('flight').setAttribute('role','img');
 choose(later);visit(site);calculate();
}
const inBoth=items=>items.flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
// Keep slider values, storm counters and the custom field note out of the pool.
const quizUI=[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again];
for(const q of quiz){
 const correct=q.options[q.answer];
 quizUI.push(pair(Lab.UI.wrong.en+correct.en,Lab.UI.wrong.zh+correct.zh));
}
const sectionNames=all('[data-nav]').map(el=>pair(el.dataset.nav,el.dataset.navZh));
Lab.readAll(()=>inBoth([...htmlTexts,...sectionNames,...Object.values(copy),...visits,...quizUI])
 .map(([text,lang])=>[Lab.speechNorm(text.replace(/[▶✅❌↺]/gu,'')),lang]));
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(inBoth(quiz.flatMap(q=>[q.q,...q.options,q.explain])));
}
Lab.ready(()=>{
 // The catalog omits pending topics from breadcrumbs until publication.
 const pending=Lab.subject?.all?.find(t=>t.id===document.body.dataset.topic);
 const crumb=document.querySelector('.lab-nav .crumb');
 if(!Lab.topic && pending && crumb){
  const title=document.createElement('span');
  title.className='t';
  title.dataset.zh='/ '+pending.zh;
  title.textContent='/ '+pending.en;
  crumb.append(title);
 }
 Lab.quiz($('quiz'),quiz,{count:8});
 const quizHost=$('quiz');
 const question=quizHost.querySelector('.qtext');
 question.tabIndex=-1;
 quizHost.querySelector('.feedback').setAttribute('role','status');
 quizHost.querySelector('.explain').setAttribute('aria-live','polite');
 quizHost.addEventListener('click',e=>{
  if(e.target.closest('.qnext'))question.focus();
  else if(e.target.closest('.opt'))quizHost.querySelector('.qnext').focus({preventScroll:true});
 });
 // Lab.applyLang runs the initial translation immediately after ready.
});
Lab.onLang(translate);
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
