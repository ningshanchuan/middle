(() => {
'use strict';
const $=id=>document.getElementById(id), L=Lab.L, pool=[];
const T=(en,zh)=>{const t={en,zh};pool.push(t);return t};
const pressed=(button,on)=>button.setAttribute('aria-pressed',String(on));
const text=(el,pair)=>{const value=L(pair);if(el.textContent!==value)el.textContent=value};
const clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const pause=T('Pause','暂停'),play=T('Play','播放');
// The shared catalog excludes upcoming lessons from navigation until publication.
Lab.ready(()=>{
  const crumb=document.querySelector('.lab-nav .crumb');
  const entry=Lab.subject?.all?.find(t=>t.id===document.body.dataset.topic);
  if(!Lab.topic && entry)Lab.onLang(()=>{document.title=L(entry)+' · '+L(Lab.UI.home)});
  if(crumb && !Lab.topic && entry){
    const title=document.createElement('span');
    title.className='t';title.dataset.zh='/ '+entry.zh;title.textContent='/ '+entry.en;
    crumb.append(title);
  }
});
const base='tang-sancai-object-evidence/';
const glass=T('Glaze is a glassy coating. Turn the camel a little. The highlight slides across the glaze. The streak moves with the leg.','釉是覆盖在陶器表面的玻璃质薄层。轻轻转动骆驼俑。亮斑在釉面上滑动，流痕跟着腿一起转。');
const clay=T('The clay body is the hard pottery beneath the glaze. The model shows one possible clay color. Turn the glaze back on to compare.','烧硬的陶胎撑起了俑的形状。模型中的胎色仅供参考。切回釉面，对比光泽。');
const canvas=$('camel'),draw=camelStudio(canvas);
let angle=24,glazed=true,turning=!motion.matches,clock=0;
function rotate(v){
  angle=v;
  const n=Math.round(v),reading=n+'°';
  if($('degrees').textContent!==reading){
    $('angle').value=n;
    $('degrees').textContent=reading;
    canvas.setAttribute('aria-valuenow',n);
  }
  draw(v,glazed);
}
function studioUI(){
  pressed($('glazed'),glazed);pressed($('bare'),!glazed);
  text($('skin'),glazed?glass:clay);text($('spin'),turning?pause:play);
}
function turn(on){turning=on;studioUI();schedule()}
function home(on){glazed=true;rotate(24);turn(on)}
$('spin').onclick=()=>turn(!turning);
$('home').onclick=()=>home(false);
$('replay').onclick=()=>home(true);
$('angle').oninput=e=>{if(turning)turn(false);rotate(+e.target.value)};
canvas.onkeydown=e=>{
  const step={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5,PageUp:30,PageDown:-30}[e.key];
  if(e.key===' '||e.key==='Enter'){e.preventDefault();if(!e.repeat)turn(!turning);return}
  if(!step&&e.key!=='Home'&&e.key!=='End')return;
  e.preventDefault();turn(false);
  rotate(step?clamp(Math.round(angle)+step,-180,180):e.key==='Home'?-180:180);
};
for(const id of ['glazed','bare'])$(id).onclick=()=>{glazed=id==='glazed';studioUI();rotate(angle)};

// The drag begins with a snapshot. A cancelled gesture restores that snapshot.
function drag(node,start,move,end){
  let origin=null;
  function finish(cancel){
    if(!origin)return;
    const old=origin;origin=null;
    if(node.hasPointerCapture?.(old.id))node.releasePointerCapture(old.id);
    end(old.state,cancel);
  }
  window.addEventListener('blur',()=>finish(true));
  window.addEventListener('keydown',e=>{
    if(origin&&e.key==='Escape'){e.preventDefault();e.stopPropagation();finish(true)}
  },true);
  node.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||origin)return;
    const state=start();if(!state)return;
    origin={id:e.pointerId,x:e.clientX,y:e.clientY,state};node.setPointerCapture(e.pointerId);
  });
  node.addEventListener('pointermove',e=>{
    if(origin?.id===e.pointerId)move(origin.state,e.clientX-origin.x,e.clientY-origin.y);
  });
  for(const event of ['pointerup','pointercancel','lostpointercapture']){
    node.addEventListener(event,e=>{
      if(origin?.id===e.pointerId)finish(event!=='pointerup');
    });
  }
}
drag(canvas,()=>{const old={angle,turning};turn(false);return old},
  (s,dx)=>rotate(((s.angle+dx*230/canvas.clientWidth+180)%360+360)%360-180),
  (s,cancel)=>{if(cancel){rotate(s.angle);turn(s.turning)}});

