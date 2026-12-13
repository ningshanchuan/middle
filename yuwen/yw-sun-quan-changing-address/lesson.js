(() => {
'use strict';
const $ = id => document.getElementById(id);
const B = (en,zh) => ({en,zh});
const L = Lab.L;
const staticCopy = [...document.querySelectorAll('header [data-zh],main [data-zh]')].map(e=>B(e.textContent,e.dataset.zh));
const style = {style:'wenyan',work:'孙权劝学'};
const motion = matchMedia('(prefers-reduced-motion:reduce)');
const labels = {
 play:B('Replay','重播'),pause:B('Pause','暂停'),resume:B('Resume','继续'),stop:B('Stop','停止'),
 all:B('Hear all','听全文'),silent:B('Audio is unavailable. You can still follow the text.','暂时没有声音，仍可对照文字阅读。'),
 sun:B('Let Sun Quan speak','让孙权说话'),meng:B('Let Lü Meng speak','让吕蒙说话'),su:B('Let Lu Su speak','让鲁肃说话'),
 talk:B('Speaking','说话人'),listen:B('Listening','听话人'),story:B('Narrator','叙述者'),
 advice:B('Sun Quan → Lü Meng','孙权 → 吕蒙'),praise:B('Lu Su → Lü Meng','鲁肃 → 吕蒙'),reply:B('Lü Meng → Lu Su','吕蒙 → 鲁肃'),
 unit:B('Chinese language arts · Grade 7, volume 2, Unit 1 · Georgia 7.T.T.1','统编语文七年级下册 · 第一单元 · 佐治亚州 7.T.T.1'),
 title:B('All Four Uses of 卿 Refer to Lü Meng','《孙权劝学》里四处“卿”都指吕蒙'),
 en:B('English','英语'),zh:B('Chinese','中文'),
 showNames:B('Restore names in translation','译文补出人名'),hideNames:B('Hide supplied names','隐去补出的人名'),
 full:B('Show both portraits','看两幅全图'),zoom:B('Enlarge Lu Su’s sleeve','放大鲁肃的衣袖'),
 sleeve:B('Lu Su bows his head. A dense pattern runs along his sleeve.','鲁肃低着头，袖边饰有细密的花纹。'),
 armor:B('Lü Meng in patterned armor','吕蒙身穿带花纹的铠甲。')
};
const scenes = [
 {from:0,to:1,dir:labels.advice,term:'卿',quote:'卿今当涂掌事，不可不学！',
  line:B('“You’re in charge now. You simply must study!”','“你现在掌权管事，不能不学习！”'),
  why:B('Sun Quan calls his officer 卿 (qīng), a warm “you.” The two negatives in 不可不 make his advice firm.','孙权称部将吕蒙为“卿”，语气亲切。“不可不”用双重否定强调一定要学。')},
 {from:2,to:1,dir:labels.praise,term:'卿',quote:'卿今者才略，非复吴下阿蒙！',
  line:B('“With your talent and judgment now, you’re no longer the A-Meng I knew in Wu!”','“看你如今的才干和谋略，早已不是吴地那个阿蒙了！”'),
  why:B('大惊曰 means “he exclaimed in surprise.” Lu Su has just spoken with his colleague Lü Meng. Lu Su addresses his colleague as 卿 and praises his abilities.','鲁肃刚跟吕蒙谈完，便“大惊曰”。鲁肃用“卿”称呼同僚吕蒙，并称赞他的才略。')},
 {from:1,to:2,dir:labels.reply,term:'大兄',quote:'大兄何见事之晚乎！',
  line:B('“Brother, what took you so long to notice?”','“老兄，你怎么这么晚才看明白呀！”'),
  why:B('蒙曰 means “Meng said.” The arrow now points from Lü Meng to Lu Su. 大兄 shows respect between peers and leaves room for a friendly tease.','“蒙曰”点明说话人换成了吕蒙，箭头指向鲁肃。“大兄”在这里是对朋友辈的敬称。吕蒙这句也可以读出一点打趣的意味。')}
];
// A slash is a performance suggestion. Square brackets exist only in the translations.
const lines = [
 ['初，权/谓吕蒙曰：“卿/今当涂掌事，不可不学！”',
  'chū quán wèi lǚ méng yuē qīng jīn dāng tú zhǎng shì bù kě bù xué',labels.advice,
  '起初，孙权对吕蒙说：“你现在掌权管事，不能不学习！”',
  'At first Sun Quan told Lü Meng, “You’re in charge now. You must study!”',
  B('谓…曰 introduces speech to someone. 当涂 means holding power. A ruler could use 卿 affectionately for an officer. Friends could use it too.','“谓……曰”是对某人说。“当涂”是当权。“卿”是古代君对臣的爱称。朋友之间也可以这样称呼。')],
 ['蒙/辞以军中多务。','méng cí yǐ jūn zhōng duō wù',labels.story,
  '吕蒙用军中事务繁多来推托。','Lü Meng tried to decline. He had too many duties in the army.',
  B('辞 means to decline. 以 introduces the reason. The narrator sums up Meng’s excuse without quoting his exact words.','“辞”是推托，“以”引出理由。叙述者概括了吕蒙的借口，没写他当时的原话。')],
 ['权曰：“孤/岂欲卿/治经为博士邪！','quán yuē gū qǐ yù qīng zhì jīng wéi bó shì yé',labels.advice,
  '孙权说：“我难道想让你研究儒家经典，成为传授经学的学官吗？”',
  'Sun Quan said, “Would I ask you to study the classics to become an official teaching them?”',
  B('孤 is the ruler’s “I.” 博士 here was an official who taught the classics. Today it can mean a doctoral degree. 邪 sounds like 耶 (yé).','“孤”是古代王侯的自称。“博士”在这里指传授经学的学官，今天可以指一种学位。“邪”同“耶”，读 yé。')],
 ['但当/涉猎，见/往事耳。','dàn dāng shè liè jiàn wǎng shì ěr',labels.advice,
  '“只要粗略地读读，了解历史罢了。”',
  '“Just skim enough to learn about history. That’s all.”',
  B('但 means “only” and 耳 means “that’s all.” Together they show that Sun Quan only asks Lü Meng to read for the general idea. 涉猎 is reading for the general idea. 往事 here means history.','“但”是只，“耳”是罢了。合起来说明孙权只要求吕蒙粗读。“涉猎”指粗略地阅读。“往事”在这里指历史。')],
 ['卿言多务，孰若孤？','qīng yán duō wù shú ruò gū',labels.advice,
  '“你说事务多，跟我比怎么样呢？”','“You say you’re busy. How do you compare with me?”',
  B('孰若 asks how one compares with another. Sun Quan implies he is even busier. His next line gives an example.','“孰若”是与……相比怎么样。孙权暗示自己更忙。下一句，他就拿自己作例子。')],
 ['孤/常读书，自以为/大有所益。”','gū cháng dú shū zì yǐ wéi dà yǒu suǒ yì',labels.advice,
  '“我经常读书，自认为很有收获。”','“I read often, and I feel I gain a lot from it.”',
  B('自以为 means “I myself think.” Sun Quan speaks from experience. He has moved from giving an order to sharing a habit.','“自以为”是自己认为。孙权从一开始的严格要求，说到自己的读书习惯。这叫现身说法。')],
 ['蒙/乃始就学。','méng nǎi shǐ jiù xué',labels.story,
  '吕蒙于是开始学习。','Lü Meng then began to study.',
  B('乃 means “then.” This short sentence joins the conversations. It tells us neither the titles nor the number of books.','“乃”是于是。这句话把两场对话连了起来。吕蒙读了什么书、读了几本，文中都没有说。')],
 ['及/鲁肃过寻阳，与蒙/论议，大惊曰：','jí lǔ sù guò xún yáng yǔ méng lùn yì dà jīng yuē',labels.story,
  '等到鲁肃经过寻阳，[鲁肃]和吕蒙商议事情，[鲁肃]十分惊讶地说：',
  'When Lu Su passed Xunyang, {he|[Lu Su]} discussed matters with Meng. Amazed, {he|[Lu Su]} said,',
  B('及 means “when.” Xunyang was a county. Lu Su passes through, talks to Meng and reacts. His name appears only once.','“及”是等到。“寻阳”是古县名。“过”“论议”“大惊”的主语都是鲁肃。原文只写了一次他的名字。')],
 ['“卿/今者才略，非复/吴下阿蒙！”','qīng jīn zhě cái lüè fēi fù wú xià ā méng',labels.praise,
  '“你如今的才干和谋略，已经不再是从前吴地那个阿蒙了！”',
  '“With your talent and judgment now, you’re no longer the A-Meng I knew in Wu!”',
  B('今者 means “now.” 非复 means “no longer.” Lu Su contrasts Meng’s new abilities with his memory of the old A-Meng.','“今者”是如今。“非复”是不再是。“阿蒙”是对吕蒙的亲昵称呼。把现在和过去放在一起，就听出了鲁肃看法的变化。')],
 ['蒙曰：“士别三日，即更/刮目相待，','méng yuē shì bié sān rì jí gèng guā mù xiāng dài',labels.reply,
  '吕蒙说：“和读书人分别几天，就要用新的眼光看待他。”',
  'Meng replied, “Even after just a few days apart, look at a scholar with fresh eyes.”',
  B('三日 suggests a short time. 更 (gèng) means “again” here. 刮目 pictures rubbing your eyes so you can look again.','“三日”这里泛指几天。“更”读 gèng，意思是另外、再。“刮目”就是擦擦眼睛，换个眼光看人。')],
 ['大兄/何见事之晚乎！”','dà xiōng hé jiàn shì zhī wǎn hū',labels.reply,
  '“老兄，你怎么这么晚才看明白呀！”',
  '“Brother, what took you so long to notice?”',
  B('见事 means recognizing what is happening. 大兄 shows respect for a peer. We cannot infer a family tie from it.','“见事”是知晓事情。“大兄”带着敬意，后半句可以读得俏皮些。这个称呼不能证明两人是亲兄弟。')],
 ['肃/遂拜蒙母，结友/而别。','sù suì bài méng mǔ jié yǒu ér bié',labels.story,
  '鲁肃于是拜见吕蒙的母亲，[鲁肃和吕蒙]结为朋友，随后分别。',
  'Lu Su then paid his respects to Meng’s mother. {They|[Lu Su and Lü Meng]} became friends and parted.',
  B('遂 means “then.” Lu Su pays the visit. Both men share the final actions of becoming friends and parting.','“遂”是于是。拜见吕蒙母亲的是鲁肃。说到“结友而别”，就有鲁肃和吕蒙两个人了。')]
];
const versions = [
 [B('大兄 · Reply','大兄 · 回敬'),2,scenes[2].quote,
  B('“Sir, how did you come to see this so late?”','“先生，您怎么这么晚才看明白呢？”'),
  B('“Brother, what took you so long to notice?”','“老兄，你怎么才看出来呀？”'),
  B('“Sir” sounds polite and formal. That makes Lü Meng’s reply sound less like a joke.','“先生”“您”显得客气，吕蒙这句话听起来就没那么像打趣了。'),
  B('“Brother” lets us hear affection. 大兄 also shows respect for a peer. The two become friends at the end.','“老兄”让人听出亲近。原文的“大兄”还带着对朋友辈的敬意。结尾，两人果然结了友。')],
 [B('卿 · Advice','卿 · 劝学'),0,scenes[0].quote,
  B('“Officer Lü, your responsibilities require you to study.”','“吕将军，你既已掌事，就必须学习。”'),
  B('“A-Meng, you’re in charge now. You really must study!”','“阿蒙，你现在管事了，可得读书啊！”'),
  B('The added title brings out their ranks. 不可不 makes the demand clear even without a title.','改写加了官称，突出了上下级关系。原文单凭“不可不”，也能听出要求很明确。'),
  B('A nickname adds warmth. It risks hiding the authority in Sun Quan’s command. He actually says 卿.','小名添了亲切感，也可能冲淡主上的威严。孙权原话用的是“卿”。')],
 [B('卿 · Surprise','卿 · 惊叹'),1,scenes[1].quote,
  B('“General Lü, your judgment far exceeds what I remember.”','“吕将军，您如今的才略远胜从前。”'),
  B('“Meng, just look at you now! Where’s the old A-Meng?”','“阿蒙，瞧你如今的本事！哪儿还有从前的样子！”'),
  B('The title sounds respectful. A calm report loses some of the sudden wonder in 大惊.','官称显得郑重。这样平静地说，“大惊”里的意外就少了一些。'),
  B('The nickname makes surprise vivid. The original saves 阿蒙 for the old image that Lu Su has just discarded.','小名让惊喜听起来很真切。原文却把“阿蒙”留给了刚刚被推翻的旧印象。')],
 [B('孤 · Self','孤 · 自称'),0,'孤常读书，自以为大有所益。',
  B('“I make a habit of reading. I find it most rewarding.”','“我常常读书，自觉获益良多。”'),
  B('“I read a lot. It really helps me.”','“我常看书，觉得挺有用的。”'),
  B('Careful wording can suggest authority. Both versions use “I.” Only the original 孤 directly signals the speaker’s rank.','措辞郑重，可以传出威严。两种改写都用了“我”。原文的“孤”直接点明了说话人的身份。'),
  B('“I read a lot. It really helps me” sounds like everyday speech. The narration can identify the speaker as “Sun Quan, their leader.”','“我常看书，觉得挺有用的”听起来像平常说话。可以在叙述中补一句“主上孙权说”，交代说话人的身份。')]
];
const trials = [
 ['孙权 · 孤常读书。',B('This is the original speaker. As ruler, Sun Quan can call himself 孤. The word here means “I.”','原话出自孙权。他身为主上，可以自称“孤”。这里的“孤”就是“我”。')],
 ['吕蒙 · 我常读书。',B('This is a rewrite. 我 fits Lü Meng’s rank as an officer. 孤 is how a ruler refers to himself.','这是试写。吕蒙是部将，用“我”符合他的身份。“孤”是主上的自称。')],
 ['鲁肃 · 我常读书。',B('Imagined line. Lu Su serves Sun Quan too. He can address Meng as 卿, but 孤 would claim the ruler’s role.','这是试写。鲁肃也在孙权手下任职。他可以称吕蒙为“卿”。若自称“孤”，就把自己放在主上的位置了。')]
];
const trialGloss=[
 B('Sun Quan · “I often read.”','孙权说的“孤”相当于“我”。'),
 B('Lü Meng · “I often read.”','让吕蒙开口，改用“我”。'),
 B('Lu Su · “I often read.”','让鲁肃开口，也用“我”。')
];

const buttons = selector => [...document.querySelectorAll(selector+' button')];
const set = (id,value) => {$(id).textContent=L(value)};
const press = (button,on) => button.setAttribute('aria-pressed',String(on));
const choose = (list,index) => list.forEach((b,i)=>press(b,index===i));
const stops=buttons('.stops'),people=[...document.querySelectorAll('.person')];
const castButtons=people.map((person,i)=>{
 const b=document.createElement('button');
 b.type='button';b.className='castButton';
 b.onclick=()=>navigate(scenes.findIndex(s=>s.from===i));
 person.append(b);
 return b;
});
let step=0,timer=0,mode='play',drag=null;
let selected=7,pinyin=false,breaks=false,names=false;
let term=0,tone=1,role=0;
const clean = l => l[0].replaceAll('/','');
function showStep(n,animate=true){
 step=n;
 const sc=scenes[n];
 $('panorama').dataset.step=n;
 people.forEach((person,i)=>{
  const cls=i===sc.from?'from':i===sc.to?'to':'idle';
  person.className='person '+cls;
  castButtons[i].setAttribute('aria-label',L(labels[person.id]));
  press(castButtons[i],i===sc.from);
  person.querySelector('span').textContent=cls==='idle'?'':L(cls==='from'?labels.talk:labels.listen);
 });
 set('token',sc.term);
 $('token').classList.remove('fly');
 if(animate&&!motion.matches){
  void $('token').offsetWidth;
  $('token').classList.add('fly');
 }
 choose(stops,n);
 $('cue').value=n;
 $('cue').setAttribute('aria-valuetext',L(sc.dir)+' · '+sc.term);
 set('direction',sc.dir);
 $('quote').innerHTML=sc.quote.replace(sc.term,'<mark>'+sc.term+'</mark>');
 set('meaning',sc.line);
 set('reason',sc.why);
}
function freeze(next='play'){
 clearTimeout(timer);timer=0;
 mode=next;
 document.body.classList.add('freeze');
 set('play',labels[next]);
}
function resetScenery(){
 document.querySelectorAll('.hills *').forEach(el=>{
  if(el.getAnimations)for(const a of el.getAnimations())a.currentTime=0;
 });
}
function play(resuming=false){
 clearTimeout(timer);
 stopSound();
 if(!resuming){resetScenery();showStep(0)}
 document.body.classList.remove('freeze');
 mode='pause';
 set('play',labels.pause);
 const advance=()=>{
  if(step===2){freeze();return}
  showStep(step+1);
  timer=setTimeout(advance,6200);
 };
 timer=setTimeout(advance,resuming?6200:4200);
}
function navigate(n){
 stopSound();freeze();showStep(n);
}
stops.forEach((b,i)=>b.onclick=()=>navigate(i));
$('play').onclick=()=>mode==='pause'?freeze('resume'):play(mode==='resume');
$('reset').onclick=()=>{navigate(0);resetScenery()};
const cue=$('cue');
// Handle the pointer ourselves so Escape can end a drag even with the button held down.
function scrub(e){
 if(!drag||e.pointerId!==drag.id)return;
 const rect=cue.getBoundingClientRect();
 const n=Math.max(0,Math.min(2,Math.round(2*(e.clientX-rect.left-8)/(rect.width-16))));
 if(n!==step)navigate(n);
}
cue.oninput=()=>navigate(Number(cue.value));
cue.onpointerdown=e=>{
 if(drag||!e.isPrimary||e.button!==0)return;
 e.preventDefault();
 cue.focus({preventScroll:true});
 drag={start:step,id:e.pointerId};
 cue.setPointerCapture(e.pointerId);
 freeze();scrub(e);
};
cue.onpointermove=scrub;
function cancelDrag(){
 if(!drag)return;
 const {start,id}=drag;drag=null;
 if(cue.hasPointerCapture(id))cue.releasePointerCapture(id);
 navigate(start);
}
cue.onpointercancel=cue.onlostpointercapture=e=>{if(drag?.id===e.pointerId)cancelDrag()};
cue.onpointerup=e=>{if(drag?.id===e.pointerId){scrub(e);drag=null}};
window.addEventListener('blur',cancelDrag);
motion.addEventListener('change',()=>{if(motion.matches)freeze()});
new IntersectionObserver(([e])=>{
 if(!e.isIntersecting&&mode==='pause')freeze('resume');
}).observe($('panorama'));

// The source remains independent of the translation layer.
function annotated(l){
 const syllables=l[1].split(' ');
 let index=0;
 return Array.from(l[0],ch=>{
  if(ch==='/')return breaks?'<span class="break" aria-hidden="true">/</span>':'';
  if(!pinyin||!/\p{Script=Han}/u.test(ch))return ch;
  return '<ruby>'+ch+'<rt>'+syllables[index++]+'</rt></ruby>';
 }).join('');
}
function translated(s,on){
 return s.replace(/\{([^|]+)\|([^}]+)\}/g,(_,a,b)=>on?b:a)
  .replace(/\[([^\]]+)\]/g,(_,a)=>on?'['+a+']':'');
}
const originals=lines.map((l,i)=>{
 const b=document.createElement('button');
 b.className='lineBtn';b.type='button';b.setAttribute('aria-label',clean(l));
 b.onclick=()=>openLine(i);
 $('original').append(b);
 return b;
});
// Each excerpt comes from the same line used by the full reader.
const addresses=[0,2,4,8].map(i=>{
 const phrase=clean(lines[i]).split('“').pop().split(/[，！]/)[0].slice(0,6);
 const b=document.createElement('button');
 b.type='button';
 b.innerHTML='<span></span><strong lang="zh">'+phrase.replace('卿','<mark>卿</mark>')+'</strong>';
 b.onclick=()=>openLine(i);
 $('trail').append(b);
 return {b,i,phrase};
});
function openLine(i){
 stopSound();select(i);
 const scene=scenes.findIndex(sc=>sc.dir===lines[i][2]);
 if(scene>=0){freeze();showStep(scene,false)}
 const rect=$('gloss').getBoundingClientRect();
 if(matchMedia('(max-width:920px)').matches||rect.top<60||rect.top>innerHeight/2){
  $('speaker').focus({preventScroll:true});
  $('gloss').scrollIntoView({block:'start',behavior:'instant'});
 }
}
function returnToText(){
 const b=originals[selected];
 b.focus({preventScroll:true});
 b.scrollIntoView({block:'center',behavior:'instant'});
}
$('back').onclick=returnToText;
function typeset(){
 originals.forEach((b,i)=>b.innerHTML=annotated(lines[i]));
 addresses.forEach(({b,i})=>b.firstChild.textContent=L(lines[i][2]).split(' → ')[0]);
 press($('py'),pinyin);
 press($('breaks'),breaks);
 select(selected);
}
function select(i){
 selected=(i+lines.length)%lines.length;
 const l=lines[selected];
 choose(originals,selected);
 addresses.forEach(({b,i})=>press(b,i===selected));
 set('pos',(selected+1)+' / '+lines.length);
 set('speaker',l[2]);
 $('line').innerHTML=annotated(l);
 if(!$('nowReading').hidden)$('nowReading').innerHTML=annotated(l);
 set('restore',names?labels.hideNames:labels.showNames);
 const canAdd=l[3].includes('[')||l[4].includes('[');
 $('restore').hidden=$('restore').nextElementSibling.hidden=!canAdd;
 for(const [key,j] of [['modern',3],['english',4]]){
  $(key).innerHTML=translated(l[j],names).replace(/\[[^\]]+\]/g,'<mark>$&</mark>');
 }
 set('note',l[5]);
}
$('previous').onclick=()=>{stopSound();select(selected-1)};
$('next').onclick=()=>{stopSound();select(selected+1)};
$('restore').onclick=()=>{names=!names;select(selected)};
$('py').onclick=()=>{pinyin=!pinyin;typeset()};
$('breaks').onclick=()=>{breaks=!breaks;typeset()};
$('rewind').onclick=()=>{stopSound();pinyin=breaks=names=false;selected=0;typeset();returnToText()};

