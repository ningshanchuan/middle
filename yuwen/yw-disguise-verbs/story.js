(()=>{
'use strict';
const $=id=>document.getElementById(id), L=Lab.L;
const pool=new Map();
function register(s,lang){
  if(s)pool.set(lang+'|'+s,[s,lang]);
  return s;
}
const T=(en,zh)=>({en:register(en,'en'),zh:register(zh,'zh')});
const Z=s=>register(s,'zh');
const put=(id,value)=>{$(id).textContent=typeof value==='string'?value:L(value)};
const buttons=id=>Array.from($(id).querySelectorAll('button'));
function select(id,i){
  buttons(id).forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
}
function group(id,fn,labels){
  if(labels)labels.forEach(()=>$(id).append(document.createElement('button')));
  buttons(id).forEach((b,i)=>b.onclick=()=>fn(i));
}
function label(id,labels){
  buttons(id).forEach((b,i)=>b.textContent=L(labels[i]));
}
document.querySelectorAll('[data-zh]').forEach(el=>T(el.textContent.trim(),el.dataset.zh));
document.querySelectorAll('[data-nav]').forEach(el=>T(el.dataset.nav,el.dataset.navZh));
document.querySelectorAll('blockquote[lang]').forEach(el=>Z(el.textContent));
document.querySelectorAll('main button,main label,main a,main summary,header .folio').forEach(el=>el.classList.add('pline'));
// Keep the shared reader's punctuation handling and clip boundaries for later panels.
register('CC BY-SA 4.0','en');
register('Marc Ryckaert · 2013 · Wikimedia Commons · CC BY-SA 4.0','en');
register('Marc Ryckaert · 2013 · 维基共享资源 · CC BY-SA 4.0','zh');
const standard=T('Chinese Language Arts · Grade 7, Volume 1, Unit 6 · Georgia 7.T.T.1','统编语文七年级上册第六单元 · 美国佐治亚州 7.T.T.1');
const names=[T('Carp','鲤鱼'),T('Mandarin fish','鳜鱼'),T('Snakehead','黑鱼'),T('Bream','鲂鱼')];
const views=[T('Wukong looks up','悟空看鸟'),T('Erlang looks down','二郎看鱼'),T('What readers know','读者先知道')];
const fromAbove=[
  T('The narrator is the voice telling the story. We already know both disguises. The fish and bird still have to figure each other out.','叙述者就是讲故事的声音。他先告诉我们谁变成了什么。可一鱼一鸟还得互相打量。'),
  T('We know the bird is Erlang. The three comparisons show that Wukong is still working out what kind of bird he sees.','我们早知道那是二郎。读到三个“似”时，我们知道悟空还在猜那是什么鸟。'),
  T('We heard Wukong’s suspicion before he turned. Erlang saw the splash but couldn’t hear that thought.','悟空先起疑，才转头。二郎看得见水花，却听不见悟空的心声。'),
  T('We saw Wukong change. Erlang has to identify the fish from four failed comparisons and one turn.','我们知道悟空变了鱼。二郎得把四处不像和一次掉头连起来，才认出他。')
];
const frames=[
 [Z('顺水正游，忽见一只飞禽'),T('Swimming downstream, he suddenly spotted a bird.','正顺着水游，忽然看见一只鸟。'),T('The current carries me straight toward that bird. I’d better look closely.','我顺水游，正朝那只鸟靠近。得仔细看看。')],
 [Z('似青鹞，毛片不青'),T('Like a hawk, but the feathers aren’t blue-gray.','像青鹞，可羽毛不是青色的。'),T('The outline looks familiar. The color makes me think again.','轮廓眼熟，毛色却不对。我再瞧瞧。')],
 [Z('似鹭鸶，顶上无缨'),T('Like an egret, but no plumes on its head.','像鹭鸶，头顶却没有长羽。'),T('I look up at its head. Where are the fine feathers I expected?','我往它头上看。那几根细长的羽毛呢？')],
 [Z('似老鹳，腿又不红'),T('Like a stork, but the legs aren’t red either.','像老鹳，可腿又不是红的。'),T('None of the three birds I guessed fits. I think that’s Erlang in disguise, waiting for me!','我猜的三种鸟都对不上。说不定是二郎变了样，在等我！')],
 [Z('急转头，打个花就走。'),T('He spun around, splashed and darted off.','赶紧掉头，激起一朵水花就游走了。'),T('The fish was coming my way. It took one look at me and turned back.','鱼儿本来朝我游来。一见我，怎么就掉头了？')],
 [Z('似鲤鱼，尾巴不红'),T('Like a carp, but the tail isn’t red.','像鲤鱼，尾巴却不红。'),T('I look at the tail first. I expected red.','我先盯住尾巴。照我的想法，该是红的。')],
 [Z('似鳜鱼，花鳞不见'),T('Like a mandarin fish, but no patterned scales in sight.','像鳜鱼，却看不到带斑纹的鳞片。'),T('I can’t see a pattern on its side. That weakens my second guess.','鱼身上看不出花纹。第二个猜想也站不住了。')],
 [Z('似黑鱼，头上无星'),T('Like a snakehead, but no spots on its head.','像黑鱼，头上却没有星点。'),T('Now I search the head for little dots. Still no match.','我又去看鱼头，找不到小斑点。还是不像。')],
 [Z('似鲂鱼，鳃上无针'),T('Like a bream, but no needle-like spines on its gills.','像鲂鱼，鱼鳃上却没有针状的刺。'),T('All four guesses have fallen through. I still have that sudden turn to think about.','四个猜想都落空了。还有那一下掉头，值得想想。')],
 [Z('他怎么见了我就回去了？必然是那猴变的。'),T('Why did it turn back the moment it saw me? It must be that monkey in disguise.','它怎么一见我就游回去了？一定是那猴子变的。'),T('I suspected a fish or shrimp. Now this one acts as if it knows me!','我原就猜他变了鱼虾。这条鱼倒像是认得我！')]
];
const cues=[
  T('Downstream → A bird lies in wait','顺水游 → 鱼鹰在下游等着'),
  T('Hawk · Check the feathers','青鹞 · 看毛色'),
  T('Egret · Look for head plumes','鹭鸶 · 看头顶的长羽'),
  T('Stork · Look below the surface','老鹳 · 看水下的腿'),
  T('Turn → Splash → Escape','急转头 → 打个花 → 就走'),
  T('Carp · No red tail','鲤鱼 · 尾巴不红'),
  T('Mandarin fish · No pattern in sight','鳜鱼 · 花鳞不见'),
  T('Snakehead · No spots on the head','黑鱼 · 头上无星'),
  T('Bream · No spines on the gills','鲂鱼 · 鳃上无针'),
  T('One look → An instant retreat','见了我 → 就回去了')
];
const pause=T('Pause','暂停'), play=T('Play','播放'), next=T('Tap for the next line','点画面读下一句'),start=T('Back to the first line','回到第一句');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
let frame=-1, lens=0, running=!motion.matches, timer, inView=true;
function schedule(){
  clearTimeout(timer);
  const active=running&&inView&&!document.hidden;
  $('stream').classList.toggle('flow',active&&!motion.matches);
  if(running)mural.freeze(!active);
  put('play',running?pause:play);
  if(active)timer=setTimeout(()=>seek(frame+1,true),frame===0?2400:3500);
}
function seek(i,run=false,animate=true){
  const old=frame;
  frame=i;running=run&&i<9;
  const [line,gloss,reason]=frames[i];
  $('commentary').setAttribute('aria-live',running?'off':'polite');
  put('riverCue',cues[i]);
  $('scrub').value=i;
  put('step',`${i+1} / 10`);
  $('scrub').setAttribute('aria-valuetext',`${i+1} / 10 · ${L(gloss)}`);
  $('water').setAttribute('aria-label',L(i===9?start:next));
  put('watcher',views[lens?2:i<4?0:1]);
  put('line',line);put('gloss',gloss);
  put('reason',lens?fromAbove[i===0?0:i<4?1:i===4?2:3]:reason);
  select('lens',lens);
  select('species',i-5);
  buttons('species').forEach((b,k)=>b.classList.toggle('done',i>=5+k));
  mural.river(i,animate&&!motion.matches&&!!$('swim').animate&&(old!==i||i===0),old);
  schedule();
}
group('lens',i=>{lens=i;seek(frame,false,false)});
group('species',i=>seek(i+5),names);
$('turn').onclick=()=>{if(frame>=4)seek(3,false,false);seek(4)};
$('play').onclick=()=>{
  if(frame===9){seek(0,true);return}
  running=!running;
  if(!running)mural.freeze(true);
  schedule();
};
$('water').onclick=()=>seek((frame+1)%10);
$('replay').onclick=()=>{lens=0;seek(0,true)};
$('reset').onclick=()=>{lens=0;seek(0,false,false)};
// A native range may keep firing input after Escape until the pointer is released.
let drag=null;
const scrub=$('scrub');
scrub.onpointerdown=e=>{
  if(e.button!==0||e.isPrimary===false)return;
  drag={id:e.pointerId,start:frame,cancelled:false};
  seek(frame,false,false);
};
scrub.oninput=()=>{if(drag?.cancelled)scrub.value=frame;else seek(+scrub.value,false,false)};
function cancelDrag(){
  if(!drag)return;
  drag.cancelled=true;
  seek(drag.start,false,false);
}
window.addEventListener('keydown',e=>{if(drag&&e.key==='Escape')cancelDrag()});
window.addEventListener('pointerup',e=>{if(e.pointerId===drag?.id)drag=null},true);
window.addEventListener('pointercancel',e=>{if(e.pointerId===drag?.id){cancelDrag();drag=null}},true);
window.addEventListener('blur',()=>{cancelDrag();drag=null});
motion.addEventListener('change',()=>{halt();drawTemple();seek(frame,false,false)});
document.addEventListener('visibilitychange',()=>{schedule();scheduleTemple()});
if('IntersectionObserver' in window)new IntersectionObserver(([e])=>{inView=e.isIntersecting;schedule()}).observe($('water'));
const parts=[
 [T('Mouth','嘴巴'),Z('大张着口，似个庙门'),T('He opened his mouth wide like a temple entrance.','他张大嘴，像一座庙门。'),T('Here 似 means “looks like.” This time it helps the disguise. The open mouth already has the right shape.','这里的“似”帮了悟空。嘴一张，外形就像庙门。')],
 [T('Teeth','牙齿'),Z('牙齿变做门扇'),T('His teeth became the door panels.','牙齿变成了两扇门。'),T('Teeth and doors can both shut tight. Imagine the whole entrance snapping closed.','牙齿能咬合，门扇也能合拢。想象一下，整座庙门忽然咬住了！')],
 [T('Tongue','舌头'),Z('舌头变做菩萨'),T('His tongue became the statue of the god inside.','舌头变成了菩萨像。'),T('The tongue sits inside the mouth. So the statue stands inside the entrance.','舌头在嘴里，菩萨像也就安在门里。位置正好对得上。')],
 [T('Eyes','眼睛'),Z('眼睛变做窗棂'),T('His eyes became window lattices, the wooden grids across the windows.','眼睛变成了窗户上的格子。'),T('Light comes through the lattices. The windows are where Wukong’s eyes were.','光能从窗格间透进来，窗户的位置也正好和悟空两只眼的位置相对。')],
 [T('Tail','尾巴'),Z('只有尾巴不好收拾，竖在后面，变做一根旗竿。'),T('Only the tail gave him trouble. He stuck it up behind him as a flagpole.','只有尾巴没处安放。他把它竖在身后，变成旗竿。'),T('The tail belongs behind him. That very spot will strike Erlang as odd for a pole.','尾巴本该在身后。旗竿也留在身后，偏偏让二郎觉得奇怪。')]
];
const back=T('Behind · Erlang has never seen a pole there. Its position makes him laugh in recognition.','庙后 · 二郎从没见过这样的摆法。他一看位置就笑了，认出了悟空。');
const frontNote=T('In front · This rewrite removes the clue about the back. Erlang might still notice something else.','庙前 · 这是改写。“立在后面”这条线索消失了。二郎仍有可能发现别的破绽。');
const witness=[Z('见旗竿立在后面'),T('He saw a flagpole standing behind the temple.','他看见旗竿立在庙后。'),T('The bird I chased is gone. I’ve seen temples before, but never a pole back there. It must be that monkey!','我追的鸟不见了。我也见过庙，却没见过把旗竿竖在后面的。是那猴子了！')];
const rewrite=[Z('旗竿立在庙前。'),T('Rewrite · The pole stands in front.','改写后，旗竿挪到了庙前。'),T('The bird is gone. I see a small temple. The pole in front gives me no reason to laugh yet.','鸟不见了。眼前只有一座小庙。光看门前这根旗竿，我还笑不出来。')];
const rewriteNarrator=[Z('他把旗竿挪到了庙前。'),T('Rewrite · He moved the pole to the front.','这是改写。悟空把旗竿挪到了门前。'),T('The pole now looks less suspicious. In the original, the pole stands behind the temple, where Wukong’s tail was before the change.','旗竿看起来没那么可疑了。原文把旗竿竖在庙后，正好是尾巴原来所在的方向。')];
const artLabels=[T('Move the pole to the front','把庙后的旗竿移到庙前'),T('Return the pole behind the temple','把庙前的旗竿移回庙后')];
const mappings=[T('Mouth → Entrance','嘴巴 → 庙门'),T('Teeth → Door panels','牙齿 → 门扇'),
  T('Tongue → Statue','舌头 → 菩萨像'),T('Eyes → Window lattices','眼睛 → 窗棂'),
  T('Tail → Flagpole behind the roof','尾巴 → 庙后的旗竿')];
const positions=[T('Flagpole behind the roof','旗竿立在庙后'),T('Rewrite · Flagpole by the steps','改写 · 旗竿立在门前台阶旁')];
const build=T('Replay change','重演变庙'), stop=T('Stop','停止');
const follow=T('Watch the rings. Each body part finds a place in the temple. Tap the painting to try a new position for the pole.','跟着金圈，看身体各处变成了什么。点画面，还能给旗竿换个位置。');
let part=4,front=0,only=0,showTimer,showing=false,templeVisible=true,visited=false;
function drawTemple(){
  select('templeLens',only);select('place',front);select('parts',part);
  $('parts').hidden=!!only;
  $('tailTitle').hidden=!!only;
  $('narration').hidden=!!only;
  $('witnessTitle').hidden=!only;
  $('build').hidden=!!only;
  put('build',showing?stop:build);
  $('templeText').setAttribute('aria-live',showing?'off':'polite');
  put('mapping',only||front&&part===4?positions[front]:mappings[part]);
  const [line,gloss,why]=front&&part===4?(only?rewrite:rewriteNarrator):only?witness:parts[part].slice(1);
  put('templeLine',line);put('templeGloss',gloss);put('templeReason',why);
  put('siteNote',showing?follow:front?frontNote:back);
  $('movePole').setAttribute('aria-label',L(artLabels[front]));
  mural.temple(part,front);
}
function halt(){clearTimeout(showTimer);showing=false;visited=true}
function scheduleTemple(){
  clearTimeout(showTimer);
  if(!showing||!templeVisible||document.hidden)return;
  showTimer=setTimeout(()=>{
    if(++part===4)halt();
    drawTemple();scheduleTemple();
  },3400);
}
function tour(){
  visited=showing=true;
  front=part=0;
  drawTemple();scheduleTemple();
}
if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{
  templeVisible=entry.isIntersecting&&entry.intersectionRatio>=.25;
  if(templeVisible&&!visited&&!motion.matches)tour();
  else scheduleTemple();
},{threshold:.25}).observe($('movePole'));
group('parts',i=>{halt();part=i;drawTemple()},parts);
group('place',i=>{halt();part=4;front=i;drawTemple()});
$('movePole').onclick=()=>buttons('place')[1-front].click();
group('templeLens',i=>{halt();part=4;only=i;drawTemple()});
$('templeReset').onclick=()=>{halt();front=only=0;part=4;drawTemple()};
$('build').onclick=()=>{if(showing){halt();drawTemple()}else tour()};
const pages=[
 [Z('那大圣变鱼儿，顺水正游，忽见一只飞禽，似青鹞，毛片不青；似鹭鸶，顶上无缨；似老鹳，腿又不红：“想是二郎变化了等我哩！……”急转头，打个花就走。'),
  T('The Great Sage swam downstream as a fish. Suddenly he spotted a bird. Like a hawk, but its feathers weren’t blue-gray. Like an egret, but no plumes on its head. Like a stork, but its legs weren’t red either. “I bet that’s Erlang in disguise, lying in wait!” He spun around, made a splash and fled.','悟空变成鱼，顺流而下。忽见一只鸟，像青鹞，羽毛却不青。像鹭鸶，头上却没有长羽。像老鹳，腿又不红。他猜是二郎变了来等他，赶紧掉头，打了个水花就游走了。'),
  T('似 (sì) means “resembles.” 缨 (yīng) means a crest here. Give “like an egret” one beat. Stress “no plumes” on the next. 打个花 pictures a splash as a flower. The short phrases move quickly through the turn, the splash and the escape.','似（sì），像。青鹞（yào）、鹭鸶（lù sī）、鹳（guàn）都是鸟。缨（yīng）指头顶的长羽。“似鹭鸶”读一拍，下一拍重读“无缨”。“打个花”指激起水花。几个短语接连写出掉头、打水花和游走，读起来很快。'),/似|不青|无缨|不红|急转头|打个花|就走/g],
 [Z('二郎看见道：“打花的鱼儿，似鲤鱼，尾巴不红；似鳜鱼，花鳞不见；似黑鱼，头上无星；似鲂鱼，鳃上无针。他怎么见了我就回去了？必然是那猴变的。”'),
  T('Erlang said, “That fish made a splash. It looks like a carp, but its tail isn’t red. Like a mandarin fish, but I see no patterned scales. Like a snakehead, but no spots on its head. Like a bream, but no spines on its gills. Why did it turn back the moment it saw me? It must be that monkey in disguise.”','二郎说，那条打水花的鱼像鲤鱼，尾巴却不红。像鳜鱼，却不见花鳞。像黑鱼，头上却没有斑点。像鲂鱼，鳃上却没有针状的刺。怎么一见我就往回游？一定是那猴子变的。'),
  T('星 means little spots here. 就 shows that the fish turned as soon as it saw Erlang. The traits belong to Erlang’s reasoning. Real fish can vary.','鳜（guì）、鲂（fáng）都是鱼名。星，指斑点。“就”说明鱼刚看见二郎，马上掉了头。这些特征是二郎判断的依据。现实中的鱼也有差异。'),/似|不红|不见|无星|无针|见了我就回去了|必然/g],
 [Z('那大圣趁着机会，滚下山崖，伏在那里又变，变一座土地庙儿：大张着口，似个庙门；牙齿变做门扇，舌头变做菩萨，眼睛变做窗棂。只有尾巴不好收拾，竖在后面，变做一根旗竿。真君赶到崖下，不见打倒的鸨鸟，只有一间小庙；急睁凤眼，仔细看之，见旗竿立在后面，笑道：“是这猢狲了！他今又在那里哄我。我也曾见庙宇，更不曾见一个旗竿竖在后面的。……”'),
  T('Seizing his chance, the Great Sage rolled down the cliff and crouched low. He became a little shrine to the local earth god. His open mouth made the entrance. His teeth became doors, his tongue a sacred statue, his eyes window lattices. Only his tail gave him trouble. He stuck it up behind him as a flagpole. Erlang arrived. No sign of the bustard he had knocked down. Just a little temple. He opened his eyes wide and looked closely. He saw the pole behind it and laughed. “That monkey! He’s trying to fool me again. I’ve seen temples, but never one with a flagpole out back.”','悟空趁机滚下山崖，趴下变成土地庙。嘴像庙门，牙齿变成门扇。舌头变成菩萨像，眼睛变成窗格。尾巴难办，只好竖在后面当旗竿。二郎赶到，没见刚才打倒的鸟，只见一间小庙。他睁大眼睛细看，见旗竿立在庙后，笑了。他认定是猴子在骗他，因为从没见过庙后立旗竿。'),
  T('伏 means to crouch low. A bustard is a large bird. 猢狲 is an old word for a monkey. “Only” appears twice. First there’s just the tail left to change. Then Erlang sees only a temple.','伏，趴下。鸨（bǎo），一种大鸟。窗棂（líng），窗格。猢狲（hú sūn），猴子。“只有”出现两次，先写多出一条尾巴，再写眼前只剩一座庙。'),/滚|伏|只有|竖|立|仔细看之|笑道/g]
];
let page=0,mark=true,reading=0;
function showPage(){
  select('chapters',page);
  const [original,translation,word,re]=pages[page];
  $('source').innerHTML=mark?original.replace(re,word=>/^(不|无)/.test(word)?
    '<mark class="counter">'+word+'</mark>':'<mark>'+word+'</mark>'):original;
  $('ink').setAttribute('aria-pressed',mark);
  put('translation',translation);put('word',word);
}
const hear=T('Hear Chinese','听选段'),listening=T('Reading…','朗读中……');
function endReading(){reading++;put('listen',hear);$('stop').disabled=true}
function silence(){endReading();Lab.stopSpeech();$('silent').hidden=true}
group('chapters',i=>{silence();page=i;showPage()});
$('ink').onclick=()=>{mark=!mark;showPage()};
$('stop').onclick=silence;
$('listen').onclick=()=>{
  silence();
  const token=reading, clips=Lab.paragraphClips(pages[page][0],'zh').slice();
  put('listen',listening);$('stop').disabled=false;
  const speak=ok=>{
    if(token!==reading)return;
    if(!ok||!clips.length){endReading();$('silent').hidden=!!ok;return}
    const result=Lab.speak(clips.shift(),{lang:'zh',onend:speak});
    if(!result)speak(false);
    else Lab.whenSpoken().then(()=>{
      if(token===reading&&!Lab.speaking()){
        endReading();
        if(!window.speechSynthesis)$('silent').hidden=false;
      }
    });
  };
  speak(true);
};
const alt=T('Two slender white plumes hang behind a little egret’s head.','白鹭脑后垂下两根细长的白羽。');
const zoomLabel=T('Magnify head plumes','放大头顶的长羽');
$('zoom').onclick=()=>{$('zoom').setAttribute('aria-pressed',$('zoom').getAttribute('aria-pressed')!=='true')};
$('egret').onerror=()=>{$('zoom').hidden=$('photoHint').hidden=true;$('photoFallback').hidden=false};
if($('egret').complete&&!$('egret').naturalWidth)$('egret').onerror();
const notes=[
 T('The fish looks like a carp. Erlang checks its tail and sees it isn’t red.','鱼的样子像鲤鱼。二郎细看尾巴，发现它不是红的。'),
 T('“In sight” limits the claim to what Erlang can see. A pattern might be hard to spot.','“不见”只说眼前没看见。也许花纹很难看清。'),
 T('The word “stars” makes us picture the tiny spots Erlang expects.','一个“星”字，让人想见二郎在找怎样的小斑点。'),
 T('The fourth guess takes us to a tiny detail on the gills. The search slows down.','第四次细看到鱼鳃上的小刺。读到这里，寻找的节奏慢了下来。')
];
const retell=[
 T('I thought I saw a carp. But its tail wasn’t red.','我还当是条鲤鱼，可尾巴不红。'),
 T('It looked like a mandarin fish. I couldn’t see any patterned scales.','看着像条鳜鱼，我却没瞧见花鳞。'),
 T('It looked like a snakehead. Where were the spots on its head?','倒像是条黑鱼，头上的星点呢？'),
 T('A bream, perhaps? I saw no little spines on the gills.','莫非是条鲂鱼？鳃上也不见针呀。')
];
const actions=[
 [T('Spin','急转头'),Z('急转头'),T('急 gives the turn its speed. The fish turns before Erlang gives chase.','“急”写掉头之快。二郎还没追上来，鱼就掉头了。'),T('It spun around so fast! I suspect that monkey recognized me.','它掉头好快！我猜那猴子认出我了。')],
 [T('Splash','打个花'),Z('打个花就走'),T('The fish makes a splash as it swims away. Erlang picks up that very word when he speaks.','鱼游走时溅起了水花。二郎一开口就接着说“打花的鱼儿”。'),T('One splash and off it went. I suspect that monkey was trying to slip away.','水花一闪，它就跑了。我猜那猴子想溜。')],
 [T('See and flee','见了就回'),Z('见了我就回去了'),T('就 connects the turn to seeing Erlang. To him it looks like recognition.','“就”把看见二郎和掉头连起来。在二郎看来，这像是认出了他。'),T('The moment it saw me, back it went. I suspect it was that monkey in disguise.','它一见我就往回游。我猜是那猴子变的。')]
];
const showExample=T('Show example','显示示例'),hideExample=T('Hide example','隐藏示例');
let pick=0,move=0,example=true;
const annotations={looks:[],moves:[]};
$('appearance').oninput=e=>annotations.looks[pick]=e.target.value;
$('movement').oninput=e=>annotations.moves[move]=e.target.value;
function compose(){
  $('appearance').value=annotations.looks[pick]||'';
  $('movement').value=annotations.moves[move]||'';
  select('looks',pick);select('moves',move);
  put('looksQuote',frames[5+pick][0]);put('looksNote',notes[pick]);
  put('movesQuote',actions[move][1]);put('movesNote',actions[move][2]);
  $('model').setAttribute('aria-expanded',example);$('sample').hidden=!example;
  put('model',example?hideExample:showExample);
  put('tellA',retell[pick]);put('tellB',actions[move][3]);
}
group('looks',i=>{pick=i;compose()},names);
group('moves',i=>{move=i;compose()},actions);
$('model').onclick=()=>{example=!example;compose()};
$('clear').onclick=()=>{pick=move=0;example=true;compose()};
const quiz=[
 [T('Which sequence follows Wukong through these scenes?','哪一组按先后顺序写出了悟空的变化？'),
  T('Fish → water snake → bustard → temple','鱼儿 → 水蛇 → 花鸨 → 土地庙'),T('Fish → bustard → temple → water snake','鱼儿 → 花鸨 → 土地庙 → 水蛇'),T('Fishing bird → fish → temple → bustard','鱼鹰 → 鱼儿 → 土地庙 → 花鸨'),
  T('Wukong leaves the water as a snake. He becomes a bustard before rolling down the cliff.','悟空出水变成水蛇，接着变花鸨。滚下山崖后，才变土地庙。')],
 [T('Who notices that the bird has no head plumes?','谁看出了飞禽“顶上无缨”？'),
  T('Wukong in fish form','变成鱼的悟空'),T('Erlang in bird form','变成鱼鹰的二郎'),T('Erlang at the temple','庙前的二郎'),
  T('The swimmer looks up first. Later, the bird looks down at the swimmer.','先是鱼看鸟。等鱼掉头，才写鸟看鱼。')],
 [T('How does each repeated 似 work in the fish list?','写鱼儿时，反复用“似”有什么作用？'),
  T('It starts a guess that the next detail weakens.','先提出一种猜想，后半句又动摇它。'),T('It confirms the fish’s exact name.','确定了鱼的种类。'),T('It marks a new transformation each time.','每次都表示又变了一次身。'),
  T('Each “looks like” raises a possibility. Each “no” or “can’t see” takes it away.','每个“似”都引出一种可能。“不红”“不见”“无星”“无针”又一一否定。')],
 [T('Which detail describes missing evidence about appearance?','哪一句写的是外形上缺少的特征？'),
  T('No patterned scales in sight','花鳞不见'),T('He turned his head quickly','急转头'),T('He made a splash and fled','打个花就走'),
  T('Erlang expected markings and saw none. Turning and splashing are actions.','二郎期待看见花纹，却没看见。转头、打花写的都是动作。')],
 [T('Why does Erlang return to the turn after four comparisons?','比了四次，二郎为什么又想到掉头？'),
  T('Its timing suggests the fish recognized him.','鱼一见他就掉头，像是认出了他。'),T('The splash makes the tail turn red.','水花让鱼尾变红了。'),T('He hears what Wukong is thinking.','他听到了悟空的心声。'),
  T('“The moment it saw me” shows how quickly the fish turned. Erlang takes that as a sign the fish may have recognized him.','“见了我就”说明鱼一看见二郎就掉头。二郎据此推断，鱼可能认得他。')],
 [T('Which line fits Erlang’s view as he arrives below the cliff?','哪句话符合二郎刚到崖下时的视角？'),
  T('I saw a pole standing behind a small temple.','我见小庙后面立着一根旗竿。'),T('I watched him turn his teeth into doors.','我亲眼见他把牙齿变成门扇。'),T('I heard him wondering where to hide his tail.','我听见他盘算把尾巴藏在哪儿。'),
  T('Readers follow the transformation. Erlang arrives in time to see only the result.','叙述者让读者看着悟空变身。二郎赶到时，只看见变化后的样子。')],
 [T('Move the pole in front. Which clue disappears?','把旗竿挪到庙前，哪条线索就没了？'),
  T('The pole stands somewhere Erlang finds strange.','旗竿立在二郎觉得反常的后方。'),T('The bird he chased has vanished.','他追的鸨鸟不见了。'),T('A small temple stands below the cliff.','崖下有一座小庙。'),
  T('The rewrite changes one position. It cannot tell us whether the disguise would succeed.','改写只变了位置。悟空能不能骗过二郎，还不能断定。')],
 [T('Why save the tail until the end of the transformation?','为什么把尾巴留到最后写？'),
  T('A run of easy changes makes the last problem funny.','前面变得顺，最后的为难才好笑。'),T('It makes readers forget that Erlang is near.','让读者忘记二郎就在附近。'),T('It shows that the tail changes first.','说明尾巴最先变。'),
  T('The first four body parts fit the disguise. “Only” introduces the tail Wukong can’t hide. When Erlang arrives, the flagpole gives Wukong away.','前四处都顺利变成了庙的一部分。“只有”引出不好安放的尾巴。二郎赶到后，从旗竿的位置认出了悟空。')]
].map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),quiz,{count:quiz.length});
$('quiz').querySelector('.feedback').setAttribute('role','status');
$('quiz').addEventListener('click',e=>{
  const b=e.target.closest('.opt,.qnext');
  if(!b)return;
  const target=$('quiz').querySelector(b.matches('.opt')?'.explain':'.qtext');
  target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',behavior:'instant'});
});
for(const q of quiz)T(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh);
for(const t of [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again])T(t.en,t.zh);
Lab.readAll(()=>Array.from(pool.values()).flatMap(([s,lang])=>
  Lab.paragraphClips(s,lang).map(clip=>[clip,lang])));
