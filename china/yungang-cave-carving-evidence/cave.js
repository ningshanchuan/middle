(() => {
'use strict';
const $ = id => document.getElementById(id);
const all = s => Array.from(document.querySelectorAll(s));
const L = Lab.L, bank = [];
const pair = (en,zh) => {const item={en,zh}; bank.push(item); return item};
const fixed = all('header.cliff-head [data-zh],main [data-zh]').map(el =>
  [el,pair(el.dataset.en ?? el.textContent.trim(),el.dataset.zh)]);
function readable(el,t) {
  el.dataset.readPara = JSON.stringify([t]);
}
function put(el,word) {
  if(typeof el==='string') el=$(el);
  const t=L(word);
  if(el.dataset.copy!==t || (el.hasAttribute('data-zh') && el.textContent!==t)) { el.textContent=t; el.dataset.copy=t; }
  readable(el,t);
}
const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on));
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const pinText=pair('Pin to label','选作展签线索');
const pinned=pair('Pinned ✓','已选入展签 ✓');
const tap=pair('Tap a dot or choose a detail','点照片里的光点，或选一处细看');
const closer=pair('Tap the photo to zoom out, or pick another detail','点照片回到全景，或换一处细看');
const overlay=pair('Overlay','叠加范围');
const returnSplit=pair('Back to comparison','返回对照');
const fullDetail=pair('Full close-up','完整特写');
const reliefAlt=pair('A flying figure beside a band of flames. Square holes lie above and below the figure.','飞天身旁刻着火焰纹，上下各有方孔。');
const alt=[
  pair('A seated Buddha in a recess. Small figures ring the head. A standing Buddha remains on the right.','坐佛位于岩壁凹处。小像环绕头部，画面右边还留有一尊立佛。'),
  pair('Two small seated figures under arches, with curved folds across their chests.','拱形龛下有两尊坐佛，胸前衣纹呈弧形。'),
  pair('The large Buddha’s robe crosses the chest diagonally. The standing figure wears a higher neckline.','大佛的袈裟斜过胸前，立佛的衣领较高。')
];
// Locations in the uncropped 3000 × 2250 front view.
const stops=[
  {x:1310,y:808,z:2.3,
   name:pair('Buddha','主佛'),title:pair('A face framed in stone','岩壁环抱着佛面'),
   seen:pair('The cheeks catch the light. Behind the long ears, small seated figures follow the curve of the head.','阳光落在脸颊上。长耳后面，一尊尊小坐佛沿着头部的弧线排列。'),
   reason:pair('Artists call this arrangement a composition. The difference in size draws the eye to the central figure first.','画面中各部分的安排叫构图。大像和小像相互映衬，让人一眼就看到主佛。'),
   detail:pair('Rows of tiny seated figures curve around a much larger head.','一排排小坐佛绕着大佛的头部排列。'),
   fact:pair('Xinhua reports that the seated Buddha is about 13.7 meters tall.','据新华网报道，主佛坐高约13.7米。'),
   claim:pair('The carvers likely used size and repetition to draw attention to the central Buddha.','工匠可能借大小对比和重复排列来突出主佛。')},
  {x:1912,y:405,z:4.9,
   name:pair('Flying figure','飞天'),title:pair('Stone that seems to fly','石头也有了飞舞的姿态'),
   seen:pair('A flying figure called an apsara floats above the standing Buddha. Follow the arm and the sweeping hem.','立佛上方，一位天人侧身飞舞。这样的形象叫飞天。找找伸出的手臂和飘起的衣摆。'),
   reason:pair('The hem curls up like cloth caught in a breeze. That curve gives stone a sense of motion.','衣摆向上卷起，像是被风吹动了。工匠用一道弧线，让石头也有了动感。'),
   detail:pair('A small figure floats beside curling flames above the standing Buddha.','立佛上方，小像在卷曲的火焰纹旁飞舞。'),
   fact:pair('Cave 20 is one of the first five caves at Yungang, usually dated to about 460–465 CE.','第20窟是云冈最早开凿的五座洞窟之一，一般认为开凿于约公元460至465年。'),
   claim:pair('Northern Wei carvers could suggest flight with the curve of a stone garment.','北魏工匠可能用石刻衣摆的曲线来表现飞翔。')},
  {x:839,y:401,z:3.1,
   name:pair('Cliff','岩壁'),title:pair('A ledge above the head','佛头上方的岩层'),
   seen:pair('Rough ledges hang over a band of small carvings. The wall curves inward behind the head.','一层层粗糙的岩石伸到小像上方。佛头后面的岩壁向内凹进。'),
   reason:pair('Carvers cut back the cliff around the Buddha. They left a block projecting forward for the figure.','工匠向崖壁深处开凿。周围的石料被凿去，中间留出的石料用来造像。'),
   detail:pair('A rough ledge projects above the curved, carved wall.','粗糙的岩层伸到弧形的雕刻面上方。'),
   fact:pair('Smarthistory describes Yungang as a group of temples cut into a cliff.','据 Smarthistory 介绍，云冈是一组依崖开凿的石窟寺。'),
   claim:pair('The builders likely planned the hollow and the projecting sculpture together.','工匠很可能把凿出窟室和留石造像放在一起考虑。')},
  {x:1172,y:1810,z:3.4,
   name:pair('Hands','手部'),title:pair('Where the folds break off','衣纹中断的地方'),
   seen:pair('Follow the sleeve down. Long ridges give way to uneven surfaces and holes around the hands.','顺着衣袖往下看。到了手部附近，长长的衣纹变成凹凸不平的石面，还能看到一些孔洞。'),
   reason:pair('Some detail has been lost. A photo alone cannot tell which marks came from weather, other damage or repairs.','有些细节已经缺失。只凭照片，很难分清风雨侵蚀、破损和修补的痕迹。'),
   detail:pair('The area around the hands looks rougher than the carved folds above it.','手部附近的石面比上方的衣纹粗糙。'),
   fact:pair('Smarthistory records the loss of the outer wall of Cave 20.','Smarthistory 提到，第20窟的前壁已经坍塌。'),
   claim:pair('Exposure may have affected the surface. We need more evidence to explain each mark.','露天环境可能影响了石面。每处痕迹的成因还需要查证。')}
];
const views=[
  [pair('Three clear sight lines','三道视线都能通过'),pair('The front of Cave 20 collapsed. From outside, the model viewer can see the face, chest and knee. The back still joins the rock.','第20窟的前壁坍塌了。图中人站在窟外，就能看见脸、胸和膝部。佛像背后仍连着岩壁。')],
  [pair('One sight line gets through','只有一道视线能通过'),pair('With this front wall, only the line to the knee passes through the doorway. The other two meet stone. Walk closer and watch the line to the chest.','补上这道前壁，只有通向膝部的视线能穿过窟门。另两道被岩石挡住了。试着走近，留意通向胸部的视线。')],
  [pair('Space behind the figure','雕像身后留出了空隙'),pair('In this comparison, all three lines reach the figure. A freestanding sculpture stands apart from the wall. Seeing its whole front alone cannot establish that.','对照图中，三道视线都能到达雕像。独立雕像与墙壁分开。只看正面全貌，还不能断定它是独立雕像。')],
  [pair('Two sight lines get through','两道视线能通过'),pair('Closer to the door, the viewer can see the chest and knee. The line to the face still hits stone.','走近窟门，胸部和膝部都看得见了。通向脸部的视线仍被挡住。')]
];
const stepIn=pair('Step closer','走近窟门'),stepOut=pair('Step back','退回原处');
const comparisons=[
  pair('The Met’s entire relief is just 22.9 cm tall. The Yungang Buddha measures about 1,370 cm. That’s nearly 60 times as tall, even though the pictures look similar in size.','照片看起来差不多大。大都会艺术博物馆收藏的整块浮雕高22.9厘米。云冈主佛高约1370厘米，几乎是它的60倍。'),
  pair('Trace the nested curves below each neckline. The Gandharan ridges look thick and rounded. Finer lines sweep across the chest at Yungang.','顺着领口下方一层层弧线看。犍陀罗的衣纹粗而圆。云冈主佛胸前的线条更细密。'),
  pair('The earlier robe covers both shoulders. At Yungang, follow the diagonal edge across the chest. A narrow strip of cloth still covers the right shoulder, on your left.','犍陀罗坐佛的袈裟覆盖双肩。云冈主佛的袈裟斜过胸前。看画面左边，佛像的右肩头还搭着一角衣料。')
];

