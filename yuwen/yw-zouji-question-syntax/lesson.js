(() => {
'use strict';
const $ = id => document.getElementById(id), L = Lab.L;
const clips = new Map();
function add(t,lang) { clips.set(lang+t,[t,lang]); return t; }
function B(en,zh) { return {en:add(en,'en'),zh:add(zh,'zh')}; }
const verse={style:'wenyan',work:'邹忌讽齐王纳谏'};
const Z = s => { clips.set('zh'+s,[s,'zh',verse]);return s; };
const standard=B('Chinese language arts · Grade 9, second volume, Unit 6 · Georgia 7.T.SS.2','统编语文九年级下册第六单元 · 佐治亚州 7.T.SS.2');
Lab.ready(()=>{
 // Retain the shared navigation, with the correct textbook volume on this page.
 const p=document.querySelector('.lab-footer p');
 if(p){p.dataset.zh=standard.zh;p.textContent=standard.en;}
 document.querySelectorAll('.lab-nav [data-zh],.lab-footer [data-zh]').forEach(el=>B(el.textContent,el.dataset.zh));
});
document.querySelectorAll('[data-zh]').forEach(el=>B(el.textContent,el.dataset.zh));
document.querySelectorAll('[data-nav]').forEach(el=>B(el.dataset.nav,el.dataset.navZh));
const set = (id,t) => { $(id).textContent=L(t); };
const press = (el,on) => el.setAttribute('aria-pressed',String(on));
const group = id => Array.from($(id).querySelectorAll('button'));
const select = (id,n) => group(id).forEach((el,i)=>press(el,i===n));
const choose = (id,fn) => group(id).forEach((el,i)=>el.onclick=()=>{stop();fn(i)});
const reduce = matchMedia('(prefers-reduced-motion:reduce)');
const labels = {
 front:B('Turn the mirror','翻看镜背'), back:B('See reflection','回到镜前'),
 face:B('An imagined reflection. Tap the sentence or slide 孰 (shú, “who”). Watch its neighbor change.','镜面为想象图。点句子或滑动“孰”（shú），看它挨着哪个字。'),
 photo:B('This Warring States mirror measures 8.5 cm across. Four dragons surround the knob. Nothing ties this mirror to Zou Ji.','这面战国铜镜直径仅8.5厘米。四条龙环绕镜钮。没有证据表明邹忌用过这面镜子。'),
 missing:B('The photo could not load. The museum credit below links to the original.','照片暂时无法显示。可从下方的图片来源查看原图。'),
 nextWord:[Z('孰与'),Z('孰美')],
 move:B('Move 孰 within the question','移动问句里的“孰”'),
 start:B('Hear the exchanges','听三问三答'), again:B('Hear his thoughts','听邹忌自省'),
 read:B('Listen','听读'), stop:B('Stop','停止'),
 silent:B('Audio unavailable. Follow the highlighted lines instead.','暂时无法播放声音。可跟着标出的句子读。'),
 original:B('Original','原句'), variation:B('Reordered example','调序示例'),
 before:B('Read 孰与 as a pair. It asks how one person compares with another. 美 means “handsome.”','“孰与”连起来读，表示“跟……相比，谁更……”。这里比的是相貌。'),
 after:B('与 links the two people first. 孰美 then asks which of them is more handsome.','“与”先把两人连起来。“孰美”再问两人中谁更美。')
};
const dialogues = [
 {
  name:B('His wife','妻'),speaker:B('His wife’s reply','妻的原答'),
  me:'我',xu:'城北徐公',order:0,
  natural:B('Who’s more handsome, me or Master Xu from the north of town?','我和城北的徐公相比，谁更美？'),
  response:Z('君美甚，徐公何能及君也？'),
  reply:B('You are so handsome! How could Master Xu ever match you?','您美极了，徐公怎么比得上您呢？'),
  tone:B('甚 intensifies her praise. Her rhetorical question needs no answer. It means Xu cannot match him.','“甚”加重赞美。接着用反问，意思是徐公比不上邹忌，无须对方作答。'),
  belief:Z('吾妻之美我者，私我也；'),reason:B('Zou Ji thinks his wife calls him handsome because she favors him. 私 means “favor.”','他想，妻子认为他美，是因为偏爱他。“私”就是偏爱。'),
  court:Z('宫妇左右莫不私王'),echo:B('Zou Ji says the palace women and close attendants all favor the king.','邹忌说，宫中女子和近臣都偏爱齐王。'),
  translations:[B('My wife thinks I am handsome.','妻子认为我美。'),B('I am handsome.','我很美。'),B('My wife makes me handsome.','妻子使我变美。')]
 },
 {
  name:B('His concubine','妾'),speaker:B('His concubine’s reply','妾的原答'),
  me:'吾',xu:'徐公',order:0,
  natural:B('Who’s more handsome, me or Master Xu?','我和徐公相比，谁更美？'),
  response:Z('徐公何能及君也？'),reply:B('How could Master Xu match you?','徐公怎么比得上您呢？'),
  tone:B('A concubine was a partner of lower status than a wife. She repeats the rhetorical question but leaves out 君美甚.','古代男子在妻子之外还可能有妾，妾的地位低于妻。她也用“何能”反问，省去了“君美甚”。'),
  belief:Z('妾之美我者，畏我也；'),reason:B('Zou Ji thinks his concubine praises him out of fear. 畏 means “fear.”','他想，妾认为他美，是因为害怕他。“畏”就是害怕。'),
  court:Z('朝廷之臣莫不畏王'),echo:B('Zou Ji says all the officials at court fear the king.','邹忌说，朝中的大臣都畏惧齐王。'),
  translations:[B('My concubine thinks I am handsome.','妾认为我美。'),B('I am handsome.','我很美。'),B('My concubine makes me handsome.','妾使我变美。')]
 },
 {
  name:B('His guest','客'),speaker:B('His guest’s reply','客的原答'),
  me:'吾',xu:'徐公',order:1,
  natural:B('Between me and Master Xu, who’s more handsome?','我和徐公，谁更美？'),
  response:Z('徐公不若君之美也。'),reply:B('Master Xu is less handsome than you.','徐公不如您美。'),
  tone:B('不若 means “falls short of.” The guest states the comparison directly. 君 refers to Zou Ji.','“不若”就是“不如”。客人用陈述句直接比较。“君”指邹忌。'),
  belief:Z('客之美我者，欲有求于我也。'),reason:B('Zou Ji thinks the guest praises him because he wants a favor. 求 means “ask for.”','他想，客人认为他美，是因为有事相求。“求”是请求。'),
  court:Z('四境之内莫不有求于王'),echo:B('He suggests that everyone in Qi wants something from the king.','邹忌说，齐国境内的人都有事求齐王。'),
  translations:[B('The guest thinks I am handsome.','客人认为我美。'),B('I am handsome.','我很美。'),B('The guest makes me handsome.','客人使我变美。')]
 }
];
function parts(d,order) {
 const a = [['me',d.me],['pivot','孰'],['with','与'],['xu',d.xu],['end','美？']];
 if (order) a.splice(3,0,a.splice(1,1)[0]);
 return a;
}
dialogues.forEach((d,i)=>{
 const who = i===0 ? 'Master Xu from the north of town' : 'Master Xu';
 d.literal = [B('I · who · compared with · '+who+' · handsome?',(i?'吾（我）':'我')+' · 谁 · 跟 · '+d.xu+' · 美？'),
 B('I · and · '+who+' · who · handsome?',(i?'吾（我）':'我')+' · 和 · '+d.xu+' · 谁 · 美？')];
 d.questions = [0,1].map(n=>Z(parts(d,n).map(a=>Z(a[1])).join('')));
 d.head = [0,1].map(n=>{
  const label=n===d.order?labels.original:labels.variation;
  return B((i+1)+' / 3 · '+label.en,'第'+(i+1)+'问 · '+label.zh);
 });
});
const interpretations=[
 B('美 takes 我 as its object. It means “consider me handsome.” This use is called 意动. We still know who holds the opinion.','“美”带宾语“我”，意思是“认为我美”。这叫意动用法。译文要说清是谁这样想。'),
 B('The person judging has disappeared. This turns an opinion into a fact. Zou Ji is reporting his wife’s opinion, not a fact.','作判断的人消失了。这样译把看法说成了事实。邹忌说的是妻子的看法，不是事实。'),
 B('“Makes” suggests an actual change in appearance. Nobody changes Zou Ji’s face in this scene.','“使”表示让相貌发生变化。文中没有人改变邹忌的相貌。')
];
const scenes=[
 ['吾与徐公','美？',B('“Between me and Xu, who’s more handsome?” The two people come first. 孰 asks which person has the quality 美.','“我和徐公，谁更美？”前面有两个人，后面是“美”。“孰”问的是谁。')],
 ['明日徐公来，','视之',B('“The next day Xu came. Zou Ji looked closely at him.” Before 视, 孰 means “carefully,” like 熟. 之 points to Xu.','“第二天徐公来了，邹忌仔细看他。”这里“孰”同“熟”，修饰“视”，说明怎么看。“之”指徐公。')]
];
scenes.forEach(([a,b])=>Z(a+'孰'+b));
let person=0,order=0,literal=0,turned=false,scene=0,thought=0,version=0;
function glide(el,old){
 if (reduce.matches || !old || !el.animate) return;
 const now=el.getBoundingClientRect(), dx=old.left-now.left;
 if(Math.abs(dx)>1)el.animate([{transform:'translateX('+dx+'px) translateY(-7px)'},{transform:'none'}],{duration:440,easing:'cubic-bezier(.2,.8,.3,1)'});
}
const photo=document.querySelector('#turn img');
function flip(){
 press($('turn'),turned);
 set('turnLabel',turned?labels.back:labels.front);
 set('caption',photo.hidden?labels.missing:turned?labels.photo:labels.face);
}
function missingPhoto(){photo.hidden=true;turned=false;$('turn').disabled=true;flip()}
photo.addEventListener('error',missingPhoto);
if(photo.complete&&!photo.naturalWidth)missingPhoto();
function mirror(){
 const d=dialogues[person], old={};
 for(const el of $('tiles').children)old[el.dataset.part]=el.getBoundingClientRect();
 $('tiles').innerHTML=parts(d,order).map(([key,t])=>'<span lang="zh-CN" data-part="'+key+'" class="'+(['end','with'].includes(key)?'other':key)+'">'+t+'</span>').join('');
 for(const el of $('tiles').children)glide(el,old[el.dataset.part]);
 select('people',person);select('format',literal);press($('early'),!order);press($('late'),order);
 $('position').value=order;
 $('tiles').setAttribute('aria-label',L(labels.move)+' · '+d.questions[order]);
 const stamp=$('inscription');
 if(stamp.textContent!==labels.nextWord[order]){
  stamp.textContent=labels.nextWord[order];
  if(!reduce.matches)stamp.animate?.([{opacity:.2,transform:'translateY(-14%)'},{opacity:1,transform:'translateY(-3%)'}],{duration:460});
 }
 $('position').setAttribute('aria-label',L(labels.move));
 $('position').setAttribute('aria-valuetext',d.questions[order]+' '+L(d.head[order]));
 set('source',d.head[order]);set('parse',order?labels.after:labels.before);
 set('meaning',literal?d.literal[order]:d.natural);set('response',d.response);
 set('voice',d.speaker);set('reply',d.reply);set('tone',d.tone);
}
function showPerson(n){person=n;order=dialogues[n].order;mirror()}
function showParallel(id,quote,key){
 const parts=quote.split(key);
 const mark=document.createElement('mark');
 mark.textContent=key;
 $(id).replaceChildren(parts[0],mark,parts[1]);
}
function reflection(){
 set('gloss',scenes[scene][2]);select('scene',scene);
 const d=dialogues[thought];
 select('thoughts',thought);select('versions',version);
 const key=['私','畏','有求'][thought];
 showParallel('belief',d.belief,key);showParallel('court',d.court,key);
 set('reason',d.reason);set('parallelNote',d.echo);
 set('version',d.translations[version]);set('analysis',interpretations[version]);
}
choose('people',showPerson);
choose('format',n=>{literal=n;mirror()});
choose('scene',n=>{scene=n;reflection()});
choose('thoughts',n=>{thought=n;reflection()});
choose('versions',n=>{version=n;reflection()});
$('turn').onclick=()=>{turned=!turned;flip()};
const change=n=>{stop();order=n;mirror()};
$('early').onclick=()=>change(0);
$('late').onclick=()=>change(1);
// The first example moves out and back once. User input always takes over.
let intro=[];
function endIntro(){intro.forEach(clearTimeout);intro=[]}
function preview(){
 if(reduce.matches || document.hidden || location.hash)return;
 intro=[1,0].map((n,i)=>setTimeout(()=>{order=n;mirror()},i?3550:1500));
}
['pointerdown','keydown','focusin','click','input'].forEach(event=>
 document.addEventListener(event,endIntro,true));
reduce.addEventListener('change',endIntro);
document.addEventListener('visibilitychange',endIntro);
let drag=null;
const slider=$('position');
const sentence=$('tiles');
let suppressClick=false;
sentence.onclick=e=>{
 if(!suppressClick||e.detail===0)change(1-order);
};
sentence.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag)return;
 suppressClick=false;
 stop();
 drag={id:e.pointerId,start:order,x:e.clientX};
 if(e.isTrusted)sentence.setPointerCapture?.(e.pointerId);
});
sentence.addEventListener('pointermove',e=>{
 if(drag?.id!==e.pointerId||drag.x==null)return;
 const dx=e.clientX-drag.x;
 if(Math.abs(dx)>14)suppressClick=true;
 const target=Math.abs(dx)<=14?drag.start:Number(dx>0);
 if(order!==target)change(target);
});
slider.addEventListener('pointerdown',e=>{
 if(e.button!==0||drag)return;
 stop();
 drag={id:e.pointerId,start:order};
});
slider.oninput=e=>change(Number(e.target.value));
function cancelDrag(e){
 if(!drag||e?.pointerId!=null&&e.pointerId!==drag.id)return;
 if(drag.x!=null)suppressClick=true;
 const start=drag.start;drag=null;change(start);
}
window.addEventListener('pointercancel',cancelDrag,true);
sentence.addEventListener('lostpointercapture',cancelDrag);
window.addEventListener('pointerup',e=>{if(drag?.id===e.pointerId)drag=null},true);
window.addEventListener('blur',()=>cancelDrag());
function reset(){turned=false;literal=0;flip();showPerson(0)}
$('reset').onclick=()=>{stop();reset()};
function restore(n=1){scene=n;thought=version=0;reflection()}
$('restore').onclick=()=>{stop();restore(0)};

