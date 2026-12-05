(() => {
  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const notices = [
    {
      sender: pair('School health office · 8:15 a.m.', '学校卫生室 · 上午 8:15'),
      title: pair('Morning brief', '早上的通知'),
      health: pair('More students are absent today. Reports mention coughs as well as stomach symptoms. The health office is checking what’s happening.', '今天缺席的学生增多了。有的报告提到咳嗽，有的提到胃肠不适。学校卫生室正在了解情况。'),
      space: pair('The lobby sink works. Two accessible sinks in the hall also work. Staff can set up in the courtyard or use the hall’s ventilation system. There are five setup blocks.', '门厅的洗手池可以使用。展厅还有两个可供行动不便者使用的洗手池。工作人员可以在庭院布置展览，也可以在展厅使用通风系统。现在有 5 个准备时段。'),
      budget: 5
    },
    {
      sender: pair('School nurse · 10:40 a.m.', '校医 · 上午 10:40'),
      title: pair('New information from the nurse', '校医发来新通知'),
      health: pair('Several people have reported vomiting or diarrhea. Norovirus is one possibility, and the cause is still being checked. The nurse asks everyone to wash with soap and running water before eating.', '已有多人报告呕吐或腹泻。诺如病毒感染是可能原因之一，具体原因还在调查。校医提醒大家，吃东西前要用肥皂和流动水洗手。'),
      space: pair('The lobby sink is out of service. Both hall sinks still work. Rain has closed the courtyard, but the hall’s ventilation system can run as planned. Staff now have four setup blocks for the revised plan.', '门厅的洗手池停用了，展厅的两个洗手池仍能用。下雨导致庭院关闭，但展厅的通风系统仍可按计划运行。工作人员现在有 4 个时段来准备新方案。'),
      budget: 4
    }
  ];

  const groups = [
    {
      id: 'wash',
      title: pair('Handwashing', '洗手安排'),
      empty: pair('Choose how visitors will clean their hands before eating.', '选择怎样让来参观的人在吃东西前清洁双手。'),
      cards: [
        { title: pair('Stock the lobby sink', '为门厅的洗手池补齐用品'), cost: 1, covers: true,
          note: pair('Soap, running water, and paper towels will be ready at the lobby sink.', '门厅的洗手池会备好肥皂、流动水和擦手纸。'),
          closed: pair('The lobby sink has closed. Send people to working sinks with soap and running water.', '门厅的洗手池停用了。请指引大家到有肥皂和流动水的洗手池。') },
        { title: pair('Stock and signpost both hall sinks', '为展厅的两个洗手池备好用品，并设置指引'), cost: 2, covers: true,
          note: pair('Both accessible sinks have soap, running water, and paper towels. Signs show people where to go.', '这两个洗手池都方便行动不便者使用，也都备有肥皂、流动水和擦手纸。指引牌会告诉大家怎么走。') },
        { title: pair('Offer hand sanitizer only', '只提供免洗洗手液'), cost: 1, covers: false,
          note: pair('People have running water available. Make soap and water easy to reach before snacks.', '现场有流动水。应让大家在领零食前方便地用肥皂和水洗手。'),
          update: pair('Sanitizer alone works poorly against norovirus. Keep soap and running water available.', '只用免洗洗手液对诺如病毒效果不好。要保证有肥皂和流动水可用。') }
      ]
    },
    {
      id: 'space',
      title: pair('Space and airflow', '场地与通风'),
      empty: pair('Choose a space and a plan for cleaner air.', '选择活动场地，并考虑怎样让空气更清洁。'),
      cards: [
        { title: pair('Set up outdoors in the courtyard', '在室外庭院布展'), cost: 2, covers: true,
          note: pair('A usable outdoor space gives the fair plenty of fresh air.', '在条件合适的室外举办活动，大家能呼吸到更多新鲜空气。'),
          closed: pair('Rain has closed the courtyard. Ask staff to run the hall’s ventilation system.', '下雨了，庭院已关闭。可以请工作人员运行展厅的通风系统。') },
        { title: pair('Use the hall with ventilation running', '在展厅办展，并保持通风'), cost: 1, covers: true,
          note: pair('Staff can use the system to bring in outdoor air during the event.', '活动期间，工作人员可以通过通风系统引入室外空气。') },
        { title: pair('Ask staff to open sheltered vents and stagger visits', '请工作人员打开有遮雨设施的通风口，并分批安排参观'), cost: 2, covers: true,
          note: pair('Staff can bring in outdoor air through the sheltered vents. Organizing smaller groups takes extra time.', '工作人员可以打开有遮雨设施的通风口，引入室外空气。分批安排参观还需要额外的准备时间。') }
      ]
    },
    {
      id: 'message',
      title: pair('Public notice', '公开通知'),
      empty: pair('Choose what to tell visitors and where the information comes from.', '选择要告诉参观者什么，以及从哪里核实消息。'),
      cards: [
        { title: pair('Share verified steps without names', '发布已核实的防护措施，隐去姓名'), cost: 1, covers: true,
          note: pair('Check the school’s original, dated notice. Tell people where to wash and whom to ask for help privately.', '查看学校发布的原始通知，确认日期。告诉大家去哪里洗手、需要帮助时可以私下找谁。'),
          update: pair('Replace old directions in the same official channel and at the fair. Share the new sink locations and a private way to reach health staff.', '在原来的官方渠道和活动现场更新指引，写清可用的洗手池在哪里，以及怎样私下联系卫生人员。') },
        { title: pair('Post the names of people who are absent', '公布缺席人员的名单'), cost: 1, covers: false,
          note: pair('People can follow prevention steps without seeing anyone’s name or health details.', '只要说清防护措施，大家就能照做。姓名和个人健康信息应当保密。') },
        { title: pair('Forward an undated cancellation screenshot', '转发一张没有日期的活动取消截图'), cost: 1, covers: false,
          note: pair('Go to the official school channel. Check who issued the notice, when it was updated, and which event it applies to.', '先查学校的官方渠道，确认是谁发的、何时更新的、指的是哪一次活动。') }
      ]
    }
  ];

  const timeCost = [null, pair('1 setup block', '需要 1 个准备时段'), pair('2 setup blocks', '需要 2 个准备时段')];
  const readinessCount = n => pair(`${n} of 3 checks met`, `符合 3 项防护要点中的 ${n} 项`);
  const timeCount = (n, budget) => pair(`${n} needed, ${budget} available`, `需要 ${n} 个时段，现有 ${budget} 个`);
  const messages = {
    choose: pair('Choose one card in each group to review the whole plan.', '每组选一张方案卡，就能检查整份方案。'),
    closed: pair('At least one choice is unavailable. Use the notes on your cards to find a working alternative.', '至少有一项安排已无法执行。请看卡片下方的反馈，找一个现在能做的办法。'),
    closedAndTime: pair('A choice is unavailable, and the plan also needs too much setup time. Use the card notes to find an available option that takes fewer blocks.', '有的安排无法执行，准备时间也不够。查看卡片下方的反馈，换成既能执行又更省时的办法。'),
    time: pair('This plan needs more setup time than staff have. Look for a choice that takes fewer blocks.', '这份方案需要的准备时间超过了现有时段。看看哪项安排可以换成更省时的做法。'),
    revise: pair('The setup fits the time available. Use the notes below the cards to fix the remaining gaps.', '目前来得及准备。看看卡片下方的反馈，再补上遗漏的防护要点。'),
    morning: pair('Your starting plan covers all three checks and fits the time available. Open the nurse’s update to see what has changed.', '初步方案满足三项防护要点，准备时间也够。打开校医的新通知，看看哪些情况变了。'),
    ready: pair('The revised plan is ready for staff review. In a real event, school staff confirm the plan and share it through an official channel.', '修改后的方案可以交给工作人员审核了。实际活动中，由学校工作人员确认方案，并通过官方渠道发布。')
  };

  const moments = [
    { label: pair('Before eating', '吃东西前'), title: pair('Wash before you eat', '吃东西前，请洗手'),
      location: pair('Try placing it where people line up for snacks, beside directions to a working sink.', '可以贴在排队领零食的地方，旁边标出可用的洗手池。') },
    { label: pair('After using the toilet', '上完厕所后'), title: pair('Wash before you leave', '上完厕所，洗手再走'),
      location: pair('Try placing it where visitors leaving the toilet pass the sinks.', '可以贴在卫生间的洗手池旁，让出来的人看得见。') }
  ];
  const cues = [
    { label: pair('Soap and running water', '肥皂和流动水'), text: pair('Use soap and running water. Rinse well and dry your hands.', '请用肥皂和流动水洗手。冲干净后，把手擦干。') },
    { label: pair('Scrub for 20 seconds', '搓洗 20 秒'), text: pair('Scrub with soap for at least 20 seconds. Rinse under running water and dry.', '用肥皂搓洗至少 20 秒，再用流动水冲净并擦干。') }
  ];

  const text = (el, content) => {
    const next = L(content);
    if (el.dataset.copy !== next) {
      el.textContent = next;
      el.dataset.copy = next;
    }
  };
  const bilingual = (el, content) => {
    el.textContent = content.en;
    el.dataset.zh = content.zh;
    return el;
  };
  const rows = pairs => pairs.filter(Boolean).flatMap(copy => [[copy.en, 'en'], [copy.zh, 'zh']]);
  const unwrap = el => {
    const copy = el.cloneNode(true);
    $$('rt, rp, .py', copy).forEach(node => node.remove());
    return copy.textContent.trim();
  };
  const readRows = nodes => nodes.filter(el => el?.getClientRects().length).flatMap(el => {
    const parts = Lab.readUnits(el)?.parts;
    const fallback = unwrap(el).replace(/[\p{Extended_Pictographic}️▶]/gu, '').trim();
    return (parts ?? (fallback ? [fallback] : [])).map(part => [part, Lab.lang]);
  });
  const speak = clips => {
    Lab.stopSpeech();
    let index = 0;
    const next = ok => {
      if (ok === false || index === clips.length) return;
      const [line, lang] = clips[index++];
      Lab.speak(line, { lang, inner: true, onend: next });
    };
    next(true);
  };

  let phase = 0;
  const selections = {};
  const choiceHost = $('#plan-choices');
  const noticeFields = { sender: $('#notice-sender'), title: $('#notice-title'), health: $('#notice-health'), space: $('#notice-space') };
  const planStatus = $('#plan-status');
  const timeMeter = $('#time-meter');
  const noticePreview = $('#notice-preview');
  const openUpdate = $('#open-update');
  const readPlan = $('#read-plan');

  for (const group of groups) {
    const fieldset = document.createElement('fieldset');
    fieldset.className = 'health-choice';
    fieldset.setAttribute('aria-describedby', `${group.id}-note`);
    fieldset.append(bilingual(document.createElement('legend'), group.title));
    const options = document.createElement('div');
    options.className = 'health-options';
    group.cards.forEach((card, index) => {
      const label = document.createElement('label');
      label.className = 'health-option';
      const radio = document.createElement('input');
      radio.type = 'radio';
      radio.name = group.id;
      radio.value = index;
      const title = bilingual(document.createElement('span'), card.title);
      title.className = 'health-option-title';
      const cost = bilingual(document.createElement('span'), timeCost[card.cost]);
      cost.className = 'health-option-cost';
      label.append(radio, title, cost);
      options.append(label);
      radio.addEventListener('change', () => {
        selections[group.id] = card;
        renderPlan();
      });
    });
    const note = document.createElement('p');
    note.id = `${group.id}-note`;
    note.className = 'health-choice-note';
    note.setAttribute('aria-live', 'polite');
    fieldset.append(options, note);
    choiceHost.append(fieldset);
  }

  function renderPlan() {
    const notice = notices[phase];
    for (const [key, el] of Object.entries(noticeFields)) text(el, notice[key]);
    $('.health-notice').dataset.phase = phase ? 'update' : 'morning';
    openUpdate.hidden = Boolean(phase);

    let spent = 0;
    let met = 0;
    let unavailable = false;
    for (const group of groups) {
      const card = selections[group.id];
      const blocked = phase && card?.closed;
      const note = $(`#${group.id}-note`);
      text(note, blocked || (phase && card?.update) || card?.note || group.empty);
      note.dataset.tone = card && (!card.covers || blocked) ? 'warn' : 'normal';
      if (!card) continue;
      spent += card.cost;
      if (blocked) unavailable = true;
      if (card.covers && !blocked) met++;
    }

    const ready = met === groups.length && spent <= notice.budget;
    const overBudget = spent > notice.budget;
    text($('#ready-count'), readinessCount(met));
    text($('#time-count'), timeCount(spent, notice.budget));
    $('#ready-meter').value = met;
    timeMeter.max = notice.budget;
    timeMeter.value = Math.min(spent, notice.budget);
    timeMeter.setAttribute('aria-valuetext', L(timeCount(spent, notice.budget)));
    timeMeter.closest('.health-metric').dataset.tone = overBudget ? 'warn' : 'normal';
    let status = messages.choose;
    if (unavailable) status = overBudget ? messages.closedAndTime : messages.closed;
    else if (overBudget) status = messages.time;
    else if (ready) status = phase ? messages.ready : messages.morning;
    else if (Object.keys(selections).length === groups.length) status = messages.revise;
    text(planStatus, status);
    planStatus.dataset.tone = unavailable || overBudget || status === messages.revise ? 'warn' : 'normal';
    noticePreview.hidden = !(phase && ready);
    $('#next-reminder').hidden = !(phase && ready);
  }

  openUpdate.addEventListener('click', () => {
    phase = 1;
    renderPlan();
    noticeFields.title.focus();
  });
  $('#reset-plan').addEventListener('click', () => {
    phase = 0;
    for (const group of groups) delete selections[group.id];
    $$('input', choiceHost).forEach(radio => { radio.checked = false; });
    renderPlan();
    noticeFields.title.focus();
  });
  readPlan.addEventListener('click', () => {
    const choices = groups.flatMap(group => {
      const picked = $(`input[name="${group.id}"]:checked`);
      const choice = picked?.closest('label');
      return [$(`#${group.id}-note`).closest('fieldset').querySelector('legend'),
        choice?.querySelector('.health-option-title'), choice?.querySelector('.health-option-cost'), $(`#${group.id}-note`)];
    });
    speak(readRows([...Object.values(noticeFields), ...choices, ...$$('.health-metric label, .health-metric p'), planStatus, ...$$('h4, p', noticePreview)]));
  });
  $('#read-guide').addEventListener('click', () => speak(readRows($$('#guide h2, .health-guide-grid h3, .health-guide-grid p'))));

  const momentSelect = $('#sign-moment');
  const cueSelect = $('#sign-cue');
  for (const [select, items] of [[momentSelect, moments], [cueSelect, cues]]) {
    items.forEach((item, index) => {
      const option = bilingual(document.createElement('option'), item.label);
      option.value = index;
      select.append(option);
    });
    select.addEventListener('change', renderSign);
  }
  const signNodes = [$('#sign-title'), $('#sign-message'), $('#sign-location')];
  function renderSign() {
    const moment = moments[momentSelect.selectedIndex];
    const cue = cues[cueSelect.selectedIndex];
    [moment.title, cue.text, moment.location].forEach((copy, index) => text(signNodes[index], copy));
  }
  $('#read-sign').addEventListener('click', () => speak(readRows(signNodes)));

  const quiz = $('#health-quiz');
  const quizLength = 8;
  const quizResults = pair('See results', '查看成绩');
  const formatUI = (copy, values) => Object.fromEntries(Object.entries(copy).map(([lang, line]) => [lang,
    line.replace(/\{(\w+)\}/g, (_, field) => values[field])]));
  const wrongAnswer = option => pair(Lab.UI.wrong.en + option.en, Lab.UI.wrong.zh + option.zh);
  const quizCopy = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, quizResults,
    ...schoolHealthQuestions.flatMap(({ q, options, answer, explain }) => [q, ...options, explain, wrongAnswer(options[answer])]),
    ...Array.from({ length: quizLength }, (_, i) => formatUI(Lab.UI.q, { n: i + 1, t: quizLength })),
    ...Array.from({ length: quizLength + 1 }, (_, s) => formatUI(Lab.UI.done, { s, t: quizLength }))];
  const quizNodes = () => $$('.qtext small, .qtext, .opt, .feedback, .explain, .qnext', quiz);
  function syncQuiz() {
    const feedback = $('.feedback', quiz);
    feedback.dataset.outcome = $('.opt.wrong', quiz) ? 'wrong' : 'right';
    const last = Lab.fmt(Lab.UI.q, { n: quizLength, t: quizLength });
    if (feedback.textContent && $('.qtext small', quiz)?.textContent === last) {
      $('.qnext', quiz).textContent = L(quizResults);
    }
  }

  Lab.ready(() => {
    const voiceName = pair('Read-aloud voice', '朗读声音');
    const unit = pair('Disease prevention and public-health emergency response', '疾病预防与突发公共卫生事件应对');
    const summary = pair('Plan a fictional school event, check a health notice, and revise the plan when new information arrives.', '为一场虚构的学校活动拟定防护方案，核实卫生通知，并根据新消息修改安排。');
    const photo = $('.health-photo img');
    const photoAlt = pair(photo.alt, photo.dataset.zhAlt);
    const subject = Lab.subject;
    const pending = subject?.all?.find(item => item.id === document.body.dataset.topic);
    const footerNote = $('.lab-footer > p');
    if (!Lab.topic && pending) {
      // The shared catalog excludes coming-soon lessons from its published navigation.
      Lab.topic = pending;
      const crumb = document.createElement('span');
      crumb.className = 't';
      crumb.append('/ ', bilingual(document.createElement('span'), pending));
      $('.lab-nav .crumb').append(crumb);
      const back = document.createElement('div');
      back.className = 'pn';
      const link = document.createElement('a');
      link.className = 'card next';
      link.href = '../index.html#health';
      link.setAttribute('data-lab-link', '');
      link.append(bilingual(document.createElement('small'), Lab.UI.all), bilingual(document.createElement('b'), subject));
      back.append(link);
      footerNote.before(back);
    }
    bilingual(footerNote, unit);

    Lab.quiz(quiz, schoolHealthQuestions, { count: quizLength });
    const question = $('.qtext', quiz);
    const feedback = $('.feedback', quiz);
    question.tabIndex = -1;
    feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', 'quiz-explanation');
    $('.explain', quiz).id = 'quiz-explanation';
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        syncQuiz();
        feedback.focus();
      } else if (event.target.closest('.qnext')) {
        syncQuiz();
        question.focus();
      }
    });
    $('#read-quiz').addEventListener('click', () => speak(readRows(quizNodes())));

    Lab.onLang(() => {
      renderPlan();
      renderSign();
      syncQuiz();
      const voice = $('.lab-voice');
      const theme = $('.lab-theme');
      voice.title = L(voiceName);
      voice.setAttribute('aria-label', voice.title);
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', theme.title);
      $('.lab-nav .home').setAttribute('aria-label', L(Lab.UI.home));
      $('.lab-nav .crumb a')?.setAttribute('aria-label', L(subject));
      const topic = $('.lab-nav .crumb .t');
      if (topic) topic.title = L(Lab.topic);
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      $('meta[name="description"]').content = L(summary);
      photo.alt = L(photoAlt);
    });

    Lab.readAll(() => {
      const sources = $('.health-sources');
      const wasOpen = sources.open;
      sources.open = true;
      try {
        return [...Lab.blockTexts($('.health-hero')), ...Lab.blockTexts($('#lesson-main')), ...readRows(quizNodes())];
      } finally {
        sources.open = wasOpen;
      }
    });
    Lab.readAll(() => rows([
      ...$$('[data-zh]').map(el => pair((el.dataset.en ?? unwrap(el)).trim(), el.dataset.zh)),
      ...notices.flatMap(({ sender, title, health, space }) => [sender, title, health, space]),
      ...groups.flatMap(({ empty, cards }) => [empty, ...cards.flatMap(({ note, closed, update }) => [note, closed, update])]),
      ...Array.from({ length: 4 }, (_, n) => readinessCount(n)),
      ...notices.flatMap(({ budget }) => Array.from({ length: 6 }, (_, n) => timeCount(n, budget))),
      ...Object.values(messages), ...moments.flatMap(({ title, location }) => [title, location]), ...cues.map(cue => cue.text),
      photoAlt, voiceName, Lab.UI.theme
    ]).concat([['EN', 'en'], ['中文', 'zh'], ['拼', 'zh']]));
    Lab.registerPool(rows(quizCopy));
  });
})();
