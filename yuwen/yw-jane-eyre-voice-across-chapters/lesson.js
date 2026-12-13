(() => {
'use strict';
const $ = id => document.getElementById(id);
const assets = 'yw-jane-eyre-voice-across-chapters/';
const copy = [];
function T(en, zh) {
  const pair = {en, zh};
  copy.push(pair);
  return pair;
}
const L = pair => Lab.L(pair);
const say = (id, pair) => { $(id).textContent = L(pair); };
const press = (el, state) => el.setAttribute('aria-pressed', String(state));
const labels = {
  pause:T('Ⅱ Pause','Ⅱ 暂停'), play:T('▶ Tour','▶ 巡览'),
  listen:T('▶ Play English clip','▶ 听英文朗读'), stop:T('■ Stop clip','■ 停止播放'),
  add:T('＋ Save word & tag','＋ 收藏词语和标记'), remove:T('✓ Saved · Remove','✓ 已收藏，点此移除'),
  empty:T('Save a clue to keep its chapter, voice tag and meaning here.','收藏一句中的关键词，保留章号、声音标记和词义。'),
  open:T('Turn to Chapter 24 →','翻到第二十四章 →'), close:T('← Close Chapter 24','← 合上第二十四章'),
  zoom:T('Look closer · 2×','放大看细节 · 2 倍'), back:T('See the full portrait','看整幅画像'),
  alt:T('Chalk portrait of Charlotte Brontë in a dark dress.','粉笔肖像画中的夏洛蒂·勃朗特身穿深色衣裙。'),
  paraphrase:T('Chinese paraphrase','中文意译'),
  page:T('3 excerpts · book order','3 处节选 · 按原文顺序'),
  voice:T('1 of 3 · direct speech','3 处中有 1 处直接引语'),
  explore:T('Pick a line to highlight a clue. Each tag describes what the line mainly does.','点一句，找出关键词。标记说明这句话主要在写什么。'),
  direct:T('Only Jane’s exact words spoken to someone appear here. Return to the page to see her thoughts.','这里只保留简当面说出的原话。切回“读者看到的”，就能读到她的心声。'),
  summary:T('Miss Temple also hears Jane’s story. The book sums it up without quoting the whole conversation.','谭波尔小姐还听了简的身世。书中只概述了这段谈话，没有逐字记录。'),
  private:T('Private thought · unheard','内心所想 · 对方听不见'),
  reported:T('Story heard · wording omitted','听到了故事 · 原话省略'),
  later:T('Later reflection · unheard','事后回想 · 对方听不见')
};
const roles = [
  T('“ ”  Spoken by Jane','“ ” 当时说出的话'),
  T('…  Jane’s private thought','… 简当时的心声'),
  T('✦  Jane looking back','✦ 简事后的回顾')
];
function excerpt(type, text, zh, word, reason, meaning) {
  return {type, text, gloss:zh, word, reason, meaning};
}
const rooms = [
  {
    num:'04', chapter:T('Chapter 4','第四章'), place:T('Gateshead','盖茨黑德府'),
    title:T('Chapter 4 · Jane answers her aunt','第四章 · 简当面反驳舅妈'),
    cues:[[0,'“Deceit','“我可'],[2.5,'I cried','我喊道'],[3.48,'in a savage','声音又尖']],
    reader:T('LibriVox · Kymm Zuckert','朗读 · Kymm Zuckert'),
    context:T('Mrs. Reed tells a school official that Jane is deceitful. After he leaves, Jane faces her aunt alone.',
      '里德太太告诉学校负责人，简常常撒谎。他走后，简独自面对舅妈。'),
    featured:1,
    lines:[
      excerpt(1,'Speak I must','我非说不可。','must',
        T('Jane walks to the door and turns back. She gathers the courage to speak up.',
          '简走到门口，又折回来。她在心里给自己鼓劲，决定开口反驳。'),
        T('Must means she feels she has no choice. Putting Speak first makes the urge stand out.',
          'must 表示非做不可。把动词 Speak 放在句首，更能读出她开口的迫切。')),
      excerpt(0,'“Deceit is not my fault!”','我可没有撒谎的毛病！','Deceit',
        T('The next words are “I cried out”. Her aunt can hear this protest. The exclamation mark helps us hear its force.',
          '紧接着写的是“我喊道”。舅妈能听见这句抗议。感叹号也让人感到这句话很有力。'),
        T('Deceit means deliberately misleading someone. Jane challenges the very fault her aunt named.',
          'deceit 指有意欺骗。舅妈指责她骗人，简直接否认这一点。')),
      excerpt(2,'It was the hardest battle I had fought, and the first victory I had gained','这是我打过的最艰难的一仗，也是我头一次获胜。','victory',
        T('Mrs. Reed has left. Jane calls the argument a battle. She also remembers the regret that followed.',
          '里德太太已经走了。简把争执比作一场战斗。她还记得胜利之后的懊悔。'),
        T('Victory means winning. By calling it her first victory, Jane looks back at what the argument meant in her life.',
          'victory 是胜利。“第一次”说明简在回想那次争执在自己一生中的位置。'))
    ],
    clip:'“Deceit is not my fault!” I cried out in a savage, high voice.',
    cn:'“我可没有撒谎的毛病！”我喊道，声音又尖又凶。'
  },
  {
    num:'08', chapter:T('Chapter 8','第八章'), place:T('Lowood','洛伍德学校'),
    title:T('Chapter 8 · A decision Jane keeps to herself','第八章 · 简在心里下定决心'),
    cues:[[0,'I resolved','我心里'],[3.08,'that I would','要尽量'],[5.28,'most correct','尽量说得']],
    reader:T('LibriVox · Jennifer Stearns','朗读 · Jennifer Stearns'),
    context:T('Jane has been called a liar in front of the school. By the fire, Miss Temple invites her to tell her side.',
      '简在全校面前被指责说谎。谭波尔小姐在炉火旁听她申辩。'),
    featured:1,
    lines:[
      excerpt(0,'“Because I have been wrongly accused; and you, ma’am, and everybody else, will now think me wicked.”',
        '因为我受了冤枉。您和大家现在都会觉得我是坏孩子。','accused',
        T('Ma’am addresses Miss Temple. Jane tells her what she fears. The teacher’s next answer reassures her.',
          'ma’am 是简对谭波尔小姐的称呼。简说出了担心，老师接着出言安慰。'),
        T('Accused means blamed for something. Wrongly tells us Jane disputes the charge.',
          'accused 指受到指责。wrongly 说明简认为自己受了冤枉。')),
      excerpt(1,'I resolved, in the depth of my heart, that I would be most moderate—most correct',
        '我心里打定主意，要尽量克制，尽量说得准确。','moderate',
        T('In the depth of my heart places this decision inside Jane. She pauses to organize her story before speaking.',
          '“在内心深处”点明这是简的决心。她先想了一会儿，理清头绪才开口。'),
        T('Moderate here means restrained. The repeated most stresses how carefully she wants to speak.',
          'moderate 在这里指克制。连用两次 most，突出她想把话说得多么谨慎。')),
      excerpt(2,'I told her all the story of my sad childhood.',
        '我把童年的不幸遭遇全都讲给了她听。','told',
        T('Miss Temple hears the story. Readers get Jane’s later summary here. We cannot reconstruct every word she used.',
          '谭波尔小姐听到了经过。读者在这里读到的是简后来的概述。我们无法还原她当时说的每个字。'),
        T('Told reports an act of speaking. Unlike a direct quotation, it can cover a long talk in one line.',
          'told 表示讲过。用它来转述，一句话就能概括一大段谈话。'))
    ]
  },
  {
    num:'23', chapter:T('Chapter 23','第二十三章'), place:T('Thornfield','桑菲尔德府'),
    title:T('Chapter 23 · Jane speaks in the orchard','第二十三章 · 简在果园里说的话'),
    cues:[[0,'“I am no bird','我不是鸟'],[2.1,'and no net','也没有网'],[4.82,'I am a free','我是自由'],[7.25,'with an','有自己的'],[9.98,'which I','现在我']],
    reader:T('LibriVox · Peter of Buckinghamshire England','朗读 · Peter of Buckinghamshire England'),
    context:T('Jane works for Mr. Rochester as a governess, a teacher in his home. At first, she thinks he will marry someone else. By the last two lines, they are engaged.',
      '简在罗切斯特先生家做家庭教师。起初，她以为他将与别人结婚。读到后两句时，两人已经订婚。'),
    featured:0,
    lines:[
      excerpt(0,'“I am no bird; and no net ensnares me; I am a free human being with an independent will, which I now exert to leave you.”',
        '我不是鸟，也没有网能困住我。我是自由的人，有自己的意志。现在我决定离开你。','ensnares',
        T('Rochester compares her to a bird. Jane answers him directly. He responds by speaking of her will.',
          '罗切斯特把她比作鸟。简当面回应，他接着也谈到她的意志。'),
        T('Ensnares means traps. Repeating no rejects both the bird and the net. Jane claims the power to decide.',
          'ensnares 指困住。两个 no 先否定鸟，再否定网。简强调自己能做决定。')),
      excerpt(1,'“And so,” thought I, “could I with you.”','我心想，我也愿意和你坐到天亮。','thought I',
        T('Later he says he could sit with her until morning. Quotation marks frame her reply, yet thought I keeps it private.',
          '后来他说愿意陪她坐到天亮。她的回应虽有引号，插在中间的“我想”却说明这只是心声。'),
        T('Thought I means I thought. The verb between the quotation marks tells us how to read the line.',
          'thought I 就是 I thought，意思是“我想”。读两段引语之间的动词，就知道这话有没有说出口。')),
      excerpt(2,'I should have said so, perhaps','要不是那道闪电，我也许就说出口了。','perhaps',
        T('The sentence continues with a flash of lightning. Looking back, Jane imagines what she might have said.',
          '原句后半截写到一道闪电。简回忆时设想，若没有闪电打断，自己可能会开口。'),
        T('Perhaps means “maybe.” Here “should have” can mean “would have.” The line alone cannot prove regret.',
          'perhaps 是“也许”。这里的 should have 可以理解为“本来会”。单凭这句话，不能断定她后悔了。'))
    ]
  }
];
const comparisons = [
  [T('In Chapter 4, Jane denies a charge to her aunt. In Chapter 23, she rejects Rochester’s picture of her as a bird.',
    '第四章，简当面否认舅妈的指责。第二十三章，她不接受罗切斯特把她比作鸟。'),
   T('First reading · I noticed Jane saying “no” both times. I thought speaking up always meant refusing something.',
    '初读 · 我注意到简两次都在说“不”。我以为她每次为自己开口，都是在拒绝什么。'),
   T('Revision · In Chapter 4, Jane denies a charge. In Chapter 24, she proposes earning her own pay. Speaking up can also mean setting her own terms.',
    '修订 · 第四章，简否认指责。第二十四章，她主动提出靠教书挣钱。为自己开口，还可以是提出自己的条件。')],
  [T('In Chapter 8, Jane plans a careful account for a teacher. In Chapter 23, she answers a comparison on the spot.',
    '第八章，简理清头绪再向老师陈述。第二十三章，她听见那个比喻，马上作答。'),
   T('First reading · I took Jane’s quick answer in Chapter 23 as a sign that she had grown bolder.',
    '初读 · 简在第二十三章答得那么快，我以为她胆子更大了。'),
   T('Revision · Jane chooses her words in Chapter 8 and plans her pay in Chapter 24. Her quick protest in Chapter 23 is only one way she takes charge.',
    '修订 · 第八章，简斟酌说法。第二十四章，她安排自己的收入。第二十三章的当面抗议，只是她自己做主的一种方式。')]
];
rooms.forEach(r => {
  r.tab = T(r.chapter.en+' · '+r.place.en, r.chapter.zh+' · '+r.place.zh);
  r.track = T('▶ '+r.chapter.en+' · MP3','▶ '+r.chapter.zh+' · 录音');
  const featured = r.lines[r.featured];
  r.clip ??= featured.text;
  r.cn ??= featured.gloss;
  r.lines.forEach(line => {
    line.tag = T(r.chapter.en+' · '+roles[line.type].en, r.chapter.zh+' · '+roles[line.type].zh);
  });
});
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const windows = [...document.querySelectorAll('.portals button')];
const tabs = [...$('tabs').children];
const pairs = [...$('pair').children];
let room=0, focus=rooms[0].featured, pageFocus=focus, heard=false, expanded=false, pair=0, zoom=false;
let touring=!reduced.matches, timer=0, inView=true, cue=0;
const saved=new Set();
const player = new Audio();
let playing=false;
// Each cue pairs a phrase in the English clip with its sense in Chinese.
// Keep the full passage readable as one block, including its punctuation.
function phraseLine(id,text,column){
  const target=$(id), cues=rooms[room].cues;
  const starts=cues.map(c=>text.indexOf(c[column]));
  target.replaceChildren(text.slice(0,starts[0]));
  starts.forEach((start,i)=>item(target,'span','phrase',text.slice(start,starts[i+1])));
}
function lightPhrase(i){
  cue=i;
  for(const id of ['original','translation']){
    $(id).querySelectorAll('.phrase').forEach((span,k)=>span.classList.toggle('lit',i===k));
  }
}
function stopClip(){
  player.pause();
  playing=false;
  $('theatre').classList.remove('listening');
  $('progress').style.transform='scaleX(0)';
  say('listen',labels.listen);
}
function failed(){
  stopClip();
  $('error').hidden=false;
}
player.onended=()=>{
  stopClip();
  $('progress').style.transform='scaleX(1)';
  lightPhrase(rooms[room].cues.length-1);
};
player.onerror=failed;
player.ontimeupdate=()=>{
  if(!playing || !player.duration)return;
  $('progress').style.transform='scaleX('+player.currentTime/player.duration+')';
  const index=rooms[room].cues.filter(c=>player.currentTime>=c[0]).length-1;
  if(index!==cue) lightPhrase(index);
};
$('listen').onclick=()=>{
  setTour(false);
  if(playing) return stopClip();
  Lab.stopSpeech();
  $('error').hidden=true;
  playing=true;
  lightPhrase(0);
  $('progress').style.transform='scaleX(0)';
  $('theatre').classList.add('listening');
  say('listen',labels.stop);
  player.src=assets+rooms[room].num+'.mp3';
  player.play().catch(err=>{ if(err.name!=='AbortError') failed(); });
};
function schedule(){
  clearTimeout(timer);
  if(!touring || !inView || document.hidden)return;
  const count=rooms[room].cues.length;
  timer=setTimeout(()=>{
    if(cue+1<count) lightPhrase(cue+1);
    else chooseRoom((room+1)%rooms.length);
    schedule();
  },Math.max(2300,7800/count));
}
function setTour(on){
  touring=on;
  // Don't announce every offscreen desk update during the automatic tour.
  for(const id of ['count','note']) $(id).setAttribute('aria-live',on?'off':'polite');
  $('theatre').classList.toggle('playing',on);
  say('tour',on?labels.pause:labels.play);
  if(on) $('error').hidden=true;
  schedule();
}
function renderTour(){
  const r=rooms[room];
  windows.forEach((b,i)=>press(b, i===room));
  say('speaker',r.title);
  phraseLine('original',r.clip,1);
  phraseLine('translation',r.cn,2);
  lightPhrase(cue);
  say('reader',r.reader);
  say('listen',playing?labels.stop:labels.listen);
  if(!reduced.matches) $('passage').animate?.([{opacity:.75,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:360});
}
function chooseRoom(i){
  stopClip();
  $('error').hidden=true;
  room=i;
  cue=0;
  pageFocus=rooms[i].featured;
  focus=heard?rooms[i].lines.findIndex(l=>l.type===0):pageFocus;
  renderTour();
  renderDesk();
}
windows.forEach(b=>b.onclick=()=>{
  setTour(false);
  heard=false;
  chooseRoom(+b.dataset.room);
});
tabs.forEach(b=>b.onclick=()=>{
  setTour(false);
  chooseRoom(+b.dataset.room);
});
$('tour').onclick=()=>{stopClip();setTour(!touring);};
$('replay').onclick=()=>{heard=false;chooseRoom(0);setTour(true);};
$('enter').onclick=()=>{
  setTour(false);
  heard=false;
  pageFocus=focus=rooms[room].featured;
  renderDesk();
};
$('passage').addEventListener('click',()=>setTour(false));
$('theatre').addEventListener('focusin',e=>{
  if(e.target.closest('.portals,#listen,#enter')) setTour(false);
});
// Keep the shared read-aloud voice and the recording from talking over each other.
document.addEventListener('click',e=>{
  if(e.target.closest('.lab-hsay,.lab-player')){
    if(playing)stopClip();
    setTour(false);
  }
},true);
document.addEventListener('dblclick',e=>{
  if(!e.target.closest('.je') || e.target.closest('button,a,textarea'))return;
  if(playing)stopClip();
  setTour(false);
},true);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(playing)stopClip();
    setTour(false);
  }
});
$('desk').addEventListener('focusin',()=>setTour(false));
$('desk').addEventListener('click',()=>setTour(false));
reduced.addEventListener('change',e=>{if(e.matches)setTour(false);});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && playing)stopClip();
  schedule();
});
new IntersectionObserver(([e])=>{
  inView=e.isIntersecting;
  if(!inView){
    setTour(false);
    if(playing)stopClip();
  }
  else schedule();
},{threshold:0}).observe($('theatre'));

