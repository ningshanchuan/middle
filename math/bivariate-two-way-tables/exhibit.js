(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const pageTitle = pair('Penguin Proportions with Three Denominators', '用三种分母计算企鹅的占比');
  const species = [pair('Adélie', '阿德利企鹅'), pair('Chinstrap', '帽带企鹅'), pair('Gentoo', '巴布亚企鹅')];
  const islands = [pair('Biscoe', '比斯科岛'), pair('Dream', '梦之岛'), pair('Torgersen', '托格森岛')];
  // Palmer Penguins, CC0. Counts include every record, even those without a body measurement.
  const counts = [[44, 56, 52], [0, 68, 0], [124, 0, 0]];
  const sum = values => values.reduce((total, value) => total + value, 0);
  const rows = counts.map(sum);
  const columns = islands.map((_, col) => sum(counts.map(row => row[col])));
  const grand = sum(rows);
  const biggestIsland = Math.max(...columns);
  const state = { row: 2, col: 0, scope: 'all', chart: 'count' };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const table = $('#penguin-table');
  const tableHost = $('#table-host');
  const bracket = $('#ice-bracket');
  const handle = $('#move-bracket');
  const replay = $('#replay');
  const scopeButtons = $$('[data-scope]');
  const chartButtons = $$('[data-chart]');
  const lensButtons = $$('[data-example]');
  const labels = {
    species: pair('Species', '物种'),
    island: pair('Island', '岛屿'),
    total: pair('Total', '合计'),
    all: pair('All recorded penguins', '全部企鹅记录'),
    undefined: pair('Undefined', '无定义')
  };
  const examples = {
    all: {
      total: grand,
      formula: '124 / 344 ≈ 36.0%',
      spoken: pair('124 out of 344 is about 36 percent.', '344 分之 124，约等于百分之 36。'),
      note: pair('The whole table has 344 records. Biscoe’s 124 Gentoo penguins are part of that total.', '全表共有 344 条记录。其中 124 条是比斯科岛的巴布亚企鹅。')
    },
    row: {
      total: rows[2],
      formula: '124 / 124 = 100%',
      spoken: pair('124 out of 124 is 100 percent.', '124 分之 124，等于百分之 100。'),
      note: pair('The Gentoo row has 124 records. Every one comes from Biscoe.', '巴布亚企鹅这一行共有 124 条记录。每一条都来自比斯科岛。')
    },
    col: {
      total: columns[0],
      formula: '124 / 168 ≈ 73.8%',
      spoken: pair('124 out of 168 is about 73.8 percent.', '168 分之 124，约等于百分之 73.8。'),
      note: pair('Biscoe’s column has 168 records. It contains 124 Gentoo penguins and 44 Adélie penguins.', '比斯科岛这一列共有 168 条记录。其中巴布亚企鹅有 124 只，阿德利企鹅有 44 只。')
    }
  };
  let exampleScope = 'all';

  const bird = '<i class="bird"></i>';
  const markTotal = (kind, index, count) =>
    `<button type="button" data-kind="${kind}" data-index="${index}" aria-pressed="false"><span data-noread>${count}</span></button>`;

  table.innerHTML = `
    <colgroup><col><col><col><col><col></colgroup>
    <thead><tr>
      <th><span id="axis-species"></span> <span aria-hidden="true">↓</span><br><span id="axis-island"></span> <span aria-hidden="true">→</span></th>
      ${islands.map((_, col) => `<th scope="col"><button type="button" data-kind="col" data-index="${col}" aria-pressed="false"></button></th>`).join('')}
      <th scope="col" class="table-total"></th>
    </tr></thead>
    <tbody>${counts.map((row, r) => `<tr>
      <th scope="row"><button type="button" data-kind="row" data-index="${r}" aria-pressed="false"></button></th>
      ${row.map((n, c) => `<td><button type="button" data-kind="cell" data-row="${r}" data-col="${c}" aria-pressed="false">
        <span class="cell-count" data-noread>${n}</span><span class="bird-pack" aria-hidden="true">${bird.repeat(n)}</span>
      </button></td>`).join('')}
      <td class="edge">${markTotal('row', r, rows[r])}</td>
    </tr>`).join('')}</tbody>
    <tfoot><tr>
      <th scope="row" class="table-total"></th>
      ${columns.map((n, col) => `<td>${markTotal('col', col, n)}</td>`).join('')}
      <td>${markTotal('all', 0, grand)}</td>
    </tr></tfoot>`;

  const cells = counts.map((row, r) => row.map((_, c) => table.querySelector(`[data-row="${r}"][data-col="${c}"]`)));
  const allCells = cells.flat();
  const marginControls = $$('button:not([data-kind="cell"])', table);
  const tray = $('#arrival-tray');
  const flights = $('#flight-layer');
  const livingCells = allCells.filter(button => counts[button.dataset.row][button.dataset.col] > 0);
  tray.innerHTML = livingCells.map((_, index) => `<i class="arrival-stub" style="--tilt:${index % 2 ? 9 : -9}deg"></i>`).join('');
  const stubs = $$('.arrival-stub', tray);
  let animations = [];

  function stopSort() {
    for (const animation of animations) animation.cancel();
    animations = [];
    flights.replaceChildren();
    tableHost.classList.remove('is-sorting');
    for (const cell of livingCells) cell.classList.remove('arrived');
  }

  function animateSort() {
    stopSort();
    if (reducedMotion.matches || !Element.prototype.animate) return;
    tableHost.classList.add('is-sorting');
    const origin = flights.getBoundingClientRect();
    // Read the tray and cells before inserting tickets to avoid interleaving layout reads and writes.
    const routes = livingCells.map((cell, index) => {
      const start = stubs[index].getBoundingClientRect();
      const targets = $$('.bird', cell).slice(0, 3);
      return { cell, start, ends: targets.map(target => target.getBoundingClientRect()) };
    });
    routes.forEach(({ cell, start, ends }, index) => {
      ends.forEach((end, ticketIndex) => {
        const x = start.left - origin.left + ticketIndex * 4;
        const y = start.top - origin.top;
        const dx = end.left - origin.left - x - 8;
        const dy = end.top - origin.top - y - 7;
        const ticket = document.createElement('span');
        ticket.className = 'flight-ticket';
        ticket.innerHTML = bird;
        ticket.style.left = `${x}px`;
        ticket.style.top = `${y}px`;
        flights.append(ticket);
        const animation = ticket.animate([
          { transform: 'translate(0, 0) rotate(-14deg) scale(.75)', opacity: 0 },
          { transform: `translate(${dx * .38}px, ${dy * .18}px) rotate(9deg)`, opacity: 1, offset: .36 },
          { transform: `translate(${dx}px, ${dy}px) rotate(0) scale(.27)`, opacity: .8 }
        ], { duration: 650, delay: index * 64 + ticketIndex * 97, fill: 'both', easing: 'cubic-bezier(.23,.62,.3,1)' });
        animation.onfinish = () => {
          ticket.remove();
          cell.classList.add('arrived');
          if (index === routes.length - 1 && ticketIndex === ends.length - 1) stopSort();
        };
        animations.push(animation);
      });
    });
  }

  function syncMotion() {
    replay.hidden = reducedMotion.matches || !Element.prototype.animate;
    tray.hidden = replay.hidden;
    if (replay.hidden) stopSort();
  }

  function isInGroup(r, c, selection = state) {
    const { row, col, scope } = selection;
    return (scope === 'all' || scope === 'col' || r === row) &&
      (scope === 'all' || scope === 'row' || c === col);
  }

  function placeBracket(selection = state, preview = false) {
    const { row, col, scope } = selection;
    const top = scope === 'all' || scope === 'col' ? 0 : row;
    const bottom = scope === 'all' || scope === 'col' ? species.length - 1 : row;
    const left = scope === 'all' || scope === 'row' ? 0 : col;
    const right = scope === 'all' || scope === 'row' ? islands.length - 1 : col;
    const start = cells[top][left].getBoundingClientRect();
    const end = cells[bottom][right].getBoundingClientRect();
    const container = tableHost.getBoundingClientRect();
    bracket.style.transform = `translate(${start.left - container.left - 2}px, ${start.top - container.top - 2}px)`;
    bracket.style.width = `${end.right - start.left + 4}px`;
    bracket.style.height = `${end.bottom - start.top + 4}px`;
    bracket.classList.add('placed');
    bracket.classList.toggle('preview', preview);
  }

  function percentage(part, whole) {
    const value = 100 * part / whole;
    return (Number.isInteger(value) ? value : value.toFixed(1)) + '%';
  }

  function reading(selection) {
    const { row, col, scope } = selection;
    const numerator = counts[row][col];
    const denominator = { all: grand, row: rows[row], col: columns[col], cell: numerator }[scope];
    const selected = `${L(species[row])} · ${L(islands[col])}`;
    const base = { all: L(labels.all), row: L(species[row]), col: L(islands[col]), cell: selected }[scope];
    return { numerator, denominator, selected, base, percent: denominator ? percentage(numerator, denominator) : L(labels.undefined) };
  }

  function renderSelection(selection = state, preview = false) {
    for (const button of allCells) {
      const r = +button.dataset.row;
      const c = +button.dataset.col;
      const active = r === selection.row && c === selection.col;
      const inside = isInGroup(r, c, selection);
      if (!preview) button.setAttribute('aria-pressed', String(active));
      button.classList.toggle('selected-cell', active);
      button.classList.toggle('in-group', inside);
      button.classList.toggle('out-group', !inside);
    }
    for (const button of marginControls) {
      const { kind, index } = button.dataset;
      const active = kind === state.scope && (kind === 'all' || +index === state[kind]);
      button.setAttribute('aria-pressed', String(active));
    }
    for (const button of scopeButtons) button.setAttribute('aria-pressed', String(button.dataset.scope === state.scope));

    const { numerator, denominator, selected, base, percent } = reading(selection);
    const value = $('#fraction');
    // Math and group names change with the data. The shared crawler skips these live strings.
    value.innerHTML = denominator
      ? `<b>${numerator}</b><b>${denominator}</b><span>${percent}</span>`
      : `<span>${percent}</span>`;
    value.setAttribute('aria-label', Lab.lang === 'zh'
      ? `${denominator} 分之 ${numerator}，${percent}`
      : `${numerator} out of ${denominator}, ${percent}`);
    $('#selected-group').textContent = selected;
    $('#base-group').textContent = base;
    $('#empty-note').hidden = denominator !== 0;
    placeBracket(selection, preview);
  }

  function renderExample() {
    const { total, formula, spoken, note } = examples[exampleScope];
    $('#lens-whole').style.width = percentage(total, grand);
    $('.lens-map').style.setProperty('--lens-part-width', `${100 * rows[2] / grand}%`);
    const equation = $('#lens-equation');
    equation.textContent = formula;
    equation.dataset.readPara = JSON.stringify([L(spoken)]);
    equation.setAttribute('aria-label', L(spoken));
    $('#lens-text').textContent = L(note);
    lensButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.example === exampleScope)));
  }

  function renderLabels() {
    document.title = `${L(pageTitle)} · ${L(Lab.UI.home)}`;
    $$('main img[data-zh-alt]').forEach(image => {
      image.dataset.enAlt ??= image.alt;
      image.alt = Lab.lang === 'zh' ? image.dataset.zhAlt : image.dataset.enAlt;
    });
    $('#axis-species').textContent = L(labels.species);
    $('#axis-island').textContent = L(labels.island);
    $$('.table-total', table).forEach(el => { el.textContent = L(labels.total); });
    for (const button of allCells) {
      const r = +button.dataset.row;
      const c = +button.dataset.col;
      button.setAttribute('aria-label', `${L(species[r])} · ${L(islands[c])} · ${counts[r][c]}`);
    }
    for (const button of marginControls) {
      const { kind, index } = button.dataset;
      if (button.parentElement.matches('thead th, tbody th')) {
        button.textContent = L(kind === 'row' ? species[index] : islands[index]);
      } else {
        const group = kind === 'row' ? species[index] : kind === 'col' ? islands[index] : labels.all;
        button.setAttribute('aria-label', `${L(group)} · ${L(labels.total)} ${button.textContent}`);
      }
    }
    renderSelection();
    renderChart();
    renderExample();
    for (const [selector, text] of [
      ['.lab-voice', pair('Read-aloud voice', '朗读声音')],
      ['.lab-theme', Lab.UI.theme]
    ]) {
      const button = $(selector);
      if (button) {
        button.title = L(text);
        button.setAttribute('aria-label', L(text));
      }
    }
  }

  function selectionAt(button, dragging = false) {
    const { kind, index, row, col } = button.dataset;
    const next = { row: state.row, col: state.col, scope: state.scope };
    if (kind === 'cell') {
      next.row = +row;
      next.col = +col;
      if (dragging) next.scope = 'cell';
    } else {
      next.scope = kind;
      if (kind !== 'all') next[kind] = +index;
    }
    return next;
  }

  function choose(selection) {
    stopSort();
    Object.assign(state, selection);
    renderSelection();
  }

  table.addEventListener('click', event => {
    const button = event.target.closest('button[data-kind]');
    if (button) choose(selectionAt(button));
  });
  scopeButtons.forEach(button => {
    button.addEventListener('click', () => choose({ scope: button.dataset.scope }));
  });
  lensButtons.forEach(button => {
    button.addEventListener('click', () => {
      exampleScope = button.dataset.example;
      renderExample();
    });
  });

  let drag = null;
  let dragged = false;
  function dragTarget(event) {
    const button = document.elementFromPoint(event.clientX, event.clientY)?.closest('button[data-kind]');
    return button && table.contains(button) ? button : null;
  }
  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag) return;
    stopSort();
    dragged = false;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, target: null };
    handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener('pointermove', event => {
    if (event.pointerId !== drag?.id) return;
    drag.moved ||= Math.hypot(event.clientX - drag.x, event.clientY - drag.y) > 6;
    if (!drag.moved) return;
    const target = dragTarget(event);
    if (target === drag.target) return;
    drag.target = target;
    renderSelection(target ? selectionAt(target, true) : state, Boolean(target));
  });
  handle.addEventListener('pointerup', event => {
    if (event.pointerId !== drag?.id) return;
    dragged = drag.moved;
    const target = drag.moved && dragTarget(event);
    if (target) Object.assign(state, selectionAt(target, true));
    drag = null;
    renderSelection();
  });
  handle.addEventListener('lostpointercapture', () => {
    if (!drag) return;
    drag = null;
    renderSelection();
  });
  handle.addEventListener('click', event => {
    if (dragged && event.detail) return;
    scopeButtons.find(button => button.dataset.scope === state.scope).focus();
  });

  const chart = $('#island-chart');
  chart.innerHTML = islands.map(() => `<div class="comparison-row">
    <span class="comparison-name"></span>
    <div class="comparison-track" aria-hidden="true"><div class="comparison-fill"></div></div>
    <span class="comparison-value" data-noread></span>
  </div>`).join('');

  function renderChart() {
    chartButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.chart === state.chart)));
    const shares = state.chart === 'share';
    $$('.comparison-row', chart).forEach((row, index) => {
      const count = counts[0][index];
      const total = columns[index];
      $('.comparison-name', row).textContent = L(islands[index]);
      $('.comparison-value', row).textContent = shares ? percentage(count, total) : `${count} / ${total}`;
      row.style.setProperty('--domain', shares ? '100%' : percentage(total, biggestIsland));
      row.style.setProperty('--part', percentage(count, total));
    });
  }
  chartButtons.forEach(button => {
    button.addEventListener('click', () => { state.chart = button.dataset.chart; renderChart(); });
  });

  $('#listen-counts').addEventListener('click', () => {
    const note = $('#speech-note');
    note.hidden = Boolean(window.speechSynthesis);
    if (!note.hidden) return;
    const lang = Lab.lang;
    const { numerator, denominator, selected, base, percent } = reading(state);
    const text = Lab.lang === 'zh'
      ? `选中的格子：${selected}，${numerator} 条记录。选框圈出的组：${base}，${denominator} 条记录。${denominator ? `比例为百分之 ${percent.slice(0, -1)}。` : labels.undefined.zh}`
      : `Selected cell: ${selected}, ${numerator} records. Group inside the bracket: ${base}, ${denominator} records. ${denominator ? `The share is ${percent}.` : 'The proportion is undefined.'}`;
    Lab.speak(text, { onend: ok => { if (!ok && Lab.lang === lang && !Lab.speaking()) note.hidden = false; } });
  });

  const quiz = [
    {
      q: pair('Each penguin record has a species and an island. Which table cell holds an Adélie record from Dream?', '一条记录写着“阿德利企鹅、梦之岛”。它应放进哪个格子？'),
      options: [pair('Adélie row, Dream column', '阿德利企鹅行、梦之岛列'), pair('Adélie row, Biscoe column', '阿德利企鹅行、比斯科岛列'), pair('Chinstrap row, Dream column', '帽带企鹅行、梦之岛列')],
      answer: 0, explain: pair('A record goes where its species row and island column meet.', '一条记录放在它的物种行和岛屿列相交的位置。')
    },
    {
      q: pair('What does the joint count of 68 in the Chinstrap row and Dream column mean?', '帽带企鹅行与梦之岛列相交的格子里有个 68，它表示什么？'),
      options: [pair('68 recorded Chinstrap penguins on Dream', '梦之岛记录了 68 只帽带企鹅'), pair('68 recorded penguins in total on Dream', '梦之岛一共记录了 68 只企鹅'), pair('68% of Dream records are Chinstrap', '梦之岛的记录中，帽带企鹅占 68%')],
      answer: 0, explain: pair('The 68 counts records that match both labels. It is a count of birds.', '68 是同时符合“帽带企鹅”和“梦之岛”两个条件的记录条数。')
    },
    {
      q: pair('The Dream column has counts of 56, 68 and 0. What is its marginal total?', '梦之岛一列有 56、68 和 0 三个数。这一列的边际合计是多少？'),
      options: [pair('124 records', '124 条记录'), pair('68 records', '68 条记录'), pair('344 records', '344 条记录')],
      answer: 0, explain: pair('Add the three counts in the column: 56 + 68 + 0 = 124.', '把这一列的三个频数相加：56＋68＋0＝124。')
    },
    {
      q: pair('Of the 152 recorded Adélie penguins, 44 were on Biscoe. Which fraction gives that row proportion?', '152 条阿德利企鹅记录中，有 44 条来自比斯科岛。行内比例用哪个分数？'),
      options: [pair('44 out of 152', '152 分之 44'), pair('44 out of 168', '168 分之 44'), pair('44 out of 344', '344 分之 44')],
      answer: 0, explain: pair('“Of the recorded Adélie penguins” sets the denominator. That row total is 152.', '“在阿德利企鹅记录中”限定了分母组。阿德利企鹅一行的合计是 152。')
    },
    {
      q: pair('Of the 168 records on Biscoe, 44 were Adélie. Which fraction gives that column proportion?', '比斯科岛有 168 条记录，其中 44 条是阿德利企鹅。列内比例用哪个分数？'),
      options: [pair('44 out of 168', '168 分之 44'), pair('44 out of 152', '152 分之 44'), pair('168 out of 344', '344 分之 168')],
      answer: 0, explain: pair('The question starts with Biscoe. The 168 records in that column are the denominator.', '题目限定在比斯科岛，分母就是这一列的合计 168。')
    },
    {
      q: pair('Which question uses 44 as the numerator and the grand total as the denominator?', '哪个问题用 44 作分子，用全表总计作分母？'),
      options: [
        pair('Of all records, what share were Adélie on Biscoe?', '全部记录中，来自比斯科岛的阿德利企鹅占多少？'),
        pair('Of Biscoe records, what share were Adélie?', '比斯科岛的记录中，阿德利企鹅占多少？'),
        pair('Of Adélie records, what share were on Biscoe?', '阿德利企鹅的记录中，来自比斯科岛的占多少？')
      ],
      answer: 0, explain: pair('“Of all records” uses every penguin in the table. Its denominator is 344.', '“全部记录中”圈定整张表，分母是全表总计 344。')
    },
    {
      q: pair('Dream has 56 Adélie records out of 124. Torgersen has 52 out of 52. Which island has the larger Adélie share?', '梦之岛有 124 条记录，阿德利企鹅占 56 条。托格森岛的 52 条全是阿德利企鹅。哪座岛的阿德利企鹅占比更高？'),
      options: [pair('Torgersen, because 52 of 52 is 100%.', '托格森岛，因为 52 ÷ 52 ＝ 100%。'), pair('Dream, because 56 is larger than 52.', '梦之岛，因为 56 比 52 大。'), pair('They have the same share.', '两座岛的占比相同。')],
      answer: 0, explain: pair('On Dream the share is about 45.2%. Comparing shares uses both the part and its total.', '梦之岛的占比约为 45.2%。比较占比时，要同时看部分和对应的总数。')
    },
    {
      q: pair('What can we conclude from the zero in the Gentoo row and Dream column?', '巴布亚企鹅行和梦之岛列相交处是 0，可以得出什么结论？'),
      options: [
        pair('The dataset has no Gentoo records from Dream.', '这份数据没有梦之岛的巴布亚企鹅记录。'),
        pair('Gentoo penguins have never visited Dream.', '巴布亚企鹅从来没有去过梦之岛。'),
        pair('There are no Gentoo penguins anywhere outside Biscoe.', '比斯科岛之外没有巴布亚企鹅。')
      ],
      answer: 0, explain: pair('The table summarizes the penguins sampled at three islands over three years. A zero describes those records.', '这张表汇总了三个岛、三年间的企鹅样本。0 只说明这份记录中没有这一类。')
    }
  ];

  function installQuiz() {
    const host = $('#penguin-quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    const question = $('.qtext', host);
    const next = $('.qnext', host);
    feedback.setAttribute('role', 'status');
    explanation.id = 'penguin-explanation';
    question.tabIndex = -1;
    next.setAttribute('aria-describedby', explanation.id);
    new MutationObserver(() => {
      // Read the full feedback, including the correct answer when a choice was incorrect.
      const copy = feedback.cloneNode(true);
      $$('rt, rp', copy).forEach(node => node.remove());
      const spoken = copy.textContent.replace(/[✅❌]/gu, '').trim();
      feedback.dataset.readPara = JSON.stringify(spoken ? [spoken] : []);
    }).observe(feedback, { childList: true });
    host.addEventListener('click', event => {
      if (event.target.closest('.qnext')) question.focus();
      else if (event.detail === 0 && event.target.closest('.opt')) next.focus();
    });
  }

  Lab.ready(() => {
    // A directly opened lesson can still have a catalog entry marked as coming soon.
    const crumb = $('.lab-nav .crumb');
    if (!Lab.topic && crumb) {
      const topic = Lab.subject?.all?.find(entry => entry.id === document.body.dataset.topic);
      if (topic) {
        Lab.topic = topic;
        const item = document.createElement('span');
        item.className = 't';
        const title = document.createElement('span');
        title.textContent = pageTitle.en;
        title.dataset.zh = pageTitle.zh;
        item.append('/ ', title);
        crumb.append(item);
      }
    }
    const crumbTitle = $('.lab-nav .crumb .t > span');
    if (crumbTitle) {
      crumbTitle.dataset.en = pageTitle.en;
      crumbTitle.dataset.zh = pageTitle.zh;
    }
    installQuiz();
    Lab.onLang(renderLabels);

    // Include short labels and closed content that the shared block reader may skip.
    Lab.readAll(() => {
      const authored = $$('main [data-zh], main [data-zh-html]').map(el => {
        const source = el.dataset[Lab.lang] ?? el.dataset[Lab.lang + 'Html'];
        return source && Lab.speechNorm(source);
      });
      const terms = [...species, ...islands, ...Object.values(labels)].map(L);
      const navigation = $$('main [data-nav]').map(el => Lab.lang === 'zh' ? el.dataset.navZh : el.dataset.nav);
      const worked = Object.values(examples).flatMap(({ spoken, note }) => [L(spoken), L(note)]);
      const ui = ['right', 'nextQ', 'again'].map(key => L(Lab.UI[key]).replace(/[✅▶↺]/gu, '').trim());
      const progress = quiz.flatMap((_, index) => [
        Lab.fmt(Lab.UI.q, { n: index + 1, t: quiz.length }),
        Lab.fmt(Lab.UI.done, { s: index, t: quiz.length }).replace('🎉 ', '')
      ]);
      progress.push(Lab.fmt(Lab.UI.done, { s: quiz.length, t: quiz.length }).replace('🎉 ', ''));
      const prompt = Lab.lang === 'zh' ? $('#notebook').dataset.zhPlaceholder : $('#notebook').dataset.enPh;
      return [...new Set([...authored, ...terms, ...navigation, ...worked, ...ui, ...progress, prompt])]
        .filter(Boolean).map(text => [text, Lab.lang]);
    });
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(quiz.flatMap(({ q, options, answer, explain }) =>
        ['en', 'zh'].flatMap(lang => [
          ...[q, ...options, explain].map(text => [text[lang], lang]),
          [(Lab.UI.wrong[lang] + options[answer][lang]).replace('❌ ', ''), lang]
        ])));
    }

    replay.addEventListener('click', animateSort);
    reducedMotion.addEventListener('change', syncMotion);
    syncMotion();
    new ResizeObserver(() => placeBracket(drag?.target ? selectionAt(drag.target, true) : state, Boolean(drag?.target))).observe(table);
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      animateSort();
    });
    observer.observe(tableHost);
  });
})();
