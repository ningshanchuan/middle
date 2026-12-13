(() => {
'use strict';
const $ = s => document.querySelector(s), all = s => [...document.querySelectorAll(s)];
const bi = (en,zh) => ({en,zh}), L = Lab.L;
const put = (id,o) => { $(id).textContent = L(o); };
const press = (el,on) => el.setAttribute('aria-pressed', String(on));
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const wenyan = {style:'wenyan',work:'马说'};
const roleNames = ['horse','keeper'];
const sounds = ['shí','sì'];
const paths = [bi('Horse → eats → grain','马 → 吃 → 谷物'),bi('Keeper → feeds → horse','喂马人 → 喂 → 马')];
const descriptions = [
 bi('A white horse lowers its head to eat grain.','白马低头吃槽里的谷物。'),
 bi('The keeper tips a scoop of grain into the trough for the horse.','喂马人把谷物倒进马槽。')
];
// Each pivot keeps the source separate from a new sentence with the other actor.
// The last field in each pair cues homophones for device voices.
const meals = [
 ['一食',0,'一食或尽粟一石','一食',
  bi('一食 means one meal. The horse can sometimes eat a whole measure of grain at once.','“一食”是吃一顿。千里马有时一顿能吃完一石粮食。'),
  '人食马','人饲马',bi('Now someone feeds the horse. The original 一食 counts one meal for the horse.','改写成了人喂马。原文“一食”指马吃一顿。')],
 ['食马者',1,'食马者','饲马者',
  bi('马 is the object of 食. It receives the food. 者 points to the person feeding the horse.','“马”在“食”后面，是被喂的对象，叫宾语。“者”指做这件事的人。'),
  '马食粟','马食粟',bi('In the rewrite, 马 comes first and the horse eats grain. In 食马者, someone feeds the horse.','改写把“马”放到前面，让它吃粟。原文“食马者”里的马是被喂的。')],
 ['而食也',1,'而食也','而饲也',
  bi('Carry 食马者 over from the start. The keeper feeds the horse without knowing its ability.','从句首补回“食马者”。喂马人不了解这匹马的本领，就照常喂它。'),
  '马食而不饱','马食而不饱',bi('Here the horse eats and stays hungry. In 而食也 the keeper resumes the action.','改写让马吃了仍不饱。原文“而食也”承接开头的喂马人。')],
 ['食不饱',0,'食不饱，力不足','食不饱，力不足',
  bi('The subject comes from 是马也, “this horse.” The horse goes hungry and lacks strength.','从“是马也”找回主语“这匹马”。马吃不饱，力气就不足。'),
  '人食马而马不饱','人饲马而马不饱',bi('This version names the feeder. The original 食不饱 describes the horse’s hunger.','改写点出了喂马的人。原文“食不饱”写的是马挨饿。')],
 ['食之',1,'食之不能尽其材','饲之不能尽其材',
  bi('之 means “it,” the horse. The keeper’s way of feeding it keeps its talent hidden.','“之”指马。喂马人这样喂它，没能让它发挥全部本领。'),
  '马食其粟','马食其粟',bi('Now the horse eats grain. In 食之, the keeper feeds “it,” the horse.','改写让马吃粮。原文“食之”说的是人喂它，“它”就是马。')]
];
const labels = {
 original:bi('Han Yu’s words','韩愈原文'), rewrite:bi('Trial rewrite','试改句'),
 play:bi('Replay both','重播两幕'), pause:bi('Pause','暂停'), resume:bi('Resume','继续'),
 full:bi('Whole painting','看全图'), zoom:bi('Zoom in 2×','放大马头 2 倍'),
 show:bi('Show subjects','补出主语'), hide:bi('Hide subjects','隐去主语'),
 lineUp:bi('Line up 之','对齐“之”'), undo:bi('Left align','靠左排'),
 compare:bi('Compare the two uses of 策','对照两处“策”'), back:bi('Back to one line','回到单句'),
 silent:bi('Sound unavailable. Follow the written reading or try the CNR recording below.','暂时无法发声。可看读音提示，或试试下方的央广录音。'),
 audio:bi('Chang Liang reads Han Yu’s Horse Essay in Mandarin','常亮诵读韩愈《马说》'),
 englishMode:bi('EN · English','EN · 切换到英文'), chineseMode:bi('中文 · Chinese','中文'),
 art:bi('A white horse raises its head beside a post, its lead taut.','一匹白马昂首立在木桩旁，缰绳绷紧。')
};
const stamps = meals.map(([key],i) => [false,true].map(trial => {
 const start = trial ? labels.rewrite : labels.original;
 return bi(start.en+' · '+(i+1)+'/5 · '+key,start.zh+' · 第'+(i+1)+'处 · '+key);
}));
const easel = $('#easel'), audio = $('#cnr');
let speechId = 0;
function hush(){
 speechId++;
 Lab.stopSpeech();
 $('#hearNote').hidden = $('#voiceNote').hidden = true;
}
const quiet = () => { audio.pause(); hush(); };
audio.onplay = () => { hush(); $('#cnrNote').hidden = true; };
audio.onerror = () => { $('#cnrNote').hidden = false; };
function say(text,note){
 quiet();
 const id = speechId;
 const fail = () => {
  if (id !== speechId) return;
  put(note,labels.silent); $(note).hidden = false;
 };
 const result = Lab.speak(text,{lang:'zh',rate:.83,onend:ok => { if (!ok) fail(); }});
 if (!result || (!window.speechSynthesis && !Lab.recordingUrl(text,'zh'))) fail();
}
let index = 0, actor = 0, phase = 'idle', timer, remaining, endTime, drag;
function drawMeal(){
 const row = meals[index], trial = actor !== row[1], phrase = row[trial ? 5 : 2];
 easel.dataset.role = roleNames[actor];
 all('#caption span').forEach((el,i) => el.classList.toggle('lit',i === actor+1));
 $('#painting').setAttribute('aria-label', L(descriptions[actor]));
 put('#sound', sounds[actor]);
 all('.roles button').forEach((el,i) => press(el,i === actor));
 all('#tiles button').forEach((el,i) => {
  press(el,i === index);
  el.setAttribute('aria-label', L(stamps[i][0]));
 });
 put('#version', stamps[index][+trial]);
 const line = !trial && (index === 1 || index === 2) ? '食马者不知其能千里而食也' : phrase;
 const focus = !trial && index === 2 ? line.lastIndexOf('食') : line.indexOf('食');
 $('#clause').innerHTML = line.slice(0,focus)+'<mark><ruby>食<rt>'+sounds[actor]+'</rt></ruby></mark>'+line.slice(focus+1);
 put('#flow',paths[actor]);
 put('#why',row[trial ? 7 : 4]);
 drawPlay();
}
function drawPlay(){
 easel.classList.toggle('playing',phase !== 'idle' && !reduce.matches);
 easel.classList.toggle('paused',phase === 'paused');
 put('#play',labels[phase === 'idle' ? 'play' : phase === 'paused' ? 'resume' : 'pause']);
}
function stop(){ clearTimeout(timer); phase = 'idle'; drawPlay(); }
function choose(i,a = meals[i][1]){
 drag?.cancel(); stop(); quiet(); index = i; actor = a; drawMeal();
}
function run(ms){
 phase = 'running'; drawPlay();
 endTime = performance.now()+ms;
 timer = setTimeout(() => {
  if (index === 1){ stop(); return; }
  index = 1; actor = 1; drawMeal(); run(4300);
 },ms);
}
function pause(){
 remaining = Math.max(0,endTime-performance.now());
 clearTimeout(timer); phase = 'paused'; drawPlay();
}
$('#play').onclick = () => {
 if (phase === 'running') pause();
 else if (phase === 'paused') run(remaining);
 else { choose(0); run(4300); }
};
$('#reset').onclick = () => choose(0);
$('#hear').onclick = () => {
 if (phase === 'running') pause();
 const row = meals[index];
 say(row[actor === row[1] ? 3 : 6],'#hearNote');
};
reduce.addEventListener('change',stop);
document.addEventListener('visibilitychange',() => { if (document.hidden && phase === 'running') pause(); });
all('.roles button').forEach((b,a) => b.onclick = () => choose(index,a));
function target(x,y){
 const hit = document.elementFromPoint(x,y);
 if (!hit) return -1;
 const b = hit.closest('.roles button');
 if (b) return roleNames.indexOf(b.dataset.role);
 if (!hit.closest('#painting')) return -1;
 const r = $('#painting').getBoundingClientRect();
 return x < r.left + r.width*.59 ? 0 : 1;
}
function clearDrag(){
 if (!drag) return;
 const {b,id,ghost} = drag;
 drag = null;
 ghost?.remove();
 if (b.hasPointerCapture(id)) b.releasePointerCapture(id);
 all('.roles button').forEach(el => el.classList.remove('over'));
}
meals.forEach(([phrase],i) => {
 const b = document.createElement('button');
 b.textContent = phrase; $('#tiles').append(b);
 let suppress = false;
 b.onclick = e => { if (!suppress || e.detail === 0) choose(i); suppress = false; };
 b.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0 || drag) return;
  if (phase === 'running') pause();
  suppress = false;
  drag = {id:e.pointerId,x:e.clientX,y:e.clientY,b,cancel:() => { suppress = true; clearDrag(); }};
  b.setPointerCapture(e.pointerId);
 };
 b.onpointermove = e => {
  if (drag?.id !== e.pointerId) return;
  const x = e.clientX, y = e.clientY;
  if (!drag.ghost){
   if (Math.hypot(x-drag.x,y-drag.y) < 7) return;
   suppress = true;
   drag.ghost = document.createElement('span');
   drag.ghost.className = 'ghosttile'; drag.ghost.textContent = phrase;
   drag.ghost.setAttribute('aria-hidden','true'); document.body.append(drag.ghost);
  }
  Object.assign(drag.ghost.style,{left:x+'px',top:y+'px'});
  const a = target(x,y);
  all('.roles button').forEach((el,k) => el.classList.toggle('over',a === k));
 };
 b.onpointerup = e => {
  if (drag?.id !== e.pointerId) return;
  const a = drag.ghost ? target(e.clientX,e.clientY) : -1;
  if (document.elementFromPoint(e.clientX,e.clientY)?.closest('button') !== b) suppress = true;
  clearDrag();
  if (a >= 0) choose(i,a);
 };
 b.onpointercancel = b.onlostpointercapture = e => { if (drag?.id === e.pointerId){ suppress = true; clearDrag(); } };
});
window.addEventListener('blur',() => drag?.cancel());
document.addEventListener('keydown',e => { if (e.key === 'Escape') drag?.cancel(); });

