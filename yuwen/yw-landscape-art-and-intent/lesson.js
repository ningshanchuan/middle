(() => {
'use strict';
const $=id=>document.getElementById(id), L=Lab.L;
const bank=[];
function words(en,zh){const item={en,zh};bank.push(item);return item}
// Leave shared pinyin markup and live regions alone when the text is unchanged.
const rendered=new WeakMap();
function put(id,s){
  const el=$(id), text=L(s);
  if(rendered.get(el)!==text){el.textContent=text;rendered.set(el,text)}
}
const pause=words('Pause','暂停'), play=words('Play','播放');
const playLive=words('Animate','动起来');
const pausedTag=words('Three poses · Paused','三种姿态 · 已暂停');
const pondLabel=words('Ink shrimp pond. Press Enter or Space to make a ripple.','墨虾池。按回车键或空格键点起涟漪。');
const study=[
  {
    tag:words('Three poses · Watch the tails turn','三种姿态 · 看虾尾转动'),
    quote:'不断表现', translation:'Keep drawing the subject.',
    why:words('The word 不断 means “again and again.” Qi kept watching and painting. Li says that each attempt deepened his understanding of shrimp.',
      '“不断”写出了反复练习的过程。齐白石长期观察，又一次次画虾。李可染说，他对虾的认识就这样逐渐深入了。')
  },{
    tag:words('One pose repeated','同一姿态重复三次'),
    quote:'看一眼、画一笔',translation:'One glance, one stroke.',
    why:words('Li repeats 一, meaning “one.” A glance catches one curve of the tail. It misses how the tail unfolds. Li imagines painting without the benefit of long observation.',
      '李可染连用两个“一”字。只看这一眼，看得见虾尾弯着，却看不到它怎样舒展。这是他设想的情形，画家少了长期观察的积累。')
  }
];
const refreshPond=inkPond($('pond'),$('small'),(copied,running)=>{
  const row=study[Number(copied)];
  put('pondTag',!running&&!copied?pausedTag:row.tag);
  put('pondQuote',row.quote);put('pondGloss',row.translation);put('pondWhy',row.why);
  put('play',copied?playLive:running?pause:play);
  $('pond').setAttribute('aria-label',L(pondLabel));
  $('copy').setAttribute('aria-pressed',copied);
  $('observe').setAttribute('aria-pressed',!copied);
});
const names=[words('Qi paints shrimp','齐白石画虾'),words('Qi’s seal','齐白石的印章')];
const locations=[words('In the margin','在页边'),words('Earlier passage','已放入前文'),words('Ending','已放入结尾')];
const empty=[words('Place in the earlier passage','放入前文'),words('Place in the ending','放入结尾')];
const remove=[words('Remove from the earlier passage','从前文取回'),words('Remove from the ending','从结尾取回')];
const notes=[
  [
    words('The paragraph needs a story about getting to know a subject. Look for something the artist did repeatedly.','这一段需要写出画家怎样熟悉对象。留意他反复做的事。'),
    words('Qi drew shrimp again and again. Familiarity helped him catch a quick turn. A landscape painter can do the same by studying a pine over time and watching how its branches grow.','齐白石反复观察、画虾，熟悉了虾转身的神态。山水画家也可以多看几次松树，留意枝干怎样伸展。'),
    words('The seal names methods. It says nothing about how often Qi watched shrimp. We still need a link between time and understanding.','印文说的是手段，没说齐白石看过多少回虾。观察得久，为什么认识会更深？这层意思还缺一个例子。')
  ],[
    words('The ending is about painting methods. Look for a word on one of the pictures that means “methods.”','结尾谈的是画法。找找哪张图签上有一个词，意思就是“方法”。'),
    words('Watching shrimp tells us how Qi came to know them. It leaves open how he chose his marks. We need evidence that he gave thought to technique.','看虾的故事讲清了齐白石怎样认识虾。他又怎样考虑用笔呢？还需要能说明他重视表现手法的材料。'),
    words('Qi’s seal bears the word “methods.” For Li, that word signals care about technique. A painter must plan how viewers will sense the feeling in a landscape.','齐白石的印文里有“手段”二字。李可染据此看出他讲究表现方法。画山水也要琢磨怎么画，才能让观者感受到画中情。')
  ]
];
const status={
  start:words('Try Li’s order. Then swap the examples and listen for what each passage loses.','试试按原文摆放。再互换两例，听听每段少了哪一层意思。'),
  first:words('One picture is in place. Try the other one, too.','已放好一张图签。再试试另一张。'),
  li:words('Li’s order moves from knowing the subject to choosing a method.','原文先谈怎样认识对象，再谈怎样选择表现手法。'),
  swapped:words('The seal comes first and the shrimp paintings last. Both examples are about Qi. The seal shows that technique mattered to him. The shrimp paintings show why long observation helps.','印章在前，画虾在后。两例都与齐白石有关。印章说明他重视表现手法。画虾的例子说明长期观察有什么用。'),
  select:[words('Shrimp selected. Choose the earlier passage or the ending.','已选画虾。请点前文或结尾。'),words('Seal selected. Choose the earlier passage or the ending.','已选印章。请点前文或结尾。')],
  pick:words('Choose a picture first, then tap this passage.','先选一张图签，再点这一段。')
};
const silent=words('Audio unavailable. The explanation is printed above.','暂时无法播放，请读上方的分析。');
let narration=0;
function listen(i){
  const id=++narration;
  const unavailable=()=>{if(id===narration)put('audio'+i,silent)};
  put('audio'+i,'');
  const request=Lab.speak(L(currentNote(i)),{onend:ok=>{if(!ok)unavailable()}});
  if(!request&&!window.speechSynthesis)unavailable();
}
const pieces=[$('shrimp'),$('seal')];
let placed=[-1,-1],selected=-1,drag=null;
const currentNote=i=>notes[i][placed[i]+1];
function desk(message){
  for(const i of [0,1]){
    pieces[i].setAttribute('aria-pressed',selected===i);
    put('where'+i,locations[placed.indexOf(i)+1]);
    const slot=$('slot'+i), item=placed[i];
    if(item<0)delete slot.dataset.item;else slot.dataset.item=item;
    put(slot.id,item<0?empty[i]:names[item]);
    const action=selected!==-1||item<0?empty[i]:remove[i];
    slot.setAttribute('aria-label',[item<0?'':L(names[item]),L(action),selected<0?'':L(names[selected])].filter(Boolean).join(' · '));
    slot.title=L(action);
    put('note'+i,currentNote(i));
  }
  const total=placed.filter(i=>i>=0).length;
  $('desk').classList.toggle('choosing',selected!==-1);
  put('deskStatus',message||(selected>=0?status.select[selected]:total===0?status.start:total===1?status.first:placed[0]===0?status.li:status.swapped));
}
function arrange(next){
  cancel();narration++;Lab.stopSpeech();selected=-1;placed=next;desk();
  for(const i of [0,1])put('audio'+i,'');
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
    for(const id of ['slot0','slot1'])$(id).animate?.([{transform:'translateY(-5px)',opacity:.45},{transform:'translateY(0)',opacity:1}],{duration:280,easing:'ease-out'});
  }
}
function place(item,i){
  const next=placed.slice();
  if(next[1-i]===item)next[1-i]=placed[i];
  next[i]=item;arrange(next);
}
$('original').onclick=()=>arrange([0,1]);
$('swap').onclick=()=>arrange(placed[0]===1||placed[1]===0?[0,1]:[1,0]);
$('resetDesk').onclick=()=>arrange([-1,-1]);
const destination=e=>document.elementFromPoint(e.clientX,e.clientY)?.closest('.leaf');
function edgeScroll(){
  if(!drag?.ghost)return;
  const dy=drag.yNow>innerHeight-64?10:drag.yNow<90?-10:0;
  if(dy)window.scrollBy({top:dy,behavior:'instant'});
  const leaf=destination({clientX:drag.xNow,clientY:drag.yNow});
  for(const el of document.querySelectorAll('.leaf'))el.classList.toggle('over',el===leaf);
  if(dy)drag.frame=requestAnimationFrame(edgeScroll);
}
function cancel(){
  if(!drag)return;
  // A pointerup can still synthesize a click after Escape or blur.
  drag.suppressClick?.();
  cancelAnimationFrame(drag.frame);
  drag.ghost?.remove();
  document.querySelectorAll('.leaf.over').forEach(el=>el.classList.remove('over'));
  drag=null;
}
for(const i of [0,1]){
  const b=pieces[i];
  let moved=false;
  b.onclick=e=>{
    if(e.detail&&moved)return;
    selected=selected===i?-1:i;desk();
  };
  $('slot'+i).onclick=()=>{
    if(selected!==-1)place(selected,i);
    else if(placed[i]!==-1){const next=placed.slice();next[i]=-1;arrange(next)}
    else {desk(status.pick);pieces[placed.includes(0)?1:0].focus()}
  };
  $('leaf'+i).onclick=e=>{
    if(selected!==-1&&!e.target.closest('button,a')&&!window.getSelection()?.toString())place(selected,i);
  };
  $('listen'+i).onclick=()=>listen(i);
  b.onpointerdown=e=>{
    if(drag||e.button!==0||!e.isPrimary)return;
    moved=false;drag={id:e.pointerId,x:e.clientX,y:e.clientY};
    drag.suppressClick=()=>{moved=true};
    b.setPointerCapture(e.pointerId);
  };
  b.onpointermove=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.ghost){
      if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<7)return;
      moved=true;
      const g=drag.ghost=document.createElement('div');
      g.setAttribute('aria-hidden','true');g.className='dragInk';g.textContent=L(names[i]);document.body.append(g);
    }
    drag.ghost.style.left=e.clientX+'px';drag.ghost.style.top=e.clientY+'px';
    drag.xNow=e.clientX;drag.yNow=e.clientY;
    cancelAnimationFrame(drag.frame);drag.frame=requestAnimationFrame(edgeScroll);
  };
  b.onpointerup=e=>{
    if(!drag||drag.id!==e.pointerId)return;
    if(!drag.ghost)drag.suppressClick=null;
    if(drag.ghost){
      const leaf=destination(e);
      if(leaf)place(i,leaf===$('leaf0')?0:1);
    }
    cancel();
  };
  b.onlostpointercapture=b.onpointercancel=e=>{if(drag?.id===e.pointerId)cancel()};
}
window.addEventListener('blur',cancel);
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()});
document.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(drag)cancel();
  else if(selected!==-1){selected=-1;desk()}
});
const views=[
  [words('The little boat sits below layers of peaks. Mist softens their edges.','小船上方，山峰层层叠叠。雾把山的轮廓晕开了。'),
   words('The boat looks small on the wide river. The mountains in the distance are misty, and the scene feels quiet.','小船在宽阔的江面上显得很小，远山还罩着雾，画面给人安静的感觉。')],
  [words('The boat takes up more space. The crop trims the distant view.','船在画面里占的地方多了。远景被裁去了一部分。'),
   words('My eye follows the white trail. I begin to feel the pull of the current.','我顺着白浪望过去，渐渐感到水流的力量。')],
  [words('The mountain peaks leave the frame. White foam fans out behind the boat.','远处的山峰退出了画面。船后的白浪散开，像一把扇子。'),
   words('The white wake takes up much of the picture. It makes the boat look fast.','白浪占了很大一块画面，我觉得船开得很快。')]
];
const alt=[
  words('A roofed boat trails white foam below misty mountains on the Li River.','漓江上一条带篷的船拖着白浪，远山隐入雾中。'),
  words('A closer view of the boat and its wake on the Li River.','镜头拉近，漓江上的船和船尾白浪更加醒目。'),
  words('The boat and its white wake fill the view. The peaks are out of sight.','画面里只见江水、船和船后的白浪，远山已在画外。')
];
function crop(){
  const n=Number($('zoom').value),scale=n/10;
  // The photo and the locator share one centre and inverse scales.
  $('river').style.transform='scale('+scale+')';
  $('cropBox').style.width=$('cropBox').style.height=(100/scale)+'%';
  $('value').value=scale.toFixed(1)+'×';
  $('zoom').setAttribute('aria-valuetext',scale.toFixed(1)+L({en:' times',zh:' 倍'}));
  $('wide').setAttribute('aria-pressed',n===10);$('close').setAttribute('aria-pressed',n===30);
  const index=n===10?0:n<24?1:2,view=views[index];
  $('river').alt=L(alt[index]);
  if($('river').hidden)put('description',alt[index]);
  put('method',view[0]);put('mood',view[1]);
}
$('wide').onclick=()=>{$('zoom').value=10;crop()};
$('close').onclick=()=>{$('zoom').value=30;crop()};
$('zoom').oninput=crop;
function fallback(){
  $('river').hidden=true;$('missing').hidden=false;
  document.querySelector('.framing').classList.add('noPhoto');
  document.querySelector('.overview').hidden=$('cropHint').hidden=true;
  $('zoom').removeAttribute('aria-describedby');crop();
}
$('river').onerror=fallback;
if($('river').complete&&!$('river').naturalWidth)fallback();
const starters=[
  words('Qi learned how a shrimp turns by watching it repeatedly. A landscape painter can also ','齐白石反复观察，才熟悉虾转身的姿态。画山水也要'),
  words('The word “methods” suggests that Qi cared about ','印文中的“手段”一词说明齐白石重视')
];
const drafts={en:['',''],zh:['','']};
for(const i of [0,1]){
  const area=$('draft'+i), group=area.parentElement, starter=group.querySelector('.starter');
  const model=group.querySelector('.model');
  area.oninput=()=>{drafts[Lab.lang][i]=area.value};
  starter.onclick=()=>{
    const phrase=L(starters[i]);
    if(!area.value.startsWith(phrase))area.setRangeText(phrase,0,0,'end');
    area.oninput();area.focus();
  };
  model.onclick=()=>{
    const text=$('model'+i);text.hidden=!text.hidden;
    model.setAttribute('aria-expanded',!text.hidden);
  };
}

