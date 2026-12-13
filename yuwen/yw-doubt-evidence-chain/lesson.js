(() => {
'use strict';
const { $, $$, L } = Lab;
const pool = [];
function t(en, zh) {
  const pair = {en, zh};
  pool.push(pair);
  return pair;
}
const show = (id, pair) => { $(id).textContent = L(pair); };
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
function arrive(node) {
  if (!reduce.matches && node.animate) node.animate([
    {transform:'translateY(7px) rotate(-.5deg)',opacity:.56},
    {transform:'none',opacity:1}
  ],{duration:320,easing:'ease-out'});
}
function pressed(nodes, index) {
  nodes.forEach((el,i) => el.setAttribute('aria-pressed', String(index === i)));
}

const records = [
  [t('疑 · Question','疑 · 提出疑问'),
   t('An old saying · Book of Rites','古代说法 · 《礼记·月令》'),
   t('“Rotting grass turns into fireflies.”','“腐草为萤。”'),
   t('Gu quotes 腐草为萤. Here 为 means “turns into.” A plant supposedly becomes an insect.','顾颉刚举了一个古书里的例子。“为”是变成的意思。照这个说法，草竟会变成虫。'),
   t('The text records a belief. We still need evidence of the change.','古书记载了这种说法。草能否变成虫，还得查证。')],
  [t('证 · Check','证 · 查找证据'),
   t('Imagined field note','模拟观察笔记 · 虚构情境'),
   t('“At dusk I saw fireflies near a pile of damp grass.”','“傍晚，我在一堆湿草旁看到了萤火虫。”'),
   t('This observer saw grass and insects. The note describes no change from one to the other.','观察者既看到了草，也看到了虫。笔记中却没有草变成虫的过程。'),
   t('We can report where the fireflies appeared. Their origin is still open.','这条记录只说明出现的地点。萤火虫的来历还不清楚。')],
  [t('辨 · Judge','辨 · 作出判断'),
   t('Life history · Xerces Society','萤火虫的生长记录 · Xerces Society'),
   t('Egg → larva → pupa → adult','卵 → 幼虫 → 蛹 → 成虫'),
   t('Fireflies are beetles. Their young hatch from eggs. A larva becomes a pupa, and an adult emerges.','萤火虫是甲虫。幼虫从卵里孵出来，随后化蛹，最后羽化为成虫。'),
   t('Fireflies can appear near grass. They do not grow from grass.','草边可以见到萤火虫。腐草变成萤火虫的说法不成立。')]
];
const playText = [t('▶ Play','▶ 播放'),t('Ⅱ Pause','Ⅱ 暂停')];
const prompts = [t('Tap the lights or press Space for the next character.','轻点萤光或按空格键，换下一个字。'),t('Swipe or press Space to scatter the lights.','划一划或按空格键，拨开萤光。')];
// Superimpose the three sheets so the longest one sets a stable height at any width.
const sheets = records.map(() => {
  const sheet = document.createElement('div');
  sheet.className = 'sheet';
  sheet.innerHTML = '<p class="folio"></p><blockquote></blockquote><p></p><p class="verdict"></p>';
  $('#slip').append(sheet);
  return sheet;
});
let stage = 0, running = !reduce.matches, timer, inView = false;
function advance() {
  clearTimeout(timer);
  if (running && inView && !document.hidden) timer = setTimeout(() => {
    stage = (stage + 1) % records.length;
    desk(true);
  }, 8500);
}
function desk(animate=false) {
  pressed($$('[data-stage]'),stage);
  sheets.forEach((node,i) => node.setAttribute('aria-hidden',String(i!==stage)));
  show('#glyph',records[stage][0]);
  $('#lights').dataset.playing = String(running);
  show('#play',playText[Number(running)]);
  show('#sweep',prompts[Number(running)]);
  $('#slip').setAttribute('aria-live',running ? 'off' : 'polite');
  if (animate) arrive($('#slip'));
  $('#lights').dispatchEvent(new CustomEvent('scene',{detail:{stage,running:running && inView && !document.hidden}}));
  advance();
}
$$('[data-stage]').forEach((button,i) => button.onclick = () => {
  stage = i;
  running = false;
  desk(true);
});
$('#lights').addEventListener('nextrecord',() => {
  if (running) return;
  stage = (stage + 1) % records.length;
  desk(true);
});
$('#play').onclick = () => { running = !running; desk(); };
reduce.addEventListener('change',() => { if (reduce.matches) { running = false; desk(); } });
document.addEventListener('visibilitychange',() => desk());
new IntersectionObserver(entries => {
  inView = entries[0].isIntersecting;
  desk();
}).observe($('#lights'));

const readings = [
  [t('¶ 1 · Cheng Yi','第1段 · 程颐'),'学者先要会疑。',
   t('Learners must first know how to question.','做学问的人，首先要懂得怎样提出疑问。'),
   t('What does it mean to know how to question?','“会疑”是什么意思？'),
   t('The key word is 会, “know how.” You can practice questioning by asking who recorded a story and what they saw.','“会”说明怀疑也有方法。比如，追问是谁记下了传说，记录者又亲眼见到了什么。'),
   t('Zhang Zai’s next line also calls for doubt. Together the two voices introduce Gu’s main claim.','第2段又引张载的话，也强调学习要敢于质疑。两句引语合在一起，点明全文的中心论点。')],
  [t('¶ 5 · Mencius','第5段 · 孟子'),'尽信书则不如无书。',
   t('Better to have no books than to trust every word blindly.','如果书上写什么就全信，还不如没有书。'),
   t('What does 尽 mean in Mencius’s warning?','孟子说的“尽”是什么意思？'),
   t('尽 means “completely.” Mencius was speaking about the Book of Documents. Gu applies the warning to all reading.','“尽”指完全。孟子说的“书”原指《尚书》。顾颉刚把这句告诫用到了平时的阅读中。'),
   t('Blind trust skips judgment. That is why the quotation supports independent reading. It gives no reason to throw books away.','盲信就省掉了辨别这一步。引语由此支持独立思考的主张。把它读成劝人弃书，就漏掉了“尽”字。')],
  [t('¶ 6 · Gu Jiegang','第6段 · 顾颉刚'),'怀疑不仅是消极方面辨伪去妄的必须步骤，也是积极方面建设新学说、启迪新发明的基本条件。',
   t('We need doubt to weed out false claims. We also need it to develop theories and inspire inventions.','怀疑能帮我们辨别真伪，还能推动创新。'),
   t('What two roles of doubt does paragraph 6 open with?','第6段首句写了怀疑的哪两种作用？'),
   t('The first half sums up how doubt keeps errors out. The second introduces how doubt helps us create something new.','“消极方面”指防止把错的当成对的，收束上文。“积极方面”指创造新知，领起下文。'),
   t('A supporting claim gives a reason for the main claim. Here Gu gives two reasons to question what we hear.','分论点是用来支撑中心论点的看法。这里的两个分论点，分别说明怀疑的两种作用。')],
  [t('¶ 2 · Zhang Zai, excerpt','第2段 · 张载（节选）'),'学则须疑。',
   t('To learn, you must question.','做学问就要有疑问。'),
   t('Why does Zhang Zai say “must”?','张载为什么用“须”字？'),
   t('须 means “must.” Cheng Yi describes a skill. Zhang Zai says learning depends on using it.','“须”是必须的意思。程颐讲的是要学会质疑，张载强调质疑必不可少。'),
   t('Read the two lines together. Gu starts with quotations that state his position. The examples that follow show why it matters.','把两句话连起来读。顾颉刚先借引语表明主张，再用事例讲清道理。') ]
];
const cues = [/会/g,/尽/g,/不仅|也是/g,/须/g];
let page = 0;
function read() {
  const [byline,original,gloss,role,meaning,linkage] = readings[page];
  const quote = $('#original');
  quote.classList.toggle('long', page === 2);
  quote.replaceChildren();
  let start = 0;
  for (const match of original.matchAll(cues[page])) {
    const highlight = document.createElement('mark');
    highlight.textContent = match[0];
    quote.append(original.slice(start,match.index),highlight);
    start = match.index + match[0].length;
  }
  quote.append(original.slice(start));
  show('#byline',byline); show('#gloss',gloss); show('#role',role);
  show('#meaning',meaning); show('#linkage',linkage);
  $$('[data-page]').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.page === page)));
}
$$('[data-page]').forEach(button => button.onclick = () => {
  page = +button.dataset.page;
  read();
  arrive($('#original'));
});

