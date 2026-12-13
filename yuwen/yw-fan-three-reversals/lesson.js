(() => {
'use strict';
const $ = id => document.getElementById(id);
const L = Lab.L;
const pool = [];
function T(en,zh) {
  pool.push([en,'en'],[zh,'zh']);
  return {en,zh};
}
const chinese = s => {pool.push([s,'zh']); return s};
for(const el of document.querySelectorAll('[data-zh]')) T(el.textContent.trim(),el.dataset.zh);
for(const el of document.querySelectorAll('[data-nav]')) T(el.dataset.nav,el.dataset.navZh);
T($('draft').placeholder,$('draft').dataset.zhPlaceholder);
for(const el of document.querySelectorAll('blockquote[lang="zh-CN"]')) chinese(el.textContent);
for(const el of document.querySelectorAll('.credit span,.credit a:not([data-zh])')) T(el.textContent,el.textContent);
const noShadow=T('None yet','尚未换手'), away=T('At the feast','赴宴中');
const stepLabel=T('Next scene','下一幕'), replayLabel=T('Replay the shadow play','重播扇影戏');
const names = [T('Princess','公主'),T('Wukong','悟空'),T('Bull King','牛魔王'),T('Bajie','八戒')];
const realNames = [T('Princess Iron Fan','铁扇公主'),T('Sun Wukong','孙悟空'),T('Bull King','牛魔王')];
const pause=T('Pause','暂停'), start=T('Play','播放'), end=T('Replay','重播');
const alignment = T('Chinese language arts · Grade 7, volume 1 · Whole-book reading · Georgia 7.T.T.1','统编语文七年级上册 · 整本书阅读《西游记》 · 佐治亚州 7.T.T.1');
const photo=T('Pale red ridges and steep gullies rise above the flat ground near Turpan.','吐鲁番附近，浅红色山脊耸立在平地上，陡峭的沟壑清晰可见。');
// owner and from are indexes of actual holders. Only a character's view uses a mask.
const story=[
  {owner:0,fake:true,
   title:T('A fan at last','终于借到了'),
   event:T('The princess blows Wukong away. He returns and forces her to lend him a fan. An elder says it’s the right one.','铁扇公主一扇把悟空扇飞了。悟空又回来，逼她借出一把扇子。庄上的老人看了，连说“正是”。'),
   reader:T('Look back from the fire test. The crossed fan is a decoy. The princess still holds the real one.','从试扇的结果往回看。打叉的是假扇，真扇还在公主手里。'),
   belief:T('Wukong trusts the elder’s word. He thinks the pilgrims can cross as soon as he waves it.','悟空听老人说“正是”，以为扇灭了火就能过山。')},
  {owner:0,fake:true,weather:'flare',
   title:T('The flames leap higher','火越扇越旺'),
   event:T('With every sweep the flames climb. The travelers retreat. The local earth god confirms the trick.','悟空越扇，火越旺。师徒只好退回去。土地神点破了假扇的把戏。'),
   reader:T('The elder sounded certain. The flames prove him wrong. What looked like success was a trick.','试扇的结果推翻了老人的判断。这是第一次看似成功，实际却落了空。'),
   belief:T('Wukong now doubts the fan. After the earth god speaks, he asks how to get the real one.','悟空这才怀疑扇子有假。听了土地神的话，他忙问怎样才能借到真扇。')},
  {owner:1,from:0,actor:1,mask:2,small:true,
   title:T('Wukong poses as the Bull King','悟空扮成牛魔王'),
   event:T('The Bull King goes to a feast. Wukong takes his mount and disguises himself as the king. The princess hands him a tiny fan.','牛魔王赴宴去了。悟空偷走坐骑，变成牛魔王的模样。公主递出一把小小的扇子。'),
   reader:T('The princess gives the real fan to Wukong. The reader saw him plan the disguise.','读者早就看见悟空打的主意。公主交出真扇，接扇的却是悟空。'),
   belief:T('The princess recognizes the man and the animal he rides. She trusts him with the treasure.','公主看见丈夫的模样，连坐骑也对得上。她以为宝贝交给丈夫很稳妥。')},
  {owner:1,from:0,
   title:T('Too big to hide','扇子大得藏不住'),
   event:T('Wukong makes the fan grow. He cannot shrink it again. He heads back carrying it on his shoulder.','悟空把扇子变大了，却不会变小。他只好把扇子扛在肩上，往回走。'),
   reader:T('Chapter 60 ends with the real Bull King chasing Wukong. Readers know he is coming before Wukong does.','第六十回末，真牛魔王追了上来。读者知道牛魔王正在追，悟空还没察觉。'),
   belief:T('Wukong sees the red threads and glow. He feels sure this time he has the treasure.','悟空看见了红丝和祥光。这一回，他确信自己拿到了宝贝。')},
  {owner:1,from:0,actor:2,mask:3,
   title:T('A familiar greeting','一声熟悉的“师兄”'),
   event:T('The Bull King spots the fan. He takes the shape of Bajie, Wukong’s fellow pilgrim, and calls out.','牛魔王看见了扇子。他变成悟空的师弟猪八戒，开口就喊“师兄”。'),
   reader:T('The narrator shows the transformation before the greeting. We know who is coming. That creates suspense as we wait for Wukong to notice.','叙述者先写变身，再写招呼。读者知道来人是谁，急着看悟空能否识破。这就有了悬念。'),
   belief:T('Wukong thinks Bajie has come to meet him. Delighted with his success, he hardly looks twice.','悟空以为八戒来接他。他正得意，没有细察。')},
  {owner:2,from:1,actor:2,mask:3,
   title:T('An offer to help','主动帮忙的“八戒”'),
   event:T('“Bajie” offers to carry the huge fan. Wukong hands him the real thing.','“八戒”要帮忙拿扇。悟空顺手把真扇递了过去。'),
   reader:T('The trick has changed direction. The Bull King now holds the same fan Wukong took from the princess.','同一招反过来用了。悟空刚从公主那里骗来的真扇，又到了牛魔王手里。'),
   belief:T('For this instant, Wukong thinks his friend is carrying the fan. He has mistaken a face for proof.','递扇这一刻，悟空以为是师弟帮忙。他只凭一张熟脸就认定了来人。')},
  {owner:2,from:1,small:true,
   title:T('The Bull King reveals himself','现出原形'),
   event:T('The Bull King shrinks the fan to the size of an apricot leaf. He shows his true face.','牛魔王把扇子收得像杏叶一样小，现出了原形。'),
   reader:T('The Bull King shrinks the fan and shows his true form. Only then does Wukong realize who took it.','牛魔王把扇子收小，现出原形。悟空这才知道自己把真扇交给了谁。'),
   belief:T('Wukong realizes his mistake. When the real Bajie arrives later, Wukong tells him what happened.','悟空懊悔自己大意。真八戒赶来时，悟空说起了受骗的经过。')},
  {owner:0,from:2,
   title:T('Back with the princess','真扇又在公主手里'),
   event:T('Bajie and other allies help defeat the Bull King. He says his wife has the fan.','八戒等人助悟空降伏牛魔王。牛魔王说，扇子在妻子那里。'),
   reader:T('We already saw the handover. Back in his cave, the Bull King spat out the fan and gave it to his wife. Now his own words confirm where it is.','读者早已看到换手的一刻：牛魔王逃回芭蕉洞，从口中吐出扇子，递给了罗刹女。现在他亲口说出了扇子的去向。'),
   belief:T('Wukong now has a reason to wait for the princess. She brings the treasure out herself.','悟空有了等公主出来的理由。果然，公主亲自捧出了宝扇。')},
  {owner:1,from:0,weather:'rain',
   title:T('Wukong puts out the fire with the real fan','悟空用真扇灭火'),
   event:T('The princess offers the fan openly. One sweep puts out the fire. A second brings a breeze. A third brings rain.','公主当面献扇。悟空第一扇灭火，第二扇生风，第三扇落雨。'),
   reader:T('Compare chapter 59. The same sweeping motion now has the opposite effect. The change confirms the fan’s power.','对照第五十九回，同是挥扇，结果正相反。这一次，扇子的本领得到了验证。'),
   belief:T('The princess asks for the fan back. She remembers Wukong promised to return it after the fire was out.','公主讨还扇子。她记得悟空答应过，扇灭了火就还。')},
  {owner:0,from:1,small:true,weather:'rain',
   title:T('A promise kept','有借有还'),
   event:T('Wukong fans 49 more times to end the fires for good. Next morning he returns the fan.','悟空又连扇四十九扇，断了火根。第二天早上，他把扇子还给公主。'),
   reader:T('Wukong returns the fan to the princess, and the pilgrims continue west.','悟空把扇子还给公主。师徒继续西行。'),
   belief:T('Wukong wants to keep his word. The princess shrinks the fan and takes it away.','悟空不愿言而无信。公主把扇子收小，带走了。')}
];
// A character sees a face and hears a voice. The strip below the picture tracks the actual object.
const appearances={
  0:T('The princess hands over a fan. An elder takes one look and says it’s the right one.','公主借出扇子。庄上的老人看了一眼，连说“正是”。'),
  2:T('The princess welcomes her “husband” home. She takes a tiny fan from her mouth and hands it over.','公主迎来“丈夫”。她从口中吐出一把小扇，递给了他。'),
  4:T('“Here I am, brother!” A familiar face appears on the road. It looks just like Bajie.','“师兄，我来也！”路上来了个熟人，怎么看都像师弟八戒。'),
  5:T('“Bajie” offers to help. Wukong lets him take the huge fan.','“八戒”说要帮忙拿扇。悟空就把大扇递了过去。')
};
const roles=[T('Wukong’s view','悟空眼中'),T('Princess’s view','公主眼中')];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let index=0, character=false, running=!reduced.matches, timer, inView=true;
const chapterStarts=[0,2,4];
const chapterAt=i=>i<2?0:i<4?1:2;
function tabs(id,active){
  Array.from($(id).children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===active)));
}
function bind(id,fn){
  Array.from($(id).children).forEach((b,i)=>b.onclick=()=>fn(i));
}
function schedule(){
  clearTimeout(timer);
  const going=running && inView && !document.hidden;
  $('show').classList.toggle('paused',!going);
  $('run').textContent=L(running?pause:index===9?end:start);
  if(going) timer=setTimeout(()=>{
    if(index<9) index++;
    if(index===9) running=false;
    paint();
  },index===0?4200:9500);
}
function paint(){
  const s=story[index];
  for(const id of ['sceneInfo','thought','track']) $(id).setAttribute('aria-live',running?'off':'polite');
  FanStage.draw(s,character);
  Array.from($('cast').children).forEach((node,i)=>{
    const hidden=character && s.actor===1 && i===2;
    node.textContent=L(hidden?away:names[character && s.actor===i?s.mask:i]);
    node.classList.toggle('active',i===s.owner);
  });
  $('beat').textContent=L(s.title);
  $('event').textContent=L(character && appearances[index] || s.event);
  $('previous').textContent=L(s.from==null?noShadow:realNames[s.from]);
  $('lens').lastElementChild.textContent=L(roles[+(index===2||index===8)]);
  $('holder').textContent=L(realNames[s.owner]);
  $('thought').textContent=L(character?s.belief:s.reader);
  $('scene').value=index;
  $('count').textContent=(index+1)+' / '+story.length;
  $('scene').setAttribute('aria-valuetext',($('count').textContent+' · '+L(s.title)));
  $('back').disabled=index===0;
  $('nextScene').disabled=index===9;
  $('advance').setAttribute('aria-label',L(index===9?replayLabel:stepLabel));
  tabs('chapters',chapterAt(index));
  tabs('lens',Number(character));
  schedule();
}
function go(i){ index=i; running=false; paint(); }
function restart(play){character=false;index=0;running=play;paint()}
$('run').onclick=()=>{if(index===9)return restart(true);running=!running;paint()};
$('reset').onclick=()=>restart(false);
$('replay').onclick=()=>restart(true);
$('back').onclick=()=>go(index-1);
$('advance').onclick=()=>index===9?restart(true):go(index+1);
$('nextScene').onclick=()=>go(index+1);
// Keep native range controls for touch and keys. Roll back an interrupted scrub.
let scrub=null, cancelledPointer=null;
$('scene').onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  cancelledPointer=null;
  scrub={pointer:e.pointerId,index,running};
  running=false;
  paint();
};
function finishScrub(cancel){
  if(!scrub)return;
  const before=scrub;
  scrub=null;
  if(cancel){
    cancelledPointer=before.pointer;
    if($('scene').hasPointerCapture(before.pointer)) $('scene').releasePointerCapture(before.pointer);
    index=before.index;
    running=before.running;
    paint();
  }
}
$('scene').oninput=e=>{
  // A native thumb can keep sending input after Escape until the button is released.
  if(cancelledPointer!==null){e.target.value=index;return}
  go(Number(e.target.value));
};
$('scene').onkeydown=e=>{if(e.key!=='Escape' && !e.repeat)cancelledPointer=null};
function endPointer(e){
  if(scrub?.pointer===e.pointerId)finishScrub(e.type==='pointercancel');
  if(e.pointerId===cancelledPointer)cancelledPointer=null;
}
window.addEventListener('pointerup',endPointer,true);
window.addEventListener('pointercancel',endPointer,true);
bind('chapters',i=>go(chapterStarts[i]));
bind('lens',i=>{character=Boolean(i);go(index)});
document.addEventListener('visibilitychange',schedule);
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;schedule()}).observe($('advance'));
reduced.addEventListener('change',()=>{if(reduced.matches)go(index)});

