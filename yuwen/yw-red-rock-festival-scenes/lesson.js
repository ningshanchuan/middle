(() => {
'use strict';
const $=id=>document.getElementById(id), pool=[];
const T=(en,zh)=>{const p={en,zh};pool.push(p);return p;}, L=p=>Lab.L(p);
const set=(id,p)=>{$(id).textContent=L(p);};
const pressed=(id,on)=>$(id).setAttribute('aria-pressed',String(on));
// Capture static strings before the shared language switch changes their text.
document.querySelectorAll('[data-zh]').forEach(el=>T(el.dataset.en??el.textContent,el.dataset.zh));
const ui={
  stage:T('Schematic courtyard with singers, gifts, couplets and dancers.','联欢示意图：院子中的歌唱、礼品、春联和舞蹈。'),
  pause:T('Ⅱ Pause motion','Ⅱ 暂停动画'), motion:T('▶ Resume motion','▶ 继续动画'),
  play:T('▶ Play sequence','▶ 播放顺序'), stop:T('Ⅱ Pause sequence','Ⅱ 暂停顺序'),
  compare:T('Compare with book','对照书中顺序'), edit:T('Return to my order','返回我的顺序'),
  left:T('Move selected card earlier','将选中卡片前移'), right:T('Move selected card later','将选中卡片后移'),
  pin:T('Pin this view','固定此观察范围'), unpin:T('✓ View pinned · release','✓ 已固定，点此取消'),
  bookView:T('Book comparison · views not saved','书中顺序对照 · 不保存观察范围'),
  strip:T('Gathering scene cards','联欢场景卡片'),
  wide:T('Whole group','群体场面'), close:T('One person','人物细节'), none:T('View not pinned','尚未固定'),
  source:T('Book order is showing. Return to your order to edit it.','正在显示书中顺序。返回自己的顺序后，可继续调整。'),
  original:T('This follows the book’s sequence. Songs begin the gathering; the courtyard acts come later.','当前符合书中顺序。联欢先唱歌，地坝上的节目在后。'),
  changed:T('Your cards now use a different order from the book. Replay to compare the transitions.','当前卡片顺序与书中不同。重播时，留意相邻场景的衔接。'),
  photo:T('Trees and tiled roofs at the Zhazidong historic site in Chongqing, photographed in 2006.','2006年拍摄的重庆渣滓洞旧址，树木环绕着瓦顶建筑。'),
  empty:T('Add a detail and its location in each chapter before downloading.','先为两章各填一条细节，并写明位置，再下载笔记。'),
  saved:T('Note downloaded. Keep the edition and locations with your evidence.','笔记已下载。请保留版本和证据位置。'),
  needEdition:T('Add the publisher and edition so another reader can locate your evidence.','请补上出版社和版次，便于他人查找证据。'),
  needWhy:T('Add your comparison of the two passages.','请补上对两段描写的比较。'),
  historyTitle:T('Historical background has its own evidence','历史背景需要单独的证据'),
  historyText:T('This 2006 photograph records a later view of Zhazidong. It can support observations about buildings. A novel’s dialogue needs a separate historical source before it can count as historical evidence.','这张照片记录的是2006年的旧址。它能支持对建筑的观察。小说对话若要作为史实使用，还须另找历史资料核实。'),
  historyLink:T('Open the dated photo record ↗','查看照片日期与说明 ↗'),
  adaptTitle:T('A stage play selects and rearranges','话剧会选择和改编情节'),
  adaptText:T('A 2025 interview discusses a new Red Crag stage production. Performers make choices about scenes and characters. To cite the novel, check its chapter rather than a stage gesture.','2025年的访谈介绍了新版话剧《红岩》。演出会选择场景，处理人物。引用小说时，应核对小说章节，不能直接把舞台动作当成原文。'),
  adaptLink:T('China Youth Writers · adaptation interview ↗','中国青年作家报 · 改编访谈 ↗'),
  before:T('Chapter 8 · At the teahouse','第八章 · 茶馆遇险'),
  beforeText:T('Xu protects Li Jingyuan’s departure when arrest threatens. Find the meeting and read what Xu does before he is taken away.','抓捕迫近时，许云峰掩护李敬原离开。找到茶馆会面处，读清许云峰被捕前的动作。'),
  beforeWhy:T('Earlier action gives context for the person who later applauds. Keep both chapter locations.','先前的行动帮助我们认识后来鼓掌的人。两处都要注明章节位置。'),
  now:T('Chapter 16 · During the gathering','第十六章 · 联欢之中'),
  nowText:T('Xu raises both hands to clap. The crowd’s applause and his action appear together. Find this passage after the women enter.','许云峰举起双手鼓掌。群体的掌声和他的动作出现在同一场面。可在女室出场后的段落查找。'),
  nowWhy:T('Clapping supports a reading of shared joy. Use more text before claiming a specific private thought.','鼓掌能支持共同喜悦的理解。若要判断某种具体心声，还须更多文字作证。'),
  noteTitle:T('Red Crag · Reading note','《红岩》读书笔记'),
  edition:T('Publisher and edition','出版社和版次'),first:T('Chapter 8 · Detail and location','第八章 · 细节与位置'),
  second:T('Chapter 16 · Detail and location','第十六章 · 细节与位置'),why:T('Comparison and reading order','比较与阅读顺序')
};
const scenes=[
 {title:T('Songs before dawn','天没亮时的歌声'),short:T('Songs','唱歌'),
  wide:T('The women lead the singing. Other cells join in.','女室带头唱歌，各牢房响应。'),
  close:T('Liu Siyang looks out from a cell doorway with hope for the new year.','刘思扬倚在牢门边，怀着对新春的向往远望。'),
  whyWide:T('The response across cells establishes a shared scene.','各牢房的响应，写出共同参与的场面。'),
  whyClose:T('A doorway and a named person give the broad scene a specific place to look.','牢门边的具体人物，让读者在群体中有了观察的落点。')},
 {title:T('Gifts pass between cells','牢房间互赠礼品'),short:T('Gifts','互赠礼品'),
  wide:T('Cards and small handmade gifts pass between companions.','难友们互赠贺年片和手工礼品。'),
  close:T('Before the gathering, Yu Xinjiang presents a small star carved from a toothbrush handle.','联欢前，余新江拿出用牙刷柄刻成的小红星。'),
  whyWide:T('Gift exchange connects people across the cells.','礼品的交换，把不同牢房的人联系起来。'),
  whyClose:T('The material is a concrete clue to limited supplies and careful work.','牙刷柄这个材料细节，说明物资有限，也写出制作的用心。')},
 {title:T('Couplets by the doors','门口贴上春联'),short:T('Couplets','贴春联'),
  wide:T('Different cells display New Year couplets.','各牢房贴出各自的春联。'),
  close:T('Jiang Jie guides the baby’s hand to add a few strokes.','江姐捏着“监狱之花”的小手，写了几笔。'),
  whyWide:T('Repeated doorways let the narrator move from one group to another.','叙述者随门口的春联，依次写到不同牢房。'),
  whyClose:T('This small action brings a child into the shared celebration.','这个小动作，写出孩子也参与了联欢。')},
 {title:T('Performances in the yard','地坝上的节目'),short:T('Yard acts','表演节目'),
  wide:T('Groups perform in the yard. Applause comes from upstairs and downstairs.','各室在地坝上表演，楼上楼下响起掌声。'),
  close:T('Xu Yunfeng raises both hands and claps.','许云峰举起双手，用力鼓掌。'),
  whyWide:T('The audience’s response helps establish the atmosphere.','观众的反应，帮助写出联欢的气氛。'),
  whyClose:T('His action belongs within the group scene. Compare it with his earlier actions.','个人动作嵌在群体场面中。可与他先前的行动对读。')}
];
let order=[0,1,2,3],selected=3,close=false,pins=[null,null,null,null],comparison=false;
let savedView=null,saveMessage=null,stageVisible=true;
let tour=false,timer=null,chapter=16,source='history';
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
let motion=!reduce.matches;
const sequence=()=>comparison?[0,1,2,3]:order;
const isBook=()=>order.every((n,i)=>n===i);
const icons=[
 '<path d="M12 43H70M18 12V43M29 9V43M40 12V43M51 9V43M62 12V43" stroke="#4b6262" stroke-width="4"/><path d="M52 24Q66 14 72 27" fill="none" stroke="#b74f39" stroke-width="3"/>',
 '<path d="M13 20H36V45H13ZM46 16H70V41H46Z" fill="#d0a77d"/><path d="M41 12L44 23L55 23L46 30L49 41L40 34L31 41L34 30L25 23L36 23Z" fill="#ad4439"/>',
 '<path d="M17 8H29V48H17ZM56 8H68V48H56ZM32 6H53V16H32Z" fill="#ab4436"/><path d="M21 19h4m-4 8h4m-4 8h4m35-16h4m-4 8h4m-4 8h4" stroke="#ffe5b1" stroke-width="2"/>',
 '<path d="M16 45L24 24L33 45M44 45L53 24L64 45M23 27L11 20M25 27L36 19M53 27L41 20M55 27L70 18" fill="none" stroke="#3f7973" stroke-width="5" stroke-linecap="round"/><circle cx="25" cy="15" r="6" fill="#bd6550"/><circle cx="54" cy="15" r="6" fill="#bd6550"/>'
];
function stop(){tour=false;clearTimeout(timer);timer=null;}
function syncMotion(){ $('yard').classList.toggle('still',!motion||!stageVisible||document.hidden); }
function schedule(){
  clearTimeout(timer);
  if(!tour||document.hidden)return;
  timer=setTimeout(()=>{
    const seq=sequence(),i=seq.indexOf(selected);
    if(i===seq.length-1){stop();motion=false;render();return;}
    selected=seq[i+1];close=comparison?false:pins[selected]??false;render();schedule();
  },7500);
}
function render(){
  const focused=document.activeElement?.id;
  const seq=sequence(),s=scenes[selected];
  set('moment',s.title);set('detail',close?s.close:s.wide);set('reason',close?s.whyClose:s.whyWide);
  $('index').textContent=Lab.lang==='zh'?`第 ${seq.indexOf(selected)+1} / 4 步`:`Step ${seq.indexOf(selected)+1} / 4`;
  $('pinned').textContent=Lab.lang==='zh'?`已固定 ${pins.filter(x=>x!==null).length} / 4 张`:`${pins.filter(x=>x!==null).length} / 4 views pinned`;
  pressed('wide',!close);pressed('close',close);
  pressed('pin',!comparison&&pins[selected]!==null);set('pin',comparison?ui.bookView:pins[selected]===null?ui.pin:ui.unpin);
  set('motion',motion?ui.pause:ui.motion);set('play',tour?ui.stop:ui.play);
  pressed('play',tour);pressed('motion',motion);
  set('compare',comparison?ui.edit:ui.compare);pressed('compare',comparison);
  set('orderNote',comparison?ui.source:isBook()?ui.original:ui.changed);
  $('stageTitle').textContent=L(ui.stage);$('photo').alt=L(ui.photo);
  $('strip').setAttribute('aria-label',L(ui.strip));
  $('left').setAttribute('aria-label',L(ui.left));$('right').setAttribute('aria-label',L(ui.right));
  $('left').disabled=comparison||seq.indexOf(selected)===0;
  $('right').disabled=comparison||seq.indexOf(selected)===3;
  $('pin').disabled=comparison;
  syncMotion();
  // Move existing card elements; this retains keyboard focus during an edit.
  seq.forEach(n=>{
    const b=$('card'+n),s=scenes[n];
    b.querySelector('strong').textContent=L(s.short);
    b.querySelector('small').textContent=L(pins[n]===null?ui.none:pins[n]?ui.close:ui.wide);
    b.setAttribute('aria-pressed',String(n===selected));
    b.setAttribute('aria-label',L(s.title)+'. '+L(pins[n]===null?ui.none:pins[n]?ui.close:ui.wide));
    b.draggable=!comparison;
    $('strip').appendChild(b);
  });
  RedRockStage.draw(selected,close);
  if(focused?.startsWith('card'))$(focused).focus({preventScroll:true});
}
function choose(n){stop();selected=n;close=comparison?false:pins[n]??false;render();}
function move(to){
  if(comparison)return;
  stop();const from=order.indexOf(selected);
  if(to<0||to>3||to===from){render();return;}
  order.splice(from,1);order.splice(to,0,selected);render();
}
let dragged=null;
scenes.forEach((s,n)=>{
  const b=document.createElement('button');b.type='button';b.id='card'+n;b.className='scene';
  b.innerHTML=`<svg viewBox="0 0 82 56" aria-hidden="true"><rect width="82" height="56" fill="#efdfc6"/>${icons[n]}</svg><span><strong class="pline"></strong><small class="pline"></small></span>`;
  b.onclick=()=>choose(n);
  b.onkeydown=e=>{
    if(e.altKey&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){
      e.preventDefault();if(comparison)return;const to=order.indexOf(n)+(e.key==='ArrowRight'?1:-1);if(to<0||to>3)return;selected=n;close=pins[n]??false;move(to);
    }
  };
  b.ondragstart=e=>{if(comparison){e.preventDefault();return;}stop();set('play',ui.play);pressed('play',false);dragged=n;e.dataTransfer.setData('text/plain',String(n));e.dataTransfer.effectAllowed='move';};
  b.ondragover=e=>{if(dragged!==null&&!comparison){e.preventDefault();b.classList.add('target');}};
  b.ondragleave=()=>b.classList.remove('target');
  b.ondrop=e=>{e.preventDefault();b.classList.remove('target');if(dragged===null||comparison)return;selected=dragged;close=pins[selected]??false;dragged=null;move(order.indexOf(n));};
  b.ondragend=()=>{dragged=null;document.querySelectorAll('.target').forEach(el=>el.classList.remove('target'));};
  $('strip').appendChild(b);
});
$('left').onclick=()=>move(order.indexOf(selected)-1);
$('right').onclick=()=>move(order.indexOf(selected)+1);
$('wide').onclick=()=>{stop();close=false;if(pins[selected]!==null&&!comparison)pins[selected]=close;render();};
$('close').onclick=()=>{stop();close=true;if(pins[selected]!==null&&!comparison)pins[selected]=close;render();};
$('pin').onclick=()=>{pins[selected]=pins[selected]===null?close:null;render();};
$('compare').onclick=()=>{stop();if(!comparison){savedView={selected,close};comparison=true;close=false;}else{comparison=false;({selected,close}=savedView);}render();};
$('reset').onclick=()=>{stop();order=[0,1,2,3];selected=3;close=false;pins=[null,null,null,null];comparison=false;savedView=null;motion=!reduce.matches;render();};
$('play').onclick=()=>{if(tour){stop();motion=false;}else{if(sequence().indexOf(selected)===3){selected=sequence()[0];close=comparison?false:pins[selected]??false;}tour=true;motion=!reduce.matches;schedule();}render();};
$('replay').onclick=()=>{stop();selected=sequence()[0];close=comparison?false:pins[selected]??false;tour=true;motion=!reduce.matches;render();schedule();};
$('motion').onclick=()=>{motion=!motion;if(!motion)stop();render();};
// The usual shared on-demand reader also handles each paragraph individually.
$('read').onclick=()=>{stop();render();const s=scenes[selected],lang=Lab.lang,texts=[s.title,close?s.close:s.wide,close?s.whyClose:s.whyWide].map(L);const speak=i=>Lab.speak(texts[i],{lang,onend:ok=>{if(ok&&i<2)speak(i+1);}});speak(0);};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();render();});
reduce.addEventListener('change',()=>{motion=!reduce.matches;stop();render();});
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
  stageVisible=entries[0].isIntersecting;
  syncMotion();
  if(!stageVisible){stop();set('play',ui.play);pressed('play',false);}
},{threshold:0}).observe($('yard'));
function renderChapter(){
  const earlier=chapter===8;
  $('tea').style.display=earlier?'':'none';$('cloth').style.display=earlier?'none':'';
  pressed('back',earlier);pressed('return',!earlier);
  set('place',earlier?ui.before:ui.now);set('passage',earlier?ui.beforeText:ui.nowText);set('connection',earlier?ui.beforeWhy:ui.nowWhy);
}
$('back').onclick=()=>{chapter=8;renderChapter();};$('return').onclick=()=>{chapter=16;renderChapter();};
$('stitches').innerHTML='<path d="M110 30l-8-12m83 0l7-13m-40 8V2" stroke="#fff2be" stroke-width="4" fill="none"/>';
function renderSource(){
  const h=source==='history';pressed('history',h);pressed('adapt',!h);
  set('sourceTitle',h?ui.historyTitle:ui.adaptTitle);set('sourceText',h?ui.historyText:ui.adaptText);set('sourceLink',h?ui.historyLink:ui.adaptLink);
  $('sourceLink').href=h?'https://commons.wikimedia.org/wiki/File:ChongqingZhazidong.jpg':'https://qnzj.cyol.com/pc/content/202510/21/content_417666.html';
}
$('history').onclick=()=>{source='history';renderSource();};$('adapt').onclick=()=>{source='adapt';renderSource();};
$('photo').onerror=()=>{$('photoError').hidden=false;};
if($('photo').complete&&!$('photo').naturalWidth)$('photoError').hidden=false;
const noteStatus=p=>{saveMessage=p;set('saveNote',p);};
$('save').onclick=()=>{
  if(!$('first').value.trim()||!$('second').value.trim()){noteStatus(ui.empty);($('first').value.trim()?$('second'):$('first')).focus();return;}
  if(!$('edition').value.trim()){noteStatus(ui.needEdition);$('edition').focus();return;}
  if(!$('why').value.trim()){noteStatus(ui.needWhy);$('why').focus();return;}
  const text=L(ui.noteTitle)+'\n\n'+['edition','first','second','why'].map(id=>L(ui[id])+':\n'+$(id).value.trim()).join('\n\n');
  const url=URL.createObjectURL(new Blob(['\uFEFF'+text],{type:'text/plain;charset=utf-8'}));
  const a=document.createElement('a');a.href=url;a.download='red-crag-reading-note.txt';a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);noteStatus(ui.saved);
};
function Q(q,a,b,c,why){return {q,options:[a,b,c],answer:0,explain:why};}
const quiz=[
 Q(T('Which source checks the order of the gathering?','哪种资料能核对小说中联欢的顺序？'),
  T('Chapter 16 of the complete novel','完整小说第十六章'),T('A modern photograph','现代照片'),T('A stage photograph without a chapter reference','没有章节说明的剧照'),
  T('A chapter gives the events in their narrative order. A photograph captures only a view.','小说章节保留了叙事顺序。照片只记录一个画面。')),
 Q(T('What comes after the opening songs in the selected book sequence?','书中唱歌之后，接着写了哪项活动？'),
  T('Exchanging gifts','交换礼品'),T('The courtyard performances','地坝上的节目'),T('Xu’s teahouse meeting','许云峰在茶馆会面'),
  T('The chapter places gift exchange after the opening songs. The selected sequence preserves that order.','本章先写唱歌，再写交换礼品。本课据此排列。')),
 Q(T('Which detail focuses on one person within the applause?','哪处细节是在掌声中写一个人？'),
  T('Xu raises both hands to clap.','许云峰举起双手鼓掌。'),T('Applause comes from upstairs and downstairs.','楼上楼下响起掌声。'),T('Groups take turns performing.','各室轮流表演。'),
  T('A named person’s action is an individual detail. The other details describe groups.','具体人物的动作属于“点”。其余两项写的是群体。')),
 Q(T('What does our close-up control change?','“看个人”改变了什么？'),
  T('Which detail the diagram highlights','示意图突出的细节'),T('The novel’s narrator becomes Xu','小说的叙述者变成许云峰'),T('The historical location of the buildings','建筑的历史位置'),
  T('Visual emphasis and narrative point of view are different. The book keeps its own narration.','画面的观察范围与小说的叙述视角有区别。小说仍保留原有叙述。')),
 Q(T('What can the 2006 photograph directly support?','2006年的照片能直接支持哪种观察？'),
  T('The visible arrangement of roofs and trees then','当时可见的屋顶与树木布局'),T('Xu’s exact thoughts during the gathering','许云峰联欢时的具体想法'),T('The sequence of fictional dialogue','小说对话的先后顺序'),
  T('The date limits the photograph’s evidence. It cannot record the novel’s characters or thoughts.','照片的日期限定了它能证明的内容。它无法记录小说人物的心声。')),
 Q(T('A play gives a character a new gesture. How should a reading note use it?','话剧给人物增加了一个动作。笔记应怎样使用？'),
  T('Label it as adaptation and check the novel separately.','标为改编内容，另查小说。'),T('Present it as the novel’s exact wording.','把它写成小说原文。'),T('Treat it as a dated historical record.','把它当作当年的历史记录。'),
  T('Adaptations make artistic choices. Name the source type before using a detail as evidence.','改编包含艺术处理。使用细节作证之前，要说明资料类型。')),
 Q(T('Which citation helps another reader find a passage?','哪种标注便于别人查找段落？'),
  T('Title, edition, chapter and page or scene','书名、版本、章号及页码或场景'),T('Only “somewhere near the middle”','只写“书的中间部分”'),T('Only the name of a stage actor','只写话剧演员名字'),
  T('Page numbers vary by edition. A chapter and scene help preserve the location.','版本不同，页码可能不同。章号与场景能帮助定位。')),
 Q(T('How does Chapter 8 help a reader compare Xu’s actions?','第八章怎样帮助我们对读许云峰的动作？'),
  T('It gives an earlier action to compare with the later applause.','提供先前行动，与后来鼓掌对照。'),T('It proves every later private thought.','证明他后来所有的心声。'),T('It moves the gathering to the teahouse.','把联欢地点移到茶馆。'),
  T('Cross-chapter reading follows one person through different situations. Each claim still needs evidence.','跨章节阅读，追踪同一人物在不同情境中的行动。每个判断仍须证据。'))
];
quiz.forEach(q=>T(Lab.UI.wrong.en+q.options[q.answer].en,Lab.UI.wrong.zh+q.options[q.answer].zh));
['right','nextQ','again'].forEach(key=>T(Lab.UI[key].en,Lab.UI[key].zh));
Lab.quiz($('quiz'),quiz,{count:8});
$('quiz').querySelector('.feedback').classList.add('pline');
$('quiz').querySelector('.qnext').classList.add('pline');
$('quiz').querySelector('.feedback').setAttribute('role','status');
$('quiz').addEventListener('click',e=>{if(e.detail!==0)return;const b=e.target.closest('button');if(!b)return;queueMicrotask(()=>{if(b.matches('.opt'))$('quiz').querySelector('.qnext').focus();else if(b.matches('.qnext'))($('quiz').querySelector('.opt')||b).focus();});});
function markQuizLive(){
  $('quiz').querySelectorAll('.qtext small,.qtext span[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
}
markQuizLive();
new MutationObserver(markQuizLive).observe($('quiz'),{childList:true,subtree:true});
// Register the shared reader's exact units, including the explicit speak() strings.
// It removes control symbols and may split long paragraphs. Never copy live DOM values.
const rows=()=>{
  if(!Lab.readUnits)return pool.flatMap(p=>[[p.en,'en'],[p.zh,'zh']]);
  const out=[];
  const box=document.createElement('div');box.style.cssText='position:absolute;left:-10000px;top:0;width:600px';
  document.body.appendChild(box);
  try{for(const p of pool)for(const lang of ['en','zh']){
    const el=document.createElement('p');el.lang=lang;el.textContent=p[lang];box.appendChild(el);
    const u=Lab.readUnits(el);if(u)out.push(...u.parts.map(text=>[text,u.lang]));el.remove();
  }}finally{box.remove();}
  return out;
};
Lab.readAll(rows);
if(window.Lab&&Lab.collectAll&&Lab.registerPool){
  Lab.registerPool(quiz.flatMap(q=>[q.q,...q.options,q.explain]).flatMap(p=>[[p.en,'en'],[p.zh,'zh']]));
}
Lab.onLang(()=>{render();renderChapter();renderSource();if(saveMessage)noteStatus(saveMessage);});
Lab.ready(()=>{render();renderChapter();renderSource();});
})();
