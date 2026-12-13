(() => {
  'use strict';
  const $ = Lab.$;
  const $$ = Lab.$$;
  const t = bilingual;
  const L = Lab.L;
  const isZh = () => Lab.lang === 'zh';
  const esc = value => String(value).replace(/[&<>"]/g, ch => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[ch]));
  const options = (el, labels, value) => {
    el.innerHTML = labels.map((label, i) => `<option value="${i}">${esc(L(label))}</option>`).join('');
    el.value = value;
  };
  const line = text => `<blockquote class="live-quote" lang="en">${esc(text)}</blockquote>`;
  const note = text => `<figcaption>${esc(L(text))}</figcaption>`;
  const diagram = pieces => `<div class="diagram">${pieces.map(([kind, label, text]) =>
    `<p class="${kind}"><small>${esc(L(label))}</small><strong lang="en">${esc(text)}</strong></p>`).join('')}</div>`;

  // Dinner scene
  const dinner = $('#dinner');
  const dinnerToggle = $('#dinnerToggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let dinnerTimers = [];
  function setDinner(invite, announce = false) {
    dinner.dataset.scene = invite ? 'invite' : 'alarm';
    dinnerToggle.setAttribute('aria-pressed', String(invite));
    if (announce) $('#dinnerStatus').textContent = invite
      ? L(t('Comma in. Grandma gets dinner.', '加上逗号：奶奶来吃饭。'))
      : L(t('Comma out. Grandma is dinner.', '去掉逗号：奶奶成了晚餐。'));
  }
  function stopDinner() {
    dinnerTimers.forEach(clearTimeout);
    dinnerTimers = [];
  }
  function playDinner() {
    stopDinner();
    setDinner(true);
    if (reduced.matches) return;
    dinnerTimers = [setTimeout(() => setDinner(false), 1350), setTimeout(() => setDinner(true), 3200)];
  }
  dinnerToggle.onclick = () => {
    stopDinner();
    setDinner(dinner.dataset.scene !== 'invite', true);
  };
  $('#dinnerReplay').onclick = playDinner;
  const dinnerObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    dinnerObserver.disconnect();
    if (!dinner.dataset.played) playDinner();
  }, { threshold:.2 });
  dinner.addEventListener('click', () => { dinner.dataset.played = '1'; });
  dinnerObserver.observe(dinner);
  reduced.addEventListener('change', stopDinner);

  // Worked structures and the existing clause-building blocks
  const kinds = {
    I:{ css:'independent', name:t('Independent clause', '独立分句') },
    D:{ css:'dependent', name:t('Dependent clause', '从句') },
    join:{ css:'joiner', name:t('Joiner', '连接成分') }
  };
  const types = {
    simple:t('Simple', '简单句'),
    compound:t('Compound', '并列句'),
    complex:t('Complex', '复合句'),
    cc:t('Compound-complex', '并列复合句')
  };
  const models = [
    { type:'simple', blocks:[0], why:t('One independent clause makes a simple sentence. This one tells you what happened.', '一个独立分句构成简单句。这一句直接交代发生了什么。') },
    { type:'compound', blocks:[0,13,10,1], why:t('Two independent clauses make a compound sentence. A comma and “so” connect the outage to what followed.', '两个独立分句构成并列句。逗号和 so 把停电和接下来发生的事连起来。') },
    { type:'complex', blocks:[5,13,1], why:t('“When” makes the opening clause dependent. A comma marks where that setup ends and the main action begins.', 'when 引出从句，交代时间。逗号标出从句的结束和主句的开始。') },
    { type:'cc', blocks:[5,13,3,13,8,2], why:t('One dependent clause sets the scene. Two independent clauses tell what Dad and the little brother did.', '一个从句交代背景。两个独立分句分别说爸爸和弟弟做了什么。') }
  ];
  let modelIndex = 2;
  let built = models[modelIndex].blocks.slice();
  const history = [];
  const completionKey = 'ela:grammar-sentences:types';
  const collected = new Set();
  try {
    const saved = JSON.parse(localStorage.getItem(completionKey) || '[]');
    if (Array.isArray(saved)) saved.filter(type => Object.hasOwn(types, type)).forEach(type => collected.add(type));
  } catch {}

  function sentence(ids) {
    const words = ids.map(id => BLOCKS[id].t).join(' ').replace(/ ([,;])/g, '$1');
    if (!words) return '';
    const capitalized = words[0].toUpperCase() + words.slice(1);
    return /[.!?,;]$/.test(capitalized) ? capitalized : capitalized + '.';
  }
  function modelMarkup(model) {
    const pieces = [];
    let joiner = [];
    model.blocks.forEach((id, i) => {
      const block = BLOCKS[id];
      if (block.k !== 'I' && block.k !== 'D') {
        joiner.push(block.t);
        return;
      }
      if (joiner.length) {
        pieces.push([kinds.join.css, kinds.join.name, joiner.join(' ')]);
        joiner = [];
      }
      const subject = i === 0 ? block.t[0].toUpperCase() + block.t.slice(1) : block.t;
      pieces.push([kinds[block.k].css, kinds[block.k].name, subject]);
    });
    return line(sentence(model.blocks)) + diagram(pieces) + note(model.why);
  }
  function renderModel() {
    $('#sentenceModel').innerHTML = modelMarkup(models[modelIndex]);
    $$('#modelControls button').forEach((button, i) => {
      button.textContent = L(types[models[i].type]);
      button.setAttribute('aria-pressed', String(i === modelIndex));
    });
  }
  $('#modelControls').innerHTML = models.map(() => '<button type="button"></button>').join('');
  $$('#modelControls button').forEach((button, i) => {
    button.onclick = () => {
      modelIndex = i;
      renderModel();
    };
  });

  function analyze(shape) {
    if (!shape) return null;
    const independent = (shape.match(/I/g) || []).length;
    const dependent = (shape.match(/D/g) || []).length;
    const core = shape.replace(/ID+/g, 'I').replace(/(D,?)+I/g, 'I').replace(/I,D+(?=$|;|,c)/g, 'I');
    let issue = null;
    if (!independent || core.includes('D')) issue = 'fragment';
    else if (/(^|;|c)(D,)*D(?=I)/.test(shape)) issue = 'opener';
    else if (core.includes('II')) issue = 'fused';
    else if (core.includes('I,I')) issue = 'splice';
    else if (core.includes('IcI')) issue = 'join';
    else if (!/^I(?:(?:,c|;)I)*$/.test(core)) issue = 'other';
    const type = independent === 1 ? (dependent ? 'complex' : 'simple') : (dependent ? 'cc' : 'compound');
    return { independent, dependent, issue, type, trailingComma:/I,D(?=$|;|,c)/.test(shape) };
  }
  const guidance = {
    empty:t('Start with a clause from the choices below.', '先从下方选一个分句。'),
    fragment:t('A dependent clause needs an independent clause to complete the thought.', '给从句配上独立分句，意思才完整。'),
    opener:t('Try a comma at the end of the opening dependent clause.', '试着在句首的从句后加逗号。'),
    fused:t('Both clauses stand alone. Try joining them with a semicolon or with a comma and “so”.', '两个分句都能独立成句。试试用分号，或用逗号加 so 连接。'),
    splice:t('Try adding a coordinating conjunction after the comma, or replace the comma with a semicolon.', '试着在逗号后加并列连词，或把逗号换成分号。'),
    join:t('A coordinating conjunction joining two independent clauses usually takes a comma before it.', '并列连词连接两个独立分句时，前面一般加逗号。'),
    other:t('Try placing the joiner between complete clauses.', '试着把连接成分放在完整的分句之间。'),
    trailing:t('A dependent clause at the end usually needs no comma before it.', '从句放在句尾时，前面通常不用逗号。'),
    star:t('★ All four structures built.', '★ 四种句型都搭出来了。')
  };
  const blockGroups = [
    ['I', t('Independent clauses', '独立分句')],
    ['D', t('Dependent clauses', '从句')],
    ['join', t('Joiners and punctuation', '连接词和标点')]
  ];
  const blockKind = key => kinds[key] || kinds.join;
  const blockLabel = block => block.k === ',' ? L(t('Comma', '逗号')) : block.k === ';' ? L(t('Semicolon', '分号')) : block.t;
  const pool = $('#pool');
  pool.innerHTML = blockGroups.map(([group]) => `<div class="pool-row"><h4></h4>${BLOCKS.map((b, i) => {
    if ((kinds[b.k] ? b.k : 'join') !== group) return '';
    return `<button type="button" class="tile ${blockKind(b.k).css}" data-i="${i}">${esc(b.t)}</button>`;
  }).join('')}</div>`).join('');
  const poolButtons = $$('#pool button');
  function buildFeedback(result) {
    if (!result) return L(guidance.empty);
    if (result.issue) return L(guidance[result.issue]);
    const counts = isZh()
      ? `${result.independent} 个独立分句，${result.dependent} 个从句。`
      : `${result.independent} independent ${result.independent === 1 ? 'clause' : 'clauses'}, ${result.dependent} dependent ${result.dependent === 1 ? 'clause' : 'clauses'}.`;
    return `${L(types[result.type])} · ${counts}${result.trailingComma ? ' ' + L(guidance.trailing) : ''}`;
  }
  function renderBuild() {
    const tray = $('#tray');
    tray.innerHTML = built.length ? built.map((id, position) => {
      const block = BLOCKS[id];
      const label = isZh() ? `取出 ${blockLabel(block)}` : `Remove ${blockLabel(block)}`;
      return `<button type="button" class="tile ${blockKind(block.k).css}" data-position="${position}" aria-label="${esc(label)}">${esc(block.t)}</button>`;
    }).join('') : `<p>${esc(L(guidance.empty))}</p>`;
    poolButtons.forEach(button => {
      const i = Number(button.dataset.i);
      const b = BLOCKS[i];
      button.disabled = !!kinds[b.k] && built.includes(i);
      button.title = isZh() && b.zh ? b.zh : '';
      button.setAttribute('aria-label', isZh() ? `加入 ${b.zh || blockLabel(b)}` : `Add ${blockLabel(b)}`);
    });
    $$('#pool h4').forEach((h, i) => { h.textContent = L(blockGroups[i][1]); });
    $('#built').textContent = sentence(built);
    $('#built').hidden = !built.length;
    const gloss = built.map(i => BLOCKS[i].zh).filter(Boolean).join(' / ');
    $('#buildGloss').textContent = gloss;
    $('#buildGloss').hidden = !isZh() || !gloss;
    $('#labFb').textContent = buildFeedback(analyze(built.map(i => BLOCKS[i].k).join('')));
    $('#types').textContent = collected.size === models.length ? L(guidance.star)
      : (isZh() ? `已搭出 ${collected.size} / 4 种句型` : `${collected.size} of 4 structures built`);
    $('#labUndo').setAttribute('aria-disabled', String(!history.length));
  }
  function editBuild(next, count = true) {
    history.push(built);
    built = next;
    const result = analyze(built.map(i => BLOCKS[i].k).join(''));
    if (count && result && !result.issue && !collected.has(result.type)) {
      collected.add(result.type);
      try { localStorage.setItem(completionKey, JSON.stringify([...collected])); } catch {}
    }
    renderBuild();
  }
  pool.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const hadFocus = document.activeElement === button;
    editBuild([...built, Number(button.dataset.i)]);
    if (hadFocus && button.disabled) {
      const position = poolButtons.indexOf(button);
      const next = poolButtons.slice(position + 1).find(b => !b.disabled) || $('#labUndo');
      next.focus({ preventScroll:true });
    }
  });
  $('#tray').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const position = Number(button.dataset.position);
    const hadFocus = document.activeElement === button;
    const removed = built[position];
    editBuild(built.filter((_, i) => i !== position));
    if (hadFocus) {
      const nextPosition = Math.min(position, built.length - 1);
      const next = nextPosition >= 0 ? `#tray [data-position="${nextPosition}"]` : `#pool [data-i="${removed}"]`;
      $(next).focus({ preventScroll:true });
    }
  });
  $('#labClear').onclick = () => { if (built.length) editBuild([], false); };
  $('#labUndo').onclick = () => {
    if (!history.length) return;
    built = history.pop();
    renderBuild();
  };
  $('#labReset').onclick = () => editBuild(models[modelIndex].blocks.slice(), false);

  // The lab always shows the worked punctuation before the editable copy.
  const commaNames = [
    t('List · Lunch bag', '列举 · 午餐袋'), t('Opening clause · Pizza', '句首从句 · 比萨'),
    t('Two main clauses · Swimming', '连接分句 · 游泳'), t('Extra name · Trumpet', '补充人名 · 小号'),
    t('Direct address · Maria', '直接称呼 · 玛丽亚'), t('Date · July 4', '日期 · 7 月 4 日'),
    t('Place · Atlanta', '地点 · 亚特兰大'), t('Ending clause · Mail carrier', '句尾从句 · 邮递员'),
    t('Extra clause · Eiffel Tower', '补充说明 · 埃菲尔铁塔'), t('Identifying clause · Readers', '指明对象 · 读书的同学')
  ];
  const commaLabels = [
    [[2,2,t('List item','列举项目')],[3,3,t('List item','列举项目')],[4,5,t('Last list item','最后一项')]],
    [[0,3,t('Opening dependent clause','句首从句')],[4,8,t('Independent clause','独立分句')]],
    [[0,4,t('Independent clause','独立分句')],[5,5,t('Coordinating conjunction','并列连词')],[6,9,t('Independent clause','独立分句')]],
    [[0,2,t('Person','人物')],[3,3,t('Extra name','补充人名')],[4,6,t('Predicate','谓语')]],
    [[0,0,t('Person spoken to','被称呼的人')],[1,7,t('Request','请求')]],
    [[1,2,t('Month and day','月份和日期')],[3,3,t('Year','年份')],[4,10,t('Independent clause','独立分句')]],
    [[3,3,t('City','城市')],[4,4,t('State','州')],[5,6,t('Time','时间')]],
    [[0,2,t('Independent clause','独立分句')],[3,7,t('Ending dependent clause','句尾从句')]],
    [[0,2,t('Thing described','被说明的事物')],[3,7,t('Extra detail','补充说明')],[8,10,t('Main verb and its complement','主要动词和补足语')]],
    [[0,1,t('Group','群体')],[2,4,t('Identifies which students','说明是哪些学生')],[5,6,t('Predicate','谓语')]]
  ];
  const commaSelect = $('#commaExample');
  let commaIndex = 4;
  const modelCommas = item => [...item.c, ...(item.opt || [])];
  let commas = new Set(modelCommas(CS[commaIndex]));
  function punctuated(item, gaps) {
    return item.w.split(' ').map((word, i) => word + (gaps.has(i) ? ',' : '')).join(' ');
  }
  function commaMarkup({ item, index }) {
    const marks = new Set(modelCommas(item));
    const words = item.w.split(' ');
    const labels = commaLabels[index].map(([start, end, label], i) =>
      [i === 1 ? 'dependent' : 'independent', label, words.slice(start, end + 1).join(' ') + (marks.has(end) ? ',' : '')]);
    return line(punctuated(item, marks)) + diagram(labels) + note(item.rule);
  }
  function updateCommas() {
    const words = CS[commaIndex].w.split(' ');
    $$('#cLine button').forEach((button, i) => {
      const hasComma = commas.has(i);
      button.setAttribute('aria-pressed', String(hasComma));
      button.setAttribute('aria-label', isZh() ? `${words[i]} 后的逗号` : `Comma after ${words[i]}`);
      button.querySelector('.slot-mark').textContent = hasComma ? ',' : '';
    });
    $('#cPreview').textContent = punctuated(CS[commaIndex], commas);
  }
  function renderComma() {
    const item = CS[commaIndex];
    $('#commaModel').innerHTML = commaMarkup({ item, index:commaIndex });
    const words = item.w.split(' ');
    $('#cLine').innerHTML = words.map((word, i) => i === words.length - 1
      ? `<span class="last-word" lang="en">${esc(word)}</span>`
      : `<button type="button" data-gap="${i}"><span lang="en">${esc(word)}</span><span class="slot-mark" aria-hidden="true"></span></button>`).join('');
    updateCommas();
  }
  commaSelect.onchange = () => {
    commaIndex = Number(commaSelect.value);
    commas = new Set(modelCommas(CS[commaIndex]));
    renderComma();
  };
  $('#cLine').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const gap = Number(button.dataset.gap);
    if (commas.has(gap)) commas.delete(gap);
    else commas.add(gap);
    updateCommas();
  });
  $('#cReset').onclick = () => { commas = new Set(modelCommas(CS[commaIndex])); updateCommas(); };
  // Sentence repair routes preserve the original cases and model each change.
  const repairKinds = {
    fragment:t('Fragment', '残缺句'),
    runon:t('Fused sentence', '连写句'),
    splice:t('Comma splice', '逗号粘连句'),
    complete:t('Complete sentence', '完整句')
  };
  const repairNames = [
    t('Missing main clause · The bus', '缺少主句 · 校车'), t('Fused clauses · The bus', '分句连写 · 校车'),
    t('Comma splice · The bus', '逗号粘连 · 校车'), t('Complex sentence · The bus', '复合句 · 校车'),
    t('Missing subject and verb · The hallway', '缺主语和谓语 · 走廊'), t('Fused clauses · Tacos', '分句连写 · 墨西哥卷饼'),
    t('Comma splice · Tacos', '逗号粘连 · 墨西哥卷饼'), t('Missing main clause · The test', '缺少主句 · 考试'),
    t('Command · Stop', '祈使句 · 停下'), t('Missing predicate · The puppy', '缺谓语 · 小狗')
  ];
  const fixes = {
    period:{ label:t('Period', '句号'), why:t('Each independent clause becomes its own sentence.', '两个独立分句各自成为一句。') },
    semicolon:{ label:t('Semicolon', '分号'), why:t('The semicolon joins two closely related independent clauses.', '分号连接意思紧密相关的独立分句。') },
    conjunction:{ label:t('Comma and conjunction', '逗号加并列连词'), why:t('The conjunction shows a relationship. The comma marks the end of the first independent clause.', '连词说明两件事的关系，逗号标出第一个独立分句的结束。') },
    dependent:{ label:t('Make a clause dependent', '把一个分句改成从句'), why:t('“Because” gives the reason. The other clause carries the main idea.', 'because 引出的从句说明原因，独立分句表达主要意思。') },
    finish:{ label:t('Complete the sentence', '补全句子'), why:t('The added words give the sentence a complete main clause.', '补上的词使句子有了完整的主句。') },
    original:{ label:t('Read the original', '读原句') },
    implicit:{ label:t('Show the implied subject', '显示省略的主语'), why:t('English commands usually leave the subject “you” understood.', '英语祈使句通常省略主语 you。') }
  };
  const busRepairs = [
    ['period','The bus was late. We missed the first bell.'],
    ['semicolon','The bus was late; we missed the first bell.'],
    ['conjunction','The bus was late, so we missed the first bell.'],
    ['dependent','Because the bus was late, we missed the first bell.']
  ];
  const tacoRepairs = [
    ['period','I love tacos. I could eat them every day.'],
    ['semicolon','I love tacos; I could eat them every day.'],
    ['conjunction','I love tacos, and I could eat them every day.'],
    ['dependent','I could eat tacos every day because I love them.']
  ];
  const repairRoutes = DET.map((item, i) => {
    if (i === 1 || i === 2) return busRepairs;
    if (i === 5 || i === 6) return tacoRepairs;
    if (i === 3) return [['original', item.en], ...busRepairs];
    if (i === 8) return [['original', item.en], ['implicit','(You) stop!']];
    const routes = [['finish', item.fix], ['original', item.en]];
    if (i === 0) routes.push(['dependent','We missed the first bell because the bus was late.']);
    return routes;
  });
  const workshopCases = [
    [['Dependent clause','从句','Because the bus was late,'],['Main clause','主句','we missed the first bell.']],
    [['Independent clause','独立分句','The bus was late,'],['Coordinating conjunction','并列连词','so'],['Independent clause','独立分句','we missed the first bell.']],
    [['Independent clause','独立分句','The bus was late'],['Semicolon','分号',';'],['Independent clause','独立分句','we missed the first bell.']],
    [['Independent clause','独立分句','We missed the first bell'],['Dependent clause','从句','because the bus was late.']],
    [['Subject and verb','主语和谓语动词','I was running'],['Direction','方向','down the hallway']],
    [['First sentence','第一句','I love tacos.'],['Second sentence','第二句','I could eat them every day.']],
    [['Independent clause','独立分句','I love tacos,'],['Coordinating conjunction','并列连词','and'],['Independent clause','独立分句','I could eat them every day.']],
    [['Dependent clause','从句','Although I studied for hours,'],['Main clause','主句','the test was still hard.']],
    [['Understood subject','省略的主语','(you)'],['Verb','动词','Stop!']],
    [['Subject','主语','The puppy that lives next door'],['Main verb','句子主要的谓语动词','chewed']]
  ];
  let repairIndex = 0;
  let toolIndex = 0;
  const repairSelect = $('#repairExample');
  const toolSelect = $('#repairTool');
  function repairMarkup({ item, index }) {
    const before = L(repairKinds[item.a]);
    const after = L(item.fix ? t('Worked repair','修改示范') : t('Sentence structure','句子结构'));
    const groups = workshopCases[index].map(([en, zh, text]) => ['independent', t(en, zh), text]);
    return `<div class="repair-comparison">
      <div><h4>${esc(before)}</h4>${line(item.en)}</div>
      <div><h4>${esc(after)}</h4>${item.fix ? line(item.fix) : diagram(groups)}</div>
    </div>${item.fix ? diagram(groups) : ''}${note(item.why)}`;
  }
  function editMarkup({ route, item }) {
    const [key, sentence] = route;
    return line(sentence) + `<p>${esc(L(fixes[key].why || item.why))}</p>`;
  }
  function renderRepair() {
    const item = DET[repairIndex];
    const routes = repairRoutes[repairIndex];
    $('#repairModel').innerHTML = repairMarkup({ item, index:repairIndex });
    options(toolSelect, routes.map(([key]) => fixes[key].label), toolIndex);
    $('#repairEdit').innerHTML = editMarkup({ route:routes[toolIndex], item });
  }
  repairSelect.onchange = () => { repairIndex = Number(repairSelect.value); toolIndex = 0; renderRepair(); };
  toolSelect.onchange = () => {
    toolIndex = Number(toolSelect.value);
    $('#repairEdit').innerHTML = editMarkup({ route:repairRoutes[repairIndex][toolIndex], item:DET[repairIndex] });
  };

  // Live counts and a selectable, text-based chart
  const bookInfo = [
    { title:t('A Tale of Two Cities', '《双城记》'), source:98, gloss:'那是最美好的时代，也是最糟糕的时代。那是智慧的年代，也是愚昧的年代。那是信仰的时期，也是怀疑的时期。那是光明的季节，也是黑暗的季节。那是希望之春，也是绝望之冬。我们面前应有尽有，也一无所有。我们都直奔天堂，也都奔向相反的方向。总之，那时和现在如此相似，以至于当时一些嗓门最大的权威坚持说，无论好坏，都只能用最高级来形容那个时代。' },
    { title:t('The Tell-Tale Heart', '《泄密的心》'), source:2148, gloss:'没错！我紧张，十分紧张，紧张得要命。过去如此，现在也是这样。可你为什么要说我疯了呢？' },
    { title:t('Huckleberry Finn', '《哈克贝利·费恩历险记》'), source:76, gloss:'除非你读过一本叫《汤姆·索亚历险记》的书，不然你就不认识我。不过，那也没关系。' },
    { title:t('Frankenstein', '《弗兰肯斯坦》'), source:41445, gloss:'这次行动曾让你十分担心。听说它开头一切顺利，你一定会高兴。' },
    { title:t('Pride and Prejudice', '《傲慢与偏见》'), source:1342, gloss:'人人都认定，有钱的单身汉总想娶一位太太。' },
    { title:t('Moby-Dick', '《白鲸》'), source:2701, gloss:'叫我以实玛利吧。' }
  ];
  const wordCount = text => text.replace(/[—–]/g, ' ').split(/\s+/).filter(word => /[A-Za-z0-9]/.test(word)).length;
  const counts = FIRST.map(book => wordCount(book.t));
  const maxWords = Math.max(...counts);
  let bookIndex = FIRST.length - 1;
  const chart = $('#bookChart');
  chart.innerHTML = FIRST.map((_, i) => `<button type="button" class="book-row">
    <span class="book-title"></span><span class="book-track" aria-hidden="true"><i style="width:${counts[i] / maxWords * 100}%"></i></span>
    <span class="book-count">${counts[i]}</span>
  </button>`).join('');
  function bookMarkup({ index, withSource = false }) {
    const book = FIRST[index];
    const info = bookInfo[index];
    const source = withSource ? `<p class="references" data-noread><a href="https://www.gutenberg.org/ebooks/${info.source}">${L(t('Project Gutenberg text','古登堡计划原文'))}</a></p>` : '';
    return `<h3>${esc(isZh() ? book.zh + '（' + /\d{4}/.exec(book.who)[0] + '）' : book.who)}</h3>${line(book.t)}${isZh() ? `<p class="translation">${esc(info.gloss)}</p>` : ''}${source}`;
  }
  function renderBook() {
    $('#figFeature').innerHTML = bookMarkup({ index:bookIndex });
    $('#figFeature').scrollTop = 0;
    [...chart.children].forEach((row, i) => {
      row.querySelector('.book-title').textContent = L(bookInfo[i].title);
      row.setAttribute('aria-label', isZh() ? `${L(bookInfo[i].title)}，${counts[i]} 词` : `${L(bookInfo[i].title)}, ${counts[i]} words`);
      row.setAttribute('aria-pressed', String(i === bookIndex));
    });
  }
  [...chart.children].forEach((row, i) => {
    row.onclick = () => { bookIndex = i; renderBook(); };
  });
  $('#figFeature').setAttribute('tabindex', '0');
  const bookEntries = FIRST.map((_, index) => ({ index, withSource:true }));

  // The shared gallery supplies the lightbox and source links.
  const gallery = $('#gallery');
  const prepareGallery = () => {
    gallery.querySelectorAll('.lp-credit,.lp-ext,.lp-kind').forEach(el => { el.dataset.noread = ''; });
    gallery.querySelectorAll('.lp-card').forEach(card => {
      const caption = card.querySelector('.lp-cap b');
      const paragraph = document.createElement('p');
      caption.before(paragraph);
      paragraph.append(caption);
      card.tabIndex = 0;
      card.setAttribute('role', 'group');
      card.setAttribute('aria-label', caption.textContent);
    });
  };
  LabPhotos.render(gallery, GALLERY, { fold:false });
  prepareGallery();
  new MutationObserver(prepareGallery).observe(gallery, { childList:true });
  gallery.addEventListener('keydown', event => {
    if (!event.target.matches('.lp-card') || !['Enter',' '].includes(event.key)) return;
    event.preventDefault();
    event.target.click();
  });

  initAssessment();
  const sort = $('#sort');
  function prepareSort() {
    sort.querySelectorAll('.chip,.bin').forEach(el => {
      const placed = el.matches('.bin .chip');
      el.tabIndex = placed ? -1 : 0;
      if (placed) {
        el.removeAttribute('role');
        el.removeAttribute('aria-pressed');
      } else {
        el.setAttribute('role', 'button');
        if (el.matches('.chip')) el.setAttribute('aria-pressed', String(el.classList.contains('sel')));
        else el.setAttribute('aria-label', el.querySelector('h4').textContent);
      }
    });
  }
  prepareSort();
  new MutationObserver(prepareSort).observe(sort, { childList:true, subtree:true, attributes:true, attributeFilter:['class'] });
  sort.addEventListener('keydown', event => {
    const target = event.target;
    if (!target.matches('.pool .chip,.bin') || !['Enter',' '].includes(event.key)) return;
    event.preventDefault();
    target.click();
    if (target.matches('.pool .chip.sel')) sort.querySelector('.bin').focus({ preventScroll:true });
    else if (target.matches('.bin')) sort.querySelector('.pool .chip')?.focus({ preventScroll:true });
  });
  Lab.onLang(() => {
    $$('[data-zh-aria-label]').forEach(el => {
      el.dataset.enAriaLabel ??= el.getAttribute('aria-label');
      el.setAttribute('aria-label', isZh() ? el.dataset.zhAriaLabel : el.dataset.enAriaLabel);
    });
    renderModel();
    renderBuild();
    options(commaSelect, commaNames, commaIndex);
    renderComma();
    options(repairSelect, repairNames, repairIndex);
    renderRepair();
    renderBook();
    $('#figTexts').innerHTML = bookEntries.map(entry => bookMarkup(entry)).join('');
  });

  // The read-aloud crawler visits all examples with the same markup as the lesson.
  Lab.registerPoolBlocks(() => $('#sentenceModel'), models, (host, item) => { host.innerHTML = modelMarkup(item); });
  Lab.registerPoolBlocks(() => $('#commaModel'), CS.map((item, index) => ({ item, index })), (host, entry) => { host.innerHTML = commaMarkup(entry); });
  Lab.registerPoolBlocks(() => $('#repairModel'), DET.map((item, index) => ({ item, index })), (host, entry) => { host.innerHTML = repairMarkup(entry); });
  Lab.registerPoolBlocks(() => $('#repairEdit'), DET.flatMap((item, i) => repairRoutes[i].map(route => ({ route, item }))),
    (host, entry) => { host.innerHTML = editMarkup(entry); });
  Lab.registerPoolBlocks(() => $('#figFeature'), bookEntries, (host, entry) => { host.innerHTML = bookMarkup(entry); });
  Lab.readAll(() => [
    ...Object.values(guidance).flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]),
    ...BLOCKS.flatMap(block => [[block.t, 'en'], [block.zh, 'zh']]),
    ...GALLERY.flatMap(media => [[media.en, 'en'], [media.zh, 'zh']])
  ]);
})();
