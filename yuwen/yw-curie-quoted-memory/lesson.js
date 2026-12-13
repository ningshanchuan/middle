(() => {
'use strict';
const $ = id => document.getElementById(id);
const pool = [];
function pair(en,zh){
  const text = {en,zh};
  pool.push(text);
  return text;
}
const say = (id,text) => { $(id).textContent = Lab.L(text); };
const pressed = (button,yes) => button.setAttribute('aria-pressed',String(yes));
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const stops = [
  [
    pair('01 / 05　1898–1902','01 / 05　1898—1902 年'),
    pair('“Workdays became work-months, and work-months became work-years.”','“工作日变成了工作月，工作月变成了工作年。”'),
    pair('Ève fits years of work into a sentence. Move to the door and watch time slow down.','艾芙用一句话概括数年的劳作。拨到进门处，看叙述怎样慢下来。'),
    pair('Sunlight falls across a workbench in a wooden shed.','阳光穿过木棚的窗户，落在工作台上。')
  ],
  [
    pair('02 / 05　One evening','02 / 05　一个晚上'),
    pair('“Don’t light the lamp!”','“不要点灯！”'),
    pair('Marie and Pierre return to the shed. Here we hear Marie speak. The lamp stays off.','玛丽和比埃尔回到棚屋。这一句是玛丽当时说的话。灯一直没点。'),
    pair('The couple face a dark workbench. The sky outside is deep blue.','两人面向昏暗的工作台。窗外天色深蓝。')
  ],
  [
    pair('03 / 05　In the dark','03 / 05　黑暗中'),
    pair('A faint blue light traces the edges of the little vessels.','小小的玻璃器皿透出淡蓝的光，轮廓渐渐清晰。'),
    pair('Pierre once wished radium would have a beautiful color. The lamp is off, and a blue glow outlines the glass.','比埃尔曾盼着镭有美丽的颜色。灯还没点。蓝色的微光照出了玻璃瓶的轮廓。'),
    pair('Small glass containers glow blue on the shelf and the table.','搁板和桌上的小玻璃瓶泛着蓝光。')
  ],
  [
    pair('04 / 05　A closer look','04 / 05　凑近看'),
    pair('Marie leans forward, just as she did over her sleeping child an hour earlier.','玛丽身体前倾，像一小时前俯身看熟睡的孩子。'),
    pair('Ève compares the two poses. The same tilt of the head suggests the same tenderness.','艾芙把两种姿势放在一起写。相似的动作，让人读出同样的珍爱。'),
    pair('Marie leans toward the glow. Pierre stands behind her.','玛丽向微光倾身，比埃尔站在她身后。')
  ],
  [
    pair('05 / 05　Pierre strokes Marie’s hair','05 / 05　比埃尔轻抚玛丽的头发'),
    pair('Pierre gently strokes Marie’s hair.','比埃尔轻轻抚过玛丽的头发。'),
    pair('Ève describes Pierre silently stroking Marie’s hair. The gentle touch suggests affection.','艾芙写比埃尔一言不发，轻抚玛丽的头发。这个动作表现了他对玛丽的关爱。'),
    pair('As both watch the light, Pierre touches Marie’s hair.','两人都看着微光，比埃尔的手抚上玛丽的头发。')
  ]
];
const labels = {
  pause:pair('Pause','暂停'), play:pair('Play','播放'), again:pair('Replay night','重看夜晚'),
  next:pair('Next','下一刻'), start:pair('Daylight','回到白天'),
  years:pair('Compare with the years','对照数年劳作'), end:pair('Jump to the gesture','直接看抚发'),
  return:pair('Return to the evening','回到刚才那一刻')
};
// Open on the glow. Replay tells the full story, starting in daylight.
let at = 2, saved = 4, running = !motion.matches, timer = 0, inView = true;
const ticks = [...document.querySelectorAll('.ticks button')];
function schedule(){
  clearTimeout(timer);
  if (running && inView && !document.hidden) timer = setTimeout(() => {
    at++;
    if (at === stops.length-1) running=false;
    renderScene();
    schedule();
  }, [6500,5600,6700,7200][at]);
}
function renderScene(){
  $('stage').classList.toggle('playing',running);
  $('stage').dataset.stop=at;
  $('line').setAttribute('aria-live',running?'off':'polite');
  $('time').value=at;
  const frame=stops[at];
  ['moment','sentence','cue','pictureText'].forEach((id,i)=>say(id,frame[i]));
  $('time').setAttribute('aria-valuetext',Lab.L(frame[0])+' · '+ticks[at].dataset[Lab.lang]);
  say('play',running?labels.pause:at===4?labels.again:labels.play);
  say('compare',at?labels.years:saved===4?labels.end:labels.return);
  say('advance',at===4?labels.start:labels.next);
  ticks.forEach((b,i)=>pressed(b,i===at));
}
function seek(n,play=false){
  $('stage').classList.remove('opening');
  at=n;
  running=play;
  renderScene();
  schedule();
}
$('play').onclick=()=>seek(at===4?1:at,!running);
$('advance').onclick=()=>seek((at+1)%stops.length);
$('compare').onclick=()=>{
  if (at){ saved=at; seek(0); }
  else seek(saved);
};
function restart(play){ saved=4; seek(0,play); }
$('replay').onclick=()=>restart(true);
$('reset').onclick=()=>restart(false);
ticks.forEach((b,i)=>b.onclick=()=>seek(i));
// Keep native range keyboard support. A pointer preview commits only on release.
function scrub(slider,begin,preview,commit,restore){
  let drag=null;
  function move(e){
    if (!drag || drag.id!==e.pointerId) return;
    const rect=slider.getBoundingClientRect();
    const fraction=(e.clientX-rect.left-8)/Math.max(1,rect.width-16);
    slider.value=String(Math.round(fraction*Number(slider.max)));
    if (drag.value!==slider.value){
      drag.value=slider.value;
      preview(Number(slider.value));
    }
  }
  function finish(e,cancel){
    if (!drag || (e.pointerId!=null && e.pointerId!==drag.id)) return;
    const old=drag;
    drag=null;
    if (slider.hasPointerCapture(old.id)) slider.releasePointerCapture(old.id);
    if (cancel) restore(old.state);
    else commit(Number(slider.value));
  }
  slider.addEventListener('pointerdown',e=>{
    if (drag || slider.disabled || !e.isPrimary || e.button!==0) return;
    e.preventDefault();
    slider.focus({preventScroll:true});
    slider.setPointerCapture(e.pointerId);
    drag={id:e.pointerId,state:begin()};
    move(e);
  });
  slider.addEventListener('pointermove',move);
  slider.addEventListener('input',()=>{if(!drag)commit(Number(slider.value));});
  slider.addEventListener('pointerup',e=>finish(e,false));
  const cancel=e=>finish(e,true);
  for (const name of ['pointercancel','lostpointercapture']) slider.addEventListener(name,cancel);
  window.addEventListener('blur',cancel);
  document.addEventListener('keydown',e=>{if (e.key==='Escape') cancel(e);});
  document.addEventListener('visibilitychange',e=>{if(document.hidden)cancel(e);});
}
scrub($('time'),()=>({at,running}),seek,seek,old=>seek(old.at,old.running));
document.addEventListener('visibilitychange',schedule);
if ('IntersectionObserver' in window) new IntersectionObserver(([entry])=>{
  inView=entry.isIntersecting;
  schedule();
}).observe($('stage'));
if (running) $('stage').classList.add('opening');
motion.addEventListener('change',()=>{if (motion.matches) seek(at);});

// The report, excerpt and framing words stay separate, even with pinyin enabled.
const voices = [
  {
    report:pair('Marie wrote that she processed 20 kilograms at a time.','玛丽写道，她每次处理的材料有二十公斤重。'),
    intro:pair('Marie wrote, ','玛丽写道：'),
    words:pair('I processed 20 kilograms of material at a time…','我一次炼制20公斤材料……'),
    source:pair('Written memory · Marie Curie','书面回忆 · 玛丽·居里'),
    pronoun:pair('“I” = Marie','“我”指玛丽'),
    hint:pair('“She” points back to Marie. The retelling keeps the number but changes the pronoun.','“她”指前面的玛丽。转述保留了数字，换了人称。'),
    reason:pair('“Wrote” introduces a memory. Marie herself tells us how heavy one batch was.','“写道”引出回忆。一次处理多少材料，由玛丽自己说出来。'),
    link:pair('Ève first compares Marie to a whole factory. The 20 kilograms make that image concrete.','艾芙先把玛丽一个人比作一家工厂。二十公斤这个数字让比喻变得具体。')
  },
  {
    report:pair('Pierre replied that he hoped radium would have a beautiful color.','比埃尔回答说，他希望镭的颜色很美。'),
    intro:pair('Pierre replied, ','比埃尔回答：'),
    words:pair('I hope it has a very beautiful color.','我希望它有很美丽的颜色。'),
    source:pair('Conversation · Pierre Curie','人物对话 · 比埃尔·居里'),
    pronoun:pair('“I” = Pierre','“我”指比埃尔'),
    hint:pair('The retelling names Pierre, then uses “he.” In the quotation he speaks for himself.','转述先点明比埃尔，再用“他”。换成引语，就由他自己说出愿望。'),
    reason:pair('“Replied” points to the speaker. Here “I” belongs to Pierre, answering Marie’s question about radium.','“回答”带出说话人。这次的“我”是比埃尔。他正回答玛丽关于镭的问题。'),
    link:pair('Switch to the 20 kilograms. In that quotation “I” means Marie.','切回二十公斤。那段引语里的“我”又指向玛丽。')
  },
  {
    report:pair('Marie told Pierre to leave the lamp unlit.','玛丽叫比埃尔别把灯点起来。'),
    intro:pair('Marie said, ','玛丽说：'),
    words:pair('Don’t light the lamp!','不要点灯！'),
    source:pair('Conversation · Marie Curie','人物对话 · 玛丽·居里'),
    pronoun:pair('Marie speaks without saying “I.”','没说“我”，也能认出玛丽。'),
    hint:pair('Compare the retelling with Marie’s short request in the quotation.','把转述和引语里玛丽的简短要求对照着读。'),
    reason:pair('The name before “said” identifies the speaker. The exclamation mark lets us hear the urgency.','看“说”字前的人名，就知道谁在开口。感叹号让我们听出急切。'),
    link:pair('Marie speaks here. Ève takes over again to describe the blue outlines.','开口的是玛丽。写到蓝色轮廓，又换回艾芙的叙述。')
  }
];
const desk = {
  report:pair('Retelling · In our words','转述 · 用自己的话'), excerpt:pair('Excerpt · Original voice','短引 · 人物原话'),
  lift:pair('Show quotation','显示引语'), lower:pair('Show retelling','换成转述'),
  marks:pair('Restore quotation marks','还原引号'), hide:pair('Hide quotation marks','隐去引号'),
  noMarks:pair('Editing view · Marks hidden','编辑对照 · 已隐去引号'),
  boundary:pair('The first words name the speaker. Restore the marks to see where the excerpt starts and ends.','开头的提示语点出说话人。还原引号，看看原话从哪里开始，到哪里结束。')
};
let speaker=0, lifted=true, marked=true;
function group(id,index,handler){
  [...$(id).children].forEach((b,i)=>{
    pressed(b,i===index);
    b.onclick=()=>handler(i);
  });
}
function renderDesk(){
  const item=voices[speaker];
  group('sources',speaker,i=>{speaker=i;renderDesk();});
  say('kind', lifted?marked?desk.excerpt:desk.noMarks:desk.report);
  if (!lifted) say('extract',item.report);
  else {
    const words=document.createElement(marked?'mark':'span');
    words.textContent=(marked?'“':'')+Lab.L(item.words)+(marked?'”':'');
    $('extract').replaceChildren(Lab.L(item.intro),words);
  }
  say('owner',lifted?item.pronoun:item.source);
  say('peel',lifted?desk.lower:desk.lift);
  $('marks').hidden=!lifted;
  say('marks',marked?desk.hide:desk.marks);
  say('trace',lifted?marked?item.reason:desk.boundary:item.hint);
  say('effect',item.link);
}
$('peel').onclick=()=>{
  lifted=!lifted; marked=true; renderDesk();
  if (!motion.matches) $('leaf').animate([
    {transform:'perspective(800px) rotateX(-12deg) translateY(9px)',opacity:.35},
    {transform:'none',opacity:1}
  ],{duration:390,easing:'ease-out'});
};
$('marks').onclick=()=>{marked=!marked;renderDesk();};
$('undo').onclick=()=>{speaker=0;lifted=true;marked=true;renderDesk();};
const echo={
  inner:pair('Isolate Pierre’s words','单看比埃尔的原话'),
  outer:pair('Bring back Marie’s question','放回玛丽的问话里'),
  both:pair('The double quotation marks enclose Marie’s whole question. Inside them, she quotes Pierre.','双引号圈住玛丽的整句问话。说到中间，她借用了比埃尔的原话。'),
  one:pair('On its own, Pierre’s wish takes double marks again. It ends with a period.','单独引用比埃尔的话，外面重新用双引号。句末也恢复了句号。')
};
let isolated=false;
function showEcho(){
  $('echo').classList.toggle('focused',isolated);
  document.querySelectorAll('#echo .outside').forEach(el=>{
    el.hidden=isolated;
    el.toggleAttribute('data-noread',isolated);
  });
  const inner=document.querySelector('#echo .inside');
  inner.textContent=isolated?'“'+Lab.L(voices[1].words)+'”':inner.dataset[Lab.lang];
  say('echoButton',isolated?echo.outer:echo.inner);
  say('echoNote',isolated?echo.one:echo.both);
}
$('echoButton').onclick=()=>{isolated=!isolated;showEcho();};
const records=[
  pair('Marie recalls feeling worn out by evening.','玛丽回忆，到了晚上，她累得一点力气也没有了。'),
  pair('Marie remembers the joy she and Pierre found in their work.','玛丽回忆，她和比埃尔在工作中找到了快乐。')
];
const details=[
  pair('Ève describes a faint blue glow in the dark.','艾芙描写了暗处泛蓝的微光。'),
  pair('Ève shows Marie leaning toward the glow as she once leaned over her sleeping child.','艾芙写玛丽向微光倾身，像先前俯身看熟睡的孩子。'),
  pair('Ève shows Marie leaning toward the glow. Pierre gently strokes her hair.','艾芙写玛丽倾身看微光，比埃尔轻抚她的头发。')
];
const readings=[
  [
    pair('I think the light drew them back even after a tiring day.','我想，即使劳累了一天，那点光仍然吸引着他们。'),
    pair('I sense the same tenderness in Marie’s gaze, even when she is tired.','这个比喻让我感到，劳累没有冲淡玛丽凝望时的温柔。'),
    pair('After the hard work, I see a moment of comfort between them.','读到这里，我在辛劳之外，还看到了两人之间的体贴。')
  ],[
    pair('Seeing the blue glow helps me understand why the work made them happy.','看到蓝色的微光，我明白了他们为什么觉得这份工作有乐趣。'),
    pair('The comparison helps me see affection in her excitement.','这个比喻让我从兴奋中读出了珍爱。'),
    pair('Pierre quietly strokes Marie’s hair. I think the two are enjoying the moment together.','比埃尔没说话，只是轻抚玛丽的头发。我觉得两人都很享受这一刻。')
  ]
];
const join = (...items)=>items.map(Lab.L).join(Lab.lang==='zh'?'':' ');
let a=0,b=2;
function build(){
  document.querySelector('.still').dataset.detail=b;
  group('first',a,i=>{a=i;build();});
  group('second',b,i=>{b=i;build();});
  say('record',records[a]);say('detail',details[b]);
  $('claim').textContent=join(records[a],details[b],readings[a][b]);
}
$('restore').onclick=()=>{a=0;b=2;build();};
const photograph={
  alt:pair('Marie and Pierre stand beside glassware near tall laboratory windows.','高窗旁，玛丽和比埃尔站在摆满玻璃器皿的工作台边。'),
  zoom:pair('Zoom in 2×','放大两倍'),back:pair('See the whole photo','查看全图'),
  whole:pair('Follow the window light to Marie’s hands. A round glass vessel hangs just below them.','顺着窗光看向玛丽的双手。手下方有一个圆肚玻璃瓶。'),
  close:pair('A narrow neck opens into a round body. Look for the pale band across the glass.','沿细长的瓶颈往下看。圆圆的瓶身上，横着一道亮带。'),
  fail:pair('The photo could not load. Use the Wikimedia Commons link below.','照片未能加载。可打开下方的维基共享资源链接。'),
  recording:pair('Gao Li reads The Beautiful Color in Chinese','高莉朗读《美丽的颜色》'),
  listen:pair('Play reading','播放诵读'),pause:pair('Pause reading','暂停诵读'),
  retry:pair('Retry audio','重试播放'),replay:pair('Replay reading','重听诵读')
};
let zoomed=false, failed=false;
const photo=$('paris'), audio=$('cnr');
function archive(){
  photo.alt=Lab.L(photograph.alt);
  audio.setAttribute('aria-label',Lab.L(photograph.recording));
  updateAudio();
  photo.classList.toggle('close',zoomed);
  say('zoom',zoomed?photograph.back:photograph.zoom);
  say('photoNote',failed?photograph.fail:zoomed?photograph.close:photograph.whole);
  $('zoom').hidden=photo.parentElement.hidden=failed;
}
photo.onerror=()=>{failed=true;archive();};
if (photo.complete && !photo.naturalWidth) failed=true;
$('zoom').onclick=()=>{zoomed=!zoomed;archive();};
const position=$('position');
let audioFailed=false, previewing=false, loadTimer;
function clock(seconds){
  const t=Math.floor(seconds);
  return Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
}
function showTime(t){
  const duration=audio.duration;
  const value=clock(t)+(Number.isFinite(duration)?' / '+clock(duration):'');
  position.value=String(Math.floor(t));
  position.setAttribute('aria-valuetext',value);
  $('elapsed').textContent=value;
}
function updateAudio(){
  say('listen',audioFailed?photograph.retry:audio.ended?photograph.replay:audio.paused?photograph.listen:photograph.pause);
  position.disabled=audioFailed || !Number.isFinite(audio.duration) || audio.duration<=0;
  if (!position.disabled) position.max=String(Math.floor(audio.duration));
  if (!previewing) showTime(audio.currentTime);
  $('buffering').hidden=audioFailed || audio.paused || audio.readyState>=3;
  if ($('buffering').hidden){
    clearTimeout(loadTimer);
    loadTimer=null;
  } else if (!loadTimer){
    loadTimer=setTimeout(()=>{
      audio.pause();
      audioFailed=true;
      updateAudio();
    },20000);
  }
  $('audioFail').hidden=!audioFailed;
}
scrub(position,()=>{previewing=true;},showTime,t=>{
  previewing=false;
  if (!position.disabled) audio.currentTime=t;
  updateAudio();
},()=>{previewing=false;updateAudio();});
audio.ontimeupdate=()=>{if(!previewing) showTime(audio.currentTime);};
audio.onerror=()=>{audioFailed=true;updateAudio();};
for(const event of ['durationchange','pause','playing','waiting','ended','canplay']){
  audio.addEventListener(event,updateAudio);
}
audio.onplay=()=>{Lab.stopSpeech();if(running)seek(at);updateAudio();};
$('listen').onclick=async()=>{
  if (audioFailed){audioFailed=false;audio.load();}
  if (!audio.paused){audio.pause();return;}
  try { await audio.play(); }
  catch (err){if(err.name!=='AbortError') audioFailed=true;}
  updateAudio();
};

const questions=[];
function question(q,options,answer,explain){questions.push({q,options,answer,explain});}
question(pair('Who wrote the biography that includes this scene?','写下这段棚屋故事的传记作者是谁？'),
 [pair('Marie, recalling her work','回忆工作的玛丽'),pair('Ève, writing about her mother','为母亲写传的艾芙'),pair('Gao Li, reading the text','朗读课文的高莉')],1,
 pair('Ève Curie wrote about Marie. In the biography, Ève quotes Marie’s recollection of the work.','艾芙·居里为玛丽写传。她在传记里引用了玛丽对工作的回忆。'));
question(pair('Marie writes about 20 kilograms. Who does “I” refer to there?','写到每次处理二十公斤材料时，“我”指谁？'),
 [pair('Pierre Curie','比埃尔·居里'),pair('Ève Curie','艾芙·居里'),pair('Marie Curie','玛丽·居里')],2,
 pair('The introduction tells us Marie wrote these words. She describes her own work in the first person.','提示语说明这是玛丽写下的回忆。她用第一人称写自己做过的事。'));
question(pair('Which line reports the wish in someone else’s words?','哪一句用转述的方式交代了愿望？'),
 [pair('Pierre hoped radium would have a beautiful color.','比埃尔盼着镭有美丽的颜色。'),pair('Pierre said, “I hope it has a very beautiful color.”','比埃尔说：“我希望它有很美丽的颜色。”'),pair('The containers glowed faintly.','玻璃器皿泛着微光。')],0,
 pair('A retelling gives the idea in the teller’s words. Here Pierre’s name replaces “I.”','转述用讲述者自己的话保留原意。这里把“我”换成了人名。'));
question(pair('Marie repeats Pierre’s wish inside her question. Whose wish does the inner “I” express?','玛丽在问话中引用了比埃尔的愿望。单引号里的“我”指谁？'),
 [pair('Marie’s','玛丽'),pair('Pierre’s','比埃尔'),pair('Ève’s','艾芙')],1,
 pair('Marie asks the question. The inner quotation preserves the words of Pierre’s earlier reply.','外层问话是玛丽说的。里层引语保留了比埃尔先前回答时的原话。'));
question(pair('How does Ève compress years of work?','艾芙怎样把多年的劳动写得紧凑？'),
 [pair('She follows the key into the lock.','细写钥匙插入锁孔。'),pair('She describes a single chair.','描写一张椅子。'),pair('She moves from days to months to years.','从日写到月，再从月写到年。')],2,
 pair('The growing units of time summarize repeated work. The key and chair are details Ève uses to describe a single scene.','时间单位逐渐变大，概括反复的劳作。钥匙和椅子都是艾芙细写一个场景时用到的细节。'));
question(pair('Who compares Marie’s pose to the way she leaned over her sleeping child?','谁把玛丽此时的姿势和她看熟睡的孩子时作了比较？'),
 [pair('Ève in her narration','叙述故事的艾芙'),pair('Marie in her written memory','写回忆的玛丽'),pair('Pierre in his reply','回答问题的比埃尔')],0,
 pair('The dialogue has ended. Ève links the two moments by describing how Marie leans forward.','对话的引号已经收住了。艾芙用前倾的姿势，把两个时刻连在一起。'));
question(pair('Which reading of the final gesture stays closest to the evidence?','怎样理解结尾的抚发动作最有根据？'),
 [pair('Pierre wanted Marie to go home immediately.','比埃尔想让玛丽立刻回家。'),pair('The gentle touch suggests affection.','轻轻抚发，让人感到关爱。'),pair('Marie wrote down every detail that evening.','玛丽当晚写下了每个细节。')],1,
 pair('The gesture supports a careful inference about tenderness. It cannot tell us a private plan or a writing date.','从动作的轻柔可以推想两人的温情。至于具体打算和记录时间，还得另找证据。'));
question(pair('Which pair of details best supports the idea that hard work and joy can coexist?','哪组细节最能说明艰辛和快乐可以同时存在？'),
 [pair('The date of the photo and the shape of the window','照片的年份和窗户的形状'),pair('The key and the sound of the door','钥匙和门的响声'),pair('Marie’s exhaustion and the couple’s eager return to see the glow','玛丽的疲惫和两人迫不及待回去看微光的情景')],2,
 pair('Marie tells us how tired she felt. Ève shows what drew the couple back that evening.','玛丽写出工作的辛苦。艾芙写出那一晚吸引两人回到棚屋的微光。'));

const allText=()=>{
  const lang=Lab.lang;
  const rows=pool.map(t=>Lab.L(t));
  const ui=Lab.UI;
  rows.push(...[ui.right,ui.nextQ,ui.again].map(Lab.L));
  for (const q of questions) rows.push(Lab.L(ui.wrong)+Lab.L(q.options[q.answer]));
  for (const v of voices){
    const intro=Lab.L(v.intro), words=Lab.L(v.words);
    rows.push(intro+'“'+words+'”',intro+words);
  }
  records.forEach((r,i)=>details.forEach((d,j)=>rows.push(join(r,d,readings[i][j]))));
  document.querySelectorAll('header.hero [data-zh],main [data-zh]').forEach(el=>rows.push(el.dataset[lang]));
  rows.push([...$('echoLine').children].map(s=>s.dataset[lang]).join(''),'“'+Lab.L(voices[1].words)+'”');
  const keys=rows.filter(Boolean).flatMap(t=>[t,t.replace(/[↗✅❌▶↺]/gu,' ')]).map(Lab.speechNorm);
  return [...new Set(keys)].map(t=>[t,lang]);
};
Lab.readAll(allText);
if (window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(()=>questions.flatMap(q=>[q.q,...q.options,q.explain].map(t=>[Lab.L(t),Lab.lang])));
}
Lab.onLang(()=>{
  if(!Lab.topic) document.title=$('shed').querySelector('h1').textContent+' · '+Lab.L(Lab.UI.home);
  renderScene();renderDesk();showEcho();build();archive();schedule();
});
Lab.quiz($('quiz'),questions,{count:questions.length});
const quiz=$('quiz'), prompt=quiz.querySelector('.qtext');
prompt.tabIndex=-1;
quiz.querySelector('.feedback').setAttribute('role','status');
quiz.querySelector('.explain').setAttribute('aria-live','polite');
quiz.addEventListener('click',e=>{
  if(e.target.closest('.qnext')) prompt.focus();
  else if(e.target.closest('.opt')) quiz.querySelector('.qnext').focus({preventScroll:true});
});
})();