const terms=buttons('#terms'),register=buttons('#register'),roles=buttons('#roles');
function draft(){
 const v=versions[term];
 terms.forEach((b,i)=>b.textContent=L(versions[i][0]));
 choose(terms,term);choose(register,tone);choose(roles,role);
 const word=['大兄','卿','卿','孤'][term];
 $('sample').innerHTML=v[2].replace(word,'<mark>'+word+'</mark>');
 set('dub',v[3+tone]);set('choice',v[5+tone]);
 set('relationship',scenes[v[1]].dir);
 set('trial',trials[role][0]);set('trialGloss',trialGloss[role]);set('test',trials[role][1]);
}
terms.forEach((b,i)=>b.onclick=()=>{stopSound();term=i;draft()});
register.forEach((b,i)=>b.onclick=()=>{stopSound();tone=i;draft()});
roles.forEach((b,i)=>b.onclick=()=>{role=i;draft()});
$('undo').onclick=()=>{stopSound();role=term=0;tone=1;draft()};
function gallery(){
 const zoomed=$('prints').classList.contains('enlarged');
 set('zoom',zoomed?labels.full:labels.zoom);
 $('prints').children[0].alt=L(labels.sleeve);
 $('prints').children[1].alt=L(labels.armor);
}
$('zoom').onclick=()=>{$('prints').classList.toggle('enlarged');gallery()};

