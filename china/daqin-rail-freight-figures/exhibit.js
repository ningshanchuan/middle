(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const figures = {
    2023: { line: 42209, company: 72613, days: 365 },
    2024: { line: 39215, company: 70622, days: 366 },
  };
  const years = [2023, 2024];
  const reports = {
    2023: 'https://static.cninfo.com.cn/finalpage/2024-04-27/1219855615.PDF#page=10',
    2024: 'https://static.cninfo.com.cn/finalpage/2025-04-30/1223452300.pdf#page=9',
  };
  // The report stores mass in units of 10,000 metric tons.
  const scopes = {
    line: pair('Daqin line freight carried', '大秦线货运量'),
    company: pair('Company freight dispatched', '全公司货物发送量'),
  };
  const basis = {
    annual: {
      block: 5000,
      label: pair('Million tons in the year', '全年总量（万吨）'),
      scale: pair('One full block represents 50 million metric tons. A partial block shows the remainder.', '一格表示 5,000 万吨。不足一格按比例显示。'),
    },
    daily: {
      block: 20,
      label: pair('Million tons per day', '日均运量（万吨／日）'),
      scale: pair('One full block represents 0.2 million metric tons per day. The mean uses every calendar day.', '一格表示 20 万吨／日。日均值按全年的日历天数计算。'),
    },
  };
  const words = {
    pause: pair('Pause train', '暂停列车'),
    play: pair('Play train', '播放行程'),
    arrival: pair('Show arrival', '查看到站'),
    departure: pair('Show departure', '查看出发'),
    departing: pair('Departing Datong', '从大同出发'),
    eastbound: pair('East toward the coast', '向东驶往海岸'),
    stopped: pair('Trip paused', '行程已暂停'),
    arrived: pair('Arrived at Qinhuangdao', '已到达秦皇岛'),
    voice: pair('Speech is unavailable. The figures are in the table.', '暂时无法朗读。可查看数据表。'),
  };
  const defaults = { year: 2024, scope: 'line', basis: 'annual', compare: true };
  const state = { ...defaults };
  const captionParts = new Set(['scope', 'figures', 'unit']);
  const rendered = new WeakMap();
  const put = (node, text) => {
    if (rendered.get(node) === text) return;
    node.textContent = text;
    rendered.set(node, text);
  };
  const L = value => value[Lab.lang] ?? value.en;
  const zh = () => Lab.lang === 'zh';
  const format = (value, places = 0) => value.toLocaleString(zh() ? 'zh-CN' : 'en-US', {
    minimumFractionDigits: places, maximumFractionDigits: places,
  });
  const daily = () => state.basis === 'daily';
  const tons = year => figures[year][state.scope];
  const value = year => daily() ? tons(year) / figures[year].days : tons(year);
  const amount = (reportValue, isDaily) => zh()
    ? format(reportValue, isDaily ? 2 : 0)
    : format(reportValue / 100, isDaily ? 3 : 2);
  const unit = () => zh() ? (daily() ? '万吨／日' : '万吨') : (daily() ? 'million t/day' : 'million t');
  const spokenUnit = () => L(daily() ? pair('million metric tons per day', '万吨每天') : pair('million metric tons', '万吨'));
  const markedControls = all('[data-rail-read], main a');
  const range = $('#reportYear');
  const cells = years.map(year => {
    const row = document.createElement('div');
    row.className = 'pile-row';
    row.setAttribute('aria-hidden', 'true');
    row.innerHTML = `<div class="pile-top"><span class="pile-year" data-read-live>${year}</span><span class="pile-value" data-read-live></span></div>
      <div class="pile-blocks">${'<span><i></i></span>'.repeat(15)}</div>`;
    $('#pileRows').append(row);
    const tableRow = document.createElement('tr');
    tableRow.innerHTML = `<th scope="row" data-read-live>${year}</th><td data-read-live>${figures[year].days}</td><td data-read-live></td><td data-read-live></td>`;
    $('#tableRows').append(tableRow);
    return { year, row, label: row.querySelector('.pile-value'), blocks: row.querySelectorAll('i'), tableRow };
  });

  function renderCaption() {
    const labels = { scope: $('#captionScope'), figures: $('#captionFigures'), unit: $('#captionUnit') };
    const parts = {
      scope: L(scopes[state.scope]),
      figures: years.map(year => `${year} · ${amount(value(year), daily())}`).join('　|　'),
      unit: L(basis[state.basis].label),
    };
    for (const key of Object.keys(labels)) {
      put(labels[key], parts[key]);
      labels[key].hidden = !captionParts.has(key);
    }
    const captionDays = $('#captionDays');
    put(captionDays, zh() ? '2023 年按 365 天计算，2024 年按 366 天计算。' : '365 days for 2023. 366 days for 2024.');
    captionDays.hidden = !daily() || !captionParts.has('unit');
    $('#emptyCaption').hidden = captionParts.size !== 0;
    all('[data-caption-part]').forEach(button =>
      button.setAttribute('aria-pressed', String(captionParts.has(button.dataset.captionPart))));
  }

  function render() {
    const { year, scope, compare } = state;
    const mode = basis[state.basis];
    const number = amount(value(year), daily());
    const yearLabel = zh() ? `${year} 年` : String(year);
    const displayedAmount = zh() ? number + unit() : number + ' ' + unit();
    range.value = year;
    range.setAttribute('aria-valuetext', yearLabel);
    put($('#activeYear'), yearLabel);
    put($('#metricName'), L(scopes[scope]));
    put($('#routeMetric'), L(scopes[scope]));
    put($('#currentAmount'), displayedAmount);
    put($('#routeAmount'), `${yearLabel} · ${displayedAmount}`);
    const calcLine = daily()
      ? L(pair(`${year} · ${amount(tons(year), false)} million tons ÷ ${figures[year].days} days`,
        `${year} 年 · ${format(tons(year))} 万吨 ÷ ${figures[year].days} 天`))
      : L(pair(`${year} · ${format(tons(year))} × 10,000 metric tons`,
        `${year} 年 · 全年 ${format(tons(year))} 万吨（1 万吨 = 10,000 吨）`));
    put($('#calcLine'), calcLine);
    $('#recordLink').href = reports[scope === 'company' ? 2024 : year];
    put($('#modelNote'), L(mode.scale));
    put($('#tableUnit'), L(mode.label));
    for (const cell of cells) {
      const current = cell.year === year;
      const hidden = !current && !compare;
      for (const row of [cell.row, cell.tableRow]) {
        row.hidden = hidden;
        row.classList.toggle('is-current', current);
      }
      const count = value(cell.year) / mode.block;
      cell.blocks.forEach((block, index) => {
        const fill = Math.max(0, Math.min(1, count - index));
        block.style.setProperty('--fill', fill);
      });
      const display = amount(value(cell.year), daily());
      put(cell.label, zh() ? display + unit() : display + ' ' + unit());
      put(cell.tableRow.cells[2], format(tons(cell.year)));
      put(cell.tableRow.cells[3], display);
    }
    const delta = Math.abs(value(2024) - value(2023));
    const change = amount(delta, daily());
    const changeLine = $('#compareLine');
    put(changeLine, zh()
      ? `2024 年比 2023 年少${daily() ? '约' : ''} ${change} ${unit()}。`
      : `2024 was down ${daily() ? 'about ' : ''}${change} ${unit()} from 2023.`);
    changeLine.hidden = !compare;
    for (const button of all('[data-scope], [data-basis]')) {
      const selected = button.dataset.scope === scope || button.dataset.basis === state.basis;
      button.setAttribute('aria-pressed', String(selected));
    }
    $('#compareYears').setAttribute('aria-pressed', String(compare));
    if ($('#voiceNote').textContent) put($('#voiceNote'), L(words.voice));
    renderCaption();
  }

  const routeScene = $('#routeScene');
  const convoy = $('#convoy');
  const routePlay = $('#routePlay');
  const routeReplay = $('#routeReplay');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let inView = false;
  let wantsMotion = !reduced.matches;
  let trainAtPort = false;
  let trip;

  function syncTrain() {
    if (trip && !trainAtPort) {
      if (wantsMotion && inView && !document.hidden) trip.play();
      else trip.pause();
    }
    routeScene.classList.toggle('at-port', trainAtPort);
    put(routePlay, L(reduced.matches ? (trainAtPort ? words.departure : words.arrival)
      : wantsMotion ? words.pause : words.play));
    const status = trainAtPort ? words.arrived : reduced.matches ? words.departing : wantsMotion ? words.eastbound : words.stopped;
    put($('#routeStatus'), L(status));
    annotateControls();
  }

  function replay() {
    trip?.cancel();
    trip = null;
    trainAtPort = false;
    wantsMotion = !reduced.matches;
    if (wantsMotion) {
      trip = convoy.animate(
        [{ transform: 'var(--departure)' }, { transform: 'var(--arrival)' }],
        { duration: 12500, easing: 'cubic-bezier(.28,.21,.62,1)', fill: 'both' },
      );
      trip.pause();
      trip.onfinish = () => {
        trainAtPort = true;
        wantsMotion = false;
        syncTrain();
      };
    }
    syncTrain();
  }

  function annotateControls() {
    for (const control of markedControls) {
      const value = control === routePlay ? rendered.get(control) : (zh() ? control.dataset.zh : control.dataset.en);
      if (value) control.dataset.readPara = JSON.stringify([value]);
    }
  }

  const q = (prompt, options, answer, explanation) => ({
    q: pair(...prompt), options: options.map(option => pair(...option)), answer, explain: pair(...explanation),
  });
  const quiz = [
    q(['Where does the loaded train head after leaving Datong?', '满载的列车驶出大同后，开向哪里？'],
      [['Qinhuangdao on the Bohai coast', '渤海沿岸的秦皇岛'], ['Zhanjiang in Guangdong', '广东湛江'], ['Another station west of Datong', '大同以西的一座车站']], 0,
      ['The railway links inland Shanxi with Qinhuangdao in Hebei.', '这条铁路连接山西内陆与河北秦皇岛。']),
    q(['What does the 2024 Daqin line figure count?', '2024 年大秦线货运量统计的是什么？'],
      [['Freight handled by the port', '秦皇岛港装卸的货物'], ['Freight carried on the Daqin line', '大秦线实际运送的货物'], ['All freight dispatched by the company', '全公司发运的货物']], 1,
      ['The report gives 39,215 units of 10,000 metric tons for freight carried on the line.', '年报记载大秦线实际运送了 39,215 万吨货物。']),
    q(['Which totals support a comparison of company dispatches across years?', '比较全公司两年的货物发送量，应选哪组数据？'],
      [['2023 line and 2024 company', '2023 年线路和 2024 年公司'], ['2024 line and 2024 company', '2024 年线路和 2024 年公司'], ['2023 company and 2024 company', '2023 年公司和 2024 年公司']], 2,
      ['Both years should use the same reporting scope and measure.', '两年的统计范围和口径须一致。']),
    q(['How many days go into the 2024 daily mean?', '计算 2024 年的日均运量，要除以多少天？'],
      [['365 days', '365 天'], ['366 days', '366 天'], ['12 months', '12 个月']], 1,
      ['2024 was a leap year. The calculation includes every calendar day.', '2024 年是闰年。计算时计入这一年的所有日历日。']),
    q(['What did the early target of 100 million metric tons per year describe?', '早期提出的 1 亿吨／年指什么？'],
      [['Long-term design capacity', '远期设计运量'], ['The actual freight carried in 2024', '2024 年实际运送的货物量'], ['The freight handled at the port in 2024', '港口 2024 年的货物吞吐量']], 0,
      ['The early plan set a long-term target. Later upgrades raised the line’s capacity beyond it.', '早期设计提出了远期目标。后来扩能改造后的运力超过了这个目标。']),
    q(['What can the daily mean tell you?', '日均运量能说明什么？'],
      [['Which day carried the most freight', '哪一天货运量最大'], ['How many trains ran on a given day', '某天开了多少列车'], ['The total divided by the number of days', '全年总量除以全年的天数']], 2,
      ['The mean uses the annual total. Individual days can differ.', '日均值由全年总量算出。每天的货运量可以不同。']),
  ];

  Lab.ready(() => {
    let drag;
    let cancelled = false;
    function cancelDrag() {
      if (!drag) return;
      state.year = drag.year;
      drag = undefined;
      cancelled = true;
      render();
    }
    range.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, year: state.year };
      cancelled = false;
    });
    window.addEventListener('pointerup', event => {
      if (drag?.id === event.pointerId) drag = undefined;
    }, true);
    window.addEventListener('pointercancel', event => {
      if (drag?.id === event.pointerId) cancelDrag();
    }, true);
    window.addEventListener('blur', cancelDrag);
    range.addEventListener('keydown', event => {
      if (event.key === 'Escape') cancelDrag();
      else if (!drag) cancelled = false;
    });
    range.addEventListener('input', () => {
      if (!cancelled) state.year = +range.value;
      render();
    });
    all('[data-scope]').forEach(button => button.addEventListener('click', () => {
      state.scope = button.dataset.scope;
      render();
    }));
    all('[data-basis]').forEach(button => button.addEventListener('click', () => {
      state.basis = button.dataset.basis;
      render();
    }));
    $('#compareYears').addEventListener('click', () => { state.compare = !state.compare; render(); });
    $('#resetBench').addEventListener('click', () => {
      cancelDrag();
      Object.assign(state, defaults);
      all('[data-caption-part]').forEach(button => captionParts.add(button.dataset.captionPart));
      replay();
      render();
    });
    all('[data-caption-part]').forEach(button => button.addEventListener('click', () => {
      const part = button.dataset.captionPart;
      if (captionParts.has(part)) captionParts.delete(part);
      else captionParts.add(part);
      renderCaption();
    }));
    routePlay.addEventListener('click', () => {
      if (reduced.matches) {
        trainAtPort = !trainAtPort;
        syncTrain();
      } else if (trainAtPort) {
        replay();
      } else {
        wantsMotion = !wantsMotion;
        syncTrain();
      }
    });
    routeReplay.addEventListener('click', replay);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncTrain();
    }).observe(routeScene);
    document.addEventListener('visibilitychange', syncTrain);
    reduced.addEventListener('change', replay);
    $('#hearFigures').addEventListener('click', () => {
      const { year, scope, basis: timeBasis, compare } = state;
      const note = $('#voiceNote');
      put(note, '');
      const fail = () => put(note, L(words.voice));
      if (typeof window.SpeechSynthesisUtterance !== 'function' || !window.speechSynthesis) return fail();
      const spokenYears = compare ? years : [year];
      const numbers = spokenYears.map(y => zh()
        ? `${y} 年${daily() ? `，按 ${figures[y].days} 天计算` : ''}，${amount(value(y), daily())} ${spokenUnit()}。`
        : `${y}${daily() ? `, using ${figures[y].days} days` : ''}, ${amount(value(y), daily())} ${spokenUnit()}.`);
      const lang = Lab.lang;
      const speech = zh() ? L(scopes[scope]) + '。' + numbers.join('') : L(scopes[scope]) + '. ' + numbers.join(' ');
      Lab.speak(speech, {
        onend: ok => {
          if (ok === false && lang === Lab.lang && year === state.year && scope === state.scope &&
              timeBasis === state.basis && compare === state.compare) fail();
        },
      });
    });

    const quizHost = $('#railQuiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const quizPrompt = $('#railQuiz .qtext');
    const quizFeedback = $('#railQuiz .feedback');
    const quizExplanation = $('#railQuiz .explain');
    const nextQuestion = $('#railQuiz .qnext');
    quizPrompt.tabIndex = -1;
    quizFeedback.setAttribute('role', 'status');
    quizExplanation.id = 'railQuizExplanation';
    nextQuestion.setAttribute('aria-describedby', quizExplanation.id);
    function annotateQuiz() {
      const done = !quizHost.querySelector('.opt');
      quizPrompt.toggleAttribute('data-read-live', done);
      if (done) quizPrompt.dataset.readPara = JSON.stringify([quizPrompt.textContent]);
      else delete quizPrompt.dataset.readPara;
      const feedback = quizFeedback.textContent;
      const wrong = L(Lab.UI.wrong);
      const clips = feedback.startsWith(wrong) ? [wrong.trim(), feedback.slice(wrong.length)] : feedback ? [feedback] : [];
      quizFeedback.dataset.readPara = JSON.stringify(clips);
      nextQuestion.dataset.readPara = JSON.stringify([nextQuestion.textContent]);
    }
    quizHost.addEventListener('click', event => {
      annotateQuiz();
      if (event.target.closest('.opt')) nextQuestion.focus({ preventScroll: true });
      if (event.target === nextQuestion) quizPrompt.focus({ preventScroll: true });
    });
    Lab.onLang(() => {
      render();
      syncTrain();
      annotateQuiz();
    });
    replay();

    // Register hidden UI states and control labels alongside Lab's block reader.
    // Values printed from the dataset use the native fallback and are excluded here.
    const dynamic = [
      ...Object.values(scopes), ...Object.values(words),
      ...Object.values(basis).flatMap(item => [item.label, item.scale]),
      pair($('#emptyCaption').dataset.en, $('#emptyCaption').dataset.zh),
    ];
    const controlText = markedControls.filter(control => control !== routePlay && control.dataset.zh)
      .map(control => pair(control.dataset.en ?? control.textContent.trim(), control.dataset.zh));
    const clips = items => items.map(item => [L(item), Lab.lang]);
    Lab.readAll(() => clips([...dynamic, ...controlText, Lab.UI.right, Lab.UI.wrong, Lab.UI.nextQ, Lab.UI.again]));
    if (Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => clips(quiz.flatMap(item => [
        item.q, ...item.options, item.explain,
      ])));
    }
  });
})();
