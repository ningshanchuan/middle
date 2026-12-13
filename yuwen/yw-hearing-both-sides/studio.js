(() => {
'use strict';
const $ = id => document.getElementById(id);
const L = Lab.L, texts = [];
function B(en,zh) {
  const pair = {en,zh};
  texts.push(pair);
  return pair;
}
const put = (id,pair) => $(id).textContent = L(pair);
const choose = (id,i) => [...$(id).children].forEach((b,k) => b.setAttribute('aria-pressed',k===i));
const buttons = (id,fn) => [...$(id).children].forEach((b,k) => b.onclick = () => fn(k));
const staticText = el => B(el.dataset.en ?? el.textContent,el.dataset.zh);
document.querySelectorAll('header [data-zh],main [data-zh]').forEach(staticText);
const spokenLines = [...document.querySelectorAll('#voices p')].map(staticText);
const standard = B('Chinese Language Arts · Grade 8, Volume 2 · Valuing harmony  /  Georgia 7.P.CP.1',
 '统编语文八年级下册 · 综合性学习《以和为贵》 · 佐治亚州 7.P.CP.1');
const stopLabel = B('Stop','停止播放');
const noAudio = B('Audio is unavailable. Follow the words on the page.','暂时听不到声音，可以直接读两人的话。');
const inTurn = B('The browser reads the two parts in turn.','浏览器将依次朗读两段话。');
const speakButtons = Object.fromEntries(['listen','hearTalk','replay'].map(id => [id,staticText($(id))]));
let token = 0, playing = '', players = [], speechWatch=0;
function stopAudio(){
  token++;
  clearInterval(speechWatch);
  players.forEach(a=>{ a.pause(); a.onended = a.onerror = null; });
  players = [];
  if(playing) {
    Lab.stopSpeech();
    put(playing,speakButtons[playing]);
  }
  playing = '';
  document.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
  for(const id of ['talkSound','reviewSound','soundNote']) $(id).hidden = true;
}
function hear(id,status,lines,boxes=[],duet=false){
  const cancel = playing===id;
  stopAudio();
  if(cancel) return;
  playing = id;
  put(id,stopLabel);
  const current = token;
  const message = pair => { put(status,pair); $(status).hidden=false; };
  function done(ok){
    if(current!==token) return;
    if(!ok && id==='replay'){
      message(noAudio);
      function spotlight(index){
        if(current!==token) return;
        if(index===boxes.length){ stopAudio();message(noAudio);return; }
        boxes.forEach((el,k)=>el.classList.toggle('speaking',index===k));
        setTimeout(()=>spotlight(index+1),2400);
      }
      spotlight(0);
      return;
    }
    stopAudio();
    if(!ok) message(noAudio);
  }
  function next(i){
    if(current!==token) return;
    if(i===lines.length) return done(true);
    boxes.forEach((el,k)=>el.classList.toggle('speaking',k===i));
    const speech=Lab.speak(L(lines[i]),{lang:Lab.lang,onend:ok=>{
      if(current!==token) return;
      clearInterval(speechWatch);
      if(ok) next(i+1); else done(false);
    }});
    if(!speech) return done(false);
    // Some browsers silently cancel speech when the shared player is stopped.
    speechWatch=setInterval(()=>{
      if(current===token && !Lab.speaking()){
        clearInterval(speechWatch);
        if(!window.speechSynthesis) done(false); else stopAudio();
      }
    },400);
  }
  // Mix the two site recordings when published. Speech synthesis has a single queue.
  const urls = duet ? lines.map(line=>Lab.recordingUrl(L(line),Lab.lang)) : [];
  if(duet && urls.every(Boolean)){
    Lab.stopSpeech();
    let remaining = 2;
    // A phone can block the delayed second track. Keep the dialogue playable.
    function inSequence(){
      if(current!==token || !players.length) return;
      players.forEach(a=>{a.onended=a.onerror=a.onplaying=null;a.pause();});
      players=[];
      message(inTurn);next(0);
    }
    players = urls.map((url,i)=>{
      const audio = new Audio(url);
      audio.volume = .8;
      audio.playbackRate = Lab.speakRate();
      audio.onended = () => { boxes[i].classList.remove('speaking');if(!--remaining) done(true); };
      audio.onerror = inSequence;
      audio.onplaying = () => {if(current===token) boxes[i].classList.add('speaking');};
      return audio;
    });
    const start = i => { if(current===token) players[i]?.play().catch(inSequence); };
    start(0);
    setTimeout(()=>start(1),900/Lab.speakRate());
  } else {
    if(duet) message(inTurn);
    next(0);
  }
}
document.addEventListener('keydown',e=>{if(e.key==='Escape') stopAudio();},true);
document.addEventListener('click',e=>{
  if(playing && !e.target.closest('#listen,#hearTalk,#replay,.lab-player,.lab-vpanel')) stopAudio();
},true);

const beats = [
 [B('The disputed wall','两家争墙'),B('The families disagree over a wall. In the letter, “why not” makes the advice sound gentle.','两家为院墙争执不下。家书里一句“又何妨”，用反问把话说得委婉了。')],
 [B('Zhang family · 3 chi','张家先让三尺'),B('The verse gives us a distance. The editor tells us who moves first. Watch the left wall.','诗句说让三尺。编辑又交代了谁先让。看左边，张家的墙先退了。')],
 [B('Neighbors add 3 · 6 chi in all','邻居也让三尺，共六尺'),B('The neighbors follow. Three chi from each side make a six-chi alley in the story.','邻居也跟着退墙。两家各让三尺，才有故事里的六尺巷。')]
];
const sceneName = B('Change the scene at Six-Chi Alley','切换六尺巷场景');
const replayLabel = B('Replay','重演'), pauseLabel = B('Pause','暂停'), resumeLabel = B('Resume','继续');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let beat=0, timer=0, paused=false, drag=null, remaining=1200,deadline=0;
const moving=()=>$('stage').getAnimations?.({subtree:true})||[];
function drawStage(){
  $('stage').dataset.beat = beat;
  $('stage').setAttribute('aria-label',L(sceneName)+' · '+L(beats[beat][0]));
  $('mix').value = beat;
  $('mix').setAttribute('aria-valuetext',$('stops').children[beat].getAttribute('data-'+Lab.lang));
  choose('stops',beat);
  put('widthNote',beats[beat][0]);put('insight',beats[beat][1]);
  [...$('voices').children].forEach((s,i)=>s.classList.toggle('lit',beat===1||beat===2*i));
  put('play',timer?pauseLabel:paused?resumeLabel:replayLabel);
}
function halt(){
  clearTimeout(timer);timer=0;paused=false;
  remaining=1200;
  moving().forEach(a=>{if(a.playState==='paused') a.play();});
  $('stage').removeAttribute('data-running');
}
function move(i){
  halt();stopAudio();beat=i;drawStage();
}
function run(){
  paused=false;
  $('stage').setAttribute('data-running','');
  moving().forEach(a=>{if(a.playState==='paused') a.play();});
  deadline=performance.now()+remaining;
  timer=setTimeout(()=>{
    if(beat===2){halt();drawStage();return;}
    beat++;
    remaining=2400;
    run();
  },remaining);
  drawStage();
}
buttons('stops',move);
$('stage').onclick=()=>move((beat+1)%3);
const mix=$('mix');
function scrub(e){
  if(drag?.id!==e.pointerId) return;
  const r=mix.getBoundingClientRect();
  const i=Math.max(0,Math.min(2,Math.round(2*(e.clientX-r.left)/r.width)));
  if(i!==beat) move(i);
}
function endDrag(commit=false){
  if(!drag) return;
  const {id,start}=drag;
  drag=null;
  if(mix.hasPointerCapture(id)) mix.releasePointerCapture(id);
  if(!commit) move(start);
}
mix.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag) return;
  e.preventDefault();
  drag={id:e.pointerId,start:beat};
  mix.setPointerCapture(e.pointerId);
  mix.focus({preventScroll:true});
  move(beat);scrub(e);
};
mix.onpointermove=scrub;
mix.onpointerup=e=>{if(drag?.id===e.pointerId){scrub(e);endDrag(true);}};
mix.onpointercancel=mix.onlostpointercapture=e=>{if(drag?.id===e.pointerId) endDrag();};
window.addEventListener('blur',()=>endDrag());
document.addEventListener('keydown',e=>{if(e.key==='Escape') endDrag();});
$('mix').oninput=e=>move(+e.target.value);
$('reset').onclick=()=>move(0);
$('play').onclick=()=>{
  stopAudio();
  if(timer){
    clearTimeout(timer);timer=0;paused=true;remaining=Math.max(0,deadline-performance.now());
    moving().forEach(a=>a.pause());drawStage();return;
  }
  if(!paused) move(0);
  run();
};
$('listen').onclick=()=>{
  halt();drawStage();
  const parts = [...$('voices').children];
  hear('listen','soundNote',beat===1?spokenLines:[spokenLines[beat/2]],beat===1?parts:[parts[beat/2]],beat===1);
};
reduced.addEventListener('change',()=>{ if(reduced.matches) move(beat); });
document.addEventListener('visibilitychange',()=>{if(document.hidden){endDrag();stopAudio();if(timer) $('play').click();}});
const zoomText=[B('Zoom in on the inscription · 3×','放大看“礼让” · 3 倍'),B('See the whole arch · 1×','看整座牌坊 · 原图')];
const imageDescription=B('The characters 礼让 above two gray walls at Six-Chi Alley.','六尺巷两面青砖墙上方，牌坊题有“礼让”二字。');
const sourceNotes=[
 B('千里 suggests a long journey. 修书 means to write a letter. The distance makes the quarrel over one wall seem small.','“千里”写路远，“修书”就是写信。信走了那么远，争的却只是一堵墙。'),
 B('一纸 describes the letter as a sheet of paper. Xinhua introduces the account with 相传. Name the version you use when quoting the line.','“一纸”点明送来的是一封信。报道用“相传”引出故事。引用时请注明用的是哪个版本。')
];
const cue=B('At about 26:44, brush writing fills the screen. You can see how the opera presents the letter. The screen alone cannot establish who wrote it.','约在 26 分 44 秒，画面上出现一行行毛笔字。我们能看出戏里怎样呈现家书。单凭这个特写，无法认定是谁的手迹。');
let zoomed=false, source=0;
function drawSources(){
  $('arch').alt=L(imageDescription);
  $('lens').classList.toggle('close',zoomed);
  put('zoom',zoomText[+zoomed]);
  choose('variants',source);put('reading',sourceNotes[source]);put('cue',cue);
}
$('zoom').onclick=()=>{zoomed=!zoomed;drawSources();};
function hidePhoto(){ $('lens').hidden=$('zoom').hidden=true; }
$('arch').onerror=hidePhoto;
if($('arch').complete&&!$('arch').naturalWidth) hidePhoto();
buttons('variants',i=>{source=i;drawSources();});