const traces = [
 ['策','不以其道',bi('Keeper','喂马人'),bi('Verb · drive','动词 · 驱赶'),bi('策之 → drive it','策之 → 赶马'),
  bi('The keeper uses the wrong method to drive the horse.','喂马人用鞭子赶马，方法却不对。'),
  bi('策 acts on 之. A word that usually names a whip now tells us what the keeper does.','“策”后面接着“之”。本来指马鞭的“策”，在这里说的是人用鞭赶马的动作。')],
 ['食','不能尽其材',bi('Keeper','喂马人'),bi('Pronoun · the horse','代词 · 指马'),bi('食之 → feed it','食之 → 喂马'),
  bi('The keeper feeds it without bringing out its full ability.','喂马人喂它，却没能让它充分发挥才能。'),
  bi('The subject still comes from 食马者. Both 之 and 其 in 其材 point to the horse.','主语还是上文的“食马者”。“之”指马，“其材”就是这匹马的才能。')],
 ['鸣','而不能通其意',bi('Horse','马'),bi('Change of subject','中途换主语'),bi('Horse calls → keeper misses the meaning','马鸣 → 人不懂'),
  bi('The horse neighs, but the keeper cannot understand it.','马嘶鸣，喂马人却听不懂它的意思。'),
  bi('Here 之 is a particle, a word that helps the rhythm. Leave it untranslated. After 而, supply “the keeper.”','这里把“之”看作调节音节的助词，不单独翻译。“而”后补出“喂马人”。')],
 ['执策而临','',bi('Keeper','喂马人'),bi('Noun · a whip','名词 · 马鞭'),bi('执策 → hold the whip','执策 → 拿着马鞭'),
  bi('The keeper stands facing the horse, whip in hand.','喂马人拿着马鞭，面对着这匹马。'),
  bi('执 means “hold.” It needs something to hold, so 策 names an object here. 临之 means “face it.”','“执”是拿着。手里拿着的“策”是东西，所以是名词。“临之”就是面对着马。')]
];
let trace = 0, reveal = false, align = true, previousTrace = 0;
const compare = [bi('Verb and noun · same sound, cè','动词与名词 · 都读 cè'),bi('策之 ↔ 执策','策之 ↔ 执策'),
 bi('Drive it with a whip. Hold the whip.','用鞭子赶它。拿着马鞭。'),
 bi('Look just to either side. In 策之, 之 receives the action. In 执策, 策 receives the action of holding.','往左右看一个字。“策之”里，“之”是被驱赶的对象。“执策”里，“策”是被拿着的东西。')];
