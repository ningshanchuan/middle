(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const BOOKS = {
    thread: {
      name: pair('The Blue Thread', '《蓝线》'),
      mark: '✦',
      kind: pair('Mystery story', '悬疑故事'),
      sample: [
        pair('The library door was locked, but a blue thread lay across the threshold.', '图书馆的门锁着，门槛上却横着一根蓝线。'),
        pair('Tong recognized the color from the kite in the window. She slipped the thread into her pocket.', '阿桐认出，那是橱窗里那只风筝的颜色。她悄悄把线收进口袋。'),
      ],
    },
    drift: {
      name: pair('Seeds on the Wind', '《种子乘风》'),
      mark: '≋',
      kind: pair('Science nonfiction', '科普短文'),
      sample: [
        pair('A maple’s winged fruit spins as it falls. The wing slows the fall of the seed inside.', '枫树的翅果旋转着落下。薄薄的翅让里面的种子落得慢一些。'),
        pair('That extra time gives the wind another chance to carry the seed away from the tree.', '多出的这一点时间，让风有机会把种子带得离树更远。'),
      ],
    },
    moon: {
      name: pair('Moon in a Puddle', '《水洼里的月亮》'),
      mark: '◐',
      kind: pair('Poem', '短诗'),
      sample: [
        pair('A moon in a puddle.', '一弯月亮，落在水洼里。'),
        pair('My shoe touches water.', '鞋尖一点，'),
        pair('The sky breaks into rings.', '天空散成一圈圈波纹。'),
      ],
    },
  };
  const PURPOSES = {
    enjoy: pair('Read for pleasure', '享受阅读'),
    trace: pair('Follow a character’s choices', '追踪人物的选择'),
    learn: pair('Explain how something works', '弄明白一个过程'),
    notice: pair('Notice an image or a turn of phrase', '留意一个画面或一句妙语'),
  };
  const STRATEGIES = {
    same: pair('Keep my usual approach', '沿用原来的读法'),
    sample: pair('Sample a page before I commit', '先试读一页，再决定'),
    retell: pair('Pause and retell one scene', '停下来复述一段情节'),
    sketch: pair('Read a short part and sketch the steps', '少读一点，用箭头画出过程'),
    reread: pair('Read one short part twice', '把一小段读两遍'),
  };
  const DAYS = {
    mon: { name: pair('Monday', '周一'), times: [pair('4:30–4:45 pm', '16:30–16:45')], limits: [15] },
    wed: { name: pair('Wednesday', '周三'), times: [pair('6:40–7:00 pm', '18:40–19:00'), pair('6:50–7:00 pm', '18:50–19:00')], limits: [20, 10] },
    fri: { name: pair('Friday', '周五'), times: [pair('5:00–5:20 pm', '17:00–17:20')], limits: [20] },
    sun: { name: pair('Sunday', '周日'), times: [pair('10:00–10:30 am', '10:00–10:30')], limits: [30] },
  };
  const MINUTES = [5, 10, 15, 20, 30];
  const CASES = {
    mei: {
      name: pair('Mei’s log', '小梅的记录'),
      title: pair('A rehearsal runs long', '排练晚结束了'),
      context: pair('Mei plans to follow the clues in a mystery story.', '小梅想跟着线索读一个悬疑故事。'),
      notes: [
        [pair('Wednesday · plan', '周三 · 计划'), pair('I set aside 20 minutes after rehearsal for The Blue Thread.', '我打算排练结束后，花二十分钟读《蓝线》。')],
        [pair('Wednesday · actual', '周三 · 实际'), pair('Rehearsal ran ten minutes late. I started the scene and had to stop halfway.', '排练晚结束了十分钟。我只来得及把那段情节读到一半。')],
        [pair('Sunday · actual', '周日 · 实际'), pair('I had the full 15 minutes. I finished the scene and explained why the blue thread mattered.', '我读足了十五分钟。这段情节读完了，我还讲清了蓝线为什么重要。')],
      ],
      worked: [pair('Rehearsal left only ten minutes on Wednesday.', '排练晚结束，周三只剩十分钟。'), pair('On Sunday, Mei finished the scene and explained the clue.', '周日小梅读完了，还讲清了线索。'), pair('Keep The Blue Thread. Move the 20-minute block to Friday.', '接着读《蓝线》，把二十分钟挪到周五。')],
      purpose: 'trace',
      blocks: { wed: { book: 'thread', minutes: 20 }, sun: { book: 'thread', minutes: 15 } },
    },
    lin: {
      name: pair('Lin’s log', '小林的记录'),
      title: pair('A diagram is hard to understand', '这张图没看懂'),
      context: pair('Lin wants to explain how a maple seed travels.', '小林想讲清楚枫树种子是怎么传播的。'),
      notes: [
        [pair('Monday · plan', '周一 · 计划'), pair('I gave myself 15 minutes to read about seeds. I hoped to finish four pages.', '我给自己留了十五分钟读种子的内容，打算读完四页。')],
        [pair('Monday · actual', '周一 · 实际'), pair('I read for all 15 minutes. I went over the diagram twice and still couldn’t explain the arrows.', '我读足了十五分钟。那张图看了两遍，还是说不清箭头表示什么。')],
        [pair('Friday · actual', '周五 · 实际'), pair('I sketched the winged fruit. Then I could explain why the seed inside falls more slowly.', '我画了张翅果草图。这样一来，我能说清里面的种子为什么落得更慢了。')],
      ],
      worked: [pair('Lin had 15 minutes but couldn’t explain the arrows.', '小林读足十五分钟，还是说不清箭头的意思。'), pair('A quick sketch helped Lin explain the wing.', '小林画了张草图，就能讲清翅的作用。'), pair('Keep 15 minutes. Try two pages and draw the steps.', '仍读十五分钟。先读两页，用箭头画出过程。')],
      purpose: 'learn',
      blocks: { mon: { book: 'drift', minutes: 15 }, fri: { book: 'drift', minutes: 15 } },
    },
    ari: {
      name: pair('Ari’s log', '阿里的记录'),
      title: pair('Ari wants to follow one character’s choices', '阿里想跟着同一个人物读下去'),
      context: pair('Ari wants to see how one character’s choices lead to the next scene.', '阿里想看看人物的选择如何推动情节发展。'),
      notes: [
        [pair('Friday · plan', '周五 · 计划'), pair('I picked a collection of short poems. My goal was to track one character across several scenes.', '我选了一本短诗集，打算追踪同一个人物在几个场景里的选择。')],
        [pair('Friday · actual', '周五 · 实际'), pair('I finished three poems in 15 minutes. I liked the moon in the puddle, but each poem stood on its own.', '十五分钟里我读完了三首诗。我喜欢水洼里的月亮，可这几首诗彼此独立。')],
        [pair('Sunday · actual', '周日 · 实际'), pair('I tried a mystery story for a page. Tong’s choice to keep the thread made me want to read the next scene.', '我试读了一页悬疑故事。看到阿桐把线收起来，我就想接着看。')],
      ],
      worked: [pair('Ari enjoyed the poems. Each had a different scene.', '阿里喜欢这些诗，但每首诗写的场景不同。'), pair('After reading one page of the mystery, Ari wanted to keep reading.', '试读一页悬疑故事，阿里就想接着往下看。'), pair('Keep the time. Switch to The Blue Thread and follow Tong’s choices.', '保留原时长，换成《蓝线》，追踪阿桐的选择。')],
      purpose: 'trace',
      blocks: { fri: { book: 'moon', minutes: 15 }, sun: { book: 'moon', minutes: 15 } },
    },
  };
  const T = {
    sceneFirst: pair('Wednesday · 20 minutes planned, only 10 free', '周三 · 原计划读二十分钟，只剩十分钟'),
    sceneSecond: pair('Friday · All 20 minutes fit', '周五 · 有完整的二十分钟'),
    first: pair('Week 1 · First draft', '第一周 · 初稿'),
    second: pair('Week 2 · Revised draft', '第二周 · 修改稿'),
    planHint: pair('Drag a title or time onto a day. You can also choose it, then choose a day.', '把书名或时长拖到某天。也可以先选书名或时长，再选日期。'),
    secondHint: pair('Week 2 follows Week 1 until you edit it here. Try moving a block or changing the reading strategy.', '第二周先沿用第一周的安排。你可以单独修改，比如挪动时段或换种读法。'),
    purpose: pair('Reading purpose', '阅读目的'),
    strategy: pair('Reading strategy', '阅读方法'),
    text: pair('Reading cards', '试读卡'),
    duration: pair('Time blocks', '阅读时长'),
    minutes: pair('{n} min', '{n} 分钟'),
    available: pair('{n} min free', '空闲 {n} 分钟'),
    open: pair('Open window', '还没安排'),
    fits: pair('Fits', '时间够'),
    over: pair('{n} min over', '超出 {n} 分钟'),
    overLabel: pair('Over the available time', '超出空闲时段'),
    addBook: pair('Select a day to place this book.', '选一天放入这本书。'),
    addTime: pair('Select a day for this time block. An empty day uses the open book.', '选一天放入这段时长。如果那天还没安排，就用当前翻开的书。'),
    placeMove: pair('Select another day to move or swap this block.', '另选一天，移动或交换这段安排。'),
    move: pair('Pick up block', '拿起这段安排'),
    clear: pair('Clear selected day', '清空所选日期'),
    listenSlot: pair('Hear selected day', '听所选日期的安排'),
    inspect: pair('Select a day to inspect or move a block.', '选一天查看或挪动这段安排。'),
    copyWeek: pair('Copy the Week 1 plan again', '重新使用第一周计划'),
    total: pair('Total planned time', '计划阅读时长合计'),
    chooseSlot: pair('The block is on the calendar.', '阅读安排已放进日历。'),
    selected: pair('Day selected.', '已选好日期。'),
    moved: pair('The reading block moved.', '阅读安排已挪动。'),
    swapped: pair('The two reading blocks swapped days.', '两段阅读安排已交换日期。'),
    blockCopied: pair('The reading block was copied to this week.', '阅读安排已复制到这一周。'),
    cleared: pair('The selected day is open again.', '所选日期已腾空。'),
    copied: pair('Week 2 now uses the first draft.', '第二周已沿用初稿。'),
    undoCopy: pair('Undo reset', '撤销重置'),
    restored: pair('Your Week 2 draft is back.', '已恢复刚才的第二周草稿。'),
    readerLogs: pair('Reader logs', '读者的阅读记录'),
    pin: pair('Pin as evidence', '留作依据'),
    unpin: pair('✓ Pinned', '✓ 已留作依据'),
    removePin: pair('Remove pinned evidence', '取消这条依据'),
    worked: pair('One way to revise this plan', '这个计划可以这样改'),
    clue: pair('What happened', '发生了什么'),
    evidence: pair('A second detail from the log', '另一条依据'),
    revision: pair('A change to try', '可以这样改'),
    sameDraft: pair('Try a change in Week 2. Both drafts currently have the same reading choices.', '试着改一下第二周。两周目前的阅读安排相同。'),
    changedDraft: pair('The drafts differ. Pick one change to explain.', '两周的安排有了不同。选一处改动，说说理由。'),
    noPins: pair('Pinned details will appear here.', '夹好的阅读记录会出现在这里。'),
    onePin: pair('Add a second detail to support your change.', '再留一条记录，作为改动的依据。'),
    enoughPins: pair('Use the details below to explain your change.', '用下面的记录说明为什么要改。'),
    noBlocks: pair('No blocks placed yet.', '还没安排阅读时段。'),
    write: pair('Add a sentence to your card before saving.', '先在反思单上写一句话，再保存。'),
    saved: pair('★ Reflection saved in this browser.', '★ 反思单已保存在此浏览器。'),
    draftSaved: pair('Draft saved. Revise Week 2 and pin two details to finish the activity.', '草稿已保存。修改第二周，并留两条记录作为依据，就能完成这一环节。'),
    tempSaved: pair('★ Reflection ready. Download it to keep a copy.', '★ 反思单已写好。下载即可留存。'),
    edited: pair('Save again to update your saved copy.', '再次保存，就能更新已保存的反思。'),
    imageAlt: pair('Shelves and books in the children’s area at Helsinki Central Library Oodi', '赫尔辛基颂歌中央图书馆儿童区的书架与图书'),
    voiceLabel: pair('Read-aloud voice', '朗读声音'),
    themeLabel: pair('Switch light or dark theme', '切换浅色或深色模式'),
    textbook: pair('Curriculum link · Grade 7 reading activity and whole-book reading', '对应课程 · 统编七上《少年正是读书时》与第四学段整本书阅读'),
  };

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const QUIZ = [
    question(pair('Which plan states a reading purpose?', '哪条计划说清了阅读目的？'), [
      pair('Read at 5:00 on Friday.', '周五五点读书。'),
      pair('Read to find out why the narrator changes their mind.', '读的时候，弄明白叙述者为什么改变了想法。'),
      pair('Read for ten minutes.', '读十分钟。'),
    ], 1, pair('A purpose says what you want from reading. A day and a duration say when and for how long.', '阅读目的说明想从书中获得什么。日期和时长说明什么时候读、读多久。')),
    question(pair('You are free from 4:30 to 4:45. Which block fits and leaves five minutes for a note?', '四点半到四点四十五有空。哪段阅读能留出五分钟写笔记？'), [
      pair('20 minutes', '二十分钟'), pair('15 minutes', '十五分钟'), pair('10 minutes', '十分钟'),
    ], 2, pair('There are 15 minutes free. A ten-minute block leaves five minutes.', '总共有十五分钟。读十分钟，还剩五分钟。')),
    question(pair('Which note best shows what a reader understood?', '哪条笔记最能看出读者读懂了什么？'), [
      pair('I explained why the character hid the letter.', '我讲清了人物为什么把信藏起来。'),
      pair('I read for 18 minutes.', '我读了十八分钟。'),
      pair('I stopped on page nine.', '我读到第九页。'),
    ], 0, pair('Explaining why the letter was hidden shows what the reader understood. Minutes and pages track time and progress.', '说清人物为什么藏信，就能看出读者理解了什么。分钟数和页码记录用时和进度。')),
    question(pair('Sam lost ten minutes to a late bus. On Saturday, Sam finished a scene and retold it. What change fits both clues?', '公交晚点占去小山十分钟。周六，小山读完一段，还能复述。哪处改动符合两条线索？'), [
      pair('Switch to a simpler book.', '换一本更简单的书。'),
      pair('Move the interrupted block to a steadier time.', '把被打断的安排挪到更稳妥的时段。'),
      pair('Reread the same sentence three times.', '把同一句话读三遍。'),
    ], 1, pair('The late bus explains the lost time. The retelling shows that the story made sense when time was available.', '公交晚点解释了时间为什么不够；能复述说明时间充足时，小山读得懂。')),
    question(pair('With the full 15 minutes, Jia still can’t explain a dense diagram. What’s a useful next step?', '小佳读足十五分钟，还是说不清一张复杂的图。下一步可以怎么做？'), [
      pair('Move the same plan from Monday to Tuesday.', '把一模一样的计划从周一挪到周二。'),
      pair('Raise the page goal.', '提高目标页数。'),
      pair('Read a shorter part and sketch the steps.', '少读一点，把步骤画出来。'),
    ], 2, pair('The log points to a comprehension problem. Sketching the steps can make the diagram easier to follow.', '记录说明困难出在理解上。画出步骤，可以帮助理清图的意思。')),
    question(pair('Ari understands the poems and enjoys them. Which text better fits a goal of tracing one character’s choices?', '阿里读得懂诗，也喜欢这些诗。要追踪同一个人物的选择，哪种读物更合适？'), [
      pair('A story where that character appears in connected scenes.', '同一个人物出现在相互衔接的几个场景里的故事。'),
      pair('A second set of unrelated poems.', '另一组彼此独立的诗。'),
      pair('A list of unrelated book titles.', '一份彼此无关的书名清单。'),
    ], 0, pair('Connected scenes let you follow the same person and see what happens after their choices.', '相互衔接的场景让你跟着同一个人物，看到每个选择带来的结果。')),
    question(pair('On Tuesday, Ivy understood four pages in ten minutes. What’s a reasonable starting plan for a similar chapter?', '周二，小艾用十分钟读懂了四页。下一章难度相近，怎么估计比较合适？'), [
      pair('Always finish exactly four pages, even if the text changes.', '今后每次固定读四页，即使内容变了也一样。'),
      pair('Plan roughly four pages for ten minutes, then adjust as needed.', '先按十分钟读四页来安排，再根据实际情况调整。'),
      pair('Plan ten pages in four minutes.', '安排四分钟读十页。'),
    ], 1, pair('Use the sample to estimate a starting pace. Update the estimate when the text or the purpose changes.', '用试读来估计起步速度。读物或目的变了，可以重新估计。')),
    question(pair('Which reflection connects two details from a log to one clear change?', '哪份反思用两条记录说明了一处具体改动？'), [
      pair('I like my book and want to read more next week.', '我喜欢这本书，下周想多读点。'),
      pair('I’ll switch to Sunday because Sunday is my favorite day.', '我会改到周日，因为我最喜欢周日。'),
      pair('Practice took my Friday block. I finished a chapter on Sunday, so I’ll move the block there.', '周五的时间被训练占了，周日却读完了一章，所以下周我把这段阅读挪到周日。'),
    ], 2, pair('Practice took up Friday’s reading time, and the reader finished a chapter on Sunday. These two notes explain the move to Sunday.', '周五的时间被训练占了，周日读完了一章。这两条记录说明了为什么要把阅读改到周日。')),
  ];

  const keys = Object.keys;
  const timeText = (template, n) => Lab.fmt(template, { n });
  const join = values => values.join(' · ');
  const planners = [$('#planner-first'), $('#planner-second')];
  const caseKey = 'reading-plan-reflection:v1';
  const saveKey = id => 'reading-plan-reflection:v2:' + id;
  function loadSave(key) {
    try { return JSON.parse(localStorage.getItem(key)); }
    catch (_) { return null; }
  }

  const legacy = loadSave(caseKey);
  const clonePlan = draft => ({ ...draft, blocks: { ...draft.blocks } });
  const newCursor = () => ({ day: null, minutes: 15, tool: null, message: null, resetDraft: null });
  function cleanPlan(draft, fallback) {
    if (!draft || !Object.hasOwn(PURPOSES, draft.purpose)) return fallback;
    const blocks = {};
    keys(DAYS).forEach(day => {
      const block = draft.blocks?.[day];
      if (block && Object.hasOwn(BOOKS, block.book) && MINUTES.includes(block.minutes)) {
        blocks[day] = { book: block.book, minutes: block.minutes };
      }
    });
    return { purpose: draft.purpose, strategy: Object.hasOwn(STRATEGIES, draft.strategy) ? draft.strategy : 'same', blocks };
  }

  function draftsDiffer(before, after) {
    if (!after) return false;
    return before.purpose !== after.purpose || before.strategy !== after.strategy || keys(DAYS).some(day => {
      const a = before.blocks[day], b = after.blocks[day];
      return a?.book !== b?.book || a?.minutes !== b?.minutes;
    });
  }

  const workbooks = Object.fromEntries(keys(CASES).map(id => {
    const example = CASES[id];
    const reflection = loadSave(saveKey(id)) ?? legacy?.[id];
    const before = cleanPlan(reflection?.before, { purpose: example.purpose, strategy: 'same', blocks: { ...example.blocks } });
    const after = cleanPlan(reflection?.after, null);
    const pins = Array.isArray(reflection?.pins) ? reflection.pins.filter(i => Number.isInteger(i) && example.notes[i]) : [];
    const saved = typeof reflection?.text === 'string' ? {
      text: reflection.text, before: clonePlan(before), after: after ? clonePlan(after) : null, pins,
    } : null;
    const startBook = Object.values(example.blocks)[0].book;
    return [id, {
      before, after, book: startBook, pins: new Set(pins), note: 0, cursors: [newCursor(), newCursor()],
      draft: saved?.text ?? '', saved,
      status: saved ? (draftsDiffer(before, after) && new Set(pins).size >= 2 ? T.saved : T.draftSaved) : null,
    }];
  }));
  let reader = 'mei';
  let sceneWeek = 'first';
  let cursors = workbooks[reader].cursors;
  const workbook = () => workbooks[reader];
  const plan = week => week ? (workbook().after || workbook().before) : workbook().before;
  const editable = week => {
    const sheet = workbook();
    if (week && !sheet.after) sheet.after = clonePlan(sheet.before);
    return plan(week);
  };
  const planTitle = week => L(week ? T.second : T.first);
  const windowIndex = week => reader === 'mei' ? week : 0;
  const dayLimit = (day, week) => DAYS[day].limits[windowIndex(week)] ?? DAYS[day].limits[0];
  const dayTime = (day, week) => L(DAYS[day].times[windowIndex(week)] ?? DAYS[day].times[0]);
  const readParts = (element, parts) => { element.dataset.readPara = JSON.stringify(parts.map(L)); };

  function renderScene() {
    $('#shelf-scene').dataset.week = sceneWeek;
    $$('[data-scene-week]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.sceneWeek === sceneWeek)));
    $('#scene-status').textContent = L(sceneWeek === 'first' ? T.sceneFirst : T.sceneSecond);
  }

  function renderShelf() {
    const { book } = workbook();
    const choices = $('#covers');
    if (!choices.children.length) {
      choices.innerHTML = keys(BOOKS).map(id => '<button type="button" class="cover" data-book="' + id + '" draggable="true"><span class="cover-mark" aria-hidden="true">' + BOOKS[id].mark + '</span><span></span></button>').join('');
    }
    $$('.cover', choices).forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.book === book));
      button.lastElementChild.textContent = L(BOOKS[button.dataset.book].name);
    });
    const sample = BOOKS[book];
    $('#sample-card').innerHTML = '<h3>' + L(sample.name) + '</h3><p>' + L(sample.kind) + '</p><blockquote>' +
      sample.sample.map(line => '<p>' + L(line) + '</p>').join('') + '</blockquote>';
  }

  function renderLog() {
    const example = CASES[reader];
    const sheet = workbook();
    const tabs = $('#log-select');
    tabs.setAttribute('aria-label', L(T.readerLogs));
    tabs.innerHTML = keys(CASES).map(id => '<button type="button" class="read-action" data-reader="' + id +
      '" aria-pressed="' + (reader === id) + '">' + L(CASES[id].name) + '</button>').join('');
    $('#log-heading').innerHTML = '<h3>' + L(example.title) + '</h3><p>' + L(example.context) + '</p>';
    $('#log-entries').innerHTML = example.notes.map(([label, note], index) => {
      const pinned = sheet.pins.has(index);
      return '<div class="log-entry"><button type="button" class="read-action note-choice" data-note="' + index +
        '" aria-pressed="' + (sheet.note === index) + '"><span>' + L(label) + '</span>' + L(note) + '</button>' +
        '<button type="button" class="read-action pin" data-pin="' + index + '" aria-pressed="' + pinned +
        '" aria-label="' + join([L(pinned ? T.removePin : T.pin), L(label)]) + '">' + L(pinned ? T.unpin : T.pin) + '</button></div>';
    }).join('');
    $$('[data-note]').forEach(button => readParts(button, example.notes[button.dataset.note]));
    $('#log-diagram').innerHTML = '<figcaption>' + L(T.worked) + '</figcaption><dl class="log-diagram-steps">' +
      [T.clue, T.evidence, T.revision].map((label, i) => '<div><dt>' + L(label) + '</dt><dd>' + L(example.worked[i]) + '</dd></div>').join('') + '</dl>';
  }

  function selectOptions(items, current) {
    return keys(items).map(key => '<option value="' + key + '"' + (key === current ? ' selected' : '') +
      '>' + L(items[key]) + '</option>').join('');
  }

  function buildPlanner(week) {
    const dest = planners[week];
    const chosen = plan(week);
    const button = (action, label, disabled = false) => '<button type="button" class="read-action" data-action="' + action +
      '"' + (disabled ? ' disabled' : '') + '>' + L(label) + '</button>';
    dest.innerHTML = '<h3>' + planTitle(week) + '</h3><p class="plan-hint">' + L(T.planHint) + '</p>' +
      (week ? '<p class="plan-hint">' + L(T.secondHint) + '</p>' : '') +
      '<div class="plan-choices"><label><span>' + L(T.purpose) + '</span><select data-plan-field="purpose">' +
      selectOptions(PURPOSES, chosen.purpose) + '</select></label>' +
      (week ? '<label><span>' + L(T.strategy) + '</span><select data-plan-field="strategy">' +
      selectOptions(STRATEGIES, chosen.strategy) + '</select></label>' : '') + '</div>' +
      '<div class="palette"><fieldset><legend>' + L(T.text) + '</legend><div class="tool-set">' +
      keys(BOOKS).map(id => '<button type="button" class="read-action book-token" data-tool-book="' + id +
        '" data-book="' + id + '" draggable="true">' + L(BOOKS[id].name) + '</button>').join('') + '</div></fieldset>' +
      '<fieldset><legend>' + L(T.duration) + '</legend><div class="tool-set">' +
      MINUTES.map(n => '<button type="button" class="read-action" data-tool-minutes="' + n +
        '" draggable="true">' + timeText(T.minutes, n) + '</button>').join('') + '</div></fieldset></div>' +
      '<p class="tool-status" role="status"></p><div class="calendar">' + keys(DAYS).map(day =>
        '<button type="button" class="slot" data-day="' + day + '"><span class="day"></span><span class="window" data-noread></span>' +
        '<span class="slot-book"></span><span class="meter" aria-hidden="true"><i></i></span>' +
        '<span class="fit"><span class="used" data-noread></span><span class="fit-label"></span></span></button>').join('') + '</div><div class="plan-tools">' +
      button('move', T.move, true) + button('clear', T.clear, true) + button('hear', T.listenSlot, true) +
      (week ? button('copy', T.copyWeek) + button('undo', T.undoCopy, true) : '') + '</div><p class="plan-total"><span>' + L(T.total) +
      '</span> <output data-noread></output></p>';
    updatePlanner(week);
  }

  function updatePlanner(week, restoreDay) {
    const dest = planners[week];
    const cursor = cursors[week];
    const current = plan(week);
    if (week) $('[data-plan-field="strategy"]', dest).value = current.strategy;
    $('[data-plan-field="purpose"]', dest).value = current.purpose;
    $$('[data-tool-book], [data-tool-minutes]', dest).forEach(button => {
      const tool = getTool(button);
      const active = cursor.tool?.kind === tool.kind && cursor.tool.value === tool.value;
      button.setAttribute('aria-pressed', String(active));
    });
    const hint = { book: T.addBook, minutes: T.addTime, move: T.placeMove };
    $('.tool-status', dest).textContent = L(cursor.message || hint[cursor.tool?.kind] || T.inspect);
    $$('[data-day]', dest).forEach(slot => {
      const { day } = slot.dataset;
      const block = current.blocks[day];
      const limit = dayLimit(day, week);
      const used = block?.minutes || 0;
      const overflow = used > limit;
      slot.setAttribute('aria-pressed', String(cursor.day === day));
      slot.draggable = Boolean(block);
      if (block) slot.dataset.book = block.book;
      else delete slot.dataset.book;
      $('.day', slot).textContent = L(DAYS[day].name);
      $('.window', slot).textContent = join([dayTime(day, week), timeText(T.available, limit)]);
      $('.slot-book', slot).textContent = L(block ? BOOKS[block.book].name : T.open);
      $('.meter', slot).hidden = !block;
      $('.meter i', slot).style.width = Math.min(100, used / limit * 100) + '%';
      const fit = $('.fit', slot);
      fit.hidden = !block;
      fit.classList.toggle('over', overflow);
      $('.used', fit).textContent = timeText(T.minutes, used) + ' · ';
      const label = $('.fit-label', fit);
      label.textContent = overflow ? timeText(T.over, used - limit) : L(T.fits);
      label.toggleAttribute('data-noread', overflow);
      const parts = [DAYS[day].name, block ? BOOKS[block.book].name : T.open];
      if (block) parts.push(overflow ? T.overLabel : T.fits);
      readParts(slot, parts);
    });
    const selected = current.blocks[cursor.day];
    $('[data-action="move"]', dest).disabled = !selected;
    $('[data-action="move"]', dest).setAttribute('aria-pressed', String(cursor.tool?.kind === 'move'));
    $('[data-action="clear"]', dest).disabled = !selected;
    $('[data-action="hear"]', dest).disabled = !cursor.day;
    if (week) {
      $('[data-action="copy"]', dest).disabled = !workbook().after;
      $('[data-action="undo"]', dest).disabled = !cursor.resetDraft;
    }
    $('.plan-total output', dest).textContent = timeText(T.minutes, Object.values(current.blocks).reduce((sum, block) => sum + block.minutes, 0));
    if (restoreDay) $('[data-day="' + restoreDay + '"]', dest)?.focus();
  }

  function getTool(button) {
    if (button.dataset.toolBook) return { kind: 'book', value: button.dataset.toolBook };
    if (button.dataset.toolMinutes) return { kind: 'minutes', value: Number(button.dataset.toolMinutes) };
    return null;
  }

  function chooseBook(id, week) {
    workbook().book = id;
    renderShelf();
    if (week != null) chooseTool(week, { kind: 'book', value: id });
  }

  function chooseTool(week, tool) {
    const cursor = cursors[week];
    const exact = cursor.tool?.kind === tool?.kind && cursor.tool?.value === tool?.value;
    cursor.tool = exact ? null : tool;
    cursor.message = null;
    if (tool?.kind === 'minutes') cursor.minutes = tool.value;
    updatePlanner(week);
  }

  function applyBlock(week, day, tool, keyboardFocus) {
    const cursor = cursors[week];
    cursor.day = day;
    cursor.tool = null;
    cursor.message = T.selected;
    const moving = tool?.kind === 'move' && (tool.week !== week || tool.value !== day);
    if (!tool || (tool.kind === 'move' && !moving)) {
      updatePlanner(week, keyboardFocus ? day : null);
      return;
    }
    const existing = plan(week).blocks[day];
    if (tool.kind !== 'move') {
      const blocks = editable(week).blocks;
      blocks[day] = tool.kind === 'book'
        ? { book: tool.value, minutes: existing?.minutes || cursor.minutes }
        : { book: existing?.book || workbook().book, minutes: tool.value };
      cursor.message = T.chooseSlot;
    }
    if (moving) {
      const source = plan(tool.week).blocks[tool.value];
      if (!source) return updatePlanner(week, keyboardFocus ? day : null);
      const blocks = editable(week).blocks;
      if (week === tool.week) {
        if (existing) blocks[tool.value] = existing;
        else delete blocks[tool.value];
      }
      blocks[day] = source;
      cursor.message = week !== tool.week ? T.blockCopied : existing ? T.swapped : T.moved;
    }
    planChanged(week, keyboardFocus ? day : null);
  }

  function planChanged(week, restoreDay) {
    if (week && workbook().after) cursors[1].resetDraft = null;
    updatePlanner(week, restoreDay);
    if (!week && !workbook().after) updatePlanner(1);
    renderComparison();
    if (workbook().saved) setSaveStatus(T.edited);
  }

  function slotReadout(week, day) {
    const block = plan(week).blocks[day];
    const available = dayLimit(day, week);
    const parts = [L(DAYS[day].name), dayTime(day, week), timeText(T.available, available)];
    if (block) {
      parts.push(L(BOOKS[block.book].name), timeText(T.minutes, block.minutes),
        block.minutes > available ? timeText(T.over, block.minutes - available) : L(T.fits));
    } else {
      parts.push(L(T.open));
    }
    Lab.speak(parts.join(L(pair('. ', '。'))));
  }

  const dragType = 'application/x-reading-plan';
  function dragData(event, tool) {
    event.dataTransfer.setData(dragType, JSON.stringify({ ...tool, reader }));
    event.dataTransfer.effectAllowed = tool.kind === 'move' ? 'copyMove' : 'copy';
  }

  function attachPlanner(week) {
    const dest = planners[week];
    dest.addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button || event.target.closest('.lab-hsay')) return;
      const cursor = cursors[week];
      const { day, action, toolBook } = button.dataset;
      if (day) return applyBlock(week, day, cursor.tool, true);
      if (toolBook) return chooseBook(toolBook, week);
      const tool = getTool(button);
      if (tool) return chooseTool(week, tool);
      if (action === 'move') {
        chooseTool(week, cursor.tool?.kind === 'move' ? null : { kind: 'move', value: cursor.day, week });
      } else if (action === 'clear') {
        delete editable(week).blocks[cursor.day];
        cursor.tool = null;
        cursor.message = T.cleared;
        planChanged(week, cursor.day);
      } else if (action === 'hear') {
        slotReadout(week, cursor.day);
      } else if (action === 'copy') {
        cursor.resetDraft = workbook().after;
        workbook().after = null;
        cursor.tool = null;
        cursor.message = T.copied;
        planChanged(week);
        $('[data-action="undo"]', dest).focus();
      } else if (action === 'undo') {
        workbook().after = cursor.resetDraft;
        cursor.resetDraft = null;
        cursor.tool = null;
        cursor.message = T.restored;
        planChanged(week);
        $('[data-action="copy"]', dest).focus();
      }
    });
    dest.addEventListener('change', event => {
      const field = event.target.dataset.planField;
      if (!field) return;
      editable(week)[field] = event.target.value;
      planChanged(week);
    });
    dest.addEventListener('dragstart', event => {
      const button = event.target.closest('button');
      if (!button) return;
      const tool = getTool(button);
      if (tool) dragData(event, tool);
      else if (button.dataset.day && plan(week).blocks[button.dataset.day]) {
        dragData(event, { kind: 'move', value: button.dataset.day, week });
      }
    });
    dest.addEventListener('dragover', event => {
      const slot = event.target.closest('[data-day]');
      if (!slot || !event.dataTransfer.types.includes(dragType)) return;
      event.preventDefault();
      slot.classList.add('drop-over');
    });
    dest.addEventListener('dragleave', event => {
      const slot = event.target.closest('[data-day]');
      if (slot && !slot.contains(event.relatedTarget)) slot.classList.remove('drop-over');
    });
    dest.addEventListener('drop', event => {
      const slot = event.target.closest('[data-day]');
      const payload = event.dataTransfer.getData(dragType);
      if (!slot || !payload) return;
      event.preventDefault();
      slot.classList.remove('drop-over');
      let tool;
      try { tool = JSON.parse(payload); }
      catch (_) { return; }
      if (tool?.reader !== reader || !validTool(tool)) return;
      applyBlock(week, slot.dataset.day, tool, false);
    });
  }

  function validTool({ kind, value, week }) {
    if (kind === 'book') return Object.hasOwn(BOOKS, value);
    if (kind === 'minutes') return MINUTES.includes(value);
    return kind === 'move' && (week === 0 || week === 1) && Object.hasOwn(DAYS, value);
  }

  function renderComparison() {
    const sheet = workbook();
    $('#draft-comparison').innerHTML = [0, 1].map(week => {
      const current = plan(week);
      const list = keys(DAYS).filter(day => current.blocks[day]).map(day => {
        const block = current.blocks[day];
        return '<li data-review-day="' + day + '"><span>' + L(DAYS[day].name) + '</span> · <span>' + L(BOOKS[block.book].name) + '</span>' +
          '<span data-noread> · ' + timeText(T.minutes, block.minutes) + '</span></li>';
      }).join('');
      return '<article><h3>' + planTitle(week) + '</h3><p>' + L(PURPOSES[current.purpose]) + '</p>' +
        (week ? '<p>' + L(STRATEGIES[current.strategy]) + '</p>' : '') +
        (list ? '<ul>' + list + '</ul>' : '<p>' + L(T.noBlocks) + '</p>') + '</article>';
    }).join('') + '<p class="comparison-note">' + L(draftsDiffer(sheet.before, sheet.after) ? T.changedDraft : T.sameDraft) + '</p>';
    $$('#draft-comparison article').forEach((card, week) => {
      $$('[data-review-day]', card).forEach(row => {
        const day = row.dataset.reviewDay;
        readParts(row, [DAYS[day].name, BOOKS[plan(week).blocks[day].book].name]);
      });
    });
    const pins = [...sheet.pins].sort().map(index => CASES[reader].notes[index]);
    const pinHint = [T.noPins, T.onePin][pins.length] || T.enoughPins;
    $('#pinned-details').innerHTML = '<p>' + L(pinHint) + '</p>' + (pins.length ? '<ul>' + pins.map(([heading, note]) =>
      '<li><strong>' + L(heading) + '</strong><br> ' + L(note) + '</li>').join('') + '</ul>' : '');
    $$('#pinned-details li').forEach((row, index) => readParts(row, pins[index]));
  }

  function setSaveStatus(status) {
    workbook().status = status;
    $('#save-status').textContent = L(status);
  }

  function reflectionFile(record) {
    const pins = [...record.pins].sort().map(i => join(CASES[reader].notes[i].map(L)));
    const drafts = [0, 1].map(week => {
      const current = week ? record.after || record.before : record.before;
      const blocks = keys(DAYS).filter(day => current.blocks[day]).map(day => {
        const block = current.blocks[day];
        return join([L(DAYS[day].name), dayTime(day, week), L(BOOKS[block.book].name), timeText(T.minutes, block.minutes)]);
      });
      return [planTitle(week), L(PURPOSES[current.purpose]), ...(week ? [L(STRATEGIES[current.strategy])] : []),
        ...(blocks.length ? blocks : [L(T.noBlocks)])].join('\n');
    });
    return [L(CASES[reader].name), ...drafts, pins.join('\n'), record.text].filter(Boolean).join('\n\n') + '\n';
  }

  function render() {
    renderScene();
    renderShelf();
    renderLog();
    buildPlanner(0);
    buildPlanner(1);
    renderComparison();
    $('#reflection-text').value = workbook().draft;
    $('#download').hidden = !workbook().saved;
    setSaveStatus(workbook().status);
    $('#library-photo').alt = L(T.imageAlt);
    [['.lab-voice', T.voiceLabel], ['.lab-theme', T.themeLabel]].forEach(([selector, label]) => {
      const control = $(selector);
      if (control) {
        control.title = L(label);
        control.setAttribute('aria-label', L(label));
      }
    });
    const footer = $('.lab-footer > p');
    if (footer) footer.textContent = L(T.textbook);
  }

  Lab.ready(() => {
    const scene = $('#shelf-scene');
    const replay = () => {
      scene.classList.remove('is-playing');
      void scene.offsetWidth;
      scene.classList.add('is-playing');
    };
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const syncMotion = () => {
      $('#replay').hidden = motion.matches;
      if (motion.matches) scene.classList.remove('is-playing');
    };
    syncMotion();
    motion.addEventListener('change', syncMotion);
    $('#replay').addEventListener('click', replay);
    $$('[data-scene-week]').forEach(button => button.addEventListener('click', () => {
      scene.classList.remove('is-playing');
      sceneWeek = button.dataset.sceneWeek;
      renderScene();
    }));
    if (!motion.matches) replay();
    $('#covers').addEventListener('click', event => {
      const cover = event.target.closest('[data-book]');
      if (cover) chooseBook(cover.dataset.book, 0);
    });
    $('#covers').addEventListener('dragstart', event => {
      const cover = event.target.closest('[data-book]');
      if (cover) dragData(event, { kind: 'book', value: cover.dataset.book });
    });
    $('#listen-book').addEventListener('click', () => Lab.speak(BOOKS[workbook().book].sample.map(L).join(' ')));
    $('#log-select').addEventListener('click', event => {
      const tab = event.target.closest('[data-reader]');
      if (!tab || tab.dataset.reader === reader) return;
      reader = tab.dataset.reader;
      cursors = workbook().cursors;
      render();
      $('[data-reader="' + reader + '"]').focus();
    });
    $('#log-entries').addEventListener('click', event => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.dataset.note != null) {
        workbook().note = Number(button.dataset.note);
        $$('[data-note]').forEach(note => note.setAttribute('aria-pressed', String(note === button)));
      } else if (button.dataset.pin != null) {
        const index = Number(button.dataset.pin);
        const pins = workbook().pins;
        if (pins.has(index)) pins.delete(index);
        else pins.add(index);
        renderLog();
        renderComparison();
        if (workbook().saved) setSaveStatus(T.edited);
        $('[data-pin="' + index + '"]').focus();
      }
    });
    $('#listen-log').addEventListener('click', () => Lab.speak(L(CASES[reader].notes[workbook().note][1])));
    planners.forEach((_, week) => attachPlanner(week));
    $('#reflection-text').addEventListener('input', event => {
      workbook().draft = event.target.value;
      if (workbook().saved) setSaveStatus(T.edited);
    });
    $('#reflection-form').addEventListener('submit', event => {
      event.preventDefault();
      const text = workbook().draft.trim();
      if (!text) {
        setSaveStatus(T.write);
        $('#reflection-text').focus();
        return;
      }
      const sheet = workbook();
      const record = {
        text, before: clonePlan(sheet.before), after: sheet.after ? clonePlan(sheet.after) : null, pins: [...sheet.pins],
      };
      sheet.saved = record;
      $('#download').hidden = false;
      try {
        localStorage.setItem(saveKey(reader), JSON.stringify(record));
        setSaveStatus(draftsDiffer(record.before, record.after) && record.pins.length >= 2 ? T.saved : T.draftSaved);
      } catch (_) {
        setSaveStatus(T.tempSaved);
      }
    });
    $('#download').addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([reflectionFile(workbook().saved)], { type: 'text/plain;charset=utf-8' }));
      const link = document.createElement('a');
      link.href = url;
      link.download = L(pair('reading-reflection.txt', '阅读计划反思.txt'));
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    });
    const quiz = $('#quiz');
    Lab.quiz(quiz, QUIZ, { count: QUIZ.length, pool: QUIZ });
    $('.feedback', quiz).setAttribute('role', 'status');
    $('.qtext', quiz).tabIndex = -1;
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) $('.qnext', quiz).focus();
      if (event.target.closest('.qnext')) $('.qtext', quiz).focus();
    });
    document.addEventListener('dragend', () => $$('.drop-over').forEach(slot => slot.classList.remove('drop-over')));
  });
  Lab.onLang(render);

  // Include closed panels and other states the crawler cannot see on its first pass.
  // Calendar measurements and quiz scores stay live. The five fixed time tools are labels.
  const fromMarkup = html => {
    const template = document.createElement('template');
    template.innerHTML = html;
    return template.content.textContent.trim();
  };
  const staticText = $$('main [data-zh], main [data-zh-html]').map(el => el.hasAttribute('data-zh')
    ? pair(el.textContent.trim(), el.dataset.zh)
    : pair(el.textContent.trim(), fromMarkup(el.dataset.zhHtml)));
  const clips = [
    ...Object.values(T).filter(value => !value.en.includes('{n}')),
    ...Object.values(PURPOSES), ...Object.values(STRATEGIES), ...staticText,
    ...MINUTES.map(n => pair(T.minutes.en.replace('{n}', n), T.minutes.zh.replace('{n}', n))),
    ...Object.values(DAYS).map(day => day.name),
    ...Object.values(BOOKS).flatMap(item => [item.name, item.kind, ...item.sample, pair(
      item.sample.map(line => line.en).join(' '), item.sample.map(line => line.zh).join(' '),
    )]),
    ...Object.values(CASES).flatMap(item => [item.name, item.title, item.context, ...item.notes.flat(), ...item.worked]),
    pair('✅ Correct!', '✅ 答对了！'),
    pair('Next question ▶', '下一题 ▶'),
    pair('Play again ↺', '再来一轮 ↺'),
  ];
  const textRows = values => values.flatMap(value => ['en', 'zh'].map(lang => [value[lang], lang]));
  const field = $('#reflection-text');
  const fieldHint = pair(field.placeholder, field.dataset.zhPlaceholder);
  Lab.readAll(() => textRows([...clips, fieldHint]));
  if (Lab.collectAll) {
    Lab.registerPool(textRows(QUIZ.flatMap(q => {
      const answer = q.options[q.answer];
      const feedback = pair('❌ Not quite. Answer: ' + answer.en, '❌ 不对，正确答案：' + answer.zh);
      return [q.q, ...q.options, q.explain, feedback];
    })));
  }
})();