let selected=0, saved=2, mode=0, look=0;
const spots=[],tabs=[],choices=[];
stops.forEach((s,i)=>{
  function button(host,run,icon){
    const b=document.createElement('button'); b.type='button';
    if(icon){
      const thumb=document.createElement('i');
      thumb.style.backgroundPosition=((s.x/3000*550-50)/4.5)+'% '+((s.y/2250*412.5-50)/3.125)+'%';
      b.append(thumb,document.createElement('span'));
    }else b.className='spot';
    b.onclick=run; $(host).append(b); return b;
  }
  spots.push(button('pins',()=>visit(i)));
  tabs.push(button('targets',()=>visit(i),true));
  choices.push(button('evidence',()=>save(i),true));
});
const stage=$('stage'), zoom=$('zoom');
let camera={x:1500,y:1125,z:1}, raf=0, tx=0,ty=0,scale=1;
function trace(on){
  pressed($('trace'),on);
  $('traces').style.display=on?'':'none';
  all('#traces path').forEach((path,i)=>path.style.display=i===selected?'':'none');
}
$('trace').onclick=()=>{trace($('trace').getAttribute('aria-pressed')!=='true');draw()};
function lensTip(){
  const label=camera.z>1.65?closer:tap;
  if($('lensTip').dataset.copy!==L(label))put('lensTip',label);
}
function draw(){
  const w=stage.clientWidth,h=stage.clientHeight;
  if(!w||!h)return;
  scale=Math.max(w/3000,h/2250)*camera.z;
  tx=Math.min(0,Math.max(w-3000*scale,w/2-scale*camera.x));
  ty=Math.min(0,Math.max(h-2250*scale,h/2-scale*camera.y));
  $('frame').style.transform='translate('+tx+'px,'+ty+'px) scale('+scale+')';
  // Project the tracing in its own viewport to keep a two-pixel stroke at any zoom.
  if($('traces').style.display!=='none'){
    const ratio=1120/(3000*scale);
    $('traces').setAttribute('viewBox',[-tx,-ty,w,h].map(v=>v*ratio).join(' '));
  }
  // Place the dots beside the face and hem. Reserve the entire hit area
  // around the full-screen control even during the opening flight.
  const small=innerWidth<=600;
  const offsets=[[-Math.max(36,Math.min(80,w*.105)),10],
    small?[-37,0]:[Math.max(35,Math.min(52,w*.07)),8],[0,0],[0,small?-7:0]];
  spots.forEach((b,i)=>{
    const [dx,dy]=offsets[i];
    const x=stops[i].x*scale+tx+dx,y=stops[i].y*scale+ty+dy;
    b.style.setProperty('--dx',dx+'px');
    b.hidden=camera.z>1.65||x<23||y<23||x>w-23||y>h-23||(x<81&&y<81);
    b.style.left=x+'px'; b.style.top=y+'px';
  });
  stage.classList.toggle('close',camera.z>1.65);
  zoom.value=Math.round(camera.z*100);
  $('meter').textContent=(zoom.value/100).toFixed(2)+'×';
  zoom.setAttribute('aria-valuetext',$('meter').textContent);
  lensTip();
}
function move(dest,duration=720){
  cancelAnimationFrame(raf);
  const from=camera,begin=performance.now();
  function update(now){
    const t=motion.matches||!duration?1:Math.max(0,Math.min(1,(now-begin)/duration));
    const ease=t*t*(3-2*t);
    const mix=k=>from[k]+(dest[k]-from[k])*ease;
    // Interpolate the photographed width so the flight slows into the detail.
    camera={x:mix('x'),y:mix('y'),z:1/((1-ease)/from.z+ease/dest.z)}; draw();
    if(t<1)raf=requestAnimationFrame(update);
  }
  update(begin);
}
function readFeature(){
  const s=stops[selected];
  put('feature',s.title); put('seen',s.seen);put('reason',s.reason);
  tabs.forEach((b,i)=>{pressed(b,i===selected);pressed(spots[i],i===selected)});
  showPin();
  trace($('trace').getAttribute('aria-pressed')==='true');
  lensTip();
}
function visit(i){
  selected=i; readFeature();
  if(spots.includes(document.activeElement))tabs[i].focus({preventScroll:true});
  move(stops[i]);
}
function start(play){
  selected=play?1:0;trace(false);readFeature();
  move({x:1500,y:1125,z:1},0);
  if(play) move(stops[1],4600);
}
$('reset').onclick=()=>start(false);
$('replay').onclick=()=>start(true);
stage.onclick=e=>{
  if(e.target!==stage)return;
  if(camera.z>1.65){start(false);return;}
  const rect=stage.getBoundingClientRect();
  const x=(e.clientX-rect.left-tx)/scale,y=(e.clientY-rect.top-ty)/scale;
  const distances=stops.map(s=>Math.hypot(s.x-x,s.y-y));
  visit(distances.indexOf(Math.min(...distances)));
};
$('pins').addEventListener('focusin',()=>cancelAnimationFrame(raf));
zoom.oninput=()=>move({...stops[selected],z:+zoom.value/100},0);
new ResizeObserver(draw).observe(stage);
function showPin(){
  $('pin').disabled=selected===saved;
  put('pin',selected===saved?pinned:pinText);
}
function save(i){
  saved=i;
  const s=stops[i];
  choices.forEach((b,j)=>pressed(b,j===i));
  put('observation',s.detail);put('context',s.fact);put('inference',s.claim);
  showPin();
  const image=document.querySelector('.labelPhoto img');
  const zooms=[1.65,4.1,2.4,2.5];
  image.style.transform='scale('+zooms[i]+') translate('+(-s.x/30)+'%,'+(-s.y/22.5)+'%)';
  image.alt=L(s.detail);
}
$('pin').onclick=()=>save(selected);
const gallery=document.querySelector('.gallery');
document.querySelector('.notes a').addEventListener('click',e=>{
  if(!gallery.classList.contains('lab-fs-active'))return;
  e.preventDefault();
  function jump(){
    if(gallery.classList.contains('lab-fs-active'))return;
    observer.disconnect();
    $('label').focus({preventScroll:true});
    $('label').scrollIntoView();
  }
  const observer=new MutationObserver(jump);
  observer.observe(gallery,{attributes:true,attributeFilter:['class']});
  LabFS.toggle(gallery);
});