function traceMarkup(i,shown,lang){
 const [start,end,who] = traces[i];
 const prefix = shown ? '<small>〔'+who[lang]+'〕</small>' : '';
 const tail = shown && i === 2 ? '而<small>〔'+traces[0][2][lang]+'〕</small>不能通其意' : end;
 return prefix+'<i>'+start+'<b>之</b>'+tail+'</i>';
}
function drawTrace(){
 $('#lines').classList.toggle('aligned',align);
 all('#lines button').forEach((b,i) => {
  b.innerHTML = traceMarkup(i,reveal,Lab.lang);
  press(b,trace === i || (trace === 4 && (i === 0 || i === 3)));
 });
 press($('#align'),align); press($('#restore'),reveal); press($('#compare'),trace === 4);
 put('#align',align ? labels.undo : labels.lineUp);
 put('#restore',reveal ? labels.hide : labels.show);
 put('#compare',trace === 4 ? labels.back : labels.compare);
 const [tag,line,meaning,why] = trace === 4 ? compare : traces[trace].slice(3);
 put('#traceLabel',tag); put('#traceLine',line); put('#traceMeaning',meaning); put('#traceWhy',why);
}
traces.forEach((_,i) => {
 const b = document.createElement('button');
 $('#lines').append(b); b.onclick = () => { trace = i; drawTrace(); };
});
$('#restore').onclick = () => { reveal = !reveal; drawTrace(); };
$('#align').onclick = () => { align = !align; drawTrace(); };
$('#compare').onclick = () => {
 if (trace === 4) trace = previousTrace;
 else { previousTrace = trace; trace = 4; }
 drawTrace();
};