function item(parent,tag,cls,text,lang){
  const el=document.createElement(tag);
  if(cls) el.className=cls;
  if(lang) el.lang=lang;
  el.textContent=text;
  parent.append(el);
  return el;
}
function addGloss(parent,text){
  const gloss=item(parent,'span','small glossLine','');
  item(gloss,'span','pline glossLabel',L(labels.paraphrase));
  gloss.append(' ');
  item(gloss,'span','pline',text,'zh-Hans');
}
const leaves = [0,1,2].map(i=>{
  const b=item($('lines'),'button','leaf','');
  b.onclick=()=>{
    setTour(false);
    focus=i;
    renderDesk();
  };
  return b;
});
function renderDesk(){
  const r=rooms[room], line=r.lines[focus];
  tabs.forEach((b,i)=>press(b,i===room));
  say('context',r.context);
  press($('all'),!heard);
  press($('heard'),heard);
  say('count',heard?labels.voice:labels.page);
  say('lens',heard?(room===1?labels.summary:labels.direct):labels.explore);
  leaves.forEach((b,i)=>{
    const l=r.lines[i];
    b.replaceChildren();
    b.removeAttribute('aria-label');
    press(b,i===focus);
    b.disabled=heard && l.type!==0;
    if(b.disabled){
      item(b,'span','pline',L(l.type===1?labels.private:room===1?labels.reported:labels.later));
      return;
    }
    const lineText=item(b,'span','pline enline','','en');
    if(i!==focus) lineText.textContent=l.text;
    else {
      const pos=l.text.indexOf(l.word);
      lineText.append(l.text.slice(0,pos));
      item(lineText,'mark','',l.word);
      lineText.append(l.text.slice(pos+l.word.length));
    }
    addGloss(b,l.gloss);
    if(i===focus) item(b,'span','label pline',L(roles[l.type]));
    const name=Lab.lang==='zh'?L(labels.paraphrase)+' · '+l.gloss:l.text;
    b.setAttribute('aria-label',i===focus?name+' · '+L(roles[l.type]):name);
  });
  say('role',roles[line.type]);
  $('word').textContent=line.word;
  say('reason',line.reason);
  say('meaning',line.meaning);
  say('save',saved.has(line)?labels.remove:labels.add);
  press($('save'),saved.has(line));
}
function filter(value){
  setTour(false);
  if(heard===value) return;
  heard=value;
  if(heard){
    pageFocus=focus;
    focus=rooms[room].lines.findIndex(l=>l.type===0);
  } else focus=pageFocus;
  renderDesk();
}
$('heard').onclick=()=>filter(true);
$('all').onclick=()=>filter(false);
function renderGloss(){
  const host=$('gloss');
  host.replaceChildren();
  if(!saved.size) item(host,'p','small',L(labels.empty));
  rooms.forEach((r,i)=>r.lines.forEach((l,k)=>{
    if(!saved.has(l))return;
    const card=item(host,'button','saved','');
    card.setAttribute('aria-label',L(l.tag)+' · '+l.word+' · '+L(l.meaning));
    item(card,'span','label pline',L(l.tag));
    item(card,'strong','pline',l.word,'en');
    item(card,'span','pline',L(l.meaning));
    card.onclick=()=>{
      heard=false;
      chooseRoom(i);
      focus=k;
      renderDesk();
      leaves[k].focus({preventScroll:true});
      leaves[k].scrollIntoView({block:'center'});
    };
  }));
}
$('save').onclick=()=>{
  const l=rooms[room].lines[focus];
  if(saved.has(l)) saved.delete(l); else saved.add(l);
  renderGloss();
  renderDesk();
};
$('clear').onclick=()=>{
  saved.clear(); heard=false;setTour(false);chooseRoom(0);renderGloss();
};
function renderPair(){
  $('open').hidden=!expanded;
  $('shut').hidden=expanded;
  $('rewrite').hidden=!expanded;
  $('turn').setAttribute('aria-expanded',String(expanded));
  say('turn',expanded?labels.close:labels.open);
  pairs.forEach((b,i)=>press(b,i===pair));
  say('earlier',comparisons[pair][0]);
  say('example',comparisons[pair][expanded?2:1]);
}
pairs.forEach((b,i)=>b.onclick=()=>{pair=i;renderPair();});
$('turn').onclick=()=>{expanded=!expanded;renderPair();};
let previousComparison=null;
function forgetReset(){
  previousComparison=null;
  $('undoPair').hidden=true;
}
for(const id of ['draft','claim']) $(id).addEventListener('input',forgetReset);
$('resetPair').onclick=()=>{
  if(!expanded && pair===0 && !$('draft').value && !$('claim').value)return;
  previousComparison={expanded,pair,draft:$('draft').value,claim:$('claim').value};
  expanded=false;
  pair=0;
  $('draft').value=$('claim').value='';
  $('undoPair').hidden=false;
  renderPair();
};
$('undoPair').onclick=()=>{
  if(!previousComparison)return;
  ({expanded,pair}=previousComparison);
  $('draft').value=previousComparison.draft;
  $('claim').value=previousComparison.claim;
  forgetReset();
  renderPair();
  $('resetPair').focus();
};
const times=[...$('times').children];
function showMoment(index){
  times.forEach((b,i)=>press(b,i===index));
  $('then').hidden=index!==0;
  $('now').hidden=index!==1;
}
times.forEach((b,i)=>b.onclick=()=>showMoment(i));
showMoment(1);
function renderPortrait(){
  $('art').alt=L(labels.alt);
  $('frame').classList.toggle('zoomed',zoom);
  say('zoom',zoom?labels.back:labels.zoom);
  press($('zoom'),zoom);
}
$('zoom').onclick=()=>{zoom=!zoom;renderPortrait();};
$('art').onerror=()=>{$('frame').hidden=true;$('zoom').hidden=true;};
function render(){
  if(!Lab.topic) document.title=document.querySelector('h1').textContent+' · '+L(Lab.UI.home);
  document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  if(Lab.subject) document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
  $('recordings').replaceChildren();
  // Reserve the longest passage at this width so the play button stays still during the tour.
  $('sheets').querySelectorAll('[aria-hidden]').forEach(node=>node.remove());
  rooms.forEach((r,i)=>{
    const sizing=item($('sheets'),'div','','');
    sizing.setAttribute('aria-hidden','true');
    item(sizing,'p','label',L(r.title));
    item(sizing,'blockquote','',r.clip,'en');
    addGloss(sizing,r.cn);
    windows[i].children[1].textContent=L(r.chapter);
    windows[i].children[2].textContent=L(r.place);
    tabs[i].textContent=L(r.tab);
    item($('recordings'),'a','pline',L(r.track)).href=
      'https://archive.org/download/jane_eyre_librivox/jane_eyre_'+r.num+'_bronte_64kb.mp3';
  });
  setTour(touring);
  renderTour();renderDesk();renderGloss();renderPair();renderPortrait();
}
Lab.onLang(render);
render();
// Before publication, the shared catalog omits upcoming lessons from its navigation.
Lab.ready(()=>{
  const crumb=document.querySelector('.lab-nav .crumb');
  const entry=Lab.subject?.soon?.find(t=>t.id===document.body.dataset.topic);
  if(!Lab.topic && crumb && entry && !crumb.querySelector('.t')){
    const title=item(crumb,'span','t','/ ');
    const name=item(title,'span','',entry.en);
    name.dataset.zh=entry.zh;
    Lab.translate(title);
  }
});