const book=[
  ['唐三藏路阻火焰山','一',
   T('The Flaming Mountains block Tang Sanzang’s path. Wukong tries to borrow the fan for the first time.','上句写唐僧受阻，下句写悟空一调。先找他们非借扇不可的原因。'),
   chinese('那山上火光烘烘腾起'),
   T('“Flames surged up the mountainside with a roar.” The last two characters mean “rise up.”','山上的火呼呼地往上蹿。“腾起”写出了火往上蹿的势头。'),
   T('Close reading means slowing down to study a few words. The elder thought he recognized the fan. Then the flames rose. The test tells us more than its appearance.','精读就是放慢速度，抓住关键字句。老人认得扇子的样子，火却“腾起”。试用的结果更能说明真假。'),1],
  ['牛魔王罢战赴华筵','二',
   T('The Bull King breaks off the fight for a banquet. Wukong makes a second attempt. The feast gives him his chance.','“华筵”指丰盛的酒席。牛魔王离开，悟空才有机会冒充他。'),
   chinese('只有一个杏叶儿大小，递与大圣'),
   T('“It was only as big as an apricot leaf. She handed it to the Great Sage.” The Great Sage is Wukong.','扇子只有杏叶那么大。公主把它递给了“大圣”，也就是悟空。'),
   T('“Handed” marks the transfer. The narrator calls him the Great Sage. The princess thinks she sees her husband.','“递”字标出真扇换手的一刻。叙述者称他为“大圣”，公主眼里却是丈夫。'),2],
  ['猪八戒助力败魔王','三',
   T('Bajie helps defeat the Bull King. Wukong makes a third attempt. Watch for a false Bajie before the real one.','上句点出帮手。留心本回先出现假八戒，后来才是真八戒助战。'),
   chinese('遂将扇子递与他'),
   T('“So he handed him the fan.” Here “he” means Wukong. “Him” looks like Bajie.','悟空就把扇子递给了“他”。“遂”是“于是”的意思。“他”看上去像八戒。'),
   T('Look back to the Bull King’s disguise to see who “him” refers to. In chapter 60, the princess hands the fan to Wukong. In this chapter, Wukong hands it to the Bull King.','往前找到牛魔王变身的地方，就知道“他”是牛魔王。第六十回是公主把扇子递给悟空，这一回是悟空把扇子递给牛魔王。'),5]
];
let page=1, big=true;
const chLinks=[59,60,61].map(n=>T('Guoxuemeng · Chapter '+n,'国学梦 · 第'+n+'回原文'));
const sizeBtn=[T('Enlarge the fan','把扇子变大'),T('Show leaf size','看杏叶大小')];
const sizeText=[T('At first the fan fits in the princess’s mouth. Its tiny size makes Wukong suspect another fake.','起初，公主把真扇藏在嘴里。它小得让悟空疑心又是假的。'),
T('Wukong pinches the seventh red thread on the handle. He says a spell. The fan grows to twelve chi, a traditional Chinese unit of length.','悟空捻住扇柄上第七缕红丝，念动口诀。扇子竟长到一丈二尺，也就是十二尺。')];
function leaf(){
  $('leaf').classList.toggle('tiny',!big);
  $('grow').textContent=L(sizeBtn[+big]);
  $('sizeNote').textContent=L(sizeText[+big]);
}
$('grow').onclick=()=>{big=!big;leaf()};
const listening=T('Reading the Chinese line…','正在朗读原句……');
const silent=T('No sound? Follow the highlighted line below.','没听到声音？可以跟读下方标出的原句。');
let speechId=0;
function passage(){
  speechId++;
  $('listenState').textContent='';
  const p=book[page];
  tabs('headings',page);
  $('excerptTitle').textContent=L(labels[page]);
  $('original').textContent=p[3];
  $('gloss').textContent=L(p[4]);
  $('reading').textContent=L(p[5]);
  $('chapterLink').textContent=L(chLinks[page]);
  $('chapterLink').href='https://www.guoxuemeng.com/guoxue/'+(9127+page)+'.html';
}
book.forEach(b=>chinese(b[0]+' 孙行者'+b[1]+'调芭蕉扇'));
const labels=book.map((b,i)=>T('Chapter '+(59+i),'第'+(59+i)+'回'));
function headings(){
  $('headings').innerHTML=book.map(([first,num,translation],i)=>
    `<button><small>${L(labels[i])}</small><b lang="zh-CN">${first}<br> <span>孙行者<em>${num}</em>调芭蕉扇</span></b><span>${L(translation)}</span></button>`).join('');
  bind('headings',i=>{Lab.stopSpeech();page=i;passage()});
  passage();
}
$('toPassage').onclick=()=>{
  go(index);
  page=chapterAt(index);
  Lab.stopSpeech();
  passage();
};
$('returnScene').onclick=()=>{character=false;go(book[page][6]);$('advance').focus({preventScroll:true})};
$('hear').onclick=()=>{
  const id=++speechId;
  $('listenState').textContent=L(listening);
  const finish=ok=>{
    if(id===speechId) $('listenState').textContent=ok?'':L(silent);
  };
  Lab.speak(book[page][3],{lang:'zh',onend:finish});
  setTimeout(()=>{if($('listenState').textContent===L(listening))finish(false)},9000);
};
// The slips are always in the same order. No placement is committed until pointerup.
const clues=[
  [T('Flames leap up','火光腾起'),chinese('火光烘烘腾起'),T('Test the fan','试扇辨真假'),
   T('Chapter 59 · The flames rise. The elder’s recognition is no guarantee.','第五十九回 · 火往上蹿，老人认得样子也靠不住。')],
  [T('Take the Bull King’s shape','变成牛魔王'),chinese('变做牛魔王'),T('Gain the real fan','骗得真扇'),
   T('Chapter 60 · Wukong poses as the Bull King, and the princess believes him.','第六十回 · 悟空扮成牛魔王，公主信以为真。')],
  [T('Offer to carry it','帮忙拿扇'),chinese('可把扇子我拿'),T('Lose the real fan','真扇得而复失'),
   T('Chapter 61 · The offer comes from the disguised Bull King. Wukong lets go.','第六十一回 · 假八戒主动帮忙，悟空便松了手。')]
];
const hints=[
  T('Find the change in the fire after the first sweep.','找一找，第一扇下去，火势怎么变。'),
  T('Look for the face the princess trusts.','找一找，公主认得谁的脸。'),
  T('Look for a friendly offer on the road back.','找一找，回程中谁主动帮忙。')
];
const empty=T('Place here','贴在这里'), choose=T('Choose a slip and find the turning point it describes.','选一张纸条，找出它对应的转折。');
const occupied=T('This spot already has a slip. Tap it to lift the slip, or choose an open spot.','这里已经贴了纸条。点一下取回，或换个空位。');
const selected=T('Now choose a turning point.','再选一个转折处。');
const done=T('★ Three clues in place. Read the two transfers in opposite directions.','★ 三处线索已连好。再看两次递扇，方向正好相反。');
let pick=null, pinned=new Set(), feedback=choose, drag=null;
const order=[2,0,1];
$('slips').innerHTML=$('slots').innerHTML='<button></button>'.repeat(3);
function board(){
  order.forEach((id,i)=>{
    const b=$('slips').children[i];
    b.disabled=pinned.has(id);
    b.setAttribute('aria-pressed',String(pick===id));
    b.innerHTML='<b lang="zh-CN">'+clues[id][1]+'</b><span>'+L(clues[id][0])+'</span>';
    const slot=$('slots').children[id];
    slot.dataset.slot=id;
    slot.classList.toggle('filled',pinned.has(id));
    slot.innerHTML=L(clues[id][2])+'<span>'+(pinned.has(id)?'✓ '+L(clues[id][0]):L(empty))+'</span>';
  });
  $('response').textContent=L(feedback);
  $('finish').hidden=pinned.size!==3;
  $('finish').textContent=L(done);
}
function place(id,source){
  if(pinned.has(id)){
    if(source===null){pinned.delete(id);pick=id;feedback=selected}
    else {pick=source;feedback=occupied}
  } else if(source===null) feedback=choose;
  else if(id===source){pinned.add(id);pick=null;feedback=clues[id][3]}
  else{pick=source;feedback=hints[id]}
  board();
}
bind('slips',i=>{pick=pick===order[i]?null:order[i];feedback=pick===null?choose:selected;board()});
bind('slots',i=>place(i,null===pick||pinned.has(i)?null:pick));
$('clear').onclick=()=>{cancelDrag();pinned.clear();pick=null;feedback=choose;board()};
function cancelDrag(){
  if(!drag)return;
  drag.blockClick();
  drag.copy?.remove();
  drag.over?.classList.remove('over');
  if(drag.b.hasPointerCapture(drag.pointer)) drag.b.releasePointerCapture(drag.pointer);
  drag=null;
}
Array.from($('slips').children).forEach((b,i)=>{
  let swallow=false;
  b.onpointerdown=e=>{
    if(drag||!e.isPrimary||e.button||b.disabled)return;
    swallow=false;
    b.setPointerCapture(e.pointerId);
    drag={b,pointer:e.pointerId,x:e.clientX,y:e.clientY,blockClick:()=>{swallow=true}};
  };
  b.addEventListener('click',e=>{if(swallow && e.detail){e.stopImmediatePropagation();swallow=false}},true);
  b.onpointermove=e=>{
    if(drag?.pointer!==e.pointerId)return;
    if(!drag.copy){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
      swallow=true;
      const copy=document.createElement('span');
      copy.className='drag-copy';
      copy.setAttribute('aria-hidden','true');
      copy.textContent=L(clues[order[i]][0]);
      document.body.appendChild(copy);
      drag.copy=copy;
    }
    drag.copy.style.left=e.clientX+'px';drag.copy.style.top=e.clientY-10+'px';
    drag.over?.classList.remove('over');
    drag.over=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]');
    drag.over?.classList.add('over');
  };
  b.onpointerup=e=>{
    if(drag?.pointer!==e.pointerId)return;
    const dest=drag.copy && document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-slot]');
    const moved=!!drag.copy;
    cancelDrag();
    swallow=moved;
    if(dest)place(Number(dest.dataset.slot),order[i]);
  };
  b.onpointercancel=b.onlostpointercapture=e=>{if(drag?.pointer===e.pointerId)cancelDrag()};
});
function cancelInput(){cancelDrag();finishScrub(true)}
window.addEventListener('keydown',e=>{if(e.key==='Escape')cancelInput()});
window.addEventListener('blur',cancelInput);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelInput()});
const accounts=[
  [T('59 · Blown away, then given a false fan','第五十九回 · 被扇飞，又借到假扇'),
   T('60 · In disguise, Wukong gets the real fan','第六十回 · 悟空变身骗得真扇'),
   T('61 · The fan is lost, recovered and returned','第六十一回 · 失扇，再借，归还')],
  [T('First visit · Blown away','第一次登门 · 被扇飞'),
   T('Second visit · Given a false fan','第二次登门 · 借到假扇'),
   T('Third visit · Poses as the Bull King','第三次登门 · 扮成牛魔王')]
];
let version=0;
function count(){
  tabs('version',version);
  $('counts').innerHTML=accounts[version].map((t,i)=>'<li class="'+(i===version?'false':'')+'">'+L(t)+'</li>').join('');
}
bind('version',i=>{version=i;count()});
const quiz=[
 [T('What can you learn fastest by skimming the three headings?','跳读三个回目，最快能看出什么？'),
  T('One goal ties three chapters together.','同一个目标贯穿三回。'),T('The exact words of the spell','口诀的每一个字'),T('Which fan the elder saw','老人看到的扇子是真是假'),
  T('The repeated traveler and fan mark a single quest. The number changes each time.','“孙行者”和“芭蕉扇”反复出现。序数在变，借扇的目标没变。')],
 [T('What overturns the first impression of success?','哪一处推翻了第一次借扇成功的印象？'),
  T('The fire grows with each sweep.','火越扇越旺。'),T('The elder recognizes the fan.','老人认出了扇子。'),T('The travelers thank the elder.','师徒拜谢老人。'),
  T('The real fan should put out the fire. The test contradicts the earlier reassurance.','真扇应该灭火。试扇的结果与老人的判断矛盾。')],
 [T('At the end of chapter 60, where is the real fan?','第六十回末，真扇在哪里？'),
  T('On Wukong’s shoulder','在悟空肩上'),T('Hidden by the princess','还藏在公主那里'),T('In the real Bajie’s hands','在真八戒手中'),
  T('Wukong has learned to enlarge it. He must carry it because he cannot shrink it.','悟空会把扇子变大，却不会收小，只得扛着走。')],
 [T('Why does the offer to carry the fan create suspense?','为什么一句帮忙拿扇的话让读者紧张？'),
  T('We saw the disguise before Wukong heard the offer.','读者先看见了牛魔王变身。'),T('Wukong has already recognized the Bull King.','悟空早就认出了牛魔王。'),T('Readers still think the fan is fake.','读者仍以为是假扇。'),
  T('Suspense means waiting anxiously for an outcome. We see a danger that Wukong misses.','悬念让人急着知道结果。读者知道危险，悟空却没察觉。')],
 [T('What changes between the two disguises?','两次变身，什么发生了变化？'),
  T('Wukong goes from tricking someone to being tricked.','悟空从骗人变成受骗。'),T('The second handover involves a fake fan.','第二次传递的是仿制品。'),T('Both times the princess is fooled.','两次都是公主受骗。'),
  T('Wukong fools the princess by posing as the Bull King. The Bull King fools Wukong by posing as Bajie.','悟空假扮牛魔王骗过公主。牛魔王假扮八戒骗过悟空。')],
 [T('Which earlier passage explains the princess’s resentment?','回读哪处情节，最能理解公主的怨气？'),
  T('Red Boy becomes Guanyin’s attendant.','红孩儿成了善财童子。'),T('The Bull King goes to a feast.','牛魔王去赴宴。'),T('The pilgrims arrive at the mountain.','师徒走到火焰山。'),
  T('Read chapter 42 beside the mother’s words in 59. She misses her son.','把第四十二回和第五十九回母亲的话放在一起看。她想念儿子，难以释怀。')],
 [T('What shows that Wukong keeps his promise?','哪件事说明悟空守信？'),
  T('He returns the fan the next morning.','他第二天早上还扇。'),T('He shows the elder the first fan.','他把第一把扇子给老人看。'),T('He tries the spell on a mountain.','他在山上试口诀。'),
  T('The fan returns to its owner after the fire is gone. The final transfer completes the loan.','火灭后，真扇回到主人手里。最后一次递扇，照应了开头的“借”。')],
 [T('Why is the false fan second in CCTV’s synopsis?','央视简介为什么把假扇列在第二次？'),
  T('It counts separate visits within chapter 59.','它把第五十九回里的两次登门分开数。'),T('Chapter 60 begins with a false fan test.','第六十回开头才试假扇。'),T('The heading for chapter 59 skips the mountain.','第一个回目没有提到火焰山。'),
  T('Chapter 59 includes both the gust and the false loan. The synopsis counts them separately.','第一段故事里，悟空先被扇飞，回来又借到假扇。简介分成了两次。')]
].map(([q,a,b,c,explain])=>({q,options:[a,b,c],answer:0,explain}));
Lab.quiz($('quiz'),quiz,{count:quiz.length});
$('quiz').addEventListener('click',e=>{
  const b=e.target.closest('.opt,.qnext');if(!b)return;
  const next=b.classList.contains('qnext');
  if(next||!e.detail){
    const focus=$('quiz').querySelector(next?'.qtext':'.explain');
    focus.tabIndex=-1;focus.focus({preventScroll:true});
    focus.scrollIntoView({block:'nearest'});
  }
});
for(const q of quiz)T(Lab.UI.wrong.en+q.options[0].en,Lab.UI.wrong.zh+q.options[0].zh);
for(const t of [Lab.UI.right,Lab.UI.again,Lab.UI.nextQ])T(t.en,t.zh);
// The shared reader strips decorative symbols before matching a clip.
T(done.en.slice(2),done.zh.slice(2));
for(const c of clues)T('✓ '+c[0].en,'✓ '+c[0].zh);
const rows=Array.from(new Map(pool.map(r=>[r[1]+r[0],r])).values());
Lab.readAll(()=>rows);
if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain].flatMap(t=>[[t.en,'en'],[t.zh,'zh']])));
$('mountains').onerror=()=>{$('mountains').hidden=true};
Lab.onLang(()=>{
  cancelInput();
  paint();headings();leaf();board();count();
  $('mountains').alt=L(photo);
  const footer=document.querySelector('.lab-footer p');
  if(footer)footer.textContent=L(alignment);
});
})();
