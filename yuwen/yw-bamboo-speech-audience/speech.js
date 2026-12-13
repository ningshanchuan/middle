(() => {
'use strict';
const $=id=>document.getElementById(id), L=Lab.L, clips=[];
const B=(en,zh)=>{clips.push([en,'en'],[zh,'zh']);return {en,zh}};
const put=(id,item)=>$(id).textContent=L(item);
const pressed=(el,val)=>el.setAttribute('aria-pressed',String(!!val));
const num=(n,len)=>(n+1)+' / '+len;
const child=(root,tag,txt)=>{const el=document.createElement(tag);el.textContent=txt;root.append(el);return el};
document.querySelectorAll('header [data-zh],main [data-zh]').forEach(el=>B(el.textContent,el.dataset.zh));
clips.push(['CC BY-SA 3.0','en']);
document.querySelectorAll('[data-nav]').forEach(el=>B(el.dataset.nav,el.dataset.navZh));
const artNames=[
 B('Wang sits facing bamboo. Seven dots arch across the courtyard sky.','王阳明坐在庭院里，面前是竹子。七个圆点在空中排成弧线。'),
 B('A bamboo stalk divides Wang’s courtyard from a desk with a microscope.','一竿竹子隔开两幅画。左边是王阳明的庭院，右边是摆着显微镜的书桌。'),
 B('A magnified bamboo leaf shows fine veins and a glint of light.','放大的竹叶上，细细的叶脉间闪着一点亮光。')
];

const scenes=[
 [B('Seven days of thought','对竹苦想七天'),B('In Ting’s story, Wang thinks until his head aches. Seven days tell us how hard he tried. They tell us nothing about the plant’s growth.','丁肇中讲到，王阳明对着竹子想得头疼。七天，足见他下了功夫。可竹子到底长了多少，故事里并没有说。')],
 [B('Two ways to study bamboo','研究竹子的两种方法'),B('Wang Yangming thinks about bamboo for seven days. Samuel Ting imagines a leaf under a microscope. Then the scientist admits he once felt stuck, too.','王阳明对竹苦想七天。丁肇中却设想把竹叶放到显微镜下。讲着讲着，科学家也说起了自己的窘境。')],
 [B('A leaf fills the lens','一片叶子占满镜头'),B('Ting imagines studying a leaf under a microscope. Listeners can picture a next step. The drawing illustrates his idea. The veins are stylized.','丁肇中设想用显微镜观察竹叶。听众能想象出下一步怎么做。插图表现的是这种设想，叶脉没有按比例绘制。')]
];
let view=1;
function showScene(index,animate=false){
 view=index;
 const art=$('landscape');
 art.classList.remove('roll');
 art.dataset.focus=index;
 art.setAttribute('aria-label',L(artNames[index]));
 if(animate){void art.offsetWidth;art.classList.add('roll')}
 document.querySelectorAll('[data-scene]').forEach((el,i)=>{
  pressed(el,i===index);
  el.setAttribute('aria-label',L(el.dataset));
 });
 put('sceneTitle',scenes[index][0]);put('sceneText',scenes[index][1]);
}
document.querySelectorAll('[data-scene]').forEach((el,i)=>el.onclick=()=>showScene(i===view?1:i));
$('unroll').onclick=()=>showScene(1,true);

// Excerpts stay in the source language. Match complete strings for read-aloud.
const words=[
 {word:B('All','大家'),phrase:B('speak to everyone','向大家谈谈'),key:'大家',
 tag:B('Opening · Address','开头 · 招呼听众'),role:B('A roomful of listeners','先和听众打个招呼'),
 note:B('“Everyone” reaches out to the room. “Speak to” makes an award speech feel like a conversation about learning science.','“大家”把在场的人都招呼进来。“谈谈”语气亲切，像是要同听众聊聊怎样学科学。')},
 {word:B('He','他'),phrase:B('he decided','他决定'),key:'他',
 tag:B('Courtyard · Anecdote','庭院 · 名人故事'),role:B('Ting tells Wang Yangming’s story','丁肇中讲王阳明的故事'),
 note:B('“He” refers to Wang Yangming. Ting retells someone else’s choice. Listeners can consider what this method would tell them about bamboo.','“他”指王阳明。丁肇中转述古人的选择。听众可以想一想，用这个办法能知道竹子的什么情况。')},
 {word:B('Probe','探测'),phrase:B('active investigation','积极的探测'),key:'探测',
 tag:B('Bamboo leaf · Explanation','竹叶 · 说明方法'),role:B('The scientist explains a method','科学家讲方法'),
 note:B('No personal pronoun here. “Active investigation” means choosing a goal and seeking evidence. Growing bamboo to track its growth gives the phrase a concrete meaning.','这个短语里没有人称代词。“积极的探测”是带着目标主动求证。比如，为了了解竹子怎样生长，就特地去种竹子。')},
 {word:B('I','我'),phrase:B('I can offer my own experience as evidence','我有个人的经验为证'),key:'我',
 tag:B('Physics studies · Testimony','学物理 · 自述'),role:B('Ting recalls his student days','丁肇中回忆求学经历'),
 note:B('“I” now introduces evidence from Ting’s life. He needed ideas of his own. He remembers trying to solve everything by reading harder. We hear a learner admit a mistake.','这里的“我”引出亲身经历。研究需要自己出主意，他却只知道埋头读书。刚才讲方法的专家，现在以学生的身份反思自己。')},
 {word:B('We','我们'),phrase:B('we must judge for ourselves','我们要自己有判断力'),key:'我们',
 tag:B('Closing · Appeal','结尾 · 呼吁'),role:B('Ting includes the listeners in “we”','丁肇中用“我们”指自己和听众'),
 note:B('“We” includes the speaker in the work ahead. After his admission, a student might hear an invitation to practice judgment together.','“我们”把讲者自己也包括在内。听过他的反思，学生可能会觉得，他在邀请大家一起练习独立判断。')}
];
const pinLabel=B('Pin excerpt','钉住片段'),unpinLabel=B('Unpin excerpt','取下片段');
const pinNotes=[
 B('With “I,” Ting explains what he struggled with. With “we,” he asks everyone, including himself, to judge for themselves.','丁肇中用“我”讲自己的难处，用“我们”提醒听众和自己都要独立判断。'),
 B('After explaining the method, Ting recalls how much he relied on books as a student.','讲完方法，丁肇中回忆自己求学时怎样依赖书本。'),
 B('“He” points to Wang’s mistake. With “I,” Ting admits a difficulty of his own.','“他”让我们看古人的不足。“我”让我们听见讲者也曾遇到类似的难题。'),
 B('Read the strips in order. Notice who acts and who listens.','顺着读一遍，留意谁在行动，谁在听。')
];
const stepNames=words.map(w=>B(w.word.en+' · '+w.tag.en,w.word.zh+' · '+w.tag.zh));
const removeNames=words.map(w=>B('Remove “'+w.phrase.en+'”','取下“'+w.phrase.zh+'”'));
const saved=new Set();
let cursor=2;
const versions=words.map(()=>''),showSample=B('Compare with a translation','对照参考译文'),hideSample=B('Hide translation','收起参考译文');
function translation(){
 const w=words[cursor];
 $('enLine').hidden=Lab.lang==='zh'||$('translate').open;
 $('translation').value=versions[cursor];
 $('sample').textContent=w.phrase.en;
 $('sample').hidden=$('translationTip').hidden=true;
 $('compare').setAttribute('aria-expanded','false');
 put('compare',showSample);
}
$('translate').ontoggle=translation;
$('translation').oninput=e=>versions[cursor]=e.target.value;
$('compare').onclick=()=>{
 const show=$('sample').hidden;
 $('sample').hidden=!show;
 $('translationTip').hidden=!show||cursor!==3;
 $('compare').setAttribute('aria-expanded',String(show));
 put('compare',show?hideSample:showSample);
};
const buttons=words.map((_,i)=>{
 const btn=child($('steps'),'button','');btn.className='step';
 child(btn,'b','').lang='zh-CN';child(btn,'span','');
 btn.onclick=()=>{cursor=i;readWord()};
 return btn;
});
function stamp(){
 buttons.forEach((el,i)=>el.classList.toggle('saved',saved.has(i)));
 put('pin',saved.has(cursor)?unpinLabel:pinLabel);
}
function readWord(){
 const w=words[cursor];
 buttons.forEach((el,i)=>pressed(el,i===cursor));
 $('seek').value=cursor;$('seek').setAttribute('aria-valuetext',L(w.tag));
 $('position').textContent=num(cursor,words.length);
 put('sourceTag',w.tag);put('role',w.role);put('gloss',w.note);
 const [before,after]=w.phrase.zh.split(w.key);
 $('zhLine').textContent=before;child($('zhLine'),'mark',w.key);$('zhLine').append(after);
 $('enLine').textContent=w.phrase.en;translation();
 stamp();
}
function makeNotes(){
 stamp();
 $('pins').replaceChildren();$('evidence').replaceChildren();
 $('total').textContent=saved.size+' / '+words.length;
 $('empty').hidden=!!saved.size;
 words.forEach((w,i)=>{
  if(!saved.has(i))return;
  const b=child($('pins'),'button','');
  b.setAttribute('aria-label',L(removeNames[i]));
  const source=child(b,'span',w.phrase.zh);source.lang='zh-CN';source.className='pline';
  if(Lab.lang==='en')child(b,'span',w.phrase.en).className='pline';
  b.onclick=()=>{
   const at=Array.from($('pins').children).indexOf(b);saved.delete(i);makeNotes();
   ($('pins').children[at]||$('pins').lastElementChild||$('pin')).focus();
  };
  const fragment=child($('evidence'),'div','');
  const quote=child(fragment,'span',w.phrase.zh);
  quote.className='pline';quote.lang='zh-CN';
  if(Lab.lang==='en')child(fragment,'span',w.phrase.en).className='pline';
 });
 const note=saved.has(3)?(saved.has(4)?0:saved.has(2)?1:saved.has(1)?2:3):3;
 put('contrast',saved.size>1?pinNotes[note]:null);
}
// A cancelled native range gesture must not leave a preview committed.
const seek=$('seek');
let slide=null;
seek.addEventListener('pointerdown',e=>{
 if(e.isPrimary===false||e.button>0)return;
 slide={id:e.pointerId,origin:cursor};
});
function finishSlide(e){
 if(!slide||e.pointerId!==undefined&&slide.id!==e.pointerId)return;
 const origin=slide.origin;
 slide=null;
 if(e.type!=='pointerup'){cursor=origin;readWord()}
}
for(const type of ['pointerup','pointercancel','lostpointercapture','blur']){
 window.addEventListener(type,finishSlide,type!=='blur');
}
seek.oninput=()=>{cursor=Number(seek.value);readWord()};
$('pin').onclick=()=>{if(saved.has(cursor))saved.delete(cursor);else saved.add(cursor);makeNotes()};
$('wordReset').onclick=()=>{slide=null;$('translate').open=false;cursor=2;saved.clear();readWord();makeNotes()};
$('pair').onclick=()=>{
 saved.add(2);saved.add(3);cursor=3;readWord();makeNotes();
 $('evidence').tabIndex=-1;$('evidence').focus();
};

const takes=[
 [B('Talk','开场'),B('Opening · The audience','开场 · 听众'),B('Let’s talk about how students can learn science.','今天，咱们谈谈学生怎样学科学。')],
 [B('Wang','格竹'),B('Wang · A story retold','王阳明 · 转述故事'),B('Wang faced the bamboo for seven days. He thought until his head hurt.','王阳明对着竹子想了七天，想到头都疼了。')],
 [B('Leaf','竹叶'),B('A leaf · A proposed study','竹叶 · 研究设想'),B('To study bamboo, we could grow it and examine a leaf under a microscope.','要研究竹子，我们可以种竹子，用显微镜观察竹叶。')],
 [B('I','自述'),B('I · A memory of research','我 · 求学经历'),B('I studied hard. But when research called for my own ideas, I felt lost.','我很用功。可做研究得自己拿主意，那时我慌了。')],
 [B('We','呼吁'),B('We · A shared task','我们 · 共同的行动'),B('We can judge for ourselves. Let’s make a plan and test our ideas.','我们要自己作判断，有计划地动手求证。')]
];
// A condensed, unquoted outline of the three people in the same edit.
const outline=new Map([
 [1,B('He thought for days.','他苦想了七天。')],
 [3,B('I once felt lost.','我曾不知所措。')],
 [4,B('We can judge for ourselves.','我们可以自己判断。')]
]);
const edits=[
 [B('Ting’s account comes right before the appeal','呼吁前是丁肇中的自述'),B('The story shows a problem. The leaf offers a method. Ting then admits his own struggle. His advice may feel like something he still asks of himself.','故事摆出难题，竹叶引出方法。丁肇中接着承认自己也遇到过困难。听众可能觉得，结尾的话他也说给自己听。')],
 [B('The bamboo study comes right before the appeal','呼吁前是研究竹子的设想'),B('The leaf example now leads straight to the appeal. Listeners still have a model to follow. They lose the moment when Ting admits he needed it too.','竹叶的例子直接连着呼吁。听众仍知道可以怎么做，却听不到丁肇中承认自己也曾需要这种提醒。')],
 [B('Wang gets the last example','最后一个例子变成了王阳明'),B('An early admission may put listeners at ease. Now someone else’s mistake sits just before “we.” The appeal may sound more like a warning.','早些说出自己的难处，也许更让人放松。但紧挨着“我们”的是古人的失误，呼吁听起来可能更像一句告诫。')],
 [B('Wang’s story comes right before the appeal','呼吁前是王阳明的故事'),B('The proposed study comes first, then Wang’s story. A failed attempt leads to “we.” Without Ting’s memory, all the criticism falls on someone else.','先说研究设想，再讲格竹的故事。失败的例子紧接着呼吁。少了自述，听众只听见讲者指出别人的不足。')]
];
const start=B('Play from here','从这段播放'),stop=B('Stop','停止'),again=B('Play again','再听一遍');
const audioOn=B('Voice on','朗读已开'),audioOff=B('Voice off','朗读已关');
const swap=B('Swap story and memory','对调故事和自述'),original=B('Restore order','恢复原顺序');
const later=B('Move story after leaf','把故事移到竹叶之后');
const cut=B('Cut the memory','略去自述'),restore=B('Restore memory','放回自述');
const muted=B('Cut','已略去');
const cutI=B('Cut the “I” line','剪掉“我”这句'),restoreI=B('Bring “I” back','放回“我”这句');
let swapped=false,omitted=false,voice=true,current=3,playing=false,ended=false;
let generation=0,timeout,watch;
const order=()=>swapped?[0,3,2,1,4]:[0,1,2,3,4];
const sequence=()=>order().filter(i=>!omitted||i!==3);
const pieces=takes.map((_,i)=>{
 const btn=child($('tape'),'button','');btn.className='piece';
 child(btn,'b','');child(btn,'span','');
 btn.onclick=()=>{halt();current=i;ended=false;monitor()};
 return btn;
});
for(let i=0;i<72;i++){
 const bar=child($('wave'),'i','');
 bar.style.height=20+Math.abs(Math.sin(i*.95)*Math.cos(i*.24))*80+'%';
 bar.style.animationDelay=-(i%11)/10+'s';
}
function wave(active){
 $('wave').classList.toggle('running',active&&!Lab.speechPaused());
 $('wave').classList.toggle('paused',active&&Lab.speechPaused());
}
function controls(){
 put('run',playing?stop:ended?again:start);put('sound',voice?audioOn:audioOff);
 pressed($('sound'),voice);wave(playing);
}
function monitor(){
 const list=sequence();
 put('clipTitle',takes[current][1]);put('line',takes[current][2]);
 $('originalLine').textContent=words[current].phrase.zh;
 $('glossLine').textContent=words[current].phrase.en;
 $('glossLine').hidden=Lab.lang==='zh';
 $('clipNum').textContent=num(list.indexOf(current),list.length);
 pieces.forEach((b,i)=>pressed(b,i===current));
 controls();
}
function mixer(){
 const list=sequence();
 $('arc').replaceChildren();
 for(const i of list){
  if(!outline.has(i))continue;
  const sentence=L(outline.get(i)),word=L(words[i].word);
  const part=child($('arc'),'p','');
  child(part,'strong',word);part.append(sentence.slice(word.length));
  if(i===3)part.className='admission';
 }
 put('quickCut',omitted?restoreI:cutI);
 for(const i of order()){
  const b=pieces[i],missing=!list.includes(i);
  $('tape').append(b);
  b.disabled=missing;b.classList.toggle('cut',missing);
  b.firstChild.textContent=missing?L(muted):'0'+(list.indexOf(i)+1);
  b.lastChild.textContent=L(takes[i][0]);
 }
 put('swap',swapped?original:omitted?later:swap);put('mute',omitted?restore:cut);
 const [title,note]=edits[2*Number(swapped)+Number(omitted)];
 put('mixTitle',title);put('mixNote',note);
 monitor();
}
function cancelTimers(){clearTimeout(timeout);clearInterval(watch)}
function halt(){
 const reading=playing&&voice;
 generation++;playing=false;cancelTimers();
 if(reading)Lab.stopSpeech();
 controls();
}
function playClip(){
 const id=++generation,language=Lab.lang;
 playing=true;ended=false;monitor();
 const advance=()=>{
  if(generation!==id)return;
  cancelTimers();
  const list=sequence(),next=list[list.indexOf(current)+1];
  if(next===undefined){playing=false;ended=true;generation++;controls();return}
  current=next;playClip();
 };
 // Allow time to read the complete caption even if there is no voice.
 const silent=()=>{
  const chars=L(takes[current][2]).length;
  timeout=setTimeout(advance,Math.max(4200,1000+chars*(Lab.lang==='zh'?230:82)));
 };
 const fallback=()=>{
  if(generation!==id)return;
  cancelTimers();voice=false;$('fallback').hidden=false;controls();silent();
 };
 if(!voice){silent();return}
 let elapsed=0;
 watch=setInterval(()=>{
  if(id!==generation)return;
  const paused=Lab.speechPaused();
  wave(true);
  if(Lab.speechHalted()){halt();return}
  if(paused)return;
  elapsed+=250;
  if(!Lab.speaking()&&elapsed>2500){fallback();return}
  if(elapsed>=180000){fallback();Lab.stopSpeech()}
 },250);
 try {
  Lab.unhalt();
  const reading=Lab.speak(L(takes[current][2]),{lang:Lab.lang,inner:true,onend:async ok=>{
   if(id!==generation||!voice||language!==Lab.lang)return;
   if(!ok){fallback();return}
   cancelTimers();
   wave(false);
   await Lab.whenSpoken();
   if(id!==generation)return;
   // Keep the last caption in view. Leave a breath before the next voice.
   if(current===sequence().at(-1)){advance();return}
   timeout=setTimeout(()=>{
    if(id!==generation)return;
    if(Lab.speechHalted()||Lab.speaking()){playing=false;controls();return}
    advance();
   },2500);
  }});
  if(reading===null&&voice)fallback();
 }catch{fallback()}
}
$('run').onclick=()=>{
 if(playing){halt();return}
 if(ended)current=0;
 playClip();
};
$('replay').onclick=()=>{halt();current=0;playClip()};
$('sound').onclick=()=>{
 const resume=playing;
 halt();voice=!voice;$('fallback').hidden=true;controls();if(resume)playClip();
};
function recut(){
 halt();ended=false;
 const list=sequence();
 current=list[list.length-2];mixer();
}
$('swap').onclick=()=>{swapped=!swapped;recut()};
$('quickCut').onclick=$('mute').onclick=()=>{omitted=!omitted;recut()};
$('reset').onclick=()=>{
 halt();swapped=omitted=ended=false;voice=true;current=3;$('fallback').hidden=true;mixer();
};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&playing)halt()},true);
// Relinquish the shared player before a double-click starts a different reading.
window.addEventListener('dblclick',e=>{
 if(playing&&e.target.closest('p,h1,h2,h3,blockquote,figcaption,.pline,.qtext,.explain'))halt();
},true);
document.addEventListener('click',e=>{
 if(playing&&e.target.closest('.lab-player [data-a="st"],.lab-hsay,.lab-vtest'))halt();
},true);
window.addEventListener('pagehide',halt);

