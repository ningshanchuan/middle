/* Original teaching paraphrases. Paragraph locations follow the linked PEP text. */
(() => {
'use strict';
const $ = s => document.querySelector(s);
const B = (en, zh) => ({en, zh});
const L = x => Lab.L(x);
const put = (id, value) => { $(id).textContent = L(value); };
const fixed = {
  play:B('▶ Play', '▶ 播放'), pause:B('Ⅱ Pause', 'Ⅱ 暂停'),
  widen:B('See successive springs ↗','看看一次次春回 ↗'), narrow:B('Return to one lifetime ↙','回看个人的一生 ↙'),
  replayReading:B('▶ Replay this outline', '▶ 回放当前提纲'), pauseReading:B('Ⅱ Pause outline', 'Ⅱ 暂停提纲'),
  resumeReading:B('▶ Continue outline', '▶ 继续提纲'),
  showSample:B('Show sample note','显示示例笔记'), hideSample:B('Hide sample note','收起示例笔记'),
  notesCleared:B('Notes cleared. You can write again below the sample.','笔记已清空。可在示例下方重新填写。'),
  removeTurn:B('Temporarily hide the turn', '暂时遮住转折'), restoreTurn:B('Restore the turn', '显示转折'),
  turnPresent:B('The turn connects the opening concern to a wider view. The grass example develops that response.', '转折把开篇的感慨接到更大的范围。小草的例子接着说明这一回应。'),
  turnHidden:B('The outline now jumps from a person’s limited time to grass. The reason for this change is less explicit.', '提纲直接从个人岁月跳到小草。改变观察范围的理由不够明确。'),
  selectHint:B('Select a passage, then connect it to a claim. The explanation will describe that connection.', '先选内容卡，再点观点。下面会说明这条连接的依据。'),
  intro:B('The opening considers the limits of an individual lifetime.', '开篇讨论个人一生的有限。'),
  pivot:B('The turn invites a wider view: consider life continuing beyond one individual.', '转折提出更大的观察范围：看个体之外生命的延续。'),
  close:B('The later claim gathers the examples into a view of life continuing. The ending returns to fading individuals.', '后段把例子归拢为生命延续的认识。结尾又回应个体的凋谢。'),
  beginning:B('Opening', '开篇'), turn:B('Turn', '转折'), later:B('Later claim and ending', '后段观点与结尾'),
  sampleOpening:B('Opening: A person’s lifetime is limited. This establishes the concern that the essay will answer.', '开篇：个人拥有的岁月有限。这提出了后文要回应的感慨。'),
  sampleExample:B('Examples: Grass reappears after winter, and calves bring a lively spring scene. These images illustrate continuity.', '例子：冬后又见小草，春天又见活泼的小牛犊。这些形象表现生命的延续。'),
  sampleEnding:B('Later claim: Considering life together leads to an idea of permanence. The ending connects this to individual fading.', '后段：合起来看生命，得出生命永久的认识。结尾把它与个体凋谢联系起来。'),
  sampleTurn:B('Location: The first sentence of paragraph 2. “Yet” changes the attitude; “about this” refers to the opening. The following sentences widen the scope.', '位置：第2段首句。“却”改变语气，“为此”接着开篇。随后的句子扩大观察范围。'),
  structure:B('Reading structure', '阅读结构'),
  boardLabel:B('Passage-to-claim connections', '内容卡与观点的连接'),
};
const steps = [
  {short:B('Opening','开篇'),title:B('One person’s limited time','个人有限的一生'),text:B('The opening dwells on time that cannot return. Its examples concern changes within an individual life.','开篇感慨时间流逝不返。所举内容围绕个人一生的变化。'),scope:B('An individual','个体'),scene:B('One lifetime in focus','观察个人的一生'),para:1},
  {short:B('Turn','转折'),title:B('The direction changes','行文方向改变'),text:B('Paragraph 2 responds to that concern. It invites readers to consider life beyond a single person.','第2段回应开篇的感慨，接着引导读者观察个体之外的生命。'),scope:B('Beginning to widen','开始扩大'),scene:B('A wider view begins','开始扩大观察范围'),para:2},
  {short:B('Grass','小草'),title:B('Grass appears after winter','冬后又出现小草'),text:B('Returning spring grass gives the idea of continuity a familiar image. The paragraph now considers life continuing.','春回时又见小草，为延续的意思提供熟悉的形象。段落开始看生命的延续。'),scope:B('Life across successive springs','一次次春回中的生命'),scene:B('Successive springs · schematic','一次次春回 · 示意'),para:2},
  {short:B('Calves','小牛犊'),title:B('A second image of vitality','另一个表现生机的形象'),text:B('Calves on a spring hillside add an animal example. Their lively movement strengthens the paragraph’s affirmative tone.','春天山坡上的小牛犊补充了动物的例子。活泼的动作加强了段落肯定生命的语气。'),scope:B('Plant and animal life','植物与动物的生命'),scene:B('Grass and calves in the passage','段落中的小草与小牛犊'),para:2},
  {short:B('Claim','观点'),title:B('The examples lead to a wider claim','例子引向整体的认识'),text:B('Paragraph 3 distinguishes individuals from life considered together. Later paragraphs praise life and return to individual fading.','第3段区分个体与生命整体。后文赞美生命，并再次写到个体的凋谢。'),scope:B('Life considered as a whole','生命整体'),scene:B('Life as a whole · schematic','生命整体 · 示意'),para:3}
];
const passages = [
 {title:B('Changes in one life','一个人的变化'),text:B('The opening describes time passing and bodily changes.','开篇写时间流逝和身体变化。'),reading:B('Within one life, time passes and the body changes. The opening emphasizes limits.','个人的一生中，岁月流逝，身体改变。开篇重在写有限。'),label:B('Opening detail','开篇细节')},
 {title:B('Grass after winter','冬后的小草'),text:B('After winter, grass appears in the spring wind.','冬天过去，小草又迎着春风出现。'),reading:B('Grass appears again after winter. Its returning presence gives continuity a concrete image.','冬后又见小草。反复出现的形象，使生命延续的意思变得具体。'),label:B('Example: grass','例子：小草')},
 {title:B('Calves on a hillside','山坡上的小牛犊'),text:B('Calves move about in a spring hillside scene.','春天的山坡上，小牛犊活泼地跳动。'),reading:B('Calves leap about on the spring hillside. This animal image adds to the sense of continuing vitality.','小牛犊在春天山坡上活泼跳动。动物的形象补充了生命延续的意思。'),label:B('Example: calves','例子：小牛犊')}
];
const claims = [
 {title:B('A person’s time is limited','个人岁月有限'),text:B('The opening concern','开篇的感慨'),short:B('Limited time','岁月有限')},
 {title:B('Life continues as a whole','生命整体延续'),text:B('The wider claim developed later','后文归拢的认识'),short:B('Life continuing','生命延续')}
];
const connectionNotes = [
 [B('This connection follows the opening. Bodily changes and passing time develop the idea of an individual’s limits.','这条连接顺着开篇的意思。身体变化与时间流逝，都在说明个人一生有限。'),B('This connection needs a bridge. An individual’s changes establish the opening concern; the later examples introduce continuity.','这条连接还需要过渡。个人的变化提出开篇感慨，后面的例子才引出延续的意思。')],
 [B('A blade of grass can be considered individually. Here, however, repeated springtime appearance emphasizes a wider continuity.','可以单看一株小草的生命。不过，此段写春回时又见小草，重在表现更大范围的延续。'),B('This connection follows paragraph 2. Grass appearing again after winter makes continuity visible to the reader.','这条连接符合第2段的展开。冬后又出现的小草，使读者看见生命延续的形象。')],
 [B('The paragraph does not trace one calf’s entire lifetime. Its lively spring scene contributes to the wider view of life.','此段没有追写一头牛的一生。春天的活泼场景，服务于生命整体的认识。'),B('This connection follows the paragraph’s movement. The calf scene adds animal vitality to the example of returning grass.','这条连接顺着段落的思路。小牛犊的生机，补充了小草春回的例子。')]
];
const words = [
 {tab:B('Joyful grass','小草的欢乐'),title:B('Giving grass a human feeling','把人的情感赋予小草'),kind:B('Personification','拟人'),text:B('The writer treats grass as if it can feel joy. This makes the scene lively and conveys his attitude.','作者赋予小草欢乐的情感，使场景显出生机，也传达自己的态度。'),limit:B('Personification does not show that grass experiences human joy.','拟人的写法不能证明小草具有人的欢乐。')},
 {tab:B('Distant time','遥远的时间'),title:B('Extending the view far in time','把目光放到很远的时间'),kind:B('Rhetorical emphasis','修辞性的强调'),text:B('The passage reaches far into the past and future. The large time span emphasizes continuity.','段落把时间推向遥远的过去与未来。很大的时间跨度，强调生命延续的意思。'),limit:B('The passage gives no dated observations or method for testing that time span.','文中没有为这一跨度提供观测日期或验证方法。')},
 {tab:B('Permanent life','永久的生命'),title:B('Reading the title with paragraph 3','联系第3段读标题'),kind:B('Scope','观察范围'),text:B('Paragraph 3 considers life together. This helps explain how the title can coexist with individual fading.','第3段合起来看生命。联系这一范围，就能理解标题与个体凋谢的关系。'),limit:B('This literary claim does not establish that any individual organism is immortal.','这一文学认识不能证明任何单个生物永生。')}
];
const Q = (en,zh,opts,answer,exEn,exZh) => ({q:B(en,zh),options:opts.map(x=>B(...x)),answer,explain:B(exEn,exZh)});
const quiz = [
 Q('What does the opening mainly consider?','开篇主要观察什么？', [['One person’s limited lifetime','个人有限的一生'],['A calf’s growth rate','小牛犊的生长速度'],['The age of a meadow','草地的年龄'],['The origin of plant species','植物种类的起源']],0,'Its details concern passing time and changes in an individual life.','开篇的细节围绕时间流逝与个人的变化。'),
 Q('Where does the main turn begin?','主要转折从哪里开始？', [['The photo caption','照片图注'],['The first sentence of paragraph 2','第2段首句'],['Only the final sentence','只在结尾一句'],['Before the essay begins','文章开始之前']],1,'Paragraph 2 responds to the opening concern, then introduces a wider view.','第2段回应开篇的感慨，随后引入更大的观察范围。'),
 Q('What does the backward reference in the turning sentence connect to?','转折句中的“为此”接着什么内容？', [['The calves’ golden fur','小牛犊的金黄茸毛'],['The date of the photograph','照片的拍摄日期'],['The limits of a personal lifetime','个人生命有限'],['The arrangement of quiz options','小测选项的排列']],2,'The phrase points back to the previous paragraph’s concern about time and personal life.','“为此”回指上一段对时间流逝、个人生命有限的感慨。'),
 Q('How does returning grass develop the paragraph?','小草春回怎样帮助段落展开？', [['It proves one blade lives forever','证明一株草永生'],['It measures all plant lifetimes','测量所有植物的寿命'],['It gives the meadow’s exact age','给出草地的准确年龄'],['It gives continuity a concrete image','给生命延续提供具体形象']],3,'An example lets readers picture the wider idea. It does not measure an individual lifespan.','例子使读者能想象更大的意思，并没有测量个体寿命。'),
 Q('What remains when grass and calves exchange places in the outline?','提纲中对调小草与小牛犊后，什么仍保留？', [['Their shared support for vitality and continuity','共同表现生机与延续'],['The exact original order','原文的准确次序'],['A record of the same animal over time','同一只动物的长期记录'],['A scientific proof of immortality','永生的科学证明']],0,'The first image changes. Both examples still develop the wider idea in the same paragraph.','先出现的形象变了。两个例子仍共同说明同段中更大的意思。'),
 Q('Which statement separates expression from scientific evidence?','哪一句分清了文学表达与科学证据？', [['A personified plant must have human feelings','被拟人的植物一定有人的情感'],['A large rhetorical time span needs independent evidence if tested scientifically','修辞写出的漫长时间，若作科学判断还需独立证据'],['A picture proves future events','照片能证明未来的事情'],['A literary title measures lifespan','文学标题能测量寿命']],1,'Literary wording develops meaning and tone. A scientific claim also needs observations and a method.','文学措辞表达意思与语气。科学判断还需要观察材料和验证方法。'),
 Q('How does the later claim answer the opening?','后段的认识怎样回应开篇？', [['It gives a way to recover every lost year','给出找回所有岁月的方法'],['It denies every change in the body','否认身体的一切变化'],['It widens the scope from individuals to life together','把观察范围从个体扩大到生命整体'],['It replaces the essay with a grass survey','把文章改成草地调查']],2,'Paragraph 3 explicitly considers life together. That shift helps explain the essay’s movement toward praise.','第3段明确合起来看生命。这一变化解释了文章为什么转向赞美生命。'),
 Q('Which reading note explains structure?','哪份笔记说明了文章结构？', [['The grass is green and the calf is small','小草是绿色的，小牛犊很小'],['The author uses several nouns','作者用了几个名词'],['The picture contains a moon','图中有一轮月亮'],['The opening raises limits; examples widen the view; the later claim gathers their meaning','开篇写有限，例子扩大范围，后段归拢认识']],3,'A structure note explains the work each part does and how the parts connect.','结构笔记需要说明各部分的作用，以及它们怎样连接。')
];

let step = 0, playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let turnHidden = false, chosen = 1, order = [1,2], links = [0,1,1], word = 0;
let readingIndex = -1, readingPlaying = false, dragId = null, notesCleared = false;
let lastTick = 0, lastReadTick = 0, heroVisible = true, boardVisible = false;

function renderHero() {
 const s = steps[step];
 put('#stepTitle',s.title); put('#stepText',s.text); put('#scopeText',s.scope);put('#sceneLabel',s.scene);
 $('#meadow').dataset.step = step;
 renderMotion();
 $('#position').value = step;
 $('#positionValue').textContent = Lab.lang === 'zh' ? `第${s.para}段 · ${step+1}/5` : `Paragraph ${s.para} · ${step+1}/5`;
 $('#position').setAttribute('aria-valuetext', L(s.short));
 put('#play',playing ? fixed.pause : fixed.play);
 put('#sceneExplore',step<2 ? fixed.widen : fixed.narrow);
 $('#play').setAttribute('aria-pressed',String(playing));
 $('#near').setAttribute('aria-pressed',String(step===0)); $('#wide').setAttribute('aria-pressed',String(step===2));
 document.querySelectorAll('[data-step-button]').forEach((b,i)=>{
   b.textContent=L(steps[i].short); b.setAttribute('aria-pressed',String(step===i));
   b.setAttribute('aria-label', Lab.lang === 'zh' ? `查看：${L(steps[i].short)}` : `View: ${L(steps[i].short)}`);
 });
}
function renderMotion() {
 $('#meadow').classList.toggle('paused',!playing || !heroVisible || document.hidden);
}
function seek(n, play=false) { step=n; playing=play;lastTick=performance.now();renderHero(); }
function renderTurn() {
 $('#turnLine').classList.toggle('omitted',turnHidden);
 $('#turnLine').setAttribute('aria-hidden',String(turnHidden));
 put('#toggleTurn',turnHidden ? fixed.restoreTurn : fixed.removeTurn);
 $('#toggleTurn').setAttribute('aria-pressed',String(turnHidden));
 put('#turnEffect',turnHidden ? fixed.turnHidden : fixed.turnPresent);
}
const make = (tag, text) => {const el=document.createElement(tag);el.textContent=L(text);return el;};
function passageContents(b,i,target) {
 b.append(make('b',passages[i].title),make('span',passages[i].text));
 const label=make('span',claims[target].short);label.className='link-label';
 label.prepend(document.createTextNode('↗ '));b.append(label);
}
function claimContents(b,j) {b.append(make('b',claims[j].title),make('span',claims[j].text));}
function renderBoard() {
 const focusId=document.activeElement?.dataset.anchor;
 const host=$('#anchors');host.replaceChildren();
 [0,...order].forEach(i=>{
  const b=document.createElement('button'); b.type='button';b.className='passage';b.dataset.anchor=i;
  b.setAttribute('aria-pressed',String(i===chosen));b.draggable=i>0;
  passageContents(b,i,links[i]);
  b.onclick=()=>{chosen=i;renderBoard();};
  b.ondragstart=e=>{dragId=i;b.classList.add('dragging');e.dataTransfer.setData('text/plain',String(i));e.dataTransfer.effectAllowed='move';};
  b.ondragover=e=>{if(i>0&&dragId!==null&&i!==dragId){e.preventDefault();e.dataTransfer.dropEffect='move';}};
  b.ondrop=e=>{e.preventDefault();if(i>0&&dragId>0&&i!==dragId){swap();}dragId=null;};
  b.ondragend=()=>{dragId=null;b.classList.remove('dragging');};
  host.append(b);
 });
 const ch=$('#claims');ch.replaceChildren();
 claims.forEach((c,j)=>{
  const b=document.createElement('button');b.type='button';b.className='claim';b.dataset.claim=j;
  b.setAttribute('aria-pressed',String(links[chosen]===j));claimContents(b,j);
  b.setAttribute('aria-label', Lab.lang==='zh' ? `将${L(passages[chosen].title)}连接到${L(c.title)}` : `Connect ${L(passages[chosen].title)} to ${L(c.title)}`);
  b.onclick=()=>{links[chosen]=j;renderBoard();$(`[data-claim="${j}"]`).focus();};ch.append(b);
 });
 put('#connectionNote',connectionNotes[chosen][links[chosen]]);
 $('#linkCount').textContent=Lab.lang==='zh'?'3 条内容连接':'3 passage connections';
 $('#board').setAttribute('aria-label',L(fixed.boardLabel));
 if(focusId!==undefined) $(`[data-anchor="${focusId}"]`)?.focus({preventScroll:true});
 renderReading();requestAnimationFrame(drawConnections);
}
function drawConnections() {
 const svg=$('#connections'),board=$('#board'),r=board.getBoundingClientRect();
 if(!r.width)return;
 svg.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);svg.replaceChildren();
 [0,...order].forEach(i=>{
  const a=$(`[data-anchor="${i}"]`).getBoundingClientRect(),b=$(`[data-claim="${links[i]}"]`).getBoundingClientRect();
  const x=a.right-r.left,y=a.top+a.height/2-r.top,tx=b.left-r.left,ty=b.top+b.height/2-r.top;
  const path=document.createElementNS('http://www.w3.org/2000/svg','path');
  path.setAttribute('d',`M${x},${y} C${x+(tx-x)*.6},${y} ${tx-(tx-x)*.6},${ty} ${tx},${ty}`);
  path.classList.toggle('selected',i===chosen);path.classList.toggle('mismatch',links[i]!==[0,1,1][i]);svg.append(path);
 });
}
function readingSequence() {return [
 {label:fixed.beginning,text:fixed.intro,card:0},
 {label:fixed.turn,text:fixed.pivot},
 ...order.map(i=>({label:passages[i].label,text:passages[i].reading,card:i})),
 {label:fixed.later,text:fixed.close}
 ];}
function renderReading() {
 put('#readingPlay',readingPlaying ? fixed.pauseReading : readingIndex>=0&&readingIndex<4 ? fixed.resumeReading : fixed.replayReading);
 $('#readingPlay').setAttribute('aria-pressed',String(readingPlaying));
 document.querySelectorAll('.passage').forEach(b=>b.classList.remove('reading'));
 const strip=$('#readingStrip');strip.replaceChildren();
 if(readingIndex<0){strip.append(make('span',fixed.selectHint));return;}
 const s=readingSequence()[readingIndex];strip.append(make('b',s.label),make('span',s.text));
 if(s.card!==undefined)$(`[data-anchor="${s.card}"]`)?.classList.add('reading');
}
function swap() {order.reverse();readingPlaying=false;readingIndex=-1;renderBoard();}
function renderWord() {
 const host=$('#wordButtons');host.replaceChildren();
 words.forEach((w,i)=>{const b=make('button',w.tab);b.type='button';b.setAttribute('aria-pressed',String(word===i));b.onclick=()=>{word=i;renderWord();$('#wordButtons').children[i].focus();};host.append(b);});
 const w=words[word],box=$('#wordNote');box.replaceChildren();box.append(make('h4',w.title));
 const tag=make('span',w.kind);tag.className='tag';box.append(tag,make('p',w.text),make('p',w.limit));
}
function renderSample() {
 const host=$('#sampleNote');host.replaceChildren();
 [fixed.sampleOpening,fixed.sampleExample,fixed.sampleEnding,fixed.sampleTurn].forEach(t=>host.append(make('p',t)));
 put('#sample',host.hidden ? fixed.showSample : fixed.hideSample);
 $('#notesStatus').textContent=notesCleared ? L(fixed.notesCleared) : '';
}
function renderLanguage() {
 renderHero();renderTurn();renderBoard();renderWord();renderSample();
 $('#structureFlow').setAttribute('aria-label',L(fixed.structure));
 const img=$('#grassPhoto');img.alt=Lab.lang==='zh'?img.dataset.altZh:img.dataset.altEn;
 // Generated labels are registered as fixed teaching text; no numeric state is registered.
}
function inventory(obj,out=[]) {
 if(obj&&typeof obj==='object'){
  if(typeof obj.en==='string'&&typeof obj.zh==='string'){out.push([obj.en,'en'],[obj.zh,'zh']);}
  else Object.values(obj).forEach(x=>inventory(x,out));
 }
 return out;
}
Lab.ready(()=>{
 const buttons=$('#stepButtons');steps.forEach((s,i)=>{const b=document.createElement('button');b.type='button';b.dataset.stepButton=i;b.onclick=()=>seek(i);buttons.append(b);});
 $('#position').addEventListener('input',e=>seek(Number(e.target.value)));
 $('#play').onclick=()=>{if(step===4&&!playing)step=0;playing=!playing;lastTick=performance.now();renderHero();};
 $('#replay').onclick=()=>seek(0,true);$('#reset').onclick=()=>seek(0,false);
 $('#near').onclick=()=>seek(0);$('#wide').onclick=()=>seek(2);
 $('#sceneExplore').onclick=()=>seek(step<2?2:0);
 $('#toggleTurn').onclick=()=>{turnHidden=!turnHidden;renderTurn();};
 $('#swap').onclick=swap;
 $('#readingPlay').onclick=()=>{
  if(readingPlaying){readingPlaying=false;}else{if(readingIndex<0||readingIndex===4)readingIndex=0;readingPlaying=true;}
  lastReadTick=performance.now();renderReading();
 };
 $('#boardReset').onclick=()=>{order=[1,2];chosen=1;links=[0,1,1];readingIndex=-1;readingPlaying=false;dragId=null;renderBoard();};
 $('#sample').onclick=()=>{const open=$('#sampleNote').hidden;$('#sampleNote').hidden=!open;$('#sample').setAttribute('aria-expanded',String(open));renderSample();};
 $('#clearNotes').onclick=()=>{document.querySelectorAll('textarea').forEach(t=>t.value='');notesCleared=true;renderSample();};
 document.querySelectorAll('textarea').forEach(t=>t.addEventListener('input',()=>{notesCleared=false;$('#notesStatus').textContent='';}));
 $('#grassPhoto').onerror=()=>{$('#grassPhoto').hidden=true;$('#photoFallback').hidden=false;};
 if($('#grassPhoto').complete&&!$('#grassPhoto').naturalWidth)$('#grassPhoto').onerror();
 new ResizeObserver(drawConnections).observe($('#board'));
 const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.target.id==='exhibit'){heroVisible=e.isIntersecting;lastTick=performance.now();renderMotion();}
  if(e.target.id==='board'){boardVisible=e.isIntersecting;lastReadTick=performance.now();}
 }),{threshold:.05});observer.observe($('#exhibit'));observer.observe($('#board'));
 document.addEventListener('visibilitychange',()=>{lastTick=lastReadTick=performance.now();renderMotion();});
 matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',e=>{if(e.matches){playing=false;readingPlaying=false;renderHero();renderReading();}});
 Lab.quiz($('#questions'),quiz,{count:8});
 // Keep shared quiz counters out of the studio inventory, including the final score.
 const markQuizLive=()=>$('#questions').querySelectorAll('[data-noread]').forEach(el=>el.setAttribute('data-read-live',''));
 markQuizLive();new MutationObserver(markQuizLive).observe($('#questions'),{childList:true,subtree:true});
 const quizStatus=document.createElement('div');
 quizStatus.setAttribute('role','status');quizStatus.setAttribute('aria-atomic','true');
 const feedback=$('#questions .feedback');feedback.before(quizStatus);
 quizStatus.append(feedback,$('#questions .explain'));
 $('#questions').addEventListener('click',e=>{
  if(e.target.closest('.opt'))$('#questions .qnext').focus({preventScroll:true});
  else if(e.target.closest('.qnext'))($('#questions .opt')||$('#questions .qnext')).focus({preventScroll:true});
 });
 const pool=inventory([fixed,steps,passages,claims,connectionNotes,words,quiz]);
 // Shared feedback includes the selected question's answer; cover every fixed possibility.
 [Lab.UI.right,Lab.UI.nextQ,Lab.UI.again].forEach(t=>inventory(t,pool));
 quiz.forEach(q=>pool.push([Lab.UI.wrong.en+q.options[q.answer].en,'en'],[Lab.UI.wrong.zh+q.options[q.answer].zh,'zh']));
 // Include fixed labels and captions that the shared paragraph reader does not select.
 document.querySelectorAll('header [data-zh],main [data-zh]').forEach(el=>{
  if(!el.closest('[data-read-live],textarea,input'))pool.push([el.dataset.en??el.textContent,'en'],[el.dataset.zh,'zh']);
 });
 document.querySelectorAll('textarea[data-zh-placeholder]').forEach(el=>pool.push([el.getAttribute('placeholder'),'en'],[el.dataset.zhPlaceholder,'zh']));
 pool.push([$('#grassPhoto').dataset.altEn,'en'],[$('#grassPhoto').dataset.altZh,'zh']);
 document.querySelectorAll('[data-read-style="prose"]').forEach(el=>pool.push([el.textContent,'zh',{style:'prose',work:'永久的生命'}]));
 steps.forEach(s=>pool.push([`View: ${s.short.en}`,'en'],[`查看：${s.short.zh}`,'zh']));
 passages.forEach(p=>claims.forEach(c=>pool.push([`Connect ${p.title.en} to ${c.title.en}`,'en'],[`将${p.title.zh}连接到${c.title.zh}`,'zh'])));
 if(window.Lab&&Lab.collectAll&&Lab.registerPool)Lab.registerPool(pool);
 else if(Lab.readAll)Lab.readAll(()=>pool);
 // Match the exact combined strings used when the on-demand reader reads a card.
 if(Lab.readAll)Lab.readAll(()=>{
  if(!Lab.readUnits)return [];
  const host=document.createElement('div');host.style.cssText='position:absolute;left:-10000px;top:0;width:320px';
  document.body.append(host);const out=[];
  const collect=el=>{host.append(el);const u=Lab.readUnits(el);if(u)u.parts.forEach(t=>out.push([t,u.lang]));};
  try{
   passages.forEach((p,i)=>claims.forEach((c,j)=>{const b=document.createElement('button');b.className='passage';passageContents(b,i,j);collect(b);}));
   claims.forEach((c,j)=>{const b=document.createElement('button');b.className='claim';claimContents(b,j);collect(b);});
   readingSequence().forEach(s=>{const el=document.createElement('div');el.className='reading-strip';el.append(make('b',s.label),make('span',s.text));collect(el);});
  }finally{host.remove();}
  return out;
 });
 Lab.onLang(renderLanguage);
 renderLanguage();lastTick=performance.now();
 function tick(now){
  if(!document.hidden){
   if(playing&&heroVisible&&now-lastTick>=4600){lastTick=now;step=Math.min(4,step+1);if(step===4)playing=false;renderHero();}
   if(readingPlaying&&boardVisible&&now-lastReadTick>=4400){lastReadTick=now;readingIndex=Math.min(4,readingIndex+1);if(readingIndex===4)readingPlaying=false;renderReading();}
  }
  requestAnimationFrame(tick);
 }
 requestAnimationFrame(tick);
});
})();
