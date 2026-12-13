(() => {
'use strict';
const {$, $$, L} = Lab;
const library = [];
const t = (en,zh) => {
  const entry = {en,zh};
  library.push(entry);
  return entry;
};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const scene = $('#scene'), radio = $('#cnr');
const storyStart = t('I picture our old courtyard at dusk. The gate slides open.','我又想起黄昏时的旧院子。门开了。');
const echo = [t('I hear a creak.','我听见一声吱呀。'),t('Creak.','吱呀。')];
const address = t('Oh, my old courtyard!','老院子啊！');
const versions = [
  {
    title:t('01 / 03 · Name the feeling','01 / 03 · 把思念说出来'),
    line:t('How I miss those evenings by the window!','我多么想念窗前的那些黄昏啊！'),
    reason:t('“Miss” names the feeling. “How” gives it force, like 多么 in Chinese.','“想念”直接点明感情。“多么”写出了这份思念有多深。')
  },{
    title:t('02 / 03 · How the latch feels','02 / 03 · 门闩的触感'),
    line:t('My thumb still fits the worn hollow in the latch.','门闩上磨出的小凹窝，还正好容得下我的拇指。'),
    reason:t('“Still fits” suggests that the speaker often pressed a thumb into that hollow.','“还正好”让人想到，“我”以前常把拇指按在门闩的凹窝里。')
  },{
    title:t('03 / 03 · An empty place','03 / 03 · 空着的位置'),
    line:t('Rain gathers on the step where I used to sit.','雨水积在那级石阶上，那是我从前坐的地方。'),
    reason:t('Rain gathers on the step where the speaker used to sit. The words “where I used to sit” draw attention to the empty step.','雨积在“我”以前常坐的石阶上。写“从前坐的地方”，是为了让读者留意现在空着的石阶。')
  }
];
const calls = [
  t('The speaker tells us about the courtyard. The courtyard stays inside a memory.','“我”向读者讲述旧院子。院子始终是回忆中的景物。'),
  t('With the call at the start, the speaker addresses the courtyard from the first line.','把“老院子啊”放在开头，“我”从第一句起就在跟院子说话。'),
  t('The speaker describes the courtyard, then turns to speak to it. With the call at the end, readers see the details of the courtyard before the call.','先向读者描述院子，再转身对院子说话。呼告放在末尾，读者先读到院子里的细节，最后才读到这声呼唤。')
];
const rhythms = [
  t('The whole line returns. “I hear” brings the listener back into the memory.','整句再次响起。“我听见”让读者又回到倾听的人身边。'),
  t('Only the sound returns. With the sound in a sentence of its own, you can pause after “Creak.”','第二次只剩下门声。把门声单独写成一句，朗读时可以在“吱呀”后停一停。')
];
const labels = {
  pause:t('Pause','暂停'), play:t('Play','播放'), back:t('Back to my draft','回到修改稿'),
  compare:t('Show original','看原稿'), original:t('Original draft','原稿'), draft:t('Working draft','修改稿'),
  viewing:t('The original names the feeling and repeats the full line. Your changes are kept.','原稿直接点出思念，完整地重复了门声。修改稿还在，随时可以切回。'),
  restart:t('Back to the opening','回到开篇'), next:t('Next excerpt','读下一处'),
  alt:t('White birch trunks line both sides of a narrow stone path.','一条窄窄的石头小路，两旁长满白桦。'),
  radio:t('The Land’s Oath, read in Mandarin by Fang Liang','方亮普通话朗读《土地的誓言》'),
  silent:t('The reading stopped or couldn’t start. You can follow the words on the page.','朗读已停止或暂时无法播放。可以跟着文字默读。'),
  revised:t('Your working draft is ready to copy. You can edit it here.','可以填入上面的修改稿，再接着改。'),
  suggest:t('Try the latch draft as a starting point.','试试从写门闩的那一稿改起。'),
  latch:t('Use the latch draft','填入门闩稿'),
  insert:t('Use my revised courtyard draft','填入院子修改稿'),
  filled:t('Clear this box to insert another draft.','清空这栏后，可以重新填入。'),
  ready:t('Both drafts and a note are ready.','两稿和说明都写好了。'),
  same:t('The drafts match. Change one detail in B to compare them.','两稿相同。试着换掉乙稿里的一处细节，再来对照。'),
  more:t('Fill both drafts and the revision note.','请写好两稿和修改说明。'),
  saved:t('Download requested. Keep your copy to revise later.','已请求下载。留好这份文字，下次还可以接着改。')
};
const clues = [
  ['对于广大的关东原野，我心里怀着挚痛的热爱。','挚痛的热爱',t('For the vast plains of Northeast China, I feel a love so deep it aches.','对于广大的关东原野，我心里怀着挚痛的热爱。'),
    t('Opening · Direct expression','开篇 · 直接抒情'),
    t('He opens by saying he loves his homeland. 挚痛 means heartfelt and painful.','作者开头就说自己热爱故乡。“挚痛”是诚恳而痛切的意思。')],
  ['我想起那参天碧绿的白桦林','我想起',t('I remember those towering green birch woods','我想起那参天碧绿的白桦林'),
    t('First return · Look up','第一次“我想起” · 抬头看'),
    t('“Towering” describes the height of the birches. “Green” describes the color of the woods.','“参天”写白桦长得高，“碧绿”写林子的颜色。')],
  ['我想起红布似的高粱','我想起',t('I remember sorghum like red cloth','我想起红布似的高粱'),
    t('Second return · A sweep of red','第二次“我想起” · 一片红'),
    t('Sorghum is a grain crop. The comparison to cloth spreads the red across our view. The repeated opening holds the memories together.','高粱是一种粮食作物。把它比作红布，红色好像铺开了。相同的句头把不同的画面串起来。')],
  ['我想起幽远的车铃','我想起',t('I remember the distant chime of cart bells','我想起幽远的车铃'),
    t('Third “I remember” · Distant cart bells','第三次“我想起” · 远处的车铃'),
    t('The same words now lead to sound. “Distant” puts space between the bell and the listener.','同样的句头，这回带来声音。“幽远”让人觉得车铃隔着一段距离，隐隐传来。')],
  ['没有人能够忘记她。','她',t('No one can forget her.','没有人能够忘记她。'),
    t('Paragraph two · Speaking about home','第二段 · 谈起故乡'),
    t('“Her” refers to the land. We hear the writer talking about home as if it were a person.','“她”指故乡的土地。作者把故乡当作人，向读者谈起她。')],
  ['土地，原野，我的家乡，你必须被解放！','你',t('Land, plains, my home, you must be liberated!','土地，原野，我的家乡，你必须被解放！'),
    t('Paragraph two · Direct address','第二段 · 呼告'),
    t('The writer turns from “her” to “you.” He speaks to the land as if it could listen. This is direct address.','前文用“她”谈故乡，这里改用“你”。作者仿佛面对故乡，直接向它说话。这种写法叫呼告。')]
];
// Each variation uses exactly the same narrator and event. Only the marked slots move.
const initial = () => ({swap:0,call:0,length:0});
const latchDraft = () => ({...initial(),swap:1});
let edits=latchDraft(), comparing=false, note='swap', view=0, point=0;
const displayed = () => comparing ? initial() : edits;
function lines(state,lang,markup=false) {
  const wrap = (tag,text) => markup ? '<'+tag+'>'+text+'</'+tag+'>' : text;
  const parts=[storyStart[lang],echo[0][lang],wrap('u',versions[state.swap].line[lang]),wrap('i',echo[state.length][lang])];
  if(state.call) parts[state.call===1?'unshift':'push'](wrap('b',address[lang]));
  return parts.join(lang==='zh'?'':' ');
}
const readings = {'门闩':'mén shuān','吱呀':'zhī yā','挚痛':'zhì tòng','白桦':'bái huà','高粱':'gāo liang','凹窝':'āo wō'};
function ruby(text) {
  return Lab.lang==='zh' ? text.replace(/门闩|吱呀|挚痛|白桦|高粱|凹窝/g,word=>'<ruby class="local">'+word+'<rt>'+readings[word]+'</rt></ruby>') : text;
}
function setText(id,data) {
  const el=$(id), value=L(data);
  if(el.textContent!==value) el.textContent=value;
}
function press(id,index) {
  $$(id+' button').forEach((b,i)=>b.setAttribute('aria-pressed',i===index));
}
const audioStatus = document.createElement('p');
audioStatus.className='note';
audioStatus.setAttribute('role','status');
audioStatus.hidden=true;
let narration=0;
function narrate(button,text,lang=Lab.lang) {
  quiet();
  hold();
  const id=narration;
  function unavailable(){
    if(id!==narration) return;
    audioStatus.textContent=L(labels.silent);
    button.parentElement.after(audioStatus);
    audioStatus.hidden=false;
  }
  let finished=false;
  const clip=Lab.speak(text,{lang,rate:.92,onend:ok=>{
    finished=true;
    if(!ok && !Lab.speechHalted()) unavailable();
  }});
  if(!clip || (!window.speechSynthesis && clip.pending)){
    const check=()=>{
      if(finished || id!==narration) return;
      if(!Lab.speaking()) unavailable();
      else setTimeout(check,500);
    };
    setTimeout(check,500);
  }
}
function quiet() {
  narration++;
  audioStatus.hidden=true;
  radio.pause();
  Lab.stopSpeech();
  stopHinge();
}
// The canopy and reflections are stationary. Only three leaves, the rain layer and rings move.
function decorate() {
  let seed=744;
  const random=()=> (seed=seed*16807%2147483647)/2147483647;
  const colors=['#93612c','#ba6d27','#df8d25','#edb238','#ffd675','#ffdf8f'];
  let canopy='', sheen='', rain='';
  for(const [x,y,w,h] of [[258,134,75,48],[360,76,146,63],[488,95,87,42],[422,151,61,23],[562,63,86,52]]){
    for(let i=0;i<65;i++){
      const a=random()*6.283, r=Math.sqrt(random());
      const cx=Math.round(x+w*r*Math.cos(a)),cy=Math.round(y+h*r*Math.sin(a));
      const fill=colors[Math.floor(3*random()+Math.max(0,1-r*Math.sin(a))*1.5)];
      canopy+='<use href="#leaf" fill="'+fill+'" transform="translate('+cx+' '+cy+') rotate('+Math.floor(random()*360)+') scale('+(1.5-i/65).toFixed(2)+')"></use>';
    }
  }
  for(let i=0;i<44;i++){
    const x=350+random()*250,y=460+random()*90;
    sheen+='<path d="M'+x+' '+y+'h'+(10+random()*45)+'" stroke="#ffcd7a" opacity="'+(.07+random()*.5)+'" stroke-width="'+(1+random()*3)+'"></path>';
  }
  for(let i=0;i<9;i++) sheen+='<use href="#leaf" fill="#e6a03a" transform="translate('+(233+random()*403)+' '+(405+random()*98)+') scale(1 .38) rotate('+Math.floor(random()*360)+')"></use>';
  for(let i=0;i<40;i++){
    const x=Math.floor(196+random()*494),y=Math.floor(random()*56),dy=Math.floor(6+random()*20);
    for(let j=-1;j<10;j++) rain+='M'+(x-j*6)+' '+(y+j*56)+'l-2 '+dy;
  }
  $('#crown').innerHTML=canopy;
  $('#reflection').innerHTML=sheen;
  $('#rain').innerHTML='<path d="'+rain+'"/>';
}
decorate();
// A short synthetic hinge sound. The moving gate is also a silent visual cue.
let audio, hinge, creakTimer;
function stopHinge(){
  clearTimeout(creakTimer);
  $('#creak').hidden=true;
  if(hinge) hinge.disconnect();
  hinge=null;
}
function gateSound() {
  $('#creak').hidden=false;
  creakTimer=setTimeout(stopHinge,2100);
  try {
    audio ||= new AudioContext();
    audio.resume().catch(()=>{});
    hinge=audio.createGain();
    hinge.connect(audio.destination);
    const t0=audio.currentTime;
    for(const [multiple,level] of [[1,.048],[2.03,.019],[3.01,.009],[.5,.034]]){
      const osc=audio.createOscillator(),gain=audio.createGain();
      osc.type='triangle';
      for(const [dt,hz] of [[0,280],[.04,353],[.13,416],[.2,393],[.32,424],[.44,312],[.72,215],[.82,234],[1.08,170]])
        osc.frequency.linearRampToValueAtTime(hz*multiple,t0+dt);
      for(const [dt,v] of [[0,0],[.048,1],[.24,.38],[.32,.83],[.74,.14],[.8,.61],[1.1,0]])
        gain.gain.linearRampToValueAtTime(level*v,t0+dt);
      osc.connect(gain).connect(hinge);
      osc.start(t0); osc.stop(t0+1.15);
    }
  } catch { /* Audio is optional. */ }
}
function openGate() {
  scene.classList.remove('opening');
  if(reduced.matches) return;
  void scene.offsetHeight;
  scene.classList.add('opening');
}
let playing=!reduced.matches, timer, visible=true;
function schedule() {
  clearTimeout(timer);
  const active=playing && visible && !document.hidden;
  scene.classList.toggle('paused',!active);
  if(!active) scene.classList.remove('opening');
  setText('#play',playing?labels.pause:labels.play);
  $('#current').setAttribute('aria-live',playing?'off':'polite');
  if(active) timer=setTimeout(()=>{
    if(!Lab.speaking()) {
      if(view===2) playing=false;
      else { view++; showStory(true); }
    }
    schedule();
  },9500);
}
function showStory(animate=false) {
  press('#versions',view);
  press('#pins',view);
  scene.dataset.view=view;
  setText('#draftLabel',versions[view].title);
  $('#story').innerHTML=ruby(lines({...initial(),swap:view},Lab.lang,true));
  setText('#why',versions[view].reason);
  if(animate&&!reduced.matches) $('#story u').animate?.([{opacity:.3},{opacity:1}],{duration:450});
}
function hold() { playing=false; schedule(); }
$('#play').onclick=()=>{
  quiet();
  playing=!playing;
  if(playing && view===2){view=0;showStory(true);}
  schedule();
};
$('#openGate').onclick=()=>{
  quiet(); schedule(); openGate(); gateSound();
};
$('#replay').onclick=()=>{
  quiet(); view=0; playing=true;
  openGate(); gateSound(); showStory(true); schedule();
};
$('#sayStory').onclick=e=>narrate(e.currentTarget,lines({...initial(),swap:view},Lab.lang));
// Keep the touch targets at least 44 CSS pixels across as the SVG crops to fill its frame.
const pins=$$('#pins button');
function placePins(){
  const w=scene.clientWidth,h=scene.clientHeight,scale=Math.max(w/800,h/560);
  [[425,282],[117,294],[488,428]].forEach(([x,y],i)=>{
    pins[i].style.left=Math.max(26,w/2+(x-400)*scale)+'px';
    const top=h/2+(y-280)*scale;
    pins[i].style.top=(i===1?top-32:Math.min(h-81,top))+'px';
  });
}
placePins();
if(window.ResizeObserver) new ResizeObserver(placePins).observe(scene);
else window.addEventListener('resize',placePins);
for(const group of [pins,$$('#versions button')]){
  group.forEach((b,i)=>{
    b.dataset.number=i+1;
    b.dataset.i=i;
    b.onclick=()=>{quiet();hold();view=i;showStory(true);};
  });
}
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',()=>{if(reduced.matches) hold();});
if(window.IntersectionObserver) new IntersectionObserver(([entry])=>{
  visible=entry.isIntersecting;
  schedule();
}).observe($('.exhibit'));
function trace() {
  const englishKeys=['a love so deep it aches','I remember','I remember','I remember','her','you'];
  $$('#trail button').forEach((b,i)=>{
    const [text,key,en]=clues[i];
    const mark=(line,word)=>i===point?line.replace(word,'<u>'+word+'</u>'):line;
    b.innerHTML='<span><span lang="zh-CN">'+ruby(mark(text,key))+'</span>'+
      (Lab.lang==='en'?'<small>'+mark(en.en,englishKeys[i])+'</small>':'')+'</span>';
    b.setAttribute('aria-pressed',point===i);
  });
  setText('#clue',clues[point][3]);
  setText('#clueText',clues[point][4]);
  setText('#nextClue',point===clues.length-1?labels.restart:labels.next);
}
function selectClue(i){
  quiet();hold();point=i;trace();
}
clues.forEach((_,i)=>{
  const btn=document.createElement('button');
  btn.dataset.i=i;
  btn.dataset.number='0'+(i+1);
  btn.onclick=()=>selectClue(i);
  $('#trail').append(btn);
});
$('#nextClue').onclick=()=>selectClue((point+1)%clues.length);
$('#sayClue').onclick=e=>narrate(e.currentTarget,clues[point][0],'zh');
radio.onplay=()=>{hold();stopHinge();narration++;audioStatus.hidden=true;Lab.stopSpeech();};
radio.onerror=()=>{$('#noRadio').hidden=false;};
radio.onplaying=()=>{$('#noRadio').hidden=true;};
$('#birch').onerror=()=>{$('#birch').hidden=true;};
const counts = (s,lang) => lang==='en'?s.trim().split(/\s+/).length:s.match(/\p{Script=Han}/gu).length;
function renderEdit() {
  const s=displayed();
  for(const group of Object.keys(s)) press('#'+group,s[group]);
  const unchanged=!Object.values(edits).some(Boolean);
  setText('#pageLabel',comparing||unchanged?labels.original:labels.draft);
  setText('#original',comparing?labels.back:labels.compare);
  $('#original').setAttribute('aria-pressed',comparing);
  $('#original').disabled=unchanged;
  $('#revision').innerHTML=ruby(lines(s,Lab.lang,true));
  const total=counts(L(echo[0]),Lab.lang),count=counts(L(echo[s.length]),Lab.lang);
  $('#beats').innerHTML=Array.from({length:total},(_,i)=>'<span class="'+(i>=count?'cut':'')+'"></span>').join('');
  setText('#measure',{
    en:`Repeated line · ${count} of ${total} words`,
    zh:`反复句 · 原来${total}字，现在${count}字`
  });
  const reasons={swap:versions[s.swap].reason,call:calls[s.call],length:rhythms[s.length]};
  setText('#editorNote',comparing?labels.viewing:reasons[note]);
  $$('.tools button').forEach(b=>b.disabled=comparing);
  writing();
}
for(const key of Object.keys(edits)){
  $$('#'+key+' button').forEach((btn,i)=>{
    btn.dataset.i=i;
    btn.onclick=()=>{quiet();hold();edits[key]=i;note=key;renderEdit();};
  });
}
$('#original').onclick=()=>{quiet();comparing=!comparing;renderEdit();};
$('#reset').onclick=()=>{quiet();edits=initial();note='swap';comparing=false;renderEdit();};
$('#sayRevision').onclick=e=>narrate(e.currentTarget,lines(displayed(),Lab.lang));
const fields=$$('.notebook textarea');
function writing() {
  const [a,b,note]=fields.map(el=>el.value.trim());
  const status=a&&a===b?labels.same:a&&b&&note?labels.ready:labels.more;
  $('#save').disabled=status!==labels.ready;
  setText('#status',status);
  $$('[data-fill]').forEach(btn=>btn.disabled=!!$('#'+btn.dataset.fill).value.trim());
  setText('[data-fill="draftB"]',edits.swap?labels.insert:labels.latch);
  setText('#insertHint',b?labels.filled:edits.swap?labels.revised:labels.suggest);
}
fields.forEach(el=>el.oninput=writing);
$$('[data-fill]').forEach(btn=>btn.onclick=()=>{
  const box=$('#'+btn.dataset.fill);
  const source=box.id==='draftA'?initial():{...edits,swap:edits.swap||1};
  if(!box.value.trim()) box.value=lines(source,Lab.lang);
  writing();box.focus();
});
$('#save').onclick=()=>{
  const contents=fields.map(el=>{
    const label=el.labels[0].dataset[Lab.lang];
    return label+'\r\n'+el.value.trim();
  }).join('\r\n\r\n');
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob(['\ufeff',contents],{type:'text/plain;charset=utf-8'}));
  link.download=Lab.lang==='zh'?'旧院子-我的两稿.txt':'courtyard-drafts.txt';
  link.click();setTimeout(()=>URL.revokeObjectURL(link.href),10000);
  setText('#status',labels.saved);
};
Lab.onLang(()=>{
  narration++;
  audioStatus.hidden=true;
  showStory();schedule();trace();renderEdit();
  $('#birch').alt=L(labels.alt);
  radio.setAttribute('aria-label',L(labels.radio));
  document.title=$('h1').textContent+' · '+L({en:'Genius Classroom',zh:'天才课堂'});
});
openGate();
// The shared quiz shuffles both the questions and the answers.
function question(q,answer,b,c,explain) {return {q,options:[answer,b,c],answer:0,explain};}
const quiz=[
  question(t('Which words name a feeling directly?','哪一处直接说出了感情？'),
    t('I miss those evenings.','我想念那些黄昏。'),t('I hear a creak.','我听见一声吱呀。'),t('I picture the old courtyard.','我想起那座旧院子。'),
    t('“Miss” names longing. Hearing and picturing tell us what the speaker senses or remembers.','“想念”点明了思念之情。“听见”和“想起”说的是感知或回忆。')),
  question(t('What does “I remember” connect in the three excerpts?','三处摘句中，“我想起”依次串起了什么？'),
    t('Birches, sorghum, cart bells','白桦林、高粱、车铃'),t('Horses, wind, stars','白桦林、车铃、高粱'),t('Sorghum, the latch, cart bells','高粱、门闩、车铃'),
    t('The repeated phrase leads from green to red, then to a distant sound.','同一句头先引出绿，再引出红，接着引出远处的声音。')),
  question(t('Where does the speaker turn to address the land?','哪一处由谈论故乡转为呼告故乡？'),
    t('When “her” becomes “you”','从“她”转到“你”时'),t('When green gives way to red','由绿写到红时'),t('When the cart bells sound','写到车铃时'),
    t('“You” makes the land the listener. Changing colors or senses alone does not change the listener.','“你”把故乡变成了倾听的对象。换颜色或感官，未必换了说话的对象。')),
  question(t('Which detail best shows that the speaker knows the gate latch well?','哪处细节最能看出“我”熟悉院门上的门闩？'),
    t('The hollow still fits my thumb.','凹窝还正好容得下我的拇指。'),t('The gate has a wooden latch.','门上安着木闩。'),t('The latch is brown.','门闩是棕色的。'),
    t('A close fit connects the body to the object. It suggests a habit without proving who made the hollow.','拇指和凹窝正好吻合，让人想到习惯性的动作。仍然不能断定是谁磨出了凹窝。')),
  question(t('Which revision keeps both viewpoint and event? Start with “I recall our gate opening at dusk.”','原句是“我记得黄昏时院门开了”。哪句保留了叙述视角和事件？'),
    t('I remember the gate creaking open at dusk.','我记得黄昏时，院门吱呀一声开了。'),
    t('She remembers the gate opening at dusk.','她记得黄昏时院门开了。'),
    t('I remember locking the gate at dawn.','我记得清晨锁上了院门。'),
    t('The same “I” remembers the opening at dusk. Only a sound has been added.','还是“我”回忆黄昏开门的一刻，只添了一声门响。')),
  question(t('Why end with “Creak.” on its own?','为什么可以把末尾改成单独一句“吱呀。”？'),
    t('The sound stands alone before a pause.','让门声单独响起，随后停顿。'),t('Every shorter sentence sounds faster.','短句读起来一定更快。'),t('It tells us who opened the gate.','让人知道是谁开了门。'),
    t('The period after “Creak” gives a reader a place to pause.','“吱呀”后面是句号，朗读时可以停一停。')),
  question(t('Which line lets scenery suggest someone’s absence?','哪一句借景写出了人的缺席？'),
    t('Rain pools on the step where I used to sit.','从前我坐的石阶上积满了雨水。'),t('Three steps lead up to the door.','门前有三级台阶。'),t('I miss sitting on the step.','我想念坐在石阶上的日子。'),
    t('The same spot holds a person in memory and rain in the picture. The change suggests loss.','同一个位置，从前坐着人，如今积着水。前后一对照，便透出失落。')),
  question(t('Move “Oh, my old courtyard!” from the start to the end. What changes?','把“老院子啊！”从开头移到结尾，有什么变化？'),
    t('Description now leads into a call.','先描述，再呼唤。'),t('The event moves to a later evening.','事情改在另一个黄昏发生。'),t('The gate becomes the narrator.','院门成了叙述者。'),
    t('The call comes after the details. The same person still remembers the same evening.','呼告落在细节之后。仍是同一个人在回忆同一个黄昏。'))
];
Lab.quiz($('#quiz'),quiz,{count:quiz.length});
// The shared quiz disables the selected answer, then hides Next on a new round.
// Keep keyboard focus on the newly available action or question.
const quizText=$('#quiz .qtext'), nextQuestion=$('#quiz .qnext');
quizText.tabIndex=-1;
$('#quiz .feedback').setAttribute('role','status');
$('#quiz .explain').setAttribute('aria-live','polite');
$('#quiz').addEventListener('click',event=>{
  if(event.detail!==0) return;
  if(event.target.closest('.opt')) nextQuestion.focus();
  if(event.target.closest('.qnext')) quizText.focus();
});
// Register every reachable paragraph as read, including the two placements of the call.
// Notebook entries are private free text and never enter this collection.
Lab.readAll(()=>{
  const rows=[];
  for(const lang of ['zh','en']){
    for(const entry of library) rows.push([entry[lang],lang]);
    for(let swap=0;swap<3;swap++) for(let call=0;call<3;call++) for(let length=0;length<2;length++)
      rows.push([lines({swap,call,length},lang),lang]);
    for(const el of $$('header [data-zh],main [data-zh],.lab-nav .links [data-zh]')){
      if(el.dataset[lang]) rows.push([el.dataset[lang],lang]);
    }
    for(const el of $$('[data-zh-html]')){
      const copy=document.createElement('div');
      copy.innerHTML=el.dataset[lang+'Html'];
      $$('rt,rp',copy).forEach(rt=>rt.remove());
      rows.push([copy.textContent,lang]);
    }
    const zh=lang==='zh';
    for(const caption of zh?['答对了！','下一题','再来一轮']:['Correct!','Next question','Play again'])
      rows.push([caption,lang]);
    for(const q of quiz)
      rows.push([(zh?'不对，正确答案：':'Not quite. Answer: ')+q.options[q.answer][lang],lang]);
  }
  if(Lab.blockTexts) rows.push(...Lab.blockTexts());
  return rows;
});
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain].flatMap(s=>[[s.en,'en'],[s.zh,'zh']])));
}
})();
