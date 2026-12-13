(() => {
'use strict';
const $ = id => document.getElementById(id);
const pairs = [], originals = new Set();
const B = (en,zh) => {const item = {en,zh}; pairs.push(item); return item;};
const L = Lab.L;
const put = (id,obj) => { $(id).textContent = L(obj); };
const press = (id,value) => $(id).setAttribute('aria-pressed',String(value));
const style = {style:'wenyan',work:'杞人忧天'};
function classic(el,text){
  el.lang='zh';
  el.dataset.readStyle=style.style;
  el.dataset.work=style.work;
  el.dataset.nopy='';
  el.textContent=text;
  originals.add(text);
}
function replay(el,name){
  el.classList.remove(name);
  void el.offsetWidth;
  el.classList.add(name);
}
const scenes = [
  {
    title:B('An invented reply · denial','改写 · 否认'),
    quote:'日月星宿不坠，故不能伤人。',
    translation:B('“The sun, moon and stars won’t fall, so they won’t hurt anyone.”','“太阳、月亮和星星不会掉下来，当然不会伤人。”'),
    reason:B('This reply depends on “won’t fall.” If they do fall, the reply gives no reason why nobody would get hurt.','这句把“不会掉下来”当作理由。如果星星真掉下来，这句话就没说明它们会不会伤人。'),
    action:B('Let the paper star fall','让纸星星落下')
  },
  {
    title:B('The helper’s words · concession','开导者原话 · 让步'),
    quote:'只使坠，亦不能有所中伤。',
    translation:B('“Even if they fell, they still couldn’t hurt anyone.”','“即使掉下来，也不会把人砸伤。”'),
    reason:B('“Even if” leaves room for a fall. The helper still says nobody would get hurt. That’s a concession.','“只使”就是“即使”。开导者先假设星星会掉下来，仍说它们不会伤人。这就叫让步。'),
    action:B('Return the paper star to the sky','把纸星星送回天空')
  }
];
originals.add(scenes[1].quote);
const recording=B('Lin Xi reads The Man from Qi Who Worried About the Sky','林溪朗读《杞人忧天》');
function stage(value,play=false){
  const s=scenes[value], scene=$('scene');
  scene.classList.remove('playing','intro');
  scene.classList.toggle('still',!value);
  scene.setAttribute('aria-label',L(s.action));
  $('grant').value=value;
  $('grant').setAttribute('aria-valuetext',$(value?'allow':'deny').getAttribute('data-'+Lab.lang));
  press('deny',!value); press('allow',!!value);
  put('version',s.title); put('versionText',s.translation); put('reason',s.reason);
  if(value) classic($('script'),s.quote);
  else {
    delete $('script').dataset.readStyle;
    delete $('script').dataset.work;
    $('script').textContent=s.quote;
  }
  if(play && value){
    scene.classList.toggle('intro',play==='intro');
    replay(scene,'playing');
  }
}
$('grant').oninput=e=>stage(+e.target.value,true);
$('deny').onclick=()=>stage(0);
$('allow').onclick=()=>stage(1,true);
$('replay').onclick=()=>stage(1,'intro');
$('resetSky').onclick=()=>stage(1);

// The star follows the same quadratic arc as the dotted trail. Snap to the
// nearest reply on release, or restore the starting reply on cancellation.
const scene=$('scene'),fall=$('fall');
let drag=null,suppressTap=false;
scene.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0 || drag) return;
  suppressTap=false;
  if(!fall.contains(e.target)) return;
  const matrix=$('sky').getScreenCTM();
  if(!matrix) return;
  drag={id:e.pointerId,before:+$('grant').value,y:e.clientY,scale:matrix.d,top:matrix.f};
  scene.setPointerCapture(e.pointerId);
};
scene.onpointermove=e=>{
  if(!drag || drag.id!==e.pointerId) return;
  if(!suppressTap && Math.abs(e.clientY-drag.y)<5) return;
  const t=Math.max(0,Math.min(1,((e.clientY-drag.top)/drag.scale-67)/227));
  const value=+(t>=.5);
  if(!suppressTap || value!==+$('grant').value) stage(value);
  suppressTap=true;
  const x=431-204*t+208*t*t, y=67+236*t-9*t*t;
  fall.style.transform='translate('+x+'px,'+y+'px)';
  $('trail').style.opacity=t;
  $('bloom').style.opacity=Math.max(0,(t-.8)*5);
};
function releaseStar(cancel,id){
  if(!drag || drag.id!==id) return;
  const {before}=drag;
  drag=null;
  if(scene.hasPointerCapture(id)) scene.releasePointerCapture(id);
  fall.style.transform=$('trail').style.opacity=$('bloom').style.opacity='';
  if(cancel){suppressTap=true;stage(before);}
}
scene.onpointerup=e=>releaseStar(false,e.pointerId);
scene.onpointercancel=scene.onlostpointercapture=e=>releaseStar(true,e.pointerId);
scene.onclick=e=>{
  if(e.detail && suppressTap) return;
  stage(1-Number($('grant').value),true);
};
function onAbort(cancel){
  window.addEventListener('blur',cancel);
  window.addEventListener('keydown',e=>{if(e.key==='Escape') cancel();});
}
onAbort(()=>releaseStar(true,drag?.id));
for(const slider of [$('grant'),$('zoom')]){
  let pending;
  slider.addEventListener('pointerdown',e=>{
    if(e.isPrimary!==false && e.button!==2) pending={id:e.pointerId,value:slider.value};
  });
  window.addEventListener('pointerup',e=>{if(pending?.id===e.pointerId) pending=null;},true);
  function cancel(){
    if(!pending) return;
    slider.value=pending.value;
    pending=null;
    slider.dispatchEvent(new Event('input'));
  }
  slider.addEventListener('pointercancel',cancel);
  slider.addEventListener('lostpointercapture',cancel);
  onAbort(cancel);
}