const detail=B('Zoom to 2×','放大到两倍'),full=B('Zoom out','缩小');
const alt=B('Dark rings mark the joints of tall bamboo stems beneath a green canopy.','绿叶下，修长的竹秆上有一圈圈深色竹节。');
const missingImage=B('Photo unavailable.','照片暂时无法显示。');
let zoomed=false;
function photo(){
 const pic=$('photo');
 pic.alt=L(alt);pic.classList.toggle('closeup',zoomed);
 put('zoom',zoomed?full:detail);pressed($('zoom'),zoomed);
 if(pic.hidden)put('photoError',missingImage);
}
$('zoom').onclick=()=>{zoomed=!zoomed;photo()};
function noImage(){
 if($('photo').hidden)return;
 $('photo').hidden=true;$('zoom').hidden=true;
 child($('photo').parentElement,'p',L(missingImage)).id='photoError';
}
$('photo').onerror=noImage;
if($('photo').complete&&!$('photo').naturalWidth)noImage();

// Introduce the reading order once. No automatic changes to the selected words or clips.
if('IntersectionObserver' in window){
 const entrance=new IntersectionObserver(entries=>{
  for(const entry of entries)if(entry.isIntersecting){
   entry.target.classList.add('entered');entrance.unobserve(entry.target);
  }
 },{threshold:.35});
 entrance.observe($('steps'));entrance.observe(document.querySelector('.monitor'));
}
const drafts={en:'',zh:''};
$('draft').oninput=()=>drafts[Lab.lang]=$('draft').value;
// The shared dictionary does not include these names and terms. Follow its 拼 switch.
function reading(el,word,pinyin){
 const text=el.textContent,at=text.indexOf(word);
 if(at<0)return;
 el.textContent=text.slice(0,at);
 const ruby=child(el,'ruby',word);ruby.className='term';
 child(ruby,'rt',pinyin);el.append(text.slice(at+word.length));
}
let first=true;
Lab.onLang(()=>{
 halt();
 if(Lab.lang==='zh'){
  reading(document.querySelector('header .kicker'),'丁肇中','Dīng Zhàozhōng');
  reading(document.querySelector('header h1'),'格竹','gé zhú');
  reading(document.querySelector('.intro>div:first-child p'),'王阳明','Wáng Yángmíng');
  reading(document.querySelector('.intro>div:last-child p'),'格物致知','gé wù zhì zhī');
 }
 showScene(view,first);first=false;
 buttons.forEach((el,i)=>{
  el.firstChild.textContent=words[i].key;
  el.lastChild.textContent=L(words[i].word);el.lastChild.hidden=Lab.lang==='zh';
  el.setAttribute('aria-label',L(stepNames[i]));
 });
 readWord();makeNotes();mixer();photo();
 $('draft').value=drafts[Lab.lang];
});
const pool=[
 [B('Which opening detail puts Ting in conversation with his audience?','开头哪一处让人感到丁肇中在同听众交谈？'),
 B('He offers to speak to everyone about learning science.','他说要向大家谈谈怎样学科学。'),B('He identifies the award he received.','他提到了所获奖项的名称。'),B('He names the essay about his father.','他提到了怀念父亲的文章篇名。'),
 B('“Everyone” directly addresses the listeners. The award helps explain the occasion.','“大家”直接招呼听众。奖项交代了演讲的场合。')],
 [B('How should a speaker introduce Wang’s seven days with bamboo?','转述王阳明格竹七天的事，怎样开头更准确？'),
 B('Ting tells a story about a Ming thinker.','丁肇中讲了一个关于明代思想家的故事。'),B('Ting recalls a week of his own research.','丁肇中回忆了自己做研究的一周。'),B('Ting reports a seven-day study of plant growth.','丁肇中报告了七天里竹子的生长情况。'),
 B('An anecdote is a short story. The seven days belong to Wang in Ting’s telling.','这是演讲中引用的故事。按丁肇中的讲述，想了七天的是王阳明。')],
 [B('Why bring back bamboo when describing a microscope?','说到显微镜，为什么又举竹子的例子？'),
 B('The same plant makes two methods easier to compare.','研究对象相同，两种方法的差别更清楚。'),B('The second passage gives Wang’s measurements.','第二处补充了王阳明的测量数据。'),B('The two passages list steps in a single experiment.','两段依次交代了同一次实验的步骤。'),
 B('Wang thinks hard. Ting proposes growing and examining a plant. No measurement is reported.','前面讲苦想，后面设想栽种、观察。文中没有报告测量结果。')],
 [B('Which detail counts as Ting’s personal testimony?','哪一项属于丁肇中的现身说法？'),
 B('He felt unprepared to make his own research decisions.','他做研究时，发现自己没准备好独立拿主意。'),B('Wang sat on a stool in the courtyard.','王阳明坐在院子里的凳子上。'),B('One could examine a leaf under a microscope.','可以把叶子放在显微镜下观察。'),
 B('He gives evidence from his student days. The other examples are a story and a proposal.','他用自己求学时的经历作证。另两项分别是转述的故事和研究设想。')],
 [B('What changes from “he” to “I” to “we” in these excerpts?','这几处从“他”到“我”再到“我们”，角度有何变化？'),
 B('Ting moves from an earlier thinker to himself, then includes the listeners.','先说古人，再反思自己，最后把听众也包括进来。'),B('Three speakers take turns telling their stories.','三位讲者轮流上台讲故事。'),B('Ting gradually stops including himself in the advice.','丁肇中渐渐把自己排除在建议之外。'),
 B('Ting is the speaker throughout. Each pronoun refers to a different person or group.','讲者始终是丁肇中。几个代词指的是不同的人。')],
 [B('What could the speech lose if an editor cuts Ting’s admission?','如果编辑删掉丁肇中的自我反思，演讲可能失去什么？'),
 B('The chance to hear an expert admit a familiar struggle.','听众少了听专家说起相似困惑的机会。'),B('The only example of how to study bamboo.','听众再也听不到研究竹子的例子。'),B('The invitation to judge for ourselves.','结尾有关独立判断的呼吁也随之消失。'),
 B('The method and appeal remain. A student may miss the sense of a difficulty shared.','方法和呼吁都还在。学生却可能少了那份“他也有过这样的难处”的感受。')],
 [B('A listener says Ting’s experience proves all students struggle in the same way. How far does it reach?','有听众说，丁肇中的经历证明所有学生都有同样的困难。怎样看这份证据？'),
 B('It shows one real difficulty. A wider claim needs more evidence.','它说明一种真实的困难。要推及所有人，还需更多证据。'),B('A scientist’s experience represents every student.','科学家的经历足以代表每个学生。'),B('Personal experience has no place in an argument.','个人经历不能用来支持观点。'),
 B('An example makes an idea concrete. It cannot tell us how common the experience is.','例子让观点具体可感。只凭一个例子，无法判断这种情况有多普遍。')],
 [B('Which ending puts Ting’s appeal into practice?','哪一句结尾把丁肇中的呼吁落实到了行动上？'),
 B('Let’s measure the same two shoots each morning and compare how much they grow.','我们每天早上量这两株竹笋，比比各长了多少吧。'),B('Let’s accept the answer from the most famous speaker.','我们就听名气最大的讲者的吧。'),B('Let’s collect numbers first and decide our goal later.','我们先收集各种数字，以后再想研究目标。'),
 B('A planned comparison gives listeners a goal and evidence they can check.','有计划地比较，既有目标，也有听众可以核对的证据。')]
];
const bank=pool.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
$('quiz').querySelector('.feedback').classList.add('pline');
$('quiz').addEventListener('click',e=>{
 const next=e.target.closest('.qnext');
 if(!next&&!(e.detail===0&&e.target.closest('.opt')))return;
 const el=$('quiz').querySelector(next?'.qtext':'.feedback');el.tabIndex=-1;el.focus();
});
const clean=s=>s.replace(/[✅❌▶↺]/gu,'').trim();
for(const q of bank)B(clean(Lab.UI.wrong.en+q.options[0].en),clean(Lab.UI.wrong.zh+q.options[0].zh));
for(const t of [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])B(clean(t.en),clean(t.zh));
Lab.readAll(()=>clips);
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
 Lab.registerPool(pool.flat().flatMap(t=>[[t.en,'en'],[t.zh,'zh']]));
}
})();
