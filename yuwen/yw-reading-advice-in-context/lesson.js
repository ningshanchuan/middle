(() => {
'use strict';
const {$,$$,L} = Lab;
const pool = [];
function t(en,zh){ const pair={en,zh}; pool.push(pair); return pair; }
const put = (sel,pair) => { $(sel).textContent=L(pair); };
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function settle(node){
  if(!reduced.matches) node.animate([{opacity:.55,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:280,easing:'ease-out'});
}

// The fixed sky and water are made once. Only the boat and the reflection move.
const svgNS='http://www.w3.org/2000/svg';
function shape(host,tag,attrs){
  const item=document.createElementNS(svgNS,tag);
  for(const key in attrs) item.setAttribute(key,attrs[key]);
  $(host).append(item);
  return item;
}
for(let i=1;i<=60;i++){
  shape('#stars','circle',{cx:i*151%720,cy:6+(i*i*29+i*13)%139,r:i%7===0?1.9:1,opacity:.35+i%5*.13});
}
for(let i=0;i<86;i++){
  const x=(i*173)%727,y=233+i*49%223;
  shape('#ripples','path',{d:'M'+x+' '+y+'h'+(8+i*13%67),stroke:i%3?'#9ed6d0':'#10254a',opacity:.12+i%4*.055,'stroke-width':1+i%3*.4});
}
let lastWave=-1;
const light=Array.from({length:23},(_,i)=>{
  const y=284+4.5*i;
  const width=Math.sqrt(1-((i-11)/11.1)**2)*48;
  return shape('#reflection','line',{x1:447-width,x2:447+width,y1:y,y2:y,stroke:i%3?'#ffe4a2':'#fff7cc','stroke-width':4.1});
});
const play=t('Play','播放'),pause=t('Pause','暂停'),again=t('Play again','再播放');
const beats=[
  [0,0,0,t('“Two moons” gives us a puzzle. Keep reading for a clue.','“两个月亮”留下一个谜。先往下读，找找线索。')],
  [2100,1,0,t('In the second line, a boat crosses the river. Think about how the river might explain the “two moons” in the first line.','第二句说小舟划过河面。想想这和第一句的“两个月亮”有什么关系。')],
  [2900,1,1,t('The boat approaches the reflection. Both moons are still round.','小舟渐渐靠近月影。两个月亮还都圆着。')],
  [3500,2,1,t('One moon breaks as the boat passes. The river gives us a clue.','小舟划过时，一个月亮碎了。前一句的“河面”给了我们线索。')],
  [6600,3,2,t('The first bookmark has reached line four, which mentions the hills. The close-reading bookmark is still on “only” in line three.','通读的书签到了写山头的第四句。细读的书签还停在第三句的“只有”上。')],
  [9800,3,3,t('The moon above is whole. Go back to line three and use this detail to work out which moon shattered.','山头的月亮完好无损。回到第三句，看看这说明哪个月亮碎了。')],
  [12800,3,2,t('“Only” separates the reflection from the moon above. The wake breaks the image.','“只有”把月影和真月分开了。船后的波纹打碎了倒影。')]
];
const rows=$$('#lines>div');
let elapsed=0,frame=0,last=0,playing=!reduced.matches,visible=true,beat=-1;
const time=$('#time'),duration=Number(time.max)*100;
let scrub=null;
function showTime(force){
  const step=Math.floor(elapsed/100);
  if(!force && time.valueAsNumber===step && $('#clock').textContent)return;
  time.valueAsNumber=step;
  const seconds=(step/10).toFixed(1);
  $('#clock').textContent=seconds+(Lab.lang==='zh'?' 秒':' s');
  time.setAttribute('aria-valuetext',seconds+(Lab.lang==='zh'?' 秒':' seconds'));
  time.style.setProperty('--progress',step/time.max*100+'%');
}
function bookmarks(){
  if(beat<0)return;
  for(const [i,id] of [[1,'#fast'],[2,'#slow']]){
    const line=rows[beats[beat][i]];
    $(id).style.transform='translateY('+(line.offsetTop+line.offsetHeight/2)+'px)';
  }
}
function draw(force=false){
  showTime(force);
  const current=beats.findLastIndex(b=>elapsed>=b[0]);
  if(force || current!==beat){
    beat=current;
    rows.forEach((row,i)=>{
      row.classList.toggle('quick',i===beats[beat][1]);
      row.classList.toggle('near',i===beats[beat][2]);
      const labels=[];
      if(i===beats[beat][1])labels.push('passKey');
      if(i===beats[beat][2])labels.push('closeKey');
      if(labels.length)labels.push('clue');
      const button=row.querySelector('button');
      if(labels.length)button.setAttribute('aria-describedby',labels.join(' '));
      else button.removeAttribute('aria-describedby');
    });
    bookmarks();
    put('#clue',beats[beat][3]);
  }
  // Slow down after crossing the reflection. The boat keeps moving until the last beat.
  const crossing=4350;
  const x=elapsed<crossing ? 90+357*elapsed/crossing : 447+185*(1-Math.exp(-(elapsed-crossing)/2250));
  $('#skiff').setAttribute('transform','translate('+x+' '+(335+Math.sin(elapsed*.003)*1.6)+')');
  const wave=Math.max(0,Math.min(1,(elapsed-3500)/900));
  light.forEach((line,i)=>{
    const swing=Math.sin(i*8.2+elapsed*.0025);
    const offset=swing*(1.8+wave*(17+i*.8));
    line.setAttribute('transform','translate('+offset+' '+wave*(i-11)*2.9+')');
    if(wave!==lastWave)line.setAttribute('opacity',.94-wave*(i%4)*.17);
  });
  lastWave=wave;
}
function tick(now){
  elapsed=Math.min(duration,elapsed+Math.max(0,now-last)); last=now;
  draw();
  if(elapsed===duration){ playing=false; schedule(); }
  else frame=requestAnimationFrame(tick);
}
function schedule(){
  cancelAnimationFrame(frame);
  put('#play',playing?pause:elapsed===duration?again:play);
  if(playing && visible && !document.hidden){last=performance.now();frame=requestAnimationFrame(tick);}
}
function seek(ms,run){
  playing=run; elapsed=ms; draw(true); schedule();
}
$('#play').onclick=()=>seek(elapsed===duration?0:elapsed,!playing);
$('#reset').onclick=()=>seek(0,false);
$('#replay').onclick=()=>seek(0,true);
rows.forEach((row,i)=>row.querySelector('button').onclick=()=>seek([0,3000,5100,9800][i],false));
// Use native range input for the keyboard. A pointer preview is committed only on release.
function preview(e){
  const rect=time.getBoundingClientRect();
  const fraction=Math.max(0,Math.min(1,(e.clientX-rect.left-10)/(rect.width-20)));
  elapsed=Math.round(fraction*time.max)*100;
  draw();
}
time.oninput=()=>seek(time.valueAsNumber*100,false);
time.onpointerdown=e=>{
  if(e.button!==0 || scrub)return;
  e.preventDefault();
  time.focus({preventScroll:true});
  time.setPointerCapture(e.pointerId);
  scrub={id:e.pointerId,elapsed,playing};
  playing=false;
  schedule();preview(e);
};
time.onpointermove=e=>{if(scrub?.id===e.pointerId)preview(e);};
time.onpointerup=e=>{
  if(scrub?.id!==e.pointerId)return;
  preview(e);scrub=null;schedule();
};
function cancelPreview(){
  if(!scrub)return;
  const start=scrub;
  scrub=null;
  if(time.hasPointerCapture(start.id))time.releasePointerCapture(start.id);
  seek(start.elapsed,start.playing);
}
time.onpointercancel=time.onlostpointercapture=time.onblur=cancelPreview;
time.onkeydown=e=>{if(e.key==='Escape')cancelPreview();};
new ResizeObserver(bookmarks).observe($('#lines'));
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;schedule();}).observe($('.spread'));
document.addEventListener('visibilitychange',schedule);
reduced.addEventListener('change',()=>{if(reduced.matches){playing=false;schedule();}});

// Context on either side of Tao's four characters.
const folds=[
  ['不求甚解','不求甚解',
    t('He did not insist on understanding every detail.','他不强求把每个细节都弄懂。'),
    t('甚 · Thoroughly','甚 · 深入、透彻'),
    t('“甚” tells us how deeply he expects to understand. The fragment leaves out whether he enjoys books.','“甚”说的是理解的深浅。单看这四个字，还看不出他是否爱读书。'),
    t('The objection','常见的反对意见'),
    t('Leaving any detail unclear is always a bad habit.','无论遇到什么问题，不求甚解总是坏习惯。')],
  ['好读书，不求甚解','好读书',
    t('He loved reading and did not insist on understanding every detail.','他爱读书，不强求把每个细节都弄懂。'),
    t('好读书 · To love reading','好（hào）· 喜爱'),
    t('The opening tells us that Mr. Five Willows enjoys books. Quoting just the last four characters leaves out the fact that he likes reading.','前面三个字点明，五柳先生爱读书。只摘后面四个字，读者就不知道他喜欢读书。'),
    t('One doubt remains','还有一处疑问'),
    t('He likes reading. We still need evidence that he cares about meaning.','他确实爱读书。还得看看，他在不在意读懂书中的意思。')],
  ['好读书，不求甚解；每有会意，便欣然忘食。','会意',
    t('He loved reading without insisting on every detail. Whenever he grasped the meaning, he was so happy he forgot to eat.','他爱读书，不强求处处读透。每当领会了书中的意思，他就高兴得忘了吃饭。'),
    t('会意 · Grasp the meaning','会意 · 领会书中的意思'),
    t('Forgetting a meal shows how much understanding delights him. The second half changes how we hear the first.','连吃饭都忘了，可见读懂书让他多么高兴。后半句让我们重新理解前半句。'),
    t('Ma challenges “always”','马南邨反驳的是一概否定'),
    t('A reader can care deeply and still leave a detail for later. This exception challenges a blanket judgment.','重视会意的人，也可能把一处难点留到以后。这个例子就能反驳一概否定的说法。')]
];
let fold=0;
function highlight(id,text,word){
  const node=$(id);
  if(!word){node.textContent=text;return;}
  const [before,after]=text.split(word),mark=document.createElement('mark');
  mark.textContent=word;
  node.replaceChildren(before,mark,after);
}
function unfold(){
  const [text,word,...notes]=folds[fold];
  highlight('#original',text,word);
  if(fold===2){
    const before=$('#original').firstChild;
    before.splitText(text.indexOf('；')+1);
    before.after(document.createElement('br'));
  }
  ['#gloss','#focusWord','#focusNote','#scope','#target'].forEach((id,i)=>put(id,notes[i]));
  $$('[data-fold]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===fold)));
}
$$('[data-fold]').forEach((button,i)=>button.onclick=()=>{
  fold=i; unfold(); settle($('#original')); settle($('.margin'));
});

// Each fruit travels to its own row, with a reversible six-page illustration.
const dishes=[
  [t('Read selected parts · 2 of 6 pages','选读部分 · 读了六页中的两页'),
   t('Taste · A small sample','浅尝 · 选取一部分'),
   t('Open a cookbook to the two pages about folding dumplings. Even a small selection can reward close attention.','想找包饺子的方法，就翻到食谱里的那两页。只读一小部分，也可以读得很细。')],
  [t('Skim for the gist · 6 pages at a glance','大体浏览 · 六页都扫一眼'),
   t('Swallow · A broad view','吞食 · 大致看一遍'),
   t('Skim a festival program to see what’s on. You might notice a puppet show without remembering its starting time.','翻翻艺术节节目单，看看有哪些演出。你会注意到有木偶戏，未必记得几点开场。')],
  [t('Study the whole · 6 pages with notes','全篇精读 · 六页都圈点'),
   t('Chew and digest · Work through the whole','咀嚼消化 · 全篇用心读'),
   t('To perform a short play, read every scene carefully. A pause in the ending might echo the opening line.','排一出短剧，就把每一场都读仔细。结尾的一次停顿，也许正好呼应开场白。')]
];
const examples=[t('Recipe','食谱'),t('Program','节目单'),t('Play script','剧本')];
const dishesUI=$$('[data-dish]');
const served=[true,false,false];
function moveFruit(){
  dishesUI.forEach((b,i)=>{
    const shift=served[i]?b.querySelector('.track').offsetWidth+5:0;
    b.querySelector('.fruit').style.transform='translateX('+shift+'px)';
  });
}
function serve(){
  dishesUI.forEach((b,i)=>{
    b.setAttribute('aria-pressed',String(served[i]));
    b.querySelector('.example').textContent=served[i]?L(examples[i]):'';
    put('#method'+i,served[i]?dishes[i][0]:dishes[i][1]);
    const note=$('#note'+i);
    note.hidden=!served[i];
    note.textContent=served[i]?L(dishes[i][2]):'';
    b.setAttribute('aria-describedby','method'+i+(served[i]?' note'+i:''));
  });
  moveFruit();
}
dishesUI.forEach((b,i)=>{
  const example=document.createElement('span');
  example.className='example';
  example.setAttribute('aria-hidden','true');
  b.append(example);
  const note=document.createElement('p');
  note.id='note'+i;
  note.className='dish-note';
  note.setAttribute('role','status');
  $('#method'+i).after(note);
  for(let j=0;j<6;j++){
    const page=document.createElement('i');
    if(i>0 || j===2 || j===3)page.classList.add('seen');
    if(i===2)page.classList.add('study');
    b.querySelector('.pages').append(page);
  }
  b.onclick=()=>{
    served[i]=!served[i];
    serve();
    if(served[i])settle(note);
  };
});
new ResizeObserver(moveFruit).observe($('.dishes'));
$('#all').onclick=()=>{served.fill(true);serve();};
$('#clear').onclick=()=>{served.fill(false);serve();};

const purposes=[
  [t('Read to the end before puzzling over “two.” Link the hills to the river to see why Lin counted twice.','先读到结尾，再想“两个”。把山头和河面连起来，就明白小林为什么数出了两个。'),
   t('For a quick retelling, skim the whole scene. Reading just the first line would leave out the boat.','只想讲个大概，可以浏览全段。只读第一句，就会漏掉小船。')],
  [t('Reread “shattered” beside “stayed round.” The last line helps you decide what broke.','把“碎了”和“还是圆的”对着读。末句帮助我们判断碎的是什么。'),
   t('To explain “shattered,” read each line closely and see how it connects to the ending.','要解释“碎”字，就逐句细读，找出每一句和结尾的联系。')]
];
const versions=[
  [t('Only one moon shattered.','只有一个月亮碎了。'),t('Remove “only”','拿掉“只有”'),
   t('“Only” stresses that just one moon breaks. For a retelling, it’s enough to say that the reflection breaks as the boat passes.','“只有”强调碎的是其中一个月亮。复述时，说清小舟经过时倒影碎了就够了。'),
   t('“Only” rules out both moons breaking together. The last line names the one that survived.','“只有”排除了两个月亮一起碎的可能。末句点明了哪一个还圆着。')],
  [t('One moon shattered.','一个月亮碎了。'),t('Restore “only”','放回“只有”'),
   t('With “only” removed, the same main event happens. The reflection breaks as the boat passes.','删去“只有”后，主要情节没变：小舟经过时，水中的倒影碎了。'),
   t('Without “only,” line three puts less emphasis on “one.” The last line still makes it clear that one moon stayed whole.','去掉“只有”后，第三句少了对“一个”的强调。末句仍然点明，山头的月亮还圆着。')]
];
let pass=0,cut=0;
function revise(){
  const v=versions[cut];
  $$('[data-pass]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===pass)));
  highlight('#testLine',L(v[0]),cut?'':Lab.lang==='zh'?'只有':'Only');
  put('#cut',v[1]);put('#analysis',v[2+pass]);
  put('#ma',purposes[pass][0]);put('#francis',purposes[pass][1]);
}
$$('[data-pass]').forEach((b,i)=>b.onclick=()=>{pass=i;revise();settle($('.voices'));});
$('#cut').onclick=()=>{cut=1-cut;revise();settle($('#testLine'));};
const alt=t('Francis Bacon holding a sheet of paper','手拿一张纸的弗朗西斯·培根');
const alignment=t('Chinese Language Arts · Grade 9, Vol. 2, Unit 4 · Georgia 7.T.T.3','统编语文九年级下册 · 第四单元　美国佐治亚州 7.T.T.3');
const baconText=$('.portrait [lang=zh]').textContent;
Lab.onLang(()=>{
  document.title=$('h1').textContent+' · '+L(Lab.UI.home);
  $('.lab-lang [data-lang=en]').setAttribute('aria-label',Lab.lang==='zh'?'切换到英语 EN':'English (EN)');
  $('.lab-lang [data-lang=zh]').setAttribute('aria-label',Lab.lang==='zh'?'中文':'Switch to Chinese 中文');
  const unit=$('.lab-footer>p');
  if(unit)unit.textContent=L(alignment);
  $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  $('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
  $('#portrait').alt=L(alt);
  draw(true);schedule();unfold();serve();revise();
});

function question(q,a,b,c,explain){return {q,options:[a,b,c],answer:0,explain};}
const quiz=[
  question(t('What claim does Ma Nancun set out to challenge?','马南邨要反驳的是哪一种说法？'),
    t('Leaving a detail unclear is always bad.','无论什么情况，不求甚解都不好。'),
    t('Important books deserve a second reading.','重要的书值得反复阅读。'),
    t('Readers should admit what puzzles them.','读者应该承认自己有不懂的地方。'),
    t('Ma objects to the sweep of “always.” He allows for places where waiting can help.','马南邨反对一概否定。有些疑难暂时放下，反而有助于理解。')),
  question(t('Which detail best shows that Mr. Five Willows cares about understanding?','哪一处最能说明五柳先生在乎读懂书？'),
    t('Grasping the meaning makes him forget to eat.','每有会意，便欣然忘食。'),
    t('He likes to read.','好读书。'),
    t('He does not insist on every detail.','不求甚解。'),
    t('Mr. Five Willows is so happy when he understands what he reads that he forgets to eat. That shows how much understanding matters to him.','读懂了就高兴得忘了吃饭，可见五柳先生很在意读懂书中的意思。')),
  question(t('Why can one helpful pause in reading challenge “always bad”?','暂时放过疑难反而有用，为什么能反驳“总是不好”？'),
    t('A single exception breaks a rule that allows none.','“总是”容不下任何例外。'),
    t('A famous person settles every dispute.','名人的做法可以决定一切。'),
    t('One reader proves everyone reads alike.','一个读者能证明人人都这样读。'),
    t('A counterexample is a case where the rule fails. It need not describe everyone.','反例就是不符合原说法的例子。反驳绝对的判断，有一个反例就够了。')),
  question(t('A paragraph is hard to follow. Which action fits both of Ma’s lessons?','一段话读不顺，怎样做符合马南邨说的两层意思？'),
    t('Mark the gap, read on and return with more context.','承认没懂，做个记号，读完再联系前后看。'),
    t('Skip it for good and claim you understood it.','永远跳过，却说已经读懂。'),
    t('Copy one phrase repeatedly and ignore the ending.','反复抄一个短语，不看结尾。'),
    t('Marking uncertainty shows humility. Returning with context helps you understand the whole.','标出疑处体现虚心。联系前后再读，有助于把握大意。')),
  question(t('You read just the section about trains in a travel guide. Which image fits?','旅行指南里，你只选读火车那一节。最贴近哪个比喻？'),
    t('Tasting','浅尝'),t('Swallowing','吞食'),t('Chewing and digesting the whole','咀嚼消化'),
    t('Tasting means selecting part of a book. The clue is how much you chose.','浅尝指选读一部分。关键线索是只读其中一节。')),
  question(t('Two people reach the last page. What distinguishes chewing from swallowing?','两个人都翻到了末页。什么能区分“咀嚼消化”和“吞食”？'),
    t('Careful attention throughout the book','是否从头到尾都用心细读'),
    t('The number of chapters printed','书上印了多少章'),
    t('Whether they started before lunch','是否在午餐前开始读'),
    t('A skim can reach the end too. Chewing means working carefully through the entire text.','浏览也能翻到结尾。咀嚼消化要全读，还得用心读。')),
  question(t('Which word limits Bacon’s advice to study books with full attention?','哪个词限定了培根建议全神贯注细读的书的范围？'),
    t('Few','少数'),t('Books','书'),t('Digested','消化'),
    t('“Few” identifies the group. “Digested” describes the effort that group calls for.','“少数”限定了范围。“消化”说明读这一类书要下的功夫。')),
  question(t('Which recommendation gives both a condition and a reason?','哪一句建议既说清条件，又给出理由？'),
    t('When explaining “shattered,” reread the ending because it tells us which moon stayed whole.','要解释“碎”，就重读结尾，因为它交代了哪个月亮还圆着。'),
    t('Read everything slowly because slow reading is best.','所有内容都要慢读，因为慢读最好。'),
    t('When explaining “shattered,” read the ending again.','要解释“碎”，就再读一遍结尾。'),
    t('The purpose sets the condition. The detail about the round moon explains why rereading helps.','赏析这个字是条件。结尾写月亮还圆着，说明了为什么值得回读。'))
];
const check=$('#quiz');
Lab.quiz(check,quiz,{count:quiz.length,pool:quiz});
const prompt=$('.qtext',check),next=$('.qnext',check);
prompt.tabIndex=-1;
prompt.id='question';
$('.opts',check).setAttribute('role','group');
$('.opts',check).setAttribute('aria-labelledby',prompt.id);
$('.feedback',check).setAttribute('role','status');
$('.explain',check).id='reason';
next.setAttribute('aria-describedby','reason');
check.addEventListener('click',e=>{
  // Lab.quiz disables the chosen option and replaces the question on Next.
  if(e.target.closest('.opt'))next.focus({preventScroll:e.detail!==0});
  if(e.target===next)prompt.focus();
});

// The movie uses seven authored notes, never a clip for each animation frame.
function clips(){
  const strings=new Set(pool.map(L));
  for(const el of $$('header.hero [data-zh],main [data-zh]')){
    strings.add(Lab.lang==='zh'?el.dataset.zh:el.dataset.en || el.textContent);
  }
  for(const box of $$('textarea'))strings.add(box.placeholder);
  for(const q of quiz)strings.add(L(Lab.UI.wrong)+L(q.options[q.answer]));
  for(const ui of [Lab.UI.right,Lab.UI.again,Lab.UI.nextQ])strings.add(L(ui));
  const rows=[...strings].map(text=>[text,Lab.lang]);
  for(const [text] of folds)rows.push([text,'zh',{style:'wenyan',work:'五柳先生传'}]);
  rows.push([baconText,'zh',{style:'prose',work:'谈读书'}],
            [$('.portrait [lang=en]').textContent,'en']);
  if(Lab.blockTexts)rows.push(...Lab.blockTexts($('.hero')), ...Lab.blockTexts($('main')));
  return rows;
}
if(window.Lab && Lab.collectAll && Lab.registerPool)Lab.registerPool(clips);
else if(Lab.readAll)Lab.readAll(clips);
})();