// Each clip owns a sequence number. Delayed speech callbacks cannot restart a stopped scene.
let active=null,timer,session=0;
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){cancelDrag();stop()}
});
document.addEventListener('click',e=>{
 if(active && e.target.closest('.lab-player [data-a="st"],.lab-hsay,.lab-vtest'))stop();
},true);
document.addEventListener('dblclick',()=>{if(active)stop()},true);
const status=document.createElement('p');
status.setAttribute('role','status');status.className='note';
function stop(){
 session++;clearTimeout(timer);status.remove();
 if(active){
  Lab.stopSpeech();
  active.classList.remove('playing');
  active.textContent=L(active.id==='play'?labels.start:active.id==='replay'?labels.again:labels.read);
  active=null;
 }
 document.querySelectorAll('.speaking').forEach(el=>el.classList.remove('speaking'));
}
function sequence(btn,steps,init){
 const cancel=btn===active;
 stop();
 if(cancel)return;
 if(init)init();
 Lab.unhalt?.();
 const run=session;
 active=btn;btn.classList.add('playing');btn.textContent=L(labels.stop);
 let silent=false;
 function next(i){
  if(run!==session)return;
  if(Lab.speechHalted?.()){stop();return}
  if(i===steps.length){stop();return}
  const [words,el,prepare]=steps[i];
  if(prepare)prepare();
  el.classList.add('speaking');
  let finished=false,ticks=0;
  function finish(ok){
   if(finished||session!==run)return;
   finished=true;clearTimeout(timer);
   if(!ok){
    silent=true;
    btn.parentElement.after(status);status.textContent=L(labels.silent);
   }
   timer=setTimeout(()=>{el.classList.remove('speaking');next(i+1)},ok?450:Math.max(2400,words.length*270));
  }
  function check(){
   if(run!==session)return;
   if(Lab.speechHalted?.()){stop();return}
   if(Lab.speechPaused?.() || (Lab.speaking?.() && ++ticks<70))timer=setTimeout(check,1000);
   else {if(ticks>=70)Lab.stopSpeech();finish(false)}
  }
  timer=setTimeout(check,2200);
  try{if(silent||!Lab.speak(words,{lang:'zh',rate:.87,inner:true,onend:finish}))finish(false)}
  catch{finish(false)}
 }
 next(0);
}
$('play').onclick=()=>sequence($('play'),dialogues.flatMap((d,i)=>[
 [d.questions[d.order],$('tiles'),()=>showPerson(i)],[d.response,$('response')]
]),reset);
$('replay').onclick=()=>sequence($('replay'),dialogues.map((d,i)=>[d.belief,$('belief'),()=>{thought=i;reflection()}]),restore);