const voices = [
 [bi('Keeper','喂马人'),'“天下无马！”',bi('A confident claim','一口断定'),'无',
  bi('“There are no fine horses anywhere!”','“天下没有千里马！”'),
  bi('Stress 无, “none,” and read it firmly. 曰 introduces the keeper’s words. His speech ends at the closing quotation mark.','重读“无”，语气肯定。“曰”引出喂马人的原话。喂马人的话到右引号为止。')],
 [bi('Han Yu','韩愈'),'呜呼！其真无马邪？',bi('A sigh, then a challenge','先叹息，再反问'),'其真无马邪',
  bi('Ah! Can there really be no fine horses?','唉！难道真的没有千里马吗？'),
  bi('Pause after the sigh. 其 means “can it really be?” 邪 (yé) closes a rhetorical question. Han Yu expects us to doubt the claim.','“呜呼”后停一停。“其”加强反问语气，可译成“难道”。“邪”读 yé，同“耶”。韩愈这样问，已经在否定“无马”。')],
 [bi('Han Yu','韩愈'),'其真不知马也！',bi('An ironic conclusion','带讽刺的推断'),'不知',
  bi('I suspect they really have no idea how to judge a horse!','恐怕是他们真的不懂马吧！'),
  bi('This 其 suggests “I suspect.” Stress 不知 and finish on 也. Han Yu is criticizing the person who fails to recognize the horse.','这次“其”表推测，可译成“恐怕”。重读“不知”，读到“也”收住。韩愈批评的是不识马的人。')]
];
let voice = 0;
function drawVoice(){
 all('#speakers button').forEach((b,i) => {
  b.innerHTML = '<small>'+L(voices[i][0])+'</small><span data-nopy lang="zh">'+voices[i][1]+'</span>';
  press(b,i === voice);
 });
 const [,line,tone,key,spoken,note] = voices[voice];
 put('#tone',tone); put('#spoken',spoken); put('#direction',note);
 $('#stress').innerHTML = line.replace(key,'<mark>'+key+'</mark>');
}
function selectVoice(i){ quiet(); voice = i; drawVoice(); }
voices.forEach((_,i) => {
 const b = document.createElement('button');
 $('#speakers').append(b); b.onclick = () => selectVoice(i);
});
$('#nextVoice').onclick = () => selectVoice((voice+1)%3);
const spokenLine = i => voices[i][1].replace('邪','耶');
$('#voicePlay').onclick = () => say(spokenLine(voice),'#voiceNote');