// The native range thumb can lose capture to scrolling or a system gesture.
drag($('angle'),()=>{const old={angle,turning};turn(false);return old},()=>{},
  (s,cancel)=>{if(cancel){rotate(s.angle);turn(s.turning)}});

const objects=[
  {
    file:'camel.jpg',ratio:2174/3000,
    title:T('Camel figurine','三彩骆驼俑'),
    alt:T('Amber and cream camel with two humps and its mouth open.','琥珀色和乳白色相间的双峰驼，仰头张口。'),
    number:'GK205',
    date:T('8th century · 83 cm tall','8 世纪 · 高 83 厘米'),
    source:T('Kyoto National Museum · Photo via ColBase, Japan','京都国立博物馆 · 图片来源为日本国立文化财机构 ColBase'),
    url:'https://colbase.nich.go.jp/collection_items/kyohaku/G%E7%94%B2205?locale=en',
    intro:T('Trace the edge where amber meets cream on the hind leg.','沿后腿看，找一找琥珀色与乳白色相接的边缘。'),
    details:[
      [.835,.545,5.2,T('Drips','流痕'),T('Several thin amber streaks extend below the wavy edge onto the pale leg. One is longer than the others.','从起伏的釉色边缘往下看，可以看到几条琥珀色细痕。其中一条比旁边的长。')],
      [.152,.313,5.2,T('Mane','鬃毛'),T('Curved grooves follow the neck. Light catches the raised edges. These lines describe hair in the clay.','弯弯的凹纹顺着驼颈排列。凸起的边缘映出亮光。工匠在陶胎上塑出了毛发。')],
      [.625,.31,2.35,T('Humps','双峰'),T('Two pale tips rise above the amber back. The space between them is empty. This camel carries no rider.','琥珀色的驼背上耸起两个浅色的驼峰。峰间空着，驼背上没有骑手。')]
    ]
  },
  {
    file:'rider.jpg',ratio:2920/3728,
    title:T('Horse and rider','三彩陶骑马俑'),
    alt:T('A hooded person raises one hand on a brown horse with a striped saddle blanket.','戴风帽的骑手举起一只手。褐色的马上铺着带条纹的鞍毯。'),
    number:'54.169',
    date:T('Early 8th century · 38.1 cm tall','8 世纪初 · 高 38.1 厘米'),
    source:T('The Met · Rogers Fund, 1954 · CC0 via Wikimedia Commons','大都会艺术博物馆 · 罗杰斯基金，1954 年 · CC0 · 维基共享资源'),
    url:'https://commons.wikimedia.org/wiki/File:%E5%94%90_%E4%B8%89%E5%BD%A9%E9%A8%8E%E9%A6%AC%E4%BF%91-Horse_and_rider_MET_DT328118.jpg',
    intro:T('Look beside the rider’s dark boot. A row of short lines curves around the saddle blanket.','看骑手的黑靴旁边。一排短线顺着鞍毯的边缘弯了过去。'),
    details:[
      [.641,.482,5,T('Blanket','鞍毯'),T('Repeated black strokes curve beside the boot. The Met identifies painted details here. Pigment is the material that gives paint its color.','靴子旁有一排弯曲的黑线。大都会艺术博物馆指出，这里有用颜料画出的笔触。颜料让画出的线条有了颜色。')],
      [.517,.198,3.6,T('Gesture','手势'),T('A hand is raised near the forehead. The hood frames black brows and a mustache. The gesture helps the museum identify the rider’s role.','骑手一只手举到额前。风帽下能看见黑色的眉毛和胡须。这个手势有助于研究者判断人物的角色。')],
      [.756,.466,4.1,T('Flank','马身'),T('A broad brown patch covers the horse’s side just ahead of its hind leg. Beside it is a row of short black marks.','马后腿前方有一大片褐色，旁边是一排黑色短线。')]
    ]
  }
];
const all=T('Full view','全貌'),pin=T('Pin detail','收藏细节'),unpin=T('Unpin detail','取消收藏');
const previous=T('Return to detail','回到细节'),panHint=T('Use arrow keys to explore. Escape restores the full view.','按方向键查看，按退出键恢复全貌。');
const moved=T('Exploring the photo. Return to the selected detail to pin it.','正在自由查看照片。回到选中的细节就能收藏。');
const saved=T('★ You pinned three or more details across both figures. Your label is ready below.','★ 已收集两件俑上的三处或更多细节。到下方看看你的展签。');
const more=T('Try a detail from the other collection too.','也来看看另一家博物馆的藏品。');
const oneMore=T('Choose one more detail from either photograph.','从任意一张照片里再选一处细节。');
const empty=T('Start with the camel’s drips and the rider’s saddle blanket.','可以先看看驼腿的流痕和骑手的鞍毯。');
const counts=Array.from({length:7},(_,i)=>T(i+' pinned', '已收藏 '+i+' 处'));
const statuses=counts.map((count,i)=>{
  const combine=t=>T(count.en+' · '+t.en,count.zh+' · '+t.zh);
  return [combine(i?more:empty),combine(i>=3?saved:oneMore)];
});
const zoomLabel=T('Zoom in','放大查看');
const zoomTags=objects.map(o=>[1,...o.details.map(d=>d[2])].map(z=>T(o.number+' · '+z+'×',o.number+' · '+z+'×')));
const pins=new Set(),views=[];
const selectPin=[0,0];
function crop(node,i,k,magnification){
  const obj=objects[i],[x,y]=obj.details[k];
  node.style.backgroundImage='url("'+base+obj.file+'")';
  node.style.backgroundSize=magnification*100+'% auto';
  // Align the chosen image coordinate with the center of this window.
  const width=node.clientWidth||1, height=node.clientHeight||1;
  node.style.backgroundPosition=(x*magnification-.5)/(magnification-1)*100+'% '+(y*magnification*width/obj.ratio-height/2)/(magnification*width/obj.ratio-height)*100+'%';
}
function buildView(obj,i){
  const box=document.createElement('figure');
  box.className='photosheet card';
  box.innerHTML='<div class="viewbox" tabindex="0" role="group"><img draggable="false"><span class="lens" hidden></span><span class="tagline"></span></div>'+
    '<div class="objectBody"><p class="fine"></p><h3></h3><div class="buttons"></div><p class="observation" aria-live="polite"></p>'+
    '<div class="foot"><button class="pin"></button><figcaption><a target="_blank" rel="noopener"></a></figcaption></div></div>';
  $('photos').append(box);
  const get=s=>box.querySelector(s),view=get('.viewbox'),img=get('img'),b=get('.pin');
  img.src=base+obj.file;get('a').href=obj.url;
  get('h3').id='figure'+i;
  get('.buttons').setAttribute('role','group');
  get('.buttons').setAttribute('aria-labelledby',get('h3').id);
  const state={k:-1,x:.5,y:.5,zoom:1,free:false};
  const spots=obj.details.map((detail,k)=>{
    const spot=document.createElement('button');
    spot.className='spot';
    spot.onclick=()=>{
      select(k);
      view.focus({preventScroll:true});
    };
    view.append(spot);
    return spot;
  });
  const buttons=[all,...obj.details.map(d=>d[3])].map((name,j)=>{
    const btn=document.createElement('button');
    get('.buttons').append(btn);btn.onclick=()=>select(j-1);return {btn,name};
  });
  function position(){
    const width=view.clientWidth,height=view.clientHeight;
    const h=Math.min(height,width/obj.ratio),w=h*obj.ratio;
    const scaledW=w*state.zoom,scaledH=h*state.zoom;
    const offset=(size,scaled,center)=>scaled<=size?(size-scaled)/2:clamp(size/2-center*scaled,size-scaled,0);
    const dx=offset(width,scaledW,state.x),dy=offset(height,scaledH,state.y);
    img.style.width=w+'px';img.style.height=h+'px';
    img.style.transform='translate('+dx+'px,'+dy+'px) scale('+state.zoom+')';
    spots.forEach((spot,k)=>{
      spot.hidden=state.k!==-1;
      // Separate the two nearby horse targets while keeping both on the actual features.
      const [x,y]=i===1&&k===2?[.811,.437]:i===1&&k===0?[.622,.503]:obj.details[k];
      spot.style.left=dx+x*w+'px';
      spot.style.top=dy+y*h+'px';
    });
    get('.lens').hidden=state.free||state.k===-1;
    view.classList.toggle('zoom',state.zoom>1);
  }
  function update(){
    const k=state.k,active=pins.has(i*3+k);
    img.alt=L(obj.alt);
    view.setAttribute('aria-label',L(obj.title)+' · '+L(panHint));
    text(get('.tagline'),zoomTags[i][k+1]);
    spots.forEach((spot,j)=>{
      spot.title=L(zoomLabel)+' · '+L(obj.title)+' · '+L(obj.details[j][3]);
      spot.setAttribute('aria-label',spot.title);
    });
    text(get('.fine'),obj.date);text(get('h3'),obj.title);text(get('a'),obj.source);
    buttons.forEach(({btn,name},j)=>{text(btn,name);pressed(btn,!state.free&&k===j-1)});
    text(get('.observation'),state.free?moved:k===-1?obj.intro:obj.details[k][4]);
    b.hidden=k===-1;
    text(b,state.free?previous:active?unpin:pin);
    b.setAttribute('aria-label',L(obj.title)+' · '+(state.free?L(previous):k===-1?L(obj.details[0][3]):L(active?unpin:pin)+' · '+L(obj.details[k][3])));
    if(k>=0&&!state.free)pressed(b,active);else b.removeAttribute('aria-pressed');
    position();
  }
  function select(k){
    const [x,y,zoom]=k<0?[.5,.5,1]:obj.details[k];
    Object.assign(state,{k,x,y,zoom,free:false});update();
  }
  function pan(s,dx,dy){
    const w=img.clientWidth*state.zoom,h=img.clientHeight*state.zoom;
    const x=view.clientWidth/(2*w),y=view.clientHeight/(2*h);
    state.x=clamp(s.x-dx/w,x,1-x);
    state.y=clamp(s.y-dy/h,y,1-y);
    if(!state.free){state.free=true;update()}else position();
  }
  drag(view,()=>{if(state.k<0)return;view.classList.add('moving');return {...state}},
    (s,x,y)=>{if(Math.abs(x)+Math.abs(y)>3||state.free)pan(s,x,y)},
    (s,cancel)=>{view.classList.remove('moving');if(cancel){Object.assign(state,s);update()}});
  view.onkeydown=e=>{
    if(e.key==='Escape'){select(-1);return}
    if(e.target!==view)return;
    const d={ArrowLeft:[50,0],ArrowRight:[-50,0],ArrowUp:[0,50],ArrowDown:[0,-50]}[e.key];
    if(!d)return;
    e.preventDefault();if(state.k<0)select(0);else pan({...state},...d);
  };
  b.onclick=()=>{
    if(state.k<0 || state.free){select(Math.max(0,state.k));return}
    const id=i*3+state.k;
    if(pins.has(id)){
      pins.delete(id);
    }else pins.add(id);
    update();tray();applyPins();
  };
  new ResizeObserver(position).observe(view);
  views.push({select,update,view});
}
objects.forEach(buildView);
function applyPins(){
  selectPin.fill(0);
  for(const id of pins)selectPin[Math.floor(id/3)]=id%3;
  selection[2]=0;renderLabel();
}
function tray(){
  const host=$('pins');host.replaceChildren();
  const both=[...pins].some(n=>n<3)&&[...pins].some(n=>n>=3);
  text($('progress'),statuses[pins.size][+both]);
  for(const id of pins){
    const i=Math.floor(id/3),k=id%3;
    const btn=document.createElement('button'),thumb=document.createElement('span');
    thumb.className='thumb';
    btn.append(thumb,L(objects[i].details[k][3]));host.append(btn);crop(thumb,i,k,5);
    btn.setAttribute('aria-label',L(objects[i].title)+' · '+L(objects[i].details[k][3]));
    btn.onclick=()=>{views[i].select(k);selectPin[i]=k;selection[2]=0;renderLabel();views[i].view.focus({preventScroll:true});views[i].view.scrollIntoView({block:'center'})};
  }
}
$('clear').onclick=()=>{pins.clear();views.forEach(v=>v.select(-1));tray();applyPins()};

