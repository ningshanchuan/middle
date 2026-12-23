(()=>{
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const pair=(en,zh)=>({en,zh}), L=Lab.L, zh=()=>Lab.lang==='zh';
const words={
  pause:pair('Pause','暂停'), play:pair('Animate','播放'), resume:pair('Resume','继续'),
  less:pair('Decrease by one square kilometer','减少 1 平方千米'), more:pair('Increase by one square kilometer','增加 1 平方千米'),
  rise:pair('Grow the selected bloom','让选中这天的水华扩大'),shrink:pair('Shrink the selected bloom','让选中这天的水华缩小'),
  standard:pair('PEP Geography · Grade 8, Book 1, Building a Beautiful China · Book 2, Yangtze River Delta','人教版地理 · 八上《建设美丽中国》· 八下《长江三角洲地区》'),
  undo:pair('See original','对照起点'), back:pair('Back to your values','返回我的数据'),
  top:pair('This day sets the peak. Each extra square kilometer adds just ¼ km² to the mean.','这一天的面积最大。它每增加 1 平方千米，平均面积只增加 ¼ 平方千米。'),
  tie:pair('Several days share the peak. Lower just this one and the maximum stays put.','有几天并列最大。只调低这一天，最大面积不变。'),
  low:pair('Another day sets the peak. Below that mark, changing this day moves only the mean.','另一天的面积更大。只要不超过它，调节这一天就只会改变平均面积。'),
  zero:pair('There is no surface bloom on any of the four days. If you increase one day’s area, that day will have the largest area.','四天都没有水华。任选一天调高，它的面积就最大。'),
  bare:pair('No bloom on this day. Its zero still counts when you divide by four.','这一天没有水华。算平均面积时，零也算一天。'),
  show:pair('Show dates','显示日期'), hide:pair('Hide dates','遮住日期'),
  photo:pair('Satellite view of Lake Taihu with pale green swirls beside islands.','太湖卫星影像，岛屿旁有浅绿色的条纹。'),
  full:pair('The bloom covers the entire model lake. Shrink it to see how the mean responds.','水华铺满了整个模拟湖面。调小面积，看看平均值怎么变。')
};
function clips(s){return Lab.paragraphClips?Lab.paragraphClips(s,Lab.lang):[s]}
function readable(el,s){el.dataset.readPara=JSON.stringify(clips(s))}
function write(el,s){
  if(el._copy!==s||el.dataset.zh&&el.textContent!==s){el._copy=s;el.textContent=s;readable(el,s)}
}
function live(el,s){
  if(el.textContent!==s){el.textContent=s;el.dataset.readPara=JSON.stringify([s])}
}
const fixed=all('header.hero [data-zh],main [data-zh]').map(el=>[el,pair(el.textContent.trim(),el.dataset.zh)]);
const days=Array.from({length:4},(_,i)=>pair('Day '+(i+1),'第 '+(i+1)+' 天'));
const labels=days.map(d=>pair(d.en+' bloom area',d.zh+'水华面积'));
const unit=v=>zh()?v+' 平方千米':v+' km²';
const start=[12,24,32,16],range=$('#spread'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
let values=start.slice(),day=2,saved=null,playing=false,elapsed=0,frame=0,then=0,inView=false;
let from=start[2],to=72,readingValues=null;
function endValues(){
  if(readingValues){readingValues=null;Lab.stopSpeech()}
}
const cards=days.map((name,i)=>{
  const b=document.createElement('button');
  b.innerHTML='<span></span><canvas width="170" height="117" aria-hidden="true"></canvas><b data-read-live></b>';
  b.onclick=()=>{stop();day=i;render()};
  $('#days').append(b);
  return b;
});
const draw=paintLake($('#lake'),all('#days canvas'));
const gulls=$('#gulls');
function stats(){
  const mean=values.reduce((a,b)=>a+b,0)/4, max=Math.max(...values);
  return {mean,max};
}
function render(){
  endValues();
  const {mean,max}=stats(),v=values[day];
  draw(values,day);
  $('#lake').setAttribute('aria-label',L(labels[day])+' · '+unit(v));
  cards.forEach((b,i)=>{
    write(b.firstElementChild,L(days[i]));
    b.setAttribute('aria-pressed',i===day);
    live(b.lastElementChild,values[i]+' km²');
    b.setAttribute('aria-label',L(days[i])+' · '+unit(values[i]));
  });
  write($('#dayLabel'),L(labels[day]));
  range.value=v;
  range.setAttribute('aria-valuetext',unit(v));
  live($('#area'),unit(v));
  live($('#mean'),unit(mean));live($('#max'),unit(max));
  all('.metric i').forEach((el,i)=>el.style.width=(i?max:mean)+'%');
  live($('#formula'),'('+values.join(' + ')+') ÷ 4 = '+unit(mean));
  const reason=!max?'zero':!v?'bare':v<max?'low':values.filter(n=>n===max).length>1?'tie':v===100?'full':'top';
  write($('#why'),L(words[reason]));
  range.disabled=!!saved;
  $('#play').disabled=!!saved;
  $('#less').disabled=!!saved||v===0;
  $('#more').disabled=!!saved||v===100;
  $('#compareNote').hidden=!saved;
  write($('#swap'),L(saved?words.back:words.undo));
  $('#swap').disabled=!saved && values.every((n,i)=>n===start[i]);
  write($('#play'),L(playing?words.pause:elapsed?words.resume:words.play));
  $('#play').title=L(playing?words.pause:elapsed?words.resume:v<=60?words.rise:words.shrink);
}
function schedule(){
  cancelAnimationFrame(frame);then=0;
  if(playing&&inView&&!document.hidden)frame=requestAnimationFrame(tick);
}
function tick(now){
  if(!playing)return;
  if(then)elapsed+=Math.min(64,now-then);
  then=now;
  const part=Math.min(elapsed/5500,1);
  // Glide on the same clock as the model so pause also freezes the flock.
  if(!reduce.matches){
    const a=part*2*Math.PI;
    gulls.style.transform=`translate(${75*Math.sin(a)}%,${90*(Math.cos(a)-1)}%) rotate(${-12*Math.sin(a)}deg)`;
  }
  const next=Math.round(from+(to-from)*(1-Math.cos(Math.PI*part))/2);
  if(part===1){playing=false;elapsed=0}
  if(values[day]!==next||!playing){values[day]=next;render()}
  if(playing)frame=requestAnimationFrame(tick);
}
function stop(){playing=false;elapsed=0;schedule()}
function reset(play){
  gulls.style.transform='';
  stop();day=2;values=start.slice();saved=null;from=start[2];to=72;playing=play;render();schedule();
}
$('#play').onclick=()=>{
  if(!playing&&!elapsed){
    from=values[day];
    to=from<=60?from+40:from-40;
  }
  playing=!playing;schedule();render();
};
$('#reset').onclick=()=>reset(false);
$('#replay').onclick=()=>reset(true);
$('#swap').onclick=()=>{
  stop();
  if(saved){({values,day}=saved);saved=null}
  else {saved={values,day};values=start.slice();day=2}
  render();
};
document.addEventListener('visibilitychange',schedule);
new IntersectionObserver(entries=>{inView=entries[0].isIntersecting;schedule()}).observe($('.exhibit'));
reduce.addEventListener('change',()=>{if(reduce.matches){stop();gulls.style.transform='';render()}});
// Keep a single owner for a drag. Native ranges may send more input after Escape.
let cancelDrag=null;
function bindSlider(el,change,begin=()=>{}){
  let active=null,restore=null;
  function finish(cancel,ignoreUntilRelease=false){
    if(!active)return;
    const {value,id}=active;
    active=null;cancelDrag=null;
    if(cancel){
      restore=ignoreUntilRelease?value:null;el.value=value;change(+value);
    }
    if(el.hasPointerCapture(id))el.releasePointerCapture(id);
  }
  el.addEventListener('pointerdown',e=>{
    if((e.isTrusted&&!e.isPrimary)||e.button!==0||el.disabled)return;
    cancelDrag?.();begin();restore=null;
    active={value:el.value,id:e.pointerId};cancelDrag=()=>finish(true,true);
    if(e.isTrusted)el.setPointerCapture(e.pointerId);
  });
  el.addEventListener('keydown',e=>{if(e.key!=='Escape')restore=null});
  document.addEventListener('pointerup',()=>{restore=null});
  el.addEventListener('input',()=>{
    if(restore!==null){el.value=restore;return}
    change(+el.value);
  });
  for(const event of ['pointercancel','lostpointercapture','pointerup']){
    el.addEventListener(event,e=>{if(active?.id===e.pointerId)finish(event!=='pointerup',event==='lostpointercapture')});
  }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag?.()});
window.addEventListener('blur',()=>cancelDrag?.());
document.addEventListener('pointerdown',e=>{if(!e.target.closest?.('input[type=range]'))cancelDrag?.()},true);
function edit(n){stop();values[day]=n;render()}
bindSlider(range,edit,()=>{stop();render()});
$('#less').onclick=()=>edit(values[day]-1);
$('#more').onclick=()=>edit(values[day]+1);
$('#hear').onclick=event=>{
  if(playing){playing=false;schedule();render()}
  endValues();
  const {mean,max}=stats();
  const spoken=n=>n+' square kilometer'+(n===1?'':'s');
  const line=zh()?days.map((d,i)=>d.zh+unit(values[i])).join('，')+'。平均面积'+unit(mean)+'，最大面积'+unit(max)+'。':
    days.map((d,i)=>d.en+', '+spoken(values[i])).join('. ')+'. Mean, '+spoken(mean)+'. Maximum, '+spoken(max)+'.';
  $('#silent').hidden=true;
  if(!window.speechSynthesis||!window.SpeechSynthesisUtterance){$('#silent').hidden=false;return}
  const token=readingValues={};
  speakLiveValue(line,{inner:true,onend:ok=>{
    if(readingValues!==token)return;
    readingValues=null;
    if(!ok&&!Lab.speechHalted()&&!Lab.speaking())$('#silent').hidden=false;
  }});
};
const views=[
  [0,0,1,pair('The lake stretches about 70 km. Look for the island near the middle of its eastern shore.','太湖长约 70 千米。沿东岸找一找湖中的大岛。')],
  [39,39,5,pair('At five times the scale, look just north of the large island. Green threads curl together like strands of silk.','放大到原来的 5 倍，看大岛北边。细细的绿色条纹像丝线一样绕在一起。')],
  [28,14,3,pair('Wuxi lies on the north shore of Taihu. Look along the bays for places where green water reaches the shore near the city.','无锡在太湖北岸。沿着湖湾，找找城区和绿色湖水相接的地方。')]
];
let view=0;
function showView(i){
  view=i;
  const [x,y,z,note]=views[i];
  $('#photo').style.transform=z===1?'none':'translate('+(50-x*z)+'%,'+(40-y*z)+'%) scale('+z+')';
  all('#zooms button').forEach((b,j)=>b.setAttribute('aria-pressed',i===j));
  write($('#viewNote'),L(note));
  $('#shore').hidden=i!==2;
}
all('#zooms button').forEach((b,i)=>b.onclick=()=>showView(i));
function fallback(){$('#noPhoto').hidden=false;$('#frame').hidden=true;$('#zooms').hidden=true;$('#viewNote').hidden=true}
$('#photo').onerror=fallback;
if($('#photo').complete&&!$('#photo').naturalWidth)fallback();
for(let i=0;i<40;i++){
  const dot=document.createElement('i'),a=i*2.4,r=6.7*Math.sqrt(i);
  dot.style.left=50+r*Math.cos(a)+'%';dot.style.top=50+r*Math.sin(a)+'%';
  $('.drop').append(dot);
}
function sample(n){
  all('.drop i').forEach((dot,i)=>dot.hidden=i>=n);
  const s=zh()?n+' 个细胞/毫升':n+' cells/mL';
  live($('#count'),s);$('#cells').setAttribute('aria-valuetext',s);
}
bindSlider($('#cells'),sample);
const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ').map((s,i)=>pair(s,(i+1)+'月'));
const calendar=months.map((_,i)=>{
  const tag=document.createElement('span');if(i>=2&&i<10)tag.className='in';
  $('#months').append(tag);return tag;
});
const series=[
  [pair('Mean bloom area','水华平均面积'),15.8],
  [pair('Maximum bloom area','水华最大面积'),4.3],
  [pair('Algal density','藻密度'),17.5]
].map(([name,drop])=>{
  const b=document.createElement('button');
  b.innerHTML='<span></span><span class="track"><i></i></span><strong></strong>';
  $('#indices').append(b);
  const item={b,name,drop,year:2024};
  b.onclick=()=>{item.year=item.year===2024?2023:2024;bars()};
  return item;
});
function bars(){
  $('#base').setAttribute('aria-pressed',series.every(r=>r.year===2023));
  $('#latest').setAttribute('aria-pressed',series.every(r=>r.year===2024));
  series.forEach(({b,name,year,drop})=>{
    const amount=year===2023?'100':(100-drop).toFixed(1);
    write(b.firstElementChild,L(name));
    b.classList.toggle('baseline',year===2023);
    b.querySelector('i').style.width=amount+'%';
    const s=year+(zh()?' 年':'')+' · '+amount+(year===2024?'  (−'+drop+'%)':'');
    live(b.lastElementChild,s);
    b.lastElementChild.setAttribute('data-read-live','');
    b.setAttribute('aria-label',L(name)+' '+s+ (zh()?'，切换年份':', switch year'));
  });
}
$('#base').onclick=()=>{series.forEach(r=>r.year=2023);bars()};
$('#latest').onclick=()=>{series.forEach(r=>r.year=2024);bars()};
function site(lake){
  $('#lakeSite').setAttribute('aria-pressed',lake);$('#riverSite').setAttribute('aria-pressed',!lake);
  $('#lakeRecord').hidden=!lake;$('#riverRecord').hidden=lake;
  $('#current').setAttribute('stroke-width',lake?3:2+Number($('#flow').value)/10);
}
$('#riverSite').onclick=()=>site(false);$('#lakeSite').onclick=()=>site(true);
function flow(n){
  if(!$('#riverRecord').hidden)$('#current').setAttribute('stroke-width',2+n/10);
  const v=zh()?n+' 升/秒':n+' L/s';
  $('#flow').setAttribute('aria-valuetext',v);
  live($('#load'),v+(zh()?' × 0.10 毫克/升 = '+n/10+' 毫克/秒':' × 0.10 mg/L = '+n/10+' mg/s'));
}
bindSlider($('#flow'),flow);
function fold(hide){
  $('#timeline').hidden=hide;$('#covered').hidden=!hide;
  $('#fold').setAttribute('aria-expanded',!hide);
  write($('#fold'),L(hide?words.show:words.hide));
}
$('#fold').onclick=()=>fold(!$('#timeline').hidden);

const question=(q,a,b,c,why)=>({q:pair(...q),options:[a,b,c].map(p=>pair(...p)),answer:0,explain:pair(...why)});
const quiz=[
  question(['Which comparison matches Jiangsu’s 2024 bloom report?','江苏公布的 2024 年水华同比数据，比较的是哪两个时段？'],
    ['March–October in both 2023 and 2024','2023 年和 2024 年各自的 3 至 10 月'],['Summer 2023 and all of 2024','2023 年夏季和 2024 年全年'],['January–December in both years','两年各自的 1 至 12 月'],
    ['Matching the eight months keeps the seasons comparable. The lake chemistry record covers the full year.','对齐这八个月，比较的季节才一致。湖体总磷记录覆盖全年。']),
  question(['Four areas are 12, 24, 32 and 16 km². What are the mean and maximum?','四次面积是 12、24、32、16 平方千米。平均面积和最大面积各是多少？'],
    ['21 and 32 km²','21 和 32 平方千米'],['24 and 32 km²','24 和 32 平方千米'],['21 and 84 km²','21 和 84 平方千米'],
    ['The four readings add up to 84. Divide by four to get 21. The largest reading is 32.','四个数的和是 84。除以 4 得 21。最大的读数是 32。']),
  question(['One day rises from 12 to 20 km². The largest of the other three is 32 km². What changes?','一天的面积从 12 增至 20 平方千米。其余三天最大为 32 平方千米。结果怎样？'],
    ['Mean up 2 km², peak unchanged','平均增加 2 平方千米，最大值不变'],['Mean up 8 km², peak unchanged','平均增加 8 平方千米，最大值不变'],['Both up 2 km²','都增加 2 平方千米'],
    ['Share the extra 8 across four readings. The changed value stays below 32.','增加的 8 由四天平分。调高后仍低于 32。']),
  question(['What would measure algal density?','哪个读数表示藻密度？'],
    ['Cells per milliliter','每毫升水中的藻细胞数'],['Square kilometers of surface streaks','水面条带的面积，单位为平方千米'],['Milligrams of phosphorus per liter','每升水中磷的毫克数'],
    ['Density here counts cells in a fixed volume. A satellite image shows a surface pattern.','这里的密度指单位体积中的藻细胞数。卫星图展示的是水面分布。']),
  question(['The previous maximum has index 100. It falls by 4.3%. What is the new index?','上年最大面积记作 100。今年下降 4.3%，新指数是多少？'],
    ['95.7','95.7'],['4.3','4.3'],['104.3','104.3'],
    ['Subtract 4.3 from 100. The result is a relative value without area units.','用 100 减去 4.3。得到的是相对数，没有面积单位。']),
  question(['Which record belongs with 0.050 mg/L?','0.050 毫克/升对应哪份记录？'],
    ['Annual mean total phosphorus in lake water','湖体总磷年均浓度'],['Annual phosphorus load in every river','每条河流的总磷年负荷'],['March–October algal density','3 至 10 月的藻密度'],
    ['Jiangsu reported a 2024 lake concentration. A river load also depends on how much water flows past.','江苏公布的是 2024 年湖体浓度。河流负荷还取决于流过的水量。']),
  question(['How could mean area fall 15.8% while the peak fell just 4.3%?','平均面积下降 15.8%，最大面积只下降 4.3%，可能是什么情况？'],
    ['Many readings fell while the largest stayed close to its old value.','许多读数降低，最大值却与上年接近。'],['Every area fell by exactly 15.8%.','每次面积都恰好减少 15.8%。'],['The mean used only the biggest bloom.','平均面积只用了最大一次的数值。'],
    ['Many smaller blooms can pull down the mean. The single largest observation determines the peak.','多次小面积水华能拉低平均值。最大值只看面积最大的一次。']),
  question(['Which extra evidence could help separate dredging from weather effects?','要区分清淤和天气的影响，还需要什么证据？'],
    ['Before-and-after records from similar bays with and without dredging','相似湖湾同期的前后记录，一处清淤，一处未清淤'],['Only the date the dredging boat arrived','只查清淤船到达的日期'],['Another copy of the lake-wide percentages','再抄一份全湖的变化百分比'],
    ['A comparison bay helps show changes both places experienced. Dates alone cannot isolate one project’s effect.','对照湖湾能显示两地共同经历的变化。只看日期，分不清单个项目的作用。'])
];
const quizHost=$('#quiz');
Lab.quiz(quizHost,quiz,{count:quiz.length,pool:quiz});
$('#quiz .feedback').setAttribute('role','status');
for(const node of all('#quiz .qtext,#quiz .explain'))node.tabIndex=-1;
quizHost.addEventListener('click',e=>{
  if(e.target.closest('.opt'))$('#quiz .explain').focus();
  if(e.target.closest('.qnext'))$('#quiz .qtext').focus();
});
// Static labels and every offscreen explanation are available to the recording crawler.
// Data generated by sliders, index bars and students' drafts stay out of that inventory.
// Narrate the two fixed worked-example rows as sentences, with their units.
const workedRows=[
  pair('Earlier year. The four areas are 20, 40, 70 and 60 square kilometers.','上年四天的面积依次是 20、40、70、60 平方千米。'),
  pair('Later year. The four areas are 12, 30, 67 and 51 square kilometers.','次年四天的面积依次是 12、30、67、51 平方千米。')
];
const inventory=[...fixed.map(([,p])=>p),...Object.values(words),...days,...labels,...workedRows,
  ...all('[data-nav]').map(el=>pair(el.dataset.nav,el.dataset.navZh)),
  ...months,...views.map(v=>v[3]),...series.map(r=>r.name),Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,
  pair($('#draft').placeholder,$('#draft').dataset.zhPlaceholder)];
const rows=items=>items.flatMap(p=>clips(L(p)).map(s=>[s,Lab.lang]));
Lab.readAll(()=>rows(inventory));
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(()=>{
    const items=quiz.flatMap(t=>[t.q,...t.options,t.explain]);
    const pool=rows(items);
    const fmt=(o,n)=>L(o).replace('{n}',n).replace('{s}',n).replace('{t}',quiz.length);
    quiz.forEach((q,i)=>{
      pool.push([L(Lab.UI.wrong)+L(q.options[q.answer]),Lab.lang],[fmt(Lab.UI.q,i+1),Lab.lang]);
    });
    for(let i=0;i<=quiz.length;i++)pool.push([fmt(Lab.UI.done,i),Lab.lang]);
    return pool;
  });
}
Lab.onLang(()=>{
  cancelDrag?.();
  $('#silent').hidden=true;
  fixed.forEach(([el,p])=>readable(el,L(p)));
  all('.worked tbody tr').forEach((row,i)=>readable(row,L(workedRows[i])));
  for(const id of ['less','more']){
    const b=$('#'+id);
    b.title=L(words[id]);b.setAttribute('aria-label',b.title);
  }
  write($('.lab-footer p'),L(words.standard));
  $('.lab-nav .home').setAttribute('aria-label',L(Lab.UI.home));
  $('.lab-nav .crumb a').setAttribute('aria-label',L(Lab.subject));
  for(const b of all('.lab-lang button'))b.setAttribute('aria-label',b.dataset.lang==='en'?L(pair('English','英语')):L(pair('Chinese','中文')));
  $('#photo').alt=L(words.photo);
  calendar.forEach((el,i)=>write(el,L(months[i])));
  render();showView(view);sample(+$('#cells').value);flow(+$('#flow').value);bars();fold($('#timeline').hidden);
});
site(true);
reset(!reduce.matches);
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