function question(q,correct,b,c,explain){
  return {q,options:[correct,b,c],answer:0,explain};
}
const quiz=[
  question(T('Who is the “I” remembering Gateshead?','回忆盖茨黑德府往事的“我”是谁？'),
    T('Jane, telling her story later','后来讲述往事的简'),
    T('Charlotte Brontë speaking as herself','在讲自己经历的夏洛蒂·勃朗特'),
    T('Mrs. Reed telling Jane’s story','讲述简的故事的里德太太'),
    T('Brontë wrote the novel. Jane is the first-person narrator who remembers her childhood.','勃朗特创作了小说。简是回忆童年的第一人称叙述者。')),
  question(T('Which path follows the order of the three scenes?','哪一项符合这三个场景出现的先后顺序？'),
    T('Gateshead → Lowood → Thornfield','盖茨黑德府 → 洛伍德学校 → 桑菲尔德府'),
    T('Lowood → Gateshead → Thornfield','洛伍德学校 → 盖茨黑德府 → 桑菲尔德府'),
    T('Thornfield → Lowood → Gateshead','桑菲尔德府 → 洛伍德学校 → 盖茨黑德府'),
    T('Jane faces her aunt in Chapter 4. She speaks to Miss Temple in Chapter 8 and answers Rochester in Chapter 23.','第四章，简面对舅妈。第八章，她向老师申辩。第二十三章，她回应罗切斯特。')),
  question(T('Which clue shows that Jane’s aunt hears her protest?','哪处提示能说明舅妈听得见简的抗议？'),
    T('“I cried out” after the protest','抗议后面写着“我喊道”'),
    T('The first-person pronoun I','第一人称代词“我”'),
    T('The word victory in the next reflection','后来回想时用的“胜利”一词'),
    T('Cried out reports an audible action. Jane also uses I for thoughts she keeps private.','“喊道”写的是可以听见的动作。简写心声时也会用“我”。')),
  question(T('Jane resolves to be moderate in Chapter 8. What is she deciding to do?','第八章，简暗下决心要克制。她准备怎样做？'),
    T('Give a careful account of what happened','谨慎、准确地陈述经过'),
    T('Keep her childhood story entirely secret','绝口不谈自己的童年'),
    T('Ask Helen to speak in her place','让海伦替自己陈述'),
    T('Jane takes time to organize her story before telling Miss Temple what happened.','简先理清头绪，再向谭波尔小姐说明经过。')),
  question(T('Jane sums up a conversation in Chapter 8. What does her summary tell us?',
    '第八章，简写自己把经历全讲了。读者从这句概述中能知道什么？'),
    T('She spoke about her childhood.','她讲了童年的经历。'),
    T('Every word she used','她所用的每一个字'),
    T('Everything Miss Temple was thinking','谭波尔小姐当时所有的想法'),
    T('“Told” sums up the conversation. We know the subject but cannot recover Jane’s exact words.','“讲了”概括了整段谈话。我们知道她讲了什么，却无法还原每一句原话。')),
  question(T('Jane wishes she could stay until morning. Which clue shows that she keeps this thought private?',
    '简想陪罗切斯特坐到天亮。哪处线索说明她没有说出口？'),
    T('The words “thought I” between the two parts','两段引语之间的“我想”'),
    T('The quotation marks around the reply','回应两旁的引号'),
    T('The word “you” in the reply','回应里的“你”字'),
    T('“Thought I” introduces a silent answer. Jane recalls that lightning interrupted her before she could speak.','“我想”引出的是心声。简回忆说，还没等她开口，一道闪电就打断了她。')),
  question(T('What makes the last chapter strong evidence for looking back?','结尾的哪一处最能说明简是在回顾往事？'),
    T('Jane says she has now been married ten years.','简说自己到现在已经结婚十年。'),
    T('Jane uses the word I.','简使用了“我”字。'),
    T('The chapter has a number.','这一章标有章号。'),
    T('In the orchard, Jane has yet to marry. By the time she tells the story, ten years of marriage have passed.','在果园里，简还没有结婚。到她讲述往事时，婚后已过了十年。')),
  question(T('Which revision uses Chapter 24 to rethink Jane’s independence?','哪种修订用第二十四章的证据重新理解了简的独立？'),
    T('Her plan to keep earning money shows she can make choices while staying.','她打算继续挣钱，可见留下来也能自己做主。'),
    T('Accepting the proposal means Jane has agreed to depend on him for everything.','答应求婚，说明简同意事事依靠罗切斯特。'),
    T('Her refusal of the bird comparison proves she leaves that night.','她否认自己是鸟，证明她当晚就离开了。'),
    T('Jane plans to teach and pay for her clothes. She can accept the proposal and still set terms.','简打算靠教书挣钱买自己的衣服。她答应了求婚，也提出了自己的条件。'))
];
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const questionText=$('quiz').querySelector('.qtext');
questionText.tabIndex=-1;
const feedback=$('quiz').querySelector('.feedback');
feedback.classList.add('pline');
feedback.setAttribute('role','status');
feedback.tabIndex=-1;
feedback.setAttribute('aria-describedby','explanation');
$('quiz').querySelector('.explain').id='explanation';
$('quiz').querySelector('.qnext').classList.add('pline');
$('quiz').addEventListener('click',e=>{
  if(e.target.closest('.opt')){
    feedback.focus({preventScroll:true});
    $('explanation').scrollIntoView({block:'nearest'});
  }
  if(e.target.closest('.qnext')) questionText.focus();
});

