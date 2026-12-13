(() => {
'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const clips=new Map();
function remember(text,lang){
  if(text) clips.set(lang+'|'+text,[text,lang]);
}
function t(en,zh){ remember(en,'en'); remember(zh,'zh'); return {en,zh}; }
const L=Lab.L;
const put=(node,pair)=>{node.textContent=L(pair);};
const press=(button,on)=>button.setAttribute('aria-pressed',String(on));
const authors=[t('Zhu Ziqing · Spring','朱自清《春》'),t('Lao She · Winter in Jinan','老舍《济南的冬天》')];
const works=['春','济南的冬天'];
const springTitle=t('Spring','《春》'),winterTitle=t('Winter in Jinan','《济南的冬天》');
const frames=[
  {
    label:t('Grass','小草'), cue:t('out of the soil','从土里'), angle:23,
    line:t('The grass quietly pushes up out of the soil.','小草偷偷地从土里钻出来'),
    caption:t('A new green blade fills the frame. A drop shines on its edge.','一片新绿占满画面，叶边亮着一滴水。'),
    note:t('“Out of the soil” tells readers to look down at the ground. “Quietly” translates 偷偷地 and “pushes” shows the force of 钻. The artist added the dew.','“从土里”提示读者往地面看。quietly 译的是“偷偷地”，pushes 写出了“钻”的劲头。露珠是画里添的。')
  },
  {
    label:t('Blossoms','繁花'), cue:t('Peach, apricot and pear trees','桃树、杏树、梨树'), angle:0,
    line:t('Peach, apricot and pear trees … all burst into bloom to join the rush.','桃树、杏树、梨树……都开满了花赶趟儿'),
    caption:t('Clusters of pink blossoms reach across the frame on dark branches.','深色枝条横斜，挤满了粉白的花。'),
    note:t('The tree names lift our eyes to the branches. “Join the rush” makes trees sound eager. Giving trees human feelings is personification. The dots mark skipped words.','三个树名把视线引向枝头。“赶趟儿”译作 join the rush。树也像人一样争着赴约，这叫拟人。省略号是节选时加的。')
  },
  {
    label:t('Kites','风筝'), cue:t('sky','天上'), angle:-23,
    line:t('In the sky, more and more kites appear.','天上风筝渐渐多了'),
    caption:t('A red swallow kite leads the eye above the branches.','红色的燕子风筝引人抬头，目光越过了枝头。'),
    note:t('Both versions put the sky first. We look up before we see a kite. “More and more” shows the change over time.','“天上”放在句首。先让人抬头，再写风筝。英译也把 in the sky 放在前面。more and more 写出逐渐增多的过程。')
  },
  {
    label:t('Pines','矮松'), cue:t('little pines','矮松'), angle:0,
    line:t('Look, the little pines on the hills seem even darker green.','看吧，山上的矮松越发的青黑'),
    caption:t('Blue-green pines stand against white snow on the hills.','白雪衬得山上的矮松更显青黑。'),
    note:t('“Look” asks readers to notice the little pines. They look darker against the white snow. “Even darker” keeps the comparison in 越发.','“看吧”招呼读者看矮松。白雪一衬，松色更深。英译用 even darker，保留“越发”的比较意味。')
  },
  {
    label:t('Hilltops','山尖'), cue:t('hilltops','山尖'), angle:-23,
    line:t('The hilltops are all white, edging the blue sky with silver.','山尖全白了，给蓝天镶上一道银边'),
    caption:t('A narrow white rim separates the ridge from the blue sky.','山脊与蓝天相接，一线白雪像银边。'),
    note:t('Look past one pine to the whole skyline. Calling the snow a silver border is a metaphor. “Edging” translates 镶. Here the snow forms a white border along the blue sky.','从一棵松树看到整道山脊。把积雪比作银边，这叫比喻。edging 用来译“镶”，这里指雪在蓝天边上形成一道白边。')
  },
  {
    label:t('Slope','山坡'), cue:t('slope','山坡上'), angle:23,
    line:t('The snow lies a little thicker in places on the slope.','山坡上有的地方雪厚点儿'),
    caption:t('Curving bands of snow and straw-colored grass cross the hillside.','山坡上，白雪与暗黄的草交错成带。'),
    note:t('Our eyes drop from the ridge. “In places” hints at a pattern. The next part of the sentence shows grass peeking through elsewhere.','视线从山尖落到山坡。“有的地方”译作 in places。接着读下去，别处还露着草色。白雪和黄草相间，像衣服上的花纹。')
  }
];
const voice=[
  {line:frames[3].line, title:t('Lao She · Original excerpt','老舍 · 原文节选'),
    button:t('Omit “Look”','去掉“看吧”'),
    note:t('Lao She starts with “Look” to invite the reader to look at the little pines.','老舍先说“看吧”，招呼读者一起看矮松。')},
  {line:t('The little pines on the hills seem even darker green.','山上的矮松越发的青黑'),
    title:t('Edited for comparison','改写对照'),button:t('Restore “Look”','放回“看吧”'),
    note:t('The edited sentence starts by describing the little pines and leaves out the invitation to look.','改写后，句子开头就描写矮松，省去了招呼读者的“看吧”。')}
];
const discoveries=[
  t('Start below the shore. The upside-down towers make a second skyline in the water.','先看岸线下方。楼房倒过来了，水里又有一道天际线。'),
  t('Lift your gaze to the buildings. A faint blue ridge runs behind them.','抬眼看岸上的楼房。楼后有一条淡蓝色的山脊。'),
  t('Look higher to see thin willow twigs hanging against the open sky.','再往上看，几根细柳枝垂下来，背后是天空。'),
  t('Follow one tower down to its reflection. Reverse that path. Your feet can stay still both ways.','从一座楼看到它的倒影，再倒过来看一遍。两次都不用挪脚。')
];
const suggestions=[
  t('“Out of the soil” gives both a starting place and a direction. “On the ground” loses the emergence.','可译为 “out of the soil”。既有起点，也有方向。若只写 “on the ground”，就看不出钻出的过程。'),
  t('“Hilltops” directs the eye to an edge. “Hills” alone includes everything down to the foot.','可译为 “hilltops”。它把视线引向山的顶端。单用 “hills” 会把山脚也包括进来。'),
  t('“Slowly lift your gaze” invites a listener to look up. “The sky is clear” drops that invitation.','可译为 “Slowly lift your gaze.” 这样既保留速度，也请人一起看。只译成 “The sky is clear.” 就少了招呼。')
];
const ui={
  down:t('Look down','向下看'),level:t('Look ahead','向前看'),up:t('Look up','向上看'),
  unavailable:t('Audio unavailable. Try reading the line aloud.','暂时无法播放。试着自己读一遍。'),
  speaking:t('Playing…','正在朗读……'),
  pause:t('Pause','暂停'), play:t('Play','播放'), resume:t('Resume','继续'),
  pin:t('Pin words','收藏画中词'), unpin:t('Unpin words','取消收藏'),
  selected:t('Pinned','已收藏'), available:t('Unpinned','未收藏'),
  done:t('Both sets complete. Trace a change with your finger.','两篇都已收藏至少两幅。用手指画出一次视线的变化。'),
  collecting:t('Pinned views','已收藏的画面'), more:t('Compare a translation','对照译法'), less:t('Hide comparison','收起对照'),
  photo:t('Towers reflected in Daming Lake, hills in the distance and willow twigs overhead.','大明湖中映着楼影，楼后是远山，上方垂下柳枝。'),
  std:t('Chinese language arts · Grade 7, Book 1, Unit 1　 /　 Georgia 7.T.SS.2','统编语文七年级上册第一单元　 /　 美国佐治亚州 7.T.SS.2')
};
const quiz=[];
function add(q,answer,b,c,explain){quiz.push({q,options:[answer,b,c],answer:0,explain});}
add(t('What brings us closest to the ground in Spring?','《春》中哪一处最让人感到贴近地面？'),
    t('Grass pushing out of the soil','小草从土里钻出来'),t('More kites appearing','风筝渐渐多了'),t('The rush of blossoms','树木抢着开花'),
    t('“Soil” tells readers where the grass emerges and directs their attention to the ground.','“土里”点明小草冒出的地方，让读者留意地面。'));
add(t('What does 钻 suggest as the grass emerges in Spring?','《春》写小草从土里“钻”出来，让人感受到什么？'),
    t('A blade working its way out','小草使劲往外长'),t('The reader digging a hole','读者动手挖坑'),t('The writer walking uphill','作者走上山坡'),
    t('Grass is the subject of the verb. The effort belongs to the plant.','“钻”的主语是小草。这个动词写出了小草的生长劲头。'));
add(t('Which sequence follows the selected spring details in the essay?','按《春》原文顺序，这三处景物怎样排列？'),
    t('Grass, blossoms, kites','小草、繁花、风筝'),t('Kites, grass, blossoms','风筝、小草、繁花'),t('Blossoms, grass, kites','繁花、小草、风筝'),
    t('Our selected details take us from soil to branches and then sky. Other scenes come between them.','所选片段从地面写到枝头，再到天空。原文中间还穿插了其他景物。'));
add(t('What can we infer from the shift from pines to hilltops?','从矮松写到山尖，能推断出什么？'),
    t('Attention turns to the skyline.','注意力转向山与天的交界。'),t('The narrator reached the summit.','叙述者登上了山顶。'),t('The snow stopped falling.','雪已经停了。'),
    t('The silver edge follows the ridge. It tells us where to look. It gives no walking route.','银边沿着山脊展开。它指明了看的方向，没交代人的行走路线。'));
add(t('Which translation keeps the invitation in 看吧?','哪种译法保留了“看吧”的招呼意味？'),
    t('Look, the pines are darker.','Look, the pines are darker.（看吧，松色更深了。）'),t('I saw darker pines.','I saw darker pines.（我看见了颜色更深的松树。）'),t('The pines are dark.','The pines are dark.（松色很深。）'),
    t('“Look” asks the listener to look too. “I saw” tells the listener what the speaker saw.','“Look”请听者一起看。“I saw”说的是自己看见了什么。'));
add(t('What does Lao She compare the snow on the hilltops to?','老舍把山尖上的雪比作什么？'),
    t('The snow looks like a narrow border along the sky.','雪像给天空镶上的细边。'),t('It measures snow depth.','它量出了积雪深度。'),t('It fills the entire sky with snow.','它让天空布满了雪。'),
    t('The image selects the narrow meeting place of white hill and blue sky.','比喻让人留意雪白的山尖与蓝天相接的那一道细线。'));
add(t('What do the words “slowly lift your gaze” preserve?','“Slowly lift your gaze”留住了原句的什么特点？'),
    t('A pace, a direction and an invitation','速度、方向和邀请'),t('A walk and its exact length','路程与准确距离'),t('The time of day','一天中的具体时刻'),
    t('“Slowly” tells us how fast to look up. “Lift” gives the direction. The speaker is asking us to look too.','“Slowly”写速度，“lift”指向上。说话人还在请我们一起看。'));
add(t('Which line gives the strongest evidence of a change in the observer’s location?','哪一句最能说明观察者换了位置？'),
    t('I crossed the bridge and stopped beside a willow.','我过了桥，在柳树旁停下。'),t('Beyond the willow, a bridge came into view.','柳树后面现出一座桥。'),t('Look up at the willow tips.','抬头看看柳梢吧。'),
    t('Crossing the bridge describes travel. The other two views could come from one spot.','“过了桥”写明人走过一段路。另两句的景物都可以在原地看到。'));

Lab.ready(()=>{
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  const art=$('#painting'), range=$('#gaze'), stops=all('#stops button');
  const pins=new Set();
  const pictures=frames.map((f,i)=>{
    const b=document.createElement('button'), c=document.createElement('canvas');
    c.width=360;c.height=198;c.setAttribute('aria-hidden','true');
    const check=document.createElement('i');
    check.textContent='✓';check.setAttribute('aria-hidden','true');
    b.append(c,document.createElement('span'),check);$('#album').append(b);
    SeasonScrolls.show(c,Math.floor(i/3),i%3);
    b.onclick=()=>{
      change(Math.floor(i/3),i%3);
      stops[i%3].focus({preventScroll:true});
      $('#view').scrollIntoView({behavior:motion.matches?'instant':'smooth',block:'start'});
    };
    return b;
  });
  SeasonScrolls.show($('#snow'),1,0);
  const thumbNames=frames.map((f,i)=>[ui.available,ui.selected].map(status=>t(
    [authors[Math.floor(i/3)].en,f.label.en,f.cue.en,status.en].join(' · '),
    [authors[Math.floor(i/3)].zh,f.label.zh,f.cue.zh,status.zh].join(' · '))));
  art.width=1200;art.height=660;
  let book=0, step=0, position=0, elapsed=0, breeze=0;
  let playing=!motion.matches, visible=true, raf=0, last=null, drag=null;
  const index=()=>book*3+step;
  let audioToken=0, audioTimeout;
  function silence(){
    audioToken++;
    clearTimeout(audioTimeout);
    Lab.stopSpeech();
    all('.audioStatus').forEach(p=>p.textContent='');
  }
  function hear(line,lang,status){
    silence();
    const token=audioToken, message=$(status);
    put(message,ui.speaking);
    function end(ok){
      if(token!==audioToken)return;
      clearTimeout(audioTimeout);
      message.textContent=ok?'':L(ui.unavailable);
    }
    // The shared player may have to wait for the recording manifest first.
    audioTimeout=setTimeout(()=>end(false),window.speechSynthesis?Math.max(45000,line.length*400):12000);
    try{
      if(!Lab.speak(line,{lang,onend:end}))end(false);
    }catch{end(false);}
  }
  function highlight(el,str,part){
    const i=str.indexOf(part);
    const mark=document.createElement('mark');
    mark.textContent=part;
    const tail=str.slice(i+part.length);
    const comma=tail.indexOf('，');
    if(el.id==='quote'&&comma>=0){
      // Keep the short clause after the comma together on a narrow page.
      const clause=document.createElement('span');
      clause.className='clause';
      clause.textContent=tail.slice(comma+1);
      el.replaceChildren(str.slice(0,i),mark,tail.slice(0,comma+1),clause);
    }else el.replaceChildren(str.slice(0,i),mark,tail);
  }
  function renderPins(){
    press($('#pin'),pins.has(index()));
    put($('#pin'),pins.has(index())?ui.unpin:ui.pin);
    const counts=[0,0];
    pictures.forEach((b,i)=>{
      const pinned=pins.has(i);
      if(pinned) counts[Math.floor(i/3)]++;
      b.setAttribute('aria-current',String(i===index()));
      b.setAttribute('aria-label',L(thumbNames[i][+pinned]));
      b.querySelector('i').hidden=!pinned;
      b.classList.toggle('saved',pinned);
      put(b.querySelector('span'),pinned?frames[i].cue:frames[i].label);
    });
    const complete=counts.every(v=>v>=2);
    const status=complete?ui.done:ui.collecting;
    if($('#pinStatus').textContent!==L(status))put($('#pinStatus'),status);
    $('#star').hidden=!complete;
    const totals=counts.map((n,i)=>L(i?winterTitle:springTitle)+' '+n+'/3').join('  ·  ');
    if($('#totals').textContent!==totals)$('#totals').textContent=totals;
  }
  const holds=[0,4200,9700], finish=14500, pan=1100;
  function labelPlay(){
    put($('#play'),playing?ui.pause:elapsed>0&&position<2?ui.resume:ui.play);
    $('#lines').setAttribute('aria-live',playing||drag?'off':'polite');
  }
  function render(){
    const f=frames[index()];
    press($('#spring'),!book);press($('#winter'),!!book);
    stops.forEach((b,i)=>{put(b,frames[book*3+i].label);press(b,i===step);});
    range.setAttribute('aria-valuetext',L(f.label));
    put($('#direction'),f.angle>0?ui.down:f.angle<0?ui.up:ui.level);
    put($('#author'),authors[book]);$('#index').textContent=(step+1)+' / 3';
    $('#quote').dataset.work=works[book];
    highlight($('#quote'),f.line.zh,f.cue.zh);
    highlight($('#translation'),f.line.en,f.cue.en);
    put($('#note'),f.note);art.setAttribute('aria-label',L(f.caption));
    renderPins();labelPlay();
  }
  // One continuous position drives the crop, the eye and the slider.
  // Change the reading only as the next view becomes the nearer one.
  function paint(){
    const nearest=Math.round(position);
    if(step!==nearest){step=nearest;render();}
    const a=Math.floor(position), z=Math.ceil(position);
    const angle=frames[book*3+a].angle*(1-position+a)+frames[book*3+z].angle*(position-a);
    $('#ray').style.transform='rotate('+angle+'deg)';
    range.value=position;
    SeasonScrolls.show(art,book,position,breeze,!motion.matches);
  }
  function schedule(){
    if(visible&&!document.hidden&&playing&&!raf)raf=requestAnimationFrame(tick);
  }
  function tick(now){
    raf=0;
    if(!playing||!visible||document.hidden)return;
    if($('.paper .lab-hreading')){stop();return;}
    const dt=last===null?0:Math.min(70,now-last);
    last=now;
    elapsed=Math.min(finish,elapsed+dt);breeze+=dt/1000;
    const current=elapsed>=holds[2]?2:elapsed>=holds[1]?1:0;
    const remaining=(holds[current+1]??Infinity)-elapsed;
    position=current;
    if(!motion.matches&&remaining<pan)position+=(1+Math.cos(Math.PI*remaining/pan))/2;
    if(!motion.matches||step!==current)paint();
    if(elapsed===finish)stop();else schedule();
  }
  function stop(){
    playing=false;last=null;
    if(raf)cancelAnimationFrame(raf);
    raf=0;labelPlay();
  }
  function change(next,i,auto=false){
    silence();stop();drag=null;
    book=next;step=position=i;elapsed=holds[i];breeze=0;
    playing=auto;
    render();paint();schedule();
  }
  $('#spring').onclick=()=>change(0,0);
  $('#winter').onclick=()=>change(1,0);
  stops.forEach((b,i)=>b.onclick=()=>change(book,i));
  // Use our own pointer capture so a cancelled native slider drag cannot
  // write another input value after Escape. Vertical swipes still scroll.
  function scrub(e){
    if(!drag||drag.id!==e.pointerId)return;
    const {rect,origin,initial,slider}=drag;
    const x=slider?(e.clientX-rect.left-10)/(rect.width-20)*2:
      initial+(e.clientX-origin)/rect.width*2.6;
    position=Math.max(0,Math.min(2,x));
    paint();
  }
  function cancel(e){
    if(!drag||(e?.pointerId!=null&&drag.id!==e.pointerId))return;
    position=drag.initial;playing=drag.playing;drag=null;
    paint();labelPlay();schedule();
  }
  for(const control of [art,range]){
    control.onpointerdown=e=>{
      if(drag||e.button!==0||e.isPrimary===false)return;
      e.preventDefault();
      const slider=control===range;
      if(slider)range.focus({preventScroll:true});
      // Some WebViews cannot capture on a range thumb. Document listeners
      // still finish or cancel the gesture in that case.
      try{control.setPointerCapture(e.pointerId);}catch{}
      drag={id:e.pointerId,playing,initial:position,rect:control.getBoundingClientRect(),origin:e.clientX,slider};
      silence();stop();scrub(e);
    };
    control.onlostpointercapture=cancel;
  }
  document.addEventListener('pointermove',scrub,true);
  document.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    scrub(e);
    drag=null;position=step;elapsed=holds[step];
    paint();labelPlay();
  },true);
  document.addEventListener('pointercancel',cancel,true);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cancel();});
  window.addEventListener('blur',cancel);
  range.oninput=()=>{
    if(drag)return;
    const difference=+range.value-position;
    // Assistive technologies can increment a range by a single native step.
    const next=Math.abs(difference)<.02?step+Math.sign(difference):Math.round(+range.value);
    change(book,Math.max(0,Math.min(2,next)));
  };
  range.onkeydown=e=>{
    const target={ArrowRight:step+1,ArrowUp:step+1,ArrowLeft:step-1,ArrowDown:step-1,
      PageUp:step+1,PageDown:step-1,Home:0,End:2}[e.key];
    if(target===undefined)return;
    e.preventDefault();change(book,Math.min(2,Math.max(0,target)));
  };
  $('#play').onclick=()=>{
    if(playing)stop();
    else if(elapsed===finish||position===2)change(book,0,true);
    else {silence();playing=true;last=null;labelPlay();schedule();}
  };
  $('#replay').onclick=()=>change(book,0,true);
  $('#pin').onclick=()=>{
    stop();
    if(pins.has(index()))pins.delete(index());else pins.add(index());
    renderPins();
  };
  $('#reset').onclick=()=>{pins.clear();change(0,0);};
  $('#read').onclick=()=>{stop();hear(frames[index()].line.zh,'zh','#voiceStatus');};
  $('#readEn').onclick=()=>{stop();hear(frames[index()].line.en,'en','#voiceStatus');};
  motion.addEventListener('change',()=>{cancel();stop();position=step;elapsed=holds[step];paint();});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel();last=null;schedule();});
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;last=null;schedule();
  }).observe(art);

  let edit=0, focus=3, cue=2, expanded=false;
  const drafts=['','',''];
  function renderReading(){
    const variant=voice[edit];
    if(edit){delete $('#spoken').dataset.readStyle;delete $('#spoken').dataset.work;}
    else {$('#spoken').dataset.readStyle='prose';$('#spoken').dataset.work=works[1];}
    put($('#version'),variant.title);put($('#invite'),variant.button);
    if(edit){
      $('#spoken').textContent=variant.line.zh;$('#english').textContent=variant.line.en;
    }else{
      highlight($('#spoken'),variant.line.zh,'看吧');highlight($('#english'),variant.line.en,'Look');
    }
    put($('#compare'),variant.note);$('#snow').setAttribute('aria-label',L(frames[3].caption));
  }
  $('#invite').onclick=()=>{silence();edit=1-edit;renderReading();};
  $('#listen').onclick=()=>hear(voice[edit].line.zh,'zh','#compareStatus');
  $('#listenEn').onclick=()=>hear(voice[edit].line.en,'en','#compareStatus');
  function renderLake(){
    all('#bands button').forEach((b,i)=>press(b,i===focus));
    $('#band').hidden=focus===3;
    $('#band').style.top=[52,30,2,52][focus]+'%';
    put($('#discovery'),discoveries[focus]);
    $('#lake img').alt=L(ui.photo);
  }
  all('#bands button').forEach((b,i)=>b.onclick=()=>{focus=i;renderLake();});
  const photo=$('#lake img');
  $('#lake').onclick=e=>{
    const r=photo.getBoundingClientRect(), y=(e.clientY-r.top)/r.height;
    const band=y>.52?0:y>.37?1:2;
    focus=focus===band?3:band;renderLake();
  };
  photo.onerror=()=>{
    $('#lake').hidden=$('#bands').hidden=$('#lakeHint').hidden=true;
    $('#missing').hidden=false;focus=3;renderLake();
  };
  if(photo.complete&&!photo.naturalWidth)photo.onerror();
  const input=$('#draft');
  function renderDraft(){
    all('#cues button').forEach((b,i)=>press(b,i===cue));
    if(input.value!==drafts[cue])input.value=drafts[cue];
    $('#speakDraft').disabled=!input.value.trim();
    $('#suggestion').hidden=!expanded;put($('#suggestion'),suggestions[cue]);
    put($('#model'),expanded?ui.less:ui.more);
    $('#model').setAttribute('aria-expanded',String(expanded));
  }
  all('#cues button').forEach((b,i)=>b.onclick=()=>{silence();cue=i;expanded=false;renderDraft();});
  input.oninput=()=>{if($('#draftStatus').textContent)silence();drafts[cue]=input.value;$('#speakDraft').disabled=!input.value.trim();};
  $('#model').onclick=()=>{expanded=!expanded;renderDraft();};
  $('#speakDraft').onclick=()=>hear(input.value,'en','#draftStatus');

  // Register the fixed copy, all the changing passages and the whole shuffled bank.
  // The live pin counts and a learner's own writing never enter the clip pool.
  all('main [data-zh],header.hero [data-zh]').forEach(n=>t(n.dataset.en??n.textContent,n.dataset.zh));
  all('#river,#riverEn,#cues [lang]').forEach(n=>remember(n.textContent,n.lang));
  all('#cues button').forEach(b=>{
    const hint=b.lastElementChild, phrase=b.firstElementChild.textContent;
    t(phrase+' '+(hint.dataset.en??hint.textContent),phrase+hint.dataset.zh);
  });
  all('main [data-nav]').forEach(n=>t(n.dataset.nav,n.dataset.navZh));
  frames.forEach((f,i)=>clips.get('zh|'+f.line.zh).push({style:'prose',work:works[Math.floor(i/3)]}));
  clips.get('zh|'+$('#river').textContent).push({style:'prose',work:works[1]});
  remember('CC BY-SA 3.0','en');
  for(const lang of ['en','zh']){
    const caption=$('figcaption').cloneNode(true);
    caption.querySelectorAll('[data-zh]').forEach(n=>n.textContent=n.dataset[lang]??n.textContent);
    caption.querySelector('br').replaceWith(' ');
    remember(caption.textContent.trim().replace(/\s+/g,' '),lang);
    for(const key of ['right','nextQ','again'])remember(Lab.UI[key][lang],lang);
    quiz.forEach(q=>remember(Lab.UI.wrong[lang]+q.options[q.answer][lang],lang));
  }
  if(window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool([...clips.values()]);
  else Lab.readAll(()=>[...clips.values()].filter(r=>r[1]===Lab.lang));
  Lab.quiz($('#quiz'),quiz,{count:8});
  $('#quiz .feedback').setAttribute('role','status');
  $('#quiz .explain').setAttribute('aria-live','polite');
  $('#quiz .qtext').tabIndex=-1;
  $('#quiz').addEventListener('click',e=>{if(!e.detail&&e.target.closest('.qnext'))$('#quiz .qtext').focus();});
  // The adjacent catalog entries may still be placeholders during the batch rollout.
  all('.lab-footer .pn a').forEach(a=>{
    const slug=a.getAttribute('href').split('.html')[0];
    if(Lab.subject?.topics.some(item=>item.id===slug&&item.soon))a.remove();
  });
  Lab.onLang(()=>{
    cancel();silence();
    put($('.lab-footer>p'),ui.std);
    render();renderLake();renderReading();renderDraft();
  });
  paint();schedule();
});
})();
