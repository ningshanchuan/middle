(() => {
'use strict';
const $ = id => document.getElementById(id);
const all = sel => [...document.querySelectorAll(sel)];
const pair = (en,zh) => ({en,zh});
const L = Lab.L;
const put = (id,value) => { $(id).textContent = L(value); };
const pressed = (node,on) => node.setAttribute('aria-pressed',String(on));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
// These readings depend on the story. Follow the shared 拼 switch for them too.
const readings = {'阿澈':'Ā Chè','挑着':'tiǎo zhe','鞠':'jū','躬':'gōng','系紧':'jì jǐn','脚脖子':'jiǎo bó zi'};
function printLine(node,line){
  node.textContent=L(line);
  if(Lab.lang!=='zh') return;
  const parts=line.zh.split(/(阿澈|挑着|鞠|躬|系紧|脚脖子)/);
  if(parts.length===1) return;
  node.replaceChildren(...parts.map(word=>{
    if(!readings[word]) return word;
    const ruby=document.createElement('ruby');
    const rt=document.createElement('rt');
    ruby.className='story-py';
    rt.textContent=readings[word];
    ruby.append(word,rt);
    return ruby;
  }));
}
const labels = {
  pause:pair('Pause','暂停'), resume:pair('Continue','继续'), play:pair('Play','播放'),
  replay:pair('Replay','重播'), turn:pair('Show ending','看结尾'), again:pair('Replay ending','重播结尾'),
  track:pair('Jump to a story line','跳到故事中的一行'),
  solo:pair('Hide the reply','遮住回礼'), together:pair('Bring back the reply','再看回礼'),
  call:pair('The red fish nods twice and bows deeply. On its own, the gesture could be part of a dance.','红鱼点了两下头，又深深鞠了一躬。单看这个动作，像是在跳舞。'),
  echo:pair('Two nods and a bow on each side. The blue fish repeats the rhythm like a greeting.','两边都是两次点头，一次鞠躬。蓝鱼重复了红鱼的节奏，像在回礼。'),
  portrait:pair('Portrait of Saki','萨基肖像'),
  scan52:pair('Page 52 with the words about a white coat over an arm highlighted.','第52页，标出白雨衣搭在胳膊上的原文。'),
  scan55:pair('Page 55 with the words about the man carrying the white raincoat highlighted.','第55页，标出带着白雨衣的人进屋时的原文。'),
  saved:pair('Draft saved. Edit a line to compare the two versions below.','已留底稿。改动一行，在下方对照两稿。'),
  swapped:pair('Drafts exchanged. You can edit the previous copy now.','两稿已交换。现在可以修改原来的底稿。'),
  home:pair('Genius Classroom','天才课堂'), english:pair('English','英文'),
  hidden:pair('The last line is folded away.','末行折起来了。'),
  zoom:pair('Full page','看整页'), crop:pair('Enlarge lines','放大原句'),
  trim:pair('Trim the explanation','剪去解释'), undo:pair('Restore the explanation','放回解释'),
  long:pair('15 words · We hear her intention before we see her move.','19个汉字 · 先说心意，再写动作。'),
  short:pair('10 words · Sliding the bread over suggests she wants to share.','12个汉字 · “推”这个动作暗示她愿意分享。'),
  cover:pair('Cover the ending','遮住结尾'), reveal:pair('Reveal the ending','展开结尾'),
  missing:pair('The bow first appears in the last line. “One fish short” still hints at a missing fish.','鞠躬到末行才出现。“还差一条”仍暗示有一条鱼没到。'),
  told:pair('This line tells readers that Che is waiting for the blue fish to answer.','这一行已经交代了阿澈在等蓝鱼回礼。')
};
const lines = {
  open:[
    pair('The lantern parade had started. Che was still on the balcony, dangling his red paper fish.','鱼灯队出发了。阿澈还在阳台上，挑着他的红纸鱼。'),
    pair('Already late','起笔就晚了一步'),
    pair('“Still” tells us that Che is on the balcony after the parade has started. It also suggests the narrator is impatient.','“还”说明鱼灯队已经出发，阿澈仍在阳台上。这个字也让人读出“我”等得着急。')
  ],
  hint:[
    pair('The red fish nodded twice, then took a deep bow.','红鱼点了两下头，又深深鞠了一躬。'),
    pair('Small enough to overlook','不声张的细节'),
    pair('Two quick nods and a long dip could be a trick for the festival. The exact rhythm is worth remembering.','两下短，一下长，像是灯会上的小把戏。先记住这个节奏。')
  ],
  tell:[
    pair('The red fish nodded twice and bowed. That was Che’s signal to the blue fish across the alley.','红鱼点了两下头，鞠了一躬。这是阿澈和巷子对面的蓝鱼约好的暗号。'),
    pair('Giving away the ending','一语说破'),
    pair('“Signal” tells us why he moves the lantern. Naming the blue fish gives away who will answer.','“暗号”点明了意图。“蓝鱼”又说出了谁来回应。结尾还没到，谜底已经揭开了。')
  ],
  plan:[
    pair('We’d promised to follow the drums across the stone bridge. The first lanterns were already there.','说好了，今晚要跟着鼓声，一直走到石桥那头。头一排鱼灯已经上桥了。'),
    pair('One small plan','一个小约定'),
    pair('A destination gives the wait a cost. Every moment here puts the parade farther away.','有了想去的地方，等待才显得可惜。多等一会儿，队伍就远一点。')
  ],
  shoes:[
    pair('I tied my shoelaces for the third time and tugged his sleeve. “Come on!”','我第三次系紧鞋带，拽了拽他的袖口，催他：“快走呀！”'),
    pair('Show the wait','把等待写出来'),
    pair('The narrator has tied a shoelace three times and is getting impatient.','鞋带已经系了三次，“我”等得有些着急了。')
  ],
  one:[
    pair('“One fish short,” Che said. I counted the paper fish below and lost count.','“还差一条。”阿澈说。我低头数起街上的鱼灯，数着数着就乱了。'),
    pair('Two directions','视线朝哪儿'),
    pair('Che never says where to look. The narrator looks down and takes us along.','阿澈没说往哪儿看。“我”一低头，也把读者的目光带到了街上。')
  ],
  sound:[
    pair('The drums faded. A breeze slipped past us. My shoelace tickled my ankle.','鼓声一点点远了。一阵风钻过栏杆，鞋带头轻轻扫着我的脚脖子。'),
    pair('A quiet beat','静下来的一拍'),
    pair('The drums fade, and the narrator feels a shoelace brush an ankle. The blue fish stands out when it appears in the window.','鼓声远了，“我”感觉到鞋带扫过脚脖子。接下来，窗里的蓝鱼就格外显眼。')
  ],
  end:[
    pair('Across the alley, a blue fish lit up in a dark window. Two nods. One deep bow.','巷子对面的黑窗里，亮起一条蓝鱼。点两下头，深深鞠了一躬。'),
    pair('The turn','结尾的翻转'),
    pair('The matching bow looks like a reply. When Che says “One fish short,” he may mean the blue fish in the window across the alley.','这套动作像在回礼。再读“还差一条”，阿澈说的可能是对面窗里的蓝鱼。')
  ]
};
const endNotes = {
  hint:lines.end[2],
  tell:pair('The story has already explained the signal. Readers know why the blue fish repeats the red fish’s gesture.','这里已经交代了暗号。蓝鱼照着红鱼的动作回礼时，读者知道它为什么这样做。'),
  off:pair('The blue fish may be the missing one. Without a matching bow, a secret greeting is harder to infer.','蓝鱼可能就是差的那一条。前面没有相同的动作，读者就不容易想到这是在回礼。')
};
const endTitles={hint:lines.end[1],tell:pair('The expected reply','意料之中的回礼'),off:pair('The missing fish','少的那条鱼')};
const paths = [
  [pair('Early','开头'),pair('Four lines between. The shoelaces and counting can draw attention away from the bow.','中间隔四行。系鞋带、数鱼灯，都可能让人暂时忘了鞠躬。')],
  [pair('Middle','中间'),pair('Two lines between. “One fish short” comes right after the bow and may sound like a hint.','中间隔两行。“还差一条”紧跟着鞠躬，更像是在暗示什么。')],
  [pair('Late','结尾前'),pair('No lines between. The bow and the answer read like a quick exchange.','中间不隔行。鞠躬和回礼紧挨着，像一句接一句的对话。')]
];
const toldGaps = [
  pair('Four lines between.','中间隔四行。'),pair('Two lines between.','中间隔两行。'),pair('No lines between.','中间不隔行。')
];
const base = ['open','plan','shoes','one','sound','end'];
let slot = 0, mode = 'hint', sequence, index = 0, revealed = false;
let playing = !reduced.matches, timer, due, left, initialized = false, finished = false;
const lineLabel = n => pair('Line '+n,'第'+n+'行');
const pathLabel = t => pair('Play from the '+t.en.toLowerCase()+' hint','从'+t.zh+'的伏笔开始播放');
function dots(n, position, kind){
  const rail = document.createElement('div');
  rail.className = 'rail';
  rail.setAttribute('aria-hidden','true');
  for(let i=0;i<n;i++){
    const mark = document.createElement('i');
    if(i===position) mark.className = kind;
    if(i===n-1) mark.className = 'target';
    rail.append(mark);
  }
  return rail;
}
function makePaths(){
  paths.forEach((_,i)=>{
    const row = document.createElement('div');
    const button = document.createElement('button');
    const name = document.createElement('span');
    const explanation = document.createElement('p');
    button.append(name,dots(7,1+i*2,'hint'));
    button.onclick = ()=>{
      edit(i,'hint',true);
      $('scene').scrollIntoView({block:'center',behavior:reduced.matches?'instant':'smooth'});
      $('play').focus({preventScroll:true});
    };
    row.append(button,explanation);
    $('paths').append(row);
  });
}
function renderOrder(){
  $('story').after($('note'));
  sequence = base.slice();
  const clue = 1+2*slot;
  if(mode!=='off') sequence.splice(clue,0,mode);
  all('[data-slot]').forEach((b,i)=>pressed(b,mode!=='off' && i===slot));
  all('[data-mode]').forEach(b=>pressed(b,b.dataset.mode===mode));
  [...$('paths').children].forEach((row,i)=>{
    row.querySelector('span').textContent=L(paths[i][0]);
    row.querySelector('button').setAttribute('aria-label', L(pathLabel(paths[i][0])));
    row.querySelector('p').textContent=L(paths[i][1]);
    pressed(row.querySelector('button'),mode==='hint' && slot===i);
  });
  $('track').setAttribute('aria-label',L(labels.track));
  $('track').replaceChildren(...sequence.map((id,i)=>{
    const button=document.createElement('button');
    button.className=id;
    button.textContent=String(i+1);
    button.setAttribute('aria-label',L(lineLabel(i+1)));
    button.setAttribute('aria-controls','caption');
    button.onclick=()=>go(i,false);
    return button;
  }));
  $('gap').replaceChildren();
  const feedback = mode==='off'?[labels.missing]:mode==='tell'?[toldGaps[slot],labels.told]:[paths[slot][1]];
  feedback.forEach((t,i)=>{
    const span = document.createElement('span');
    span.textContent = L(t);
    if(i) $('gap').append(' ');
    $('gap').append(span);
  });
  $('story').replaceChildren(...sequence.map((id,i)=>{
    const row = document.createElement('div');
    row.className='verse '+id;
    const jump=document.createElement('button');
    jump.textContent=String(i+1).padStart(2,'0');
    jump.setAttribute('aria-label',L(lineLabel(i+1)));
    jump.setAttribute('aria-controls','note');
    jump.onclick=()=>{
      go(i,false);
      row.append($('note'));
      $('note').scrollIntoView({block:'nearest',behavior:'instant'});
    };
    const sentence=document.createElement('p');
    if(id!=='end') printLine(sentence,lines[id][0]);
    row.append(jump,sentence);
    return row;
  }));
}
function controls(){
  $('scene').classList.toggle('paused',!playing);
  put('play',playing?labels.pause:finished?labels.replay:index===0?labels.play:labels.resume);
  put('ending',revealed?labels.again:labels.turn);
}
function show(animate=true){
  const key=sequence[index], last=key==='end';
  if(last) revealed=true;
  const finalRow=$('story').lastElementChild;
  finalRow.classList.toggle('folded',!revealed);
  printLine(finalRow.querySelector('p'),revealed?lines.end[0]:labels.hidden);
  finalRow.querySelector('button').setAttribute('aria-label',L(revealed?lineLabel(sequence.length):labels.turn));
  all('#story .verse').forEach((row,i)=>{
    row.classList.toggle('current',i===index);
    row.querySelector('button').setAttribute('aria-current',i===index?'step':'false');
    const mark=$('track').children[i];
    mark.setAttribute('aria-current',i===index?'step':'false');
    mark.tabIndex=i===index?0:-1;
  });
  $('caption').setAttribute('aria-live',playing?'off':'polite');
  $('note').setAttribute('aria-live',playing?'off':'polite');
  printLine($('caption'),lines[key][0]);
  put('noteTitle',last?endTitles[mode]:lines[key][1]);
  put('noteText',last?endNotes[mode]:lines[key][2]);
  if(!animate) return controls();
  const scene=$('scene');
  scene.classList.toggle('still',!playing);
  scene.classList.remove('answer','bow','opening');
  // Replaying the same line starts the gesture from rest.
  void scene.offsetWidth;
  scene.classList.toggle('answer',last);
  scene.classList.toggle('opening',index===0);
  scene.classList.toggle('bow',key==='hint'||key==='tell');
  controls();
}
function schedule(){
  clearTimeout(timer);
  if(!playing) return;
  due=performance.now()+left;
  timer=setTimeout(()=>{
    if(index===sequence.length-1){playing=false;finished=true;controls();}
    else go(index+1,true);
  },left);
}
function go(i,play){
  $('story').after($('note'));
  index=i;
  playing=play;
  finished=!play && i===sequence.length-1;
  left=index===0?4100:Lab.lang==='zh'?5200:5700;
  show();schedule();
}
function pause(){
  if(!playing) return;
  left=Math.max(0,due-performance.now());
  clearTimeout(timer);playing=false;controls();
}
function edit(i,style,run=false){
  slot=i; mode=style; revealed=false;
  renderOrder();
  go(style==='off'?0:1+2*slot,run);
}
$('track').onkeydown=e=>{
  const i=[...$('track').children].indexOf(e.target);
  const n=sequence.length;
  const step={ArrowLeft:(i+n-1)%n,ArrowRight:(i+1)%n,Home:0,End:n-1}[e.key];
  if(step===undefined) return;
  e.preventDefault();
  go(step,false);
  $('track').children[step].focus({preventScroll:true});
};
$('track').addEventListener('focusin',e=>{if(e.target.matches(':focus-visible')) pause();});
function replay(){
  revealed=false;
  go(0,true);
}
$('play').onclick=()=>{
  if(playing) pause();
  else if(finished) replay();
  else {playing=true;$('story').after($('note'));$('scene').classList.remove('still');controls();schedule();}
};
$('restart').onclick=replay;
$('ending').onclick=()=>go(sequence.length-1,true);
$('reset').onclick=()=>{
  slot=0;mode='hint';revealed=false;
  renderOrder();go(0,!reduced.matches);
};
all('[data-slot]').forEach((b,i)=>b.onclick=()=>edit(i,mode==='off'?'hint':mode));
all('[data-mode]').forEach(b=>b.onclick=()=>edit(slot,b.dataset.mode));
document.addEventListener('visibilitychange',()=>{if(document.hidden) pause();});
new MutationObserver(()=>{
  if(playing && Lab.speaking?.()) pause();
}).observe(document.body,{childList:true});
reduced.addEventListener('change',()=>{if(reduced.matches) pause();});
makePaths();

function syncEcho(){
  const solo=$('duet').classList.contains('solo');
  put('echo',solo?labels.together:labels.solo);
  put('echoCaption',solo?labels.call:labels.echo);
}
$('echo').onclick=()=>{
  $('duet').classList.toggle('solo');
  syncEcho();
};

// Read two places in the same printed copy.
const evidence = {
  52:[
    pair('Page 52 · Vera tells it','第52页 · 薇拉讲述'),
    '“his white waterproof coat over his arm”',
    pair('Vera describes a white raincoat draped over his arm.','本课译意：他的胳膊上搭着一件白雨衣。'),
    pair('Such a precise detail makes her account sound like a memory. The visitor has never met the man.','讲得这么细，听起来真像一段回忆。客人还没见过姨父。')
  ],
  55:[
    pair('Page 55 · The narrator shows it','第55页 · 叙述者描写'),
    '“the bearer of the white mackintosh”',
    pair('A mackintosh is a raincoat. The man carrying the white one comes in through the window.','本课译意：那位带着白雨衣的人。他从窗户走进屋里，开口说话。'),
    pair('On page 54 the coat hangs over his shoulders. The visitor flees. On page 55 we hear an ordinary greeting.','第54页，白雨衣披在那人肩上。客人吓跑了。翻到第55页，我们却听到了回家时的寻常问候。')
  ]
};
let page=52, full=false, trimmed=false;
function scanState(missing){
  $('paper').hidden=missing;
  $('zoom').disabled=missing;
  $('scanError').hidden=!missing;
}
$('scan').onerror=()=>scanState(true);
$('scan').onload=()=>scanState(false);
$('portrait').onerror=()=>{$('portrait').hidden=true;};
const cuts=[
  pair('She wanted to share, so she slid half her bread across the table to me.','她想分给我吃，于是把半块面包推到了我面前。'),
  pair('She slid half her bread across the table to me.','她把半块面包推到了我面前。')
];
function source(){
  const [title,quote,gloss,reading]=evidence[page];
  $('paper').classList.toggle('full',full);
  $('paper').dataset.scan=page;
  const path='yw-microfiction-planted-detail/p'+page+'.jpg';
  if($('scan').getAttribute('src')!==path) $('scan').src=path;
  $('scan').alt=L(labels['scan'+page]);
  $('portrait').alt=L(labels.portrait);
  scanState($('scan').complete && !$('scan').naturalWidth);
  $('portrait').hidden=$('portrait').complete && !$('portrait').naturalWidth;
  put('sourceLabel',title); put('quote',quote); put('gloss',gloss); put('interpret',reading);
  all('[data-page]').forEach(b=>pressed(b,+b.dataset.page===page));
  put('zoom',full?labels.crop:labels.zoom);
}
all('[data-page]').forEach(b=>b.onclick=()=>{page=+b.dataset.page;source();});
$('zoom').onclick=()=>{full=!full;source();};
function sample(){
  put('sample',cuts[+trimmed]);put('trim',trimmed?labels.undo:labels.trim);
  put('trimNote',trimmed?labels.short:labels.long);
}
$('trim').onclick=()=>{trimmed=!trimmed;sample();};

// Drafts never leave the tab and never enter the recording pool.
const fields=['start','seed','middle','last'].map($);
let saved=null, covered=false, status=null;
function draftView(){
  const values=fields.map(f=>f.value);
  const text=values.join(' ').trim();
  const han=(text.match(/\p{Script=Han}/gu)||[]).length;
  const words=(text.match(/[A-Za-z]+(?:[’'-][A-Za-z]+)*/g)||[]).length;
  $('count').textContent=Lab.lang==='zh'?han+' 个汉字 · '+words+' 个英文单词':
    words+(words===1?' English word · ':' English words · ')+han+(han===1?' Chinese character':' Chinese characters');
  $('proofs').hidden=!text && !saved;
  $('save').disabled=!text || !!saved;
  $('before').hidden=$('swap').hidden=!saved;
  $('reveal').disabled=!values[3].trim() && !saved?.[3].trim();
  if($('reveal').disabled) covered=false;
  $('last').hidden=covered;
  $('fold').hidden=!covered;
  put('fold',labels.hidden);
  put('draftStatus',status);
  put('reveal',covered?labels.reveal:labels.cover);
  function print(node,parts){
    node.replaceChildren(...parts.map((part,i)=>{
      const p=document.createElement('p');
      p.textContent=i===3 && covered && part.trim()?L(labels.hidden):part;
      p.className=i===1?'seed':i===3?'turn':'';
      return p;
    }));
  }
  print($('live'),values);
  if(saved) print($('before').querySelector('div'),saved);
}
fields.forEach(f=>f.oninput=()=>{status=null;draftView();});
$('save').onclick=()=>{
  saved=fields.map(f=>f.value);
  status=labels.saved;
  draftView();
  $('swap').focus({preventScroll:true});
};
$('swap').onclick=()=>{
  const working=fields.map(f=>f.value);
  fields.forEach((f,i)=>{f.value=saved[i];});
  saved=working;status=labels.swapped;draftView();
};
$('reveal').onclick=()=>{covered=!covered;status=null;draftView();};

const item=(q,a,b,c,explain)=>({q,options:[a,b,c],answer:0,explain});
const quiz=[
  item(pair('Which plan fits one short event and one turn?','哪个构思最适合围绕一件小事写一次翻转？'),
    pair('A child saves a seat on one ride. The last stop reveals why.','孩子一路留着一个座位。到了终点，原因才揭晓。'),
    pair('Three families each tell the story of a different summer.','三个家庭分别回忆不同的暑假。'),
    pair('A traveler lists every station on a route.','旅客逐一介绍沿途车站。'),
    pair('The story covers one ride. Readers learn why the child saves the seat at the last stop.','故事只写一次乘车。孩子为什么留座，读者要到终点才知道。')),
  item(pair('A violinist is secretly practicing for her brother. Which line hints without naming the surprise?','姐姐偷偷为弟弟练琴。哪句既有暗示，又没说破？'),
    pair('She played the first four notes of his favorite cartoon’s theme song again.','她又拉起弟弟最爱的动画片主题曲，只拉了开头四个音。'),
    pair('The surprise concert was for her brother.','她要给弟弟办一场惊喜音乐会。'),
    pair('The sun set over a distant hill.','太阳落到了远山后面。'),
    pair('The tune connects the music to her brother. It could still be part of ordinary practice.','曲调和弟弟有关，也可以只是平常练习的一部分。')),
  item(pair('Move the fish’s bow from early to just before the answer. What changes?','把鞠躬从开头挪到回礼前，哪一点变了？'),
    pair('Four intervening lines become zero. The gestures feel closer.','中间从隔四行变成不隔行。两个动作贴得更近。'),
    pair('The parade now ends four minutes earlier.','灯会提前四分钟结束。'),
    pair('The blue fish now makes the first move.','蓝鱼先做动作了。'),
    pair('The gap measures written lines. Neither the order of the greetings nor the festival clock has to change.','数的是文字行数。打招呼的先后没变，也推不出灯会早结束了多久。')),
  item(pair('With the bow removed, what still points toward the blue fish?','删掉红鱼鞠躬这行，还有什么能指向蓝鱼？'),
    pair('Che says they are one fish short.','阿澈说“还差一条”。'),
    pair('The narrator ties a shoelace three times.','“我”系了三次鞋带。'),
    pair('The drums fade.','鼓声远了。'),
    pair('A missing fish still sets up the arrival. The matching gesture was a stronger clue to a greeting.','缺一条鱼，仍能为蓝鱼出现作铺垫。要读出回礼的意思，相同的动作更有力。')),
  item(pair('The ending shows an envelope being opened for the first time. Which earlier line contradicts that?','结尾写信封第一次拆开。前文哪句与它矛盾？'),
    pair('Yesterday I opened that very envelope to check the date.','昨天我拆开了这个信封，想核对日期。'),
    pair('Yesterday I turned the envelope over.','昨天我把信封翻了个面。'),
    pair('Yesterday I almost tore it open.','昨天我差点撕开了信封。'),
    pair('“Opened” makes the first opening impossible later. “Almost” preserves that possibility.','“拆开了”表示已经发生。换成“差点拆开”，结尾的“第一次”才说得通。')),
  item(pair('Trim “He was nervous. He folded his ticket into smaller and smaller squares.” Keep the visible action.','精简“他很紧张。他把票折成了越来越小的方块。”要保留看得见的动作。'),
    pair('He folded his ticket into smaller and smaller squares.','他把票折成了越来越小的方块。'),
    pair('He felt very nervous indeed.','他确实非常紧张。'),
    pair('He had a ticket.','他有一张票。'),
    pair('The shrinking squares let readers infer a feeling. A label alone loses the movement.','方块越折越小，读者可以自己体会他的心情。只写“紧张”，动作就没了。')),
  item(pair('What does the white coat establish in Saki’s story?','萨基笔下的白雨衣能说明什么？'),
    pair('A returning man matches a detail in Vera’s account.','回来的人有一处特征和薇拉的描述吻合。'),
    pair('Everything Vera said about the past is true.','薇拉讲的往事句句属实。'),
    pair('The visitor and the man have met before.','客人以前见过那个人。'),
    pair('Vera uses the white raincoat in a story she makes up. It confirms only one detail.','薇拉把白雨衣写进编造的往事。它只能印证一处细节。')),
  item(pair('Which ending makes us reread “Grandpa saved every stub of chalk”?','哪句结尾最能让人回头重读“爷爷把每一截粉笔头都收起来”？'),
    pair('By dawn, a whole chalk zoo stretched from my door to the bus stop.','天一亮，粉笔画的动物园从我家门口一直铺到了车站。'),
    pair('Grandpa liked keeping things.','爷爷喜欢收藏东西。'),
    pair('The bus arrived at eight as usual.','公交车照常八点到站。'),
    pair('The chalk returns in a new form. What seemed like thrift may also be a gift.','粉笔头变成了画。原以为爷爷只是节俭，再看，也许他还在准备一份礼物。'))
];
Lab.quiz($('quiz'),quiz,{count:quiz.length});
const question=$('quiz').querySelector('.qtext'), feedback=$('quiz').querySelector('.feedback');
question.tabIndex=feedback.tabIndex=-1;
$('quiz').querySelector('.explain').id='why';
feedback.setAttribute('aria-describedby','why');
$('quiz').addEventListener('click',e=>{
  if(e.target.closest('.opt')){
    feedback.focus({preventScroll:true});
    $('quiz').querySelector('.qnext').scrollIntoView({block:'nearest',behavior:'instant'});
  }
  if(e.target.closest('.qnext')) question.focus();
});

// Collect hidden states as well as the initial page. Keep each sentence in its own read block.
const texts=[];
function register(data){
  if(!data || typeof data!=='object') return;
  if(typeof data.en==='string' && typeof data.zh==='string'){
    texts.push([data.en,'en'],[data.zh,'zh']);
  } else Object.values(data).forEach(register);
}
all('[data-zh]').forEach(el=>register(pair(el.dataset.en||el.textContent.trim(),el.dataset.zh)));
all('[data-nav]').forEach(el=>register(pair(el.dataset.nav,el.dataset.navZh)));
all('[data-zh-placeholder]').forEach(el=>register(pair(el.placeholder,el.dataset.zhPlaceholder)));
register([lines,labels,paths,endNotes,endTitles,cuts,evidence,toldGaps]);
paths.forEach(([t])=>register(pathLabel(t)));
Object.values(evidence).forEach(entry=>texts.push([entry[1],'en']));
toldGaps.forEach(t=>register(pair(t.en+' '+labels.told.en,t.zh+' '+labels.told.zh)));
for(let i=1;i<=7;i++)register(lineLabel(i));
Lab.readAll(()=>texts);
if(window.Lab && Lab.collectAll && Lab.registerPool){
  const pool=quiz.flatMap(q=>[q.q,...q.options,q.explain]).flatMap(t=>[[t.en,'en'],[t.zh,'zh']]);
  for(const lang of ['en','zh']){
    const ui=Lab.UI;
    const add=t=>pool.push([t,lang]);
    [ui.right,ui.nextQ,ui.again].forEach(t=>add(t[lang]));
    quiz.forEach((q,i)=>{
      add(ui.wrong[lang]+q.options[q.answer][lang]);
      add(ui.q[lang].replace('{n}',i+1).replace('{t}',quiz.length));
    });
    for(let i=0;i<=quiz.length;i++)add(ui.done[lang].replace('{s}',i).replace('{t}',quiz.length));
  }
  Lab.registerPool(pool);
}
Lab.ready(()=>{
  const topic=Lab.subject?.all?.find(t=>t.id===document.body.dataset.topic);
  const crumb=document.querySelector('.lab-nav .crumb');
  if(!Lab.topic && topic && crumb){
    const title=document.createElement('span');
    title.className='t';
    title.dataset.zh='/ '+topic.zh;
    title.textContent='/ '+topic.en;
    crumb.append(title);
  }
});
Lab.onLang(()=>{
  const title=document.querySelector('h1').textContent;
  if(!Lab.topic) document.title=title+' · '+L(labels.home);
  document.querySelector('.lab-nav .home')?.setAttribute('aria-label',L(labels.home));
  document.querySelector('.crumb a')?.setAttribute('aria-label',L(Lab.subject));
  document.querySelector('[data-lang=en]')?.setAttribute('aria-label',L(labels.english));
  const inline=$('note').parentElement.classList.contains('verse');
  renderOrder();syncEcho();source();sample();draftView();
  if(!initialized){initialized=true;go(0,!reduced.matches);}
  else {
    show(false);
    if(inline) $('story').children[index].append($('note'));
  }
});
})();