// The first role negotiates the source. The other negotiates the position of the verse.
const roles=[B('Storyteller','讲述人'),B('Editor','编辑')];
const turns=[
 {
  concern:B('“Original letter” worries me. Visitors may think we have seen the actual sheet.','我担心“家书原件”这四个字。观众会以为我们见过那张纸。'),
  echo:B('You’re worried readers will think we saw the original. Is that right?','你怕读者以为我们亲眼见过原信，对吗？'),
  options:[
   [B('Ask about the opera','追问戏曲'),B('Would “in the opera” tell visitors where we read the verse?','写“戏中”，能说清我们在哪儿读到诗句吗？'),
    B('Almost. We read it in CCTV’s synopsis. Let’s name that page.','还差一点。我们是在央视节目简介里读到的。把“节目简介”也写上吧。'),
    B('I can drop “original” and name the synopsis, as long as the poem stays.','我可以去掉“原件”，写明是央视节目简介，只要能留下诗句。')],
   [B('Ask about the report','追问报道'),B('If we use the report, which word should we keep?','要是用报道里的说法，哪个词得保留？'),
    B('Keep “as the story goes.” Xinhua signals a retelling with those words.','请保留“相传”。新华社用它提醒读者，这是流传下来的故事。'),
    B('I can use Xinhua’s version and keep “as the story goes,” along with the verse.','我可以改用新华社的版本，保留“相传”，也保留诗句。')]
  ]
 },
 {
  concern:B('If we cut the verse, visitors will miss how gently Zhang Ying spoke to his family.','删了诗句，大家就听不出张英劝家人的语气有多温和了。'),
  echo:B('So what matters is hearing his gentle advice. Have I understood you?','你想让大家听见他委婉劝说的语气。我理解得对吗？'),
  options:[
   [B('Ask which words','追问用词'),B('Which few words could carry that tone in a short label?','展签很短，留下哪几个字就能听出语气？'),
    B('“Why not?” makes room for a choice. One line in the sentence would do.','“又何妨”给人商量的余地。正文里引这一句就够了。'),
    B('I can fit one line in the sentence, as long as we name the source first.','我可以在正文里引一句，只要先说清出处。')],
   [B('Ask where to put it','追问位置'),B('Could the verse sit below the caption? What would it need there?','把诗放在正文下方行吗？还得加点什么？'),
    B('Yes. A separate panel gives the line a pause. Put its source beside it.','行。单列一栏，读到诗句时就能停一停。旁边要写明出处。'),
    B('I can give the verse its own panel, as long as we list the source there too.','我可以给诗句单列一栏，只要把出处也写在那一栏里。')]
  ]
 }
];
const nextTurn=[B('Use this source and switch roles','采用这个出处，换角色'),B('Use this layout and view draft 3','采用这个排法，看第三稿')];
const carried=[
 B('Draft 3 now credits CCTV’s synopsis. Take the editor’s turn.','第三稿已注明央视节目简介。接下来当编辑。'),
 B('Draft 3 now credits Xinhua’s retelling. Take the editor’s turn.','第三稿已注明新华社的转述。接下来当编辑。'),
 B('Draft 3 now quotes the line in the caption.','第三稿已把诗句放进正文。'),
 B('Draft 3 now has a separate quotation panel.','第三稿已为诗句单列一栏。')
];
const tip=B('Try either follow-up. Read the reply before making the offer.','试着换个角度追问。读过对方的补充，再提议。');
let role=0, picks=[0,1], lastOffer=null;
const rehearsal={en:[{},{}],zh:[{},{}]};
const myLine=()=>rehearsal[Lab.lang][role];
function exchange(){
  const t=turns[role], choice=t.options[picks[role]];
  const custom=myLine().active;
  return [t.concern,custom?{...t.echo,[Lab.lang]:custom}:t.echo,...choice.slice(1)];
}
function drawTalk(){
  put('other',roles[1-role]);put('me',roles[role]);
  choose('roles',role);
  const lines=exchange();
  ['concern','echo','ask','reply','concede'].forEach((id,i)=>put(id,lines[i]));
  $('echo').toggleAttribute('data-read-live',!!myLine().active);
  $('useModel').setAttribute('aria-pressed',!myLine().active);
  $('useEcho').setAttribute('aria-pressed',!!myLine().active && myLine().draft.trim()===myLine().active);
  $('myEcho').value=myLine().draft||'';
  $('useEcho').disabled=!$('myEcho').value.trim();
  turns[role].options.forEach((option,i)=>{
    const b=$('focus').children[i]||document.createElement('button');
    b.className='key pline';b.textContent=L(option[0]);
    if(!b.isConnected) $('focus').append(b);
  });
  buttons('focus',i=>{stopAudio();picks[role]=i;lastOffer=null;drawTalk();});
  choose('focus',picks[role]);put('take',nextTurn[role]);put('recorded',lastOffer===null?tip:carried[lastOffer]);
  $('parallel').replaceChildren();
  for(const pair of [lines[0],turns[role].echo,...lines.slice(2)]) for(const lang of ['zh','en']){
    const p=document.createElement('p');p.lang=lang;p.textContent=pair[lang];$('parallel').append(p);
  }
}
$('myEcho').oninput=()=>{
  myLine().draft=$('myEcho').value;
  $('useEcho').disabled=!myLine().draft.trim();
  $('useEcho').setAttribute('aria-pressed',!!myLine().active && myLine().draft.trim()===myLine().active);
};
$('useEcho').onclick=()=>{stopAudio();myLine().active=myLine().draft.trim();drawTalk();};
$('useModel').onclick=()=>{stopAudio();myLine().active='';drawTalk();};
buttons('roles',i=>{stopAudio();role=i;lastOffer=null;drawTalk();});
$('hearTalk').onclick=()=>hear('hearTalk','talkSound',exchange(),[...document.querySelectorAll('.exchange .bubble'),$('concede')]);
$('take').onclick=()=>{
  stopAudio();
  lastOffer=role*2+picks[role];
  if(role===0){credit=picks[0];role=1;}
  else place=picks[1];
  version=2;drawTalk();drawWork();
  const target = lastOffer<2 ? $('roles').children[1] : $('preview');
  target.focus({preventScroll:true});target.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
};