// Every passage can be read through either lens. Its position changes the marginal note.
const cards = [
  [t('¶ 3 · Firsthand or retold','第3段 · 亲见与传说'),
   t('Gu separates what people see from what they hear. That helps us decide which parts of a report need checking.','顾颉刚区分亲眼所见和听来的消息。先弄清来源，就知道哪些地方还需要核实。'),
   t('A retelling can leave out details. You can check what was left out. Gu develops that idea later.','转述可能漏掉细节。可以查一查漏掉了什么。顾颉刚到后文才着重谈这一层。')],
  [t('¶ 4 · “Grass turns into fireflies”','第4段 · “腐草为萤”'),
   t('This example puts an old claim to the test. Seeing fireflies near grass cannot establish that grass becomes an insect.','这个例子示范怎样追问旧说的依据。只见萤在草边，无法证明草会变成虫。'),
   t('The old saying can inspire a new question about how beetles develop. Gu uses it mainly to test a report.','古话也能引出关于甲虫生长的新问题。原文举这个例子，主要是为了说明怎样检验传说。')],
  [t('¶ 5 · “Trust every word”','第5段 · “尽信书”'),
   t('Mencius warns against taking every word on trust. Readers have to judge even a written account for themselves.','孟子的话提醒我们，即使白纸黑字写在书上，也要自己思考、辨别。'),
   t('A reader who questions a book can spot a problem worth exploring. The quotation alone gives no new explanation.','敢于质疑书本，才可能发现值得研究的问题。引语本身还没有提出新的解释。')],
  [t('¶ 6 · Dai asks about dates','第6段 · 戴震问年代'),
   t('The gap in time gives Dai a reason to check the commentary. The gap alone cannot disprove it.','年代相隔久，给了戴震核查注解的理由。单凭时间差，还推翻不了注解。'),
   t('Zhu Xi lived long after the author of The Great Learning. This led Dai to ask how Zhu knew what the author meant.','朱熹比《大学》的作者晚了很久。戴震因此追问，朱熹凭什么知道原意？')],
  [t('¶ 6 · Seek an answer','第6段 · 发问求解'),
   t('When checking a story, we can look for an independent record. Two copies of one story still have a single source.','核实传说时，可以找独立的记录。两本书如果抄自同一条记载，仍然只有一个来源。'),
   t('Questioning gives us a problem to solve. For instance, we could compare an early explanation with Zhu’s later notes.','发问使人有了求解的方向。比如，可以把早期的解读与朱熹后来的注解对照起来。')],
  [t('¶ 6 · Revise an explanation','第6段 · 修正旧说'),
   t('Checking helps us decide which parts of the original account we can keep. Keep the observation near the grass and drop the supposed transformation.','查证能帮助我们判断原来的说法哪些可以保留。保留草边见萤的观察，删去腐草变虫的推断。'),
   t('Gu describes scholars weighing earlier ideas and revising them. This is how questions can lead to better explanations.','顾颉刚写学者怎样评判、修正旧说。由疑问出发，经过求证，才可能提出更好的解释。')]
];
const intro = [t('Doubt helps us check claims and ask new questions','怀疑能帮助人辨别真伪和提出新问题'),
  t('A reader checks a source. Young Dai notices a puzzle in a book. Move a card to read it from another angle.','读者要核实消息的来源。小戴震读书时发现了疑点。选一张卡片，接着往下读。')];
