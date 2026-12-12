(() => {
'use strict';
const $ = id => document.getElementById(id);
const texts = [];
const pair = (en,zh) => { const words = {en,zh}; texts.push(words); return words; };
const put = (id, words) => { $(id).textContent = Lab.L(words); };
const stages = [
  [pair('Outside · 101.9 cm tall','外壁 · 通高 101.9 厘米'),
   pair('Light catches a pair of eyes','光落在一双兽眼上'),
   pair('Look below the rim. A ridge divides a raised animal face. Slide inward to find writing on the other side.',
        '看鼎口下方。一道凸棱把兽面分成两半。滑动滑块，看看内壁上的字。')],
  [pair('Inside · 19 columns','内壁 · 19 行'),
   pair('Start on the right','从最右边读起'),
   pair('The frame surrounds three signs in the first column. Follow them downward. The top one, 王, has a broad base.',
        '亮框圈出了第一行里的三个字。从上往下看，最上面的“王”字，底下一横很厚。')],
  [pair('Three signs · One speaker','三个字 · 一位说话人'),
   pair('King Kang speaks to Yu','周康王对盂说话'),
   pair('The three signs now run across. They introduce a royal speech. The king gives Yu duties and reminds him to carry them out.',
        '这里把三个字横排。“王若曰”引出了王的话。康王任命盂，还叮嘱他尽职。')]
];
const pause = pair('Pause','暂停'), replay = pair('Replay','重播'), resume = pair('Resume','继续');
const views = [pair('Vessel','器物'),pair('Rubbing','标注拓片'),pair('Meaning','今译')];
// All coordinates refer to the same 1200 × 1255 reading grid on the Commons facsimile.
// Boundaries follow the signs rather than equal subdivisions of a column.
const king = pair('King Kang','周康王'), yu = pair('Yu','盂');
const passages = [
  {
    tab:pair('Order','任命'), actor:king, verb:pair('appoints','任命'), target:yu,
    x:1108, w:46, y:[586,666,739], color:'#e7b352', signs:'令盂',
    key:pair('1 · Order','第 1 行 · 任命'),
    column:pair('Column 1 · The recipient','第 1 行 · 受命者'),
    line:pair('令盂 · The king appoints Yu','令盂 · 王任命盂'),
    gloss:pair('Here 令 means “appoint.” The second sign, 盂, names Yu, the noble who receives the order. The opening places the king at Zongzhou.',
               '这里的“令”相当于“命”，表示任命。“盂”是受命的贵族。开头还交代了地点，王当时在宗周。'),
    record:pair('Column 1 says the king appointed Yu at Zongzhou.','第 1 行记载，周王在宗周任命盂。'),
    ideas:[pair('This suggests that the king could assign duties to nobles.','由此推断，周王可以给贵族安排职务。'),
           pair('Naming Yu suggests it mattered who received the order.','特意写出盂的名字，可能是为了明确谁来负责。')]
  },
  {
    tab:pair('Gifts','赏赐'), actor:king, verb:pair('rewards','赏赐'), target:yu,
    x:329, w:57, y:[992,1069,1138], color:'#70dcda', signs:'车马',
    key:pair('14 · Gifts','第 14 行 · 赏赐'),
    column:pair('Column 14 · Part of the gift list','第 14 行 · 赏赐清单节选'),
    line:pair('车马 · A chariot and horses','车马 · 赏给盂的车和马'),
    gloss:pair('The king lists gifts, including a chariot and horses. These are things Yu receives. Compare the very different wording of the warning in column 18.',
               '王列出了赏赐，其中有车和马。这是盂得到的东西。再对照第 18 行，听听王叮嘱盂时的语气。'),
    record:pair('Column 14 lists a chariot and horses among the king’s gifts to Yu.','第 14 行写到，周王赏给盂车马。'),
    ideas:[pair('A royal appointment could come with valuable gifts.','这说明王在任命贵族时，也可能赐给他们贵重物品。'),
           pair('Listing the gifts suggests Yu wanted the king’s favor remembered.','盂把赏赐一一记下，可能想让后人记住王的恩惠。')]
  },
  {
    tab:pair('Counsel','告诫'), actor:king, verb:pair('warns','告诫'), target:yu,
    x:114, w:54, y:[761,830,923,992,1068], color:'#fd9878', signs:'勿废朕令',
    key:pair('18 · Counsel','第 18 行 · 告诫'),
    column:pair('Column 18 · A final warning','第 18 行 · 最后的叮嘱'),
    line:pair('勿废朕令 · Do not neglect my order','勿废朕令 · 不要违背我的命令'),
    gloss:pair('勿 means “do not.” Here 朕 means “my,” and 令, like 命, means “order.” The words tell us what the king expected. We need other records to learn what Yu actually did.',
               '“勿”就是“不要”，“朕”在这里是“我的”，“令”同“命”，指命令。这句话告诉我们王对盂的要求。盂后来做得怎样，还得找别的证据。'),
    record:pair('In column 18 the king tells Yu to follow his order.','第 18 行里，王嘱咐盂不可违背王命。'),
    ideas:[pair('The king seems to have expected continued service after the appointment.','由此看来，任命以后，王还期望盂继续尽职。'),
           pair('Repeating the order may have stressed Yu’s responsibility.','王再次叮嘱，可能是为了强调盂的责任。')]
  },
  {
    tab:pair('Memory','纪念'), actor:yu, verb:pair('honors','作鼎纪念'), target:pair('Nangong','南公'),
    x:48, w:59, y:[291,375,454,524,606,682,768,845], color:'#ccb1ff', signs:'用作祖南公宝鼎',
    key:pair('19 · Memory','第 19 行 · 纪念'),
    column:pair('Column 19 · The dedication','第 19 行 · 作器之辞'),
    line:pair('用作祖南公宝鼎 · A ding for Nangong','用作祖南公宝鼎 · 为祖先南公作鼎'),
    gloss:pair('Here the account turns to Yu’s response. He honors his ancestor Nangong by having this ding made. The same Yu who received the order now commemorates it.',
               '这里写的是盂的回应。他请人铸鼎，纪念祖先南公。前面受命的是盂，后来用鼎记下这件事的也是盂。'),
    record:pair('In column 19 Yu dedicates the ding to his ancestor Nangong.','第 19 行记载，盂为祖先南公作鼎。'),
    ideas:[pair('The commission may have become part of Yu’s family memory.','这次受命的经历可能成了盂家族的共同记忆。'),
           pair('A ritual vessel could help a family remember royal service.','一件礼器也可能帮家族记住为王室效力的经历。')]
  }
];
const complete = pair('All four passages inked. Compare what Yu received with what he had made.','四段都拓好了。比较一下，盂得到了什么，又请人做了什么。');
const progress = pair('Passages inked','已拓完的片段');
const silent = pair('Audio is unavailable. You can still edit both lines.','语音暂时不可用，仍可编辑两行展签。');
const empty = pair('Write a line first, or restore the example.','先写一行，或点“恢复示例”。');
const restored = pair('Both sample lines are back.','已恢复两行示例。');
const angles = [pair('First inference','第一种推断'), pair('Second inference','第二种推断')];
const hearing = pair('Reading your label…','正在朗读展签…');
const read = pair('Label read aloud.','展签已读完。');
const stopVoice = pair('Stop reading','停止朗读');
const listen = pair('Hear label','听展签');
const fullPhoto = pair('See full photo','查看全貌'), detailPhoto = pair('Zoom in on the eyes','放大看兽眼');
const zoomText=()=>put('zoom',$('lens').classList.contains('closeup')?fullPhoto:detailPhoto);
$('zoom').onclick=()=>{$('lens').classList.toggle('closeup');zoomText();};

// Reuse the original sign shapes even where the reading copy uses a modern character.
function signImage({x,w,y},i){
  const h = y[i+1]-y[i];
  return `<svg aria-hidden="true" viewBox="${x-4} ${y[i]-4} ${w+8} ${h+8}" preserveAspectRatio="xMidYMid meet" overflow="hidden">
    <svg x="${x}" y="${y[i]}" width="${w}" height="${h}" viewBox="${x} ${y[i]} ${w} ${h}" overflow="hidden">
      <image href="zhou-yu-ding-commission/inscription.jpg" width="1200" height="1255" preserveAspectRatio="none"/>
    </svg></svg>`;
}
$('opening').innerHTML = Array.from('王若曰',(c,i) =>
  '<div>'+signImage({x:1102,w:52,y:[745,806,885,943]},i)+'<span>'+c+'</span></div>').join('');

const motion = matchMedia('(prefers-reduced-motion: reduce)');
// Show the photograph in one piece, even when the JPEG arrives in several passes.
const portrait=$('portrait');
const revealPhoto=()=>portrait.classList.add('loaded');
portrait.addEventListener('load',revealPhoto,{once:true});
const photo=document.querySelector('.lens img');
if(photo.decode)photo.decode().then(revealPhoto,revealPhoto);
else if(photo.complete)revealPhoto();
else photo.addEventListener('load',revealPhoto,{once:true});
const clamp = v => Math.min(1, Math.max(0,v));
const ease = v => v*v*(3-2*v);
const rail = $('reveal'), modes = [...document.querySelectorAll('[data-stage]')];
let stage = -1, frame = 0, elapsed = 0, lastTime = null, playing = false, position = 0;
function show(value, force=false){
  if(!force && position===value && stage!==-1)return;
  position=value;
  const v = Math.round(value), i = v<29 ? 0 : v<74 ? 1 : 2;
  const inside = ease(clamp((value-12)/34)), meaning = ease(clamp((value-54)/40));
  const t = Math.PI*2*value/24;
  $('glint').setAttribute('cx',203-155*Math.cos(t));
  $('glint').setAttribute('cy',120-12*Math.sin(t));
  $('rim').style.strokeDashoffset = 7-value*100/24;
  $('vessel').style.opacity = 1-inside;
  $('sheet').style.opacity = inside*(1-meaning);
  $('sheet').style.transform = 'scale('+(0.78+inside*.22+meaning*.65)+')';
  $('phrase').style.opacity = meaning;
  $('phrase').style.transform = 'translateX('+(1-meaning)*25+'%) scale('+(.7+meaning*.3)+')';
  $('phrase').style.visibility = meaning ? 'visible':'hidden';
  if(!force && stage===i && $('amount').textContent===v+'%') return;
  rail.value = v;
  $('amount').textContent = v+'%';
  rail.setAttribute('aria-valuetext',Lab.L(views[i])+' '+v+'%');
  if(stage===i && !force) return;
  stage=i;
  ['stageNum','stageTitle','sceneNote'].forEach((id,k)=>put(id,stages[i][k]));
  modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
}
function playText(){ put('play',playing?pause:elapsed?resume:replay); }
function stop(reset=true){
  cancelAnimationFrame(frame);
  playing=false;
  lastTime=null;
  if(reset) elapsed=0;
  playText();
}
function tick(time){
  if(!playing) return;
  if(lastTime!==null) elapsed+=Math.min(80,time-lastTime);
  lastTime=time;
  // Hold the framed column briefly before lifting out the three signs.
  const v = elapsed<2400 ? elapsed/2400*12 : elapsed<4200 ?
    12+38*ease((elapsed-2400)/1800) : 50+50*ease(clamp((elapsed-6100)/2300));
  show(v);
  if(elapsed<8400) frame=requestAnimationFrame(tick);
  else stop();
}
function play(){
  if(!elapsed) show(0);
  playing=true;
  playText();
  frame=requestAnimationFrame(tick);
}
$('play').onclick=()=>{preSlide=null;playing?stop(false):play();};
$('home').onclick=()=>{preSlide=null;stop();show(0);};
modes.forEach(b=>b.onclick=()=>{preSlide=null;stop();show(+b.dataset.stage);});
let preSlide=null;
rail.addEventListener('pointerdown',e=>{
  if(!e.isPrimary || e.button!==0)return;
  preSlide={id:e.pointerId,position,elapsed,playing};
  stop();
});
function cancelSlide(e){
  if(!preSlide || (e?.pointerId!=null && preSlide.id!==e.pointerId))return;
  const prev=preSlide;
  preSlide=null;
  stop();
  elapsed=prev.elapsed;
  show(prev.position,true);
  if(prev.playing && !motion.matches)play();
  else playText();
}
window.addEventListener('pointerup',e=>{if(e.pointerId===preSlide?.id)preSlide=null;},true);
window.addEventListener('pointercancel',cancelSlide,true);
rail.addEventListener('lostpointercapture',cancelSlide);
rail.oninput=()=>{stop();show(+rail.value);};
motion.addEventListener('change',()=>{if(motion.matches)stop();});

// Keep a separate in-progress stroke so a cancelled touch never commits ink.
const pad=$('inkPad'), ink=passages.map(()=>new Set());
// Keep all four strips mounted so a new SVG image never has to load during a brush stroke.
const strips=passages.map(p=>{
  const row=document.createElement('div');
  row.className='strip';
  row.hidden=true;
  row.style.setProperty('--strip',p.signs.length*92+'px');
  row.innerHTML=Array.from(p.signs,(c,j)=>
    '<button type="button" data-sign="'+j+'">'+signImage(p,j)+'<span lang="zh-CN">'+c+'</span></button>').join('');
  pad.append(row);
  return row;
});
let selected=0, pinned=0, stroke=null;
passages.forEach((p,i)=>{
  for(const id of ['tabs','pick']){
    const b=document.createElement('button');
    b.type='button';
    b.onclick=()=>id==='tabs'?select(i):chooseLabel(i);
    $(id).append(b);
  }
  const mark=document.createElement('i');
  const h=p.y.at(-1)-p.y[0];
  mark.style.cssText=`--mark:${p.color};left:${p.x/12}%;top:${p.y[0]/12.55}%;width:${p.w/12}%;height:${h/12.55}%`;
  for(let j=0;j<p.signs.length;j++){
    const fill=document.createElement('b');
    fill.style.top=(p.y[j]-p.y[0])*100/h+'%';
    fill.style.height=(p.y[j+1]-p.y[j])*100/h+'%';
    mark.append(fill);
  }
  $('marks').append(mark);
  const number=document.createElement('span');
  number.style.cssText='--mark:'+p.color+';left:'+((p.x+p.w/2)/12)+'%;top:'+(i===2?p.y.at(-1):p.y[0])/12.55+'%';
  number.className=i===2?'below':'above';
  number.textContent=p.key.en.split(' ')[0];
  $('map').append(number);
  number.setAttribute('aria-hidden','true');
  const item=document.createElement('p');
  item.style.setProperty('--mark',p.color);
  $('legend').append(item);
});
function paint(){
  let total=0;
  passages.forEach((p,i)=>{
    const mark=$('marks').children[i];
    mark.classList.toggle('active',i===selected);
    const wet=(i===selected && stroke)?stroke.draft:ink[i];
    [...mark.children].forEach((fill,j)=>{
      fill.hidden=!wet.has(j);
      const button=strips[i].children[j];
      button.classList.toggle('wet',wet.has(j));
      button.setAttribute('aria-pressed',String(wet.has(j)));
    });
    const done=wet.size===p.signs.length;
    const item=$('legend').children[i];
    item.classList.toggle('done',done);
    item.classList.toggle('active',i===selected);
    if(done)total++;
  });
  const status=Lab.lang+total;
  if($('progress').dataset.status!==status){
    $('progress').dataset.status=status;
    $('progressText').textContent=total===4?'★ '+Lab.L(complete):Lab.L(progress);
    $('count').textContent=total===4?'':' · '+total+' / 4';
  }
}
function markSelected(id,index){
  $(id).querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
}
function select(i){
  stroke=null;
  selected=i;
  markSelected('tabs',i);
  const p=passages[i];
  for(const id of ['actor','verb','target','column','gloss'])put(id,p[id]);
  put('readingLine',p.line);
  strips.forEach((row,j)=>{row.hidden=j!==i;});
  paint();
}
function brush(e){
  if(!stroke || e.pointerId!==stroke.id)return;
  const button=document.elementFromPoint(e.clientX,e.clientY)?.closest('#inkPad button');
  if(!button){stroke.from=null;return;}
  const j=+button.dataset.sign;
  if(j===stroke.from)return;
  const from=stroke.from!=null && button.offsetTop===strips[selected].children[stroke.from].offsetTop ? stroke.from:j;
  if(j!==stroke.start)stroke.swept=true;
  for(let k=Math.min(j,from);k<=Math.max(j,from);k++)stroke.draft.add(k);
  if(!stroke.swept && ink[selected].has(j))stroke.draft.delete(j);
  stroke.from=j;
  paint();
}
pad.onpointerdown=e=>{
  if(stroke || e.button!==0 || !e.isPrimary)return;
  const button=e.target.closest('button');
  if(!button)return;
  stroke={id:e.pointerId,start:+button.dataset.sign,draft:new Set(ink[selected])};
  pad.setPointerCapture(e.pointerId);
  brush(e);
};
pad.onpointermove=brush;
pad.onpointerup=e=>{
  if(stroke?.id!==e.pointerId)return;
  brush(e);
  ink[selected]=stroke.draft;
  stroke=null;
  paint();
};
function cancelInk(e){
  if(stroke && (e?.pointerId==null || stroke.id===e.pointerId)){stroke=null;paint();}
}
pad.onlostpointercapture=pad.onpointercancel=cancelInk;
window.addEventListener('blur',()=>{cancelInk();cancelSlide();});
window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){cancelInk();cancelSlide();}
});
pad.onclick=e=>{
  // Pointer input commits on release. Native keyboard and assistive clicks have no tap count.
  const b=e.target.closest('button');
  if(e.detail || !b || stroke)return;
  const j=+b.dataset.sign;
  if(!ink[selected].delete(j))ink[selected].add(j);
  paint();
};
$('stamp').onclick=()=>{
  stroke=null;
  Array.from(passages[selected].signs,(_,j)=>ink[selected].add(j));
  paint();
};
$('clear').onclick=()=>{stroke=null;ink[selected].clear();paint();};
$('restart').onclick=()=>{ink.forEach(s=>s.clear());select(0);};
$('pin').onclick=()=>chooseLabel(selected);