// Overlay only. Both source photographs remain unchanged.
const overlay=T('Glaze model over photo','照片上叠加流釉示意'),photo=T('Original photo','馆藏原图'),show=T('Show model','显示模型');
const cap=[
 T('Kyoto GK205 · Follow the longest thread below the amber edge on the hind leg.','京都 GK205 · 顺着后腿上最长的一条琥珀色流痕往下看。'),
 T('The Met 54.169 · Compare the broad color boundary on the horse with the camel’s narrow streaks.','大都会 54.169 · 马身上有一片宽阔的色块。对照驼腿上的细长流痕。')
];
const stages=[
 T('The overlay is hidden. Compare the actual color edges before adding any model paths.','已隐藏示意层。先对照照片里真正的釉色边缘。'),
 T('Small beads mark the starting points. Heat can make glaze fluid enough to move.','小滴标出了起点。釉料受热熔化，就可能开始流动。'),
 T('Gravity draws the glaze downhill. Uneven surfaces guide neighboring trails along different paths.','重力使釉往下流。表面有起伏，相邻的釉滴就可能沿不同的路径流动。'),
 T('The widening tips show pooling. Glaze gathers there and leaves a thicker layer as it cools.','末端变宽，表示釉聚到一起，形成积釉。冷却后，这里的釉层较厚。')
];
let which=0,progress=67,visible=true,running=false,lastPhase=-1;
let firstFlow=!motion.matches;
$('flow').addEventListener('pointerdown',()=>{firstFlow=false},true);
$('flow').addEventListener('keydown',()=>{firstFlow=false},true);
$('flow').addEventListener('click',()=>{firstFlow=false},true);
const paths=[
  [[143,124,65,3,-2],[156,126,124,4,0],[171,130,70,2,-4],[183,128,39,2,2]],
  [[92,92,73,7,-5],[122,85,89,11,2],[157,96,69,9,6],[186,113,53,6,11]]
];
const group=$('drips');
group.innerHTML=paths[0].map(()=>'<path fill="url(#honey)" stroke="#ffde99" stroke-width="1.2"/>').join('');
function flowFrame(){
  const v=Math.round(progress),p=progress/100;
  if(+$('travel').value!==v)$('travel').value=v;
  if($('percent').textContent!==v+'%')$('percent').textContent=v+'%';
  const phase=!visible?0:v<10?1:v<80?2:3;
  if(lastPhase!==phase){text($('result'),stages[phase]);lastPhase=phase}
  if(!visible)return;
  for(const [j,[x,y,len,r,bend]] of paths[which].entries()){
    const d=len*p, y1=y+d, w=r*(1.7-.82*p),tip=w*(1+1.4*clamp((p-.78)/.22,0,1)),x1=x+bend*p;
    group.children[j].setAttribute('d',`M${x-w*1.9} ${y} Q${x} ${y-11} ${x+w*1.9} ${y} C${x+w} ${y+d*.22} ${x1+w*.65} ${y+d*.7} ${x1+tip} ${y1} a${tip} ${tip} 0 0 1 ${-2*tip} 0 C${x1-w*.5} ${y+d*.7} ${x-w} ${y+d*.24} ${x-w*1.9} ${y}Z`);
  }
}
function flowUI(){
  const image=$('detailImage');
  const url=base+objects[which].file;
  if(image.getAttribute('href')!==url)image.setAttribute('href',url);
  const [x,y,w,h]=which?[-905.6,-665.6,1408,1797.6]:[-812,-710,1170,1614.6];
  for(const [k,n] of Object.entries({x,y,width:w,height:h}))image.setAttribute(k,n);
  group.style.display=visible?'':'none';
  text($('layerTag'),visible?overlay:photo);text($('original'),visible?photo:show);
  text($('run'),running?pause:play);
  text($('flowCaption'),cap[which]);
  pressed($('leg'),!which);pressed($('flank'),!!which);
  lastPhase=-1;flowFrame();schedule();
}
$('leg').onclick=()=>{which=0;flowUI()};
$('flank').onclick=()=>{which=1;flowUI()};
$('original').onclick=()=>{running=false;visible=!visible;flowUI()};
$('travel').oninput=e=>{
  progress=+e.target.value;
  if(running||!visible){running=false;visible=true;flowUI()}
  else flowFrame();
};
drag($('travel'),()=>{
  const old={progress,running,visible};
  if(running){running=false;flowUI()}
  return old;
},()=>{},(s,cancel)=>{
  if(cancel){({progress,running,visible}=s);flowUI()}
});
$('run').onclick=()=>{if(progress>=100)progress=0;running=!running;visible=true;flowUI()};
$('again').onclick=()=>{progress=0;running=visible=true;flowUI()};
$('zero').onclick=()=>{which=0;progress=67;visible=true;running=false;flowUI()};
// Numerical snapshots use the local voice only, outside the clip pool.
function readNumber(isAngle){
  if(isAngle)turn(false);
  else{running=false;flowUI()}
  const n=Math.round(isAngle?angle:progress);
  const zh=Lab.lang==='zh';
  const value=isAngle?(zh?n+' 度':n+(Math.abs(n)===1?' degree':' degrees')):(zh?'百分之'+n:n+' percent');
  try{
    Lab.stopSpeech();
    const u=new SpeechSynthesisUtterance(value);u.lang=zh?'zh-CN':'en-US';
    const voice=Lab.voiceFor(Lab.lang);if(voice){u.voice=voice;u.lang=voice.lang}
    u.rate=Lab.speakRate();
    const note=$(isAngle?'angleNote':'flowNote');
    note.hidden=true;
    u.onerror=e=>{if(!['canceled','interrupted'].includes(e.error))note.hidden=false};
    speechSynthesis.speak(u);
  }catch{ $(isAngle?'angleNote':'flowNote').hidden=false }
}
for(const id of ['sayAngle','sayFlow']){
  $(id).hidden=!window.speechSynthesis||!window.SpeechSynthesisUtterance;
  $(id).onclick=()=>readNumber(id==='sayAngle');
}

