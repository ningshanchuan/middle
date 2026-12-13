(() => {
'use strict';
const {$,$$,L}=Lab;
const pool=[];
const pair=(en,zh)=>{const p={en,zh};pool.push(p);return p};
const put=(selector,value)=>{
  const node=$(selector), text=L(value);
  if(node.textContent!==text) node.textContent=text;
};
const pressed=(attr,value)=>$$('[data-'+attr+']').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset[attr]===value)));
const bind=(attr,fn)=>$$('[data-'+attr+']').forEach(b=>b.onclick=()=>fn(+b.dataset[attr]));

const stories=[
  [pair('“I can picture every move.”','“每个动作，我都能想出来。”'),
   pair('I watch a swimmer’s arms and feet. From here, matching their rhythm looks easy.','我看着泳者划臂、打腿。站在岸上看，手脚配合似乎很容易。')],
  [pair('“My hands and feet lost the beat.”','“手和脚合不上拍了。”'),
   pair('I thought I could copy the swimmer. In the water, I couldn’t get my arms and legs to work together.','我原以为照着做就行。下水后，我的手和脚没配合好。')],
  [pair('“Maybe I missed the timing.”','“也许我漏看了节奏。”'),
   pair('I copied the shapes of the movements. Next time I’ll pay attention to timing.','我刚才只顾模仿动作的样子。也许关键在动作的先后。我有了一个可以检验的想法。')],
  [pair('“This time I kept the beat longer.”','“这次多合了几拍。”'),
   pair('This time I paid attention to timing and kept my arms and legs in sync for a few more beats. I can try again to see if I can keep that rhythm.','这次我留意了节奏，手脚多配合了几拍。我还可以再试，看能不能保持这个节奏。')]
];
const cut=[
  [pair('“I know what to copy.”','“我知道该模仿什么了。”'),pair('My plan tells me what to try. It says nothing about learning from the result.','计划告诉我该试什么。至于怎样从结果中学习，它没有说。')],
  [stories[1][0],pair('I still lose the beat. With the return arrow removed, the swimmer doesn’t use that result to revise the plan.','我还是没合上拍。没了返回箭头，这一步就不再根据结果调整想法。')],
  [pair('“My plan stays the same.”','“我的计划没变。”'),pair('I lost the beat, but the plan still says to copy the movements. It ignores the surprise.','虽然没合上拍，计划里仍然只有模仿动作。刚才的意外没有改变计划。')],
  [pair('“I repeat the same plan.”','“我又照原样试了一遍。”'),pair('This version gives me no new idea to check. Another try alone doesn’t explain any change.','这个版本没给我新的猜想去检验。只说又试了一次，解释不了想法怎样改变。')]
];
const controls={
  play:pair('Play','播放'), pause:pair('Pause','暂停'),
  remove:pair('Remove the return arrow','拿掉返回箭头'),
  add:pair('Bring back the return arrow','接回返回箭头'),
  reflect:pair('Reflect','反思'),retest:pair('Retest','再试'),skip:pair('Ignore','略过'),again:pair('Repeat','照做'),
  watch:pair('Watch','观察'),try:pair('Try','尝试'),
  caption:pair('The gold arrow shows how a result can change an idea. Tap to break the loop.','结果能改变想法。点金色按钮，断开回路。'),
  cutCaption:pair('Only the white arrow remains. The plan guides action but never changes.','只剩白色箭头。计划仍能指导行动，却不会随结果改变。'),
  poolAlt:pair('A swimmer between two arrows. An idea guides action. The result tests the idea.','泳者在两条箭头之间划水。想法指导行动，行动结果检验想法。'),
  cutAlt:pair('A swimmer below one arrow from idea to action. The return path is gone.','泳者上方的箭头从想到做。返回的箭头已断开。'),
  both:pair('With the return arrow, an idea guides a trial. The result can challenge the idea. That is the two-way relationship in paragraph 7.','接上返回箭头，想法指导尝试，结果也能让人重新审视想法。这就是第7段写的双向联系。'),
  one:pair('Our shorter version says “Think first, then act.” It leaves out how action tests an idea. Here the swimmer ignores the missed beat.','本课把它简化为“先想，再做”。这样就漏掉了行动对想法的检验。这里假设泳者忽略了没合上拍的结果。'),
  alt:pair('A swimmer turns to the side. Drops of water surround pink goggles.','泳者侧过头，粉色泳镜旁溅起水珠。'),
  noSound:pair('Audio is unavailable. You can read the original and try again.','语音暂时不可用。可以先读原句，稍后重试。'),
  in:pair('Look closer · 2.5×','放大到 2.5 倍'), out:pair('Full frame · 1×','还原全图 · 1 倍'),
  hear:pair('Hear the Chinese','朗读原句'),stop:pair('Stop reading','停止朗读')
};