// A common coordinate frame keeps the two source photos still as the divider moves.
const split=$('split');
function reveal(value,full=false){
  $('original').hidden=!full;
  $('overlap').setAttribute('aria-hidden',String(full));
  $('splitTools').hidden=full;
  $('lines').hidden=full;
  put('uncrop',full?returnSplit:fullDetail);
  split.hidden=full;
  document.querySelector('.divider').hidden=full;
  split.value=value;
  $('extent').setAttribute('width',value*7.5);
  $('wipe').style.setProperty('--pos',value+'%');
  const label=L(overlay)+' '+value+'%';
  $('ratio').textContent=label;
  split.setAttribute('aria-valuetext',label);
  all('[data-split]').forEach(b=>pressed(b,!full&&+b.dataset.split===+value));
}
$('uncrop').onclick=()=>reveal(+split.value,$('original').hidden);
split.oninput=()=>reveal(+split.value);
all('[data-split]').forEach(b=>b.onclick=()=>reveal(+b.dataset.split));
$('lines').onclick=()=>{
  const on=$('lines').getAttribute('aria-pressed')!=='true';
  pressed($('lines'),on);
  $('guide').style.display=on?'':'none';
};

// The drawing uses model positions, not surveyed distances.
const distance=$('distance');
function section(m){
  mode=m;
  const wall=m===1,steps=+distance.value,eye=wall?538-12*steps:538;
  $('front').style.display=wall?'':'none';
  $('shade').style.display=wall?'':'none';
  $('gap').style.display=m===2?'':'none';
  $('walk').hidden=!wall;
  const value=Lab.lang==='zh'?steps+' / 10 步':steps+' / 10 steps';
  distance.setAttribute('aria-valuetext',value);
  $('steps').textContent=value;
  put('near',steps===10?stepOut:stepIn);
  $('visitor').setAttribute('transform','translate('+(eye-538)+' 0)');
  let visible=0;
  const ends=all('#ends path');
  all('#rays path').forEach((path,i)=>{
    const [x,y]=[[257,117],[254,184],[310,266]][i];
    // In the allowed range the rays cross below the upper window.
    // A ray hits the slab if it reaches the lintel at or beyond its inner face.
    const atDoor=eye-(eye-x)*(277-232)/(277-y);
    const blocked=wall&&atDoor>=361;
    const end=blocked?Math.min(408,atDoor):x;
    const height=277+(y-277)*(eye-end)/(eye-x);
    path.setAttribute('d','M'+eye+' 277L'+end+' '+height);
    const mark=ends[i];
    mark.setAttribute('transform','translate('+end+' '+height+')');
    mark.setAttribute('d',blocked?'M-6 -6L6 6M-6 6L6 -6':'M-6 0a6 6 0 1 0 12 0a6 6 0 1 0 -12 0');
    mark.setAttribute('stroke',blocked?'#fff5c9':'#143c3e');
    mark.setAttribute('fill',blocked?'none':'#fff5c9');
    if(!blocked)visible++;
  });
  const view=views[wall&&visible===2?3:m];
  put('cutTitle',view[0]);put('cutText',view[1]);
  all('[data-mode]').forEach(b=>pressed(b,+b.dataset.mode===m));
}
distance.oninput=()=>section(1);
$('near').onclick=()=>{distance.value=+distance.value===10?0:10;section(1)};
all('[data-mode]').forEach(b=>b.onclick=()=>{distance.value=0;section(+b.dataset.mode)});