// Slashes suggest breath groups. Preserve the edition's punctuation in both reading modes.
const headings=[
 B('At the mirror','镜前三问'), B('At night','照镜自省'), B('Before King Wei','入朝进谏'), B('The king listens','齐王纳谏')
];
const lines=[];
function line(ch,marked,pinyin,en,zh,note,annotation){
 const text=Z(marked.replaceAll('/','')),syllables=pinyin.split(' ');
 if((text.match(/\p{Script=Han}/gu)||[]).length!==syllables.length) throw Error('Pinyin count: '+text);
 lines.push({ch,marked,text,syllables,meaning:B(en,zh),note:B(note,annotation)});
}
line(0,'邹忌/修八尺有余，而/形貌昳丽。','zōu jì xiū bā chǐ yǒu yú ér xíng mào yì lì',
 'Zou Ji stood over eight chi tall. He was strikingly handsome.','邹忌身高八尺多，容貌光彩照人。',
 '修 describes height here. A chi was an ancient unit of length.','修，长，这里指身高。尺是古代的长度单位。');
line(0,'朝/服衣冠，窥镜，谓其妻曰：“我/孰与城北徐公美？”','zhāo fú yī guān kuī jìng wèi qí qī yuē wǒ shú yǔ chéng běi xú gōng měi',
 'One morning he dressed, put on his cap and looked in the mirror. He turned to his wife. “Who’s more handsome, me or Master Xu from the north of town?”','早晨，他穿好衣服，戴好帽子，照着镜子问妻子：“我和城北的徐公谁更美？”',
 '服 is a verb here. 窥镜 means to look in a mirror.','服，穿戴。窥镜，照镜子。');