let pending=0,inStudio=true,inFlow=false;
function schedule(continuing=false){
  if(!pending&&!document.hidden&&((turning&&inStudio)||(running&&inFlow))){
    if(continuing!==true)clock=performance.now();
    pending=requestAnimationFrame(tick);
  }
}
function tick(now){
  const dt=clamp(now-clock,0,50);clock=now;
  if(turning&&inStudio)rotate(((angle+540+dt*.012)%360)-180);
  if(running&&inFlow){
    progress=Math.min(100,progress+dt/47);
    if(progress>=100){running=false;flowUI()}else flowFrame();
  }
  pending=0;schedule(true);
}
if(window.IntersectionObserver){
  const obs=new IntersectionObserver(entries=>{
    for(const e of entries){
      if(e.target===canvas){inStudio=e.isIntersecting;continue}
      inFlow=e.isIntersecting;
      if(firstFlow && e.intersectionRatio>=.45){
        firstFlow=false;progress=0;running=true;flowUI();
      }
    }
    schedule();
  },{threshold:[0,.45]});
  obs.observe(canvas);obs.observe($('detailImage').parentElement);
}else inFlow=true;
document.addEventListener('visibilitychange',schedule);
motion.addEventListener('change',e=>{if(e.matches){firstFlow=false;turn(false);running=false;flowUI()}});
rotate(angle);