const verse=B('“Why not give them three chi?”','“让他三尺又何妨。”');
const versions=[B('Draft 1 · Storyteller · Unverified','第一稿 · 讲述人 · 待核实'),B('Draft 2 · Editor','第二稿 · 编辑'),B('Draft 3 · Joint proposal','第三稿 · 共同提议')];
const opening={
  text:B('Zhang Ying’s original letter says, “Why not give them three chi?”','张英的家书原件上写着“让他三尺又何妨”。'),
  why:B('“Original” claims more than these sources show. Neither presents the actual letter.','“原件”说过了头。两份材料都没有出示家书原件。'),
  story:B('I hear the gentle question. I’d like to keep it.','听得见那句委婉的反问。我想留下它。'),
  editor:B('We saw a retelling. How can we claim to have the original?','我们看到的是转述。“原件”二字从何而来？')
};
const second={
  text:B('CCTV’s opera synopsis describes two families each moving a wall back three chi.','据央视黄梅戏《六尺巷》节目简介，两家各把院墙后移三尺。'),
  why:B('The editor names the source and replaces the verse with a summary of the action.','编辑写明出处，把诗句改成了对两家行动的概括。'),
  story:B('I can picture the walls moving. I miss the gentle words that persuaded the Zhang family.','我能想象两家退墙的情景。我还想听见打动张家人的那句话。'),
  editor:B('A visitor can now find the program and check the story.','观众可以找到节目，核对情节了。')
};
const third=[
 [
  B('In CCTV’s opera synopsis, Zhang Ying asks his family, “Why not give them three chi?”','央视《六尺巷》节目简介中，张英劝家人“让他三尺又何妨”。'),
  B('In CCTV’s opera synopsis, both families move their walls back three chi, opening an alley.','央视《六尺巷》节目简介中，两家各退三尺，留出一条小巷。'),
  B('Letter in the story · CCTV synopsis','故事中的家书 · 据央视节目简介'),
  B('I can check the line against CCTV’s synopsis.','我可以对照央视节目简介核查诗句。')
 ],
 [
  B('Xinhua’s retelling · As the story goes, Zhang Ying asks, “Why not give them three chi?”','据新华社报道，相传张英劝家人“让他三尺又何妨”。'),
  B('Xinhua’s retelling · As the story goes, each family gives up three chi to make an alley.','据新华社报道，相传两家各退三尺，形成了六尺巷。'),
  B('Letter in the story · Retold by Xinhua','故事中的家书 · 据新华社转述'),
  B('“As the story goes” keeps Xinhua’s caution in view.','保留“相传”，读者就能看出报道转述的是故事。')
 ]
];
const layouts=[
 B('The question is back in the sentence. It sounds like someone talking to family.','反问回到了正文里，读着就像在跟家人商量。'),
 B('I like the pause before the quote. Readers can take a moment to read the advice from the letter.','引语前有个停顿，读者可以单独读一读家书里的劝说。')
];
const reasons=[
 [B('The storyteller kept the gentle question, and the editor named CCTV’s synopsis.','讲述人保留了委婉的反问，编辑写明了央视节目简介这个出处。'),
  B('The storyteller kept a separate verse, and the editor attached CCTV’s credit to it.','讲述人给诗句留了单独一栏，编辑在诗句旁标明了央视节目简介。')],
 [B('The storyteller kept the question, and the editor preserved Xinhua’s “as the story goes.”','讲述人保留了反问，编辑保留了新华社报道里的“相传”。'),
  B('The storyteller gave the verse space, and the editor labeled it as a retelling from Xinhua.','讲述人给诗句留了单独一栏，编辑注明诗句来自新华社的转述。')]
];
const changes=[
 [B('Keep the synopsis credit. Bring the question back into the sentence in place of the action summary.','保留央视节目简介的出处。用诗里的反问替换对退墙动作的概括。'),
  B('Keep both actions in the caption. Repeat the CCTV credit beside the verse so it can stand alone.','正文保留两家退墙的动作。引语旁再次注明央视节目简介，单独读也清楚。')],
 [B('Switch to Xinhua and keep “as the story goes.” Put the gentle question back into the sentence.','改引新华社报道，留下“相传”。把委婉的反问放回正文。'),
  B('Switch to Xinhua’s account. Keep the actions in the caption and identify the retelling beside the verse.','改用新华社的版本。正文写两家的行动，引语旁注明是转述。')]
];
let credit=0,place=1,version=2;
function drafts(){
  const data=third[credit];
  return [opening,second,{text:data[place],by:place?data[2]:null,story:layouts[place],editor:data[3],why:changes[credit][place]}];
}
function fullText(d,lang){
  return d.text[lang]+(d.by?'\n'+d.by[lang]+'\n'+verse[lang]:'');
}
const displayText=[opening,second,...third.flatMap(c=>[{text:c[0]},{text:c[1],by:c[2]}])];
displayText.forEach(d=>B(fullText(d,'en'),fullText(d,'zh')));
function drawWork(){
  const all=drafts(), d=all[version];
  put('first',opening.text);
  put('version',versions[version]);put('printed',d.text);
  $('panel').hidden=!d.by;
  if(d.by){put('byline',d.by);put('quotation',verse);}
  put('change',d.why);put('storyReview',d.story);put('editReview',d.editor);
  put('decision',reasons[credit][place]);
  choose('drafts',version);choose('credit',credit);choose('place',place);
  $('log').replaceChildren();
  all.forEach((d,i)=>{
    const article=document.createElement('article');
    for(const [tag,content] of [['h3',L(versions[i])],['p',fullText(d,Lab.lang)],['p',L(d.why)]]){
      const el=document.createElement(tag); el.textContent=content; article.append(el);
    }
    $('log').append(article);
  });
}
buttons('drafts',i=>{stopAudio();version=i;drawWork();});
function edit(index,i){
  stopAudio();picks[index]=i;lastOffer=null;
  if(index===0) credit=i; else place=i;
  version=2;drawWork();drawTalk();
}
buttons('credit',i=>edit(0,i));
buttons('place',i=>edit(1,i));
$('resetWork').onclick=()=>{
  stopAudio();role=0;picks=[0,1];lastOffer=null;credit=0;place=1;version=2;
  Object.values(rehearsal).flat().forEach(line=>line.active='');
  $('practice').open=false;
  $('history').open=false;drawWork();drawTalk();
};
$('replay').onclick=()=>{
  const d=drafts()[version];
  hear('replay','reviewSound',[d.story,d.editor],[...$('reviews').children]);
};

