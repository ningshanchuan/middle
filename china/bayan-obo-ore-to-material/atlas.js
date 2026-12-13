(() => {
'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => Array.from(document.querySelectorAll(selector));
const L = Lab.L;
const texts = [];
function t(en,zh) {
  const pair = {en,zh};
  texts.push(pair);
  return pair;
}
const staticText = all('header.hero [data-zh],main [data-zh]').map(el =>
  [el,t(el.dataset.en ?? el.textContent.trim(),el.dataset.zh)]);
function readable(el,...parts) {
  el.dataset.readPara = JSON.stringify(parts);
  el.lang = Lab.lang;
}
function put(id,pair) {
  const el = $('#'+id), str = L(pair);
  if (el.dataset.readPara !== JSON.stringify([str])) {
    el.textContent = str;
    readable(el,str);
  }
}
function select(group,index) {
  all('[data-'+group+']').forEach(el => el.setAttribute('aria-pressed',String(+el.dataset[group] === index)));
}
function bind(group,action) {
  all('[data-'+group+']').forEach(el => el.onclick = () => action(+el.dataset[group]));
}

const scenes = [
  t('Ore specimen · drawing','矿石标本 · 示意'),
  t('Regional sketch','区域位置示意'),
  t('Geological map','矿区地质图'),
  t('Mineral uses','矿物的用途')
];
const buttons = {
  pause:t('Pause','暂停'), play:t('Play','播放'),
  source:t('See original crop','看原图局部'), sketch:t('Back to tracing','返回简图'),
  forward:[t('Open the map','展开地图'),t('Zoom into the district','放大到矿区'),t('See how the minerals are used','查看两种矿物的用途')],
  follow:[t('See how iron is used to make rails','看铁怎样用来制造钢轨'),t('See how neodymium is used to make magnets','看钕怎样用来制造磁体')],
  next:t('Next stage','下一步'), other:t('Switch paths','换一条路线'),
  zoom:t('Look closer','放大细节'), wide:t('Full view','恢复全图'),
  baseline:t('See starting values','对照初始值'), restore:t('Restore my values','恢复我的设置')
};
const specimen = [
  [t('Dark grain · iron','深色颗粒 · 铁'),
   t('In magnetite, iron combines with oxygen. Steelmakers can use the iron in a rail. Try the gold grain next.','磁铁矿中的铁和氧结合在一起。用这些铁炼成的钢可以制成钢轨。再点点金色颗粒。')],
  [t('Golden grain · rare earths','金色颗粒 · 稀土'),
   t('Rare earths are a group of elements. Monazite can contain several, including neodymium. Some headphone magnets use this metal.','稀土是一组元素的统称。独居石能含有多种稀土元素，钕就是其中之一。有些耳机的磁体里就有钕。')]
];
const region = [t('A dot covers a whole district','一个点代表一片矿区'),
  t('Switch to the geological map to see the types of rock in the district.','切换到矿区图，看看矿区里有哪些岩石。')];
const cues=[t('Fe · Iron ore','Fe · 铁矿体'),t('Dolt · Dolostone','Dolt · 白云岩'),t('Fault','断层')];
const legends = [
  [t('Fe marks iron','Fe 代表铁'),t('The pink lenses mark iron ore bodies. Each is a mass of ore in the deposit. The two larger shapes on the right are the Main and East bodies.','粉红色透镜状图形表示铁矿体。矿体是矿床中矿石集中的部分。右边两个较大的图形对应主矿体和东矿体。')],
  [t('A wider blue band','更宽的蓝色条带'),t('The blue band marks dolostone, a rock that contains much of the ore. It extends beyond the pink shapes. Its whole area cannot be counted as ore.','蓝色表示白云岩。许多矿体位于这种岩石中。蓝色比粉红色延伸得更远。不能把整片白云岩都算作矿石。')],
  [t('A line through rock','切过岩层的线'),t('A fault is a break where rocks have moved past each other. Follow the sloping line just west of the Main body. It crosses several colors.','断层是两侧岩石发生相对移动的破裂面。主矿体西侧有一条斜线。它穿过了几种颜色的岩层。')]
];
const paths = [
  [
    [t('Mine rock containing magnetite','采出含磁铁矿的矿石'),t('Workers remove ore from the deposit. The rock still contains a mixture of minerals.','工人从矿床中采出矿石。这时，多种矿物还混在一起。')],
    [t('Collect magnetic grains','选出磁性颗粒'),t('Crushing frees grains. A magnetic separator attracts magnetite. The collected material is called concentrate because it is richer in the desired mineral.','破碎能让矿物颗粒彼此分开。磁选机吸引磁铁矿颗粒。有用矿物含量提高了，得到的物料叫精矿。')],
    [t('Smelt the ore and make steel rails','炼铁、炼钢和轧制钢轨'),t('Smelting removes oxygen from the iron oxide. Steelmakers adjust the carbon content of iron to make steel. Rollers shape the steel into rails.','冶炼时，铁的氧化物失去氧，得到铁。炼钢时要调节含碳量。再把钢轧制成钢轨。')]
  ],[
    [t('Mine rock with rare earth minerals','采出含稀土矿物的矿石'),t('This rock can contain monazite alongside magnetite. “Rare earths” names a group of elements. A grain can carry several of them.','这样的岩石里，独居石和磁铁矿可以共存。稀土是一组元素的统称。一颗矿物里就可能有好几种。')],
    [t('Concentrate, then separate','先选矿，再分离'),t('Sorting collects rare earth minerals into a concentrate. Chemical processing then separates a neodymium compound from other rare earth compounds.','选矿把稀土矿物集中到精矿中。其中含有多种稀土元素。接着用化学方法分离出钕的化合物。')],
    [t('A magnet for headphones','做一枚耳机磁体'),t('Refining produces neodymium metal. Makers combine it with iron and boron. They shape and magnetize this material to make a small, strong magnet.','从钕的化合物中提炼出金属钕。再加入铁和硼制成材料。经过成形、充磁，就能做出小巧而磁力强的磁体。')]
  ]
];
const stages = [
  [t('Iron concentrate','铁精矿'),t('Steel rail','钢轨')],
  [t('Rare earth concentrate','稀土精矿'),t('Magnet','磁体')]
];
const notes = [
  t('A solid ring marks your grain. Sizes and colors are exaggerated. Looks alone cannot identify a mineral.','实线圈标出所选颗粒。大小和颜色经过夸张。仅凭外观无法确定矿物种类。'),
  t('North is up. The diagram shows direction and approximate distance. The curves are decorative.','上方是北。示意图只表示方向和大致距离。曲线为装饰。'),
  t('The legend has no separate rare earth outline. Evidence for rare earths comes from mineral studies.','图例没有单独标出稀土的分布范围。稀土存在的证据来自矿物研究。'),
  t('These are possible routes. The map cannot tell where the metal in any particular product came from.','这是两条可能的路线。单凭地图，无法确定某件产品的金属来自哪里。')
];
const sourceNote=t('Compare this crop with the tracing. The scale bar at lower left spans 2 km. Choose any symbol to return to the tracing.','对照简图，找一找原图里的符号。左下角标尺代表 2 千米。点任一图例可返回简图。');
const mapError=t('The original image is unavailable. Explore the tracing instead.','原图暂时无法显示，可以继续查看简图。');

// Static flecks on the illustrated specimen, generated only once.
const chips = [];
for (let i=0;i<174;i++) {
  const x=100+(i*97)%428, y=40+(i*61+i*i*7)%270;
  const size=2+i%9;
  const color=['#fff2cb','#412438','#ffa85c','#ffe7ac','#101e2e','#729098'][i%6];
  chips.push('<path transform="translate('+x+' '+y+') rotate('+(i*47%360)+') scale('+size+')" d="M-1 0 .3 -1 1 .1 .6 .8Z" fill="'+color+'" opacity=".51"/>');
}
$('#chips').innerHTML=chips.join('');
$('#contours').innerHTML=Array.from({length:24},(_,i)=>
  '<path transform="translate(0 '+(i*21-76)+')" d="M0 45Q88 -15 154 11T319 12T490 0T670 40"/>').join('');
$('#grains').innerHTML=Array.from({length:15},(_,i)=>
  '<path transform="translate('+(267+i%5*25+(i%2)*5)+' '+(142+Math.floor(i/5)*29)+') rotate('+(i*45)+')" d="M-10 -4 2 -11 11 2 6 10 -7 7Z"/>').join('');

const motion=matchMedia('(prefers-reduced-motion: reduce)');
const defaults={view:0,key:0,original:false,route:0,step:0};
const state={...defaults};
const frames=['rock','region','district','process'];
const panels=['samples','locate','legend','routes'];
const consoleBox=$('.console');
let running=false, remaining=0, timer, until, unfolding=false, paperFailed=false;
function showPlay() {
  consoleBox.classList.toggle('paused',!running);
  $('#pause').hidden=state.view!==0 && !unfolding;
  put('pause',running?buttons.pause:buttons.play);
}
function stop() {
  if (running) remaining=Math.max(0,until-performance.now());
  clearTimeout(timer);
  running=false;
  showPlay();
}
function start() {
  clearTimeout(timer);
  running=true;
  until=performance.now()+remaining;
  showPlay();
  timer=setTimeout(()=>{
    if (unfolding) {
      stop();
      unfolding=false;
      render();
      return;
    }
    state.view=2;
    unfolding=!motion.matches;
    render();
    if (unfolding) {remaining=1150; start();}
    else stop();
  },remaining);
}
function reset(play=false) {
  stop();
  unfolding=false;
  Object.assign(state,defaults);
  remaining=4600;
  render();
  $('#rock').getAnimations?.({subtree:true}).forEach(a=>{a.currentTime=0;});
  if (play) start();
}
function render() {
  const {view,key,original,route,step}=state;
  const active=document.activeElement;
  showPlay();
  frames.forEach((id,i)=>{
    $('#'+id).hidden=i!==view && !(unfolding && i===0);
    $('#'+panels[i]).hidden=i!==view;
  });
  $('#district').classList.toggle('reveal',unfolding);
  $('#rock').classList.toggle('into',unfolding);
  $('#rock').inert=unfolding;
  $('#slide').value=view;
  $('#slide').setAttribute('aria-valuetext',L(scenes[view]));
  put('sceneTitle',scenes[view]);
  for(const [name,index] of Object.entries({stop:view,min:route,key,route,step})) select(name,index);
  $('#target').setAttribute('cx',route?407:229);
  $('#target').setAttribute('cy',route?131:192);
  put('follow',buttons.follow[route]);
  put('mapCue',cues[key]);
  $('#district').dataset.symbol=key;
  $('#district').classList.toggle('source',original);
  $('#tracing').style.display=original?'none':'';
  $('#ruler').style.display=original?'none':'';
  $('#paper').style.display=original?'':'none';
  $('#rings').style.display=key===0&&!original?'':'none';
  $('#mapKey').hidden=!original;
  if(!original) $('#mapKey').open=false;
  $('#original').hidden=paperFailed;
  put('original',buttons[original?'sketch':'source']);
  $('#grains').setAttribute('fill',route?'url(#copper)':'url(#steel)');
  $('#speaker').style.display=route?'':'none';
  $('#rail').style.display=route?'none':'';
  $('#stepRing').setAttribute('cx',[106,319,533][step]);
  put('middle',stages[route][0]);
  put('end',stages[route][1]);
  const [head,desc]=[specimen[route],region,legends[key],paths[route][step]][view];
  put('detail',head);
  put('explain',desc);
  put('sceneNote',view===2 && paperFailed?mapError:view===2 && original?sourceNote:notes[view]);
  put('forward',view===3?(step===2?buttons.other:buttons.next):buttons.forward[view]);
  if(active?.closest('#atlas [hidden],#atlas [inert]')) $('[data-stop="'+view+'"]').focus({preventScroll:true});
}
function update(values) {
  stop();
  unfolding=false;
  Object.assign(state,values);
  remaining=state.view===0 ? 4600 : 0;
  render();
}
bind('stop',view=>update({view}));
bind('jump',view=>update({view,step:0}));
bind('min',route=>update({route,step:0}));
bind('key',key=>update({key,original:false}));
bind('route',route=>update({route}));
bind('step',step=>update({step}));
$('#paper').addEventListener('error',()=>{paperFailed=true;state.original=false;render();});
$('#original').onclick=()=>update({original:!state.original});
$('#forward').onclick=()=>{
  if(state.view<3) update({view:state.view===2?3:2,step:0});
  else if(state.step<2) update({step:state.step+1});
  else update({route:1-state.route,step:0});
};
$('#reset').onclick=()=>reset();
$('#replay').onclick=()=>reset(true);
$('#pause').onclick=()=>running?stop():start();
// Give a reader time to explore without changing the view under keyboard focus.
$('#atlas').addEventListener('focusin',e=>{
  if(running && !e.target.matches('#pause,#replay,#slide')) stop();
});
motion.addEventListener('change',()=>{if(motion.matches) {update({});setSound(false);}});

// A canceled range gesture restores the whole comparison, including its saved values.
function range(id,apply,snapshot,restore) {
  const el=$('#'+id);
  let drag=null;
  el.addEventListener('pointerdown',e=>{
    if(drag || e.isPrimary===false || e.button>0) return;
    drag={id:e.pointerId,before:snapshot()};
    if(e.isTrusted && el.setPointerCapture) el.setPointerCapture(e.pointerId);
  });
  function finish(e,cancel) {
    if(!drag || (e.pointerId!=null && drag.id!==e.pointerId))return;
    const {before}=drag;
    drag=null;
    if(cancel)restore(before);
  }
  window.addEventListener('pointerup',e=>finish(e,false),true);
  window.addEventListener('pointercancel',e=>finish(e,true),true);
  el.addEventListener('lostpointercapture',e=>finish(e,true));
  window.addEventListener('blur',e=>finish(e,true));
  el.addEventListener('input',()=>apply(+el.value));
}
range('slide',view=>update({view}),()=>{
  const play=running;
  stop();
  return {view:state.view,play,remaining,open:$('#mapKey').open};
},snap=>{
  update({view:snap.view});
  $('#mapKey').open=snap.open;
  if(!snap.view && snap.play){remaining=snap.remaining;start();}
});
$('#slide').addEventListener('pointerup',()=>{if(unfolding)update({});});

const photos=[
  {
    id:'micro', x:14, y:51,
    title:t('Three minerals in one thin slice','岩石薄片里的三种矿物'),
    text:t('Look along the dark seam. The authors marked monazite on the left and magnetite near the top. The pale block is siderite, another iron mineral.','顺着暗色细缝看。研究者在左侧标出了独居石，靠上方标出了磁铁矿。大片浅色区域是菱铁矿，也含铁。'),
    cap:t('Fig. 3a · Light through a thin slice. The red bar at lower right represents 1 mm.','图 3a · 光线穿过岩石薄片。右下角红色标尺代表 1 毫米。'),
    close:t('Fig. 3a · 2× view. Follow the red pointer to the speck of monazite inside the ring.','图 3a · 放大两倍。顺着红色指示线，找圈内的独居石。'),
    detail:t('The dark seam cuts through pale siderite. The speck on the seam contains rare earth elements.','暗色细缝穿过浅色的菱铁矿。缝里的这颗独居石含有稀土元素。'),
    limit:t('The circle marks monazite. One grain tells us it occurs here. It cannot tell us the rare earth content of the whole deposit.','圆圈标出独居石。这一颗能说明这里有独居石。整个矿床含多少稀土，还要靠更多样品来判断。')
  },{
    id:'field', x:50, y:29,
    title:t('A hammer for scale','用地质锤比大小'),
    text:t('The hammer gives a rough sense of size. Look for dark streaks in the rusty brown rock. The close view shows how uneven the surface is.','地质锤让人对岩石的大小有个概念。留意锈褐色岩石上的暗色条纹。放大后能看出表面凹凸不平。'),
    cap:t('Fig. 2b · Siderite-rich rock at Bayan Obo.','图 2b · 白云鄂博富含菱铁矿的岩石。'),
    close:t('Fig. 2b · 2× view. Look at the rough ridges beside the hammer.','图 2b · 放大两倍。留意锤柄旁岩石表面的起伏。'),
    detail:t('Dark lines cross rusty patches here. The same patch can contain several minerals.','暗色线条穿过锈褐色的岩面。同一小块岩石里可能含有几种矿物。'),
    limit:t('A streak is a clue. Identifying its minerals takes a closer look and tests.','条纹提供了线索。要确定其中有哪些矿物，还得细看并做检测。')
  },{
    id:'sky', x:54, y:28,
    title:t('Two pits with stepped rims','矿坑边缘的一圈圈台阶'),
    text:t('Find the two dark pits near the top. The ring marks the eastern pit. Below are rail tracks, leftover material called tailings, and a tailings pond.','上方有两座暗色露天矿坑。圆圈标出东边的一座。下方能看到铁路线、尾矿和尾矿库。尾矿是选矿后剩下的物料。'),
    cap:t('Terra satellite · June 30, 2006. The white bar at lower left spans 1 km.','“地球”号卫星 · 2006 年 6 月 30 日。左下角白色标尺代表 1 千米。'),
    close:t('Terra satellite · 2× view of the eastern pit in 2006. Follow the curved steps around it.','“地球”号卫星 · 2006 年的东矿坑，放大两倍。沿着坑边的弧形台阶看一圈。'),
    detail:t('Each curved ledge is a bench. In an open pit, miners remove rock in steps. The view from above makes those steps look like nested rings.','矿坑边缘一道道弧形的平台叫台阶。露天采矿时，人们分层开挖。从空中看，这些台阶像一圈圈套在一起的环。'),
    limit:t('This image uses false color. Vegetation appears red. The image shows surface features. It cannot show ore thickness underground.','这是一张假彩色影像。植被呈红色。影像能显示地表景物，却看不出地下矿层有多厚。')
  }
];
const minerals=[
  photos[0],
  {...photos[0],x:47,y:24,
   title:t('Why does magnetite look black?','磁铁矿为什么看起来是黑色的？'),
   text:t('The ring now marks magnetite. Light passes through much of this slice. Magnetite blocks it, so the grain looks black.','圆圈移到了磁铁矿上。光能穿过薄片的大部分区域。磁铁矿挡住了光，所以看起来是黑色的。'),
   close:t('Fig. 3a · 2× view. The upper red pointer ends on magnetite.','图 3a · 放大两倍。上方红线指向磁铁矿。'),
   limit:t('Other minerals can block light too. We know the name from the researchers’ identification.','别的矿物也能挡光。这里的矿物名称来自研究者的鉴定。')},
  {...photos[0],x:70,y:69,
   title:t('Iron in a pale mineral','浅色矿物里也有铁'),
   text:t('The pale mineral around the dark grains is siderite. It contains iron, carbon and oxygen. Compare it with the black magnetite.','深色颗粒周围的浅色矿物是菱铁矿。它含有铁、碳和氧。把它和黑色的磁铁矿比一比。'),
   close:t('Fig. 3a · 2× view. Look for fine lines across the pale siderite.','图 3a · 放大两倍。留意浅色菱铁矿上的细纹。'),
   limit:t('Both minerals contain iron. Darkness alone cannot tell you how much.','两种矿物都含铁。颜色深浅不能告诉我们铁含量有多高。')}
];
let photo=0,grain=0,zoomed=false;
function showPhoto(){
  const p=photo===0?minerals[grain]:photos[photo];
  select('photo',photo);
  select('grain',grain);
  const img=$('#'+p.id);
  photos.forEach(o=>{$('#'+o.id).hidden=o.id!==p.id;});
  $('#photo').className='photo ph'+photo;
  const failed=img.dataset.failed==='1';
  img.hidden=failed;
  $('#unavailable').hidden=!failed;
  $('#microKey').hidden=failed || photo!==0;
  $('#zoom').hidden=failed;
  $('#focusSpot').hidden=failed;
  // Center the enlarged field inside the bounds of the selected source panel.
  const x=zoomed?Math.min(75,Math.max(25,p.x)):0;
  const y=zoomed?Math.min(75,Math.max(25,p.y)):0;
  const left=zoomed?50-2*x:0, top=zoomed?50-2*y:0;
  const width=[2.016,2.02,1][photo],height=[3.02,2.02,1][photo];
  const offset=photo===1?102:0;
  img.style.transformOrigin=(offset/width)+'% 0';
  img.style.transform='translate('+(left/width)+'%,'+(top/height)+'%) scale('+(zoomed?2:1)+')';
  Object.assign($('#focusSpot').style,{
    left:(left+p.x*(zoomed?2:1))+'%',top:(top+p.y*(zoomed?2:1))+'%',width:zoomed?'27%':'16%'
  });
  img.alt=L(p.title);
  put('photoCaption',zoomed?p.close:p.cap);
  put('photoTitle',p.title);
  put('photoText',zoomed && (photo || !grain)?p.detail:p.text);
  put('limit',p.limit);
  put('zoom',zoomed?buttons.wide:buttons.zoom);
  $('#journal').hidden=photo===2;
  $('#commons').hidden=photo!==2;
}
photos.forEach((p,i)=>{
  const el=$('#'+p.id);
  const fallback=()=>{el.dataset.failed='1';if(photo===i)showPhoto();};
  el.onerror=fallback;
  if(el.complete && !el.naturalWidth)fallback();
});
bind('photo',index=>{photo=index;zoomed=false;showPhoto();});
bind('grain',index=>{grain=index;showPhoto();});
$('#zoom').onclick=()=>{zoomed=!zoomed;showPhoto();};

const initial={depth:4,rate:80};
let model={...initial},saved=null;
const observations=[
  t('The starting block holds 360 metric tons of iron. One fifth stays behind.','初始矿块含铁 360 吨。其中五分之一没有回收。'),
  t('This layer is thicker than the starting 4 m. More iron lies beneath each square meter.','矿层厚度超过了初始的 4 米。每平方米下面的铁更多了。'),
  t('This layer is thinner than the starting 4 m. The same area holds less iron.','矿层厚度小于初始的 4 米。顶面面积相同，含铁总量更少。'),
  t('At this thickness, less iron stays behind than at 80% recovery.','厚度相同时，比起回收率为 80% 的情况，剩下的铁更少。'),
  t('At this thickness, more iron stays behind than at 80% recovery.','厚度相同时，比起回收率为 80% 的情况，剩下的铁更多。'),
  t('Full recovery is an ideal limit. All the iron in this model comes out.','全部回收是理想情况。模型中所有的铁都被取出来了。')
];
let readingValues=null;
function showModel(){
  if(readingValues){
    readingValues=null;
    Lab.stopSpeech();
  }
  const {depth,rate}=model;
  const mass=100*depth*3, iron=mass*3/10, out=iron*rate/100;
  const units=Lab.lang==='zh'?[' 米',' 吨']:[' m',' t'];
  const amount=n=>n.toLocaleString('en-US')+units[1];
  const height=depth*18, bottom=78+height;
  $('#thick').value=depth;
  $('#recovery').value=rate;
  $('#metres').textContent=depth+units[0];
  $('#depthTag').textContent=depth+units[0];
  $('#depthTag').style.top=((78+height/2)/278*100)+'%';
  $('#percent').textContent=rate+'%';
  $('#thick').setAttribute('aria-valuetext',depth+units[0]);
  $('#recovery').setAttribute('aria-valuetext',rate+'%');
  $('#faceOre').setAttribute('height',height);
  $('#sideOre').setAttribute('d','M435 78 534 15v'+height+'l-99 63Z');
  $('#measure').setAttribute('d','M34 79h26m-13 0V'+bottom+'m-13 0h26');
  $('#tonnes').textContent=amount(out);
  $('#mass').textContent=amount(mass);
  $('#iron').textContent=amount(iron);
  $('#left').textContent=amount(iron-out);
  $('#contained').style.width=(iron/900*100)+'%';
  $('#recovered').style.width=rate+'%';
  $('#reason').hidden=depth===4 && rate!==80;
  put('reason',observations[depth===4?0:depth>4?1:2]);
  $('#rateReason').hidden=rate===80;
  put('rateReason',observations[rate===100?5:rate>80?3:4]);
  put('compare',saved?buttons.restore:buttons.baseline);
  $('#compare').disabled=!saved && depth===4 && rate===80;
}
function edit(key,value){
  saved=null;
  model[key]=value;
  showModel();
}
for (const [id,key] of [['thick','depth'],['recovery','rate']]) {
  range(id,value=>edit(key,value),()=>[{...model},saved],snap=>{[model,saved]=snap;showModel();});
}
$('#clear').onclick=()=>{model={...initial};saved=null;showModel();};
$('#compare').onclick=()=>{
  if(saved){model=saved;saved=null;}
  else{saved=model;model={...initial};}
  showModel();
};
$('#speakValues').onclick=()=>{
  const values=['metres','percent','tonnes','mass','iron','left'].map(id=>{
    const el=$('#'+id);
    const value=Lab.lang==='zh'?el.textContent:el.textContent.replace(/^1 m$/,'1 meter').replace(/ m$/,' meters').replace(/ t$/,' metric tons');
    return Lab.mixText(el.previousElementSibling)+' '+value;
  });
  $('#noVoice').hidden=true;
  if (!window.speechSynthesis){$('#noVoice').hidden=false;return;}
  const token=readingValues={};
  Lab.speak(values.join(Lab.lang==='zh'?'。':'. '),{onend:ok=>{
    if(readingValues!==token)return;
    readingValues=null;
    if(ok===false && !Lab.speechHalted()) $('#noVoice').hidden=false;
  }});
};

// A slow, silent illustration. The coil and air waves share one animation clock.
const soundText={
  play:t('Play motion','播放振动'),pause:t('Pause motion','暂停振动'),
  still:t('With no signal, the coil rests in the center. Raise the signal to see the coil move.','信号为零，线圈停在中央。调大信号，看看线圈怎样移动。'),
  peak:t('Paused at maximum travel. Adjust the signal to compare the distance from the center.','停在振动的最远处。调节信号，比较线圈离中心有多远。'),
  paused:t('Motion paused. Change the signal to see the new maximum travel.','振动已暂停。调节信号，观察振动的最大幅度。'),
  moving:t('A stronger signal makes the diaphragm move farther. The rhythm stays the same.','信号越强，振膜来回移动的幅度越大。振动的快慢不变。')
};
let signal=60, playing=!motion.matches && !Lab.collectAll, peak=!playing;
function showSound(){
  const box=$('#driver');
  box.style.setProperty('--travel',signal*.23+'px');
  box.classList.toggle('still',!signal);
  box.classList.toggle('peak',peak);
  box.classList.toggle('hold',!playing);
  $('#signal').value=signal;
  $('#signal').setAttribute('aria-valuetext',signal+'%');
  $('#power').textContent=signal+'%';
  put('soundToggle',playing && signal?soundText.pause:soundText.play);
  put('soundNote',!signal?soundText.still:playing?soundText.moving:peak?soundText.peak:soundText.paused);
}
function setSound(play) {
  playing=play;
  if(playing && !signal)signal=60;
  peak=!playing && motion.matches;
  showSound();
}
if('IntersectionObserver' in window){
  const watch=new IntersectionObserver(([entry])=>$('#driver').classList.toggle('away',!entry.isIntersecting));
  watch.observe($('#driver'));
}
range('signal',value=>{signal=value;peak=!playing;showSound();},
  ()=>({signal,peak}),snap=>{({signal,peak}=snap);showSound();});
$('#soundToggle').onclick=()=>setSound(!playing || !signal);
$('#soundReset').onclick=()=>{signal=60;setSound(!motion.matches && !Lab.collectAll);};

function question(q,right,a,b,explanation) {
  return {q:t(...q),options:[right,a,b].map(pair=>t(...pair)),answer:0,explain:t(...explanation)};
}
const quiz=[
  question(['Where would you look for Bayan Obo?','到哪里找白云鄂博矿区？'],
    ['North of central Baotou in Inner Mongolia','内蒙古自治区包头市区以北'],['South of Baotou in the same region','内蒙古自治区包头市区以南'],['At the mouth of the Yangtze River','长江入海口'],
    ['The study places the district about 150 km north of central Baotou.','研究指出，矿区在包头市区以北约 150 千米处。']),
  question(['Which label belongs on a pink lens marked Fe?','粉红色透镜状图形上写着 Fe，应该标什么？'],
    ['Iron orebody','铁矿体'],['Boundary of a rare earth deposit','稀土矿床边界'],['A fault crossing rock layers','穿过岩层的断层'],
    ['The legend assigns pink lenses to iron ore bodies. It gives no separate rare earth boundary.','图例用粉红色透镜状图形表示铁矿体。图上没有单独标出稀土的分布边界。']),
  question(['A sample contains magnetite and monazite. What does that support?','一块标本含有磁铁矿和独居石。这说明什么？'],
    ['Different useful minerals occur together here.','这里有不同的有用矿物共生。'],['All nearby rocks have the same grade.','附近岩石的品位都相同。'],['All the iron can be recovered.','所有铁都能回收。'],
    ['One site can contain both iron minerals and rare earth minerals. Nearby rocks still need tests.','同一地点可以有铁矿物和稀土矿物。附近的岩石还得另做检测。']),
  question(['Which sequence traces iron to a rail?','哪条路线能把铁矿石变成钢轨？'],
    ['Mine ore, concentrate magnetite, smelt iron and make steel.','采矿，选出磁铁矿，再炼铁、炼钢。'],['Mine ore, roll raw rock into a rail, sort minerals.','采矿，先把原矿轧成钢轨，再选矿。'],['Separate neodymium, then melt it into steel.','分离出钕，再熔化成钢。'],
    ['Sorting enriches the ore. Smelting frees iron from oxygen. Steel can then be shaped into rails.','选矿提高有用矿物的含量。冶炼使铁和氧分开。炼成钢之后才能轧成钢轨。']),
  question(['Why does a rare earth concentrate need more processing to make a magnet?','为什么稀土精矿还要加工才能制成磁体？'],
    ['Several elements occur together in the minerals.','矿物里含有多种元素。'],['The concentrate already consists of pure neodymium.','精矿已经是纯钕了。'],['A map must first show a magnet symbol.','地质图上得先有磁体符号。'],
    ['Separation and refining can yield neodymium metal. Makers combine it with iron and boron.','通过分离和提炼可以得到金属钕。制造磁体时还要加入铁和硼。']),
  question(['Which is an example of ore?','下列哪一项是矿石？'],
    ['Rock worth mining for its useful contents','有开采利用价值的岩石'],['A steel rail outside a factory','工厂外的一段钢轨'],['The outline of a mining district','矿区的轮廓线'],
    ['A deposit is the natural concentration. Ore is material worth extracting from it. A rail is a product.','矿床是有用物质天然富集的地方。矿石是其中值得开采的岩石。钢轨是产品。']),
  question(['Two blocks look identical from above. Which evidence would best reveal a difference in thickness?','两块矿体的俯视图一样。哪种证据最能说明厚度差异？'],
    ['Drill records showing the top and bottom of each layer','记录矿层顶底深度的钻探资料'],['A larger copy of the same map','同一幅地图的放大版'],['A photo of one finished rail','一段钢轨的照片'],
    ['Drilling reveals depth. An outline alone cannot tell us the volume or recoverable amount.','钻探可以查明深度。只看轮廓，无法确定体积或可回收量。']),
  question(['A block contains 180 metric tons of iron. How much comes out at 50% recovery?','矿石中含有 180 吨铁。回收率为 50%，能得到多少铁？'],
    ['90 metric tons','90 吨'],['180 metric tons','180 吨'],['360 metric tons','360 吨'],
    ['Half of 180 is 90. The other 90 metric tons of iron stay behind.','180 的一半是 90。还有 90 吨铁没有回收。']),
  question(['Why recycle iron if a mine still holds ore?','矿山里还有矿石，为什么还要回收铁？'],
    ['New deposits form very slowly. Reuse can reduce mining.','新矿床形成极慢。再利用能减少开采。'],['Recycling quickly grows new ore bodies underground.','回收会让地下很快长出新矿体。'],['The map shows an unlimited supply.','地图表明矿石取之不尽。'],
    ['Mineral resources are nonrenewable on human timescales. Recovered metal can serve again.','矿产资源在人的一生中难以补充，属于不可再生资源。回收的金属还能再用。'])
];
const host=$('#quiz');
Lab.quiz(host,quiz,{count:quiz.length,pool:quiz});
const prompt=host.querySelector('.qtext'), feedback=host.querySelector('.feedback');
const explanation=host.querySelector('.explain'), next=host.querySelector('.qnext');
feedback.setAttribute('role','status');
prompt.tabIndex=explanation.tabIndex=-1;
host.addEventListener('click',e=>{
  if(e.target.closest('.opt'))explanation.focus({preventScroll:true});
  if(e.target.closest('.qnext'))prompt.focus();
});
const {q,done,right,wrong,nextQ,again}=Lab.UI;
function quizSpeech(){
  const counter=prompt.firstElementChild;
  if(counter){
    const body=prompt.cloneNode(true);
    body.firstElementChild.remove();
    readable(prompt,...[Lab.mixText(counter),Lab.mixText(body)].filter(Boolean));
  }
  [feedback,next].forEach(el=>{
    const line=Lab.mixText(el);
    if(line) readable(el,line);
    else delete el.dataset.readPara;
  });
}
new MutationObserver(quizSpeech).observe(host,{childList:true,subtree:true});
const rows=items=>items.map(pair=>[L(pair),Lab.lang]);
const pool=()=>{
  const extra=[L(right),L(nextQ),L(again)];
  quiz.forEach((item,i)=>{
    extra.push(L(wrong)+L(item.options[item.answer]),Lab.fmt(q,{n:i+1,t:quiz.length}));
  });
  for(let s=0;s<=quiz.length;s++)extra.push(Lab.fmt(done,{s,t:quiz.length}));
  return extra.map(text=>[text,Lab.lang]);
};
Lab.readAll(()=>[...rows(texts),...pool()]);
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(()=>[...rows(quiz.flatMap(item=>[item.q,...item.options,item.explain])),...pool()]);
}
Lab.onLang(()=>{
  staticText.forEach(([el,pair])=>readable(el,L(pair)));
  quizSpeech();
  render();
  showPhoto();
  showModel();
  showSound();
});
reset(!motion.matches && !Lab.collectAll);
})();