const guide = [t('Gu’s two supporting claims','原文的两个分论点'),
  t('Paragraphs 3–5 explain how to test a report. Paragraph 6 shows how a question can start new research. Move any card to try another reading.','第3至5段说明怎样辨伪。第6段说明问题怎样引出新的探索。移动任意一张卡，换个角度再读一读。')];
const choose = t('Choose a heading to explore this reading. You can move the card again.','点选栏名，看看从这个角度怎样解读。还可以换一栏试试。');
const pathNotes = [
  [t('① Test a report','① 辨伪去妄'),t('Start with the source. Check what it actually says before accepting a claim. Try the grass story here.','先追溯来源，核实材料说了什么，再决定是否采信。试试把“腐草为萤”放在这里。')],
  [t('② Build knowledge','② 求得新知'),t('When you have a question, look for evidence that can help you decide whether to revise an explanation. Try Dai’s question about dates here.','遇到疑点时，可以查找证据，看看原来的解释要不要改。试试把戴震问年代的故事放在这里。')]
];
const lenses = [t('In Gu’s argument','原文思路'),t('Another way to read it','换个角度')];
const finished = t('All six passages placed','六张材料卡已全部放好');
const lanes = $$('.lane'), tray = $('#tray');
const initial = [0,-1,-1,1,-1,-1];
const originalPaths = [0,0,0,1,1,1];
let locations = initial.slice(), selected = -1, last = -1, path = -1, model = false;
const pieces = cards.map((card,i) => {
  const button = document.createElement('button');
  button.className = 'piece';
  button.setAttribute('aria-describedby','move');
  button.onclick = e => {
    if (e.detail && suppressed === button) return;
    selected = selected === i ? -1 : i;
    describe();
  };
  button.addEventListener('pointerdown',e => grab(e,i));
  return button;
});
function lensTitle(i,lane) {
  const prefix = lenses[Number(lane !== originalPaths[i])];
  return {en:prefix.en+' · '+cards[i][0].en, zh:prefix.zh+' · '+cards[i][0].zh};
}
function describe() {
  pressed(pieces,selected);
  $('.map').classList.toggle('armed',selected !== -1);
  const done = !locations.includes(-1);
  const i = selected === -1 ? last : selected;
  let [title,note] = path !== -1 ? pathNotes[path] : model ? guide : intro;
  if (i !== -1) {
    title = cards[i][0];
    const lane = locations[i];
    note = lane === -1 ? choose : cards[i][1+lane];
    if (lane !== -1) title = lensTitle(i,lane);
  }
  $('#focusName').classList.toggle('complete',done);
  $('#focusName').textContent = (done && !model ? L(finished) + ' · ' : '') + L(title);
  show('#focusNote',note);
}
function layout() {
  // Paragraph 6 introduces the search for answers before giving Dai's example.
  for (const i of [0,1,2,4,3,5]) {
    const lane = locations[i];
    (lane === -1 ? tray : $('.stack',lanes[lane])).append(pieces[i]);
  }
  describe();
}
function place(i,lane) {
  locations[i] = lane;
  last = i;
  path = selected = -1;
  model = false;
  layout();
  pieces[i].focus({preventScroll:true});
  arrive(pieces[i]);
  arrive($('.annotation'));
}
lanes.forEach((box,k) => {
  $('.destination',box).onclick = () => {
    if (selected !== -1) place(selected,k);
    else {
      last = -1;
      path = k;
      describe();
      arrive($('.annotation'));
    }
  };
});
function reset(useModel) {
  cancelDrag();
  locations = (useModel ? originalPaths : initial).slice();
  selected = last = path = -1;
  model = useModel;
  layout();
  pieces.forEach(arrive);
}
$('#model').onclick = () => reset(true);
$('#restart').onclick = () => reset(false);
let cancelDrag = () => {}, suppressed = null;
function grab(event,i) {
  if (event.button !== 0 || !event.isPrimary) return;
  cancelDrag();
  suppressed = null;
  const b = pieces[i], rect = b.getBoundingClientRect(), id = event.pointerId;
  let clone, target;
  b.setPointerCapture(id);
  const move = e => {
    if (e.pointerId !== id) return;
    if (!clone && Math.hypot(e.clientX-event.clientX,e.clientY-event.clientY) < 6) return;
    if (!clone) {
      clone = b.cloneNode(true);
      clone.classList.add('ghost-card');
      clone.setAttribute('aria-hidden','true');
      clone.tabIndex = -1;
      clone.style.width = rect.width + 'px';
      document.body.append(clone);
    }
    clone.style.transform = 'translate('+(rect.left+e.clientX-event.clientX)+'px,'+(rect.top+e.clientY-event.clientY)+'px) rotate(-3deg)';
    target = document.elementFromPoint(e.clientX,e.clientY)?.closest('.lane');
    lanes.forEach(lane => lane.classList.toggle('hover',lane === target));
  };
  const end = e => {
    if (e && e.pointerId !== id) return;
    b.onpointermove = b.onpointerup = b.onlostpointercapture = b.onpointercancel = null;
    cancelDrag = () => {};
    const released = e?.type === 'pointerup';
    if (!released || clone) suppressed = b;
    if (b.hasPointerCapture(id)) b.releasePointerCapture(id);
    if (!clone) return;
    clone.remove();
    lanes.forEach(lane => lane.classList.remove('hover'));
    // Only the final release location counts, even when the last move was coalesced.
    const drop = released && document.elementFromPoint(e.clientX,e.clientY)?.closest('.lane');
    if (drop && lanes.includes(drop)) place(i,lanes.indexOf(drop));
  };
  cancelDrag = () => end();
  b.onpointermove = move;
  b.onpointerup = b.onpointercancel = b.onlostpointercapture = end;
}
window.addEventListener('blur',() => cancelDrag());
document.addEventListener('visibilitychange',() => { if (document.hidden) cancelDrag(); });
document.addEventListener('keydown',e => {
  if (e.key === 'Escape') {
    cancelDrag();
    if (selected !== -1) { selected = -1; describe(); }
  }
  if (selected !== -1 && e.target.closest('.map') && /^[12]$/.test(e.key) &&
      !e.altKey && !e.ctrlKey && !e.metaKey && !e.isComposing) {
    e.preventDefault();
    cancelDrag();
    place(selected,Number(e.key)-1);
    pieces[last].scrollIntoView({block:'nearest'});
  }
});

