(()=>{
'use strict';
const $=id=>document.getElementById(id), all=q=>Array.from(document.querySelectorAll(q));
const words=[], T=(en,zh)=>{const item={en,zh};words.push(item);return item}, L=Lab.L;
const still=matchMedia('(prefers-reduced-motion: reduce)');
const picture=drawGorge($('art'));
const cues=[
  {
    tab:T('Doubt','起疑'),title:T('Beyond the pass','山口那边'),
    zh:'不信这声音就是怒江。',key:'不信',en:'I can’t believe that sound is the Nu River.',
    note:T('“Can’t believe” shows the narrator still has doubts. The sound seemed like distant thunder, but it went on too long.','“不信”表明“我”还在怀疑。“我”以为远处在打雷，可这声音持续得太久了。'),
    story:T('A muffled rumble beyond the ridge.','山后传来隐隐的闷响。'),
    both:T('The low rush sounds like thunder.','低沉的江声听来像闷雷。'),
    art:T('A traveler in red approaches a cliff. An eagle glides above the Nu River.','红衣旅人走向崖边，鹰在怒江上空滑翔。')
  },
  {
    tab:T('Echo','回声'),title:T('At the edge','崖边转身'),
    zh:'又远远荡回来',key:'荡',en:'It swings back from far away.',
    note:T('The traveler looks down, cries out and turns. The cry strikes the far wall. “Swings” describes the echo coming back from far away.','“我”俯望，惊叫，急转身。叫声撞向对岸又返回来。“荡”写出回声从远处传来。'),
    story:T('A cry, then its distant echo.','一声惊叫，远处传回余音。'),
    both:T('A cry echoes above the rushing water.','江声上方，惊叫声来回激荡。'),
    art:T('The traveler stays at the brink. The cry travels across the gorge and back.','人留在崖边，叫声越过峡谷，又返回崖边。')
  },
  {
    tab:T('Bell','牛铃'),title:T('Closer to the rope','走向索头'),
    zh:'一步一响',key:'一响',en:'One step, one ring.',
    note:T('The bell rings once per step. The repeated sounds show how tense the narrator is while walking slowly toward the rope.','两个“一”写出每走一步就响一声。铃声一声接一声，写出“我”慢慢走近绳索时的紧张。'),
    story:T('Three spaced bell strokes.','三声牛铃，间隔分明。'),
    both:T('Three bell strokes over a steady rush.','江水声中，牛铃响了三下。'),
    art:T('The traveler approaches the rope. A bell hangs from an ox’s neck.','旅人走近绳索，牛颈下挂着铃铛。')
  },
  {
    tab:T('Crossing','过索'),title:T('Suspended in air','悬在半空'),
    zh:'聋了一般',key:'一般',en:'As if I’d gone deaf.',
    note:T('“As if” describes a sensation. The traveler clings to the rope. The river drops out of the telling.','“一般”写的是当时的感觉。“我”一心抓索，叙述里暂时听不到江声了。'),
    story:T('A gust at the ear, then a gap.','风掠过耳边，接着是一段空白。'),
    both:T('A gust fades. Only the river remains.','风声淡去，底下仍有江声。'),
    art:T('The traveler crosses on a rope high above the river. The story track falls quiet.','旅人悬在江面上空过索，下方的叙述声轨静了下来。')
  },
  {
    tab:T('Whistle','呼哨'),title:T('Feet on land','脚已落地'),
    zh:'猛听得',key:'猛',en:'Suddenly I hear it.',
    note:T('The traveler has landed. A whistle makes them flinch. They turn and see the leader. “Suddenly” gives us the jolt.','“我”已经落地。呼哨一响，腰背一颤。回身一看，首领已经到了。“猛”让人跟着一惊。'),
    story:T('A single sharp whistle.','空中一声尖哨。'),
    both:T('A whistle cuts through the river sound.','一声呼哨穿过江声。'),
    art:T('The traveler stands on the far bank. A whistle rings out above the end of the rope.','旅人站在对岸，索头上方传来呼哨。')
  },
  {
    tab:T('Return','又闻'),title:T('After a long breath','长出一口气'),
    zh:'原来一直响着',key:'一直',en:'It had been rumbling all along.',
    note:T('The narrator notices the river again at the end. “All along” tells us it kept roaring during the crossing.','“原来”说明“我”到这里才察觉，“一直”说明过索时江水也在响。'),
    story:T('A long breath. The rumble rises again.','长出一口气，闷响渐渐清晰。'),
    both:T('A breath. The same river comes forward.','一声长气，原有的江声变得清晰。'),
    art:T('The traveler moves on above the winding river.','旅人继续赶路，江水在谷底蜿蜒。')
  }
];
const riverText=T('A steady rush throughout the crossing.','江水的低响贯穿全程。');
const jump=T('Skip to crossing','跳到过索'), isolate=T('Story only','只听叙述'), restoreRiver=T('Add river','加回江声');
const gap=T('The story track is silent here.','这时，叙述声轨一片寂静。');
const under=T('Only the river still sounds.','这时，只剩下江水的低响。');
const soundOn=T('Mute','静音'),soundOff=T('Play sound','开启音效'),pause=T('Pause','暂停'),play=T('Play','播放');
const mixLabel=T('Sound mix','声轨选择'),sceneLabel=T('Six scenes','选择场景'),seekLabel=T('Story time in seconds','播放进度，单位为秒');
const n=6,total=n*cues.length;
let t=0,part=-1,lastCue,playing=false,enabled=false,mix='both',origin=0,frame;
const buttons=(host,items,select)=>items.map((item,i)=>{
  const b=document.createElement('button'); b.type='button'; b.dataset.zh=item.zh;b.textContent=item.en;
  b.onclick=()=>select(i);$(host).append(b);return b;
});
const steps=buttons('steps',cues.map(c=>c.tab),i=>start(i*n));
// Use the same event times for the waveform, sound and scene.
const cryTimes=[6.2,9,11.5], bellTimes=[12.1,14.1,16.1], windEnd=19.4;
const riverEnvelope=[[0,.95],[5.5,.95],[6.2,0],[31.5,0],[34,.95],[36,.95]];
// The drawn score is a cue sheet. Both rows share the same time axis.
function drawScore(){
  let river='',story='';
  for(let i=0;i<360;i++){
    const second=i/10, j=Math.floor(second/n), s=second%n;
    const pulse=at=>second<at?0:Math.exp(-2*(second-at));
    const shape=0.48+0.52*Math.abs(Math.sin(i*19.4)*Math.cos(i*4.1));
    const h=[.81,cryTimes.reduce((v,at,k)=>v+pulse(at)*(.55**k),0),
      bellTimes.reduce((v,at)=>v+pulse(at),0),Math.max(0,1-s/(windEnd-18)),
      s>=.25&&s<1.25?.9:0,s<1.5?.24:Math.min(.85,(s-1.5)*.34)][j];
    const bar=(y,k)=>'M'+(i*3+1)+' '+(y-k).toFixed(1)+'v'+(2*k).toFixed(1);
    river+=bar(20,14*shape);
    if(h>.02)story+=bar(60,18*h*shape);
  }
  $('tracks').innerHTML='<svg viewBox="0 0 1080 80" preserveAspectRatio="none" fill="none" stroke="var(--line)"><path d="M180 0v80M360 0v80M540 0v80M720 0v80M900 0v80M0 40h1080"/><g stroke="var(--jade)"><path d="M0 20h1080"/><path stroke-width="2" d="'+river+'"/></g><g stroke="var(--rust)"><path d="M0 60h1080"/><path stroke-width="2" d="'+story+'"/></g></svg>';
}
drawScore();
const rows=all('#tracks g');
// A single filtered noise loop represents the river. The story mix changes its envelope.
// Rebuild only the remaining sound events on a seek, resume or change of mix.
let ac,noise,bus,voices=[];
function hush(){
  if(!bus)return;
  const now=ac.currentTime;
  bus.gain.setTargetAtTime(0,now,.012);
  voices.forEach(v=>v.stop(now+.07)); voices=[];bus=null;
}
function score(){
  hush();
  if(!enabled||!playing||t>=total)return;
  const now=ac.currentTime,base=now-t;
  bus=ac.createGain();bus.gain.value=0;bus.gain.setTargetAtTime(.52,now,.018);bus.connect(ac.destination);
  function voice(at,duration,level,freq,end,kind,pan=0){
    const stop=base+at+duration;
    if(stop<=now+.005)return;
    const begin=Math.max(now,base+at), elapsed=begin-base-at;
    const textured=kind==='noise'||kind==='river';
    const amp=ac.createGain(),v=textured?ac.createBufferSource():ac.createOscillator();
    let output=v;
    if(textured){
      v.buffer=noise;v.loop=true;
      const filter=ac.createBiquadFilter();filter.type='lowpass';filter.frequency.value=freq;
      v.connect(filter);output=filter;
    }else{
      v.type='sine';
      v.frequency.setValueAtTime(freq+(end-freq)*elapsed/duration,begin);
      v.frequency.linearRampToValueAtTime(end,stop);
    }
    output.connect(amp);
    if(ac.createStereoPanner&&pan){
      const p=ac.createStereoPanner();p.pan.value=pan;amp.connect(p);p.connect(bus);
    }else amp.connect(bus);
    amp.gain.value=0;
    if(kind==='river'){
      const env=mix==='river'?[[0,.95],[total,.95]]:
        riverEnvelope.map(([time,gain])=>[time,mix==='both'?Math.max(.46,gain):gain]);
      for(let i=1;i<env.length;i++){
        const [x,a]=env[i-1],[y,b]=env[i];
        if(y<=t)continue;
        if(x<=t)amp.gain.setValueAtTime(a+(b-a)*(t-x)/(y-x),now);
        amp.gain.linearRampToValueAtTime(b,base+y);
      }
    }else{
      const peak=begin+Math.min(kind==='bell'?.009:.085,(stop-begin)*.3);
      amp.gain.setValueAtTime(0,begin);
      amp.gain.linearRampToValueAtTime(level*Math.exp(-4*elapsed/duration),peak);
      amp.gain.exponentialRampToValueAtTime(.0001,stop);
    }
    v.start(begin,textured?elapsed%noise.duration:0);v.stop(stop);voices.push(v);
  }
  voice(0,36,1,430,0,'river');
  if(mix==='river')return;
  for(const [k,at] of cryTimes.entries()){
    const level=[.18,.097,.052][k],pan=[-.68,.75,-.55][k];
    voice(at,1.25,level,510,290,'cry',pan);voice(at,1.15,level*.34,1020,580,'cry',pan);
  }
  for(const at of bellTimes){
    voice(at,1.85,.19,615,615,'bell',-.38);voice(at,1,.08,1433,1433,'bell',-.38);
    voice(at,.45,.035,1940,1940,'bell',-.38);
  }
  voice(18,windEnd-18,.8,2300,0,'noise');voice(24.25,1,.17,1340,1740,'whistle',.43);
  voice(30,1.55,.58,1550,0,'noise');
}
function enable(){
  try{
    if(!ac){
      ac=new (window.AudioContext||window.webkitAudioContext)();
      ac.addEventListener('error',unavailable);
      noise=ac.createBuffer(1,ac.sampleRate*4,ac.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    ac.resume().catch(unavailable);
    enabled=true;$('audioNotice').hidden=true;
  }catch{unavailable()}
}
function unavailable(){enabled=false;hush();$('audioNotice').hidden=false;controls()}
function controls(){
  $('play').classList.toggle('playing',playing);
  $('play').querySelector('span').textContent=L(playing?pause:play);
  $('sound').setAttribute('aria-pressed',enabled);
  $('soundLabel').textContent=L(enabled?soundOn:soundOff);
  all('[data-mix]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mix===mix));
  [rows[0],$('riverKey')].forEach(el=>el.classList.toggle('off',mix==='story'));
  [rows[1],$('storyKey')].forEach(el=>el.classList.toggle('off',mix==='river'));
}
function update(force=false){
  const k=Math.min(cues.length-1,Math.floor(t/n)), c=cues[k];
  if(part!==k||force){
    part=k;
    $('number').textContent='0'+(k+1)+' / 06';
    $('cueTitle').textContent=L(c.title);
    const [a,b]=c.zh.split(c.key),m=document.createElement('mark');m.textContent=c.key;
    $('extract').replaceChildren(a,m,b);
    $('gloss').textContent=c.en;$('note').textContent=L(c.note);
    $('art').setAttribute('aria-label',L(c.art));
    $('compare').textContent=L(k!==3?jump:mix==='story'?restoreRiver:isolate);
    steps.forEach((el,i)=>el.setAttribute('aria-current',i===k?'true':'false'));
  }
  const cue=mix==='river'?riverText:k===3&&t>=windEnd?(mix==='both'?under:gap):c[mix];
  if(force||lastCue!==cue){
    lastCue=cue;
    $('audible').textContent=L(cue);
  }
  picture(t,k,still.matches,mix,windEnd);
  $('needle').style.left=(t/total*100)+'%';
  document.querySelector('.progress i').style.transform='scaleX('+t/total+')';
  const stamp='0:'+String(Math.floor(t)).padStart(2,'0')+' / 0:36';
  if($('clock').textContent!==stamp)$('clock').textContent=stamp;
  const position=(Math.floor(t*10)/10).toFixed(1);
  if(+$('seek').value!==+position)$('seek').value=position;
  const valueText=L(c.tab)+' · '+position+(Lab.lang==='zh'?' 秒':' seconds');
  if($('fineTime').textContent!==position){
    $('fineTime').textContent=position;
    $('fineTime').style.left='clamp(24px,'+t/total*100+'%,100% - 24px)';
  }
  if(seek.getAttribute('aria-valuetext')!==valueText)seek.setAttribute('aria-valuetext',valueText);
}
function tick(now){
  if(!playing)return;
  t=Math.min(total,Math.max(0,(now-origin)/1000));
  update();
  if(t===total)freeze();else frame=requestAnimationFrame(tick);
}
function freeze(){
  cancelAnimationFrame(frame);playing=false;hush();controls();
}
function announce(){
  $('announcement').textContent=L(cues[part].title)+' · '+L(lastCue);
}
function start(at){
  cancelAnimationFrame(frame);
  t=at>=total?0:at;playing=true;origin=performance.now()-t*1000;
  stopReading();controls();update(true);score();frame=requestAnimationFrame(tick);
  if(document.activeElement?.closest('.exhibit'))announce();
}
$('play').onclick=()=>playing?freeze():start(t);
$('sound').onclick=()=>{
  if(enabled){enabled=false;hush();controls();return}
  enable();if(enabled)start(t);
};
$('replay').onclick=()=>start(0);
$('compare').onclick=()=>{
  mix=part===3&&mix==='story'?'both':'story';
  start(18);
};
$('advance').onclick=()=>start((part+1)*n);
$('reset').onclick=()=>{enabled=false;mix='both';freeze();t=0;update(true);announce()};
all('[data-mix]').forEach(b=>b.onclick=()=>{
  mix=b.dataset.mix;controls();update(true);score();announce();
});
let drag;
const seek=$('seek');
function scrub(e){
  if(drag?.id!==e.pointerId)return;
  const box=seek.parentElement.getBoundingClientRect();
  seek.value=total*(e.clientX-box.left)/box.width;
  t=+seek.value;update();
}
seek.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag)return;
  e.preventDefault();seek.focus({preventScroll:true});
  drag={id:e.pointerId,t,playing};freeze();seek.setPointerCapture(e.pointerId);
  scrub(e);
};
seek.onpointermove=scrub;
seek.oninput=()=>{if(!drag){freeze();t=+seek.value;update()}};
seek.onpointerup=e=>{
  if(drag?.id!==e.pointerId)return;
  scrub(e);drag=null;announce();
};
function cancelDrag(resume=true){
  if(!drag)return;
  const old=drag;drag=null;
  if(seek.hasPointerCapture(old.id))seek.releasePointerCapture(old.id);
  t=old.t;update();if(old.playing&&resume)start(t);
}
seek.onpointercancel=seek.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag()};
document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelDrag()});
function leave(){cancelDrag(false);freeze()}
window.addEventListener('blur',()=>{if(drag)leave()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
window.addEventListener('pagehide',leave);
still.addEventListener('change',()=>{if(still.matches)freeze();update()});
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{if(!e.isIntersecting)leave()}).observe(document.querySelector('.exhibit'));

// Retellings use new wording, keeping the original events in place.
const opening=T('They called it a river. To me it sounded like thunder.','他们说是江。我听着却像远处的雷。');
const discovery=T('That roar had been the river all along.','那轰隆声，原来从头到尾都是江声。');
const variants=[
  {tab:cues[2].tab,line:T('The bell struck my chest like a hammer. I counted the steps.','一下，又一下。牛铃敲在胸口，我跟着数起了步子。'),
   model:T('At first I shared the traveler’s doubt about the rumble. Near the rope, each bell stroke seems to hit the heart. The ending tells us the river kept roaring. The traveler may have been too tense to notice anything besides the bell.','开头我也疑心那是雷。走近索头，牛铃声声像敲在心上。读到末尾才懂，江声没断。“我”当时很紧张，可能只留意了铃声。')},
  {tab:cues[3].tab,line:T('Wind brushed my ears. I gripped the rope. Everything went quiet.','风扑到耳边。我死死抓住索，四周一下静了。'),
   model:T('At first the narrator mistakes the river for thunder. During the crossing, the narrator stops mentioning the rumble. The ending tells us it never stopped. I think the narrator was too scared to pay attention to anything besides holding on to the rope.','起先，“我”把江声错当成雷声。过索时，叙述里没再提到闷响。结尾说江声一直都在。我想，“我”当时太害怕，只顾抓紧绳索。')},
  {tab:cues[4].tab,line:T('I was safely across when a whistle startled me. I spun around.','脚已落地，空中一声哨响，惊得我扭过身去。'),
   model:T('At first the rumble seems to come from far away. On land a single whistle makes the traveler flinch. The ending reveals that even then the river kept roaring.','开头的闷响像是远雷。落地后，一声呼哨就让“我”浑身一颤。末段再提江声，我才明白。只留意那声哨时，江也一直在响。')}
];
const order=[
  {button:T('Move discovery first','把发现移到开头'),title:T('We learn at the end that the river kept roaring','结尾才知道江声没停'),
  why:T('At first the narrator thinks the sound is thunder. During the crossing, the narrator stops mentioning it. Only at the end do we learn that the river kept roaring.','开头的“我”还以为那是闷雷。过索时，叙述暂时没提到江声。到结尾，读者才知道江一直在响。')},
  {button:T('Move discovery back','把发现放回结尾'),title:T('We learn at the beginning that the river kept roaring','开头就知道江声没停'),
  why:T('We already know the river kept roaring. We hear the earlier doubt as a memory. We can watch the traveler miss a sound we expect.','开头就点明声源，也交代江声从没断过。疑惑成了回忆。我们早有准备，能留意“我”什么时候忽略了江声。')}
];
const choiceLabel=T('Choose a sound from the crossing','选择过江时的声音');
let early=0, middle=0;
const drafts={en:'',zh:''};
const choices=buttons('choices',variants.map(v=>v.tab),i=>{middle=i;edit()});
const sequence=(i,j)=>i?[discovery,opening,variants[j].line]:[opening,variants[j].line,discovery];
const readings=order.map((_,i)=>variants.map((v,j)=>T(sequence(i,j).map(s=>s.en).join(' '),sequence(i,j).map(s=>s.zh).join(''))));
const reading=T('Reading the retelling…','正在朗读复述……'),readDone=T('Reading finished.','朗读结束。');
const readFallback=T('Audio interrupted or unavailable. Read the three lines above.','朗读中断或暂时不可用。可以看上面的三行复述。');
const readStopped=T('Reading stopped.','已停止朗读。');
let readingId=0,checkReading;
function speechState(message){
  $('stop').disabled=message!==reading;
  $('speechStatus').textContent=message?L(message):'';
  if(message!==reading)clearInterval(checkReading);
}
function stopReading(message){
  readingId++;Lab.stopSpeech();speechState(message);
}
function edit(){
  stopReading();
  const box=$('lines');
  const old=box.querySelector('.discovery')?.getBoundingClientRect().top;
  box.replaceChildren(...sequence(early,middle).map(s=>{
    const el=document.createElement('p');el.textContent=L(s);
    if(s===discovery)el.className='discovery';return el;
  }));
  const last=box.querySelector('.discovery');
  if(old!=null&&!still.matches&&last.animate){
    const dy=old-last.getBoundingClientRect().top;
    if(Math.abs(dy)>40)last.animate([{transform:'translateY('+dy+'px)',opacity:.25},{transform:'translateY(0)',opacity:1}],{duration:330,easing:'ease-out'});
  }
  choices.forEach((b,i)=>b.setAttribute('aria-pressed',i===middle));
  $('move').textContent=L(order[early].button);
  $('effect').textContent=L(order[early].title);$('why').textContent=L(order[early].why);
  $('model').textContent=L(variants[middle].model);
}
$('move').onclick=()=>{early=1-early;edit()};
$('restore').onclick=()=>{early=0;middle=0;edit()};
$('read').onclick=()=>{
  freeze();stopReading();speechState(reading);
  const id=readingId;
  function done(ok){
    if(id===readingId)speechState(ok?readDone:readFallback);
  }
  try{
    const result=Lab.speak(L(readings[early][middle]),{lang:Lab.lang,onend:done});
    if(!result)done(false);
    else if(!$('stop').disabled)checkReading=setInterval(()=>{if(!Lab.speaking())done(false)},500);
  }catch{done(false)}
};
$('stop').onclick=()=>stopReading(readStopped);
$('draft').oninput=()=>{drafts[Lab.lang]=$('draft').value};
const photoAlt=T('A bright strip of the Nu River winds among blue ridges and low clouds.','低云缠绕青山，怒江在山间蜿蜒，泛着亮光。');
const zoomIn=T('Zoom 3×','放大三倍'),zoomOut=T('Full view','看全景');
function zoom(){
  const closer=$('photo').classList.contains('close');
  $('zoom').textContent=L(closer?zoomOut:zoomIn);$('zoom').setAttribute('aria-pressed',closer);
}
$('zoom').onclick=()=>{$('photo').classList.toggle('close');zoom()};
$('photo').onerror=()=>{$('photo').hidden=$('zoom').hidden=true;$('missing').hidden=false};
if($('photo').complete&&!$('photo').naturalWidth)$('photo').onerror();

const quiz=[
  {q:T('Why does the narrator start doubting the thunder explanation?','“我”为什么渐渐怀疑那是雷声？'),
   options:[T('The leader laughs at the sky.','首领对着天空笑。'),T('The rumble keeps going.','闷响老不停。'),T('The eagle flies away.','鹰飞走了。')],answer:1,
   explain:T('The rumble lasts so long that the traveler asks about it. Even the leader’s answer takes time to believe.','闷响持续太久，“我”才开口问。听了首领的回答，一时还是不信。')},
  {q:T('What does the move back one hour explain?','文中回到一小时前，补充交代了什么？'),
   options:[T('How the opening doubt arose','开头的疑惑从何而来'),T('How long the actual crossing took','过索共用了多久'),T('Where the caravan will stop next','马帮接下来去哪里')],answer:0,
   explain:T('A flashback fills in an earlier event. The opening gives us the reaction before its cause.','文中先写反应，再回头补写原因。“我”早就听见声响，却把它当成了雷。')},
  {q:T('Which movement best fits the first echo?','哪一组动作最符合第一次回声出现时的情景？'),
   options:[T('The leader crosses and turns back.','首领过索，又掉头回来。'),T('The traveler runs across and back.','“我”跑到对岸又回来。'),T('The traveler turns. The cry crosses and comes back.','“我”转身，叫声传到对面又荡回来。')],answer:2,
   explain:T('The traveler stays near the edge. The path of the sound lets us imagine the space between cliffs.','“我”还在崖边。声音一去一回，写出了两崖之间的空间。')},
  {q:T('What effect does one bell stroke per step create?','把牛铃声和脚步一一对应，有什么效果？'),
   options:[T('We feel each hesitant step.','让人感到步步迟疑。'),T('We know the exact distance.','让人知道准确路程。'),T('We hear the river speed up.','让人听出江水加速了。')],answer:0,
   explain:T('The two short phrases have the same rhythm, one for each slow step toward the rope.','两个短语读起来节奏相同，写出“我”一步一步走向索头。')},
  {q:T('What does the gap during the crossing suggest?','过索时，叙述中江声的缺席说明什么？'),
   options:[T('The river has slowed to a trickle.','江水真的变成了细流。'),T('Fear may leave little attention for the river.','恐惧可能让“我”无暇留意江声。'),T('Everyone in the gorge hears silence.','峡谷里所有人都听不到声音。')],answer:1,
   explain:T('The narrator describes one person’s experience. The closing recognition tells us the roar continued.','这里写的是一个人的感受。末段的发现说明，江声一直都在。')},
  {q:T('Which detail shows how the narrator reacts to the whistle?','哪一处描写最能让我们体会“我”听见呼哨时的感受？'),
   options:[T('The river runs through a gorge.','江水流过峡谷。'),T('The rope connects the cliffs.','绳索连着两岸。'),T('The sound makes the traveler flinch.','哨声让“我”腰背一颤。')],answer:2,
   explain:T('The flinch shows how startled the narrator is. The scene focuses on what the narrator experiences.','腰背一颤写出“我”受了惊。这里写的是“我”的感受。')},
  {q:T('Why does “all along” matter at the end?','结尾的“一直”为什么重要？'),
   options:[T('It links the opening rumble to the gap in the middle.','它把开头的闷雷和中间的空白连起来。'),T('It dates the building of the crossing.','它说明溜索是什么时候建的。'),T('It means the volume never changed.','它证明音量从没变过。')],answer:0,
   explain:T('The sound continued while the telling turned elsewhere. A detail at the end changes the opening.','叙述转向别处，江声依然在。结尾回扣开头，让人重新理解那阵闷响。')},
  {q:T('A writer wants readers to share a late discovery. Which opening works best?','想让读者到最后才跟着人物恍然大悟，怎样开头更合适？'),
   options:[T('The heater clicked all night, as I learned later.','后来我才知道，暖气响了一夜。'),T('A faint tap came through the wall. I pictured a tiny hammer.','墙里嗒的一声。我猜有人在敲小锤子。'),T('It was the heater again. I knew the sound well.','又是暖气响。这声音我太熟了。')],answer:1,
   explain:T('The imagined hammer gives us a guess. The writer can save the real source for the ending.','小锤子只是猜想。这样写，就能把真正的声源留到结尾再揭开。')}
];
const standard=T('Chinese Language Arts · Grade 9, Volume 2, Unit 2 · Georgia 7.T.T.1','统编语文九年级下册第二单元 · 佐治亚州 7.T.T.1');
const staticWords=all('[data-zh]').map(el=>({en:el.textContent.trim(),zh:el.dataset.zh}));
const navWords=all('[data-nav]').map(el=>({en:el.dataset.nav,zh:el.dataset.navZh}));
const credit=all('figcaption [data-zh]');
T(credit.map(el=>el.textContent).join(' ')+' · CC BY 4.0',credit.map(el=>el.dataset.zh).join(' ')+' · CC BY 4.0');
Lab.quiz($('quiz'),quiz,{count:quiz.length});
document.querySelector('#quiz .feedback').setAttribute('role','status');
const question=document.querySelector('#quiz .qtext');
question.tabIndex=-1;
document.querySelector('#quiz .qnext').addEventListener('click',()=>question.focus());
Lab.onLang(()=>{
  const topic=Lab.topic||Lab.subject?.all?.find(x=>x.id===document.body.dataset.topic);
  const crumb=document.querySelector('.lab-nav .crumb');
  if(crumb&&topic&&!Lab.topic){
    const name=crumb.querySelector('.t')||document.createElement('span');
    name.className='t';name.textContent='/ '+L(topic);crumb.append(name);
    document.title=L(topic)+' · '+L(Lab.UI.home);
  }
  document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  crumb?.querySelector('a')?.setAttribute('aria-label',L(Lab.subject));
  const footer=document.querySelector('.lab-footer p');if(footer)footer.textContent=L(standard);
  for(const [id,label] of [['mix',mixLabel],['steps',sceneLabel],['seek',seekLabel],['choices',choiceLabel]])$(id).setAttribute('aria-label',L(label));
  document.querySelector('[data-lang="en"]')?.setAttribute('aria-label',Lab.lang==='zh'?'英语':'English');
  document.querySelector('[data-lang="zh"]')?.setAttribute('aria-label',Lab.lang==='zh'?'中文':'Chinese');
  $('photo').alt=L(photoAlt);$('draft').value=drafts[Lab.lang];
  zoom();edit();controls();update(true);
});
const pairs=list=>list.flatMap(o=>[[o.en,'en'],[o.zh,'zh']]);
const feedback=[Lab.UI.right,Lab.UI.again,Lab.UI.nextQ,...quiz.map(q=>({
  en:Lab.UI.wrong.en+q.options[q.answer].en,zh:Lab.UI.wrong.zh+q.options[q.answer].zh
}))];
Lab.readAll(()=>[...pairs([...staticWords,...navWords,...words,...feedback,{en:'CC BY 4.0',zh:'CC BY 4.0'}]),...cues.flatMap(c=>[[c.zh,'zh'],[c.en,'en']]),
  ...Lab.blockTexts(document.querySelector('main'))].map(([s,l])=>[s.replace(/[✅❌️▶↺↗]/gu,'').trim(),l,
    cues.some(c=>c.zh===s)?{style:'prose',work:'溜索'}:undefined]));
if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(pairs(quiz.flatMap(q=>[q.q,...q.options,q.explain])));
Lab.ready(()=>{if(!still.matches&&!Lab.collectAll)start(0)});
})();