// Listening controls use Lab's recording / device voice fallback.
let session=0,reading=null,watchdog=0;
const status=document.createElement('p');
status.className='hint';status.setAttribute('role','status');status.hidden=true;
function endReading(){
 if(reading&&reading!==$('whole'))reading.textContent=reading.dataset[Lab.lang];
 reading=null;
 $('whole').dataset.running='no'; set('whole',labels.all);
 $('nowReading').hidden=true;
}
function stopSound(){
 session++;
 clearTimeout(watchdog);
 if(reading)Lab.stopSpeech();
 endReading();status.hidden=true;
}
function hear(button,text,lang,then){
 const id=session;
 let finished=false;
 const finish=ok=>{
  if(id!==session||finished)return;
  finished=true;clearTimeout(watchdog);
  if(!ok){
   stopSound();
   button.parentElement.after(status);status.hidden=false;status.textContent=L(labels.silent);
  }else if(then)watchdog=setTimeout(()=>{if(id===session)then()},breaks?680:220);
  else endReading();
 };
 reading=button;
 set(button.id,labels.stop);
 const expired=()=>{
  if(Lab.speechPaused())watchdog=setTimeout(expired,1500);
  else finish(false);
 };
 watchdog=setTimeout(expired,30000);
 try{
  const voice=Lab.speak(text,{lang,rate:lang==='zh'?.87:1,onend:finish});
  if(!voice)finish(false);
 }catch{finish(false)}
}
function listen(button,text,lang){
 const active=reading===button;
 stopSound();
 if(!active)hear(button,text,lang);
}
$('hearQuote').onclick=()=>{freeze();listen($('hearQuote'),scenes[step].quote,'zh')};
$('audition').onclick=()=>listen($('audition'),L(versions[term][3+tone]),Lab.lang);
$('single').onclick=()=>listen($('single'),clean(lines[selected]),'zh');
$('whole').onclick=()=>{
 const active=reading&&$('whole').dataset.running==='yes';
 stopSound();
 if(active)return;
 $('whole').dataset.running='yes';
 $('nowReading').hidden=false;
 function recite(i){
  select(i);
  hear($('whole'),clean(lines[i]),'zh',i+1<lines.length?()=>recite(i+1):null);
 }
 recite(0);
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){cancelDrag();freeze();stopSound()}
});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){cancelDrag();stopSound();if(mode==='pause')freeze('resume')}
});
window.addEventListener('pagehide',()=>{cancelDrag();stopSound();freeze()});
document.querySelectorAll('img').forEach(img=>{
 function fallback(){
  if(img.closest('.prints')){img.closest('.prints').hidden=true;$('zoom').hidden=true}
  else{
   const frame=img.parentElement;
   frame.classList.add('missing');
   frame.textContent=frame.nextElementSibling.textContent;
  }
 }
 img.onerror=fallback;
 if(img.complete&&!img.naturalWidth)fallback();
});
let first=true;
Lab.onLang(()=>{
 stopSound();cancelDrag();
 if(!Lab.topic)document.title=L(labels.title)+' · '+L(Lab.UI.home);
 const footer=document.querySelector('.lab-footer p');
 if(footer)footer.textContent=L(labels.unit);
 document.querySelectorAll('.lab-lang button').forEach(b=>b.setAttribute('aria-label',L(labels[b.dataset.lang])));
 document.querySelectorAll('.portrait.missing').forEach(frame=>frame.textContent=frame.nextElementSibling.textContent);
 showStep(step,false);typeset();draft();gallery();
 set('play',labels[mode]);
 if(first){
  if(!motion.matches&&!Lab.collectAll&&!location.hash)play();
  else freeze();
 }
 first=false;
});
const quiz=[
 [B('Who uses 卿 in “卿今当涂掌事”?','“卿今当涂掌事”是谁对谁说的？'),
  labels.advice,labels.praise,labels.reply,
  B('权谓吕蒙曰 names the pair. Sun Quan is urging his officer to study.','“权谓吕蒙曰”交代了双方。孙权正劝部将吕蒙读书。')],
 [B('What changes when we reach 卿今者才略?','读到“卿今者才略”，发生了什么变化？'),
  B('Lu Su now addresses the same listener.','换成鲁肃对吕蒙说话。'),B('Sun Quan turns to Lu Su.','孙权转向鲁肃。'),B('Lü Meng starts advising Lu Su.','吕蒙开始劝鲁肃。'),
  B('All four uses of 卿 refer to Lü Meng. Sun Quan uses it three times while urging him to study. Lu Su uses it once when he speaks in surprise.','四个“卿”都指吕蒙。前三处是孙权劝学，最后一处是鲁肃惊叹。')],
 [B('Whose name belongs before 大惊曰?','“大惊曰”前省去了谁的名字？'),
  B('Lu Su','鲁肃'),B('Sun Quan','孙权'),B('Lü Meng','吕蒙'),
  B('The person passing Xunyang also talks with Meng and reacts in surprise. 蒙曰 marks the next switch.','经过寻阳、与蒙论议、大惊的是同一人。直到“蒙曰”才换成吕蒙说话。')],
 [B('What did a 博士 do in this passage?','文中的“博士”负责什么？'),
  B('Teach the classics as an official','担任传授经学的学官'),B('Earn a modern research degree','攻读现代研究学位'),B('Keep the army’s schedule','安排军中的日程'),
  B('治经 means studying the classics. Sun Quan rules out training for the job of teaching them.','“治经”是研究儒家经典。孙权用反问说明，无须专门钻研经书去当学官。')],
 [B('Which translation keeps the effect of both 但 and 耳?','哪句译文保留了“但”和“耳”的语气？'),
  B('“Just skim enough to learn about history. That’s all.”','“只要粗略地读读，了解历史罢了。”'),B('“But you must memorize all of history.”','“但是必须背下全部历史。”'),B('“Listen carefully to every word.”','“用耳朵仔细听每个字。”'),
  B('但 limits the request at the start. 耳 closes it with “that’s all.”','“但”在开头限定要求。“耳”在句末收住，意思是罢了。')],
 [B('How does Sun Quan change tactics between 孤岂欲卿治经为博士邪 and 孰若孤?','从“孤岂欲卿治经为博士邪”到“孰若孤”，劝法有何变化？'),
  B('He limits the task, then compares workloads.','先说明要求不高，再比较谁更忙。'),B('He asks for a list of books.','这里要求列出书单。'),B('He invites Meng to teach the classics.','这里邀请吕蒙传授经学。'),
  B('岂 signals an expected no. The comparison then challenges Meng’s excuse, and Sun Quan explains his reading habit.','“岂”引出反问，意思是并没这样要求。接着比较谁更忙，孙权再用自己的读书经历来劝说。')],
 [B('Why is “I often read” only part of what 孤常读书 conveys?','为什么“我常读书”没说尽“孤常读书”的意思？'),
  B('“I” leaves the speaker’s rank unclear.','“我”没有点出说话人的身份。'),B('“I” means the speaker feels lonely.','“我”表明说话人感到孤独。'),B('It changes the speaker to Lu Su.','它把说话人换成了鲁肃。'),
  B('孤 is a ruler’s self-reference here. In English, a short speaker label can supply that clue.','这里的“孤”是王侯的自称。翻译时，可以在说话人旁注明身份。')],
 [B('What does 大兄 add to Meng’s reply?','吕蒙回话时称“大兄”，有什么效果？'),
  B('Respect that can go with gentle teasing','既有敬意，又容得下打趣'),B('Proof that Lu Su is a relative','证明鲁肃是他的亲属'),B('A claim that Meng is the ruler','表明吕蒙是主上'),
  B('大兄 shows respect for a peer. Meng can still tease Lu Su about noticing late.','“大兄”是对朋友辈的敬称。吕蒙也可以笑鲁肃发现得晚。两种语气可以同时存在。')],
 [B('Which detail shows Meng’s growth through someone else’s reaction?','哪处通过别人的反应写出吕蒙的进步？'),
  B('Lu Su cries out in surprise.','鲁肃“大惊”。'),B('Meng first tries to decline.','吕蒙起初推托。'),B('Sun Quan describes his own reading.','孙权讲自己读书的经历。'),
  B('The narrator skips the study sessions. Lu Su’s astonishment lets us infer the result.','作者略去了学习过程。读者从鲁肃的惊叹中看出吕蒙的进步，这是侧面描写。')]
];
const bank=quiz.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
$('quiz').querySelector('.feedback').setAttribute('role','status');
$('quiz').addEventListener('click',e=>{
 const b=e.target.closest('.opt,.qnext');
 if(!b)return;
 const next=b.classList.contains('qnext');
 const target=$('quiz').querySelector(next?'.qtext':'.explain');
 if(next||e.detail===0){
  target.tabIndex=-1;target.focus({preventScroll:true});
  const rect=target.getBoundingClientRect();
  if(next||rect.bottom>innerHeight||rect.top<60)target.scrollIntoView({block:next?'start':'center'});
 }
});
const pairs=items=>items.flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
const texts=[...staticCopy,...Object.values(labels),...trialGloss,...scenes.flatMap(sc=>[sc.line,sc.why]),
 ...[...document.querySelectorAll('[data-nav]')].map(e=>B(e.dataset.nav,e.dataset.navZh)),
 ...lines.map(l=>l[5]),...versions.flatMap(v=>[v[0],...v.slice(3)]),...trials.map(t=>t[1]),
 ...bank.map(q=>B(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh)),
 ...Array.from({length:bank.length+1},(_,score)=>{
  const done=lang=>Lab.UI.done[lang].replace('{s}',score).replace('{t}',bank.length);
  return B(done('en'),done('zh'));
 }),
 Lab.UI.right,Lab.UI.nextQ,Lab.UI.again];
const excerpts=['孙权劝学','卿','大兄',...addresses.map(a=>a.phrase),...lines.map(clean),...scenes.map(s=>s.quote),versions[3][2]];
Lab.readAll(()=>[
 ...pairs(texts),...excerpts.map(t=>[t,'zh',style]),...trials.map(t=>[t[0],'zh']),
 ...lines.flatMap(l=>(l[3].includes('[')?[false,true]:[false]).flatMap(on=>[[translated(l[3],on),'zh'],[translated(l[4],on),'en']]))
]);
if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool(pairs(quiz.flat()));
})();