const logic = [
  [t('The photographer combined different moments.','摄影者把不同瞬间合在一起。'),
   t('The picture shows several trails recorded in the garden.','图中可见在花园里拍到的多道光迹。'),
   t('The caption describes the finished picture. It makes no claim about a single instant.','图注只描述合成后的画面，没有断定某一瞬间发生了什么。'),
   t('Add “at the same time”','加上“同时”')],
  [t('Suppose every trail appeared at the same time.','假定所有光迹同时出现。'),
   t('All these fireflies lit up at the same time.','花园里的这些萤火虫同时亮了起来。'),
   t('The photos were taken separately, so they cannot show that the fireflies flashed at the same time. To check, look for a continuous video with timestamps.','分次拍摄的照片不能证明这些萤火虫同时发光。要核实这个判断，可以找带时间信息的连续录像。'),
   t('Remove “at the same time”','去掉“同时”')]
];
const marks = [
  t('“The composite” limits the claim to the finished image.','“这幅合成图”限定了判断的范围。'),
  t('The photographer tells us how the image was made. This detail bears directly on timing.','摄影者交代了合成过程。这条证据直接关系到时间判断。'),
  t('“This image alone” tells readers they need another record to answer the question.','“单凭这张图”说明照片不能回答这个问题，还需要查其他记录。')
];
let broken = false, mark = 0;
function connect() {
  $('#chain').classList.toggle('broken',broken);
  $('#leap').setAttribute('aria-pressed',String(broken));
  ['#inference','#caption','#diagnosis','#leap'].forEach((id,i) => show(id,logic[Number(broken)][i]));
}
$('#leap').onclick = () => { broken = !broken; connect(); arrive($('#caption')); };
function annotate() {
  pressed($$('[data-mark]'),mark);
  $$('.example>span').forEach((span,i) => span.classList.toggle('marked',i === mark));
  show('#markNote',marks[mark]);
}
$$('[data-mark]').forEach((button,i) => button.onclick = () => { mark = i; annotate(); });
const alt = t('Green firefly trails across a dark garden','暗夜的花园里，萤火虫留下多道绿色光迹。');
const alignment = t('Grade 9 Chinese, Unit 5 · Grade 7 ELA · Evaluating claims and reasoning',
  '九上语文第五单元《怀疑与学问》 · 美国七年级英语读写 · 评析论点与论证');