// One clock for the swimmer, the arrows and the four steps. Hold the final thought.
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
const paint=makePool($('#pool'));
const stepLength=5.8;
let step=0, time=0, returning=true, playing=!reduce.matches, visible=true, last=null, frame=0;
function renderPool(){
  const [idea,reason]=(returning?stories:cut)[step];
  $('.note').setAttribute('aria-live',playing?'off':'polite');
  put('#thought',idea);put('#reason',reason);
  const stops=returning?['watch','try','reflect','retest']:['watch','try','skip','again'];
  stops.forEach((key,i)=>put('[data-stop="'+i+'"]',controls[key]));
  put('#poolCaption',returning?controls.caption:controls.cutCaption);
  $('#pool').setAttribute('aria-label',L(returning?controls.poolAlt:controls.cutAlt));
  put('#return',returning?controls.remove:controls.add);
  put('#comparison',returning?controls.both:controls.one);
  put('#counter',(step+1)+' / 4');
  put('#play',playing?controls.pause:controls.play);
  pressed('stop',step);
  const slider=$('#stage');
  slider.value=String(step);
  slider.style.setProperty('--progress',step*100/3+'%');
  slider.setAttribute('aria-valuetext',L(controls[stops[step]])+' · '+(step+1)+'/4');
  paint(time,step,returning);
}
function tick(now){
  frame=0;
  if(!playing||!visible||document.hidden) return;
  // Visibility changes reset the baseline. Slow frames still advance the shared clock.
  time+=last===null?0:Math.max(0,(now-last)/1000);
  last=now;
  const next=Math.min(3,Math.floor(time/stepLength));
  if(time>=4*stepLength){
    playing=false;time=4*stepLength;renderPool();return;
  }
  if(next!==step){step=next;renderPool()}
  else if(!reduce.matches)paint(time,step,returning);
  frame=requestAnimationFrame(tick);
}
function sync(){
  cancelAnimationFrame(frame);last=null;
  if(visible&&!document.hidden&&playing){last=performance.now();frame=requestAnimationFrame(tick)}
}
function seek(index,run=false){
  step=index;time=index*stepLength;playing=run;
  renderPool();sync();
}
bind('stop',seek);
// Own pointer scrubbing so a cancelled native drag cannot keep sending edits.
const range=$('#stage');
let drag=null;
function scrub(e){
  if(drag?.id!==e.pointerId)return;
  const box=range.getBoundingClientRect();
  const f=(e.clientX-box.left-11.5)/(box.width-23);
  seek(Math.min(3,Math.max(0,Math.round(f*3))));
}
function endDrag(cancel){
  if(!drag)return;
  const saved=drag;
  drag=null;
  if(range.hasPointerCapture(saved.id))range.releasePointerCapture(saved.id);
  if(cancel){
    ({step,time,playing}=saved);
    renderPool();sync();
  }
}
range.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||drag)return;
  e.preventDefault();
  range.focus({preventScroll:true});
  drag={id:e.pointerId,step,time,playing};
  range.setPointerCapture(e.pointerId);
  scrub(e);
};
range.onpointermove=scrub;
range.onpointerup=e=>{if(drag?.id===e.pointerId){scrub(e);endDrag(false)}};
range.onpointercancel=range.onlostpointercapture=e=>{if(drag?.id===e.pointerId)endDrag(true)};
range.onkeydown=e=>{if(e.key==='Escape')endDrag(true)};
window.addEventListener('blur',()=>endDrag(true));
document.addEventListener('visibilitychange',()=>{if(document.hidden)endDrag(true)});
range.oninput=()=>seek(+range.value);
$('#play').onclick=()=>{
  if(time>=4*stepLength){seek(0,true);return}
  playing=!playing;renderPool();sync();
};
$('#return').onclick=()=>{returning=!returning;playing=false;renderPool();sync()};
$('#reset').onclick=()=>{returning=true;seek(0)};
$('#replay').onclick=()=>seek(0,true);
reduce.addEventListener('change',()=>{endDrag(true);playing=false;renderPool();sync()});
document.addEventListener('visibilitychange',sync);
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe($('.exhibit'));
}

