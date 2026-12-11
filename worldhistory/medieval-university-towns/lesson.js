(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const record = (heading, body) => ({ heading, body });
  const set = (selector, text) => {
    const el = $(selector);
    const next = Lab.L(text);
    if (el.textContent !== next) el.textContent = next;
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clues = [
    {
      x: 24, y: 23, size: 25,
      ...record(pair('The teacher', '讲台上的教师'), pair(
        'The teacher sits above the students. His raised seat makes him easier to see.',
        '教师坐在高处，这样学生更容易看见他。'))
    },
    {
      x: 35, y: 21, size: 18,
      ...record(pair('The open book', '摊开的书'), pair(
        'A book rests on the lectern, a stand for reading. Teachers often read a passage aloud and explained it.',
        '摊开的书搁在讲台上。教师常常先朗读一段原文，再加以讲解。'))
    },
    {
      x: 69, y: 53, size: 57,
      ...record(pair('The students', '长凳上的学生'), pair(
        'Some students follow along in their books. Others turn toward their neighbors. These details are clues to classroom life.',
        '有的学生看着书，有的转头看向邻座。这些细节让我们看到当时上课的样子。'))
    }
  ];
  const tourLabels = {
    pause: pair('Pause tour', '暂停切换'),
    play: pair('Play tour', '继续切换')
  };
  const mapMotion = [
    pair('Pause map motion', '暂停地图动画'),
    pair('Play map motion', '播放地图动画')
  ];
  let clueIndex = 0;
  let tourPlays = !motion.matches;
  let tourVisible = false;
  let tourTimer;
  const clueButtons = all('[data-clue]');

  function renderClue() {
    const clue = clues[clueIndex];
    const spot = $('#manuscript').style;
    spot.setProperty('--spot-x', clue.x + '%');
    spot.setProperty('--spot-y', clue.y + '%');
    spot.setProperty('--spot-size', clue.size + '%');
    $('#clue-detail').setAttribute('aria-live', tourPlays ? 'off' : 'polite');
    set('#clue-title', clue.heading);
    set('#clue-text', clue.body);
    set('#clue-motion', tourPlays ? tourLabels.pause : tourLabels.play);
    clueButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === clueIndex)));
  }

  function scheduleTour() {
    clearInterval(tourTimer);
    if (!tourPlays || !tourVisible || document.hidden) return;
    tourTimer = setInterval(() => {
      clueIndex = (clueIndex + 1) % clues.length;
      renderClue();
    }, 6200);
  }

  clueButtons.forEach((button, index) => button.addEventListener('click', () => {
    clueIndex = index;
    tourPlays = false;
    renderClue();
    scheduleTour();
  }));
  $('#clue-motion').addEventListener('click', () => {
    tourPlays = !tourPlays;
    renderClue();
    scheduleTour();
  });
  $('.lecture-actions .speak').addEventListener('click', () => {
    tourPlays = false;
    renderClue();
    scheduleTour();
    Lab.speak(Lab.L(clues[clueIndex].body));
  });
  $('.rules-notes .speak').addEventListener('click', () => {
    const paragraph = $('#privilege-reading');
    Lab.speak(Lab.L(pair(paragraph.dataset.en, paragraph.dataset.zh)));
  });
  new IntersectionObserver(([entry]) => {
    tourVisible = entry.isIntersecting;
    scheduleTour();
  }).observe($('#manuscript'));
  document.addEventListener('visibilitychange', scheduleTour);
  motion.addEventListener('change', event => {
    if (event.matches) tourPlays = false;
    renderClue();
    scheduleTour();
  });

  const market = record(pair('A busy market town', '热闹的集市城镇'), pair(
    'Shoppers cross the square. Merchants and travelers need food, goods, and rooms. Students would use those services too.',
    '人们穿过广场来买东西。商人和旅客需要食物、货物和住处。后来，学生也用上了这些服务。'));
  const arrival = {
    learner: record(pair('A learner arrives', '学生进城了'), pair(
      'A student comes to Bologna to study Roman law. Start at any stop.',
      '一位学生来到博洛尼亚学习罗马法。可以从任意一站开始。')),
    teacher: record(pair('A teacher arrives', '教师进城了'), pair(
      'A law teacher needs a text to explain and a place to teach. Explore either one.',
      '教法律的教师需要书和上课的地方。带教师去看看吧。'))
  };
  const visits = {
    learner: {
      lodging: record(pair('Lodgings · Rent a room', '住处 · 租间房'), pair(
        'A student from far away rents a room. Money spent on rent and meals also supports local households.',
        '外地学生租下一间房。他花在住宿和吃饭上的钱，也成了本地居民的收入。')),
      books: record(pair('Bookshop · Find a text', '书铺 · 找一份抄本'), pair(
        'A bookseller rents out one section of a handwritten book. The student copies the section and returns it.',
        '书商把手抄书的一部分租给学生。学生抄完，再把租来的书稿还回去。')),
      hall: record(pair('Lecture room · Hear the text', '讲堂 · 听教师讲读'), pair(
        'The student reaches a rented room. People traveled far to hear a teacher explain a difficult text.',
        '学生走进租来的讲堂。外地学生来到这里，想听教师讲解难懂的书。'))
    },
    teacher: {
      lodging: record(pair('Lodgings · A room can do two jobs', '住处 · 一间房有两种用处'), pair(
        'Some teachers welcomed students into their own homes. An ordinary room could become a place to study.',
        '有些教师会请学生到家里来。一间普通的房间，也能成为上课的地方。')),
      books: record(pair('Bookshop · Work from the same text', '书铺 · 围绕同一篇原文学习'), pair(
        'The teacher works from a written text. Students can get copies to study the same passage.',
        '教师按原文讲解。学生可以用手抄本研读同一段文字。')),
      hall: record(pair('Lecture room · Teach the law', '讲堂 · 讲解法律'), pair(
        'The teacher reads a legal text and explains its meaning. Learners can hire teachers together and arrange lessons.',
        '教师朗读法律文本，再讲解其中的意思。学生可以一起聘请教师、安排课程。'))
    }
  };
  const streetText = {
    opening: record(pair('Two arrivals', '两位新来客'), pair(
      'A law student enters the city. A law teacher heads for a lecture. Both depend on the streets around them.',
      '一位学法律的学生进了城。一位教法律的教师正赶往讲堂。两人都要穿过城里的街巷。')),
    hint: pair('Drag a person to any stop. You can also select a person, then a stop.', '把人物拖到任意一站。也可以先选人物，再选地点。'),
    marketHint: pair('Switch to University town to see which buildings became places to learn.', '切换到大学城镇，看看哪些房屋变成了求学的地方。'),
    success: pair('Walk complete. You earned a star!', '走遍街区，获得一颗星！'),
    missed: pair('Drop the person on a labeled stop, or select the stop directly.', '把人物拖到有标签的地点，或直接选择地点。'),
    teacherDone: pair('Teacher visited the lecture room.', '教师已到过讲堂。'),
    teacherPending: pair('Teacher has yet to visit the lecture room.', '教师还没去过讲堂。')
  };
  const counts = Array.from({ length: 4 }, (_, i) => pair('Student stops: ' + i + ' of 3.', '学生已走过 ' + i + ' 站，共 3 站。'));
  const town = $('#street-map');
  const stops = all('[data-stop]');
  const tokens = all('[data-person]');
  const viewButtons = all('[data-layer-button]');
  const positions = {
    home: { learner: [12, 70], teacher: [86, 80] },
    lodging: { learner: [19, 51], teacher: [53, 21] },
    books: { learner: [76, 65], teacher: [84, 31] },
    hall: { learner: [34, 89], teacher: [61, 89] }
  };
  const place = { learner: 'home', teacher: 'home' };
  const walked = new Set();
  let teacherReached = false;
  let selected = 'learner';
  let streetRecord = streetText.opening;
  let drag;
  let missedDrop = false;
  let suppressClick = false;

  function moveToken(token, x, y) {
    token.style.setProperty('--x', x + '%');
    token.style.setProperty('--y', y + '%');
  }

  function renderTown() {
    const study = town.dataset.layer === 'study';
    const finished = walked.size === 3 && teacherReached;
    const current = study ? streetRecord : market;
    set('#street-title', current.heading);
    set('#street-story', current.body);
    set('#street-hint', study ? streetText.hint : streetText.marketHint);
    set('#street-drop', study && missedDrop ? streetText.missed : '');
    set('#folio-count', counts[walked.size]);
    set('#folio-teacher', teacherReached ? streetText.teacherDone : streetText.teacherPending);
    set('#folio-progress', finished ? streetText.success : '');
    $('#folio-seal').textContent = finished ? '★' : '✧';
    viewButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.layerButton === town.dataset.layer)));
    stops.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.stop === place[selected])));
    tokens.forEach(token => {
      const person = token.dataset.person;
      token.setAttribute('aria-pressed', String(person === selected));
      if (drag?.token !== token) moveToken(token, ...positions[place[person]][person]);
    });
  }

  function visit(stop) {
    missedDrop = false;
    place[selected] = stop;
    streetRecord = visits[selected][stop];
    if (selected === 'learner') walked.add(stop);
    if (selected === 'teacher' && stop === 'hall') teacherReached = true;
    renderTown();
  }

  function choose(person) {
    missedDrop = false;
    selected = person;
    const here = place[person];
    streetRecord = here === 'home' ? arrival[person] : visits[person][here];
    renderTown();
  }

  stops.forEach(button => button.addEventListener('click', () => visit(button.dataset.stop)));
  viewButtons.forEach(button => button.addEventListener('click', () => {
    missedDrop = false;
    town.dataset.layer = button.dataset.layerButton;
    window.BolognaMaps.refreshTown();
    renderTown();
  }));
  $('#street-reset').addEventListener('click', () => {
    missedDrop = false;
    walked.clear();
    teacherReached = false;
    selected = 'learner';
    place.learner = place.teacher = 'home';
    streetRecord = streetText.opening;
    town.dataset.layer = 'study';
    window.BolognaMaps.refreshTown();
    renderTown();
  });
  $('#folio-jump').addEventListener('click', () => {
    $('#student-record').open = true;
    $('#student-record summary').focus({ preventScroll: true });
  });

  function dropTarget(event) {
    return stops.find(button => {
      const bounds = button.getBoundingClientRect();
      return event.clientX >= bounds.left - 10 && event.clientX <= bounds.right + 10 &&
        event.clientY >= bounds.top - 10 && event.clientY <= bounds.bottom + 10;
    });
  }

  tokens.forEach(token => {
    token.addEventListener('click', event => {
      if (suppressClick && event.detail) return;
      choose(token.dataset.person);
    });
    token.addEventListener('pointerdown', event => {
      if (event.button !== 0 || !event.isPrimary) return;
      suppressClick = false;
      drag = { token, id: event.pointerId, x: event.clientX, y: event.clientY, active: false };
    });
    token.addEventListener('dragstart', event => event.preventDefault());
  });
  window.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    const { token } = drag;
    if (!drag.active && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
    if (!drag.active) {
      drag.active = true;
      token.setPointerCapture(event.pointerId);
      token.dataset.dragging = '';
      choose(token.dataset.person);
    }
    const bounds = town.getBoundingClientRect();
    const percent = (value, start, size, tokenSize) => {
      const inset = (tokenSize / 2 + 4) / size * 100;
      return Math.min(100 - inset, Math.max(inset, (value - start) / size * 100));
    };
    moveToken(token, percent(event.clientX, bounds.left, bounds.width, token.offsetWidth),
      percent(event.clientY, bounds.top, bounds.height, token.offsetHeight));
    const target = dropTarget(event);
    stops.forEach(button => button.toggleAttribute('data-target', button === target));
  });
  function endDrag(event) {
    if (!drag || drag.id !== event.pointerId) return;
    const { token, active } = drag;
    const target = active && event.type === 'pointerup' && dropTarget(event);
    drag = null;
    delete token.dataset.dragging;
    suppressClick = active;
    stops.forEach(button => button.removeAttribute('data-target'));
    if (target) visit(target.dataset.stop);
    else if (active) {
      missedDrop = event.type === 'pointerup';
      renderTown();
    }
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  const routeDetails = {
    emilia: record(pair('Across the plain', '从平原进城'), pair(
      'The Via Emilia began as a Roman road. It links Parma, Bologna, and Rimini. Parts of its route still serve travelers today.',
      '艾米利亚大道最早是一条古罗马道路。它连接帕尔马、博洛尼亚和里米尼。今天仍有一些路段在使用。')),
    mountains: record(pair('Across the Apennines', '翻越亚平宁山脉'), pair(
      'From Florence, travelers could cross the Apennines. A mountain pass is a low point in a ridge. Passes helped travelers reach Bologna from the south.',
      '旅人从佛罗伦萨出发，要翻越亚平宁山脉。山口是山脊上较低的地方。从南边来的人可以经山口到达博洛尼亚。'))
  };
  const regionalMap = $('#route-map');
  const routeButtons = all('[data-route-button]');
  function renderRoutes() {
    const route = regionalMap.dataset.route;
    routeButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.routeButton === route)));
    set('#route-title', routeDetails[route].heading);
    set('#route-story', routeDetails[route].body);
  }
  routeButtons.forEach(button => button.addEventListener('click', () => {
    regionalMap.dataset.route = button.dataset.routeButton;
    window.BolognaMaps.refreshRegion();
    renderRoutes();
  }));
  $('#route-progress').addEventListener('input', event => {
    regionalMap.setAttribute('data-paused', '');
    window.BolognaMaps.seekRoute(Number(event.target.value));
    renderMotion();
  });
  $('#route-progress').addEventListener('focus', () => {
    regionalMap.setAttribute('data-paused', '');
    window.BolognaMaps.refreshRegion();
    renderMotion();
  });

  const rules = {
    before: record(pair('The student could face a claim', '学生可能被要求代还'), pair(
      'Without this protection, the lender might ask the student to pay the merchant’s debt.',
      '没有这项保护时，债主可能要求学生替商人还钱。')),
    after: record(pair('The student is protected', '学生受到保护'), pair(
      'Sharing a hometown gives the lender no right to collect the merchant’s debt from the student.',
      '有了这项保护，债主不能只因两人是同乡，就要求学生替商人还钱。'))
  };
  let rule = 'after';
  const ruleButtons = all('[data-rule]');
  function renderRule() {
    $('#case-flow').dataset.ruleState = rule;
    $('#case-symbol').textContent = rule === 'after' ? '⛨' : '!';
    set('#case-end', rules[rule].heading);
    set('#case-story', rules[rule].body);
    ruleButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.rule === rule)));
  }
  ruleButtons.forEach(button => button.addEventListener('click', () => {
    rule = button.dataset.rule;
    renderRule();
  }));

  const mapButtons = all('[data-motion-map]');
  function renderMotion() {
    mapButtons.forEach(button => {
      const map = document.getElementById(button.dataset.motionMap);
      button.textContent = Lab.L(map.hasAttribute('data-paused') ? mapMotion[1] : mapMotion[0]);
    });
  }
  mapButtons.forEach(button => button.addEventListener('click', () => {
    const map = document.getElementById(button.dataset.motionMap);
    map.toggleAttribute('data-paused');
    if (map === town) window.BolognaMaps.refreshTown();
    else window.BolognaMaps.refreshRegion();
    renderMotion();
  }));
  function respectMotion() {
    for (const map of [town, regionalMap]) map.toggleAttribute('data-paused', motion.matches);
    window.BolognaMaps.refreshTown();
    window.BolognaMaps.refreshRegion();
    renderMotion();
  }
  motion.addEventListener('change', respectMotion);
  respectMotion();

  const evidence = [
    record(pair('Around 1088', '约 1088 年'), pair(
      'Bologna traditionally dates its beginnings to around 1088. Teachers and students gathered over time.',
      '博洛尼亚大学沿用的创立年份是约 1088 年。师生是在这段时期逐渐聚集起来的。')),
    record(pair('1200s', '13 世纪'), pair(
      'Casa Isolani went up in the 1200s. Its portico shows how private buildings could shelter public walkways.',
      '伊索拉尼宅邸建于 13 世纪。房屋伸出的柱廊为行人遮风挡雨。')),
    record(pair('Late 1300s', '14 世纪后半叶'), pair(
      'Laurentius painted the lecture scene over 250 years after 1088. It offers evidence about a later period.',
      '劳伦提乌斯画下课堂时，离 1088 年已过了 250 多年。画面为了解后来课堂提供线索。')),
    record(pair('Today', '今天'), pair(
      'People still walk under Bologna’s porticoes. Architectural historians study surviving buildings to learn how cities used street space.',
      '今天，人们仍在博洛尼亚的柱廊下通行。建筑史研究者借助留存的房屋，了解古人怎样利用街道空间。'))
  ];
  const evidenceScrubber = $('#evidence-progress');
  function renderEvidence() {
    const { heading, body } = evidence[Number(evidenceScrubber.value)];
    $('#evidence-year').value = Lab.L(heading);
    evidenceScrubber.setAttribute('aria-valuetext', Lab.L(heading));
    set('#evidence-entry', body);
  }
  evidenceScrubber.addEventListener('input', renderEvidence);

  const quiz = [
    {
      q: pair('Where is Bologna on the travel map?', '旅行示意图上的博洛尼亚在哪里？'),
      options: [pair('On the Via Emilia between Parma and Rimini', '在帕尔马与里米尼之间的艾米利亚大道上'), pair('On an island in the Adriatic Sea', '在亚得里亚海的一座岛上'), pair('South of Florence', '在佛罗伦萨以南')],
      answer: 0,
      explain: pair('Follow the solid line. The Via Emilia passes through Bologna on its way between Parma and Rimini.', '沿着实线看。艾米利亚大道从帕尔马通往里米尼，途中经过博洛尼亚。')
    },
    {
      q: pair('What helped bring learners to medieval Bologna?', '什么吸引学生来到中世纪的博洛尼亚？'),
      options: [pair('Its famous law teachers and routes into town', '有名的法律教师和通往城市的道路'), pair('A rule that every merchant had to study', '要求商人都去读书的规定'), pair('A large campus that opened on one day in 1088', '1088 年某一天建成的大校园')],
      answer: 0,
      explain: pair('People could reach the city by road. Many came for teachers who explained legal texts, especially Roman law.', '道路把人带进城。许多人是为了听教师讲解法律，尤其是古罗马法律。')
    },
    {
      q: pair('Which set of roles fits early Bologna?', '哪一组分工符合早期博洛尼亚的情况？'),
      options: [pair('Residents rented rooms, students organized, and teachers explained texts.', '居民出租房间，学生结成团体，教师讲解原文。'), pair('Bookshops wrote laws, students built roads, and teachers collected rent.', '书铺制定法律，学生修路，教师收房租。'), pair('Teachers ran the market, and the town read every legal text.', '教师经营集市，城市当局讲解所有法律文本。')],
      answer: 0,
      explain: pair('The town supplied services. Students formed associations. Teachers made difficult texts easier to understand.', '城市提供生活所需的服务。学生组织社团。教师帮助学生读懂有难度的文本。')
    },
    {
      q: pair('How could a bookshop help several students copy one book?', '书铺怎样让几位学生同时抄同一本书？'),
      options: [pair('Rent out different sections of the same model copy.', '把同一范本的不同部分分别租出去。'), pair('Keep the whole book closed until everyone arrived.', '一直合上书，等所有人都到齐。'), pair('Send the only book to the town gate.', '把唯一的一本书送到城门口。')],
      answer: 0,
      explain: pair('Dividing the model copy into sections let several people copy different pages at the same time.', '把范本分成几份，就可以让几个人同时抄不同的部分。')
    },
    {
      q: pair('What did Frederick I’s privilege change for traveling scholars?', '腓特烈一世授予求学者的特权改变了什么？'),
      options: [pair('It protected students from being made to pay another person’s debt just for sharing a hometown.', '债主不能只凭同乡关系，就让求学者替人还债。'), pair('It made every book and room free.', '所有的书和房间都免费了。'), pair('It paid debts for everyone in Bologna.', '法令替博洛尼亚所有人还清了债。')],
      answer: 0,
      explain: pair('The law made one risk of traveling smaller. A scholar’s home region alone did not make that scholar responsible.', '这条法令减少了外出求学的一项风险。仅仅和欠债人是同乡，求学者无需代还。')
    },
    {
      q: pair('Which detail in the opening painting supports the idea that lectures used written texts?', '开头图画中的哪个细节能支持“课堂使用书面文本”这一说法？'),
      options: [pair('An open book rests on the teacher’s lectern.', '讲台上放着一本摊开的书。'), pair('The rows of students sit at different heights.', '几排学生的座位高低不同。'), pair('The teacher’s seat has a decorated back.', '教师座位的靠背有装饰。')],
      answer: 0,
      explain: pair('The open book is a clue that written texts were part of the lesson.', '摊开的书为我们提供了线索：课堂上用到了书面文本。')
    },
    {
      q: pair('How does the date of the painting relate to around 1088?', '这幅画的创作年代与约 1088 年有什么关系？'),
      options: [pair('It was made over 250 years later.', '它的创作时间晚了 250 多年。'), pair('It was painted at the same time.', '它是同一时期画的。'), pair('It was painted over 250 years earlier.', '它的创作时间早了 250 多年。')],
      answer: 0,
      explain: pair('The image dates to the late 1300s. Around 1088 is Bologna’s traditional founding date.', '插图出自 14 世纪后半叶。约 1088 年是博洛尼亚大学的传统创立年份。')
    },
    {
      q: pair('What became possible when students formed larger associations?', '学生组成更大的社团后，能够做什么？'),
      options: [pair('Elect leaders to speak on their behalf.', '选出负责人来代表自己。'), pair('Set the prices of all goods in the town market.', '给集市上所有货物定价。'), pair('Appoint all the city’s officials.', '任命城里所有的官员。')],
      answer: 0,
      explain: pair('Elected leaders represented their fellow students in dealings with the city.', '由学生选出的负责人可以代表同学与城市当局交涉。')
    }
  ];

  const pairsFromRecords = records => records.flatMap(({ heading, body }) => [heading, body]);
  const rows = texts => texts.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const clean = (text = '') => text.replace(/[🔊🎉✅❌▶↺↓]/gu, '').trim();
  // Collect labels and text in closed panels as well as the blocks seen by the shared reader.
  const exhibitText = () => {
    const flatten = html => {
      const template = document.createElement('template');
      template.innerHTML = html.replace(/<br\s*\/?\s*>/gi, ' ');
      return template.content.textContent;
    };
    return [
      ...all('[data-zh]').map(el => pair(clean(el.dataset.en), clean(el.dataset.zh))),
      ...all('.bolo-hero [data-zh-html], main [data-zh-html]').map(el => pair(flatten(el.dataset.enHtml), flatten(el.dataset.zhHtml))),
      ...all('[data-alt-zh]').map(el => pair(el.dataset.altEn, el.dataset.altZh))
    ];
  };
  const interactionTexts = [
    ...pairsFromRecords(clues), ...Object.values(tourLabels), ...mapMotion,
    ...pairsFromRecords([market, streetText.opening, ...Object.values(arrival),
      ...Object.values(visits.learner), ...Object.values(visits.teacher)]),
    streetText.hint, streetText.marketHint, streetText.missed, streetText.success,
    streetText.teacherDone, streetText.teacherPending, ...counts,
    ...pairsFromRecords(Object.values(routeDetails)), ...pairsFromRecords(Object.values(rules)), ...pairsFromRecords(evidence)
  ];
  const footerUnit = pair('PEP World History, Grade 9 · The Rise of Medieval Towns and Universities',
    '统编《世界历史》九年级上册 · 中世纪城市和大学的兴起');
  const lessonTitle = pair('How a Medieval Town Became a University Town', '中世纪的城市怎样长出一所大学');
  const voiceLabel = pair('Read-aloud voice', '朗读声音');
  const themeLabel = Lab.UI.theme;
  const quizHost = $('#bolo-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const quizText = $('.qtext');
  const quizFeedback = $('.feedback');
  const quizNext = $('.qnext');
  quizText.tabIndex = -1;
  quizFeedback.classList.add('pline');
  quizFeedback.setAttribute('role', 'status');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.qnext')) quizText.focus();
    if (event.detail === 0 && event.target.closest('.opt')) quizNext.focus();
  });
  Lab.onLang(() => {
    document.title = Lab.L(lessonTitle) + ' · ' + Lab.L(Lab.UI.home);
    all('[data-alt-zh]').forEach(img => {
      img.dataset.altEn ??= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    });
    renderClue();
    renderTown();
    renderRoutes();
    renderRule();
    renderMotion();
    renderEvidence();
    set('.lab-footer > p', footerUnit);
    for (const [selector, label] of [['.lab-voice', voiceLabel], ['.lab-theme', themeLabel]]) {
      const control = $(selector);
      control.title = Lab.L(label);
      control.setAttribute('aria-label', control.title);
    }
  });
  Lab.readAll(() => rows([...interactionTexts, lessonTitle, footerUnit, voiceLabel, themeLabel, ...exhibitText()]));
  if (Lab.collectAll && Lab.registerPool) {
    Lab.registerPool([
      ...rows(quiz.flatMap(q => [q.q, ...q.options, q.explain])),
      ...['en', 'zh'].flatMap(lang => langQuizText(lang).map(text => [text, lang])),
      ...rows(Array.from({ length: 101 }, (_, i) => pair(i + '%', i + '%')))
    ]);
  }
  function langQuizText(lang) {
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const count = quiz.length;
    const counters = quiz.map((_, i) => q[lang].replace('{n}', i + 1).replace('{t}', count));
    const results = Array.from({ length: count + 1 }, (_, i) => done[lang].replace('{s}', i).replace('{t}', count));
    const incorrect = quiz.map(item => wrong[lang] + item.options[item.answer][lang]);
    return [right[lang], nextQ[lang], again[lang], ...counters, ...results, ...incorrect].map(clean);
  }
  scheduleTour();
})();