const evidence = [
 ['食不饱',bi('Hunger','没吃饱'),bi('The keeper gives a fine horse an ordinary ration. The horse is still hungry.','喂马人按普通马的食量给粮。千里马吃了，还是饿。')],
 ['力不足',bi('Weakness','没力气'),bi('The horse lacks strength because it has too little to eat.','马吃不饱，所以没有足够的力气。')],
 ['才美不外见',bi('Hidden talent','本领难显'),bi('见 reads xiàn here. The horse still has the ability, but cannot show it.','“见”同“现”，读 xiàn。马有本领，却没法表现出来。')],
 ['天下无马！',bi('A false verdict','判断失误'),bi('The keeper sees a weak horse and concludes that no fine horses exist. He overlooks his own part in its weakness.','喂马人见马跑不动，就断言天下没有千里马。他没想到，马无力正是因为自己给的粮太少。')]
];
let step = 0;
function drawChain(){
 all('#chain button').forEach((b,i) => {
  const [line,caption] = evidence[i];
  b.innerHTML = '<span lang="zh">'+line+'</span><small>'+L(caption)+'</small>';
  press(b,i === step);
 });
 put('#evidenceNote',evidence[step][2]);
}
evidence.forEach((_,i) => {
 const b = document.createElement('button');
 b.onclick = () => { step = i; drawChain(); };
 $('#chain').append(b);
});

