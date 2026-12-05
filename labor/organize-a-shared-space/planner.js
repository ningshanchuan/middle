(() => {
  'use strict';
  const { copy, supplies, cardPools, questions } = SharedSpaceLesson;
  const { $, $$, L, fmt } = Lab;
  const columns = 'ABCDEF';
  const width = columns.length;
  const size = width * 5;
  const budget = 55;
  const costs = { low: 18, tall: 10, bin: 3 };
  const position = coordinate => columns.indexOf(coordinate[0]) + (Number(coordinate[1]) - 1) * width;
  const coordinate = i => columns[i % width] + (1 + Math.floor(i / width));
  const landmarks = { door: position('A3'), work: position('D3'), exit: position('F3') };
  const landmarkAt = new Map(Object.entries(landmarks).map(([name, i]) => [i, name]));
  const furniture = new Set(['D1', 'D2', 'D4', 'D5', 'F2', 'F4'].map(position));

  const original = Array.from({ length: size }, () => ({ kind: 'floor' }));
  [
    ['A1', 'tall', 'markers'],
    ['C1', 'tall', 'puzzles'],
    ['E3', 'tall', null],
    ['C5', 'low', 'paper']
  ].forEach(([square, kind, group]) => {
    original[position(square)] = { kind, group, labeled: false };
  });

  let layout = original.slice();
  let tool = 'inspect';
  let cursor = landmarks.door;
  let message = copy.start;
  let badMessage = false;
  let comparison = null;
  let selectedCard = 3;
  let scoreHint = copy.wait;
  let inspected = null;
  let tests = drawCards();

  const grid = $('#room-grid');
  const toolset = $('#room-tools');
  const resultBox = $('#room-cards');
  const score = $('#room-score');
  const notice = $('#room-message');
  const viewRoute = $('#room-view-route');
  const quiz = $('#room-quiz');

  const neighbors = Array.from({ length: size }, (_, i) => [
    i % width > 0 ? i - 1 : -1,
    i % width < width - 1 ? i + 1 : -1,
    i - width,
    i + width
  ].filter(next => next >= 0 && next < size));

  function drawCards(previous) {
    const next = cardPools.map(pool => Lab.shuffle(pool)[0]);
    if (previous && next.every((card, i) => card === previous[i])) {
      next[0] = cardPools[0].find(card => card !== previous[0]);
    }
    return next;
  }

  const shelf = tile => tile.kind === 'tall' || tile.kind === 'low';
  const price = plan => plan.reduce((sum, tile) => sum + (costs[tile.kind] || 0) + (tile.labeled ? costs.bin : 0), 0);
  const passable = (plan, i) => !furniture.has(i) && !shelf(plan[i]);

  function search(start, allows) {
    const queue = [start];
    const parent = new Map([[start, null]]);
    for (const i of queue) {
      for (const next of neighbors[i]) {
        if (parent.has(next) || !allows(next)) continue;
        parent.set(next, i);
        queue.push(next);
      }
    }
    return { queue, parent };
  }

  function trace(parent, i) {
    const route = [];
    for (let current = i; current !== null; current = parent.get(current)) route.push(current);
    return route.reverse();
  }

  function runCard(plan, card) {
    const start = landmarks[card.start];
    const { queue, parent } = search(start, i => passable(plan, i));
    if (!card.group) {
      if (!parent.has(landmarks.exit)) return { issue: copy.blocked };
      return { route: trace(parent, landmarks.exit), target: landmarks.exit };
    }
    const target = plan.findIndex(tile => tile.group === card.group);
    if (target < 0) return { issue: copy.noBin };
    const stop = queue.find(i => neighbors[target].includes(i));
    if (stop == null) return { issue: copy.blocked, target };
    const route = trace(parent, stop);
    if (card.seated && plan[target].kind === 'tall') return { issue: copy.farReach, route, target };
    const time = (route.length - 1) * 2 + (plan[target].labeled ? 2 : 10);
    return { route, target, time };
  }

  function report(text, error = false) {
    message = text;
    badMessage = error;
    renderMessage();
  }

  function renderMessage() {
    notice.textContent = L(message);
    notice.dataset.error = String(badMessage);
  }

  function cellPhrases(i) {
    if (landmarkAt.has(i)) return [L(copy[landmarkAt.get(i)])];
    if (furniture.has(i)) return [L(copy.desk)];
    const tile = layout[i];
    if (!shelf(tile)) return [L(tile.kind === 'aisle' ? copy.path : copy.floor)];
    const kind = L(copy.tools[tile.kind]);
    if (!tile.group) return [kind, L(copy.emptyShelf)];
    return [kind, L(supplies[tile.group]), L(tile.labeled ? copy.labeled : copy.unlabeled)];
  }

  function inspection(i) {
    return cellPhrases(i).join(Lab.lang === 'zh' ? '，' : ', ');
  }

  function setCursor(i, moveFocus = false) {
    cells[cursor].tabIndex = -1;
    cursor = i;
    cells[cursor].tabIndex = 0;
    if (moveFocus) cells[cursor].focus();
  }

  function applyTool(i) {
    setCursor(i);
    const tile = layout[i];
    if (tool === 'inspect') return report(inspection(i));
    if (landmarkAt.has(i) || furniture.has(i)) return report(copy.fixed, true);
    const next = layout.slice();
    let feedback;
    if (tool === 'clear') {
      if (tile.kind === 'floor') return report(copy.noChange);
      next[i] = { kind: 'floor' };
      feedback = tile.group ? copy.clearedBin : copy.cleared;
    } else if (tool === 'aisle') {
      if (shelf(tile)) return report(copy.noAisle, true);
      if (tile.kind === 'aisle') return report(copy.noChange);
      next[i] = { kind: 'aisle' };
      feedback = copy.aisleSet;
    } else if (tool === 'low' || tool === 'tall') {
      if (tile.kind === 'aisle') return report(copy.noSpace, true);
      if (tile.kind === tool) return report(copy.noChange);
      next[i] = { ...tile, kind: tool };
      feedback = shelf(tile) ? copy.shelfChanged : copy.shelfPlaced;
    } else {
      if (!shelf(tile)) return report(copy.noShelf, true);
      if (tile.group === tool && tile.labeled) return report(copy.noChange);
      const old = next.findIndex(cell => cell.group === tool);
      if (old >= 0) next[old] = { kind: next[old].kind };
      next[i] = { ...tile, group: tool, labeled: true };
      feedback = tile.group && tile.group !== tool ? copy.binReplaced : copy.binSet;
    }

    if (price(next) > budget) return report(copy.tooCostly, true);
    layout = next;
    comparison = null;
    scoreHint = copy.stale;
    inspected = null;
    renderPlan();
    renderResults();
    report(feedback);
  }

  const axis = name => {
    const el = document.createElement('span');
    el.className = 'room-axis';
    el.textContent = name;
    el.setAttribute('aria-hidden', 'true');
    grid.append(el);
  };

  axis('');
  Array.from(columns).forEach(axis);
  const cells = layout.map((_, i) => {
    if (i % width === 0) axis(String(1 + Math.floor(i / width)));
    const el = document.createElement('button');
    el.type = 'button';
    el.className = 'room-cell';
    el.dataset.square = coordinate(i);
    el.tabIndex = i === cursor ? 0 : -1;
    el.addEventListener('focus', () => setCursor(i));
    el.addEventListener('click', () => {
      inspected = tool === 'inspect' ? i : null;
      applyTool(i);
    });
    el.addEventListener('keydown', event => {
      const directions = {
        ArrowLeft: i % width > 0 ? i - 1 : i,
        ArrowRight: i % width < width - 1 ? i + 1 : i,
        ArrowUp: Math.max(i - width, i % width),
        ArrowDown: Math.min(i + width, size - width + i % width)
      };
      if (!Object.hasOwn(directions, event.key)) return;
      event.preventDefault();
      setCursor(directions[event.key], true);
    });
    grid.append(el);
    return el;
  });

  const toolButtons = Object.keys(copy.tools).map(key => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'room-tool';
    button.dataset.tool = key;
    const title = document.createElement('span');
    const cost = document.createElement('small');
    const value = costs[key] || (Object.hasOwn(supplies, key) ? costs.bin : 0);
    button.append(title, cost);
    toolset.append(button);
    button.addEventListener('click', () => {
      tool = key;
      inspected = null;
      renderTools();
      report(selectionMessage(key));
    });
    return { key, value, button, title, cost };
  });

  function selectionMessage(key) {
    return {
      en: copy.selected.en.replace('{tool}', copy.tools[key].en),
      zh: copy.selected.zh.replace('{tool}', copy.tools[key].zh)
    };
  }

  function renderTools() {
    for (const { key, value, button, title, cost } of toolButtons) {
      title.textContent = L(copy.tools[key]);
      cost.textContent = value ? (Lab.lang === 'zh' ? value + ' 美元' : '$' + value) : '';
      button.setAttribute('aria-pressed', String(key === tool));
    }
  }

  function renderPlan() {
    $('#room-budget').textContent = fmt(copy.used, { cost: price(layout) });
    const active = comparison?.after[selectedCard];
    const route = new Set(active?.route);
    cells.forEach((el, i) => {
      const tile = layout[i];
      const fixed = landmarkAt.get(i);
      const hasRoute = route.has(i);
      el.dataset.kind = fixed ? 'landmark' : furniture.has(i) ? 'desk' : tile.kind;
      el.dataset.trace = String(hasRoute);
      el.dataset.goal = String(active?.target === i);
      el.replaceChildren();
      const bits = cellPhrases(i);
      if (fixed) {
        const marker = document.createElement('span');
        marker.className = 'room-marker';
        marker.textContent = L(fixed === 'work' ? copy.workTile : copy[fixed]);
        el.append(marker);
      } else if (shelf(tile)) {
        const graphic = document.createElement('span');
        graphic.className = 'room-shelf';
        graphic.setAttribute('aria-hidden', 'true');
        el.append(graphic);
        if (tile.labeled) {
          const label = document.createElement('span');
          label.className = 'room-bin';
          label.textContent = L(supplies[tile.group]);
          el.append(label);
        }
      }
      if (hasRoute) bits.push(L(copy.onRoute));
      if (active?.target === i) bits.push(L(copy.target));
      el.setAttribute('aria-label', [coordinate(i), ...bits].join(Lab.lang === 'zh' ? '，' : ', '));
    });
  }

  const cards = cardPools.map((_, i) => {
    const article = document.createElement('article');
    article.className = 'room-test-card';
    article.innerHTML = '<button type="button" class="room-card-choice"></button><p></p><dl><dt></dt><dd></dd><dt></dt><dd></dd></dl>';
    const choice = $('button', article);
    choice.dataset.card = String(i);
    choice.addEventListener('click', () => {
      selectedCard = i;
      inspected = null;
      renderPlan();
      renderResults();
      const result = comparison?.after[i];
      report(!result ? scoreHint : result.route ? copy.mapReady : copy.mapNoRoute);
    });
    resultBox.append(article);
    return { choice, scenario: $('p', article), labels: $$('dt', article), values: $$('dd', article) };
  });

  function outcome(result) {
    if (!result) return L(copy.wait);
    if (result.issue) return L(result.issue);
    return result.time == null ? fmt(copy.walk, { n: result.route.length - 1 }) : fmt(copy.seconds, { n: result.time });
  }

  function renderResults() {
    if (comparison) {
      const ready = comparison.after.filter(result => !result.issue).length;
      const labels = Object.keys(supplies).every(group => layout.some(tile => tile.group === group && tile.labeled));
      const { parent } = search(landmarks.door, i => landmarkAt.has(i) || layout[i].kind === 'aisle');
      const aisle = parent.has(landmarks.work) && parent.has(landmarks.exit);
      const goals = ready === cards.length && labels && aisle
        ? [copy.full]
        : [ready < cards.length && copy.completeTasks, !labels && copy.labelGoal, !aisle && copy.aisleGoal].filter(Boolean);
      const sentences = [fmt(copy.passed, { n: ready }), ...goals.map(L)];
      score.replaceChildren(...sentences.flatMap((text, i) => {
        const part = document.createElement('span');
        part.textContent = text;
        return i ? [' ', part] : [part];
      }));
    } else {
      score.textContent = L(scoreHint);
    }

    viewRoute.hidden = !comparison?.after[selectedCard].route;
    cards.forEach(({ choice, scenario, labels, values }, i) => {
      choice.textContent = L(tests[i].title);
      choice.setAttribute('aria-pressed', String(i === selectedCard));
      scenario.textContent = L(tests[i].scenario);
      const originalResult = comparison?.before[i] || runCard(original, tests[i]);
      labels[0].textContent = L(copy.original);
      labels[1].textContent = L(copy.revised);
      [originalResult, comparison?.after[i]].forEach((result, j) => {
        values[j].textContent = outcome(result);
        values[j].dataset.outcome = !result ? '' : result.issue ? 'blocked' : 'open';
      });
    });
  }

  $('#room-test').addEventListener('click', () => {
    comparison = { before: tests.map(card => runCard(original, card)), after: tests.map(card => runCard(layout, card)) };
    inspected = null;
    renderPlan();
    renderResults();
    report(copy.testRun);
    $('#room-tests-title').focus();
  });
  $('#room-reset').addEventListener('click', () => {
    layout = original.slice();
    comparison = null;
    scoreHint = copy.wait;
    tool = 'inspect';
    inspected = null;
    selectedCard = 3;
    setCursor(landmarks.door);
    renderTools();
    renderPlan();
    renderResults();
    report(copy.restored);
  });
  $('#room-new-tests').addEventListener('click', () => {
    tests = drawCards(tests);
    comparison = null;
    scoreHint = copy.newCards;
    inspected = null;
    renderPlan();
    renderResults();
    report(copy.newCards);
  });
  viewRoute.addEventListener('click', () => {
    inspected = null;
    setCursor(landmarks[tests[selectedCard].start], true);
    report(copy.mapShown);
  });

  Lab.quiz(quiz, questions, { count: 6, pool: questions });
  const questionText = $('.qtext', quiz);
  questionText.tabIndex = -1;
  questionText.setAttribute('role', 'heading');
  questionText.setAttribute('aria-level', '3');
  $('.feedback', quiz).setAttribute('role', 'status');
  function markQuizFeedback() {
    const right = $('.opt.right', quiz);
    const wrong = $('.opt.wrong', quiz);
    $('.feedback', quiz).dataset.correct = right ? String(!wrong) : '';
  }
  quiz.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      markQuizFeedback();
      $('.qnext', quiz).focus();
    } else if (event.target.closest('.qnext')) {
      markQuizFeedback();
      questionText.focus();
    }
  });

  function plain(el) {
    const copy = el.cloneNode(true);
    copy.querySelectorAll('rt,rp,[aria-hidden="true"]').forEach(node => node.remove());
    return copy.textContent.trim();
  }

  let narration = 0;
  const readingNotes = [];

  function reader(id, getLines) {
    const button = $(id);
    const note = document.createElement('p');
    note.className = 'room-reading';
    note.setAttribute('role', 'status');
    button.parentElement.after(note);
    readingNotes.push(note);

    button.addEventListener('click', () => {
      const run = ++narration;
      readingNotes.forEach(item => { item.textContent = ''; });
      if (!window.speechSynthesis && !Lab.recordings().buckets.some(bucket => bucket.keys[Lab.lang]?.size)) {
        note.textContent = L(copy.speechFailed);
        return;
      }
      Lab.unhalt();
      const lines = getLines().filter(Boolean);
      let index = 0;
      function next(ok) {
        if (run !== narration) return;
        if (ok === false) {
          queueMicrotask(() => {
            if (run === narration && !Lab.speechHalted() && !Lab.speaking()) {
              note.textContent = L(copy.speechFailed);
            }
          });
        } else if (index < lines.length) {
          Lab.speak(lines[index++], { onend: next });
        }
      }
      next(true);
    });
  }

  function quizLines() {
    const counter = $('.qtext small', quiz);
    const question = $('.qtext', quiz);
    return [
      counter && plain(counter),
      counter ? plain(question).slice(plain(counter).length).trim() : plain(question),
      ...$$('.opt, .feedback, .explain', quiz).map(plain)
    ].filter(Boolean);
  }

  function resultLines() {
    return [
      ...(score.children.length ? Array.from(score.children, plain) : [plain(score)]),
      ...cards.flatMap(({ choice, scenario, labels, values }) =>
        [choice, scenario, labels[0], values[0], labels[1], values[1]].map(plain))
    ];
  }

  reader('#room-map-speak', () => [coordinate(cursor), ...cellPhrases(cursor), notice.textContent]);
  reader('#room-results-speak', resultLines);
  reader('#room-quiz-speak', quizLines);

  // A direct preview still needs a breadcrumb and useful links while the hub lists this lesson as coming soon.
  const footer = $('.lab-footer');
  const topic = Lab.topic || Lab.subject?.all.find(item => item.id === document.body.dataset.topic);
  if (topic?.soon && window.LAB_AUDIO_SOURCES && Lab.lessonId) {
    // The draft has no lesson recordings yet. Load the shared clips and use browser speech for the draft.
    const id = Lab.lessonId;
    try {
      Lab.lessonId = '';
      Lab.recordings();
    } finally {
      Lab.lessonId = id;
    }
  }

  if (topic && !Lab.topic) {
    Lab.topic = topic;
    const trail = document.createElement('span');
    const name = document.createElement('span');
    trail.className = 't';
    name.dataset.zh = topic.zh;
    name.textContent = topic.en;
    trail.append('/ ', name);
    $('.lab-nav .crumb').append(trail);
    Lab.translate(trail);
  }

  if (!$('a.next', footer)) {
    const neighbors = document.createElement('div');
    neighbors.className = 'pn';
    for (const [id, direction, label] of [['cook-a-meal', 'prev', Lab.UI.prev], ['plan-a-crop', 'next', Lab.UI.next]]) {
      const item = Lab.subject.all.find(entry => entry.id === id);
      const link = document.createElement('a');
      const small = document.createElement('small');
      const name = document.createElement('b');
      link.className = 'card ' + direction;
      link.href = id + '.html';
      link.dataset.labLink = '';
      small.dataset.zh = label.zh;
      small.textContent = label.en;
      name.dataset.zh = item.zh;
      name.textContent = item.en;
      link.append(small, name);
      neighbors.append(link);
    }
    $('p', footer).before(neighbors);
    Lab.translate(footer);
  }

  Lab.onLang(() => {
    narration++;
    readingNotes.forEach(note => { note.textContent = ''; });
    if (topic) document.title = L(topic) + ' · ' + L(Lab.UI.home);
    renderTools();
    renderPlan();
    renderResults();
    if (inspected !== null) report(inspection(inspected));
    else renderMessage();
    markQuizFeedback();
    $$('img[data-alt-zh]').forEach(img => {
      img.dataset.altEn ??= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    });
    for (const [selector, label] of [['.lab-voice', copy.navVoice], ['.lab-theme', copy.navTheme]]) {
      const button = $(selector);
      button.title = L(label);
      button.setAttribute('aria-label', L(label));
    }
    $$('.lab-lang button').forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    });
    $('p', footer).textContent = L(copy.footer);
  });

  // The block reader covers prose. Register controls, short labels, current outputs and choices too.
  Lab.readAll(() => {
    const staticText = $$('.room-hero [data-zh], .room-hero a, main a, main [data-zh], main [data-zh-html], img[data-alt-zh], .lab-nav a, .lab-footer a small, .lab-footer a b, .lab-footer p')
      .map(el => el instanceof HTMLImageElement ? el.alt : plain(el));
    const current = [
      ...staticText, ...$$('.room-axis, .room-tool span, .room-tool small', $('#planner')).map(plain),
      ...cells.map(el => el.getAttribute('aria-label')),
      ...cellPhrases(cursor), plain($('#room-budget')), plain(notice), ...resultLines(), ...quizLines(),
      plain($('.qnext', quiz))
    ];
    return current.map(value => [value, Lab.lang]);
  });

  if (Lab.collectAll && Lab.registerPool) {
    const both = values => values.flatMap(value => [[value.en, 'en'], [value.zh, 'zh']]);
    const inspections = ['low', 'tall'].flatMap(kind => [
      [copy.tools[kind], copy.emptyShelf],
      ...Object.values(supplies).flatMap(supply => [
        [copy.tools[kind], supply, copy.labeled],
        [copy.tools[kind], supply, copy.unlabeled]
      ])
    ]).map(parts => ({ en: parts.map(p => p.en).join(', '), zh: parts.map(p => p.zh).join('，') }));
    const messages = Object.values(copy).filter(value => value.en && !value.en.includes('{'));
    const variants = (template, key, range) => range.map(value => ({
      en: template.en.replace('{' + key + '}', value),
      zh: template.zh.replace('{' + key + '}', value)
    }));
    const range = (length, step = 1) => Array.from({ length }, (_, i) => i * step);
    const pool = [
      ...messages, ...inspections, ...Object.values(supplies), ...Object.values(copy.tools),
      ...Object.keys(copy.tools).map(selectionMessage),
      ...cardPools.flatMap(entries => entries.flatMap(card => [card.title, card.scenario])),
      ...variants(copy.used, 'cost', range(budget + 1)),
      ...variants(copy.seconds, 'n', range(size + 5, 2)),
      ...variants(copy.walk, 'n', range(size)),
      ...variants(copy.passed, 'n', range(5)),
      ...variants(Lab.UI.q, 'n', range(6).map(n => n + 1)).map(value => ({
        en: value.en.replace('{t}', 6), zh: value.zh.replace('{t}', 6)
      })),
      ...range(7).map(n => ({
        en: Lab.UI.done.en.replace('{s}', n).replace('{t}', 6),
        zh: Lab.UI.done.zh.replace('{s}', n).replace('{t}', 6)
      })),
      Lab.UI.right, Lab.UI.again, Lab.UI.nextQ,
      ...questions.flatMap(q => [q.q, ...q.options, q.explain, {
        en: Lab.UI.wrong.en + q.options[q.answer].en,
        zh: Lab.UI.wrong.zh + q.options[q.answer].zh
      }])
    ];
    Lab.registerPool(both(pool));
  }
})();