const placements=[
  [pair('Trial placement · The sheet is still flat','试移到第一幅 · 纸还没折过'),
   pair('The sheet is still flat. There’s no effort at folding to praise here. The second person still gets credit just for keeping busy.','纸还没折过，称赞苦干就没了着落。读者仍可能觉得，第二个人肯干就值得夸。')],
  [pair('Hu’s placement · Effort still matters','原文位置 · 肯下功夫仍值得肯定'),
   pair('Paragraph 3 turns toward the busy worker. Hu grants the value of effort. Then he challenges the belief that effort alone deserves praise. The repeated mistake explains why.','第3段转向忙着做事的人。作者先肯定勤奋，再质疑“肯干就值得夸”的看法。看看一再歪斜的小船，就明白原因了。')],
  [pair('Without the concession · A possible misreading','拿掉让步句 · 容易听岔了'),
   pair('The criticism of blind repetition remains. A reader might hear it as an attack on hard work itself. Put the phrase back to separate effort from habit.','批评盲目重复的话还在。读者却可能误以为作者连勤奋也反对。把让步句放回去，就能把肯下功夫和照搬旧法分开。')]
];
let place=1;
function move(index){
  place=index;pressed('place',index);
  $$('.portrait').forEach((p,i)=>p.classList.toggle('selected',index===i));
  $('.hinge').classList.toggle('absent',index===2);
  $('#lift').setAttribute('aria-pressed',String(index===2));
  $('.hinge').style.setProperty('--pin',index===0?'25%':'75%');
  put('#placement',placements[index][0]);put('#effect',placements[index][1]);
}
bind('place',move);
$('#lift').onclick=()=>move(2);$('#restore').onclick=()=>move(1);

const lines=[
  [pair('Paragraph 3 · Opening of the concession','第3段 · 让步句开头'),'能够苦干固然是好的，但是……',
    pair('Granted, working hard is good, but …','愿意下功夫当然好，不过……'),
    pair('固然 … 但是 · Granted … but','固然……但是…… · 先让一步，再转折'),
    pair('“Granted” keeps a point the reader values. “But” limits that praise to effort. It leaves room to criticize working blindly.','“固然”先承认勤奋可贵。“但是”再转过来，把批评对准不肯动脑筋的做法。')],
  [pair('Paragraph 5 · Main claim','第5段 · 中心论点'),'想和做是分不开的，一定要联结起来。',
    pair('Thinking and doing cannot be separated. We must connect them.','思考和行动分不开，必须让它们互相配合。'),
    pair('一定要 · Must','一定要 · 表明主张'),
    pair('“Must” asks us to act on the idea. Both opening portraits show what we lose when we separate the two.','“一定要”提出明确要求。回看前两幅画像，就能看出把想和做分开有什么害处。')],
  [pair('Paragraph 6 · Before the swim','第6段 · 引出游泳的例子'),'光靠观察还不够，还得有行动。',
    pair('Observation alone won’t do. We also need action.','只看还不够，还要亲自去做。'),
    pair('光靠 … 还得 · Alone … also need','光靠……还得…… · 补上条件'),
    pair('“Alone” sets a limit. Observation still has a job. A trial supplies the missing experience.','“光靠”限定了范围。观察仍然有用。“还得”补上了另一项条件。亲自尝试，才有切身经验。')],
  [pair('Paragraph 7 · Paired clauses','第7段 · 两个分句'),'做，要靠想来指导；想，要靠做来证明。',
    pair('Action needs guidance from thought. Thought needs to be tested by action.','想法能指导行动，行动又能检验想法是否行得通。'),
    pair('指导 ↔ 证明 · Guide and test','指导 ↔ 证明 · 位置互换'),
    pair('Hu swaps the two subjects. We translate 证明 as “test” here. A trial may reveal that an idea fails.','前后两句把“做”和“想”交换了位置。这里的“证明”有检验的意思。试过之后，也可能发现原来的想法行不通。')]
];
let line=3,reading=false;
function read(index){
  line=index;pressed('line',index);
  $('#direction').hidden=index!==3;
  ['#locationLine','#source','#translation','#gloss','#work'].forEach((id,i)=>put(id,lines[index][i]));
}
let utterance=0,timeout;
function silence(){
  utterance++;
  clearTimeout(timeout);
  if(reading)Lab.stopSpeech();
  reading=false;put('#hear',controls.hear);put('#soundStatus','');
}
bind('line',i=>{silence();read(i)});
$('#hear').onclick=()=>{
  if(reading){silence();return}
  const id=++utterance;
  reading=true;put('#hear',controls.stop);put('#soundStatus','');
  const end=ok=>{
    if(id!==utterance)return;
    clearTimeout(timeout);
    reading=false;put('#hear',controls.hear);
    if(ok===false)put('#soundStatus',controls.noSound);
  };
  // An unavailable device voice may never fire an end event.
  timeout=setTimeout(()=>{if(id===utterance){silence();put('#soundStatus',controls.noSound)}},20000);
  try{
    if(!Lab.speak(lines[line][1],{lang:'zh',onend:end}))end(false);
  }catch{end(false)}
};
const zooms=[
  [pair('One exposure · 2008','2008年 · 一次曝光'),pair('Trace the green lane divider past the swimmer. Follow the bright curve of water over the arm.','沿着绿色分道线看过去。手臂上方，水面弯出一道亮边。')],
  [pair('2.5× · The goggle strap','放大 2.5 倍 · 泳镜的细带'),pair('Look at the pale strap and the droplets near the pink lens. Magnification enlarges the same instant.','看粉色镜片旁的浅色镜带和水珠。画面放大了，仍然是同一个瞬间。')]
];
let zoom=0;
function lens(index){
  zoom=index;$('#swim').classList.toggle('close',!!index);
  $('#swim').alt=L(controls.alt);put('#zoom',index?controls.out:controls.in);
  put('#focusTitle',zooms[index][0]);put('#detail',zooms[index][1]);
}
$('#zoom').onclick=()=>lens(1-zoom);
function missing(){
  $('#swim').hidden=$('#zoom').hidden=$('#detail').hidden=$('#focusTitle').hidden=true;
  $('#fallback').hidden=false;
}
$('#swim').addEventListener('error',missing);
if($('#swim').complete&&!$('#swim').naturalWidth)missing();