// Restore the entire preview when touch scrolling or focus loss interrupts a drag.
for(const control of [split,zoom,distance]){
  let drag=null;
  control.addEventListener('pointerdown',e=>{
    if(!e.isPrimary||e.button!==0||drag)return;
    if(control===zoom)cancelAnimationFrame(raf);
    drag={id:e.pointerId,value:control.value,camera:{...camera}};
    if(e.isTrusted&&!control.hasPointerCapture(e.pointerId))control.setPointerCapture(e.pointerId);
  });
  function finish(e){
    if(!drag||(e.pointerId!=null&&e.pointerId!==drag.id))return;
    const old=drag;drag=null;
    if(e.type==='pointerup')return;
    control.value=old.value;
    if(control===zoom)move(old.camera,0);
    else if(control===split)reveal(+old.value);
    else section(1);
  }
  window.addEventListener('pointerup',finish,true);
  window.addEventListener('pointercancel',finish,true);
  control.addEventListener('lostpointercapture',finish);
  window.addEventListener('blur',finish);
}

function compare(n){
  look=n;
  const focus=[[[50,50,1],[50,50,1]],[[33,57,4.8],[47,63,2.6]],[[33,51,4],[40,46,2.1]]][n];
  all('#pair img').forEach((im,i)=>{
    const [x,y,z]=focus[i];
    im.style.transformOrigin=x+'% '+y+'%';
    im.style.transform='scale('+z+')';
  });
  put('compare',comparisons[n]);
  all('[data-look]').forEach(b=>pressed(b,+b.dataset.look===n));
}
all('[data-look]').forEach(b=>b.onclick=()=>compare(+b.dataset.look));
$('draft').oninput=()=>{$('listen').disabled=!$('draft').value.trim();$('sound').hidden=true};
$('listen').onclick=()=>{
  $('sound').hidden=true;
  if(!window.speechSynthesis){$('sound').hidden=false;return}
  const text=$('draft').value.trim();
  try{Lab.speak(text,{lang:/[一-鿿]/.test(text)?'zh':'en',onend:ok=>{
    if(ok===false&&$('draft').value.trim()===text)$('sound').hidden=false;
  }})}
  catch{$('sound').hidden=false}
};