Lab.onLang(() => {
  cancelDrag();
  $('.lab-nav .home')?.setAttribute('aria-label',L(Lab.UI.home));
  $('.lab-nav .crumb a')?.setAttribute('aria-label',L(Lab.subject));
  const unit = $('.lab-footer>p');
  if (unit) unit.textContent = L(alignment);
  document.title = $('h1').textContent + ' · ' + L(Lab.UI.home);
  $('#garden').alt = L(alt);
  sheets.forEach((sheet,i) => Array.from(sheet.children).forEach((node,j) => {
    node.textContent = L(records[i][j+1]);
  }));
  pieces.forEach((b,i) => { b.textContent = L(cards[i][0]); });
  desk(); read(); layout(); connect(); annotate();
});

const quiz = [
  {q:t('Which sentence gives Gu’s main claim?','哪一句最能概括顾颉刚的中心论点？'),
   options:[t('Learning requires a questioning mind.','做学问要有怀疑精神。'),t('Some reports come from other people.','有些消息来自别人的转述。'),t('Dai Zhen read a commentary as a boy.','戴震小时候读过注解。')],
   answer:0,explain:t('Both parts support the need to question. The other sentences describe details from just one part.','辨伪和求新都离不开怀疑。另外两句只说到了文章局部的内容。')},
  {q:t('A friend says a garden opens at dawn. Which reply shows thoughtful doubt?','朋友说一座花园天一亮就开门。哪种回应体现了怀疑精神？'),
   options:[t('“That sounds unlikely, so it must be false.”','“听着不像真的，肯定错了。”'),t('“I’ll check the garden’s current hours before going.”','“去之前我先查查花园最新的开放时间。”'),t('“I heard it twice, so I can rely on it.”','“我听过两次，肯定可靠。”')],
   answer:1,explain:t('The posted hours can confirm or contradict the report. Hearing the same story twice adds no independent check.','查开放时间，才能知道朋友说得对不对。一口否定太早，听两遍也不等于核实过。')},
  {q:t('Why does Gu quote Mencius about trusting books?','顾颉刚引用孟子谈读书的话，起什么作用？'),
   options:[t('To give the date of the first book','交代第一本书的年代'),t('To show that reading is a waste of time','说明读书浪费时间'),t('To show why readers need their own judgment','说明读书要有自己的判断')],
   answer:2,explain:t('The warning targets complete trust. A reader who accepts every word never weighs the evidence.','“尽”指完全。句句照收，就没有自己思索、辨别的过程。')},
  {q:t('What changes at the start of paragraph 6?','第6段开头，论证怎样推进？'),
   options:[t('Gu moves from checking old claims to developing new ideas.','从辨别旧说的真伪推进到探索新知。'),t('Gu drops the idea that evidence matters.','放弃了重视证据的观点。'),t('Gu replaces the main claim with a biography.','把全文的论点换成了人物小传。')],
   answer:0,explain:t('The opening sentence sums up the first role of doubt and introduces the second.','首句既总结上文辨伪的作用，又引出下文怀疑对创新的意义，承上启下。')},
  {q:t('What does the story of Dai Zhen actually establish?','根据文中戴震的故事，可以得出哪一结论？'),
   options:[t('A later commentary must be unreliable.','后人写的注解一定不可靠。'),t('A gap in dates led Dai to question the basis for a reading.','年代差引发了戴震对注解依据的追问。'),t('Dai found the author’s original notes.','戴震找到了原作者的笔记。')],
   answer:1,explain:t('The paragraph reports Dai’s question. It gives no final verdict on the commentary.','段中写了戴震怎样发问，没有给这条注解的正误下定论。')},
  {q:t('Which sequence follows Gu’s account of independent reading?','哪个顺序符合顾颉刚所说的读书过程？'),
   options:[t('Decide, then search for agreement.','先下结论，再找赞同的材料。'),t('Repeat an idea until it seems familiar.','反复转述，直到耳熟。'),t('Question, think through the evidence, then judge.','先怀疑，再思索，最后辨别是非。')],
   answer:2,explain:t('A question directs your search. Thinking through what you find gives your judgment a basis.','疑问给查证指明方向。想清楚材料能说明什么，判断才有依据。')},
  {q:t('A photo combines separate exposures. Which caption stays within the evidence?','一幅图由多次曝光的照片合成。哪条图注符合证据的限度？'),
   options:[t('Several trails appear in the combined image.','合成图中出现了多道光迹。'),t('Every light flashed at the same instant.','所有的光都在同一瞬间闪现。'),t('Each trail must belong to a different insect.','每道光迹一定来自不同的虫。')],
   answer:0,explain:t('The note identifies different photos. It does not identify individual beetles or establish a shared instant.','手记说的是照片不同，没说每次拍的是哪只虫，也无法证明它们同时发光。')},
  {q:t('Two websites repeat a single garden diary. How many independent observations does that give us?','两个网站都转述了同一篇花园观察日记。这里有几份独立的观察记录？'),
   options:[t('Two, because the sites differ','两份，因为网站不同'),t('One, because both use the same diary','一份，因为来源是同一篇日记'),t('Three, counting both sites and the diary','三份，两个网站再加上日记')],
   answer:1,explain:t('Trace each retelling back to its source. A second observer’s own notes could add independent evidence.','把转述追溯到源头，只有一篇日记。另一位观察者独立写下的笔记，才可能增加一份独立证据。')}
];
Lab.quiz($('#questions'),quiz,{count:quiz.length,pool:quiz});
const questions = $('#questions');
const next = $('.qnext',questions);
const question = $('.qtext',questions);
question.tabIndex = -1;
$('.feedback',questions).setAttribute('role','status');
next.setAttribute('aria-describedby','quizReason');
$('.explain',questions).id = 'quizReason';
questions.addEventListener('click',e => {
  if (e.target === next) question.focus({preventScroll:true});
  else if (e.target.closest('.opt') && !e.detail) next.focus();
  else return;
  if (e.target === next) question.scrollIntoView({block:'nearest'});
});