const trials=[
  [pair('First print · 1 of 5 found the time.','初稿 · 5人中有1人找到了时间。'),
   pair('Four missed it. That gives us a reason to try larger type.','有四人没看见时间。这个结果让我们想到，可以试试放大字号。')],
  [pair('Larger type · 4 of 5 new readers found the time.','字号放大后 · 新来的5人中有4人找到了时间。'),
   pair('Three more readers found it. The people changed too, so size may explain only part of the difference.','比初稿多了三人。读者也换了，差别可能只有一部分来自字号。')]
];
let version=0;
function print(index){
  version=index;pressed('version',index);
  $('#poster').classList.toggle('large',!!index);
  $$('.readers i').forEach((n,i)=>n.classList.toggle('found',i<(index?4:1)));
  put('#sample',trials[index][0]);put('#interpret',trials[index][1]);
}
bind('version',print);
const fits=[
  pair('Here “this” points backward to a result the reader hasn’t seen yet.','“这”指向前文，可读者还没读到试读结果。'),
  pair('Now “this” points to four missed readings. The guess gives a reason for the second trial.','“这”紧接着四人没找到时间的结果。后面的猜想交代了为什么要再试。'),
  pair('Now “this” follows a success. The note proposes a change readers have already seen.','“这”现在紧跟着第二次的好结果。读者已经看过修改，批注才提议修改。'),
  pair('Both results are here. The reader must supply the reason for changing the type.','两次结果都在。为什么想到要改字号，只能靠读者自己去推想。')
];
const prompts=[
  pair('Read the opening aloud. Can your sentence stand on its own before readers see any numbers?','读读开头。在读者看到数据之前，你这句话能独立说清意思吗？'),
  pair('Read across both trials. Listen for a reason to change the design before the second test.','连着读两次记录。听听你的话有没有交代第二次试读前为什么要改稿。'),
  pair('Read the ending aloud. Here a sentence can weigh both results and point out a limit.','读读结尾。放在这里，可以比较两次结果，再指出结论的局限。')
];
const newDraft=()=>({text:'',why:'',own:false,slot:3});
const drafts={en:newDraft(),zh:newDraft()};
const current=()=>drafts[Lab.lang];