const heightText=[
 T('The figures look equally tall because we enlarged the rider. Switch to the same scale to compare.','骑马俑的照片放大了，两件俑看起来一样高。试试按同一比例看。'),
 T('The photos are shown at about the same scale. Divide the recorded heights. 83 ÷ 38.1 ≈ 2.2. The camel is about 2.2 times as tall as the whole rider figure.','两张照片按大致相同的比例显示。用馆藏记录的高度相除，83 ÷ 38.1 ≈ 2.2。骆驼俑约是整件骑马俑的 2.2 倍高。')
];
let scaled=true;
function scale(){
  // Fractions of the source photographs occupied by the sculptures, including bases.
  $('smallHorse').style.width=(76*(.926/.779)*(2920/3728)/(2174/3000)*(scaled?38.1/83:1))+'%';
  pressed($('scale'),scaled);pressed($('equal'),!scaled);text($('compareHeight'),heightText[+scaled]);
}
$('scale').onclick=()=>{scaled=true;scale()};$('equal').onclick=()=>{scaled=false;scale()};

// Each combination follows the actual close-ups, including the unpinned example.
const camelEvidence=[
  T('Uneven amber trails suggest glaze ran down the camel’s leg.','驼腿的琥珀色细痕长短不一，釉可能往下流过。'),
  T('Curving grooves suggest the maker shaped the mane in the clay.','驼颈有弯曲的凹纹，工匠可能在陶土上刻出了鬃毛。'),
  T('The empty space between the humps suggests a camel shown without a load.','驼峰之间空着，工匠表现的可能是一头没驮货的骆驼。')
];
const riderEvidence=[
  T('Repeated black strokes on the saddle blanket suggest careful brushwork.','鞍毯的黑线排列整齐，像是用笔一笔笔画的。'),
  T('The raised hand looks like a salute, as the Met suggests.','骑手的手举到额前。大都会艺术博物馆认为他可能在行礼。'),
  T('Brown glaze covers the horse’s side. The maker may have used color to set the blanket apart.','马身上有大片褐色。工匠可能用釉色来区分马身和鞍毯。')
];
const comparisons=camelEvidence.map(a=>riderEvidence.map(b=>T(a.en+' '+b.en,a.zh+b.zh)));
const labels=[
  [T('1 · Material','1 · 材料'),[
    [T('Glaze','釉层'),T('Both figures have glassy glaze over a fired clay body.','两件俑都有陶胎，表面覆着玻璃质的釉层。')],
    [T('Pigment','颜料'),T('The maker used colored glaze and painted fine details with pigment on the rider figure.','骑马俑在釉陶上还用了颜料来刻画细节。')]
  ]],
  [T('2 · Depiction','2 · 形象'),[
    [T('Two animals','两种动物'),T('The camel lifts its head and opens its mouth. The horse bows its head beneath a hooded rider.','骆驼仰头张口。马低着头，背上坐着戴风帽的骑手。')],
    [T('One raised hand','举起的手'),T('The camel has no rider. On the horse, a rider lifts one hand to the brow.','骆驼背上空无一人。马背上的骑手把一只手举到额前。')]
  ]],
  [T('3 · Interpretation','3 · 推断'),[
    [T('Compare details','对照细节'),comparisons[0][0]],
    [T('Travel','往来'),T('Merchants used camels on the Silk Roads. The maker knew what a pack animal looked like. The figure reveals no particular journey.','丝绸之路上的商人曾用骆驼驮货。骆驼俑说明人们熟悉这种驮畜。具体的行程还无从得知。')],
    [T('Burial','随葬'),T('Choosing these animals for burial suggests people valued transport in the afterlife. Actual ownership remains unknown.','用这两种动物的俑随葬，可能寄托着死后出行的愿望。墓主人生前是否养过它们，还不能确定。')]
  ]]
];
const selection=[0,0,0],fields=['material','depiction','claim'];
const edits=labels.map(([title,options],i)=>{
  const h=document.createElement('h4'),div=document.createElement('div');
  h.id='edit'+i;div.className='buttons';div.setAttribute('role','group');div.setAttribute('aria-labelledby',h.id);$('edit').append(h,div);
  const buttons=options.map(([name],k)=>{
    const btn=document.createElement('button');div.append(btn);
    btn.onclick=()=>{selection[i]=k;renderLabel()};return btn;
  });
  const preview=document.createElement('p');
  preview.className='editPreview';preview.setAttribute('aria-hidden','true');
  div.after(preview);
  return {h,buttons,preview};
});
function insets(){selectPin.forEach((k,i)=>crop($('inset'+i),i,k,objects[i].details[k][2]))}
new ResizeObserver(insets).observe($('inset0'));
let labelSession=0,readingLabel=false;
function renderLabel(){
  if(readingLabel){labelSession++;readingLabel=false;Lab.stopSpeech()}
  $('speech').hidden=true;
  $('usePins').hidden=!pins.size;
  labels[2][1][0][1]=comparisons[selectPin[0]][selectPin[1]];
  selectPin.forEach((k,i)=>{
    const node=$('inset'+i);
    node.setAttribute('role','img');
    node.setAttribute('aria-label',L(objects[i].details[k][4]));
  });
  edits.forEach(({h,buttons,preview},i)=>{
    text(h,labels[i][0]);
    buttons.forEach((b,k)=>{text(b,labels[i][1][k][0]);pressed(b,selection[i]===k)});
    const phrase=labels[i][1][selection[i]][1];
    text($(fields[i]),phrase);text(preview,phrase);
  });
  insets();
}
$('usePins').onclick=applyPins;
$('restore').onclick=()=>{selection.fill(0);selectPin.fill(0);renderLabel()};
$('readLabel').onclick=()=>{
  $('speech').hidden=true;
  const ticket=++labelSession;
  readingLabel=true;
  let i=0;
  function speak(ok){
    if(ticket!==labelSession)return;
    if(ok===false||i>=fields.length){
      readingLabel=false;
      $('speech').hidden=ok!==false;
      return;
    }
    const j=i++,phrase=L(labels[j][1][selection[j]][1]);
    if(!window.speechSynthesis&&!Lab.recordingUrl(phrase,Lab.lang)){
      readingLabel=false;$('speech').hidden=false;return;
    }
    Lab.speak(phrase,{onend:speak});
  }
  speak();
};
Lab.onLang(()=>{
  $('angleNote').hidden=$('flowNote').hidden=true;
  $('kilnSource').href='https://hk.art.museum/'+(Lab.lang==='zh'?'sc':'en')+'/web/ma/collections/chinese-antiquities.html';
  studioUI();views.forEach(v=>v.update());tray();flowUI();scale();renderLabel()});