const paragraphs = [
 [1,'世有伯乐，然后有千里马。千里马常有，而伯乐不常有。',
 'shì yǒu bó lè rán hòu yǒu qiān lǐ mǎ qiān lǐ mǎ cháng yǒu ér bó lè bù cháng yǒu',
 bi('Bole (伯乐) was a legendary judge of horses. A li (里) is a unit of distance. A 千里马 is a horse said to cover a thousand li in a day.','伯乐，传说中善于相马的人。里，长度单位。千里马，指能日行千里的骏马。'),
 '世间有了伯乐，千里马才会被人认出来。千里马常有，伯乐却不常有。',
 'It takes someone like Bole to recognize a thousand-li horse. Such horses are common, but judges like Bole are rare.'],
 [1,'故虽有名马，只辱于奴隶人之手，骈死于槽枥之间，不以千里称也。',
 'gù suī yǒu míng mǎ zhǐ rǔ yú nú lì rén zhī shǒu pián sǐ yú cáo lì zhī jiān bù yǐ qiān lǐ chēng yě',
 bi('奴隶人 means servants. 骈死 means to die alongside other horses. 槽枥 is a feeding trough. 称 means to become known.','奴隶人，仆役。骈死，和普通马一起死去。槽枥，马槽。称，出名。'),
 '所以，虽然有名马，它也只能在仆役手里受屈辱。它和普通马一起死在马槽旁，没能因日行千里而出名。',
 'So although fine horses exist, they suffer mistreatment at the hands of servants. They die beside ordinary horses at the trough. They never win fame for traveling a thousand li a day.'],
 [2,'马之千里者，一食或尽粟一石。',
 'mǎ zhī qiān lǐ zhě yī shí huò jìn sù yī shí',
 bi('马之千里者 describes a horse that can travel a thousand li a day. 或 means “sometimes.” 尽 means “finish.” 粟 is grain. 石 measures volume.','马之千里者，能日行千里的马。或，有时。尽，吃完。粟，粮食。石，容量单位。'),
 '能日行千里的马，有时一顿能吃完一石粮食。',
 'A thousand-li horse can sometimes eat a whole measure of grain in one sitting.'],
 [2,'食马者不知其能千里而食也。',
 'sì mǎ zhě bù zhī qí néng qiān lǐ ér sì yě',
 bi('Both uses of 食 mean “feed.” 其 refers to the horse.','两个“食”都同“饲”，喂养。其，它，指千里马。'),
 '喂马的人不知道它能日行千里，就按普通马的食量喂它。',
 'The keeper feeds it like an ordinary horse, unaware it can travel a thousand li.'],
 [2,'是马也，虽有千里之能，食不饱，力不足，才美不外见，且欲与常马等不可得，安求其能千里也？',
 'shì mǎ yě suī yǒu qiān lǐ zhī néng shí bù bǎo lì bù zú cái měi bù wài xiàn qiě yù yǔ cháng mǎ děng bù kě dé ān qiú qí néng qiān lǐ yě',
 bi('是 means “this.” 能 is ability. 见 stands for 现, “show.” 且 means “even.” 等 means “match.” 安 asks “how?”','是，这。能，本领。见，同“现”，显现。且，尚且。等，等同。安，怎么。'),
 '这匹马虽然能日行千里，却吃不饱。它力气不足，才能和优点就显不出来。它连普通马都赶不上，怎么能要求它日行千里呢？',
 'Although this horse can travel a thousand li a day, it goes hungry. Without strength it cannot show its gifts. It cannot even match an ordinary horse. How can we expect it to travel a thousand li?'],
 [3,'策之不以其道，食之不能尽其材，鸣之而不能通其意，执策而临之，曰：',
 'cè zhī bù yǐ qí dào sì zhī bù néng jìn qí cái míng zhī ér bù néng tōng qí yì zhí cè ér lín zhī yuē',
 bi('道 is the proper method. 尽其材 means to bring out its full ability. 通 means “understand.” 临 means “face.” 曰 means “say.”','道，正确的方法。尽其材，让它充分发挥才能。通，理解。临，面对。曰，说。'),
 '喂马人赶马不用正确的方法，喂它又不能让它发挥才能。马嘶鸣，他却不懂它的意思。他拿着鞭子面对马，说：',
 'The keeper drives it the wrong way and feeds it poorly, hiding its gifts. It neighs, but he cannot understand. He faces the horse, whip in hand, and says,'],
 [3,'“天下无马！”','tiān xià wú mǎ',
 bi('马 here means a fine horse.','马，这里特指千里马。'),
 '“天下没有千里马！”','“There are no fine horses anywhere!”'],
 [3,'呜呼！其真无马邪？其真不知马也！','wū hū qí zhēn wú mǎ yé qí zhēn bù zhī mǎ yě',
 bi('呜呼 is a sigh. The first 其 signals a rhetorical question. The second suggests an inference.','呜呼，叹词。前一个“其”加强反问，后一个“其”表示推测。'),
 '唉！难道真的没有千里马吗？恐怕是他们真的不懂马吧！',
 'Ah! Can there really be no fine horses? I suspect they really have no idea how to judge a horse!']
];
const heads = paragraphs.map(([n],i) => bi('§ '+n+' · '+(i === 6 ? 'Keeper' : 'Han Yu'),'第'+['','一','二','三'][n]+'段 · '+(i === 6 ? '喂马人' : '韩愈')));
function ruby(line,py){
 const syllables = py.split(' ');
 let k = 0;
 return line.replace(/[一-鿿]/g,c => '<ruby>'+c+'<rt>'+syllables[k++]+'</rt></ruby>');
}
function renderPages(){
 $('#pages').innerHTML = paragraphs.map(([,line,py,notes,zh,en],i) =>
  '<article class="leaf"><div><h3>'+L(heads[i])+'</h3>'+
  '<p class="script" data-nopy lang="zh" data-read-style="wenyan" data-work="马说">'+ruby(line,py)+'</p>'+
  '<p class="fine gloss">'+L(notes)+'</p></div><div><p class="plain" lang="zh">'+zh+'</p>'+
  '<p class="translation" lang="en">'+en+'</p></div></article>').join('');
}
const layers = {py:true,notes:true,modern:true,english:true};
function layerSync(){
 for (const [key,on] of Object.entries(layers)){
  $('#pages').classList.toggle(key+'On',on); press($('#'+key),on);
 }
}
for (const key of Object.keys(layers)) $('#'+key).onclick = () => {
 layers[key] = !layers[key]; layerSync();
};
layerSync();
function art(){
 const zoom = $('#portrait').classList.contains('zoom');
 put('#zoom',labels[zoom ? 'full' : 'zoom']);
 $('#white').alt = L(labels.art);
}
$('#zoom').onclick = () => { $('#portrait').classList.toggle('zoom'); art(); };
$('#white').onerror = () => { $('#white').hidden = $('#zoom').hidden = true; $('#missing').hidden = false; };
if ($('#white').complete && !$('#white').naturalWidth) $('#white').onerror();