line(0,'其妻曰：“君/美甚，徐公/何能及君也？”','qí qī yuē jūn měi shèn xú gōng hé néng jí jūn yě',
 'His wife replied, “You are so handsome! How could Master Xu ever match you?”','妻子回答：“您美极了，徐公怎么比得上您呢？”',
 '君 is a respectful “you.” 及 means to equal someone.','君，对对方的尊称。及，比得上。');
line(0,'城北徐公，齐国之美丽者也。','chéng běi xú gōng qí guó zhī měi lì zhě yě',
 'Master Xu from the north of town was a famous beauty in Qi.','城北的徐公是齐国有名的美男子。',
 'The narrator steps in. 者 marks the person being described.','这里插入叙述者的话。“者”指……的人。');
line(0,'忌/不自信，而复问其妾曰：“吾/孰与徐公美？”','jì bù zì xìn ér fù wèn qí qiè yuē wú shú yǔ xú gōng měi',
 'Zou Ji doubted he was more handsome than Xu. He asked his concubine, “Who’s more handsome, me or Master Xu?”','邹忌不相信自己比徐公美，又问他的妾：“我和徐公谁更美？”',
 'In 不自信, 自 comes before 信. Read it as 不信自, “didn’t trust himself.” 复 means “again.”','“不自信”即“不信自”。“自”是“信”的宾语，放到了动词前。复，又。');