function q(question,answer,b,c,why){
  const bi=([en,zh])=>({en,zh});
  return {q:bi(question),options:[answer,b,c].map(bi),answer:0,explain:bi(why)};
}
const quiz=[
  q(['Where did Tanyao’s project begin around 460 CE?','约公元460年，昙曜主持的工程在哪里展开？'],
    ['West of Pingcheng, the Northern Wei capital','北魏都城平城以西'],['East of the Tang capital Chang’an','唐朝都城长安以东'],['Inside the Song capital Bianjing','宋朝都城汴京城内'],
    ['Pingcheng was at today’s Datong in Shanxi. Caves 16–20 belong to this early project.','平城在今山西大同。第16至20窟属于这项早期工程。']),
  q(['Which clue best supports carving directly into the cliff?','哪条线索最能支持依崖开凿的说法？'],
    ['Small figures project from the curved rock wall.','小像从弯曲的岩壁上凸起。'],['The Buddha faces the camera.','大佛正对着相机。'],['Sunlight reaches the Buddha’s face.','阳光照到了佛面。'],
    ['The reliefs remain joined to the wall. Sunlight and camera position cannot show that connection.','浮雕和岩壁连在一起。光线和拍摄位置都不能说明这种联系。']),
  q(['What did carvers need to plan before cutting a deep recess?','工匠向岩壁深处开凿前，需要先考虑什么？'],
    ['How much stone to keep for the shoulders','为双肩留出多少石料'],['How to carry the finished giant into the chamber','如何把雕好的大佛运进窟里'],['Where to hang the stone halo afterward','雕完后把石头做的头光挂在哪里'],
    ['Carving removes material. Cutting too far would take away stone needed for the figure.','开凿要去掉石料。凿得过深，就会损失造像需要的石头。']),
  q(['Which statement describes the composition of Cave 20?','哪一项描述了第20窟的构图？'],
    ['Small seated figures curve around the main head.','小坐佛沿着佛头周围的弧线排列。'],['The flying figure is larger than the main Buddha.','飞天比主佛还大。'],['All the figures stand in a straight line.','所有造像站成一排。'],
    ['Composition means how the parts are arranged. Repeating small figures frame the much larger face.','构图就是各部分的安排。重复出现的小像衬托出巨大的佛面。']),
  q(['Why can visitors see so much of the Buddha from outside today?','今天在窟外能看到大佛的大部分，主要原因是什么？'],
    ['The front wall collapsed.','窟前壁坍塌了。'],['The entire figure was moved outside.','整尊大佛被搬到了窟外。'],['The original doorway covered the whole front.','原来的窟门占满整个正面。'],
    ['The front was lost. The cutaway shows how a wall can interrupt sight lines.','前壁已经坍塌。剖面示意图演示了墙壁怎样挡住视线。']),
  q(['Which sentence reports an observation without guessing a cause?','哪句话只记录了观察结果，没有猜测原因？'],
    ['The hands look rougher than the sleeves.','手部看起来比衣袖粗糙。'],['Wind made every hole in the hands.','手部的孔洞全是风吹出来的。'],['The carvers wanted the hands to look worn.','工匠特意把手雕出磨损的样子。'],
    ['Texture is visible. Explaining the damage would require more evidence, such as older photographs.','石面质感可以直接看见。要解释损伤原因，还需参考老照片等资料。']),
  q(['What makes the Gandhara comparison useful?','为什么值得对照犍陀罗的浮雕？'],
    ['It shows similar folds earlier, and routes linked the regions.','类似衣纹出现得更早，两地之间又有交流。'],['Matching curves identify a single sculptor.','相似的曲线能确定是同一位工匠所刻。'],['The two works have the same date and size.','两件作品年代和尺寸相同。'],
    ['Dates and contact make influence possible. They cannot prove direct copying of this relief.','年代和交流背景说明可能有借鉴。还不能断定工匠直接临摹了这件浮雕。']),
  q(['Which pair would best support a museum label about scale?','要写一张介绍造像大小关系的展签，哪组证据最合适？'],
    ['Small figures around the head and the reported height of 13.7 meters','佛头周围的小像和资料记载的约13.7米坐高'],['A square hole and the upload date of a photograph','一个方孔和照片上传日期'],['The color of the sky and the size of a phone screen','天空的颜色和手机屏幕大小'],
    ['The photo shows relative sizes. A published measurement adds real-world scale.','照片显示大小对比。公布的测量数据让我们知道实际尺寸。'])
];
const host=$('quiz');
Lab.quiz(host,quiz,{count:quiz.length,pool:quiz});
const prompt=host.querySelector('.qtext'), feedback=host.querySelector('.feedback'),next=host.querySelector('.qnext');
feedback.setAttribute('role','status');
prompt.tabIndex=-1;next.addEventListener('click',()=>prompt.focus());
// Keep the shuffled position outside the recording key for each question.
const number=document.createElement('small');
number.className='questionNumber';
prompt.before(number);
function quizText(){
  const counter=prompt.querySelector('small');
  if(counter){
    number.textContent=Lab.mixText(counter);
    readable(number,number.textContent);
    counter.remove();
  }
  const score=prompt.querySelector('span[data-noread]');
  number.hidden=!!score;
  const question=Lab.mixText(score||prompt);
  readable(prompt,question);
  [feedback,next].forEach(el=>{
    const text=Lab.mixText(el);
    if(text)readable(el,text);
    else el.removeAttribute('data-read-para');
  });
}
new MutationObserver(quizText).observe(host,{childList:true,subtree:true});
const rows=words=>words.map(t=>[L(t),Lab.lang]);
Lab.readAll(()=>rows([...bank,Lab.UI.home,Lab.subject,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again]));
// A place gloss can be added after pinyin wraps an ancient name.
Lab.readAll(()=>Lab.lang==='zh'?all('main .lp-jin').flatMap(gloss=>{
  const block=gloss.closest('[data-read-para]');
  const text=block&&Lab.mixText(block);
  return text?[[text,'zh']]:[];
}):[]);
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(()=>{
    const ui=Lab.UI;
    const texts=quiz.flatMap((item,i)=>[item.q,...item.options,item.explain,
      L(ui.wrong)+L(item.options[item.answer]),L(ui.q).replace('{n}',i+1).replace('{t}',quiz.length)]);
    for(let score=0;score<=quiz.length;score++)texts.push(L(ui.done).replace('{s}',score).replace('{t}',quiz.length));
    return rows(texts);
  });
}
all('section[data-nav]').forEach(el=>pair(el.dataset.nav,el.dataset.navZh));
const unit=pair('Chinese history · Grade 7 · Unit 4, Lesson 20 · Science and culture from the Three Kingdoms through the Northern and Southern Dynasties','统编《中国历史》七年级上册 · 第四单元 第20课 三国两晋南北朝时期的科技与文化');
Lab.onLang(()=>{
  // The shared footer has no unit or title while the catalog entry is pending.
  const home=document.querySelector('.lab-nav .home');
  const subject=document.querySelector('.lab-nav .crumb a');
  if(home)home.setAttribute('aria-label',L(Lab.UI.home));
  if(subject&&Lab.subject)subject.setAttribute('aria-label',L(Lab.subject));
  const footer=document.querySelector('.lab-footer>p');
  if(footer)put(footer,unit);
  document.title=document.querySelector('h1').textContent+' · '+L(Lab.UI.home);
  fixed.forEach(([el,t])=>readable(el,L(t)));
  all('#wide,#pair img').forEach((im,i)=>im.alt=L(alt[i]));
  stops.forEach((s,i)=>{
    spots[i].setAttribute('aria-label',L(s.name));
    put(tabs[i].lastChild,s.name);put(choices[i].lastChild,s.name);
  });
  $('original').alt=L(reliefAlt);
  readFeature();save(saved);section(mode);compare(look);reveal(+split.value,!$('original').hidden);quizText();
});
Lab.ready(()=>{
  const auto=!motion.matches&&!Lab.collectAll&&!location.hash;
  const photo=$('wide');
  if(!auto||photo.complete){start(auto&&!!photo.naturalWidth);return}
  start(false);
  // Never interrupt a learner who already began exploring during a slow download.
  let waiting=true;
  const cancel=()=>waiting=false;
  const events=['pointerdown','keydown','input'];
  events.forEach(type=>document.addEventListener(type,cancel,true));
  const finish=e=>{
    events.forEach(type=>document.removeEventListener(type,cancel,true));
    if(e.type==='load'&&waiting&&!motion.matches)start(true);
  };
  photo.addEventListener('load',finish,{once:true});
  photo.addEventListener('error',finish,{once:true});
});
})();
