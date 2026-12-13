(() => {
'use strict';
const $=id=>document.getElementById(id);
const L=Lab.L;
const staticText=Array.from(document.querySelectorAll('[data-zh]'),el=>({en:el.textContent,zh:el.dataset.zh}));
const copy=[...staticText];
function B(en,zh){const t={en,zh};copy.push(t);return t}
const excerpt=(tag,words,where,note)=>({tag,words,where,note});
const essays=[
 {
  title:B('A Chang and The Classic of Mountains and Seas','《阿长与〈山海经〉》'),
  url:'阿長與《山海經》',
  mark:B('02 · A Chang and The Classic of Mountains and Seas','第2篇 · 阿长与《山海经》'),
  short:B('02 · A Chang','第2篇 · 阿长'),
  context:B('A Chang cares for the boy. He longs for a book of strange creatures. She gets its name wrong, yet she alone brings it home.','阿长是照料“我”的长妈妈。“我”想看画着奇兽的《山海经》。她连书名都说不准，却把书买回来了。'),
  art:[B('Four slim volumes appear on the wrapping paper.','包书纸上，四本小书摞在一起。'),B('An imagined page opens to an animal with rectangular eyes.','书页展开，画中动物的眼睛是长方形的。这是想象图。')],
  tracks:[
   [excerpt(B('Surprise','惊喜'),B('I felt as if a thunderbolt had struck me','我似乎遇着了一个霹雳'),B('Just before he takes the parcel','接过纸包前'),
    B('The shock hits his whole body. A moment ago, he thought telling her was useless.','“霹雳”把意外写成身体的震动。先前他还以为，跟阿长说了也没用。')),
    excerpt(B('Respect','敬意'),B('She really did have great magical powers.','她确有伟大的神力。'),B('Just after seeing the pictures','翻看插图后'),
    B('“Magical” is the child’s measure of a hard task. She did what others would not or could not do.','别人不肯做或做不到的事，她做成了。孩子用“神力”说出自己的佩服。'))],
   [excerpt(B('A wish','祝愿'),B('May her spirit rest forever in your arms!','愿在你怀里永安她的魂灵！'),B('Final line · March 10, 1926','末句 · 1926年3月10日'),
    B('Years after A Chang’s death, he asks Mother Earth to give her spirit a place to rest.','阿长去世多年，他向地母祝祷，盼她的魂灵得到安息。')),
    excerpt(B('The print','刻印'),B('Even the animals’ eyes were rectangular','连动物的眼睛也都是长方形的'),B('The woodblock edition · March 10, 1926','回想木刻本 · 1926年3月10日'),
    B('The adult sees how crude the pictures were. Yet he still calls these books treasures.','长大后看得出刻印粗拙，他仍称它们为“宝书”。'))]
  ]
 },
 {
  title:B('The Wuchang Festival','《五猖会》'),
  url:'五猖會',mark:B('04 · The Wuchang Festival','第4篇 · 五猖会'),short:B('04 · Festival','第4篇 · 五猖会'),
  context:B('A boat waits to take the seven-year-old to a festival. First his father makes him recite from a history book. He succeeds and goes, but the fun has drained away.','七岁的“我”要坐船去看迎神赛会。临出发，父亲却让“我”背《鉴略》。这是一本讲历史的启蒙书。书背出来了，会也去了，兴致却淡了。'),
  art:[B('A festival boat rides golden ripples past houses and lanterns.','晨光里，船从屋舍和灯笼前驶过。'),B('An open schoolbook comes forward. The boat fades behind it.','摊开的课本浮到眼前，船退到了后面。')],
  tracks:[
   [excerpt(B('Hurry','催促'),B('I laughed and jumped, urging them to load up faster.','我笑着跳着，催他们要搬得快。'),B('Before his father speaks','父亲开口前'),
    B('Laughing, jumping, urging. Three quick actions make us feel the boy’s impatience to leave.','笑、跳、催，三个动作挤在一起，写出孩子恨不得马上开船的心情。')),
    excerpt(B('Cold water','冷水'),B('It felt as if a basin of cold water had been poured over my head.','我似乎从头上浇了一盆冷水。'),B('After his father’s order','听到背书的要求后'),
    B('The cold water is a comparison. It gives the sudden loss of excitement a feeling on the skin.','“冷水”是比喻。兴头一下子没了，读着几乎能感觉到皮肤一凉。'))],
   [excerpt(B('Still puzzled','诧异'),B('To this day I still wonder why Father chose that moment to make me recite.','我至今一想起，还诧异我的父亲何以要在那时候叫我来背书。'),B('Final line · May 25, 1926','末句 · 1926年5月25日'),
    B('“That moment” points to the time just before they left. “To this day” shows that he still wonders about it years later. His father’s reasons remain unknown.','“那时候”指出发前。“至今”说明多年后他还是想不通。父亲当时怎么想，文中没有交代。')),
    excerpt(B('What stayed','记得'),B('Only the part about reciting the Primer of History is still as clear as yesterday.','只有背诵《鉴略》这一段，却还分明如昨日事。'),B('Next to last paragraph · May 25, 1926','倒数第二段 · 1926年5月25日'),
    B('“Only” brings the recitation into focus. The festival in the title has almost vanished from memory.','题目写会，结尾却用“只有”突出背书。看会的热闹反倒从记忆里淡去了。'))]
  ]
 },
 {
  title:B('From Baicao Garden to Sanwei School','《从百草园到三味书屋》'),
  url:'從百草園到三味書屋',mark:B('06 · From Baicao Garden to Sanwei School','第6篇 · 从百草园到三味书屋'),short:B('06 · Garden','第6篇 · 百草园'),
  context:B('Before he went to school, the boy played behind his home. Along one low mud wall he found insects, vines and berries.','进书塾前，“我”常在屋后玩。单是泥墙根一带，就有小虫、藤蔓，还有酸酸甜甜的覆盆子。'),
  art:[B('A cricket rests on a leaf beside ripe red berries.','红色的覆盆子旁，蟋蟀停在叶子上。'),B('Tall blades of grass rise in front of the cricket.','高高的草叶在蟋蟀面前升起。')],
  tracks:[
   [excerpt(B('Music','琴声'),B('The crickets played music here.','蟋蟀们在这里弹琴。'),B('Paragraph 2 · By the wall','第2段 · 泥墙根'),
    B('Giving crickets a human skill is personification. The word “played” shows how much the child liked listening to the crickets.','让蟋蟀像人一样“弹琴”，这叫拟人。用“弹琴”写蟋蟀叫，能看出孩子爱听这个声音。')),
    excerpt(B('Paradise','乐园'),B('But back then it was my paradise.','但那时却是我的乐园。'),B('End of paragraph 1','第1段末'),
    B('“Back then” shows that Lu Xun is remembering his childhood. “My paradise” tells us how he felt about the garden as a child.','“那时”说明鲁迅在回忆童年，“我的乐园”写出他小时候有多喜欢这个园子。'))],
   [excerpt(B('Weeds','野草'),B('It seemed certain there were just some weeds in it','其中似乎确凿只有一些野草'),B('Paragraph 1 · September 18, 1926','第1段 · 1926年9月18日'),
    B('“Just” makes the garden sound ordinary. The boy’s delight grows more striking beside that plain description.','“只有”把园子说得平淡。和孩子的兴味放在一起，越显出寻常草木里藏着的乐趣。')),
    excerpt(B('Time away','久别'),B('Even my last meeting with it was seven or eight years ago','连那最末次的相见也已经隔了七八年'),B('Paragraph 1 · September 18, 1926','第1段 · 1926年9月18日'),
    B('He counts from his last visit. Calling it a meeting, as if with an old friend, suggests affection across the gap.','“七八年”从最后一次见园子算起。对园子用“相见”，像说老朋友，隔得久仍觉亲切。'))]
  ]
 }
];
const labels={
 off:B('Look back from 1926 →','从1926年回望 →'),on:B('← Back to childhood','← 回到童年'),
 replay:B('↻ Replay','↻ 重放'),hold:B('Hold this scene','停在这一幕'),
 listen:B('Read both lines','朗读两句'),silence:B('Stop reading','停止朗读'),
 childAudio:B('Read the child’s line','只听童年的感受'),adultAudio:B('Read the reflection','只听成年的回望'),
 quiet:B('Audio is unavailable. You can still compare the printed lines.','暂时无法播放声音。可以继续对读两句。'),
 restored:B('All three pairs are back to their starting lines.','三组选句都已恢复。'),
 hide:B('Try it without “seemed”','试着遮住“似乎”'),restore:B('Restore the original','还原原句'),
 full:B('It seemed certain there were just some weeds in it. But back then it was my paradise.','其中似乎确凿只有一些野草；但那时却是我的乐园。'),
 edit:B('It was certain there were just some weeds in it. But back then it was my paradise.','其中确凿只有一些野草；但那时却是我的乐园。'),
 source:B('In this translation, “seemed” gives the writer a moment of doubt.','原文节选。“确凿”前面，话音先迟疑了一下。'),
 changed:B('Trial edit. Now the writer sounds sure about the weeds. The child’s delight hasn’t changed.','试改句。大人说起野草更肯定了。孩子的欢喜却没变。'),
 unit:B('Grade 7 · Unit 3 · Whole-book reading · Dawn Blossoms Plucked at Dusk','七上第三单元 · 整本书阅读《朝花夕拾》'),
 young:B('Then · the child','当时 · 童年的我'),older:B('Writing in 1926','回望 · 1926年写下'),
 add:B('＋ Bring in the garden','＋ 加入百草园'),remove:B('− Compare just the books','− 只对读前两篇'),
 expand:B('Look closer · 1.8×','放大到1.8倍'),shrink:B('Whole cover · 1×','看完整封面 · 原大'),
 detail:B('Look at the tiny dark shapes above the branches. Use the title to make a guess about what the figure might be doing.','留心树枝上方几点浓黑。结合书名，猜猜画中的人在做什么。'),
 whole:B('The title suggests picking up a morning flower at dusk. The title suits a collection in which an adult writes about childhood.','书名让人想到傍晚拾起清晨的花。书名照应了这些散文的写法：长大后再写童年的事。'),
 cover:B('Cream book cover with a figure under trees in a yellow panel.','米色封面，黄色画框里有树和人。'),
 garden:B('Garden beds under trees beside a long white wall in Shaoxing.','绍兴百草园，树荫下的菜畦和一堵长长的白墙。'),
 missing:B('The image is unavailable. Use the source link below.','图片暂时无法显示，可点下方链接查看。'),
 closer:B('At first I thought looking back always took the writer further from the child’s feelings.','起初我以为，回望总会拉开大人和孩子的距离。'),
 revise:B('I’d drop “always.” A writer looking back can still describe what mattered to them as a child.','我想去掉“总会”。人长大以后，仍能写出自己小时候在意的事。')
};
const sounds=[
 {line:B('like a cricket chirping at night in late autumn','仿佛深秋的蟋蟀，在夜中鸣叫似的'),
  note:B('The boy hears his own voice shaking. He compares it to a cricket at night.','“我”听见自己背书的声音发抖。用深秋夜里的虫声作比，读来让人心紧。')},
 {line:essays[2].tracks[0][0].words,
  note:B('Here the crickets are musicians. The same small sound now carries the joy of play.','这里的蟋蟀成了琴师。同样是虫声，这回听出了玩耍的快乐。')}
];
B('Baicao Garden · Huanokinhejo, Wikimedia Commons · CC BY-SA 4.0','百草园 · Huanokinhejo 摄，维基共享资源 · CC BY-SA 4.0');
B('CC BY-SA 4.0','CC BY-SA 4.0');
const thenRead=[
 [B('A Chang’s gift takes the boy by surprise.','阿长送书，让孩子惊喜得浑身一震。'),B('The boy marvels at A Chang’s powers.','孩子惊叹阿长有神力。')],
 [B('The boy can hardly wait to leave for the festival.','看会前的孩子急着出发。'),B('The order to recite spoils the boy’s excitement.','背书的要求浇冷了孩子的兴头。')],
 [B('In From Baicao Garden to Sanwei School, the crickets still “play music.”','《从百草园到三味书屋》里，蟋蟀还在“弹琴”。'),B('In From Baicao Garden to Sanwei School, he remembers “my paradise.”','《从百草园到三味书屋》里，他还记得“我的乐园”。')]
];
const nowRead=[
 [B('Years later the writer wishes her peace.','多年后，写文章的人祝她安息。'),B('The writer notices the crude printing. He still treasures her gift.','成年后，他看得出刻印粗拙，仍珍爱这份礼物。')],
 [B('The writer still wonders about his father’s timing.','成年后，他还在追问父亲为什么偏选那一刻。'),B('Looking back, he remembers the recitation more clearly than the festival.','成年后，他发觉背书比看会记得还清楚。')],
 [B('The adult recalls “just some weeds,” yet we still feel the boy’s delight.','即使说园里“只有一些野草”，叙述者也能让我们重温孩子的惊喜。'),B('Seven or eight years after his last visit, he still captures the boy’s delight.','虽已七八年没见园子，他仍能让人感到孩子的快乐近在眼前。')]
];
const cues=[
 [B('A Chang brings home four little books.','阿长带回了四本小书。'),B('Years after A Chang’s death, he remembers her gift.','阿长去世多年，他还记得那包书。')],
 [B('A festival boat is waiting. Father asks him to recite first.','船在等“我”去看会。父亲却叫“我”先背书。'),B('He remembers reciting more clearly than the festival.','背书比看会记得更清楚。')],
 [B('The boy finds crickets and berries at the foot of the mud wall.','孩子在泥墙根看见蟋蟀和覆盆子。'),B('He writes years after his last visit.','写下这些话时，他已多年没见园子了。')]
];
const alternateCues=[
 [B('No one else found the book he wanted.','别人办不成的事，阿长办到了。'),B('He can still picture the rough lines of the woodcut.','木刻的线条虽粗拙，至今仍历历在目。')],
 [B('The order to recite stops him in his tracks.','父亲一句话，把出发的兴头浇灭了。'),B('The part he still remembers clearly is reciting from the Primer of History.','他还清楚地记得背《鉴略》的那一段。')],
 [B('As a child, he played in the garden behind his home.','小时候，他常在屋后的百草园里玩。'),B('He counts from the last time he saw the garden.','他从最后一次见到园子算起。')]
];
const initial=()=>[[0,0],[0,0],[0,0]];
let pins=initial(), story=1, adult=false, third=false, zoom=false, sound=0, masked=false;
let timer=0, speechTimer=0, generation=0, reading=null;
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const put=(id,t)=>{$(id).textContent=L(t)};
const selected=(i,k)=>essays[i].tracks[k][pins[i][k]];
const quote=(i,k)=>selected(i,k).words;
const children=id=>Array.from($(id).children);
function controls(){
 put('replay',timer?labels.hold:labels.replay);
 put('listen',reading==='listen'?labels.silence:labels.listen);
 put('readThen',reading==='readThen'?labels.silence:labels.childAudio);
 put('readNow',reading==='readNow'?labels.silence:labels.adultAudio);
}
function stop(){
 clearTimeout(timer);timer=0;
 clearTimeout(speechTimer);reading=null;
 $('stage').classList.remove('run');
 $('status').textContent='';
 document.querySelector('.tools').append($('status'));
 generation++;
 Lab.stopSpeech();
 controls();
}
function renderTrack(k){
 const item=selected(story,k), box=$(k?'present':'past');
 children(k?'now':'then').forEach((b,index)=>{
  b.textContent=L(essays[story].tracks[k][index].tag);
  b.setAttribute('aria-pressed',String(pins[story][k]===index));
 });
 box.replaceChildren();
 const para=(c,s,lang=Lab.lang)=>{
  const p=document.createElement('p');
  p.className=c;p.lang=lang;p.textContent=s;box.append(p);return p;
 };
 para('loc',L(item.where));
 const line=para('excerpt',item.words.zh,'zh');
 line.dataset.readStyle='prose';line.dataset.work=essays[story].title.zh;
 para('translation',item.words.en,'en');
 para('reading',L(item.note));
}
function pageLink(i,t){
 const a=document.createElement('a');
 a.href='#read';a.textContent=L(t);
 a.onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();story=i;replay(true);
  children('chapters')[story].focus({preventScroll:true});
  $('read').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
 };
 return a;
}
function notebook(){
 const record=$('record');
 record.replaceChildren();$('gardenPair').replaceChildren();
 for(let i=0;i<(third?3:2);i++){
  const row=document.createElement('div');row.className='entry';
  row.append(pageLink(i,essays[i].short));
  for(let k=0;k<2;k++){
   const cell=document.createElement('div'), tag=document.createElement('h4'), text=document.createElement('p');
   tag.textContent=L(k?labels.older:labels.young);text.textContent=L(quote(i,k));
   if(Lab.lang==='zh'){text.dataset.readStyle='prose';text.dataset.work=essays[i].title.zh}
   cell.append(tag,text);row.append(cell);
  }
  (i===2?$('gardenPair'):record).append(row);
 }
 const readings=i=>[thenRead[i][pins[i][0]],nowRead[i][pins[i][1]]];
 const join=items=>items.map(L).join(Lab.lang==='zh'?'':' ');
 $('comparison').textContent=join([labels.closer,...readings(0),...readings(1)]);
 $('newclaim').textContent=join([labels.revise,...readings(2)]);
 $('revision').hidden=!third;
 $('third').setAttribute('aria-expanded',String(third));
 put('third',third?labels.remove:labels.add);
}
function reveal(k){
 adult=!!k;
 const item=essays[story],voice=$('voice');
 $('switch').firstElementChild.textContent=L(adult?labels.on:labels.off);
 put('lens',k?labels.older:labels.young);
 put('voice',quote(story,k));
 const alternate=pins[story][k]===1;
 put('cue',(alternate?alternateCues:cues)[story][k]);
 $('stage').classList.toggle('alternate',alternate);
 put('sceneDescription',item.art[k]);
 if(Lab.lang==='zh'){voice.dataset.readStyle='prose';voice.dataset.work=item.title.zh}
 else{delete voice.dataset.readStyle;delete voice.dataset.work}
 $('stage').classList.toggle('back',!!k);
 $('picture').setAttribute('aria-label',L(item.art[+k]));
}
function render(){
 const item=essays[story];
 children('chapters').forEach((b,i)=>b.setAttribute('aria-pressed',String(story===i)));
 $('stage').dataset.story=story;
 put('name',item.title);put('context',item.context);
 $('original').href='https://zh.wikisource.org/wiki/'+encodeURIComponent(item.url);
 reveal(+adult);renderTrack(0);renderTrack(1);notebook();
}
function replay(auto=false){
 stop();adult=false;render();
 if(reduced.matches&&auto)return;
 if(!reduced.matches){
  void $('stage').offsetWidth;
  $('stage').classList.add('run');
 }
 timer=setTimeout(()=>{timer=0;reveal(1);controls()},3700);
 controls();
}
$('replay').onclick=()=>timer?stop():replay();
$('third').setAttribute('aria-controls','revision');
$('switch').onclick=()=>{stop();reveal(+!adult)};
$('reset').onclick=()=>{
 stop();story=1;pins=initial();third=false;adult=false;render();
 put('status',labels.restored);
 children('chapters')[story].focus({preventScroll:true});
 $('read').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
};
children('chapters').forEach((b,i)=>b.onclick=()=>{story=i;replay(true)});
['then','now'].forEach((id,k)=>{
 for(let j=0;j<2;j++){
  const b=document.createElement('button');
  b.onclick=()=>{
   stop();pins[story][k]=j;
   renderTrack(k);reveal(k);notebook();
  };
  $(id).append(b);
 }
});
$('third').onclick=()=>{third=!third;notebook()};
function playLines(button){
 const interrupted=reading===button;
 stop();
 if(interrupted)return;
 const g=generation;
 reading=button;controls();
 function finish(ok){
  if(g!==generation)return;
  clearTimeout(speechTimer);
  reading=null;controls();
  if(!ok){
   $(button).after($('status'));
   put('status',labels.quiet);
  }
 }
 function say(k){
  reveal(k);
  let ended=false;
  function done(ok){
   if(ended||g!==generation)return;
   ended=true;
   clearTimeout(speechTimer);
   if(ok&&!k&&button==='listen')say(1);
   else finish(ok);
  }
  try{
   const audio=Lab.speak(L(quote(story,k)),{lang:Lab.lang,onend:done});
   if(ended)return;
   if(audio===null){done(false);return}
   // A pending recording can fall back to a missing browser voice without an end event.
   function check(){
    if(ended||g!==generation)return;
    if(!Lab.speaking())done(false);
    else speechTimer=setTimeout(check,500);
   }
   speechTimer=setTimeout(check,2500);
  }catch{done(false)}
 }
 say(button==='readNow'?1:0);
}
for(const button of ['listen','readThen','readNow'])$(button).onclick=()=>playLines(button);
function showSound(){
 const item=essays[1+sound];
 children('sounds').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===sound)));
 put('soundTitle',item.title);put('soundLine',sounds[sound].line);put('soundNote',sounds[sound].note);
 if(Lab.lang==='zh'){
  $('soundLine').dataset.readStyle='prose';$('soundLine').dataset.work=item.title.zh;
 }else{delete $('soundLine').dataset.readStyle;delete $('soundLine').dataset.work}
}
children('sounds').forEach((b,i)=>b.onclick=()=>{sound=i;showSound()});
function showEdit(){
 put('mask',masked?labels.restore:labels.hide);
 put('testLine',masked?labels.edit:labels.full);
 put('testNote',masked?labels.changed:labels.source);
}
$('mask').onclick=()=>{masked=!masked;showEdit()};
function showCover(){
 $('cover').parentElement.classList.toggle('zoom',zoom);
 put('zoom',zoom?labels.shrink:labels.expand);put('detail',zoom?labels.detail:labels.whole);
}
$('zoom').onclick=()=>{zoom=!zoom;showCover()};
for(const id of ['cover','garden']){
 const img=$(id);
 img.onerror=()=>{
  img.hidden=true;
  if(id==='cover')$('zoom').hidden=true;
  const p=document.createElement('p');
  p.dataset.en=labels.missing.en;p.dataset.zh=labels.missing.zh;p.textContent=L(labels.missing);
  img.after(p);
 };
 if(img.complete&&!img.naturalWidth)img.onerror();
}
window.addEventListener('pagehide',stop);
reduced.addEventListener('change',()=>{stop();render()});
let first=true;
Lab.onLang(()=>{
 stop();showCover();showSound();showEdit();
 const unit=document.querySelector('.lab-footer > p');
 if(unit)unit.textContent=L(labels.unit);
 document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
 document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
 for(const id of ['cover','garden'])$(id).alt=L(labels[id]);
 $('bookmarks').replaceChildren(...essays.map((item,i)=>pageLink(i,item.mark)));
 if(first)replay(true);else render();
 first=false;
});

