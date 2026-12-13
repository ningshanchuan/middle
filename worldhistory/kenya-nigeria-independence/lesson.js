(() => {
  'use strict';
  const { $, $$, L, UI } = Lab;
  const { t, countries, sources, quiz } = window.IndependenceArchive;
  const words = {
    layer: t('Map layer', '地图图层'),
    dates: t('Independence dates', '独立日期'),
    shelf: t('Select a historical source', '选择一份史料'),
    slot: t('Empty slot', '空位'),
    tray: t('Record cards', '档案卡'),
    order: t('Show archive order', '查看档案顺序'),
    reset: t('Reset cards', '重摆卡片'),
    unpin: t('Return to cards', '放回卡片区'),
    finished: t('Archive order complete', '已按档案顺序排好'),
    marker: t('Latest event at this point', '到此时最近的一项事件'),
    earlier: t('The first record on this timeline comes later.', '这条时间线的第一份记录还在后面。'),
    tag: t('Tag this source', '为史料加标签'),
    empty: t('Tagged sources appear here.', '加了这个标签的史料会出现在这里。'),
    legal: t('Legal transfer', '政权移交'),
    organizing: t('Organizing', '组织活动'),
    license: t('Open Government Licence 3.0', '开放政府许可 3.0'),
    creditLine: t('Grade 9 world history · Postwar developments in Asia, Africa, and Latin America', '统编《世界历史》九年级下册 · 亚非拉国家的新发展'),
    description: t('Compare the independence celebrations in Lagos and Nairobi. Use timelines and original documents to study how both countries gained independence.', '比较拉各斯和内罗毕的独立庆典，再用时间线和原始档案了解两国的独立经过。'),
    voice: t('Read-aloud voice', '朗读声音')
  };
  const staticText = $$('.ind [data-zh], .ind [data-zh-html]')
    .filter(element => !element.closest('[data-noread]'))
    .map(element => {
      const chinese = document.createElement('template');
      chinese.innerHTML = element.dataset.zhHtml || '';
      return t(element.textContent.trim(), element.dataset.zh || chinese.content.textContent.trim());
    });
  for (const block of $$('[data-speech-group]')) {
    const chinese = block.cloneNode(true);
    $$('[data-zh]', chinese).forEach(node => { node.textContent = node.dataset.zh; });
    staticText.push(t(Lab.speechNorm(block.textContent), Lab.speechNorm(chinese.textContent)));
  }
  const pairRows = phrases => phrases.flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]);
  const asset = 'kenya-nigeria-independence/';

  const atlas = $('#atlas');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const mapNote = $('#map-note');
  const replay = $('#replay-map');
  let mapAnimation;
  function playMap() {
    if (reduced.matches) return;
    clearTimeout(mapAnimation);
    atlas.classList.remove('is-playing');
    void atlas.offsetWidth;
    atlas.classList.add('is-playing');
    mapAnimation = setTimeout(() => atlas.classList.remove('is-playing'), 4000);
  }
  function renderMap() {
    const { mode, country } = atlas.dataset;
    const data = countries[country];
    $$('[data-map-country]').forEach(button => button.setAttribute('aria-pressed', button.dataset.mapCountry === country));
    $$('[data-map-mode]').forEach(button => button.setAttribute('aria-pressed', button.dataset.mapMode === mode));
    $('.ind-date-lines').setAttribute('aria-label', L(words.dates));
    $('.ind-segment').setAttribute('aria-label', L(words.layer));
    mapNote.className = 'ind-' + country;
    const [heading, note] = mode === 'dates' ? [data.mapDate, data.mapNote] : [data.linkTitle, data.linkNote];
    mapNote.innerHTML = `<p><strong>${L(heading)}</strong></p> <p>${L(note)}</p>`;
  }
  $$('[data-map-country]').forEach(button => {
    button.addEventListener('click', () => {
      atlas.dataset.country = button.dataset.mapCountry;
      renderMap();
      playMap();
    });
  });
  $$('[data-map-mode]').forEach(button => {
    button.addEventListener('click', () => {
      atlas.dataset.mode = button.dataset.mapMode;
      renderMap();
      playMap();
    });
  });
  const motionOff = t('Animation is paused by your reduced-motion setting.', '已按系统的减少动态效果设置暂停动画。');
  const motionReplay = t('Replay map animation', '重播地图动画');
  function syncMotion() {
    replay.setAttribute('aria-label', L(reduced.matches ? motionOff : motionReplay));
    replay.title = L(reduced.matches ? motionOff : motionReplay);
    replay.setAttribute('aria-disabled', String(reduced.matches));
    if (reduced.matches) atlas.classList.remove('is-playing');
  }
  replay.addEventListener('click', playMap);
  reduced.addEventListener('change', syncMotion);
  syncMotion();
  if ('IntersectionObserver' in window) {
    const mapEntrance = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      playMap();
      mapEntrance.disconnect();
    });
    mapEntrance.observe(atlas);
  } else {
    playMap();
  }

  const chronology = $('#chronology');
  const slider = $('#time-step');
  const steps = Object.entries(countries).flatMap(([country, { events }]) => events.map(event => ({
    ...event, country
  }))).sort((a, b) => a.key.localeCompare(b.key));
  slider.max = String(steps.length - 1);
  slider.value = String(steps.findIndex(event => event.key === '1960-10-01'));
  for (const code of Object.keys(countries)) {
    const panel = document.createElement('article');
    panel.className = 'ind-time-panel ind-' + code;
    panel.dataset.path = code;
    panel.innerHTML = `<h3></h3><ol></ol><div class="ind-time-detail" role="status" aria-atomic="true"></div>`;
    $('ol', panel).innerHTML = steps.map(({ country }, i) => country === code ? `
      <li><button type="button" data-step="${i}"><span class="ind-time-date" data-nopy></span>
      <span class="ind-time-title"></span><span class="ind-current-symbol" aria-hidden="true">◆</span></button></li>` : '').join('');
    chronology.append(panel);
  }
  function renderTime(languageChanged = false) {
    const index = Number(slider.value);
    const date = L(steps[index].date);
    slider.setAttribute('aria-valuetext', date + ' · ' + L(countries[steps[index].country].name));
    $('#time-date').textContent = date;
    $$('[data-path]', chronology).forEach(panel => {
      const code = panel.dataset.path;
      const latest = steps.findLastIndex((event, i) => i <= index && event.country === code);
      if (languageChanged) $('h3', panel).textContent = L(countries[code].name);
      $$('[data-step]', panel).forEach(button => {
        const step = Number(button.dataset.step);
        const current = step === latest;
        button.toggleAttribute('data-reached', step <= index);
        if (current) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
        if (languageChanged) {
          $('.ind-time-date', button).textContent = L(steps[step].date);
          $('.ind-time-title', button).textContent = L(steps[step].title);
        }
      });
      const detail = $('.ind-time-detail', panel);
      if (detail.dataset.latest === String(latest) && !languageChanged) return;
      detail.dataset.latest = String(latest);
      detail.innerHTML = latest < 0 ? `<p>${L(words.earlier)}</p>` :
        `<p class="ind-time-caption"><span aria-hidden="true">◆</span> ${L(words.marker)}</p>
        <p>${L(steps[latest].note)}</p>`;
    });
  }
  slider.addEventListener('input', () => renderTime());
  chronology.addEventListener('click', event => {
    const step = event.target.closest('[data-step]');
    if (!step) return;
    slider.value = step.dataset.step;
    renderTime();
  });

  const boards = {};
  const initialSlots = events => events.map((_, index) => index === 0 ? 0 : null);
  const trayOrder = [3, 1, 4, 2, 0];
  for (const [code, data] of Object.entries(countries)) {
    const root = document.createElement('article');
    root.className = 'ind-board ind-' + code;
    root.innerHTML = `<div class="ind-board-main"></div>
      <div class="ind-board-read" aria-live="polite" aria-atomic="true"></div>
      <div class="ind-board-actions"></div>`;
    $('#timeline-boards').append(root);
    const board = { root, data, slots: initialSlots(data.events), selected: null, inspected: 0 };
    boards[code] = board;
    root.addEventListener('click', event => handleBoardClick(event, board));
    root.addEventListener('pointerdown', event => startDrag(event, board));
    root.addEventListener('keydown', event => {
      if (event.key !== 'Escape' || board.selected === null) return;
      const selected = board.selected;
      board.selected = null;
      renderBoard(board, `[data-card="${selected}"]`);
    });
  }
  function cardButton(event, index, selected) {
    return `<button type="button" class="ind-record-card" data-card="${index}" aria-pressed="${selected === index}">
      <span class="ind-grip" aria-hidden="true">⠿</span><span class="ind-card-title">${L(event.title)}</span></button>`;
  }
  function renderBoard(board, focus) {
    const { root, data, slots, selected, inspected } = board;
    const { events } = data;
    const aligned = slots.every((card, index) => card === index);
    root.classList.toggle('has-selection', selected !== null);
    $('.ind-board-main', root).innerHTML = `
      <div class="ind-board-head"><h3>${L(data.name)}</h3><span>${L(data.region)}</span></div>
      <div class="ind-slots">
        ${events.map((event, index) => {
          const card = slots[index];
          return `<div class="ind-slot" data-slot="${index}">
            <button type="button" class="ind-slot-date" data-date="${index}" aria-disabled="${selected === null}">
              <strong>${L(event.date)}</strong>
              ${card === null ? `<span>${L(words.slot)}</span>` : ''}
            </button>
            ${card === null ? '' : cardButton(events[card], card, selected)}
          </div>`;
        }).join('')}
      </div>
      <span class="ind-board-label">${L(words.tray)}</span>
      <div class="ind-tray" role="group" aria-label="${L(words.tray)}">
        ${trayOrder.filter(index => !slots.includes(index)).map(index => cardButton(events[index], index, selected)).join('')}
      </div>`;
    $('.ind-board-read', root).innerHTML = `${aligned ? `<p><small><span aria-hidden="true">✦</span> ${L(words.finished)}</small></p>` : ''}
      <p><strong>${L(events[inspected].date)} · ${L(events[inspected].title)}</strong></p>
      <p>${L(events[inspected].note)}</p>`;
    $('.ind-board-actions', root).innerHTML = `
      <button type="button" class="ind-tool" data-board-action="order">${L(words.order)}</button>
      <button type="button" class="ind-tool" data-board-action="reset">${L(words.reset)}</button>
      ${selected !== null && slots.includes(selected) ? `<button type="button" class="ind-tool" data-board-action="unpin">${L(words.unpin)}</button>` : ''}`;
    if (focus) $(focus, root)?.focus({ preventScroll: true });
  }
  function placeCard(board, card, slot) {
    const previousSlot = board.slots.indexOf(card);
    if (previousSlot !== -1) board.slots[previousSlot] = board.slots[slot];
    board.slots[slot] = card;
    board.selected = null;
    board.inspected = card;
    renderBoard(board, `[data-card="${card}"]`);
  }
  let drag = null;
  let ignoreClick = 0;
  function handleBoardClick(event, board) {
    const button = event.target.closest('button');
    if (!button || (event.detail && performance.now() < ignoreClick)) return;
    const { card, date, boardAction } = button.dataset;
    if (card !== undefined) {
      board.inspected = Number(card);
      board.selected = board.selected === Number(card) ? null : Number(card);
      renderBoard(board, `[data-card="${card}"]`);
    } else if (date !== undefined && board.selected !== null) {
      placeCard(board, board.selected, Number(date));
    } else if (boardAction === 'unpin') {
      const selected = board.selected;
      board.slots[board.slots.indexOf(selected)] = null;
      board.selected = null;
      renderBoard(board, `[data-card="${selected}"]`);
    } else if (boardAction) {
      const { events } = board.data;
      board.slots = boardAction === 'order' ? events.map((_, index) => index) : initialSlots(events);
      board.selected = null;
      board.inspected = boardAction === 'order' ? board.slots.length - 1 : 0;
      renderBoard(board, `[data-board-action="${boardAction}"]`);
    }
  }
  function startDrag(event, board) {
    if (!event.isPrimary || event.button !== 0 || drag) return;
    ignoreClick = 0;
    const button = event.target.closest('.ind-grip')?.closest('[data-card]');
    if (!button) return;
    drag = {
      board, button, id: event.pointerId, card: Number(button.dataset.card),
      x: event.clientX, y: event.clientY, ghost: null, target: null
    };
  }
  window.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId) return;
    if (!drag.ghost) {
      if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
      drag.ghost = drag.button.cloneNode(true);
      const { width, left, top } = drag.button.getBoundingClientRect();
      drag.offsetX = drag.x - left;
      drag.offsetY = drag.y - top;
      drag.ghost.style.width = width + 'px';
      drag.ghost.classList.add('ind-drag-card');
      drag.ghost.setAttribute('aria-hidden', 'true');
      drag.ghost.tabIndex = -1;
      drag.ghost.removeAttribute('data-card');
      drag.board.root.append(drag.ghost);
      if (drag.button.isConnected) drag.button.setPointerCapture(event.pointerId);
    }
    drag.ghost.style.transform = `translate3d(${event.clientX - drag.offsetX}px,${event.clientY - drag.offsetY}px,0)`;
    const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest('[data-slot]');
    const target = slot && drag.board.root.contains(slot) ? slot : null;
    if (target === drag.target) return;
    drag.target?.classList.remove('is-target');
    drag.target = target;
    drag.target?.classList.add('is-target');
  });
  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const { board, card, ghost, target } = drag;
    drag = null;
    if (!ghost) return;
    ghost.remove();
    target?.classList.remove('is-target');
    ignoreClick = performance.now() + 120;
    if (event.type !== 'pointerup') return;
    if (target) {
      placeCard(board, card, Number(target.dataset.slot));
    } else if (document.elementFromPoint(event.clientX, event.clientY)?.closest('.ind-tray') === $('.ind-tray', board.root)) {
      const previousSlot = board.slots.indexOf(card);
      if (previousSlot !== -1) board.slots[previousSlot] = null;
      board.selected = null;
      board.inspected = card;
      renderBoard(board, `[data-card="${card}"]`);
    }
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  window.addEventListener('lostpointercapture', endDrag);

  let activeRecord = sources[0].id;
  const tagTypes = ['legal', 'organizing'];
  const tags = Object.fromEntries(sources.map(source => [source.id, new Set()]));
  const shelf = $('#record-shelf');
  const recordPicture = $('#record-picture');
  const recordView = $('#record-view');
  const evidenceIndex = $('#evidence-index');
  const announcement = $('#record-announcement');
  function renderDesk() {
    const source = sources.find(record => record.id === activeRecord);
    shelf.setAttribute('aria-label', L(words.shelf));
    shelf.innerHTML = sources.map(record => `<button type="button" data-source="${record.id}" aria-pressed="${source === record}">
      ${L(record.tab)}</button>`).join('');
    recordPicture.innerHTML = `
      ${source.scan
        ? `<a class="ind-record-image" href="${source.url}" target="_blank" rel="noopener">
            <img src="${asset + source.id}.png" alt="${L(source.poster)}" loading="lazy">
            <strong>${L(source.date)}</strong></a>`
        : `<div class="ind-record-poster"><strong>${L(source.date)}</strong><span>${L(source.poster)}</span></div>`}`;
    recordView.innerHTML = `
        <p class="ind-kicker">${L(source.credit)}</p>
        <h3>${L(source.title)}</h3>
        <p class="ind-record-summary">${L(source.summary)}</p>
        <p>${L(source.insight)}</p>
        <div class="ind-record-links">
          <a href="${source.url}" target="_blank" rel="noopener">${L(source.link)}</a>
          ${source.scan ? `<a href="https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/" target="_blank" rel="noopener">${L(words.license)}</a>` : ''}
        </div>
        <div class="ind-tags" role="group" aria-label="${L(words.tag)}">
          ${tagTypes.map(tag => `<button type="button" class="ind-tool" data-tag="${tag}" aria-pressed="${tags[source.id].has(tag)}">
            <span aria-hidden="true">${tags[source.id].has(tag) ? '✓' : '+'}</span>${L(words[tag])}</button>`).join('')}
        </div>`;
    renderIndex();
  }
  function renderIndex() {
    evidenceIndex.innerHTML = tagTypes.map(tag => {
      const clipped = sources.filter(source => tags[source.id].has(tag));
      return `<article><strong>${L(words[tag])}</strong>
        ${clipped.length ? `<ul class="ind-index-items">${clipped.map(source => `<li><button type="button" class="ind-tool" data-source="${source.id}">${L(source.tab)}</button><p>${L(source.summary)}</p></li>`).join('')}</ul>`
          : `<p>${L(words.empty)}</p>`}</article>`;
    }).join('');
  }
  $('#records').addEventListener('click', event => {
    const sourceButton = event.target.closest('[data-source]');
    if (sourceButton) {
      const onShelf = shelf.contains(sourceButton);
      activeRecord = sourceButton.dataset.source;
      renderDesk();
      $(`[data-source="${activeRecord}"]`, shelf).focus({ preventScroll: onShelf });
      announcement.textContent = L(sources.find(source => source.id === activeRecord).title);
    }
    const tagButton = event.target.closest('[data-tag]');
    if (tagButton) {
      const tag = tagButton.dataset.tag;
      const selected = tags[activeRecord];
      if (selected.has(tag)) selected.delete(tag);
      else selected.add(tag);
      tagButton.setAttribute('aria-pressed', selected.has(tag));
      tagButton.firstElementChild.textContent = selected.has(tag) ? '✓' : '+';
      renderIndex();
    }
  });

  $$('.ind-zoom').forEach(controls => {
    const input = $('input', controls);
    const img = $('#' + input.getAttribute('aria-controls') + ' img');
    function zoom() {
      img.style.setProperty('--ind-zoom', Number(input.value) / 100);
      $('output', controls).textContent = input.value + '%';
      input.setAttribute('aria-valuetext', input.value + '%');
    }
    input.addEventListener('input', zoom);
    zoom();
  });

  const zoomValues = [100, 125, 150, 175, 200].map(n => t(n + '%', n + '%'));
  const mapCredit = t($('.ind-map-credit').textContent, $('.ind-map-credit').dataset.zh);
  const captionText = (heading, note) => t(
    `${heading.en} ${note.en} ${mapCredit.en}`,
    `${heading.zh} ${note.zh} ${mapCredit.zh}`
  );
  const generatedText = [
    ...Object.values(words),
    motionOff, motionReplay, ...zoomValues,
    ...Object.values(countries).flatMap(country => [
      country.name, country.region, country.mapDate, country.mapNote, country.linkTitle, country.linkNote,
      captionText(country.mapDate, country.mapNote), captionText(country.linkTitle, country.linkNote),
      ...country.events.flatMap(event => [
        event.date, event.title, event.note, t(`${event.date.en} · ${event.title.en}`, `${event.date.zh} · ${event.title.zh}`)
      ])
    ]),
    ...sources.flatMap(source => [source.title, source.tab, source.credit, source.date, source.poster, source.summary, source.insight, source.link])
  ];
  Lab.readAll(() => pairRows([...staticText, ...generatedText]));
  const quizPool = quiz.flatMap(({ q, options, answer, explain }) => [
    q, ...options, explain, t(UI.wrong.en + options[answer].en, UI.wrong.zh + options[answer].zh)
  ]);
  const quizControls = [UI.right, UI.nextQ, UI.again];
  for (let i = 0; i <= quiz.length; i++) {
    if (i < quiz.length) quizControls.push(t(
      UI.q.en.replace('{n}', i + 1).replace('{t}', quiz.length),
      UI.q.zh.replace('{n}', i + 1).replace('{t}', quiz.length)
    ));
    quizControls.push(t(
      UI.done.en.replace('{s}', i).replace('{t}', quiz.length),
      UI.done.zh.replace('{s}', i).replace('{t}', quiz.length)
    ));
  }
  Lab.readAll(() => pairRows(quizControls));
  Lab.registerPool(pairRows(quizPool));
  const quizHost = $('#quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const question = $('.qtext', quizHost);
  const nextQuestion = $('.qnext', quizHost);
  question.tabIndex = -1;
  $('.feedback', quizHost).setAttribute('role', 'status');
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt') && event.detail === 0) nextQuestion.focus({ preventScroll: true });
    if (event.target === nextQuestion) question.focus({ preventScroll: true });
  });
  Lab.onLang(() => {
    const footerStandard = $('.lab-footer > p');
    if (footerStandard) {
      footerStandard.textContent = L(t('Textbook unit', '对应教材')) + ' · ' + L(words.creditLine);
    }
    const voice = $('.lab-voice');
    const theme = $('.lab-theme');
    for (const [button, label] of [[voice, words.voice], [theme, UI.theme]]) {
      if (!button) continue;
      button.setAttribute('aria-label', L(label));
      button.title = L(label);
    }
    $('meta[name="description"]').content = L(words.description);
    renderMap();
    syncMotion();
    renderTime(true);
    Object.values(boards).forEach(board => renderBoard(board));
    renderDesk();
    announcement.textContent = '';
  });
})();