const quiz=[
  {q:words('Which idea does Li support with Qi’s repeated sketches?','齐白石反复画虾的例子支持哪个观点？'),
   options:[words('Artists should copy the same outline each day.','画家应当每天照搬同一个轮廓。'),words('Sustained observation deepens understanding.','长期观察有助于深入认识对象。'),words('A painting needs a record of each sketch.','画作要附上每次写生的记录。')],
   answer:1,explain:words('Qi grew familiar with how shrimp move by watching and painting them over time.','齐白石长期观察，又不断画虾，才逐渐熟悉虾的神态。')},
  {q:words('Why does a shrimp belong in an essay about landscapes?','谈山水画，为什么可以举画虾的例子？'),
   options:[words('Both painters need to observe their subjects closely to get to know them.','两位画家都要仔细观察才能熟悉所画的对象。'),words('Shrimp tell us which river the painter visited.','画了虾就知道画家去过哪条江。'),words('Pine branches and shrimp tails need identical strokes.','松枝和虾尾的笔法完全一样。')],
   answer:0,explain:words('Qi Baishi watched shrimp repeatedly, and Jing Hao spent time studying pines. Both examples show why painters need time to observe.','齐白石反复观察虾，荆浩反复观察松树。两例都说明画家要花时间观察。')},
  {q:words('What does Li remove in his imagined “one glance” version?','在只看一眼就画一笔的设想中，李可染拿掉了什么条件？'),
   options:[words('The artist’s chance to see a shrimp at all','看见虾的机会'),words('The use of ink and paper','使用纸墨的条件'),words('Deep familiarity built over time','日积月累形成的深入认识')],
   answer:2,explain:words('This counterfactual asks whether quick copying alone could account for the lively result.','这个反面设想让人思考，光靠眼前一瞥，能否画得如此传神。')},
  {q:words('Which translation keeps the meaning of “还” near the end?','哪种说法保留了末段“还”字的作用？'),
   options:[words('A painting needs mood alone.','只要有意境就够了。'),words('A painting needs mood and also a way to convey it.','有了意境，还得想办法传达出来。'),words('Technique replaces mood.','有了手法就可以舍去意境。')],
   answer:1,explain:words('“Also” keeps both ideas. The painter needs a mood and a way to express it.','“还”表示更进一层。画家既要有意境，也要讲究意匠。')},
  {q:words('Which claim can Qi’s seal support most directly?','从齐白石的印文能最直接地看出什么？'),
   options:[words('Qi valued artistic methods.','齐白石重视表现手法。'),words('Qi watched shrimp every morning.','齐白石每天早晨都看虾。'),words('Qi always began by painting the tail.','齐白石总是先画虾尾。')],
   answer:0,explain:words('Li focuses on the word “methods.” The seal records neither a schedule nor a sequence of strokes.','李可染抓住“手段”二字。印文里没有观察时间，也没有落笔顺序。')},
  {q:words('A painter leaves a broad river blank. One boat feels lonely. Which part is design?','画家给江面留下大片空白，衬出小船的孤单。哪一项属于意匠？'),
   options:[words('The sense of loneliness','孤单的感受'),words('The river’s actual width','江面的实际宽度'),words('The choice to leave the river blank','给江面留白的安排')],
   answer:2,explain:words('Leaving space is a deliberate method. The loneliness we sense in the scene belongs to its mood.','留白是画家的安排，属于意匠。画面透出的孤单，属于意境。')},
  {q:words('If the two examples trade places, what does the earlier claim lose?','如果把印章换到前文画虾的位置，前文缺了什么？'),
   options:[words('A famous painter’s name','一位名画家的名字'),words('An example of learning through repeated observation','通过长期观察加深认识的实例'),words('A second mention of technique','又一次对表现手法的提及')],
   answer:1,explain:words('Qi’s name stays. A reference to methods cannot show how familiarity developed.','齐白石的名字还在。只谈手段，讲不清画家怎样逐渐熟悉对象。')},
  {q:words('A writer watches a street for weeks. Which sentence explains why that could improve a story?','作家连续几周观察一条街。哪句话能说明这对写作有什么帮助？'),
   options:[words('The writer used a small notebook.','作家用的是一本小笔记本。'),words('The street runs past a bakery.','街边有一家面包店。'),words('Returning reveals small changes that can bring a familiar place to life.','多次去看能发现细微变化，把熟悉的街道写活。')],
   answer:2,explain:words('This explains that repeated visits help the writer notice small changes on the street and include them in the story.','这句话说明，多去几次就能留意到街上的小变化，把它们写进故事里。')}
];
const standard=words('Chinese Language Arts · Grade 9, Volume 2, Unit 4 · Georgia 7.T.T.3','统编语文九年级下册第四单元 · 佐治亚州 7.T.T.3');
const chainTitle=words('How Li reasons from the example','画虾一例的推理过程');
Lab.onLang(()=>{
  cancel();narration++;
  for(const i of [0,1])put('audio'+i,'');
  const topic=Lab.topic||Lab.subject?.all?.find(t=>t.id===document.body.dataset.topic);
  const crumb=document.querySelector('.lab-nav .crumb');
  document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  document.querySelector('.lab-lang [data-lang=en]')?.setAttribute('aria-label',L({en:'English',zh:'英语 EN'}));
  crumb?.querySelector('a')?.setAttribute('aria-label',L(Lab.subject));
  if(!Lab.topic&&topic&&crumb){
    const title=crumb.querySelector('.t')||document.createElement('span');
    title.className='t';title.textContent='/ '+L(topic);crumb.append(title);
    document.title=L(topic)+' · '+L(Lab.UI.home);
  }
  const footer=document.querySelector('.lab-footer p');
  if(footer)footer.textContent=L(standard);
  $('chain').setAttribute('aria-label',L(chainTitle));
  for(const i of [0,1])$('draft'+i).value=drafts[Lab.lang][i];
  refreshPond();desk();crop();
});
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const question=$('quiz').querySelector('.qtext');
question.tabIndex=-1;
$('quiz').addEventListener('click',e=>{
  if(e.target.closest('.qnext'))question.focus();
  else if(e.target.closest('.opt'))$('quiz').querySelector('.qnext').focus({preventScroll:true});
});
const feedback=$('quiz').querySelector('.feedback');
feedback.setAttribute('role','status');feedback.classList.add('pline');
const rows=items=>items.flatMap(x=>[[x.en,'en'],[x.zh,'zh']]);
const results=[Lab.UI.right,Lab.UI.again,Lab.UI.nextQ,...quiz.map(q=>{
  const answer=q.options[q.answer];return {en:Lab.UI.wrong.en+answer.en,zh:Lab.UI.wrong.zh+answer.zh};
})];
const staticRows=Array.from(document.querySelectorAll('[data-zh]'),el=>[el.textContent.trim(),el.dataset.zh])
  .flatMap(([en,zh])=>[[en,'en'],[zh,'zh']]);
const bilingual=Array.from(document.querySelectorAll('main [lang]'),el=>[el.textContent.trim(),el.lang]);
const menu=Array.from(document.querySelectorAll('[data-nav]'),el=>[el.dataset.nav,el.dataset.navZh])
  .flatMap(([en,zh])=>[[en,'en'],[zh,'zh']]);
Lab.readAll(()=>[...staticRows,...bilingual,...menu,['ToastyKen','en'],['CC BY 2.0','en'],...rows([...bank,...results]),
  ...study.flatMap(r=>[[r.quote,'zh'],[r.translation,'en']]),
  ...Lab.blockTexts(document.querySelector('main'))].map(([s,l])=>[s.replace(/[✅❌️▶↺]/gu,'').trim(),l]));
if(window.Lab && Lab.collectAll && Lab.registerPool){
  Lab.registerPool(rows(quiz.flatMap(q=>[q.q,...q.options,q.explain])));
}
})();
