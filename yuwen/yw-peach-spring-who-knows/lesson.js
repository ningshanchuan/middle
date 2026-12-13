'use strict';

Lab.ready(() => {
  const { b, people, kinds, scenes, sources, clues, empty, receipts, paragraphs, quiz, painting } = PeachText;
  const $ = Lab.$;
  const $$ = Lab.$$;
  const L = Lab.L;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 670px)');
  const opening = 1;
  const state = { step: opening, person: 'fisher', clue: null, paused: false };
  const stage = $('#stage');
  const slider = $('#story-step');
  const peopleBox = $('#people');
  const cluesBox = $('#clues');
  const ledger = $('.peach-ledger');
  const evidenceCard = $('.peach-evidence');
  const evidence = $('#evidence');
  const flow = $('.peach-flow');
  const delivery = $('.peach-delivery');
  const grip = $('#letter-grip');
  const dragToken = make('span', '✉', 'peach-drag-token');
  dragToken.hidden = true;
  dragToken.setAttribute('aria-hidden', 'true');
  flow.append(dragToken);
  const recipients = $('#recipients');
  const gallery = $('#gallery');
  const paintingImage = $('#painting-image');
  let receiver = 'governor';
  let scrub = null;
  let dragPointer = null;
  let showPauses = false;
  let artDetail = 'boat';
  let zoomed = false;

  const words = {
    pause: b('Pause', '暂停'),
    resume: b('Resume', '继续播放'),
    original: b('In the original', '原文顺序'),
    alternate: b('Imagined delivery', '设想的转述'),
    showPauses: b('Show pauses', '显示停顿'),
    hidePauses: b('Hide pauses', '隐藏停顿'),
    zoomIn: b('Zoom in', '放大'),
    zoomOut: b('Zoom out', '恢复大小'),
    glosses: b('Word and phrase notes', '词句注释'),
    context: b('Read the full paragraph', '读完整段落'),
    paragraphs: [
      b('Paragraph 1', '第 1 段'), b('Paragraph 2', '第 2 段'), b('Paragraph 3', '第 3 段'),
      b('Paragraph 4', '第 4 段'), b('Paragraph 5', '第 5 段')
    ]
  };
  const pinyin = {
    '武陵': 'Wǔlíng', '缤纷': 'bīnfēn', '豁然': 'huòrán', '屋舍': 'wūshè', '俨然': 'yǎnrán',
    '阡陌': 'qiānmò', '垂髫': 'chuítiáo', '怡然': 'yírán', '要还家': 'yāo huán jiā',
    '邑人': 'yìrén', '叹惋': 'tànwǎn', '语云': 'yù yún', '为具言': 'wèi jù yán',
    '为外人': 'wèi wàirén', '诣太守': 'yì tàishǒu', '遣人': 'qiǎn rén', '间隔': 'jiàngé',
    '刘子骥': 'Liú Zǐjì', '问津': 'wènjīn'
  };
  const pronunciationPattern = new RegExp(Object.keys(pinyin).join('|'), 'g');
  const commonsBase = 'https://commons.wikimedia.org/wiki/File:%E6%98%8E-%E6%B8%85_%E5%BC%B5%E5%AE%8F_%E6%A1%83%E6%BA%90%E5%8B%9D%E6%A6%82%E5%9C%96_%E5%8D%B7-Peach_Blossom_Spring_MET_S_L_4_2007_1_1_';

  function make(tag, text, className) {
    const element = document.createElement(tag);
    if (text) element.textContent = text;
    if (className) element.className = className;
    return element;
  }

  const pendingTopic = Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
  const breadcrumb = $('.lab-nav .crumb');
  const home = $('.lab-nav .home');
  if (!Lab.topic && pendingTopic && breadcrumb) {
    const label = make('span', pendingTopic.en);
    label.dataset.zh = pendingTopic.zh;
    const tail = make('span', '', 't');
    tail.append('/ ', label);
    breadcrumb.append(tail);
    Lab.translate(breadcrumb);
    Lab.onLang(() => {
      document.title = L(pendingTopic) + ' · ' + L(b('Genius Classroom', '天才课堂'));
    });
  }

  function originalFragment(text, pauseAfter = []) {
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    const addText = end => {
      const segment = text.slice(cursor, end);
      let position = 0;
      for (const match of segment.matchAll(pronunciationPattern)) {
        fragment.append(segment.slice(position, match.index));
        const ruby = make('ruby', match[0], 'peach-pinyin');
        ruby.append(make('rt', pinyin[match[0]]));
        fragment.append(ruby);
        position = match.index + match[0].length;
      }
      fragment.append(segment.slice(position));
      cursor = end;
    };
    for (const phrase of pauseAfter) {
      const index = text.indexOf(phrase, cursor);
      if (index < 0) continue;
      addText(index + phrase.length);
      const mark = make('span', '／', 'peach-mark');
      mark.setAttribute('aria-hidden', 'true');
      fragment.append(mark);
    }
    addText(text.length);
    return fragment;
  }

  function syncMotion() {
    const still = motion.matches;
    stage.dataset.still = String(still);
    stage.dataset.paused = String(state.paused);
    $('#animation').hidden = still;
    delivery.dataset.paused = String(state.paused);
    $('#animation-text').textContent = L(state.paused ? words.resume : words.pause);
    $('#animation-icon').textContent = state.paused ? '▶' : 'Ⅱ';
  }

  function reveal() {
    if (motion.matches || state.paused) return;
    stage.classList.remove('is-revealing');
    // Restart the finite cave transition even when replay is pressed on the opening scene.
    void stage.offsetWidth;
    stage.classList.add('is-revealing');
  }

  function renderScene() {
    const [art, number, title, caption] = scenes[state.step];
    stage.dataset.step = state.step;
    stage.dataset.scene = art;
    $('#scene-title').textContent = L(title);
    $('#scene-caption').textContent = L(caption);
    slider.value = state.step;
    slider.setAttribute('aria-valuetext', Lab.lang === 'zh'
      ? `第 ${state.step + 1} 幕，共 ${scenes.length} 幕。第 ${number} 段。${title.zh}`
      : `Scene ${state.step + 1} of ${scenes.length}. Paragraph ${number}. ${title.en}`);
    $('#step-value').textContent = `${state.step + 1} / ${scenes.length}`;
    $('#previous').setAttribute('aria-disabled', String(state.step === 0));
    $('#next').setAttribute('aria-disabled', String(state.step === scenes.length - 1));
  }

  function currentClues() {
    return clues.filter(([step, audience]) => step <= state.step && audience.includes(state.person)).reverse();
  }

  function renderEvidence() {
    const buttons = $$('.peach-clue', cluesBox);
    buttons.forEach(button => {
      button.setAttribute('aria-pressed', String(clues.indexOf(state.clue) === Number(button.dataset.clue)));
    });
    const selected = buttons.find(button => button.getAttribute('aria-pressed') === 'true');
    if (narrow.matches && selected) {
      if (selected.nextElementSibling !== evidenceCard) selected.after(evidenceCard);
    } else if (evidenceCard.parentElement !== ledger) {
      ledger.append(evidenceCard);
    }
    if (!state.clue) {
      evidence.replaceChildren(make('p', L(empty[state.person])));
      return;
    }
    const [step, , , source, , note] = state.clue;
    const paragraph = scenes[step][1];
    const location = make('p', L(words.paragraphs[paragraph - 1]), 'peach-small');
    const context = make('a', L(words.context), 'peach-context');
    context.href = `#paragraph-${paragraph}`;
    context.addEventListener('click', () => {
      document.getElementById(`paragraph-${paragraph}`).focus({ preventScroll: true });
    });
    const quotation = make('blockquote', '', 'peach-source');
    const original = Lab.lang === 'zh';
    quotation.lang = original ? 'zh-CN' : 'en';
    if (original) {
      quotation.classList.add('peach-classical');
      quotation.dataset.nopy = '';
      quotation.dataset.readStyle = 'wenyan';
      quotation.dataset.work = '桃花源记';
      quotation.append(originalFragment(sources[source].zh));
    } else {
      quotation.textContent = sources[source].en;
    }
    quotation.dataset.readPara = JSON.stringify([L(sources[source])]);
    evidence.replaceChildren(location, quotation, make('p', L(note)), context);
  }

  function renderNotebook() {
    for (const button of $$('button', peopleBox)) {
      const name = L(people[button.dataset.person]);
      $('.peach-person-name', button).textContent = name;
      button.setAttribute('aria-label', name);
      button.setAttribute('aria-pressed', String(button.dataset.person === state.person));
    }
    const shown = currentClues();
    if (!shown.includes(state.clue)) state.clue = shown[0] || null;
    const count = shown.length;
    $('#note-count').textContent = Lab.lang === 'zh'
      ? `${count} 条线索`
      : `${count} ${count === 1 ? 'clue' : 'clues'}`;
    const buttons = shown.map(clue => {
      const [, , kind, , title] = clue;
      const button = make('button', '', 'peach-clue');
      button.type = 'button';
      button.dataset.clue = clues.indexOf(clue);
      const icon = make('span', '↳');
      icon.setAttribute('aria-hidden', 'true');
      button.append(icon, make('span', L(title), 'peach-clue-label'), make('span', L(kinds[kind]), 'peach-clue-type'));
      button.setAttribute('aria-label', `${L(title)} · ${L(kinds[kind])}`);
      button.setAttribute('aria-controls', 'evidence');
      button.addEventListener('click', () => {
        state.clue = clue;
        renderEvidence();
      });
      return button;
    });
    if (evidenceCard.parentElement === cluesBox) ledger.append(evidenceCard);
    cluesBox.replaceChildren(...buttons);
    renderEvidence();
  }

  function moveTo(step) {
    if (step === state.step) return;
    state.step = step;
    state.clue = null;
    stage.classList.remove('is-revealing');
    renderScene();
    renderNotebook();
    if (step === opening) reveal();
  }

  function openingState(animate) {
    state.person = 'fisher';
    state.paused = false;
    state.step = opening;
    state.clue = null;
    stage.classList.remove('is-revealing');
    syncMotion();
    renderScene();
    renderNotebook();
    if (animate) reveal();
  }

  const icons = [
    'M4 13q8-9 16 0H4Zm4 0v3a4 4 0 0 0 8 0v-3m-10 7q6-4 12 0',
    'M3 11l9-7 9 7M6 10v9h12v-9m-8 9v-5h4v5',
    'M9 9V5h6v4m-10 3h14M7 10l2-2h6l2 2v3M9 13v3a3 3 0 0 0 6 0v-3m-9 8q6-4 12 0',
    'M5 6c3-1 5 0 7 2 2-2 4-3 7-2v11c-3-1-5 0-7 2-2-2-4-3-7-2Zm7 2v11'
  ];
  Object.keys(people).forEach((key, index) => {
    const button = make('button', '', 'peach-person');
    button.type = 'button';
    button.dataset.person = key;
    button.innerHTML = `<svg class="peach-avatar" viewBox="0 0 24 24" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" d="${icons[index]}"/></svg>`;
    button.append(make('span', '', 'peach-person-name'));
    button.addEventListener('click', () => {
      if (state.person === key) return;
      state.person = key;
      state.clue = null;
      renderNotebook();
    });
    peopleBox.append(button);
  });

  slider.addEventListener('pointerdown', event => {
    if (event.isPrimary && event.button === 0) scrub = { pointer: event.pointerId, step: state.step, clue: state.clue };
  });
  slider.addEventListener('input', () => {
    if (scrub?.cancelled) slider.value = state.step;
    else moveTo(Number(slider.value));
  });
  function cancelScrub() {
    if (!scrub || scrub.cancelled) return;
    const { step, clue } = scrub;
    scrub.cancelled = true;
    state.step = step;
    state.clue = clue;
    stage.classList.remove('is-revealing');
    renderScene();
    renderNotebook();
  }
  document.addEventListener('pointerup', event => {
    if (scrub?.pointer !== event.pointerId) return;
    // Clear after the range control has processed this pointer's final event.
    const gesture = scrub;
    setTimeout(() => { if (scrub === gesture) scrub = null; }, 0);
  });
  document.addEventListener('pointercancel', event => {
    if (scrub?.pointer !== event.pointerId) return;
    cancelScrub();
    scrub = null;
  });
  $('#previous').addEventListener('click', () => moveTo(Math.max(0, state.step - 1)));
  $('#next').addEventListener('click', () => moveTo(Math.min(scenes.length - 1, state.step + 1)));
  $('#animation').addEventListener('click', () => {
    state.paused = !state.paused;
    syncMotion();
  });
  $('#replay').addEventListener('click', () => openingState(true));
  $('#reset').addEventListener('click', () => openingState(false));
  narrow.addEventListener('change', renderEvidence);
  motion.addEventListener('change', () => {
    stage.classList.remove('is-revealing');
    syncMotion();
  });

  function clearDrag() {
    if (dragPointer === null) return;
    const pointer = dragPointer;
    dragPointer = null;
    if (grip.hasPointerCapture(pointer)) grip.releasePointerCapture(pointer);
    dragToken.hidden = true;
    $$('.is-drop', recipients).forEach(button => button.classList.remove('is-drop'));
  }

  function hitRecipient(event) {
    const button = document.elementFromPoint(event.clientX, event.clientY)?.closest('.peach-recipient');
    return button && recipients.contains(button) ? button : null;
  }

  function previewDrag(event) {
    const target = hitRecipient(event);
    dragToken.style.transform = `translate(${event.clientX}px, ${event.clientY}px) translate(-50%, -50%)`;
    for (const button of recipients.children) button.classList.toggle('is-drop', button === target);
  }

  function setReceiver(key, animate = false) {
    receiver = key;
    renderReport();
    delivery.classList.remove('is-sent');
    if (animate && !motion.matches && !state.paused) {
      void delivery.offsetWidth;
      delivery.classList.add('is-sent');
    }
  }
  function renderReport() {
    const imagined = receiver !== 'governor';
    delivery.dataset.imagined = String(imagined);
    for (const button of $$('button', recipients)) {
      button.textContent = L(people[button.dataset.receiver]);
      button.setAttribute('aria-label', button.textContent);
      button.setAttribute('aria-pressed', String(button.dataset.receiver === receiver));
    }
    $('#report-mode').textContent = L(imagined ? words.alternate : words.original);
    $('#report-listener').textContent = L(people[receiver]);
    $('#report-route').dataset.readPara = JSON.stringify([L(receipts[receiver].route)]);
    $('#report-effect').textContent = L(receipts[receiver].effect);
    $('#restore-report').setAttribute('aria-disabled', String(!imagined));
  }
  Object.keys(receipts).forEach(key => {
    const button = make('button', '', 'peach-recipient');
    button.type = 'button';
    button.dataset.receiver = key;
    button.addEventListener('click', () => setReceiver(key, true));
    recipients.append(button);
  });
  grip.addEventListener('pointerdown', event => {
    if (dragPointer !== null || !event.isPrimary || event.button !== 0) return;
    event.preventDefault();
    dragPointer = event.pointerId;
    grip.setPointerCapture(dragPointer);
    dragToken.hidden = false;
    previewDrag(event);
  });
  grip.addEventListener('pointermove', event => {
    if (event.pointerId === dragPointer) previewDrag(event);
  });
  grip.addEventListener('pointerup', event => {
    if (event.pointerId !== dragPointer) return;
    const target = hitRecipient(event);
    clearDrag();
    if (target) setReceiver(target.dataset.receiver, true);
  });
  for (const eventType of ['pointercancel', 'lostpointercapture']) {
    grip.addEventListener(eventType, event => {
      if (event.pointerId === dragPointer) clearDrag();
    });
  }
  addEventListener('blur', () => {
    cancelScrub();
    scrub = null;
    clearDrag();
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    cancelScrub();
    clearDrag();
  });
  $('#restore-report').addEventListener('click', () => {
    if (receiver !== 'governor') setReceiver('governor', true);
  });

  const reading = paragraphs.map((paragraph, index) => {
    const article = make('article', '', 'peach-paragraph');
    const title = make('h3');
    const original = make('p', '', 'peach-classical');
    original.lang = 'zh-CN';
    original.dataset.nopy = '';
    original.dataset.readStyle = 'wenyan';
    original.dataset.work = '桃花源记';
    original.dataset.readPara = JSON.stringify([paragraph.original]);
    const translated = make('p');
    const details = make('details', '', 'peach-details');
    const summary = make('summary');
    const body = make('div', '', 'peach-detail-body');
    const terms = make('dl', '', 'peach-gloss');
    const definitions = paragraph.notes.map(([head]) => {
      const row = make('div');
      const label = make('dt');
      label.lang = 'zh-CN';
      label.dataset.nopy = '';
      label.append(originalFragment(head));
      const definition = make('dd');
      row.append(label, definition);
      terms.append(row);
      return definition;
    });
    body.append(terms);
    details.append(summary, body);
    article.id = `paragraph-${index + 1}`;
    article.tabIndex = -1;
    article.append(title, original, translated, details);
    $('#full-text').append(article);
    return { title, original, translated, summary, definitions };
  });

  function renderOriginals() {
    reading.forEach(({ original }, i) => {
      const paragraph = paragraphs[i];
      original.replaceChildren(originalFragment(paragraph.original, showPauses ? paragraph.pauses : []));
    });
    $('#pauses').setAttribute('aria-pressed', String(showPauses));
    $('#pause-marks-label').textContent = L(showPauses ? words.hidePauses : words.showPauses);
  }

  function renderTranslations() {
    reading.forEach(({ title, translated, summary, definitions }, i) => {
      const paragraph = paragraphs[i];
      title.textContent = L(paragraph.heading);
      translated.textContent = L(paragraph.translation);
      summary.textContent = L(words.glosses);
      definitions.forEach((definition, j) => { definition.textContent = L(paragraph.notes[j][1]); });
    });
  }

  $('#pauses').addEventListener('click', () => {
    showPauses = !showPauses;
    renderOriginals();
  });

  function renderPainting(retry = false) {
    const detail = painting[artDetail];
    gallery.dataset.detail = artDetail;
    gallery.classList.toggle('is-zoomed', zoomed);
    paintingImage.alt = L(detail.alt);
    if (retry || !paintingImage.getAttribute('src').endsWith(detail.file)) {
      showPaintingError(false);
      paintingImage.height = detail.height;
      paintingImage.src = 'yw-peach-spring-who-knows/' + detail.file;
    }
    $('#painting-note').textContent = L(detail.note);
    $('#commons-record').href = commonsBase + detail.section;
    $('#art-zoom').setAttribute('aria-pressed', String(zoomed));
    $('#art-zoom-label').textContent = L(zoomed ? words.zoomOut : words.zoomIn);
    $$('[data-art]', gallery).forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.art === artDetail));
    });
  }
  function showPaintingError(failed) {
    paintingImage.hidden = failed;
    $('#image-error').hidden = !failed;
    $('#art-zoom').disabled = failed;
  }
  paintingImage.addEventListener('error', () => showPaintingError(true));
  paintingImage.addEventListener('load', () => showPaintingError(false));
  if (paintingImage.complete && !paintingImage.naturalWidth) showPaintingError(true);
  $$('[data-art]', gallery).forEach(button => button.addEventListener('click', () => {
    artDetail = button.dataset.art;
    zoomed = false;
    renderPainting(paintingImage.hidden);
  }));
  $('#art-zoom').addEventListener('click', () => {
    zoomed = !zoomed;
    renderPainting();
  });

  const quizBox = $('#quiz');
  Lab.quiz(quizBox, quiz, { count: quiz.length });
  const quizQuestion = $('.qtext', quizBox);
  const quizFeedback = $('.feedback', quizBox);
  const quizExplanation = $('.explain', quizBox);
  const quizNext = $('.qnext', quizBox);
  quizQuestion.tabIndex = -1;
  quizFeedback.setAttribute('role', 'status');
  quizExplanation.id = 'peach-quiz-explanation';
  quizNext.setAttribute('aria-describedby', quizExplanation.id);
  quizNext.addEventListener('click', () => quizQuestion.focus());
  function syncQuizReading() {
    const feedback = quizFeedback.textContent;
    const separator = Lab.lang === 'zh' ? '：' : ': ';
    const parts = feedback.startsWith('❌')
      ? [feedback.slice(0, feedback.indexOf(separator) + separator.length).trim(), $('.opt.right', quizBox).dataset.answerText]
      : [feedback];
    if (feedback) quizFeedback.dataset.readPara = JSON.stringify(parts);
    else delete quizFeedback.dataset.readPara;
  }
  function cacheQuizOptions() {
    for (const option of $$('.opt', quizBox)) option.dataset.answerText = option.textContent;
    syncQuizReading();
  }
  quizBox.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      syncQuizReading();
      if (event.detail === 0) quizNext.focus({ preventScroll: true });
      return;
    }
    if (event.target === quizNext) cacheQuizOptions();
  });

  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const paired = [
      ...Object.values(words).flat(), ...Object.values(people), ...Object.values(kinds), ...Object.values(empty),
      ...scenes.flatMap(([, , title, caption]) => [title, caption]),
      ...Object.values(sources).map(({ en }) => ({ en })),
      ...clues.flatMap(([, , , , title, note]) => [title, note]),
      ...Object.values(receipts).flatMap(({ route, effect }) => [route, effect]),
      ...paragraphs.flatMap(({ heading, translation, notes }) => [heading, translation, ...notes.map(([, definition]) => definition)]),
      ...Object.values(painting).flatMap(({ note, alt }) => [note, alt]),
      ...quiz.flatMap(question => [question.q, ...question.options, question.explain]),
      b('✅ Correct!', '✅ 答对了！'), b('❌ Not quite. Answer:', '❌ 不对，正确答案：'),
      b('Next question ▶', '下一题 ▶'), b('Play again ↺', '再来一轮 ↺')
    ];
    const labels = $$('main [data-zh], main [data-zh-html]')
      .filter(el => !el.closest('.peach-sr,[data-read-style-zh]') && !['scene-title', 'scene-caption'].includes(el.id))
      .map(el => {
        if (el.hasAttribute('data-zh')) return b((el.dataset.en ?? el.textContent).trim(), el.dataset.zh);
        const template = document.createElement('template');
        template.innerHTML = (el.dataset.enHtml ?? el.innerHTML).replace(/<br[^>]*>/gi, ' ');
        return b(template.content.textContent.trim().replace(/\s+/g, ' '), el.dataset.zhHtml);
      });
    const glossaryTerms = paragraphs.flatMap(({ notes }) => notes.map(([word]) => [word, 'zh']));
    const authentic = [
      ...Object.values(sources).map(({ zh }) => zh),
      ...paragraphs.map(({ original }) => original),
      $('.peach-reading-quote [lang]').textContent.trim()
    ].map(zh => [zh, 'zh', { style: 'wenyan', work: '桃花源记' }]);
    Lab.registerPool([
      ...paired.concat(labels).flatMap(pair => Object.entries(pair).flatMap(([lang, value]) =>
        Lab.paragraphClips(value, lang).map(clip => [clip, lang]))),
      ...glossaryTerms, ...authentic
    ]);
  }

  Lab.onLang(() => {
    if (home) home.setAttribute('aria-label', $('span', home).textContent);
    if (breadcrumb) $('a', breadcrumb).setAttribute('aria-label', L(Lab.subject));
    syncMotion();
    renderScene();
    renderNotebook();
    renderReport();
    renderOriginals();
    renderTranslations();
    renderPainting();
    cacheQuizOptions();
    const quote = $('[data-read-style-zh]');
    const isChinese = Lab.lang === 'zh';
    quote.lang = isChinese ? 'zh-CN' : 'en';
    quote.dataset.readPara = JSON.stringify([L(sources.report)]);
    if (isChinese) quote.dataset.readStyle = quote.dataset.readStyleZh;
    else delete quote.dataset.readStyle;
  });
  reveal();
});