const minds=[
 [B('The outer 忧 · the helper','外层的“忧” · 开导者'),B('Someone else worries about the man’s distress. That concern sends him to explain things. 晓之 means “help him understand.”','另一个人担心杞人这样忧虑下去。于是他来“晓之”，也就是开导杞人。')],
 [B('The inner 忧 · the man from Qi','内层的“忧” · 杞人'),B('彼 points to the man from Qi. 彼之所忧 means “what he worries about.” He fears the sky and earth will collapse, leaving him nowhere to live. 废寝食 tells us he can neither sleep nor eat.','“彼”指杞人。“彼之所忧”就是他担心的事。他怕天塌地陷，无处安身，愁得吃不下、睡不着。')]
];
let mind=0;
function showMind(index){
  mind=index;
  press('outer',!index);press('inner',!!index);
  $('who').parentElement.classList.toggle('first',!!index);
  put('who',minds[index][0]);put('worry',minds[index][1]);
}
$('outer').onclick=()=>showMind(0);
$('inner').onclick=()=>showMind(1);

const strips=[
 ['忧天地崩坠',B('He fears the sky and earth will collapse.','怕天塌地陷。'),'天，积气耳，亡处亡气。',B('The sky is gathered air. Air is everywhere.','天不过是聚起来的气，气无处不在。')],
 ['天果积气，日月星宿，不当坠耶？',B('If the sky really is air, wouldn’t the sun, moon and stars fall?','天如果真是聚起来的气，日月星辰不就该掉下来吗？'),'只使坠，亦不能有所中伤。',B('Even if they fell, they couldn’t hurt anyone.','即使掉下来，也不会伤人。')],
 ['奈地坏何？',B('What if the ground gives way?','要是地陷了怎么办？'),'地，积块耳，充塞四虚，亡处亡块。',B('Earth is packed soil. It fills every direction.','地不过是堆积的土块，四方到处都是土块。')]
];
const gaps=[
 B('The first reply now starts with “sky” out of nowhere. The narrator’s opening worry gave the helper a reason to speak.','开导者一上来就谈“天”，显得突然。开头写出杞人的担忧，才有了开导的缘由。'),
 B('Without the question, the reply brings up falling stars without any lead-in. The missing question named the stars and supplied the idea of a fall.','少了提问，答话就突然说到了坠落。抽掉的追问点出了日月星宿，还提出了坠落的可能。'),
 B('The helper suddenly talks about soil. The short question moved the conversation from the stars to the ground.','开导者突然说起土块。原来是“奈地坏何”把话题从天上转到了脚下。'),
 B('Follow 积气 from the first reply into the next question. The man uses the helper’s words for “gathered air” to ask whether the stars could fall.','顺着“积气”读下去。杞人用开导者说的“积气”来追问星星会不会掉下来。')
];
const labels=[
 B('Lift the opening worry','抽出开头的担忧'),B('Lift the star question','抽出关于星星的追问'),B('Lift the earth question','抽出关于大地的追问'),
 B('Put this strip back','放回这张纸条'),B('The helper replies','开导者答'),B('Reply without its lead-in','少了上文的答话'),
 B('3 of 3 links in place','三处衔接都在'),B('2 of 3 links in place','三处衔接还剩两处')
];
let removed=-1;
const boxes=strips.map(([a,b,c,d],i)=>{
  const box=document.createElement('div');
  box.className='strip';
  box.innerHTML='<button class="lift"><small class="pline"></small><span class="ink pline"></span><span class="pline"></span></button><div class="answer"><small class="pline"></small><span class="ink pline"></span><span class="pline"></span></div>';
  $('strips').append(box);
  const [left,right]=box.children;
  classic(left.children[1],a);classic(right.children[1],c);
  left.onclick=()=>edit(removed===i?-1:i);
  return {box,left,right,b,d};
});
function edit(index){
  removed=index;
  boxes.forEach(({box,left,right,b,d},i)=>{
    const out=i===index;
    box.classList.toggle('missing',out);
    left.firstChild.textContent=L(labels[out?3:i]);
    right.firstChild.textContent=L(labels[out?5:4]);
    left.lastChild.textContent=L(b);right.lastChild.textContent=L(d);
    left.setAttribute('aria-pressed',String(out));
  });
  put('count',labels[index<0?6:7]);
  // Keep the explanation next to the affected reply on narrow screens.
  const anchor=index<0 ? $('count').parentElement : boxes[index].box;
  anchor.after($('gap'));
  put('gap',gaps[index<0?3:index]);
}
$('restore').onclick=()=>edit(-1);