const question=(q,a,b,c,explain)=>({q,options:[a,b,c],answer:0,explain});
const questions=[
  question(T('When could both figures have been made?','两件俑都有可能制于哪个时期？'),
    T('Early eighth century','8 世纪初'),T('Late ninth century','9 世纪末'),T('Early seventh century','7 世纪初'),
    T('Kyoto dates the camel to the eighth century. The rider’s early eighth-century date falls inside that range.','京都国立博物馆将骆驼俑定为 8 世纪。骑马俑的年代是 8 世纪初，正落在这个范围内。')),
  question(T('A pale part of a sancai figure shines. What could explain this?','三彩俑上有一块浅色的地方发亮，可能是什么原因？'),
    T('Clear glaze may cover pale clay.','浅色陶胎上可能有透明釉。'),T('A pale patch must be bare clay.','浅色处一定露出了陶胎。'),T('The clay body must be solid glass.','整个胎体一定是实心玻璃。'),
    T('The body gives the figure its shape. A glassy layer can let the color beneath show through.','陶胎撑起俑的形状。透过玻璃质的釉层，也可能看见下面的颜色。')),
  question(T('Why might glaze be thicker in a hollow?','为什么凹处的釉层可能较厚？'),
    T('Melted glaze could collect there before cooling.','熔化的釉可能在冷却前积在那里。'),T('A reflection could add more glaze.','反光能增加釉料。'),T('The finished clay body kept flowing after cooling.','冷却后的陶胎还在不断流动。'),
    T('Gravity can pull fluid glaze downhill. A low spot can hold a pool as the glaze hardens.','重力使熔化的釉向低处流。釉凝固时，凹处可能留下积釉。')),
  question(T('Which comparison matches the two photographs?','哪一项符合两张照片的细节？'),
    T('Uneven amber trails on the camel, repeated dark strokes on the blanket.','驼腿有长短不同的琥珀色流痕，鞍毯有成排的深色笔触。'),T('Both animals carry riders with painted hats.','骆驼和马都驮着戴彩帽的骑手。'),T('Both blankets carry the same pattern.','两件俑的鞍毯花纹相同。'),
    T('Look at the uneven lengths of the drips. The Met identifies the repeated lines on the blanket as brushwork.','驼腿上的流痕长短不一。大都会艺术博物馆指出，鞍毯上的短线是笔触。')),
  question(T('What does the name sancai tell us?','“三彩”这个名称告诉我们什么？'),
    T('It names a tradition of glazed pottery.','它是一类釉陶的名称。'),T('Every figure uses exactly three colors.','每件俑都恰好有三种颜色。'),T('Each object was fired exactly three times.','每件器物都恰好烧了三次。'),
    T('Sancai means three colors. Actual palettes vary, and some pieces include blue.','三彩的字面意思是三种颜色。实际釉色多样，有的还有蓝色。')),
  question(T('Why might people in Tang China have placed these figures in a tomb?','唐代人为什么可能把这两件俑放进墓里？'),
    T('Families may have wanted transport for the deceased.','家人可能希望逝者也有出行的坐骑。'),T('Every Tang family owned both animals.','唐代家家都有马和骆驼。'),T('The rider’s name appears in the clay.','陶胎上写着骑手的姓名。'),
    T('These figures may show what families wished for the deceased. Burial objects alone cannot tell us how many animals each family kept.','这些俑可能寄托了家人对逝者的愿望。仅凭随葬品，无法知道每家养了多少动物。')),
  question(T('Which source would best help trace the rider figure’s ownership?','要追查骑马俑曾由谁收藏，哪种材料最有用？'),
    T('A dated collection register listing the figure','记有这件俑和日期的收藏档案'),T('The color of the hood','风帽的颜色'),T('A sketch of the raised hand','举手姿势的速写'),
    T('Provenance concerns ownership. Costume and gestures help interpret the role shown.','查文物的流传经历要看收藏记录。服饰和手势有助于判断俑表现的角色。')),
  question(T('Which claim about exchange fits the camel evidence?','关于唐代的交流往来，骆驼俑能支持哪种说法？'),
    T('Artists knew an animal used to carry trade goods.','工匠熟悉一种能为商队驮货的动物。'),T('The camel proves the tomb owner crossed a desert.','骆驼俑证明墓主人亲自穿越过沙漠。'),T('The glaze marks record a caravan’s route.','釉痕记下了某支商队的路线。'),
    T('Other sources connect camels to Silk Road caravans. This figure gives no route or traveler’s name.','其他史料把骆驼和丝路商队联系起来。这件俑没有给出行程或旅人的姓名。'))
];
const quiz=$('quiz');
Lab.quiz(quiz,questions,{count:questions.length});
const questionBox=quiz.querySelector('.qtext');
questionBox.tabIndex=-1;
for(const selector of ['.feedback','.explain'])quiz.querySelector(selector).setAttribute('aria-live','polite');
quiz.addEventListener('click',event=>{
  if(event.target.closest('.qnext'))questionBox.focus();
  else if(event.target.closest('.opt')&&event.detail===0)quiz.querySelector('.qnext').focus();
});