line(0,'妾曰：“徐公/何能及君也？”','qiè yuē xú gōng hé néng jí jūn yě',
 'She answered, “How could Master Xu match you?”','妾回答：“徐公怎么比得上您呢？”',
 '何能 gives the reply the force of a firm denial.','何能，怎么能够。反问表示否定。');
line(0,'旦日，客/从外来，与坐谈，问之客曰：“吾与徐公/孰美？”','dàn rì kè cóng wài lái yǔ zuò tán wèn zhī kè yuē wú yǔ xú gōng shú měi',
 'The next day a guest arrived. Zou Ji sat and talked with him. “Between me and Master Xu, who’s more handsome?”','第二天，外面来了位客人。邹忌和他坐着交谈，问他：“我和徐公，谁更美？”',
 '旦日 means the next day. Supply “Zou Ji” and “the guest” when translating 与坐谈.','旦日，第二天。“与坐谈”要补出谁和谁谈。');
line(0,'客曰：“徐公/不若君之美也。”','kè yuē xú gōng bù ruò jūn zhī měi yě',
 'The guest said, “Master Xu is less handsome than you.”','客人说：“徐公不如您美。”',
 'The order matters. Xu is the one who falls short in this reply.','不若，不如。客人说的是徐公比不上邹忌。');
line(1,'明日/徐公来，孰视之，自以为不如；窥镜/而自视，又弗如远甚。','míng rì xú gōng lái shú shì zhī zì yǐ wéi bù rú kuī jìng ér zì shì yòu fú rú yuǎn shèn',
 'The following day Xu came. Zou Ji studied him and thought himself less handsome. Looking in the mirror again, he felt far inferior.','又过了一天，徐公来了。邹忌仔细看他，自认为不如他。再照镜子看自己，更觉得差远了。',
 '明日 advances the story another day. 孰 means “carefully.” 弗 means “not.”','明日，次日。孰，同“熟”，仔细。弗，不。');
line(1,'暮/寝而思之，曰：“吾妻之美我者，私我也；妾之美我者，畏我也；客之美我者，欲有求于我也。”','mù qǐn ér sī zhī yuē wú qī zhī měi wǒ zhě sī wǒ yě qiè zhī měi wǒ zhě wèi wǒ yě kè zhī měi wǒ zhě yù yǒu qiú yú wǒ yě',
 'That night he lay thinking. “My wife thinks I’m handsome because she favors me. My concubine thinks so because she fears me. The guest thinks so because he wants a favor.”','晚上他躺下想这件事，说：“妻子认为我美，是因为偏爱我。妾认为我美，是因为害怕我。客人认为我美，是因为有事想求我。”',
 'Each 者 marks the end of a judgment. The clause ending in 也 offers his reason.','每个“者”前说的是谁认为他美。后半句以“也”收尾，解释原因。');
line(2,'于是/入朝见威王，曰：“臣/诚知不如徐公美。','yú shì rù cháo jiàn wēi wáng yuē chén chéng zhī bù rú xú gōng měi',
 'He went to court to see King Wei. “I know for certain that I am less handsome than Master Xu.','于是他上朝拜见齐威王，说：“我确实知道自己没有徐公美。',
 '臣 is how Zou Ji refers to himself before the king. 诚 means “truly.”','臣，邹忌在君王面前的自称。诚，确实。');