const quiz=[
 [B('Where do the three essays fall among the ten memoirs?','不计小引和后记，三篇文章在书中的位置是哪一组？'),
  B('A Chang second, Festival fourth, Garden sixth','阿长第2篇，五猖会第4篇，百草园第6篇'),
  B('A Chang first, Festival third, Garden fifth','阿长第1篇，五猖会第3篇，百草园第5篇'),
  B('Garden second, Festival fourth, A Chang sixth','百草园第2篇，五猖会第4篇，阿长第6篇'),
  B('Count from Dogs, Cats and Mice. A Chang comes next. One other essay separates each pair we read.','从《狗·猫·鼠》数起，接着就是《阿长与〈山海经〉》。这次读的三篇，前后各隔一篇。')],
 [B('What does the year 1926 tell us about the festival story?','读《五猖会》时，1926年指的是什么时间？'),
  B('When Lu Xun wrote the essay','鲁迅写这篇文章的时间'),B('When the boy boarded the boat','孩子上船看会的时间'),B('When the collection first came out','散文集初版的时间'),
  B('Lu Xun wrote in 1926 about a much earlier trip. The ten essays appeared together in 1928.','鲁迅在1926年回忆儿时的一次出行。十篇散文到1928年才结集出版。')],
 [B('Which words most clearly bring the narrator back to the time of writing?','哪一处最明显地把叙述拉回写作时？'),
  B('“To this day I still wonder”','“我至今一想起，还诧异”'),B('“I laughed and jumped”','“我笑着跳着”'),B('“A basin of cold water”','“一盆冷水”'),
  B('“To this day” reaches from childhood into the writer’s present. The other details convey the boy’s experience.','“至今”从童年一直连到写作时。笑着跳着和被浇冷水的感觉都贴近当时的孩子。')],
 [B('Why does “that moment” matter at the end of The Wuchang Festival?','《五猖会》末句的“那时候”有什么作用？'),
  B('It stresses the timing of the order to recite.','强调父亲偏在出发前叫他背书。'),B('It tells us why his father chose the book.','交代父亲选这本书的理由。'),B('It tells us exactly when the boat arrived.','交代船到达的准确时间。'),
  B('The boat was waiting. He still wonders why his father interrupted just then. The father’s reason stays open.','船已经在等了。多年后，他仍诧异父亲为何偏在此时叫他背书。父亲的用意仍未明说。')],
 [B('Read A Chang’s last line after the parcel scene. Where does the reader’s attention move?','读完接书的场景，再看《阿长与〈山海经〉》末句。读者的注意力转向哪里？'),
  B('From the boy’s surprise to a wish for the woman who cared for him','从孩子的惊喜转向对照料他的人的祝愿'),
  B('From the book’s title to the price of each volume','从书名转向每一本的价钱'),B('From a wish for A Chang to a description of the festival','从对阿长的祝愿转向看会的热闹'),
  B('The thunderbolt conveys shock. The closing wish for peace shows the writer thinking tenderly of A Chang.','“霹雳”传出当时的震动。末尾愿她的魂灵永安，流露出深切的怀念。')],
 [B('How can the garden hold “just some weeds” and still be “my paradise”?','百草园“只有一些野草”，又是“我的乐园”，怎样理解？'),
  B('The adult remembers the weeds. As a child, he loved the garden.','写作时他记得园里有野草，小时候他很喜欢这里。'),B('The narrator has moved to a second garden.','叙述者换到了另一座园子。'),B('The child has forgotten what the garden looked like.','孩子已经忘了园子的样子。'),
  B('The adult’s description sounds modest. “But back then” opens the way to the child’s delight in insects and plants.','成年人的描述很平淡。“但那时”一转，就带出孩子从虫声草木中得到的快乐。')],
 [B('Which comparison gives evidence from two different essays?','哪项比较用了两篇不同文章的具体证据？'),
  B('The wish for A Chang sounds tender. “Still wonder” in Festival sounds puzzled.','《阿长与〈山海经〉》的祝愿很深情，《五猖会》的“还诧异”带着困惑。'),
  B('The boy jumps, then feels a splash of cold water.','孩子先笑着跳着，后来像被浇了冷水。'),B('Both stories are about old memories, so the tones must match.','两篇都写回忆，语气一定相同。'),
  B('A wish and a lingering question support two different tones. Jumping and cold water both come from Festival.','祝愿与多年未解的疑问分别支持两种语气。笑着跳着和冷水都出自《五猖会》。')],
 [B('A reader says, “Adults always lose the child’s way of seeing.” Which detail best revises that claim?','有读者说：“人长大了，写作时总会失去童心。”哪处最能帮助他修改看法？'),
  B('The grown writer still lets crickets play music.','成年后的叙述者仍让蟋蟀“弹琴”。'),B('The cover has a yellow illustration.','封面有一幅黄色的画。'),B('The collection has ten essays.','全书收了十篇散文。'),
  B('The adult writer’s word “music” shows how much he liked the sound as a child. The word “always” needs to change.','长大后的鲁迅仍用“弹琴”来写蟋蟀叫，让人看出他小时候爱听这个声音。原先的“总会”说得太满了。')]
];
const bank=quiz.map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),bank,{count:bank.length});
$('quiz').querySelector('.feedback').classList.add('pline');
$('quiz').querySelector('.feedback').setAttribute('role','status');
$('quiz').querySelector('.explain').setAttribute('aria-live','polite');
$('quiz').addEventListener('click',e=>{
 const next=e.target.closest('.qnext');
 if(next||e.detail===0){
  const el=$('quiz').querySelector(next?'.qtext':'.explain');
  el.tabIndex=-1;el.focus({preventScroll:true});
  const bounds=el.getBoundingClientRect();
  if(bounds.top<70||bounds.bottom>innerHeight-20)el.scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
 }
});
// Register every possible comparison, without including the learner's draft.
const rows=items=>items.flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
const composed=(...parts)=>['en','zh'].map(lang=>[parts.map(t=>t[lang]).join(lang==='zh'?'':' '),lang]);
const comparisons=[];
for(const a of thenRead[0])for(const b of nowRead[0])
 for(const c of thenRead[1])for(const d of nowRead[1])comparisons.push(...composed(labels.closer,a,b,c,d));
for(const a of thenRead[2])for(const b of nowRead[2])comparisons.push(...composed(labels.revise,a,b));
const works=essays.flatMap(e=>e.tracks.flat().map(t=>[t.words.zh,'zh',{style:'prose',work:e.title.zh}]));
works.push([sounds[0].line.zh,'zh',{style:'prose',work:essays[1].title.zh}]);
bank.forEach(q=>B(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh));
// The shared block reader strips decorative arrows and quiz icons.
const registered=rows([...copy,Lab.UI.right,Lab.UI.nextQ,Lab.UI.again]);
const spoken=registered.flatMap(([text,lang])=>{
 const plain=text.replace(/[\p{Extended_Pictographic}️▶]/gu,' ').replace(/\s+/g,' ').trim();
 return plain!==Lab.speechNorm(text)?[[plain,lang]]:[];
});
Lab.readAll(()=>[...works,...registered,...spoken,...comparisons]);
if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(rows(quiz.flat()));
})();