const actions=[B('若屈伸呼吸 · You bend, stretch and breathe.','若屈伸呼吸 · 你屈伸四肢，吸气呼气。'),B('若躇步跐蹈 · You tread on the ground.','若躇步跐蹈 · 你迈步踩踏。')];
const matched=[
 B('The original pairs breathing with air and footsteps with soil. The man from Qi can breathe the air and feel the ground under his feet.','原文把呼吸配给气，把脚步配给土。杞人自己就能呼吸，也能踩到脚下的土。'),
 B('These swapped lines still make sense. We breathe on land, too. Yet a foot pressing down reminds us of the ground more directly.','对调后也能讲通，人站在地上也会呼吸。可是说到脚下的土，踩一脚更能让人感到它的存在。')
];
let swapped=false;
const examples=document.querySelector('.parallel');
const panels=[...examples.querySelectorAll('article')];
const pictures=panels.map(p=>p.querySelector('svg'));
document.querySelectorAll('#prints use').forEach((el,i)=>el.style.setProperty('--n',i));
function pair(change){
  swapped=change;
  panels.forEach((panel,i)=>{
    const picture=pictures[change?1-i:i];
    if(picture.parentNode!==panel) panel.prepend(picture);
  });
  put('skyLine',actions[+change]);put('soilLine',actions[+!change]);put('pairNote',matched[+change]);
  for(const id of ['skyLine','soilLine']) $(id).setAttribute('aria-label',$(id).textContent+' · '+$('switch').getAttribute('data-'+Lab.lang));
  press('switch',change);press('align',!change);
  replay(examples,'moving');
}
$('skyLine').onclick=$('soilLine').onclick=$('switch').onclick=()=>pair(!swapped);
$('align').onclick=()=>pair(false);
const endings=[
 [B('Hide the second half','略去后半句'),B('舍然大喜 appears twice. 亦 means “too.” The man can let go of his fear. We can infer that the helper is glad his words reached him.','“舍然大喜”出现两次。“亦”是“也”。杞人的疑虑消除了。联系开头，可以推想开导者也因劝说见效而放心了。')],
 [B('Restore the second half','补回后半句'),B('Now the man from Qi feels better, but we hear nothing about the helper. His worry at the start has no matching ending.','只剩杞人放下心来。开头那个为他担心的人，结尾却没了下文。')]
];
let solo=false;
function finish(one,animate){
  solo=one;
  $('echo').classList.remove('sing');
  $('echo').classList.toggle('solo',one);
  $('echo').querySelector('.ink').textContent=one?'其人舍然大喜。':'其人舍然大喜，';
  put('shorten',endings[+one][0]);put('ending',endings[+one][1]);
  if(animate) replay($('echo'),'sing');
}
$('again').onclick=()=>finish(false,true);
$('shorten').onclick=()=>finish(!solo,solo);
if('IntersectionObserver' in window){
  const view=new IntersectionObserver(entries=>entries.forEach(e=>{
    if(e.isIntersecting){
      if(e.target===examples) replay(examples,'moving');
      else if(!solo) replay($('echo'),'sing');
      view.unobserve(e.target);
    }
  }),{threshold:.35});
  view.observe(examples);view.observe($('echo'));
}