line(2,'臣之妻/私臣，臣之妾/畏臣，臣之客/欲有求于臣，皆以/美于徐公。','chén zhī qī sī chén chén zhī qiè wèi chén chén zhī kè yù yǒu qiú yú chén jiē yǐ měi yú xú gōng',
 'My wife favors me, my concubine fears me and my guest wants something from me. They all consider me more handsome than Xu.','妻子偏爱我，妾害怕我，客人有事求我。他们都认为我比徐公美。',
 'Supply “me” after 以, meaning “consider.” 于 introduces the person he surpasses.','“以”是认为，后面省了“臣”。“美于徐公”就是比徐公美。');
line(2,'今齐地/方千里，百二十城，宫妇左右/莫不私王，朝廷之臣/莫不畏王，四境之内/莫不有求于王：','jīn qí dì fāng qiān lǐ bǎi èr shí chéng gōng fù zuǒ yòu mò bù sī wáng cháo tíng zhī chén mò bù wèi wáng sì jìng zhī nèi mò bù yǒu qiú yú wáng',
 'Qi now stretches a thousand li on each side and has 120 cities. The palace women and attendants all favor you. The officials all fear you. Everyone in the land wants something from you.','如今齐国方圆千里，有一百二十座城。宫中女子和近臣没有不偏爱您的。大臣没有不怕您的。境内的人都有事求您。',
 '地 means land. 方 describes its span. A li was a unit of distance. 莫不 means “there is nobody who does not.”','地，土地。方，方圆。莫，没有谁。“莫不”用双重否定表示全都。');
line(2,'由此观之，王之蔽/甚矣。”','yóu cǐ guān zhī wáng zhī bì shèn yǐ',
 'From this I see how much is hidden from you!”','由此看来，大王您受的蒙蔽太深了！”',
 '蔽 describes being kept from seeing the truth. This is where the comparison leads.','蔽，受蒙蔽。前面的类比在这里得出结论。');
line(3,'王曰：“善。”乃下令：“群臣吏民/能面刺寡人之过者，受上赏；','wáng yuē shàn nǎi xià lìng qún chén lì mín néng miàn cì guǎ rén zhī guò zhě shòu shàng shǎng',
 'The king said, “Good.” He gave an order. “Anyone who points out my faults to my face gets the highest reward. This includes ministers, officials and common people.','齐王说：“好。”就下令：“大小官吏和百姓能当面指出我的过错的，得到上等奖赏。',
 '面 means face to face. 刺 means criticize. 寡人 is the king’s word for himself.','面，当面。刺，指责。寡人，君王的自称。');
line(3,'上书/谏寡人者，受中赏；能谤讥于市朝，闻寡人之耳者，受下赏。”','shàng shū jiàn guǎ rén zhě shòu zhōng shǎng néng bàng jī yú shì cháo wén guǎ rén zhī ěr zhě shòu xià shǎng',
 'Those who advise me in writing receive the middle reward. Those whose public criticism reaches my ears receive the lowest reward.”','写信劝谏我的，得到中等奖赏。在公共场所批评我的过错，让我听到的，得到下等奖赏。”',
 '谤讥 means to criticize openly. 市朝 is a public gathering place. 闻 here means “make someone hear.”','谤讥，指责、议论。市朝，众人聚集的公共场所。闻，使……听到。');
line(3,'令初下，群臣进谏，门庭若市；数月之后，时时/而间进；期年之后，虽欲言，无可进者。','lìng chū xià qún chén jìn jiàn mén tíng ruò shì shù yuè zhī hòu shí shí ér jiàn jìn jī nián zhī hòu suī yù yán wú kě jìn zhě',
 'At first, officials crowded in with advice. The courtyard was like a market. After several months, advice came only occasionally. After a full year, even willing speakers had nothing left to suggest.','命令刚下，群臣纷纷进谏，门口庭院像集市一样热闹。几个月后，偶尔有人进谏。满一年后，即使想说，也没有什么可进谏的了。',
 '间 means at intervals. 期年 means one full year. Three time markers show the change.','间，间或。期年，满一年。三个时间词写出进谏情况的变化。');
line(3,'燕、赵、韩、魏/闻之，皆朝于齐。此所谓/战胜于朝廷。','yān zhào hán wèi wén zhī jiē cháo yú qí cǐ suǒ wèi zhàn shèng yú cháo tíng',
 'On hearing this, Yan, Zhao, Han and Wei all paid visits to the court of Qi. The story calls this winning a victory at court.','燕、赵、韩、魏听说这件事，都来齐国朝见。这就是所谓在朝廷上取得胜利。',
 'Here 闻 means “hear.” The ending credits the king’s willingness to accept advice.','这里的“闻”是听说。结尾把成果归于齐王纳谏。');