// Include unseen states as individual clips. Never enumerate the angle or animation slider.
const staticPairs=Array.from(document.querySelectorAll('header [data-zh],main [data-zh]'),n=>({en:n.dataset.en||n.textContent,zh:n.dataset.zh}));
const quizCounters=[];
for(const lang of ['en','zh']){
  const n=questions.length;
  for(let i=0;i<=n;i++){
    quizCounters.push([Lab.UI.done[lang].replace('{s}',i).replace('{t}',n),lang]);
    if(i)quizCounters.push([Lab.UI.q[lang].replace('{n}',i).replace('{t}',n),lang]);
  }
}
const feedback=questions.map(q=>({
  en:Lab.UI.wrong.en+q.options[q.answer].en,
  zh:Lab.UI.wrong.zh+q.options[q.answer].zh
}));
const rows=lang=>[...new Set([...pool,...staticPairs,...feedback,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again]
  .map(t=>t[lang].replace(/[✅❌★▶↺]/gu,' ').replace(/\s+/g,' ').trim()))].map(s=>[s,lang])
  .concat(quizCounters.filter(row=>row[1]===lang).map(([s])=>[s.replace('🎉','').trim(),lang]),
    ['618','701','800','907'].map(year=>[year,lang]));
if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool([...rows('en'),...rows('zh')]);
else Lab.readAll(()=>rows(Lab.lang));
})();