// Slashes mark optional phrasing. The source text and the audio keys never contain them.
const lines=[
 [
 '杞国/有人/忧天地崩坠，身/亡所寄，废寝食者。',
 'qǐ guó yǒu rén yōu tiān dì bēng zhuì shēn wú suǒ jì fèi qǐn shí zhě',
 B('A man in the state of Qi feared the sky and earth might collapse. Where would he live? He could neither sleep nor eat.','杞国有个人怕天塌地陷，自己无处安身。他担心得睡不着觉，吃不下饭。'),
 B('杞 (Qǐ) names the state. 亡 (wú) means “without.” Read 身 with 亡所寄, “have nowhere to stay.”','杞（qǐ）是国名。亡（wú）同“无”。“身”指自己，“亡所寄”是没有地方安身。')
 ],
 [
 '又有/忧彼之所忧者，因往/晓之，曰：“天，积气耳，亡处/亡气。若/屈伸呼吸，终日/在天中行止，奈何/忧崩坠乎？”',
 'yòu yǒu yōu bǐ zhī suǒ yōu zhě yīn wǎng xiǎo zhī yuē tiān jī qì ěr wú chù wú qì ruò qū shēn hū xī zhōng rì zài tiān zhōng xíng zhǐ nài hé yōu bēng zhuì hū',
 B('Someone worried about the man’s distress and went to reassure him. “The sky is just gathered air. Air is everywhere. You bend, stretch and breathe. You move through it all day. Why worry about it falling?”','又有个人为杞人的忧虑而担心，便去开导他说：“天不过是聚在一起的气。到处都有气。你屈伸四肢，一呼一吸，整天在气中活动。为什么还怕天塌呢？”'),
 B('晓 (xiǎo) means to explain. 之 in 晓之 points to the man from Qi. 耳 means “that’s all.” 若 (ruò) addresses him as “you.” 行止 means everyday movement. 奈何 means “why.”','晓（xiǎo）是开导。“晓之”的“之”指杞人。耳，罢了。若（ruò），你。行止，活动。奈何，为什么。')
 ],
 [
 '其人/曰：“天/果积气，日月星宿，不当/坠耶？”',
 'qí rén yuē tiān guǒ jī qì rì yuè xīng xiù bù dāng zhuì yé',
 B('The man asked, “If the sky really is gathered air, wouldn’t the sun, moon and stars fall?”','那人说：“天如果真是气聚成的，太阳、月亮和星辰不就该掉下来吗？”'),
 B('果 (guǒ) introduces an idea for testing. 星宿 (xīng xiù) means stars here. 不当……耶 (yé) expects agreement, like “wouldn’t they?”','果（guǒ）在这里可理解为“如果真是”。星宿（xīng xiù）泛指星辰。“不当……耶（yé）”就是“不应该……吗”。')
 ],
 [
 '晓之者/曰：“日月星宿，亦/积气中之有光耀者，只使坠，亦不能/有所中伤。”',
 'xiǎo zhī zhě yuē rì yuè xīng xiù yì jī qì zhōng zhī yǒu guāng yào zhě zhǐ shǐ zhuì yì bù néng yǒu suǒ zhòng shāng',
 B('The helper said, “The sun, moon and stars are also parts of that air. They shine. Even if they fell, they still couldn’t hurt anyone.”','开导他的人说：“日月星辰也是聚起来的气中发光的部分。即使掉下来，也不会伤人。”'),
 B('只使 (zhǐ shǐ) means “even if.” The second 亦 carries “still” into the result. 中伤 (zhòng shāng) here means to strike and injure someone.','只使（zhǐ shǐ），即使。第二个“亦”相当于“也”，与“只使”呼应。中伤（zhòng shāng）在这里指击中并伤害人。')
 ],
 [
 '其人/曰：“奈/地坏/何？”',
 'qí rén yuē nài dì huài hé',
 B('The man asked, “What if the ground gives way?”','那人说：“要是地陷下去，怎么办呢？”'),
 B('奈……何 wraps around the problem, 地坏. Together they ask what to do about it. Compare 奈何, “why,” in the sky reply.','“奈……何”把要应付的事夹在中间。“奈地坏何”问地陷了怎么办。前文“奈何忧崩坠乎”的“奈何”则问原因。')
 ],
 [
 '晓之者/曰：“地，积块耳，充塞四虚，亡处/亡块。若/躇步跐蹈，终日/在地上行止，奈何/忧其坏？”',
 'xiǎo zhī zhě yuē dì jī kuài ěr chōng sè sì xū wú chù wú kuài ruò chú bù cǐ dǎo zhōng rì zài dì shàng xíng zhǐ nài hé yōu qí huài',
 B('The helper said, “Earth is just lumps of soil packed together. They fill every direction. There’s no place without them. You walk and tread on the ground all day. Why worry about it giving way?”','开导他的人说：“地不过是堆起来的土块，填满了四方，到处都有。你迈步踩踏，整天在地上活动，为什么担心地会塌陷呢？”'),
 B('充塞 (chōng sè) means to fill. 四虚 means all directions. 躇步跐蹈 (chú bù cǐ dǎo) piles up words for treading. 其 now refers to the ground.','充塞（chōng sè），填满。四虚，四方。躇步跐蹈（chú bù cǐ dǎo）连用四个表示踩踏的字。“其坏”的“其”指地。')
 ],
 [
 '其人/舍然大喜，晓之者/亦舍然大喜。',
 'qí rén shì rán dà xǐ xiǎo zhī zhě yì shì rán dà xǐ',
 B('The man felt relieved and overjoyed. The helper, too, felt relieved and overjoyed.','那个人消除了疑虑，非常高兴。开导他的人也放下心来，非常高兴。'),
 B('舍 (shì) stands for 释, to release. The four characters 舍然大喜 repeat. Only the helper’s half needs 亦, “too.”','舍（shì）同“释”，解除。舍然，消除疑虑的样子。“舍然大喜”四字重复，后半句多了一个“亦”。')
 ]
].map(([marked,syllables,translation,gloss])=>({
  marked,syllables:syllables.split(' '),text:marked.replaceAll('/',''),translation,gloss
}));
const hear=B('Hear paragraph','听这一段'),stop=B('Stop audio','停止播放');
const noVoice=B('Paragraph audio unavailable. Follow the pinyin or try the full recording above.','单段朗读暂时无法播放。可以跟着拼音读，或试试上方的录音。');
const noteLabels=[B('Show all notes','展开全部译注'),B('Close all notes','收起全部译注')];
let pinyin=false,pauses=false;
const opened=new Set([0]);
const paper=lines.map((line,i)=>{
  const row=document.createElement('div');
  row.innerHTML='<button class="line pline" lang="zh"></button><div class="margin"><p lang="zh"></p><p lang="en"></p><p class="gloss"></p><div class="actions"><button class="key pline" data-speak></button><button class="key pline"></button></div><p class="fine" role="status" hidden></p></div>';
  const [head,notes]=row.children;
  const [modern,english,gloss,buttons]=notes.children;
  notes.id='note'+i;
  head.setAttribute('aria-controls',notes.id);
  head.setAttribute('aria-label',line.text);
  classic(head,line.text);
  head.onclick=()=>{
    if(opened.has(i)) opened.delete(i);
    else opened.add(i);
    read();
  };
  modern.textContent=line.translation.zh;english.textContent=line.translation.en;
  buttons.firstChild.onclick=()=>{
    $('cnr').pause();
    const warning=notes.lastElementChild;
    warning.hidden=true;
    if(!Lab.speak(line.text,{lang:'zh',rate:.82,onend:ok=>{if(!ok) warning.hidden=false;}})){
      warning.hidden=false;
    }
  };
  buttons.lastChild.onclick=()=>{Lab.stopSpeech();$('cnr').pause();};
  $('book').append(row);
  return {head,notes,gloss,buttons};
});
function renderText(){
  $('book').classList.toggle('annotated',pinyin);
  lines.forEach((line,i)=>{
    let index=0;
    const head=paper[i].head;
    head.replaceChildren();
    for(const char of line.marked){
      if(char==='/'){
        if(pauses){
          const mark=document.createElement('span');
          mark.className='break';mark.setAttribute('aria-hidden','true');
          head.append(mark);
        }
      }else if(pinyin && /\p{Script=Han}/u.test(char)){
        const ruby=document.createElement('ruby'),rt=document.createElement('rt');
        rt.textContent=line.syllables[index++];
        ruby.append(char,rt);head.append(ruby);
      }else head.append(char);
    }
  });
}
function read(){
  const all=opened.size===lines.length;
  put('allNotes',noteLabels[+all]);
  $('allNotes').setAttribute('aria-expanded',String(all));
  press('py',pinyin);press('pauses',pauses);
  paper.forEach(({head,notes,gloss,buttons},i)=>{
    notes.hidden=!opened.has(i);
    head.setAttribute('aria-expanded',String(!notes.hidden));
    gloss.textContent=L(lines[i].gloss);
    notes.lastElementChild.textContent=L(noVoice);
    buttons.firstChild.textContent=L(hear);buttons.lastChild.textContent=L(stop);
  });
}
$('cnr').onplay=()=>Lab.stopSpeech();
$('cnr').onerror=()=>{$('unavailable').hidden=false;};
$('cnr').onplaying=()=>{$('unavailable').hidden=true;};
$('py').onclick=()=>{pinyin=!pinyin;renderText();read();};
$('pauses').onclick=()=>{pauses=!pauses;renderText();read();};
$('allNotes').onclick=()=>{
  if(opened.size===lines.length) opened.clear();
  else lines.forEach((_,i)=>opened.add(i));
  read();
};
const mapAlt=B('Dots linked by fine lines form star groups on the Dunhuang chart.','敦煌星图上，细线把星点连成星群。');
const mapNotes=[
  B('Zoom toward the six dark dots in the upper left. Follow the ink line that joins the six dots.','放大左上方的六个黑点。看看墨线怎样把六个点连起来。'),
  B('The gold line traces the six dots. The same zigzag shines above the man from Qi in our theater.','金线描出六颗星的连线。回到小剧场，杞人头顶也有这道折线。')
];
let tracing=false;
function zoomChart(){
  const scale=+$('zoom').value;
  // Keep the whole frame filled as the view moves toward the six stars.
  const offset=scale-1;
  $('chart').style.transform='translate('+15.25*offset+'%,'+35*offset+'%) scale('+scale+')';
  $('factor').textContent=scale+'×';
  $('zoom').setAttribute('aria-valuetext',scale+(Lab.lang==='zh'?' 倍':' times'));
}
function chartMode(trace,scale){
  tracing=trace;
  press('trace',trace);
  $('guide').toggleAttribute('hidden',!trace);
  put('mapNote',mapNotes[+trace]);
  if(scale!==undefined) $('zoom').value=scale;
  zoomChart();
}
$('zoom').oninput=zoomChart;
$('trace').onclick=()=>chartMode(!tracing,tracing?undefined:5);
$('whole').onclick=()=>chartMode(false,1);
const retellings=[
 [B('“The sky will clear. We’ll see the stars.”','“云会散的，咱们能看见星星。”'),B('This promise depends on a change in the weather.','这句保证要靠天气好转才能兑现。')],
 [B('“Even if the clouds stay, we can trace the stars on this chart.”','“即使云不散，我们也能对着这张图找星星。”'),B('The clouds may stay. “Even if” allows for that possibility and the rest of the sentence gives a plan that will still work: using the star chart.','云可以不散。“即使”承认云可能不散，“也”引出仍然可行的办法：看星图。')]
];
let clouds=1;
function write(index){
  clouds=index;press('clear',!index);press('cloudy',!!index);
  put('reply',retellings[index][0]);put('effect',retellings[index][1]);
}
$('clear').onclick=()=>write(0);
$('cloudy').onclick=()=>write(1);
const Q=(q,a,b,c,explain)=>({q,options:[a,b,c],answer:0,explain});
const quiz=[
 Q(B('Who goes to explain things in 因往晓之?','“因往晓之”中，谁去开导谁？'),
 B('A second person goes to help the man from Qi.','另一个人去开导杞人。'),B('The man from Qi goes to help a stranger.','杞人去开导陌生人。'),B('The narrator goes to comfort both men.','讲故事的人去开导两个人。'),
 B('又有 introduces someone new. He worries about the first man’s worry. 之 points back to that first man.','“又有”引出第二个人。他为杞人的担忧而担心。“晓之”的“之”指杞人。')),
 Q(B('What does 亡处亡块 mean in the helper’s explanation?','开导者说“亡处亡块”，是什么意思？'),
 B('There is soil everywhere.','到处都有土块。'),B('There is no soil left.','土块都消失了。'),B('Some places have no soil.','有些地方没有土块。'),
 B('Each 亡 means “without.” No place is without lumps of soil.','两个“亡”都读 wú，意为“没有”。没有一处没有土块，就是处处有土块。')),
 Q(B('What does the first character mean in 若屈伸呼吸?','“若屈伸呼吸”的“若”怎么理解？'),
 B('It addresses the listener as “you.”','称听话的人为“你”。'),B('It opens an “if” clause.','提出“如果”的假设。'),B('It compares two similar things.','表示两物相似。'),
 B('The helper points to something his listener already does. The second 若 also means “you.”','开导者请杞人留意自己平常的动作。下文“若躇步跐蹈”的“若”也是“你”。')),
 Q(B('Why does the man repeat 积气 in 天果积气?','杞人为什么在“天果积气”里重复“积气”？'),
 B('He tests what follows from the helper’s claim.','借用对方的说法，追问会有什么结果。'),B('He announces that he feels relieved.','宣布自己已经放心了。'),B('He changes the subject to the ground.','把话题转到大地上。'),
 B('“If the sky really is gathered air” leads straight to the question about falling stars.','“天如果真是聚起来的气”紧接着引出了日月星宿会不会坠落的追问。')),
 Q(B('Which translation keeps the force of 只使坠，亦不能有所中伤?','哪句译文保留了“只使坠，亦不能有所中伤”的语气？'),
 B('Even if they fell, they still couldn’t hurt anyone.','即使掉下来，也不会伤人。'),B('They cannot fall, so they cannot hurt anyone.','它们不会掉下来，所以不会伤人。'),B('Once they fall, someone will get hurt.','它们一掉下来，就会伤人。'),
 B('只使 allows the imagined fall. 亦 introduces the conclusion the helper keeps.','“只使”暂且承认坠落的可能。“亦”引出开导者仍然坚持的结论。')),
 Q(B('Which action matches 屈伸呼吸 in the earth reply?','说到大地时，哪组动作与“屈伸呼吸”相呼应？'),
 B('躇步跐蹈 · treading on the ground','躇步跐蹈'),B('废寝食 · missing sleep and meals','废寝食'),B('舍然大喜 · feeling relieved and joyful','舍然大喜'),
 B('Breathing draws attention to air. Treading draws attention to the soil beneath one’s feet.','呼吸让人感到身边的气。踩踏让人感到脚下的土。')),
 Q(B('What does the last 亦 add to the ending?','结尾的“亦”多写出了什么？'),
 B('The helper shares the joy of relief.','开导者也因消除疑虑而高兴。'),B('Only the man from Qi is happy.','只有杞人高兴。'),B('The first man begins worrying again.','杞人重新开始担忧。'),
 B('Both men were worried at the start. The repeated 舍然大喜 gives each a moment of relief.','开头两个人各有担忧。结尾用“亦”连接两处“舍然大喜”，两人的心都放下了。')),
 Q(B('A friend fears a missed cue. Which reply offers help even if that happens?','朋友担心错过上台的信号。哪句先让一步，再给出办法？'),
 B('Even if you miss it, I’ll wave from the side.','即使你错过了，我也会在台边挥手提醒你。'),B('You’ll definitely hear it.','你一定能听到。'),B('If you miss it, the scene will start late.','如果你错过了，这场戏就会晚点开始。'),
 B('The first part allows the worry. The wave is a concrete way to help.','前半句承认可能错过信号，后半句用“挥手提醒”给出具体的帮助。'))
];
const standard=B('Grade 7 · Volume 1 · Four Fables · Georgia 7.T.SS.2','统编语文七年级上册《寓言四则》 · 佐治亚州 7.T.SS.2');
const originalEcho=['其人舍然大喜，','其人舍然大喜。','晓之者亦舍然大喜。'];
for(const s of [...originalEcho,'又有','忧','彼之所忧','者','又有忧彼之所忧者','身亡所寄']) originals.add(s);
document.querySelectorAll('.echo .ink').forEach(el=>{
  el.dataset.readStyle=style.style;
  el.dataset.work=style.work;
});
let first=true;
Lab.onLang(()=>{
  const foot=document.querySelector('.lab-footer p');
  if(foot) foot.textContent=L(standard);
  // Before publication the hub omits pending topics from its navigation list.
  if(!Lab.topic){
    const crumb=document.querySelector('.lab-nav .crumb');
    const topic=Lab.subject?.all?.find(t=>t.id===document.body.dataset.topic);
    if(crumb && topic){
      const title=crumb.querySelector('.t') || document.createElement('span');
      title.className='t';
      title.textContent='/ '+L(topic);
      if(!title.isConnected) crumb.append(title);
      document.title=L(topic)+' · '+L(Lab.UI.home);
    }
  }
  $('cnr').setAttribute('aria-label',L(recording));
  $('outer').setAttribute('aria-label',L(minds[0][0]));
  $('inner').setAttribute('aria-label','彼之所忧 · '+L(minds[1][0]));
  document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
  $('atlas').alt=L(mapAlt);
  releaseStar(true,drag?.id);
  stage(+$('grant').value,first?'intro':false);
  first=false;
  showMind(mind);edit(removed);pair(swapped);finish(solo,false);
  read();write(clouds);chartMode(tracing);
});
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const next=$('quiz').querySelector('.qnext'),feedback=$('quiz').querySelector('.feedback');
feedback.classList.add('pline');feedback.setAttribute('role','status');
const explain=$('quiz').querySelector('.explain');
explain.id='explanation';
next.setAttribute('aria-describedby',explain.id);
next.classList.add('pline');
$('quiz').addEventListener('click',event=>{
  if(event.target.closest('.qnext')){
    const title=$('quiz').querySelector('.qtext');
    title.tabIndex=-1;title.focus();
  }else if(event.detail===0 && event.target.closest('.opt')) next.focus({preventScroll:true});
});

// Register both languages, including alternate states, collapsed notes and all quiz feedback.
document.querySelectorAll('header [data-zh],main [data-zh]').forEach(el=>B(el.dataset.en??el.textContent,el.dataset.zh));
const clean=s=>s.replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu,' ').replace(/\s+/g,' ').trim();
const rows=items=>items.flatMap(obj=>[[clean(obj.en),'en'],[clean(obj.zh),'zh']]);
const feedbacks=[Lab.UI.right,Lab.UI.nextQ,Lab.UI.again,...quiz.map(q=>({
 en:Lab.UI.wrong.en+q.options[q.answer].en,zh:Lab.UI.wrong.zh+q.options[q.answer].zh
}))];
Lab.readAll(()=>[
 ...rows([...pairs,...feedbacks]),[scenes[0].quote,'zh'],
 ...Array.from(originals,s=>[s,'zh',style])
]);
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(rows(quiz.flatMap(q=>[q.q,...q.options,q.explain])));
}
})();