const cues=[
 [Z('君美甚，徐公何能及君也？'),B('Listen for the opening compliment. Only his wife says 君美甚, “You’re so handsome!”','听听开头那句“君美甚”。三个人里，只有妻子先这样夸他。')],
 [Z('暮寝而思之'),B('At night, each thought ends in 也. Try marking the three reasons as you read.','夜里，邹忌的三个推想都以“也”收尾。读到“也”，就停一停。')],
 [Z('王之蔽甚矣。'),B('Read the three uses of 莫不. Which groups might hold back the truth from the king?','连读三处“莫不”，看看邹忌说哪些人可能不肯对齐王说实话。')],
 [Z('门庭若市'),B('The courtyard sounds like a market. Follow the time markers as the crowds thin out.','门口庭院一度像集市一样热闹。顺着时间词，看进谏的人怎样渐渐变少。')],
 [Z('此所谓战胜于朝廷。'),B('Find where Zou Ji uses each of the three reasons for the compliments in his advice to the king.','找出邹忌怎样把三个人夸他的原因一一用到劝说齐王的话里。')]
];
let chapter=0,py=false,pauses=false,notes=true;
function typeset(l){
 let k=0;
 return [...l.marked].map(c=>{
  if(c==='/')return pauses?'<span class="break" aria-hidden="true">/</span>':'';
  if(!py||!/\p{Script=Han}/u.test(c))return c;
  return '<ruby>'+c+'<rt>'+l.syllables[k++]+'</rt></ruby>';
 }).join('');
}
function reader(){
 set('excerpt',cues[chapter][0]);set('cue',cues[chapter][1]);
 select('chapters',chapter);press($('py'),py);press($('notes'),notes);press($('pauses'),pauses);
 $('prev').disabled=chapter===0;$('next').disabled=chapter===4;
 const host=$('leaves');host.replaceChildren();
 lines.forEach(l=>{
  if(chapter!==4 && chapter!==l.ch)return;
  if(chapter===4 && l===lines.find(x=>x.ch===l.ch)){
   const heading=document.createElement('h3');heading.textContent=L(headings[l.ch]);host.append(heading);
  }
  const el=document.createElement('article');
  el.innerHTML='<div class="line"><p lang="zh-CN" class="script" data-nopy data-read-style="wenyan" data-work="邹忌讽齐王纳谏">'+typeset(l)+'</p><button class="read">'+L(labels.read)+'</button></div>'+
   (notes?'<p>'+L(l.meaning)+'</p><p class="annotation">'+L(l.note)+'</p>':'');
  const btn=el.querySelector('button');
  const lineId='reading-'+lines.indexOf(l);
  el.querySelector('.script').id=lineId;btn.setAttribute('aria-describedby',lineId);
  btn.onclick=()=>sequence(btn,[[l.text,el.querySelector('.script')]]);
  host.append(el);
 });
}
choose('chapters',n=>{chapter=n;reader()});
$('py').onclick=()=>{stop();py=!py;reader()};
$('notes').onclick=()=>{stop();notes=!notes;reader()};
$('pauses').onclick=()=>{stop();pauses=!pauses;reader()};
$('readReset').onclick=()=>{stop();chapter=0;py=pauses=false;notes=true;reader()};
function jump(by){
 stop();chapter+=by;reader();
 group('chapters')[chapter].focus({preventScroll:true});
 $('text').scrollIntoView({block:'start',behavior:reduce.matches?'instant':'smooth'});
}
$('prev').onclick=()=>jump(-1);
$('next').onclick=()=>jump(1);