function insert(index){
  current().slot=index;pressed('slot',index);
  const own=current().own;
  $('#model').setAttribute('aria-pressed',String(!own&&index!==3));
  $('#preview').setAttribute('aria-pressed',String(own&&index!==3));
  $('#preview').disabled=!current().text.trim();
  $('#bridge').hidden=own||index===3;
  $('#myBridge').hidden=!own||index===3;
  $('#myBridge').textContent=current().text;
  const note=own?$('#myBridge'):$('#bridge');
  $('.record').insertBefore(note,[$('#first'),$('#last')][index]||null);
  put('#fit',own&&index!==3?prompts[index]:fits[index]);
}
bind('slot',insert);
$('#draft').oninput=e=>{
  current().text=e.target.value;
  if(!current().text.trim()&&current().own){current().own=false;current().slot=3}
  insert(current().slot);
};
$('#defense').oninput=e=>current().why=e.target.value;
function chooseNote(own){
  current().own=own;
  const {slot}=current();
  insert(slot===3?1:slot);
  $('.record').scrollIntoView({block:'center',behavior:reduce.matches?'instant':'smooth'});
}
$('#preview').onclick=()=>chooseNote(true);
$('#model').onclick=()=>chooseNote(false);

function item(q,a,b,c,explain){
  return {q,options:[a,b,c],answer:0,explain};
}
const quiz=[
  item(pair('Which detail makes the first portrait an example of 空想?','第一幅画像中的哪个细节体现了“空想”？'),
    pair('The speaker never folds the paper.','说的人始终没动手折纸。'),
    pair('The speaker imagines ten designs.','说的人想出了十种设计。'),
    pair('The paper has room for a drawing.','纸上还有画图的地方。'),
    pair('Planning can be useful. The untouched sheet shows that no plan has been tried.','计划本身有用。纸上没有折痕，说明计划始终没有付诸行动。')),
  item(pair('Which habit does Hu call 死做?','胡绳所说的“死做”指哪种做法？'),
    pair('Following a routine without examining its purpose or results.','只照惯例做，不想目的和效果。'),
    pair('Practicing a difficult skill many times.','反复练习一个有难度的动作。'),
    pair('Trying a familiar method and comparing results.','试用熟悉的办法，再比较效果。'),
    pair('The problem is failing to examine the method. Careful practice may also involve a lot of repetition.','问题在于不肯审视做法。用心练习也可能需要重复很多次。')),
  item(pair('Why does the concession belong with the second portrait?','为什么要在谈到第二种人时让步？'),
    pair('Readers may already admire that person’s effort.','读者本来就可能赞赏这个人的勤奋。'),
    pair('Hu wants the reader to ignore the first portrait.','作者要读者忘掉第一种人。'),
    pair('The second person has found the best method.','第二种人已经找到了最佳方法。'),
    pair('In paragraph 3, 固然 acknowledges the value of hard work. 但是 introduces the point that you also need to think about whether your method works.','第3段用“固然”肯定勤奋。接着用“但是”指出，光勤奋还不够，还得想想做法对不对。')),
  item(pair('Which statement covers both halves of the essay?','哪一项能统领文章前后两部分？'),
    pair('Thinking and doing must work together.','想和做必须联系起来。'),
    pair('Watching a swimmer can suggest a plan.','观察游泳的人可以得到启发。'),
    pair('People should spend more hours practicing.','人们应该多花几个小时练习。'),
    pair('Paragraph 5 answers both opening problems. It also prepares us for swimming and everyday learning.','第5段的主张回应了开头的两个问题。它还引出了游泳和日常学习的例子。')),
  item(pair('What does “alone” do in “Observation alone won’t do”?','“光靠观察还不够”里的“光靠”起什么作用？'),
    pair('It leaves observation useful but shows a need for action.','它承认观察有用，同时点出还需行动。'),
    pair('It tells the reader to observe without company.','它要求读者独自观察。'),
    pair('It tells the reader to skip observation.','它要求读者省去观察。'),
    pair('Paragraph 6 starts with observing real things. The swimmer then needs experience that watching cannot supply.','第6段先写观察实际事物。接着指出，学游泳还需要旁观得不到的经验。')),
  item(pair('What is missing from “Think first, then act”?','“先想，再做”漏掉了哪层意思？'),
    pair('The outcome can test and reshape the idea.','行动结果能检验并改变想法。'),
    pair('A plan may guide the first action.','计划可以指导第一次行动。'),
    pair('Thinking can come before a trial.','人可以在动手前先思考。'),
    pair('Paragraph 7 reverses the subjects. The second clause shows why a result matters for thought.','第7段把两个分句的主语调换了位置。后一句说明行动结果对想法有什么用。')),
  item(pair('Why bring in a second math problem in paragraph 8?','第8段为什么特意写第二道同类数学题？'),
    pair('It reveals whether the student can reuse an idea.','它能检验学生能否把所学用到新题上。'),
    pair('It proves the first answer was wrong.','它证明第一题算错了。'),
    pair('It shows that formulas quickly become outdated.','它说明公式很快就过时了。'),
    pair('Remembering a formula helped once. Applying it in a new case calls for understanding when it fits.','记住公式帮学生算出了一道题。换一道题，就要理解这个公式在什么情况下适用。')),
  item(pair('Which sentence best links the first poster result to the redesign?','哪一句最能把初稿试读结果和改稿联系起来？'),
    pair('Four readers missed the time, so larger type is worth testing.','四人没找到时间，值得试试放大字号。'),
    pair('The second group also had five readers.','第二组也有五名读者。'),
    pair('All posters need the largest possible type.','所有海报都要用最大的字。'),
    pair('Four readers missed the time. That gives us a reason to test larger type. Reporting the group size alone explains nothing. One poster cannot establish a rule for all posters.','漏看的人多，才有了改字号再试的理由。只报人数没解释联系。推到所有海报又超出了证据范围。'))
];
Lab.quiz($('#quiz'),quiz);
const question=$('#quiz .qtext'),next=$('#quiz .qnext');
question.tabIndex=-1;
$('#quiz .feedback').setAttribute('role','status');
$('#quiz .explain').id='explanation';
next.setAttribute('aria-describedby','explanation');
$('#quiz').addEventListener('click',e=>{
  if(e.target===next){
    question.focus({preventScroll:true});
    const box=question.getBoundingClientRect();
    if(box.top<70||box.bottom>innerHeight)question.scrollIntoView({block:'start',behavior:'instant'});
  }
  else if(e.target.closest('.opt')&&!e.detail)next.focus();
});