// Keep editable work separate from the submitted record, including its draft history.
const writing={en:{caption:'',reason:''},zh:{caption:'',reason:''}};
const missing=B('Add both the caption and the reason.','请写好展签和理由，再提交。');
const saved=B('Your download includes all three drafts and your agreement. Save a copy before leaving.','下载文件包含这次的三稿和定稿。离开前可以下载留存。');
const captionTitle=B('Joint label','合写展签'), reasonTitle=B('Reason for the agreement','达成一致的理由');
function showWriting(){
  const w=writing[Lab.lang];
  $('caption').value=w.caption;$('reason').value=w.reason;
  $('undo').hidden=!w.backup;
  $('final').hidden=!w.submitted;
  if(w.submitted) {
    $('savedCaption').textContent=w.submitted.caption;
    $('savedReason').textContent=w.submitted.reason;
  }
  $('formStatus').hidden=true;
}
for(const field of ['caption','reason']) $(field).oninput=()=>{
  writing[Lab.lang][field]=$(field).value;
  writing[Lab.lang].modified=true;
  $('formStatus').hidden=true;
};
$('fill').onclick=()=>{
  const w=writing[Lab.lang];
  if(!w.backup || w.modified) w.backup={caption:w.caption,reason:w.reason};
  w.modified=false;
  w.caption=fullText(drafts()[2],Lab.lang);w.reason=L(reasons[credit][place]);
  showWriting();$('caption').focus();
};
$('undo').onclick=()=>{
  const w=writing[Lab.lang];
  Object.assign(w,w.backup);delete w.backup;showWriting();$('caption').focus();
};
$('agreement').noValidate=true;
$('agreement').onsubmit=e=>{
  e.preventDefault();
  const w=writing[Lab.lang],caption=w.caption.trim(),reason=w.reason.trim();
  if(!caption||!reason){
    put('formStatus',missing);$('formStatus').hidden=false;
    $(caption?'reason':'caption').focus();return;
  }
  const record=drafts().map((d,i)=>[L(versions[i]),fullText(d,Lab.lang),L(d.why)].join('\n'));
  w.submitted={caption,reason,file:[...record,L(captionTitle)+'\n'+caption,L(reasonTitle)+'\n'+reason].join('\n\n')};
  showWriting();put('formStatus',saved);$('formStatus').hidden=false;
  $('final').scrollIntoView({block:'nearest'});
};
$('download').onclick=()=>{
  const url=URL.createObjectURL(new Blob(['\uFEFF',writing[Lab.lang].submitted.file],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='six-chi-alley-'+Lab.lang+'.txt';a.click();
  setTimeout(()=>URL.revokeObjectURL(url),5000);
};

const quiz=[
 [B('What can the photo of the arch establish?','牌坊照片能帮助确认哪件事？'),
  B('The arch bore the words 禮讓 in the photo.','拍照时，牌坊上有“禮讓”二字。'),B('The families used the same ruler.','两家用的是同一把尺子。'),B('The letter began with 千里.','家书以“千里”开头。'),
  B('The camera records the arch. The letter and the rulers are outside that evidence.','镜头拍到了牌坊。照片里看不到家书和尺子。')],
 [B('Why keep 相传 when using the Xinhua version?','采用新华社的版本，为什么保留“相传”？'),
  B('It signals a story passed down over time.','它提示这是流传下来的说法。'),B('It proves every detail happened.','它证明每个细节都发生过。'),B('It identifies the photographer.','它点明了摄影者。'),
  B('A report can document a story being told. Its details still need separate checks.','报道能记录人们怎样讲故事。故事的细节还需另行核实。')],
 [B('The editor worries that visitors may think we saw the letter. Which reply restates that concern?','编辑怕观众以为我们看过原信。哪句复述最贴切？'),
  B('You want our wording to show what we actually read. Is that right?','你希望写清我们实际读到的材料，对吗？'),B('You think visitors dislike poetry.','你觉得观众不喜欢诗。'),B('You want a longer exhibit.','你想多加几件展品。'),
  B('A faithful restatement keeps the reason and lets the speaker correct you.','准确复述要保留对方的理由，也给对方补充的机会。')],
 [B('A writer says, “Keep the gentle tone.” Which follow-up helps you edit?','同伴说“想留下委婉的语气”。怎样追问有助于改稿？'),
  B('Which words make the advice sound gentle?','哪几个字让劝说显得委婉？'),B('Do you often read poems?','你经常读诗吗？'),B('Shall we print it today?','今天就印出来好吗？'),
  B('Asking which words sound gentle helps you decide what to keep. Here, “why not” leaves room for choice.','追问哪几个字显得委婉，就知道改稿时要保留什么。“又何妨”给人选择的余地。')],
 [B('You quote the opening 千里修书. Which credit fits the materials here?','引用“千里修书”这个开头，根据本页材料应注明什么？'),
  B('CCTV’s opera synopsis','央视黄梅戏节目简介'),B('The words carved on the arch','牌坊上的题字'),B('The paragraph in Xinhua’s report','新华社报道中的那一段'),
  B('The synopsis uses 千里修书. The report uses 一纸书来. Credit the version you quote.','节目简介写“千里修书”，报道写“一纸书来”。引哪一版，就标哪一版。')],
 [B('Which offer keeps the poem and makes the source clear?','哪项提议既保留诗句，又说清出处？'),
  B('Use a quote panel with the source beside the verse.','把诗句单列一栏，旁边标明出处。'),B('Print the poem alone in larger type.','只把诗句放大印出来。'),B('Keep only a list of sources.','只留下资料目录。'),
  B('Readers can read the verse on its own. The nearby credit tells readers which version they see.','另列一栏就能单独读诗句。旁边的出处交代了版本。')],
 [B('What makes a useful revision record?','哪种修改记录方便后来的人看懂决定？'),
  B('Before and after wording, plus the reason for the change','改前和改后的文字，还有改动的理由'),B('Only the number of meetings','只记商量了几次'),B('Only the final font size','只记定稿的字号'),
  B('A reader can trace what changed and whose concern it addressed.','这样既能看出改了哪里，也能看出回应了谁的顾虑。')],
 [B('A partner likes a vivid title. You worry it promises too much. What is a useful first step?','同伴喜欢生动的标题，你担心说得太满。可以先做什么？'),
  B('Name the image they value, then point to the claim you want to check.','说出对方珍惜的画面，再指出自己想核实的说法。'),B('Quietly replace the title after the discussion.','商量完再悄悄换掉标题。'),B('Keep the title and hide your concern.','保留标题，不说自己的顾虑。'),
  B('Naming both needs lets you look for a vivid title the evidence supports.','双方的需要都说清了，才能一起找既生动又有依据的标题。')]
].map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));

