(() => {
  'use strict';

  const pair = (en, zh) => ({ en, zh });
  const slots = [
    [
      pair('Return library books', '归还图书'),
      pair('Could you drop off our library books?', '能帮忙还一下我们借的书吗？'),
      pair('Please return your library books.', '请归还从本馆借阅的图书。'),
      pair('Could you take care of it?', '能帮忙处理一下吗？')
    ],
    [
      pair('Book drop outside the east entrance', '东门外的还书箱'),
      pair('Use the drop box outside the east doors.', '放进东门外的还书箱就行。'),
      pair('Use the book drop outside the library’s east entrance.', '还书箱位于图书馆东门外。'),
      pair('Use the usual spot.', '还是放老地方。')
    ],
    [
      pair('By Friday at 5 p.m.', '周五下午五点前'),
      pair('By 5 p.m. Friday, please. Thanks!', '周五下午五点前还就行，谢谢！'),
      pair('The deadline is Friday at 5 p.m.', '截止时间为周五下午五点。'),
      pair('Whenever you get a chance.', '有空的时候再还。')
    ]
  ];
  const audiences = [
    {
      name: pair('A reader at the door', '走到门口的读者'),
      note: pair('They can see the library. Short lines make the action, location, and deadline easy to scan.',
        '读者看得见图书馆。分成几行短句，行动、地点和时间就一目了然。')
    },
    {
      name: pair('A friend who knows the library', '熟悉图书馆的好友'),
      note: pair('They know the books and the building. A friendly request fits, and the deadline still matters.',
        '好友知道是哪几本书，也熟悉图书馆。语气可以亲切些，时间仍要说清。')
    },
    {
      name: pair('A first-time visitor reading online', '在网上看告示的初访者'),
      note: pair('They may read the notice at home. Name the library entrance and the side to look on.',
        '读者可能在家看到告示。写清是图书馆哪个门，还书箱在门内还是门外。')
    }
  ];
  const wordingNotes = [
    [
      pair('The verb comes first. A passing reader sees the action right away.', '动词放在开头，路过的人一眼就知道要做什么。'),
      pair('“Could you” makes a friendly request. “Our” refers to books both friends know about.', '“能帮忙……吗”像在商量。“我们借的书”是双方都知道的。'),
      pair('“Please return” makes a direct, polite request to anyone reading.', '“请归还”把要做的事说得明确，也有礼貌。'),
      pair('“It” leaves the action open to guesswork. Name the books to make the request clear.', '“处理一下”说得含糊。写明要还书，读者才知道怎么做。')
    ],
    [
      pair('This short line names both the entrance and the box. It fits on a sign.', '这句短语写明了哪个门、哪个箱子，适合放在标牌上。'),
      pair('“The east doors” works if both friends know which building they mean.', '如果好友都知道是哪座楼，只说“东门”也能懂。'),
      pair('Naming the library helps someone who reads the message away from the building.', '写明是图书馆的东门，在别处读到消息的人也能找到。'),
      pair('“The usual spot” depends on shared knowledge. A new reader needs a location.', '“老地方”只有熟人懂。初访者需要具体地点。')
    ],
    [
      pair('A short line makes the exact day and time easy to find.', '短短一行，星期几和几点都能一眼找到。'),
      pair('“Thanks” adds warmth. The day and time still tell your friend when to go.', '“谢谢”让语气更亲切。日期和时间也都交代清楚了。'),
      pair('“Deadline” makes it clear that 5 p.m. is the latest time to return the books.', '“截止时间”明确表示，最晚要在下午五点还书。'),
      pair('“Whenever” makes the time sound flexible. A reader could miss the Friday deadline.', '“有空”听起来不着急。读者可能错过周五的截止时间。')
    ]
  ];
  const trailNotes = [
    pair('Two hikers stop at the boards. Look for the map below the red and blue headings.',
      '两名徒步者停在展板前。红色和蓝色标题下方，有一张大地图。'),
    pair('The large map shows the surrounding area. Hikers can use it to plan their route.',
      '大地图画出周边地形。徒步者可以对照地图规划路线。'),
    pair('The blue rules panel ends with three symbols. Their shapes make key restrictions easier to spot.',
      '蓝色规则栏底部有三个图标。图标能帮人很快找到重要的限制。')
  ];
  const models = [
    {
      text: pair('Could you return our books this Saturday? Take them to the desk just inside the west entrance. Thanks!',
        '这周六能帮忙还一下我们借的书吗？拿到西门里面的服务台就行，谢谢！'),
      reason: pair('“Our books” works because both friends know which books they borrowed and which library they used.',
        '好友知道是哪座图书馆，也知道“我们借的书”是哪几本。')
    },
    {
      text: pair('The return location changes this Saturday. Please take library books to the desk inside the library’s west entrance.',
        '本周六还书地点临时调整。请将借阅的图书交到图书馆西门内的服务台。'),
      reason: pair('“Inside the library’s west entrance” tells newcomers which building, which door, and which side of the door.',
        '“图书馆西门内”让初访者知道是哪座楼、哪个门，以及在门的哪一侧。')
    }
  ];

  const questions = [
    {
      q: pair('Which details should all three library messages carry?', '三种还书提醒都应该交代哪些信息？'),
      options: [
        pair('What to return, where to put it, and the deadline', '还什么、还到哪里、最晚何时还'),
        pair('A greeting, a signature, and the library’s history', '问候语、署名和图书馆的历史'),
        pair('The writer’s name and favorite book', '写作者的姓名和最喜欢的书')
      ],
      answer: 0,
      explain: pair('Readers need to know which books to return so they can get them to the right place by the deadline.',
        '让读者知道要还哪些书，并能在截止时间前把书还到指定地点。')
    },
    {
      q: pair('A first-time visitor reads the notice at home. Which location helps most?', '第一次来图书馆的人在家看到告示。哪种地点说明最有帮助？'),
      options: [
        pair('The usual box', '平时用的那个箱子'),
        pair('The book drop outside the library’s east entrance', '图书馆东门外的还书箱'),
        pair('Drop them off here', '就在这里还')
      ],
      answer: 1,
      explain: pair('A first-time visitor knows to look for the book drop outside the library’s east entrance.',
        '初访者知道要到图书馆的东门外找还书箱。')
    },
    {
      q: pair('What makes “Could you drop off our library books?” read like a message to a friend?', '“能帮忙还一下我们借的书吗？”为什么像是发给好友的消息？'),
      options: [
        pair('It sounds like a conversation and refers to books both people know.', '语气像在商量，“我们借的书”也是双方都知道的。'),
        pair('It gives the full address for a stranger.', '它给陌生人提供了完整地址。'),
        pair('It reads like a label on a box.', '它读起来像还书箱上的标签。')
      ],
      answer: 0,
      explain: pair('A friendly request can draw on what both people know. The next lines still need a place and time.',
        '好友之间可以用商量的语气，也可以提到双方都知道的事。接下来仍要交代地点和时间。')
    },
    {
      q: pair('The library really needs the books on Friday by 5 p.m. Which line is both polite and clear?', '图书馆确实要求周五下午五点前还书。哪一句既礼貌又清楚？'),
      options: [
        pair('Thank you so much for your cooperation.', '非常感谢您的配合。'),
        pair('Please return the books whenever you can.', '请您有空时归还图书。'),
        pair('Please return the books by Friday at 5 p.m.', '请于周五下午五点前归还图书。')
      ],
      answer: 2,
      explain: pair('“Please” gives the request a polite tone. The exact day and time give readers a clear deadline.',
        '“请”让语气礼貌。星期几和几点都写明了，读者就知道最晚什么时候还。')
    },
    {
      q: pair('Which detail about the setting makes “Return books here” work on a box?', '“请在此还书”印在还书箱上，为什么说得通？'),
      options: [
        pair('Everyone knows the writer’s name.', '所有读者都知道写作者的姓名。'),
        pair('Readers can see the box that “here” points to.', '读者眼前就是“此处”所指的还书箱。'),
        pair('“Here” names the street for people online.', '“此处”能让网上的读者知道街道名称。')
      ],
      answer: 1,
      explain: pair('“Here” gets its meaning from context. On a website, the same word may leave readers without directions.',
        '“此处”要结合场合才能读懂。在网页上，单说“此处”可能让读者找不到地方。')
    },
    {
      q: pair('People pass a sign quickly. Which layout helps them find the deadline?', '读者会快步经过指示牌。哪种版式方便他们找到截止时间？'),
      options: [
        pair('Put the deadline in its own short line.', '把截止时间单独写成一行。'),
        pair('Hide the time in a long welcome paragraph.', '把时间夹在一大段欢迎语里。'),
        pair('Print only a large “Thank you.”', '只用大字印上“谢谢”。')
      ],
      answer: 0,
      explain: pair('On its own line, the deadline is easy to spot as you walk past the sign.',
        '截止时间单独成行，路过的人扫一眼就能看到。')
    },
    {
      q: pair('Which explanation gives a specific reason for revising a notice?', '哪一句具体说明了修改公共告示的理由？'),
      options: [
        pair('I made it sound nicer.', '我把它改得更好听了。'),
        pair('I added some words to make it longer.', '我添了几个词，让句子长一点。'),
        pair('I wrote “outside the east entrance” so newcomers know which door to use.', '我写明“东门外”，让第一次来的人知道去哪个门找。')
      ],
      answer: 2,
      explain: pair('This explains why the writer added “outside the east entrance”: it tells newcomers where to look for the book drop.',
        '这句说明了为什么要加上“东门外”：第一次来的人知道该到哪里找还书箱。')
    },
    {
      q: pair('The Saturday reminder says “Same place.” How should the library revise it for its public website?',
        '周六的还书提醒只说了“老地方”。图书馆要把它发到官网上，怎样改最有帮助？'),
      options: [
        pair('Please return library books at the desk inside the west entrance this Saturday.',
          '本周六，请到图书馆西门内的服务台归还借阅的图书。'),
        pair('Same place Saturday, please!', '周六还是老地方，拜托啦！'),
        pair('Dear visitors, thank you for your attention.', '各位读者，感谢您的关注。')
      ],
      answer: 0,
      explain: pair('The revision spells out the action and location, keeps Saturday, and uses a clear public tone.',
        '修改后的告示交代了行动和地点，保留了周六这个时间，语气也适合公开发布。')
    }
  ];

  const get = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const put = (node, message) => { node.textContent = Lab.L(message); };
  const stage = get('.message-stage');
  const marquee = get('.register-marquee');
  const frames = all('[data-display]');
  const previews = frames.map(frame => [...frame.querySelectorAll('[data-line]')]);
  const readers = all('[data-reader]');
  const slotButtons = all('[data-slot]');
  const trailButtons = all('[data-trail]');
  const modelButtons = all('[data-model]');
  const tileTray = get('#tiles');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const restoredNote = pair('The three displays are back to their original wording.', '三块展示板都恢复了原来的说法。');

  // The shared runtime can translate the page before this deferred script runs.
  const staticSpeech = all('[data-zh], [data-zh-html]').map(node => {
    if (node.dataset.zhHtml == null) return pair((node.dataset.en ?? node.textContent).trim(), node.dataset.zh);
    const clone = document.createElement('span');
    clone.innerHTML = node.dataset.enHtml ?? node.innerHTML;
    const en = clone.textContent.trim();
    clone.innerHTML = node.dataset.zhHtml;
    return pair(en, clone.textContent.trim());
  });
  const originals = () => audiences.map((_, reader) => slots.map(() => reader));
  let drafts = originals();
  let activeReader = 0;
  let activeSlot = 0;
  let trailView = 0;
  let modelView = 0;
  let restored = false;
  let dragged = null;
  let replayFrame;

  function replay() {
    if (motion.matches) return;
    cancelAnimationFrame(replayFrame);
    stage.classList.remove('is-playing');
    marquee.classList.remove('is-playing');
    replayFrame = requestAnimationFrame(() => {
      replayFrame = requestAnimationFrame(() => {
        stage.classList.add('is-playing');
        marquee.classList.add('is-playing');
      });
    });
  }

  const currentVersion = () => drafts[activeReader][activeSlot];
  const tileButtons = slots[0].map((_, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'word-tile';
    button.draggable = true;
    button.setAttribute('data-read-label', '');
    button.addEventListener('click', () => applyStrip(activeReader, activeSlot, index));
    button.addEventListener('dragstart', event => {
      dragged = { slot: activeSlot, version: index };
      event.dataTransfer.setData('text/plain', Lab.L(slots[activeSlot][index]));
      event.dataTransfer.effectAllowed = 'copy';
    });
    button.addEventListener('dragend', finishDrag);
    tileTray.append(button);
    return button;
  });

  function renderStudio() {
    const version = currentVersion();
    readers.forEach((button, index) => button.setAttribute('aria-pressed', String(activeReader === index)));
    slotButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(activeSlot === index)));
    previews.forEach((lines, reader) => lines.forEach((line, slot) => {
      const choice = drafts[reader][slot];
      put(line, slots[slot][choice]);
      line.classList.toggle('is-traced', slot === activeSlot);
    }));
    put(get('#audience-name'), audiences[activeReader].name);
    put(get('#audience-note'), audiences[activeReader].note);
    put(get('#current-strip'), slots[activeSlot][version]);
    put(get('#edit-note'), restored ? restoredNote : wordingNotes[activeSlot][version]);
    tileButtons.forEach((button, index) => {
      put(button, slots[activeSlot][index]);
      button.setAttribute('aria-pressed', String(version === index));
    });
  }

  function applyStrip(reader, slot, version) {
    Lab.stopSpeech();
    restored = false;
    drafts[reader][slot] = version;
    activeReader = reader;
    activeSlot = slot;
    renderStudio();
    if (!motion.matches) previews[reader][slot].animate([
      { transform: 'translateX(4px)', opacity: .62 },
      { transform: 'translateX(0)', opacity: 1 }
    ], { duration: 260, easing: 'ease-out' });
  }

  function finishDrag() {
    dragged = null;
    frames.forEach(frame => frame.classList.remove('drag-over'));
  }

  frames.forEach((frame, reader) => {
    frame.addEventListener('dragover', event => {
      if (!dragged) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = 'copy';
      frame.classList.add('drag-over');
    });
    frame.addEventListener('dragleave', event => {
      if (!frame.contains(event.relatedTarget)) frame.classList.remove('drag-over');
    });
    frame.addEventListener('drop', event => {
      if (!dragged) return;
      event.preventDefault();
      applyStrip(reader, dragged.slot, dragged.version);
      finishDrag();
    });
  });

  readers.forEach((button, index) => button.addEventListener('click', () => {
    Lab.stopSpeech();
    restored = false;
    activeReader = index;
    renderStudio();
  }));
  slotButtons.forEach((button, index) => button.addEventListener('click', () => {
    Lab.stopSpeech();
    restored = false;
    activeSlot = index;
    renderStudio();
  }));
  get('#restore').addEventListener('click', () => {
    Lab.stopSpeech();
    drafts = originals();
    restored = true;
    renderStudio();
  });
  const replayButton = get('#replay');
  replayButton.addEventListener('click', replay);
  function syncMotion() {
    replayButton.hidden = motion.matches;
    if (motion.matches) {
      cancelAnimationFrame(replayFrame);
      stage.classList.remove('is-playing');
      marquee.classList.remove('is-playing');
      previews.flat().forEach(line => line.getAnimations().forEach(animation => animation.cancel()));
    }
  }
  motion.addEventListener('change', syncMotion);
  syncMotion();
  get('#read-draft').addEventListener('click', () => {
    const phrases = drafts[activeReader].map((version, slot) => Lab.L(slots[slot][version]));
    if (activeReader === 2) {
      const heading = get('.artifact-heading');
      phrases.unshift(Lab.lang === 'zh' ? heading.dataset.zh : heading.dataset.en);
    }
    const speak = index => Lab.speak(phrases[index], {
      onend: ok => { if (ok && index + 1 < phrases.length) speak(index + 1); }
    });
    speak(0);
  });

  function renderTrail() {
    get('#trail-view').dataset.view = trailView;
    trailButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === trailView)));
    put(get('#trail-note'), trailNotes[trailView]);
  }
  trailButtons.forEach((button, index) => button.addEventListener('click', () => {
    trailView = index;
    renderTrail();
  }));

  function renderModel() {
    get('#model-card').dataset.rewrite = modelView;
    put(get('#model-text'), models[modelView].text);
    put(get('#model-reason'), models[modelView].reason);
    modelButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === modelView)));
  }
  modelButtons.forEach((button, index) => button.addEventListener('click', () => {
    modelView = index;
    renderModel();
  }));

  const textbook = pair('Textbook unit · Grade 8 Chinese, Book 1, Unit 6 · Writing for readers',
    '教材对应 · 统编语文八年级上册第六单元写作《表达要得体》');
  const title = pair('Writing Library Return Reminders for Three Readers', '怎样给三种读者写还书提醒');
  const quizClips = questions.flatMap(q => [q.q, ...q.options, q.explain]);
  const { q: counter, done, right, wrong, nextQ, again, home } = Lab.UI;
  const quizUi = [right, nextQ, again];
  const format = (text, count, token, value) => text.replace('{t}', count).replace(token, value);
  questions.forEach((q, index) => {
    quizUi.push(pair(format(counter.en, questions.length, '{n}', index + 1), format(counter.zh, questions.length, '{n}', index + 1)));
    quizUi.push(pair(wrong.en + q.options[q.answer].en, wrong.zh + q.options[q.answer].zh));
  });
  for (let score = 0; score <= questions.length; score++) {
    quizUi.push(pair(format(done.en, questions.length, '{s}', score), format(done.zh, questions.length, '{s}', score)));
  }
  const sectionLabels = all('[data-nav]').map(section => pair(section.dataset.nav, section.dataset.navZh));
  const authored = [...staticSpeech, ...sectionLabels, textbook, title];
  const interactiveSpeech = [
    ...slots.flat(), ...audiences.flatMap(audience => [audience.name, audience.note]),
    ...wordingNotes.flat(), ...trailNotes, ...models.flatMap(model => [model.text, model.reason]), ...quizUi, restoredNote
  ];
  const speechRows = (list, lang) => list.map(item => [item[lang], lang]);

  Lab.ready(() => {
    const quiz = get('#quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const quizQuestion = quiz.querySelector('.qtext');
    const feedback = quiz.querySelector('.feedback');
    quiz.querySelector('.explain').id = 'register-quiz-explanation';
    quizQuestion.tabIndex = feedback.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    feedback.setAttribute('aria-describedby', 'register-quiz-explanation');
    quiz.addEventListener('click', event => {
      if (event.detail === 0 && event.target.closest('.qnext, .opt')) {
        (event.target.closest('.qnext') ? quizQuestion : feedback).focus();
      }
    });

    // The catalog hides upcoming topics from the shared breadcrumb until publication.
    const breadcrumb = get('.lab-nav .crumb');
    if (!Lab.topic && breadcrumb) {
      const current = document.createElement('span');
      const label = document.createElement('span');
      current.className = 't';
      label.dataset.en = title.en;
      label.dataset.zh = title.zh;
      current.append('/ ', label);
      breadcrumb.append(current);
    }
    Lab.onLang(() => {
      if (!Lab.topic) {
        document.title = Lab.L(title) + ' · ' + Lab.L(home);
        const breadcrumbTitle = get('.lab-nav .crumb .t span');
        if (breadcrumbTitle) put(breadcrumbTitle, title);
      }
      renderStudio();
      renderTrail();
      renderModel();
      all('img[data-alt-zh]').forEach(img => { img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn; });
      const footer = get('.lab-footer > p');
      if (footer) put(footer, textbook);
      const homeLink = get('.lab-nav .home');
      if (homeLink) homeLink.setAttribute('aria-label', Lab.L(home));
      const subjectLink = get('.lab-nav .crumb a');
      if (subjectLink && Lab.subject) subjectLink.setAttribute('aria-label', Lab.L(Lab.subject));
      all('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      const voice = get('.lab-voice');
      const theme = get('.lab-theme');
      voice.setAttribute('aria-label', Lab.L(pair('Read-aloud voice', '朗读声音')));
      theme.setAttribute('aria-label', Lab.L(pair('Switch theme', '切换明暗主题')));
      voice.title = voice.getAttribute('aria-label');
      theme.title = theme.getAttribute('aria-label');
    });
    const lessonSpeech = [...authored, ...interactiveSpeech];
    Lab.readAll(() => speechRows(lessonSpeech, Lab.lang));
    Lab.registerPool(['en', 'zh'].flatMap(lang => speechRows([...lessonSpeech, ...quizClips], lang)));
    if ('IntersectionObserver' in window) {
      const opening = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        opening.disconnect();
        replay();
      });
      opening.observe(stage);
    } else replay();
  });
  all('img[data-alt-zh]').forEach(img => { img.dataset.altEn = img.alt; });
})();