const question = (en,zh,options,answer,reason,why) => ({q:bi(en,zh),options,answer,explain:bi(reason,why)});
const quiz = [
 question('Which pair describes the horse eating?','哪一组都写马在吃？',
 [bi('一食 and 食不饱','一食、食不饱'),bi('食马者 and 食之','食马者、食之'),bi('而食也 and 一食','而食也、一食')],0,
 'Both read shí. One counts a meal. The other says the horse cannot eat its fill.','两处都读 shí。前一处说马吃一顿，后一处说马吃不饱。'),
 question('How does 食 sound in 而食也, and who acts?','“而食也”的“食”怎么读？谁在做动作？',
 [bi('shí · the horse','shí，马'),bi('sì · the keeper','sì，喂马人'),bi('shí · the keeper','shí，喂马人')],1,
 'The subject is still 食马者. Both uses of 食 in this sentence mean “feed.”','从句首补回主语“食马者”。这句话两处“食”都是喂养的意思。'),
 question('Where is 策 a noun?','哪一处的“策”是名词？',
 [bi('策之, because 之 follows it','“策之”，后面有“之”'),bi('Both, since the sound stays cè','两处都是，都读 cè'),bi('执策, because it names what is held','“执策”，指手里拿的东西')],2,
 '执 already gives the action. 策 names the whip in the keeper’s hand.','“执”已经写了拿的动作。“策”指喂马人手里的马鞭。'),
 question('What can replace 之 in 执策而临之?','“执策而临之”的“之”可以换成什么？',
 [bi('The keeper','喂马人'),bi('The horse','千里马'),bi('The whip','马鞭')],1,
 '临 means “face.” The keeper faces the very horse whose talent he misses.','“临”是面对。喂马人面对的，正是他认不出的千里马。'),
 question('In 鸣之而不能通其意, who calls out and who fails to understand?','“鸣之而不能通其意”里，谁鸣，谁不懂？',
 [bi('The horse neighs. The keeper fails to understand.','马鸣，人不懂。'),bi('The keeper calls. The horse fails to understand.','人喊，马不懂。'),bi('The horse does both.','两个动作都是马做的。')],0,
 'At 而 the subject shifts. The horse neighs, and the keeper fails to understand it.','“而”前后主语变了。嘶鸣的是马，听不懂的是人。'),
 question('Where does Han Yu start speaking again?','韩愈从哪里接回了话头？',
 [bi('At 曰','从“曰”开始'),bi('At 天下无马','从“天下无马”开始'),bi('At 呜呼','从“呜呼”开始')],2,
 'The keeper’s claim ends with the closing quote. The sigh belongs to Han Yu.','后引号标出了喂马人话语的结束。紧接着的叹息来自韩愈。'),
 question('How do the two closing uses of 其 differ?','结尾两个“其”的语气有什么不同？',
 [bi('Both ask for information.','两句都在打听消息。'),bi('First a challenge, then an inference.','先反问，后推断。'),bi('First a command, then a wish.','先命令，后许愿。')],1,
 'The question challenges “no horses.” The answer suggests that the keeper cannot recognize one.','反问质疑“无马”，推断指出问题出在“不知马”。'),
 question('Which detail best exposes the irony in “There are no fine horses”?','哪一处最能揭出“天下无马”的反讽？',
 [bi('The keeper faces the very horse whose talent he has hidden by underfeeding it.','喂马人就站在被自己埋没的千里马面前。'),bi('Grain was measured by volume.','古人用容量单位量粮食。'),bi('Bole knew about horses.','伯乐善于相马。')],0,
 'Poor feeding leaves the horse weak. The keeper mistakes that result for a lack of talent.','喂得不好使马无力。喂马人却把这个结果当成马没有本领的证据。')
];
Lab.quiz($('#quiz'),quiz,{count:8});
// The shared quiz disables the selected option and hides Next after advancing.
// Keep the keyboard at the feedback or the new question instead of losing focus.
for (const el of all('#quiz .qtext,#quiz .feedback')) el.tabIndex = -1;
$('#quiz .explain').id = 'answerReason';
$('#quiz .feedback').setAttribute('aria-describedby','answerReason');
$('#quiz').addEventListener('click',e => {
 if (e.target.closest('.opt')) $('#quiz .feedback').focus();
 if (e.target.closest('.qnext')) $('#quiz .qtext').focus();
});
Lab.onLang(() => {
 drag?.cancel(); quiet();
 if (!Lab.topic) document.title = Lab.lang === 'zh' ? '《马说》中“食”的两种读音 | 天才课堂' : 'Two Readings of 食 in Han Yu’s Horse Essay | Genius Classroom';
 // The shared mobile header hides the captions alongside the two icons.
 for (const el of all('.lab-nav .home,.lab-nav .crumb a')){
  const caption = el.querySelector('span');
  if (caption) el.setAttribute('aria-label',caption.textContent);
 }
 $('.lab-lang [data-lang=en]')?.setAttribute('aria-label',L(labels.englishMode));
 $('.lab-lang [data-lang=zh]')?.setAttribute('aria-label',L(labels.chineseMode));
 audio.setAttribute('aria-label',L(labels.audio));
 drawMeal(); drawTrace(); drawVoice(); drawChain(); renderPages(); art();
});
if (!reduce.matches) run(4300);