// Include collapsed pages, alternative readings, word entries and every language of each clip.
document.querySelectorAll('.je [data-zh]').forEach(el=>T(el.dataset.en??el.textContent,el.dataset.zh));
document.querySelectorAll('.je textarea').forEach(el=>T(el.dataset.enPh??el.placeholder,el.dataset.zhPlaceholder));
const raw=[];
document.querySelectorAll('.je [lang]:not([data-zh])').forEach(el=>{
  if(el.textContent) raw.push([el.textContent,el.lang.startsWith('zh')?'zh':'en']);
});
rooms.forEach(r=>{
  raw.push([r.clip,'en'],[r.cn,'zh']);
  r.lines.forEach(l=>raw.push([l.text,'en'],[l.gloss,'zh'],[l.word,'en']));
});
function rows(pairs){
  return pairs.flatMap(p=>[[p.en,'en'],[p.zh,'zh']]);
}
const unique=new Map(), probe=document.createElement('p');
for(const [text,code] of [...rows(copy),...raw]){
  probe.textContent=text;
  const unit=Lab.readUnits?.(probe);
  const lang=unit?.lang??code;
  for(const part of unit?.parts??[text]){
    unique.set(lang+part,[part,lang]);
  }
}
Lab.readAll(()=>Array.from(unique.values()));
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(rows(quiz.flatMap(q=>[q.q,...q.options,q.explain])));
  Lab.registerPool(rows([Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,...quiz.map(q=>({
    en:Lab.UI.wrong.en+q.options[0].en,zh:Lab.UI.wrong.zh+q.options[0].zh
  }))]).flatMap(([t,l])=>{
    probe.textContent=t;
    const unit=Lab.readUnits?.(probe);
    return (unit?.parts??[t]).map(part=>[part,unit?.lang??l]);
  }));
}
})();