const std=pair('Chinese Language Arts · Grade 9, Volume 1 · Georgia 7.T.T.3','统编语文九年级上册 · 美国佐治亚州 7.T.T.3');
Lab.ready(()=>{
  // Before publication, the shared catalog filters this page out of its navigation list.
  if(!Lab.topic && Lab.subject){
    const topic=Lab.subject.all?.find(t=>t.id===document.body.dataset.topic);
    if(topic){
      Lab.topic=topic;
      const crumb=document.createElement('span');
      crumb.className='t';
      crumb.dataset.zh=topic.zh;crumb.dataset.en=topic.en;crumb.textContent=L(topic);
      $('.lab-nav .crumb')?.append(crumb);
    }
  }
  sync();
});
Lab.onLang(()=>{
  endDrag(true);silence();renderPool();move(place);read(line);lens(zoom);print(version);insert(current().slot);
  const crumb=$('.lab-nav .crumb a');
  if(crumb&&Lab.subject)crumb.setAttribute('aria-label',L(Lab.subject));
  $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  $('#draft').value=current().text;
  $('#defense').value=current().why;
  if($('.lab-footer p'))put('.lab-footer p',std);
});

// Collect both visible and unvisited states without stepping through the interactive controls.
// The moving step number and the learner's writing never enter this inventory.
function clips(){
  const lang=Lab.lang, unique=new Map();
  function add(text,language=lang){
    if(text?.trim())unique.set(language+'|'+text,[text.trim(),language]);
  }
  // Include the reader's actual language and chunk boundaries for every unseen panel.
  const probe=document.createElement('p');
  function register(t){
    add(t);
    probe.textContent=t;
    const units=Lab.readUnits?.(probe);
    units?.parts.forEach(part=>add(part,units.lang));
  }
  pool.forEach(p=>register(L(p)));
  if(Lab.topic)add(L(Lab.topic));
  for(const section of $$('main [data-nav]'))add(lang==='zh'?section.dataset.navZh:section.dataset.nav);
  for(const [,original] of lines)add(original,'zh');
  add('能够苦干固然是好的','zh');
  for(const el of $$('header.hero [data-zh],main [data-zh]'))register(lang==='zh'?el.dataset.zh:el.dataset.en||el.textContent);
  add($('#draft').placeholder);
  add($('#defense').placeholder);
  add('CC BY 2.0','en');
  [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again].forEach(p=>add(L(p)));
  quiz.forEach(q=>add(L(Lab.UI.wrong)+L(q.options[q.answer])));
  if(Lab.blockTexts){
    for(const root of [$('.hero'),$('main')])for(const [t,l] of Lab.blockTexts(root))add(t,l);
  }
  return [...unique.values()];
}
if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool(clips);
else if(Lab.readAll)Lab.readAll(clips);
})();