// Include both languages, even for hidden reader layers, alternate panels and collapsed examples.
Lab.readAll(() => {
 const rows = [], add = (text,lang='zh',style) => rows.push(style ? [text,lang,style] : [text,lang]);
 const both = o => {add(o.en,'en'); add(o.zh);};
 for (const el of all('main [data-zh],header [data-zh]:not(#caption span)')){
  add(el.dataset.en.replace(/\s*↗$/,''),'en'); add(el.dataset.zh.replace(/\s*↗$/,''));
 }
 for (const lang of ['en','zh']){
  add(all('#caption span').map(s => s.dataset[lang]).join(''),lang);
  const h = document.createElement('div');
  h.innerHTML = $('header h1').dataset[lang+'Html'];
  add(h.textContent,lang);
 }
 add('食马者不知其能千里而食也','zh',wenyan);
 for (const el of all('main [lang=zh].script:not([id]):not(.leaf *)')){
  const c = el.cloneNode(true); c.querySelectorAll('[aria-hidden]').forEach(n => n.remove());
  add(c.textContent, 'zh', wenyan);
 }
 [...Object.values(labels),...paths,...descriptions,...heads,...stamps.flat()].forEach(both);
 meals.forEach(([phrase,,line,reading,why,rewrite,alt,note]) => {
  add(phrase); add(line,'zh',wenyan); add(reading); add(rewrite); add(alt); both(why); both(note);
 });
 const plain = document.createElement('div');
 traces.forEach(([a,z,who,tag,line,meaning,reason],i) => {
  add(a+'之'+z,'zh',wenyan);
  for (const lang of ['zh','en']){
   plain.innerHTML = traceMarkup(i,true,lang);
   add(plain.textContent,lang);
  }
  both(who); both(tag); both(line); both(meaning); both(reason);
 });
 compare.forEach(both);
 voices.forEach(([who,line,tag,,meaning,note],i) => {
  both(who); add(line,'zh',wenyan); add(spokenLine(i)); both(tag); both(meaning); both(note);
  for (const lang of ['zh','en']) add(who[lang]+line,lang);
 });
 evidence.forEach(([line,caption,note]) => {
  add(line,'zh',wenyan); both(caption); both(note);
  for (const lang of ['zh','en']) add(line+caption[lang],lang);
 });
 for (const lang of ['zh','en']){
  for (const key of ['right','nextQ','again']) add(Lab.UI[key][lang],lang);
  quiz.forEach(q => add(Lab.UI.wrong[lang]+q.options[q.answer][lang],lang));
 }
 paragraphs.forEach(([,line,,notes,zh,en]) => {
  add(line,'zh',wenyan); both(notes); add(zh); add(en,'en');
 });
 // Mixed scripts and decorative symbols can change both the clip key and
 // the language chosen by the site's double-click reader.
 const seen = new Set(rows.map(([t,l]) => Lab.speechKey(t,l)));
 if (Lab.readUnits) for (const [text] of rows.slice()){
  plain.textContent = text;
  const unit = Lab.readUnits(plain);
  if (!unit) continue;
  for (const part of unit.parts){
   const key = Lab.speechKey(part,unit.lang);
   if (!seen.has(key)){ add(part,unit.lang); seen.add(key); }
  }
 }
 return rows;
});
if (window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(quiz.flatMap(q => [q.q,...q.options,q.explain].flatMap(o => [[o.en,'en'],[o.zh,'zh']])));
}
})();