// Include the hidden states, the entire quiz bank and controls in the speech collection.
function clips() {
  const out = new Set(pool.map(L));
  const plain = node => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('rt,rp,.py').forEach(el=>el.remove());
    return copy.textContent;
  };
  out.add(plain($('.hero>.folio')));
  for (const record of records) for (const prompt of prompts) {
    out.add(L(record[0]) + ' ' + L(prompt));
  }
  document.querySelectorAll('header.hero [data-zh],main [data-zh]').forEach(node => {
    out.add(Lab.lang === 'zh' ? node.dataset.zh : node.dataset.en || node.textContent);
  });
  cards.forEach((card,i) => {
    for (const title of [lensTitle(i,0),lensTitle(i,1)]) {
      out.add(L(title));
      out.add(L(finished)+' · '+L(title));
    }
  });
  for (const [title] of pathNotes) out.add(L(finished)+' · '+L(title));
  for (const q of quiz) out.add(L(Lab.UI.wrong)+L(q.options[q.answer]));
  [Lab.UI.right,Lab.UI.again,Lab.UI.nextQ].forEach(pair => out.add(L(pair)));
  out.add($('#draft').placeholder);
  const rows = [...out].map(s => [s,Lab.lang]);
  readings.forEach(row => rows.push([row[1],'zh']));
  rows.push(['CC BY 2.0','en']);
  // Capture the shared reader's spacing and punctuation for multi-part paragraphs too.
  if (Lab.blockTexts) rows.push(...Lab.blockTexts($('header.hero')), ...Lab.blockTexts($('main')));
  return rows;
}
if (window.Lab && Lab.collectAll && Lab.registerPool) Lab.registerPool(clips);
else if (Lab.readAll) Lab.readAll(clips);
})();