// Drafts are private to each language, passage and inference. A comparison preserves edits.
const drafts=new Map();
let voiceRun=0, voiceTimer, speaking=false;
function finishVoice(message){
  ++voiceRun;
  clearTimeout(voiceTimer);
  speaking=false;
  put('listen',listen);
  $('voiceNote').textContent=message?Lab.L(message):'';
}
function cancelVoice(){
  const active=speaking;
  finishVoice();
  if(active)Lab.stopSpeech();
}
function draft(){
  const key=Lab.lang+pinned;
  if(!drafts.has(key)){
    const p=passages[pinned];
    drafts.set(key,{observed:Lab.L(p.record),ideas:p.ideas.map(Lab.L),angle:0});
  }
  return drafts.get(key);
}
function chooseLabel(i){
  cancelVoice();
  pinned=i;
  markSelected('pick',i);
  const d=draft();
  put('evidence',passages[i].line);
  $('observed').value=d.observed;
  $('inferred').value=d.ideas[d.angle];
  for(const id of ['observed','inferred'])$(id).scrollTop=0;
}
$('observed').oninput=e=>{cancelVoice();draft().observed=e.target.value;};
$('inferred').oninput=e=>{cancelVoice();const d=draft();d.ideas[d.angle]=e.target.value;};
$('angle').onclick=()=>{const d=draft();d.angle=1-d.angle;chooseLabel(pinned);put('voiceNote',angles[d.angle]);};
$('restore').onclick=()=>{drafts.delete(Lab.lang+pinned);chooseLabel(pinned);put('voiceNote',restored);};
$('listen').onclick=()=>{
  if(speaking)return cancelVoice();
  const lines=[$('observed').value,$('inferred').value].map(s=>s.trim()).filter(Boolean);
  if(!lines.length)return finishVoice(empty);
  const run=++voiceRun;
  speaking=true;
  put('listen',stopVoice);
  put('voiceNote',hearing);
  const next=()=>{
    clearTimeout(voiceTimer);
    // Without a local voice or a recording, the shared reader can finish without a callback.
    const check=()=>{
      if(run!==voiceRun)return;
      if(!Lab.speaking())return finishVoice(silent);
      voiceTimer=setTimeout(check,500);
    };
    voiceTimer=setTimeout(check,600);
    try{
      Lab.speak(lines.shift(),{onend:ok=>{
        if(run!==voiceRun)return;
        if(!ok)return finishVoice(Lab.speechHalted()?null:silent);
        if(lines.length)next();
        else finishVoice(read);
      }});
    }catch{finishVoice(silent);}
  };
  next();
};
Lab.onLang(()=>{
  zoomText();
  for(const b of pad.querySelectorAll('button')){
    const c=b.querySelector('span').textContent;
    b.setAttribute('aria-label',Lab.L({en:'Ink sign '+c,zh:'拓印“'+c+'”'}));
  }
  for(const sel of ['.lab-nav .home','.lab-nav .crumb a']){
    const link=document.querySelector(sel);
    if(link)link.setAttribute('aria-label',link.querySelector('span').textContent);
  }
  if(!Lab.topic)document.title=document.querySelector('h1').textContent+' · '+Lab.L(Lab.UI.home);
  for(const id of ['tabs','pick'])$(id).querySelectorAll('button').forEach((b,i)=>b.textContent=Lab.L(passages[i].tab));
  passages.forEach((p,i)=>{$('legend').children[i].textContent=Lab.L(p.key);});
  show(position,true);
  playText();
  select(selected);
  chooseLabel(pinned);
});
Lab.ready(()=>{if(!motion.matches)play();});
function question(q, options, explain){return {q,options,answer:0,explain};}
const questions=[
  question(pair('Where would you look for the words of the royal order?','要读王命，应看大盂鼎的哪里？'),
    [pair('On the inner wall','鼎腹内壁'),pair('Between the eyes on the outside','外壁兽面的两眼之间'),pair('Under a foot','鼎足底面')],
    pair('The inscription was cast inside. The masks around the neck form a decorative band.','铭文铸在鼎腹内壁。鼎口下的一圈兽面是装饰纹样。')),
  question(pair('The speech begins with 王若曰. Whose words follow?','“王若曰”引出了谁的话？'),
    [pair('King Kang’s','周康王'),pair('Yu’s','盂'),pair('Nangong’s','南公')],
    pair('王 means king. This formula introduces the king’s speech to Yu.','“王”点出说话的人。这句话引出康王对盂说的话。')),
  question(pair('What was the king doing when he commissioned Yu?','周王册命盂，是在做什么？'),
    [pair('A formal assignment of duties','正式任命盂，交代职责'),pair('A lesson on how to cast a ding','教盂如何铸鼎'),pair('A name for the museum','给博物馆取名')],
    pair('A commission assigned duties. The king expected Yu to help the royal house.','册命是正式的任命。王要求盂辅佐王室。')),
  question(pair('Which pair matches the inscription’s order: a gift, then a warning?','哪一组和铭文的顺序一致：先赏赐，后告诫？'),
    [pair('A chariot and horses / follow the order','车马／不可违背王命'),pair('A chariot / horses','车／马'),pair('Follow the order / horses','不可违背王命／马')],
    pair('The chariot and horses appear on the gift list in column 14. The warning comes in column 18.','车马列在第 14 行的赏赐中，告诫在第 18 行。')),
  question(pair('Why does the last column name Nangong?','最后一行为什么写到南公？'),
    [pair('Yu dedicated the ding to this ancestor.','盂为这位祖先作鼎。'),pair('He was receiving the king’s order.','他接受了王命。'),pair('He donated the ding in 1951.','他在 1951 年捐赠了大盂鼎。')],
    pair('Yu received the commission. At the end, Yu commemorates it and honors his ancestor Nangong.','盂是受命者。结尾写他作鼎纪念这件事，也纪念祖先南公。')),
  question(pair('A student says Yu must have followed every order. What is missing?','有人说盂一定执行了所有命令。还缺少什么？'),
    [pair('Evidence of what Yu actually did later','盂后来实际做了什么的证据'),pair('A clearer picture of the handles','更清楚的鼎耳照片'),pair('The height of the vessel','鼎的高度')],
    pair('An instruction shows an expectation. Records of later actions would help test the claim.','命令反映了王的要求。判断盂是否照做，要看他后来行动的记录。')),
  question(pair('Which statement is an inference from the inscription?','哪一句是根据铭文作出的推断？'),
    [pair('The family may have valued the memory of royal service.','盂的家族可能很看重为王室效力的经历。'),pair('The gift list mentions horses.','赏赐中写到了马。'),pair('The final column names Nangong.','最后一行写到了南公。')],
    pair('The text names horses and Nangong. Yu chose to record his service on a vessel for his ancestor. That choice suggests what his family may have valued.','马和南公都能从铭文里找到。盂把受命的事铸在祭祖的鼎上。由此可以推测家族看重什么。')),
  question(pair('How could a historian study changes in Zhou appointments?','研究西周册命制度的变化，可以怎样做？'),
    [pair('Compare commissions on bronzes from different periods.','比较不同时期青铜器上的册命铭文。'),pair('Count the masks on this ding twice.','把大盂鼎上的兽面数两遍。'),pair('Use two photographs of the same passage.','对照同一段铭文的两张照片。')],
    pair('Records from different times can reveal changes in duties, gifts and wording.','不同时期的记录能让我们比较职责、赏赐和用语的变化。'))
];
Lab.quiz($('quiz'),questions,{count:questions.length});
const quiz=$('quiz');
const questionText=quiz.querySelector('.qtext');
questionText.tabIndex=-1;
quiz.querySelector('.feedback').setAttribute('role','status');
quiz.querySelector('.explain').setAttribute('aria-live','polite');
quiz.querySelector('.qnext').addEventListener('click',()=>questionText.focus());

