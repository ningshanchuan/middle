(()=>{
'use strict';
const $=id=>document.getElementById(id), all=s=>Array.from(document.querySelectorAll(s));
const pair=(en,zh)=>({en,zh}), L=Lab.L;
const html=all('[data-zh]').map(e=>pair(e.textContent,e.dataset.zh));
const headings=all('[data-nav]').map(e=>pair(e.dataset.nav,e.dataset.navZh));
const names=all('.plots span').map(e=>pair(e.textContent,e.dataset.zh));
const words={
 pause:pair('Ⅱ Pause','Ⅱ 暂停'), play:pair('▶ Play','▶ 播放'),
 zoom:pair('Zoom in · 2×','放大到 2 倍'),wide:pair('Full view','看全景'),
 alt:pair('A cornfield and shrubs above a steep gully in Linxia, Gansu.','甘肃临夏，玉米地和灌木下方是一道陡沟。'),
 failed:pair('Photo unavailable. The original is linked below.','照片暂时无法显示。下方可查看原图。'),
 fixed:pair('Farmland · Annual means','农地 · 年均值'), annual:pair('Annual means','年均值'),
 mode:pair('What to compare','比较方式'),metric:pair('Measurement','测量指标'),cover:pair('Follow one plot','追踪一块地'),
 depthSource:pair('≈ marks estimates from Figure 2D. The abstract gives different runoff means. See the source notes below.','≈ 表示按图 2D 估读。摘要中的径流深均值与图不符，详见下方说明。'),
 undetected:pair('None detected','未检出'),
 approx:pair('≈ marks estimates from the published bars. All bars start at zero.','≈ 表示按原图柱高估读。各柱都从零开始。'),
 loss:pair('≈ marks estimates from Figure 4. Section 2.2 gives the farmland means and reports no observed loss on grass.','≈ 表示按图 4 估读。农地均值见第 2.2 节。文中称草地未观测到土壤流失。'),
 farm:pair('Farmland means from section 2.2. One hectare equals 10,000 m².','农地均值取自第 2.2 节。1 公顷等于 10,000 平方米。'),
 farmLoss:pair('The first two slopes are close. The 25° plot lost over twice as much soil per hectare as either one.','前两块地的数值很接近。25° 农地每公顷的流失量超过另外两块的两倍。'),
 farmOther:pair('With cover fixed, the largest reading here comes from the steepest plot.','固定地表类型后，这组记录中坡度最大的小区数值最高。'),
 lower:pair('B carries less soil than A.','乙带走的土比甲少。'),
 higher:pair('B carries more soil than A.','乙带走的土比甲多。'),
 equal:pair('Both carry the same mass of soil.','两桶水带走的土一样多。'),
 pale:pair('B is paler but carries more soil.','乙的水色较浅，带走的土却更多。'),
 dark:pair('B is muddier but carries less soil.','乙的水更浑，带走的土却更少。')
};
const stories=[
 [pair('Bare soil · Runoff from exposed ground','裸地 · 裸露地表上的径流'),pair('Plants covered less than 5% of this plot in the rainy season. Drops struck exposed soil and loosened grains. Watch the trails join at the outlet.','雨季里，植物覆盖的面积不到这块地的 5%。雨滴直接打在土上，溅起土粒。看几股水怎样汇到出口。')],
 [pair('Farmland · Gaps between rows','农地 · 作物行间的空隙'),pair('The team grew peanuts, sweet potatoes, soybeans and corn in different years. Crops sheltered soil during growth. Harvest left gaps where rain could strike.','研究人员分年种过花生、红薯、大豆和玉米。作物生长时能遮住土壤。收获后，雨滴又能打到裸露的地面。')],
 [pair('Forest · Leaves intercept rain','林地 · 树叶截住部分雨水'),pair('Apricot leaves catch rain. Fallen leaves slow water near the soil. Roots hold grains together, but exposed patches between trees can still erode.','杏树的叶子能截住部分雨水。地上的落叶让水流慢下来。树根能固土，树间裸露的地面仍可能受到冲刷。')],
 [pair('Grass · A low, dense shelter','草地 · 贴近地面的保护层'),pair('Plants covered about 90% of the ground year-round. Stems slow the flow and roots bind soil. Very little water reached these tanks.','这里全年约有 90% 的地面被植物覆盖。草茎让水流减速，草根把土粒连在一起。流到集流池的水很少。')]
];
const descriptions=[
 [pair('Water spread flat · mm','把水摊平 · 毫米'),pair('Runoff depth is the thickness of collected water spread over the footprint. Each millimeter means 100 L on one Hugou plot.','径流深就是把收集的水摊在水平投影面上的厚度。在胡沟，每个小区的径流深每增加 1 毫米，就多流出 100 升水。'),pair('Bare soil sent the most water downhill here. The grass plot’s reading was close to zero.','同坡相比，裸地流出的水最多，草地的读数接近零。')],
 [pair('Adding storm readings · g/L','逐场累加 · 克/升'),pair('Concentration tells how many grams of dry sediment a liter carries. Two storms at 2 and 6 g/L give a sum of 8 g/L. The bars average nine yearly sums.','含沙量表示每升水含多少克干泥沙。比如两场雨分别测得每升 2 克和 6 克。相加得到每升 8 克。图中是九个年度累计值的平均数。'),pair('The yearly sum is highest on bare soil. A single bottle could give a very different reading.','裸地的年累计值最高。单独一瓶水的读数可能大不相同。')],
 [pair('Soil lost per hectare · t/ha','每公顷流失的土 · 吨/公顷'),pair('Soil loss uses the dry mass carried away per area. One metric tonne equals 1,000 kg. The paper writes t/ha as t/hm².','土壤流失量按单位面积流走的干泥沙质量计算。1 吨等于 1,000 千克。论文用 t/hm² 表示吨/公顷。'),pair('Both bare soil and farmland lost more per hectare than forest here.','在这个坡度，裸地和农地每公顷流失的土都多于林地。')]
];
// Row = slope, column = cover. Approximate bar tops in 2D and 3D and crosses in 4.
// Grass near-zero symbols for water and concentration are distinct from reported non-detection of loss.
const data=[
 [[56,38,18,0],[60,42,19,0],[87,53,28,0]],
 [[350,170,55,0],[355,260,35,0],[675,525,145,0]],
 [[25,23.17,7,0],[28,23.23,3,0],[58,52.29,18,0]]
];
const units=['mm','g/L','t/ha'],caps=[90,700,60],angles=[10,15,25],colors=['#c57939','#338b95','#27775b','#87a43c'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const phases=[pair('Raining','降雨中'),pair('Last drops','雨后汇流'),pair('Compare','对比水位'),pair('Emptying','排空水箱')];
let slope=2,cover=0,metric=0,pinned=false,playing=!reduced.matches,zoomed=false,broken=false;
let priorCover=0,priorMetric=0;
function progress(percent,phase){
 const label=L(phases[phase]),time=$('time');
 if($('phase').textContent!==label)$('phase').textContent=label;
 const text=label+' · '+percent+'%';
 if(time.getAttribute('aria-valuetext')!==text){
  time.value=percent;
  $('percent').textContent=percent+'%';
  time.setAttribute('aria-valuetext',text);
 }
}
const storm=hugouStorm($('hills'),progress);
function put(id,obj){$(id).textContent=L(obj)}
function pressed(selector,active){all(selector+' button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)))}
function bind(selector,fn){all(selector+' button').forEach((b,i)=>b.onclick=e=>fn(i,e))}
function play(value,restart=false){
 playing=value;put('play',playing?words.pause:words.play);storm.run(value,restart);
}
function scene(){
 pressed('.plots',cover);
 all('.angles').forEach(group=>Array.from(group.children).forEach((b,i)=>{
  b.setAttribute('aria-pressed',String(i===slope));
  b.setAttribute('aria-label',Lab.lang==='zh'?'坡度 '+angles[i]+' 度':angles[i]+' degree slope');
 }));
 document.querySelector('.plots').setAttribute('aria-label',L(words.cover));
 document.querySelector('.mode').setAttribute('aria-label',L(words.mode));
 document.querySelector('.metrics').setAttribute('aria-label',L(words.metric));
 put('focusTitle',stories[cover][0]);put('focusNote',stories[cover][1]);
 const a=angles[slope],rad=a*Math.PI/180,rise=Math.tan(rad)*20,y=106-rise*10;
 $('wedge').setAttribute('d','M10 106V'+y+'L210 106Z');
 $('incline').setAttribute('d','M10 '+y+'L210 106');
 $('rise').setAttribute('d','M10 106V'+y);
 $('arc').setAttribute('d','M164 106A46 46 0 0 1 '+(210-46*Math.cos(rad))+' '+(106-46*Math.sin(rad)));
 $('drop').textContent='≈ '+rise.toFixed(1)+(Lab.lang==='zh'?' 米':' m');
 storm.show(a,cover);
}
function records(){
 pressed('.mode',+pinned);pressed('.metrics',metric);$('lock').hidden=pinned;
 const u=units[metric],d=descriptions[metric];
 $('chartTitle').textContent=(pinned?L(words.fixed):angles[slope]+'° · '+L(words.annual))+' · '+u;
 put('metricTitle',d[0]);put('measure',d[1]);
 put('finding',pinned?(metric===2?words.farmLoss:words.farmOther):d[2]);
 put('precision',metric===2?(pinned?words.farm:words.loss):metric===0?words.depthSource:words.approx);
 const body=$('bars').tBodies[0];body.replaceChildren();
 for(let i=0;i<(pinned?3:4);i++){
  const c=pinned?1:i,s=pinned?i:slope,n=data[metric][s][c];
  const row=body.insertRow(),label=document.createElement('th');
  const select=document.createElement('button');
  select.textContent=pinned?angles[i]+'°':L(names[i]);
  select.setAttribute('aria-pressed',String(pinned?i===slope:i===cover));
  if(pinned)select.setAttribute('aria-label',Lab.lang==='zh'?'农地坡度 '+angles[i]+' 度':'Farmland at '+angles[i]+' degrees');
  select.onclick=()=>{
   if(pinned)slope=i;else cover=i;
   scene();
   all('#bars button').forEach((b,j)=>b.setAttribute('aria-pressed',String(j===i)));
  };
  label.scope='row';label.append(select);row.append(label);
  const bar=row.insertCell();bar.setAttribute('aria-hidden','true');
  bar.innerHTML='<span class="track"><i></i></span>';
  const fill=bar.querySelector('i');fill.style.width=n/caps[metric]*100+'%';fill.style.setProperty('--tone',colors[c]);
  const value=row.insertCell();value.setAttribute('data-read-live','');
  value.textContent=metric===2&&c===3?L(words.undetected):(metric===2&&c===1?'':'≈ ')+n+' '+u;
 }
}
function setAngle(i){slope=i;scene();records()}
function pin(enabled){
 if(enabled===pinned)return;
 if(enabled){priorCover=cover;priorMetric=metric;cover=1;metric=2}
 else{cover=priorCover;metric=priorMetric}
 pinned=enabled;
}
bind('.plots',(i,event)=>{
 // The soil strips taper with perspective. Keyboard activation and the
 // labels below the tanks always use the button's own index.
 if(event.detail&&event.target.tagName==='BUTTON'){
  const hit=storm.plotAt(event.clientX,event.clientY);
  if(hit!==i)all('.plots button')[hit].focus({preventScroll:true});
  i=hit;
 }
 if(i!==1)pin(false);
 cover=i;scene();records();
});
bind('#rain .angles',setAngle);bind('#lock',setAngle);
bind('.mode',i=>{pin(!!i);scene();records()});
bind('.metrics',i=>{metric=i;records()});
function resetComparison(){cover=0;metric=0;pinned=false;setAngle(2)}
$('restore').onclick=resetComparison;
$('play').onclick=()=>play(!playing);
$('replay').onclick=()=>play(true,true);
$('reset').onclick=()=>{resetComparison();play(!reduced.matches,true)};
reduced.addEventListener('change',()=>{if(reduced.matches)play(false)});
const plain=el=>{const c=el.cloneNode(true);c.querySelectorAll('rt,rp,.py').forEach(x=>x.remove());return c.textContent.trim()};
$('listen').onclick=()=>Lab.speak([plain($('chartTitle')),...Array.from($('bars').rows,r=>plain(r.cells[0])+' '+plain(r.cells[2])),plain($('finding'))].join(Lab.lang==='zh'?'。':'. '));
const plotText=()=>plain($('area'))+' '+plain($('erosion'));
document.querySelector('[data-listen]').onclick=()=>Lab.speak(plotText());
function samples(){
 const v=+$('volume').value,s=+$('strength').value,g=v*s;
 $('liquid').style.height=v/5+'%';
 all('.jar i').forEach((liquid,i)=>{
  const color='color-mix(in srgb,#99d9e3 '+(100-(i?s:10)*5)+'%,#ae581a)';
  liquid.style.background='linear-gradient('+color+',color-mix(in srgb,'+color+' 78%,#593319))';
 });
 const zh=Lab.lang==='zh';
 $('grains').style.width=g/100+'%';
 $('volumeB').textContent=v+(zh?' 升':' L');$('strengthB').textContent=s+(zh?' 克/升':' g/L');$('massB').textContent=g/1000+(zh?' 千克':' kg');
 for(const id of ['volume','strength']){
  const txt=$(id+'B').textContent;
  document.querySelector('output[for='+id+']').textContent=txt;
  $(id).setAttribute('aria-valuetext',Lab.lang==='zh'?(id==='volume'?v+' 升':s+' 克每升'):txt);
 }
 put('comparison',g===1000?words.equal:g>1000?(s<10?words.pale:words.higher):(s>10?words.dark:words.lower));
 $('calc').textContent=$('volumeB').textContent+' × '+$('strengthB').textContent+' = '+g.toLocaleString('en-US')+(zh?' 克':' g');
 $('depth').textContent=v/100+(zh?' 毫米':' mm');
 $('scaledLoss').textContent=g/10000+(zh?' 吨/公顷':' t/ha');
}
function setSamples(v,s){$('volume').value=v;$('strength').value=s;samples()}
$('same').onclick=()=>setSamples(100,10);$('jreset').onclick=()=>setSamples(400,5);
// Keep native range semantics. Restore both the thumb and its dependent view
// if scrolling, Escape or loss of window focus interrupts a gesture.
for(const id of ['strength','volume','time']){
 const input=$(id),clock=id==='time';
 let drag=null;
 const update=()=>{
  if(drag?.cancelled){input.value=drag.value;return}
  if(clock){play(false);storm.seek(+input.value)}else samples();
 };
 const cancel=(hold=false)=>{
  if(!drag)return;
  const {value,resume,position}=drag;
  if(hold)drag.cancelled=true;else drag=null;
  if(clock){storm.seek(position);play(!hold&&resume&&!reduced.matches)}
  else{input.value=value;samples()}
 };
 input.onpointerdown=e=>{
  if(e.button!==0||!e.isPrimary)return;
  drag={id:e.pointerId,value:input.value,resume:playing,position:storm.position()};
  if(clock)play(false);
 };
 window.addEventListener('pointerup',e=>{
  if(e.pointerId!==drag?.id)return;
  if(drag.cancelled)cancel();else drag=null;
 },true);
 window.addEventListener('pointercancel',e=>{if(e.pointerId===drag?.id)cancel()},true);
 window.addEventListener('blur',()=>cancel());
 input.onkeydown=e=>{if(e.key==='Escape')cancel(true)};
 input.oninput=update;
}
function photo(){
 $('land').alt=L(words.alt);
 $('zoom').hidden=broken;$('land').hidden=broken;
 if(broken){
  if(!$('fallback')){
   const fallback=document.createElement('p');fallback.id='fallback';fallback.className='pad';
   $('frame').append(fallback);
  }
  put('fallback',words.failed);return;
 }
 $('land').classList.toggle('enlarged',zoomed);
 $('zoom').setAttribute('aria-pressed',String(zoomed));put('zoom',zoomed?words.wide:words.zoom);
}
$('zoom').onclick=()=>{zoomed=!zoomed;photo()};
$('land').onerror=()=>{broken=true;photo()};
if($('land').complete&&!$('land').naturalWidth)broken=true;
const q=(prompt,options,answer,explain)=>({q:prompt,options,answer,explain});
const quiz=[
 q(pair('Which pair best compares cover?','哪一组最适合比较地表类型？'),[
  pair('Grass at 10° and bare soil at 25°','10° 草地和 25° 裸地'),pair('Forest and farmland at 15°','同为 15° 的林地和农地'),pair('Farmland at 10° and 25°','10° 和 25° 的农地')],1,
  pair('The two 15° plots match in slope, footprint and time. Cover changes.','两个 15° 小区的坡度、投影面积和观测期都相同，地表类型不同。')),
 q(pair('Each plot looks 20 m long and 5 m wide from above. What stays equal?','从正上方看，每块地长 20 米、宽 5 米。什么相同？'),[
  pair('The sloping length','沿坡长度'),pair('The vertical drop','垂直落差'),pair('The 100 m² footprint','100 平方米的水平投影面积')],2,
  pair('The overhead area is 20 × 5 m². The drop grows with slope.','水平投影面积为 20 × 5 平方米。坡度越大，落差越大。')),
 q(pair('A 100 m² plot sends 300 L downhill. Find its runoff depth.','100 平方米的小区流出 300 升水。径流深是多少？'),[
  pair('3 mm','3 毫米'),pair('30 mm','30 毫米'),pair('300 mm','300 毫米')],0,
  pair('A 1 mm layer on this plot holds 100 L. Three layers hold 300 L.','在这块地上，1 毫米厚的水有 100 升。300 升相当于 3 毫米。')),
 q(pair('Which measurement gives the sediment concentration of one sample?','怎样求一份水样的含沙量？'),[
  pair('Liters per plot','每块地的水量'),pair('Grams of dry sediment per liter','每升水中干泥沙的克数'),pair('Tonnes of soil per hectare','每公顷流失的土壤吨数')],1,
  pair('Divide dry sediment mass by sample volume. A larger tank can carry more soil at lower concentration.','用干泥沙质量除以水样体积。水量大时，含沙量低也能带走更多土。')),
 q(pair('A plot loses 3 kg from 100 m². What is the loss per hectare?','100 平方米流失 3 千克土，折合每公顷多少吨？'),[
  pair('0.03 t/ha','0.03 吨/公顷'),pair('3 t/ha','3 吨/公顷'),pair('0.3 t/ha','0.3 吨/公顷')],2,
  pair('One hectare fits 100 footprints. Multiplying by 100 gives 300 kg, or 0.3 tonnes.','一公顷相当于 100 个小区。3 千克乘 100 得 300 千克，也就是 0.3 吨。')),
 q(pair('What stands out in the three farmland soil-loss means?','三块农地的年均土壤流失量有什么特点？'),[
  pair('10° and 15° are close. The 25° mean is much higher.','10° 和 15° 接近，25° 高得多。'),pair('All three are equal.','三个数相等。'),pair('Each step doubles the loss.','每升一档都翻倍。')],0,
  pair('The means were 23.17, 23.23 and 52.29 t/ha. The two increases differ greatly.','年均值依次为每公顷 23.17、23.23 和 52.29 吨。两次增幅相差很大。')),
 q(pair('How can dense grass reduce erosion?','茂密的草怎样减轻侵蚀？'),[
  pair('It removes the slope.','让坡度消失。'),pair('Stems slow runoff and roots hold soil.','草茎减慢径流，草根固定土壤。'),pair('It stops rain over the entire valley.','让整个山谷不再下雨。')],1,
  pair('Grass softens the impact of drops and resists flowing water. This gives water more time to soak in.','草能减弱雨滴冲击，阻挡地表水流，让水有更多时间下渗。')),
 q(pair('The team observed no soil loss on its grass plots. What follows?','研究人员在草地小区未观测到土壤流失。这能说明什么？'),[
  pair('Grass always prevents erosion.','草地永远不会被侵蚀。'),pair('No water reached any grass plot.','没有水落在草地上。'),pair('Those grass plots held soil well during the study.','观测期内，这些草地保土效果好。')],2,
  pair('Three grass plots cannot represent every soil, storm or hillside.','三块草地不能代表所有土壤、降雨和坡面。'))
];
const both=items=>items.flatMap(x=>[[x.en,'en'],[x.zh,'zh']]);
const responses=quiz.map(({options,answer})=>pair(Lab.UI.wrong.en+options[answer].en,Lab.UI.wrong.zh+options[answer].zh));
Lab.readAll(()=>[...both([...html,...headings,...stories.flat(),...descriptions.flat(),...phases,...Object.values(words),...responses,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,
 pair('CC BY-SA 3.0','CC BY-SA 3.0'),pair('Vmenkov','Vmenkov'),...units.map(u=>pair(u,u)),...angles.map(a=>pair(a+'°',a+'°'))])
 .map(([s,l])=>[Lab.speechNorm(s.replace(/[▶↺Ⅱ✅❌]/gu,'')),l]),[plotText(),Lab.lang]]);
if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(both(quiz.flatMap(x=>[x.q,...x.options,x.explain])));
Lab.ready(()=>{
 const crumb=document.querySelector('.lab-nav .crumb');
 if(!Lab.topic&&crumb){
  const tag=document.createElement('span');tag.className='t';tag.dataset.zh='/ '+html[1].zh;tag.textContent='/ '+html[1].en;crumb.append(tag);
 }
 Lab.quiz($('quiz'),quiz,{count:8});
 const question=document.querySelector('.qtext');
 question.tabIndex=-1;
 document.querySelector('.feedback').setAttribute('role','status');
 document.querySelector('.explain').setAttribute('aria-live','polite');
 $('quiz').addEventListener('click',e=>{
  if(e.target.closest('.qnext'))question.focus();
  if(e.target.closest('.opt'))document.querySelector('.qnext').focus({preventScroll:true});
 });
});
Lab.onLang(()=>{
 if(!Lab.topic)document.title=L(html[1])+' · '+L(Lab.UI.home);
 document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
 if(Lab.subject)document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
 scene();play(playing);records();samples();photo();
});
})();