// Extra readings for this lesson use the shared pinyin toggle. The shared reader omits rt.
function localReadings(){
  if(Lab.lang!=='zh') return;
  const sounds={'桐城':'Tóngchéng','六尺巷':'Liùchǐ Xiàng','牌坊':'páifāng','礼让':'lǐràng','相传':'xiāngchuán','展签':'zhǎnqiān','复述':'fùshù','顾虑':'gùlǜ','追问':'zhuīwèn','反问':'fǎnwèn','让步':'ràngbù','何妨':'héfáng','张英':'Zhāng Yīng'};
  const re=new RegExp('('+Object.keys(sounds).join('|')+')','g');
  document.querySelectorAll('.overline,#model,figcaption,#sources details p,#sources h3,#talk .pad>p,#talk .margin>p[data-zh]').forEach(el=>{
    const parts=el.textContent.split(re);
    el.replaceChildren(...parts.map((part,i)=>{
      if(i%2===0) return part;
      const ruby=document.createElement('ruby'),rt=document.createElement('rt');
      ruby.className='local';rt.textContent=sounds[part];ruby.append(part,rt);return ruby;
    }));
  });
}
Lab.onLang(()=>{
  endDrag();stopAudio();
  const crumb=document.querySelector('.lab-nav .crumb');
  const topic=Lab.topic||Lab.subject?.all?.find(t=>t.id===document.body.dataset.topic);
  if(!Lab.topic&&topic&&crumb){
    const title=crumb.querySelector('.t')||document.createElement('span');
    title.className='t';title.textContent='/ '+L(topic);
    if(!title.isConnected) crumb.append(title);
    document.title=L(topic)+' · '+L(Lab.UI.home);
  }
  const foot=document.querySelector('.lab-footer p');
  if(foot) foot.textContent=L(standard);
  document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  document.querySelector('.lab-lang [data-lang=en]')?.setAttribute('aria-label',Lab.lang==='zh'?'英文':'English');
  document.querySelector('.lab-lang [data-lang=zh]')?.setAttribute('aria-label',Lab.lang==='zh'?'中文':'Chinese');
  document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
  drawStage();drawSources();drawTalk();drawWork();showWriting();localReadings();
});
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const feedback=$('quiz').querySelector('.feedback');
feedback.classList.add('pline');feedback.setAttribute('role','status');
$('quiz').querySelector('.qnext').classList.add('pline');
// The shared quiz replaces the answer buttons and hides Next after each turn.
const prompt=$('quiz').querySelector('.qtext');
prompt.tabIndex=-1;
$('quiz').addEventListener('click',e=>{
  if(e.target.closest('.qnext')){
    prompt.focus({preventScroll:true});
    prompt.scrollIntoView({block:'nearest'});
  }else if(e.target.closest('.opt')){
    $('quiz').querySelector('.qnext').focus({preventScroll:true});
    $('quiz').querySelector('.qnext').scrollIntoView({block:'nearest'});
  }
});
const feedbacks=[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,...quiz.map(q=>({
  en:Lab.UI.wrong.en+q.options[q.answer].en,zh:Lab.UI.wrong.zh+q.options[q.answer].zh
}))];
const rows=all=>all.flatMap(obj=>['en','zh'].map(lang=>[obj[lang].replace(/[★✓✔✗✘✅❌️▶]/gu,' ').replace(/\s+/g,' ').trim(),lang]));
Lab.readAll(()=>[...rows([...texts,...feedbacks]),['千里修书只为墙','zh'],['一纸书来只为墙','zh']]);
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(rows(quiz.flatMap(q=>[q.q,...q.options,q.explain])));
}
if(!reduced.matches&&!document.hidden) run();
})();
