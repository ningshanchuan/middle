(() => {
'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const pair = (en,zh) => ({en,zh});
const put = (id,t) => {
  const el=$(id), text=Lab.L(t);
  // Avoid repeating a live announcement when only the picture changes.
  if(el.textContent!==text) el.textContent=text;
};
const pressed = (b,value) => b.setAttribute('aria-pressed',String(value));
const label = (el,t) => el.setAttribute('aria-label',Lab.L(t));
const scenes = [
  [pair('Window','挡在窗前'), pair('She blocks his view','视线被挡住了'),
   pair('Mother steps between her son and the falling leaves. She invites him to see the flowers.','母亲走到儿子和落叶之间，约他去看花。')],
  [pair('Up again','又站起'), pair('He agrees to go tomorrow','儿子答应明天去'),
   pair('Delighted, she sits down and stands up again. She wants to get ready right away.','母亲高兴得坐下又站起。她想赶紧准备。')],
  [pair('Beside him','坐身边'),pair('She sits beside him','母亲坐到儿子身边'),
   pair('She laughs and mentions his favorite childhood treat, a sweet pea cake called wandouhuang. One memory leads to another.','母亲笑着说起他小时候爱吃的豌豆黄儿。往事一件连着一件。')],
  [pair('Blossoms','杨树花'),pair('Back to childhood','说回小时候'),
   pair('He used to call the poplar blossoms caterpillars. She keeps talking.','他小时候偏把杨树花叫作毛毛虫。母亲还在往下说。')],
  [pair('Running','跑着'),pair('The child runs','小时候的他跑了起来'),
   pair('Mother describes how he used to run. Mother is still seated beside her son.','母亲说起儿子小时候跑起来的样子。说话的母亲还坐在儿子身边。')],
  [pair('Silence','忽然停'),pair('She breaks off','她忽然不说了'),
   pair('She gets as far as stamping the blossoms flat. The leaves keep moving.','母亲说到一脚踩扁一朵杨树花，声音停了。窗外的树叶还在落。')],
  [pair('Exit','悄悄走'),pair('The window comes back into view','窗户又露出来了'),
   pair('She leaves quietly. Earlier, she slipped away and returned when he grew calm.','母亲悄悄出去了。前文她也曾悄悄离开，等儿子平静了再回来。')]
];
const stops = [
  [pair('Trial stop · Before either movement','试读 · 两个动作都没说到'),
   pair('Her hand goes down after “caterpillars.” This reading ends with the comparison to caterpillars.','说完“毛毛虫”，手就放下了。这种读法停在杨树花像毛毛虫的比喻上。'),
   pair('An early stop keeps the joke in focus. We miss both verbs the son will single out.','提前停在比喻后，趣味更突出。儿子后来点出的两个动词都还没出现。'),
   pair('My mark comes after “caterpillars.”','我的标记在“毛毛虫”后。')],
  [pair('Trial stop · One movement','试读 · 只说到一个动作'),
   pair('The hand drops after “ran along.” We picture the child running before his foot lands.','刚说到“跑着”，手就落下。孩子跑起来了，脚还没有踩下去。'),
   pair('“Ran” now stands out. In the essay the comma gives her room for one more action.','这样停，“跑”就很突出。原文这里用逗号，后面还跟着一个动作。'),
   pair('My mark comes after “ran along.”','我的标记在“跑着”后。')],
  [scenes[5][1],scenes[5][2],
   pair('Original stop · Mother says both “run” and “stamp” before the ellipsis, where she breaks off.','原文停处 · 母亲说完“跑”和“踩”，在省略号处停下。'),
   pair('My mark comes after “stamped one flat,” where Mother stops.','我的标记在“一个”后，正是母亲停下的地方。')]
];
const layers = [
  [pair('A familiar movement','一个熟悉的动作'),pair('Earlier she quietly left and quietly returned. “Once again” makes another return feel possible.','前文母亲曾悄悄出去，又悄悄回来。读到“又”，我们很容易等她再进门。')],
  [pair('Two times on one page','一页里有两个时间'),pair('His sister told him later. He tells us early. By the time she plans the outing, we know that pain often kept her awake all night.','妹妹是后来才告诉他的，他却先讲给读者听。读到母亲安排出游时，我们已经知道她常常疼得整夜睡不着。')],
  [pair('A change of voice','换了一个声音'),pair('Mother’s speech ends at the dots. Her son supplies the comparison. It helps explain the stop.','省略号前是母亲的话。比较两人感受的是儿子。这句评说为停顿提供了线索。')],
  [pair('The return we expected','这次，她没有再进门'),pair('“Once again” points to a habit. The next paragraph breaks that pattern. She will never come home again.','“又”让人想起往常。下一段却打破了这个期待。母亲再也没能回家。')]
];
const practice = [
  pair('Pause after “caterpillars.” Go straight to the son’s short sentence. The last thing listeners hear from Mother is the comparison to caterpillars. Both actions are missing.','读完“毛毛虫”停一拍，直接接儿子的短句。听众最后听到母亲说的是毛毛虫的比喻。两个动作都没读出来。'),
  pair('Stop just after “ran along.” Continue softly with her son’s narration. Listeners hear “run” from Mother at this pause.','读到“跑着”停一拍，轻声接儿子的叙述。这样停，听众只听到母亲说“跑”。'),
  pair('Read all three phrases in one flow. Wait one beat at the dots. Say the son’s short sentence softly. The change in pace makes the silence stand out.','像聊天一样，一口气读到“一个”。在省略号处停一拍，再轻声读儿子的短句。一长一短，节奏变了，停顿就更明显了。')
];
const petals = [
  pair('He calls the yellow flowers delicate. Let the word settle before moving to white.','他写黄色的菊花“淡雅”。把这个词轻轻读完，再读白色。'),
  pair('He calls the white flowers pure and noble. We hear his admiration as well as seeing the color.','白花是“高洁”的。作者写了颜色，还写出了自己的赞美。'),
  pair('The purplish red flowers are both fiery and deep. Try to bring out both qualities as you read.','紫红色的花“热烈而深沉”。试着把这两种感受都读出来。')
];
const ui = {
  freeze:pair('Pause scene','暂停分镜'),go:pair('Continue scene','继续播放分镜'),
  replay:pair('Replay from the window','从窗前重放'),
  read:pair('Hear it in Chinese','听中文试读'),stop:pair('Stop reading','停止试读'),
  beat:pair('One beat','停一拍'),score:pair('Choose where Mother stops','选择母亲停顿的位置'),
  still:pair('Pause leaves','暂停落叶'),wind:pair('Resume leaves','继续落叶'),
  prev:pair('Previous scene','上一幕'),next:pair('Next scene','下一幕'),
  sounding:pair('Reading to the mark','试读到标记处'),
  follow:pair('Follow the highlighted words up to the gold line. Watch her hand as the voice falls silent.','跟读亮起的词句，读到金线为止。留意声音停下时她的手势。'),
  silent:pair('No voice available. Read to the gold line and count one quiet beat.','暂时没有语音。默读到金线处，在心里数一拍。'),
  add:pair('Unfold next note','展开下一条'),again:pair('Fold all notes','合起全部批注'),
  zoom:pair('Zoom in ×2','放大至两倍'),wide:pair('Full view','看全景'),
  scene:pair('Scene sequence','场景顺序'),color:pair('Follow a flower color','选一种菊花颜色'),
  photo:pair('The White Pagoda across the water, framed by willow branches.','垂柳枝下，远处的白塔隔水可见。'),
  record:pair('Autumn Memories in Mandarin, read by Chen Zhipeng','陈智鹏朗读《秋天的怀念》'),
  links:pair('Continue reading','继续阅读'),
  failed:pair('This player can’t play the recording. Try the file link or read the lines above.','播放器暂时无法播放。可以单独打开录音，或按上面的标记试读。'),
  photoFail:pair('Beihai Park, Beijing · Photo unavailable','北京北海公园 · 照片暂时无法显示')
};
const phrases = all('#marks button').map(b=>pair(b.lastElementChild.textContent,b.firstElementChild.textContent));
const reading = phrases.map((_,i)=>phrases.slice(0,i+1).map(p=>p.zh).join(''));
const beats = phrases.map((phrase,i)=>{
  const b=document.createElement('button');
  const text=document.createElement('span'), pause=document.createElement('span');
  text.className='pline'; pause.className='pauseTag';
  b.append(text,pause);
  b.onclick=()=>setMark(i);
  $('#beats').append(b);
  return b;
});
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const cnr = $('#cnr'), scrub = $('#scrub'), marks = all('#marks button');
const frames = scenes.map((_,i) => {
  const b = document.createElement('button');
  b.onclick = () => selectScene(i);
  $('#frames').append(b);
  return b;
});
let index=3, mark=2, trial=false, folded=0, flower=0, zoomed=false;
let timer=0, endAt=6, paused=false, started=false, speechId=0, sounding=false, silent=false;
let deadline=0, remaining=0, beforeDrag=null, cancelled=false;
const duration=[3100,2700,2900,2800,1550,3700];
const stage=$('#art');
function setPaused(value){
  paused=value;
  $('#theatre').classList.toggle('still',value);
  // CSS animation-play-state covers leaves and the rise, but not transitions.
  for(const a of stage.getAnimations({subtree:true})){
    if(a.transitionProperty && a.playState!=='finished'){
      if(value) a.pause();
      else if(a.playState==='paused') a.play();
    }
  }
}
function paint(){
  const stopHere = trial && mark<2;
  const frame = sounding ? (mark===0 ? 3 : 4) : stopHere ? 5 : index;
  const title = sounding ? ui.sounding : stopHere ? stops[mark][0] : scenes[index][1];
  const gesture = sounding ? ui.follow : stopHere ? stops[mark][1] : scenes[index][2];
  stage.dataset.frame = frame;
  stage.dataset.stop = mark;
  put('#frameTitle',title);
  put('#gesture',gesture);
  label($('#art'),gesture);
  $('#position').textContent = $('#counter').textContent = (index+1)+' / 7';
  scrub.value = index;
  scrub.setAttribute('aria-valuetext',(index+1)+' / 7 · '+Lab.L(sounding ? ui.sounding : stopHere ? stops[mark][0] : scenes[index][0]));
  frames.forEach((b,i)=>{b.textContent=Lab.L(scenes[i][0]);pressed(b,i===index);});
  marks.forEach((b,i)=>{
    pressed(b,mark===i);
    b.classList.toggle('spoken',index>=3 && i<=Math.min(index-3,2));
    b.classList.toggle('current',!sounding && index===i+3);
    pressed(beats[i],mark===i);
    beats[i].classList.toggle('skipped',i>mark);
    beats[i].lastChild.hidden=i!==mark;
  });
  put('#read',sounding ? ui.stop : ui.read);
  put('#effect',sounding ? ui.follow : silent ? ui.silent : stops[mark][2]);
  put('#myMark',stops[mark][3]);
  put('#practice',practice[mark]);
  $('#prev').disabled=index===0;
  $('#next').disabled=index===6;
  motionLabel();
}
function motionLabel(){
  const b=$('#motion');
  b.hidden=motion.matches && !timer;
  b.classList.toggle('resume',paused);
  label(b,timer ? (paused ? ui.go : ui.freeze) : (paused ? ui.wind : ui.still));
  b.title=b.getAttribute('aria-label');
}
function stop(){
  clearTimeout(timer); timer=0;
  ++speechId;
  if(sounding) Lab.stopSpeech();
  sounding=silent=false;
  if(paused) setPaused(false);
}
function setFrame(i){
  index=i; trial=false;
  mark=2;
  paint();
}
function selectScene(i){stop();setFrame(i);}
function setMark(i){
  stop();mark=i;index=i+3;trial=true;paint();
}
function advance(delay=duration[index]){
  if (index>=endAt) {timer=0;motionLabel();return;}
  deadline=performance.now()+delay;
  timer=setTimeout(()=>{
    if(paused) return;
    setFrame(index+1); advance();
  },delay);
  motionLabel();
}
function run(first,last){
  stop();endAt=last;setFrame(first);advance();
}
marks.forEach((b,i)=>b.onclick=()=>setMark(i));
$('#prev').onclick=()=>selectScene(Math.max(0,index-1));
$('#next').onclick=()=>selectScene(Math.min(6,index+1));
$('#original').onclick = ()=>setMark(2);
$('#motion').onclick = () => {
  setPaused(!paused);
  if (timer && paused) {
    remaining=Math.max(0,deadline-performance.now());
    clearTimeout(timer);
  } else if(timer) advance(remaining);
  motionLabel();
};
$('#replay').onclick = ()=>run(0,6);
$('#reset').onclick = ()=>motion.matches ? selectScene(5) : run(3,5);
scrub.onpointerdown = e => {
  if(beforeDrag || e.button!==0) return;
  cancelled=false;
  beforeDrag={id:e.pointerId,index,mark,trial,silent,paused,playing:!!timer,
    delay:paused ? remaining : Math.max(0,deadline-performance.now())};
  if(e.isTrusted && !scrub.hasPointerCapture(e.pointerId)) scrub.setPointerCapture(e.pointerId);
  clearTimeout(timer);
};
function cancelDrag(e){
  if(!beforeDrag || (e.pointerId!=null && e.pointerId!==beforeDrag.id)) return;
  const saved=beforeDrag;
  beforeDrag=null;cancelled=true;
  stop();
  ({index,mark,trial,silent}=saved);
  stage.classList.add('restoring');
  paint();
  // Settle the restored pose before freezing a previously paused scene.
  stage.getBoundingClientRect();
  stage.classList.remove('restoring');
  if(saved.playing) advance(saved.delay);
  if(saved.paused){
    clearTimeout(timer); remaining=saved.delay;
    setPaused(true);motionLabel();
  }
}
scrub.onpointercancel=scrub.onlostpointercapture=cancelDrag;
window.addEventListener('blur',cancelDrag);
scrub.onkeydown=e=>{
  if(e.key==='Escape') cancelDrag(e);
  else cancelled=false;
};
scrub.onpointerup=e=>{
  if(beforeDrag?.id!==e.pointerId) return;
  const saved=beforeDrag;
  beforeDrag=null;
  if(timer && !paused) advance(saved.delay);
};
scrub.oninput = ()=>{
  if(cancelled){scrub.value=index;return;}
  selectScene(Number(scrub.value));
};
$('#read').onclick = () => {
  if(sounding){stop();paint();return;}
  cnr.pause();setMark(mark);
  const token=speechId;
  sounding=true;paint();
  const finish=ok=>{
    if(token!==speechId || !sounding) return;
    sounding=false;silent=!ok;paint();
  };
  try {
    if (!Lab.speak(reading[mark],{lang:'zh',onend:finish})) finish(false);
    else Lab.whenSpoken(30000).then(()=>finish(false));
  }
  catch {finish(false);}
};
motion.addEventListener('change',()=>{
  if(motion.matches && timer) selectScene(index);
  else motionLabel();
});

function fold(n){
  folded=n;
  all('.insert').forEach((note,i)=>note.hidden=i>=n);
  $('#layers').textContent=n+' / 3';
  $('#back').disabled=$('#hide').disabled=!n;
  put('#unfold',n===3 ? ui.again : ui.add);
  put('#layerTitle',layers[n][0]);
  put('#layerNote',layers[n][1]);
}
$('#unfold').onclick=()=>fold((folded+1)%4);
$('#back').onclick=()=>fold(Math.max(0,folded-1));
$('#hide').onclick=()=>fold(0);
function color(i){
  flower=i;
  all('#colors button').forEach((b,k)=>pressed(b,i===k));
  all('.bloom').forEach((g,k)=>g.classList.toggle('picked',k===i));
  put('#petal',petals[i]);
}
all('#colors button').forEach((b,i)=>b.onclick=()=>color(i));
function photo(){
  $('#beihai').alt=Lab.L(ui.photo);
  $('#beihai').classList.toggle('closeup',zoomed);
  put('#zoom',zoomed?ui.wide:ui.zoom);
  if ($('#beihai').complete && !$('#beihai').naturalWidth) {
    $('#zoom').hidden=true;
    $('#beihai').alt=Lab.L(ui.photoFail);
  }
}
$('#zoom').onclick=()=>{zoomed=!zoomed;photo();};
$('#beihai').onerror=photo;
cnr.onplay=()=>{++speechId;sounding=false;Lab.stopSpeech();paint();};
$('#recordingLink').href=cnr.src;
cnr.onplaying=()=>$('#errorMsg').hidden=true;
cnr.onerror=()=>$('#errorMsg').hidden=false;
if(!cnr.canPlayType('audio/mp4')){
  cnr.hidden=true;
  $('#errorMsg').hidden=false;
}
Lab.onLang(()=>{
  // At phone widths the shared breadcrumbs collapse to icons.
  label($('.lab-nav .home'),Lab.UI.home);
  if(Lab.subject) label($('.lab-nav .crumb a'),Lab.subject);
  label($('#prev'),ui.prev);label($('#next'),ui.next);
  label($('#replay'),ui.replay);$('#replay').title=Lab.L(ui.replay);
  label($('#beats'),ui.score);
  beats.forEach((b,i)=>{
    b.firstChild.textContent=Lab.L(phrases[i]);
    b.lastChild.textContent=Lab.L(ui.beat);
  });
  marks.forEach((b,i)=>label(b,phrases[i]));
  label(cnr,ui.record);label($('#frames'),ui.scene);label($('#colors'),ui.color);label($('.related'),ui.links);
  put('#errorMsg',ui.failed);
  fold(folded);color(flower);photo();
  if(!started){
    started=true;
    if(motion.matches) selectScene(5);else run(3,5);
  }else{
    if(sounding){++speechId;sounding=false;}
    paint();
  }
});

// The shared quiz shuffles both questions and options.
const question=(q,a,b,c,explain)=>({q,options:[a,b,c],answer:0,explain});
const quiz=[
  question(pair('What does Mother do just after he agrees to go tomorrow?','儿子答应明天去后，母亲紧接着做了什么？'),
    pair('She sits down and stands up again.','她一会儿坐下，一会儿站起。'),
    pair('She moves in front of the window.','她挡在窗前。'),
    pair('She quietly leaves the room.','她悄悄出去。'),
    pair('Blocking the window comes before the invitation. Her restless movements follow his agreement.','挡窗在邀请之前。儿子答应了，她才高兴得坐不住。')),
  question(pair('Where does Mother’s childhood story actually break off?','母亲讲童年往事，原文在哪里停住？'),
    pair('After the child stamps on the blossoms','说完孩子一脚踩扁一朵杨树花后'),
    pair('Just after the caterpillar comparison','刚说完毛毛虫的比喻后'),
    pair('As soon as she mentions running','刚提到跑的时候'),
    pair('She says both action words before the dots. The comma after running keeps the story moving.','两个动作都在省略号前。“跑着”后面的逗号让话继续下去。')),
  question(pair('Who points out that Mother was especially sensitive to the two verbs?','谁点明母亲对这两个动词特别敏感？'),
    pair('Her son, telling the story','讲述往事的儿子'),pair('Mother, explaining herself','解释原因的母亲'),pair('His sister, describing the nights','讲述夜间情况的妹妹'),
    pair('Her son comments after the quotation ends. Mother offers no explanation aloud.','母亲的话已结束，接下来是儿子的评说。母亲没有亲口解释。')),
  question(pair('What do we learn from the sister before the window scene?','在窗前一幕之前，读者从妹妹那里知道了什么？'),
    pair('Pain often kept Mother awake all night.','母亲常疼得一夜难眠。'),pair('Mother had chosen a route around the lake.','母亲选好了游湖路线。'),pair('Mother planned to stop at the word “stamp.”','母亲打算说到“踩”就停。'),
    pair('The sister reports the sleepless nights. We know more about Mother’s illness than her son did then.','妹妹说起母亲难眠的夜晚。对母亲的病，读者比当时的儿子多知道一些。')),
  question(pair('What does “blocked” add to “stood at the window”?','与“站在窗前”相比，“挡”多写出了什么？'),
    pair('His view of the leaves changes.','儿子眼前的景象变了。'),pair('We know how long she stood there.','写清了她站了多久。'),pair('We know she disliked autumn.','证实她不喜欢秋天。'),
    pair('“Blocked” tells us that Mother is in the boy’s line of sight and he can no longer see the leaves. Her precise intention remains open.','“挡”写出了母亲挡住儿子的视线，他看不见落叶了。她的具体用意仍要推想。')),
  question(pair('Which sentence keeps a possible meaning separate from a quotation?','哪种写法能分清推想和引文？'),
    pair('Perhaps she feared the memory would hurt him.','她也许怕这段回忆会让儿子难过。'),pair('She said, “I fear the memory will hurt you.”','她说：“我怕你听了难过。”'),pair('His sister confirmed the reason for the pause.','妹妹证实了母亲停下的原因。'),
    pair('“Perhaps” signals an inference. The son names the verbs, but Mother never states her reason.','“也许”提示这是推想。儿子点明了动词，母亲没有说出原因。')),
  question(pair('Why might “once again” make the next line especially painful?','为什么读到下一句，再看“又”字会格外难过？'),
    pair('She used to return. This time she never comes home.','往常她会回来，这次却再也没回家。'),pair('He has just refused the trip again.','儿子刚刚又拒绝了邀请。'),pair('He already knows she will never return.','儿子当时已经知道她不会回来。'),
    pair('“Once again” makes us expect her to return. Later, a neighbor carries him to see her. She never comes home.','“又”字让人以为她还会回来。后来，邻居背着儿子去看她。她却没能再回家。')),
  question(pair('Which reading makes the change in pace easiest to hear?','怎样读，最能让人听出节奏的变化？'),
    pair('Chat naturally, stop at the dots, then quietly narrate.','像聊天一样说，到省略号停住，再轻声叙述。'),pair('Pause equally after every word.','每个字后都停同样长。'),pair('Rush from the memory straight into the comment.','一口气从童年往事冲到评说。'),
    pair('A flowing memory makes the sudden stop audible. A new tone helps us hear the narrator.','先读出话语的连贯，停顿才明显。换一种语气，也能让人听出叙述者的声音。'))
];
Lab.quiz($('#quiz'),quiz,{count:quiz.length});
const feedback=$('#quiz .feedback'), nextQuestion=$('#quiz .qnext');
feedback.classList.add('pline');
feedback.setAttribute('role','status');
$('#quiz .explain').setAttribute('aria-live','polite');
$('#quiz .qtext').tabIndex=-1;
nextQuestion.addEventListener('click',()=>$('#quiz .qtext').focus());

// Include every alternate caption, collapsed insert and control. Exclude live
// counters, typed notes and ruby annotations. The shared reader also splits prose.
const rows=[];
const add=t=>{rows.push([t.en,'en'],[t.zh,'zh']);};
[...scenes.flat(),...stops.flat(),...layers.flat(),...petals,...practice,...Object.values(ui)].forEach(add);
// The figcaption is also a single read-aloud block surrounding the two lines.
const captions=[...scenes.map(([,title,detail])=>[title,detail]),...stops.slice(0,2),[ui.sounding,ui.follow]];
for(const [title,detail] of captions){
  add(pair(title.en+' '+detail.en,title.zh+' '+detail.zh));
}
reading.forEach(t=>rows.push([t,'zh',{style:'prose',work:'秋天的怀念'}]));
all('header [data-zh],main [data-zh]').forEach(el=>add(pair(el.textContent,el.dataset.zh)));
all('header [lang],main [lang]').forEach(el=>rows.push([el.textContent,el.lang]));
Lab.readAll(()=>{
  const units = all('header p,main p,header blockquote,main blockquote,header h1,header h2,main h2,header h3,main h3,main figcaption,.pline,summary').flatMap(el=>{
    const u=Lab.readUnits?.(el);
    return u?u.parts.map(t=>[t,u.lang]):[];
  });
  return [...rows,...units,...all('[data-nav]').map(el=>[Lab.lang==='zh'?el.dataset.navZh:el.dataset.nav,Lab.lang])];
});
if(window.Lab && Lab.collectAll && Lab.registerPool){
  const {right,wrong,nextQ,again}=Lab.UI;
  const bank=[right,nextQ,again,...quiz.flatMap(q=>{
    const answer=q.options[q.answer];
    return [q.q,...q.options,q.explain,pair(wrong.en+answer.en,wrong.zh+answer.zh)];
  })].flatMap(t=>['en','zh'].map(lang=>[t[lang].replace(/[✅❌▶↺]/gu,'').trim(),lang]));
  Lab.registerPool(bank);
}
})();