// Include alternate views, closed notes, labels and controls as well as the shared quiz pool.
// Slider percentages, brush counts and student drafts are deliberately left out.
const staticTexts=Array.from(document.querySelectorAll('header [data-zh], main [data-zh]'),
  el=>({en:el.dataset.en??el.textContent,zh:el.dataset.zh}));
const rows=()=>{
  const all=new Set([...texts,...staticTexts].map(Lab.L));
  const signs=['王若曰',...passages.map(p=>p.signs)];
  for(const text of [...signs,...signs.join('')])all.add(text);
  for(const key of ['right','nextQ','again'])all.add(Lab.L(Lab.UI[key]));
  for(const q of questions)all.add(Lab.L(Lab.UI.wrong)+Lab.L(q.options[q.answer]));
  const extra=[['CC BY-SA 4.0','en'],['Gary Todd','en']];
  for(const el of document.querySelectorAll('.credits p, .lab-footer p, main a, main figcaption, .lab-nav .links a')){
    const unit=Lab.readUnits?.(el);
    if(unit)for(const part of unit.parts)extra.push([part,unit.lang]);
  }
  return [...all].map(t=>[t,/^[\u3400-\u9fff]+$/.test(t)?'zh':Lab.lang]).concat(extra);
};
Lab.readAll(rows);
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(()=>questions.flatMap(q=>[q.q,...q.options,q.explain].map(w=>[Lab.L(w),Lab.lang])));
}
})();