function q(question,correct,alt,other,why){return {q:question,options:[correct,alt,other],answer:0,explain:why}}
const quiz=[
 q(B('Who are the two people compared in 我孰与城北徐公美？','“我孰与城北徐公美？”比较的是哪两人？'),
 B('Zou Ji and Master Xu','邹忌和徐公'),B('Zou Ji and his wife','邹忌和妻子'),B('The guest and Xu','客人和徐公'),
 B('我 is Zou Ji. 城北 tells us where Xu lives. His wife hears the question.','“我”是邹忌。“城北”修饰徐公。妻子是听话人。')),
 q(B('Which line asks the same thing as 吾孰与徐公美？','哪句与“吾孰与徐公美？”意思相同？'),
 B('吾与徐公孰美？','吾与徐公孰美？'),B('徐公何能及君也？','徐公何能及君也？'),B('徐公不若君之美也。','徐公不若君之美也。'),
 B('Move 孰 after the two people. The sentence still asks who is more handsome. The other two give an answer.','把“孰”移到两人之后，仍然是在问谁美。另两句已经给出了判断。')),
 q(B('What does 孰 mean in 孰视之?','“孰视之”的“孰”是什么意思？'),
 B('It means “carefully.”','仔细地。'),B('It asks who looked.','问谁在看。'),B('It asks which visitor arrived.','问哪个客人来了。'),
 B('孰 modifies 视, “look.” Here it has the sense of 熟, “carefully.”','“孰”修饰“视”，同“熟”，表示仔细。')),
 q(B('What makes the wife’s reply especially emphatic?','妻子的回答怎样加强了语气？'),
 B('She starts with 君美甚 and follows with a rhetorical question.','先说“君美甚”，再反问。'),B('She names the town where Xu lives.','点明徐公的住处。'),B('She asks Zou Ji to decide for her.','请邹忌替她判断。'),
 B('甚 means “very.” 何能及君 implies that Xu could never match him.','“甚”表示程度深。“何能及君”用反问说徐公比不上他。')),
 q(B('Which translation preserves the guest’s direct tone?','哪种译法保留了客人直接陈述的语气？'),
 B('Xu is less handsome than you.','徐公没有您美。'),B('How could Xu ever match you?','徐公怎么比得上您呢？'),B('Might you be as handsome as Xu?','您也许和徐公一样美吧？'),
 B('不若 states a comparison. Changing it to “how could” adds a rhetorical question.','“不若”直接说不如。换成“怎么比得上”就成了反问。')),
 q(B('Which translation keeps the judgment in 吾妻之美我？','“吾妻之美我”中的“美我”该怎样译？'),
 B('My wife considers me handsome.','妻子认为我美。'),B('My wife makes me handsome.','妻子使我变美。'),B('I consider my wife beautiful.','我认为妻子美。'),
 B('The wife forms the opinion. 我 names the person she judges.','作判断的是妻子。“我”是被评价的人。')),
 q(B('What can you support from the replies alone?','仅凭三人的答话，能确定哪一点？'),
 B('Two replies use 何能.','两句答话用了“何能”。'),B('The guest is asking for money.','客人打算借钱。'),B('The concubine is afraid.','妾心里害怕。'),
 B('Count the words in the replies. Fear appears in Zou Ji’s later thoughts. The favor is never specified.','答话里可以数出两个“何能”。“畏”出现在邹忌后来的推想中。客人所求何事，文中没有交代。')),
 q(B('How does Zou Ji use his experience at home?','邹忌怎样用家事劝说齐王？'),
 B('He connects three possible motives at home to three groups in Qi.','把家里的三种动机和齐国的三类人相对照。'),B('He asks the king to judge Xu’s appearance.','请齐王评判徐公的相貌。'),B('He names three rewards he has already given.','列举自己给过的三种奖赏。'),
 B('The repeated pattern of favor, fear and need shows how a king might miss the truth.','偏爱、畏惧、有求，家中和朝廷一一对应，说明齐王可能受蒙蔽。'))
];
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const quizBox=$('quiz'),question=quizBox.querySelector('.qtext');
question.tabIndex=-1;
quizBox.querySelector('.feedback').setAttribute('role','status');
quizBox.querySelector('.qnext').addEventListener('click',()=>question.focus());
quizBox.addEventListener('click',e=>{
 if(e.target.closest('.opt'))quizBox.querySelector('.qnext').focus({preventScroll:true});
});
if(Lab.UI){
 const ui=Lab.UI;
 [ui.right,ui.nextQ,ui.again].forEach(t=>B(t.en,t.zh));
 quiz.forEach(item=>B(ui.wrong.en+item.options[0].en,ui.wrong.zh+item.options[0].zh));
 for(let i=0;i<=quiz.length;i++){
  if(i>0){
   const counter=lang=>ui.q[lang].replace('{n}',i).replace('{t}',quiz.length);
   B(counter('en'),counter('zh'));
  }
  const score=lang=>ui.done[lang].replace('{s}',i).replace('{t}',quiz.length);
  B(score('en'),score('zh'));
 }
}
Lab.readAll(()=>[...clips.values()]);
if(window.Lab && Lab.collectAll && Lab.registerPool){
 Lab.registerPool(quiz.flatMap(item=>[item.q,...item.options,item.explain].flatMap(t=>[[t.en,'en'],[t.zh,'zh']])));
}
Lab.onLang(()=>{
 stop();
 cancelDrag();
 $('mirror').setAttribute('aria-label',$('mirror').dataset[Lab.lang==='zh'?'navZh':'nav']);
 set('play',labels.start);set('replay',labels.again);
 $('triptych').innerHTML=dialogues.map(d=>`<div><b>${L(d.name)}</b>
  <p class="script" lang="zh-CN" data-nopy data-read-style="wenyan" data-work="邹忌讽齐王纳谏">${d.questions[d.order].replace('孰','<mark>孰</mark>')}</p>
  <p>${L(d.natural)}</p>
  <p class="script" lang="zh-CN" data-nopy data-read-style="wenyan" data-work="邹忌讽齐王纳谏">${d.response.replace(/何能|不若/,'<mark>$&</mark>')}</p>
  <p>${L(d.reply)}</p></div>`).join('');
 flip();mirror();reflection();reader();
});
Lab.ready(preview);
window.addEventListener('pagehide',()=>{endIntro();stop()});
})();