Lab.readAll(()=>pages.flatMap(([original])=>Lab.paragraphClips(original,'zh').map(clip=>
  [clip,'zh',{style:'prose',work:'小圣施威降大圣'}])));
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain].flatMap(t=>[[t.en,'en'],[t.zh,'zh']])));
}
// Add the novel's uncommon readings to the same toggle as the shared ruby.
const readings={'降大圣':'xiáng dà shèng','青鹞':'qīng yào','鹭鸶':'lù sī','鹳':'guàn','缨':'yīng','鳜鱼':'guì yú','鲂鱼':'fáng yú','窗棂':'chuāng líng','花鸨':'huā bǎo','猢狲':'hú sūn','旗竿':'qí gān'};
const pattern=new RegExp(Object.keys(readings).join('|'),'g');
function glossRare(){
  if(Lab.lang!=='zh'||!document.querySelector('.lab-py[aria-pressed="true"]'))return;
  for(const host of document.querySelectorAll('blockquote,header .folio')){
    const walk=document.createTreeWalker(host,NodeFilter.SHOW_TEXT);
    const targets=[];
    while(walk.nextNode())if(!walk.currentNode.parentElement.closest('ruby')&&walk.currentNode.data.match(pattern))targets.push(walk.currentNode);
    const seen=new Set();
    for(const node of targets){
      const fragment=document.createDocumentFragment();
      let used=0;
      for(const match of node.data.matchAll(pattern)){
        const word=match[0];if(seen.has(word))continue;
        seen.add(word);
        const ruby=document.createElement('ruby'),rt=document.createElement('rt');
        ruby.className='lpy';rt.textContent=readings[word];ruby.append(word,rt);
        fragment.append(node.data.slice(used,match.index),ruby);
        used=match.index+word.length;
      }
      if(used){fragment.append(node.data.slice(used));node.replaceWith(fragment)}
    }
  }
}
let pyFrame;
const scheduleGloss=()=>{if(!pyFrame)pyFrame=requestAnimationFrame(()=>{pyFrame=0;glossRare()})};
const pyChanges=new MutationObserver(scheduleGloss);
Lab.ready(()=>{
  pyChanges.observe(document.querySelector('.lab-nav'),{subtree:true,childList:true,attributes:true,attributeFilter:['aria-pressed']});
  for(const host of document.querySelectorAll('blockquote'))pyChanges.observe(host,{childList:true,subtree:true});
  scheduleGloss();
});
Lab.onLang(()=>{
  if(!Lab.topic)document.title=L({en:'How Does Erlang Recognize Sun Wukong?',zh:'小圣施威降大圣'})+' · '+L(Lab.UI.home);
  label('species',names);label('parts',parts.map(p=>p[0]));
  label('looks',names);label('moves',actions.map(a=>a[0]));
  endReading();
  seek(Math.max(frame,0),running,frame<0);drawTemple();showPage();compose();
  $('egret').alt=L(alt);$('zoom').setAttribute('aria-label',L(zoomLabel));
  document.querySelector('.lab-footer p').textContent=L(standard);
});
})();
