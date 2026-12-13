(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const text = {
    lit: pair('Glowing', '亮'),
    dim: pair('Dim', '微亮'),
    off: pair('Dark', '不亮'),
    covered: pair('Trace cover', '导线盖板'),
    gap: pair('Open gap', '断点'),
    joined: pair('Intact trace', '导线完好'),
    lift: pair('Lift cover', '掀开盖板'),
    replace: pair('Cover trace', '盖上盖板'),
    pause: pair('Pause motion', '暂停动画'),
    resume: pair('Resume motion', '继续动画'),
    first: pair('Try A–B across the glowing lamp, then C–D on either side of the cover.', '试试亮灯两端的 A、B 点，再测盖板两侧的 C、D 点。'),
    weak: pair('Compare the voltage across the battery with the voltage across either lamp.', '比一比电池两端的电压和任意一盏灯两端的电压。'),
    cases: pair('The notebook keeps readings for each case.', '两种情形的读数会分开记录。'),
    saved: pair('Reading saved.', '读数已记录。'),
    repeated: pair('This pair is already in the notebook.', '这对触点的读数已经记录。'),
    cleared: pair('Readings cleared for this case.', '当前情形的读数已清空。'),
    startFault: pair('Try saving A–B across the bright lamp and C–D across the wire under the cover.', '试着记下亮灯两端（A、B）和盖板下导线段两端（C、D）的电压。'),
    startWeak: pair('Try saving the battery voltage and a reading across a lamp or the covered wire.', '试着记下电池两端的电压，再记下灯泡或盖板下导线段两端的电压。'),
    concludeFault: pair('A–B confirms that the working branch gets 6.00 V. C–D also reads 6.00 V in magnitude. A connected ideal wire would read zero. The break is under the cover.', 'A、B 间的电压表明亮灯两端有 6.00 伏。C、D 间电压的大小也是 6.00 伏。完好的理想导线两端电压应为零，所以断点就在盖板下面。'),
    weakLamps: pair('The battery and the lamp you measured both read 1.50 V in magnitude. Both lamps glow dimly. The low supply voltage explains the dim lights.', '电池和测过的灯泡两端，电压大小都是 1.50 伏。两盏灯都微亮，这是因为电源电压偏低。'),
    weakTrace: pair('The battery gives 1.50 V. The trace reads 0 V, and Lamp 2 still glows. Together, the clues support low supply voltage and an intact path.', '电池两端只有 1.50 伏。导线段两端电压为零，灯 2 仍然微亮。这些证据说明电源电压偏低，支路仍然接通。'),
    bridgeGap: pair('Bridge the gap', '接通导线段'),
    reopen: pair('Open the trace', '断开导线段'),
    open: pair('Path open · Lamp 2 dark', '支路断开 · 灯 2 不亮'),
    closed: pair('Path closed · Lamp 2 lit', '支路接通 · 灯 2 亮'),
    separated: pair('Probes off the contacts', '表笔未接触测量点'),
    showFilament: pair('Mark the break', '标出断点'),
    hideFilament: pair('Hide the marker', '隐藏标记')
  };

  const contacts = {
    'S+': [137, 60, pair('Positive battery terminal', '电池正极触点')],
    'S−': [463, 60, pair('Negative battery terminal', '电池负极触点')],
    A: [138, 168, pair('Contact A, left side of Lamp 1', 'A 触点，灯 1 左端')],
    B: [464, 168, pair('Contact B, right side of Lamp 1', 'B 触点，灯 1 右端')],
    C: [105, 300, pair('Contact C, left of the covered trace', 'C 触点，盖板左侧')],
    D: [262, 300, pair('Contact D, right of the covered trace and left side of Lamp 2', 'D 触点，盖板右侧，灯 2 左端')],
    E: [497, 300, pair('Contact E, right side of Lamp 2', 'E 触点，灯 2 右端')]
  };
  const cases = {
    fault: { source: 6, open: true, readings: new Map() },
    weak: { source: 1.5, open: false, readings: new Map() }
  };
  const segments = { 'S+|S−': 'source', 'A|B': 'upper', 'C|D': 'link', 'D|E': 'lower' };
  const lampResistance = 30;
  const state = { case: 'fault', red: 'A', black: 'B', active: 'red', coverUp: false, status: 'cases' };
  const board = $('#board');
  const pads = $$('[data-pad]', board);
  const probes = $$('[data-probe]');
  const cover = $('#cover');
  const readingList = $('#readings');
  const meterAnnouncement = $('#meter-announcement');

  function branch(source, open) {
    const lamp = open ? 0 : source;
    return { trace: source - lamp, lamp, current: lamp / lampResistance };
  }

  function readVoltage(test, red, black) {
    const { source, open } = test;
    const { lamp } = branch(source, open);
    const potential = { 'S+': source, 'S−': 0, A: source, B: 0, C: source, D: lamp, E: 0 };
    return potential[red] - potential[black];
  }

  const keyOf = (red, black) => [red, black].sort().join('|');
  const format = volts => volts < 0 ? '−' + Math.abs(volts).toFixed(2) : volts.toFixed(2);
  function setText(element, value) {
    // Preserve ruby added by the shared pinyin helper when the text is unchanged.
    if (element.dataset.circuitText === value) return;
    element.dataset.circuitText = value;
    element.textContent = value;
    if (element.classList.contains('pline') && !element.hasAttribute('data-noread')) {
      element.dataset.readPara = JSON.stringify([value]);
      element.lang = Lab.lang;
    }
  }

  function renderLamp(which, light) {
    $(`.${which}-bulb`).dataset.light = light;
    const label = $(`#${which}-state`);
    label.dataset.light = light;
    setText(label, L(text[light]));
  }

  function localizedReading(red, black, volts) {
    const spokenContact = id => {
      if (id === 'S+') return L(pair('battery positive', '电池正极'));
      if (id === 'S−') return L(pair('battery negative', '电池负极'));
      return Lab.lang === 'zh' ? id + ' 点' : 'point ' + id;
    };
    const sign = volts < 0 ? L(pair('minus ', '负')) : '';
    const number = Math.abs(volts).toFixed(2);
    if (Lab.lang === 'zh') return `红表笔接${spokenContact(red)}，黑表笔接${spokenContact(black)}，读数为${sign}${number} 伏。`;
    return `Red on ${spokenContact(red)}, black on ${spokenContact(black)}. ${sign}${number} volts.`;
  }

  function renderLeads(red, black, moving, cursor) {
    for (const name of ['black', 'red']) {
      const id = name === 'red' ? red : black;
      const tip = $(`#${name}-tip`);
      const point = contacts[id] || cursor;
      const origin = name === 'red' ? 202 : 398;
      tip.classList.toggle('visible', name === moving && !id && Boolean(cursor));
      if (!point) continue;
      const [x, y] = point;
      $(`#${name}-lead`).setAttribute('d', `M${origin} 378 C${origin} ${Math.min(364, y + 105)} ${x} ${y + 62} ${x} ${y}`);
      tip.setAttribute('transform', `translate(${x} ${y})`);
    }
  }

  function renderMeasurement(moving = '', target = '', cursor = null) {
    const test = cases[state.case];
    const red = moving === 'red' ? target : state.red;
    const black = moving === 'black' ? target : state.black;
    const volts = red && black ? readVoltage(test, red, black) : null;
    const output = $('#voltage');
    output.value = volts === null ? '—' : format(volts);
    const reading = volts === null ? L(text.separated) : localizedReading(red, black, volts);
    output.setAttribute('aria-label', reading);
    output.setAttribute('aria-live', 'off');
    if (!moving) setText(meterAnnouncement, reading);
    $('#contact-readout').textContent = `+ ${red || '…'}  /  − ${black || '…'}`;
    $('#speak-reading').disabled = volts === null;
    $('#pin').disabled = volts === null;
    pads.forEach(pad => {
      const id = pad.dataset.pad;
      pad.dataset.red = String(id === red);
      pad.dataset.black = String(id === black);
      pad.dataset.hover = String(id === target);
      const names = [L(contacts[id][2])];
      if (id === red) names.push(L(pair('red probe', '红表笔')));
      if (id === black) names.push(L(pair('black probe', '黑表笔')));
      $('i', pad).textContent = (id === red ? '+' : '') + (id === black ? '−' : '');
      pad.setAttribute('aria-label', names.join(Lab.lang === 'zh' ? '，' : ', '));
    });
    const segment = segments[keyOf(red, black)];
    $$('[data-segment]', board).forEach(path => {
      const name = path.dataset.segment;
      path.classList.toggle('is-measured', name === segment || (segment === 'link' && name === 'bridge' && !test.open));
    });
    renderLeads(red, black, moving, cursor);
  }

  function renderNotebook() {
    const { readings } = cases[state.case];
    readingList.replaceChildren(...Array.from(readings.values(), ({ red, black, volts }) => {
      const item = document.createElement('li');
      const value = document.createElement('b');
      item.textContent = `+ ${red} / − ${black}`;
      item.dataset.noread = '';
      value.textContent = `${format(volts)} V`;
      item.append(value);
      return item;
    }));
    readingList.setAttribute('aria-label', L(pair('Saved readings', '已记录的读数')));
    const fault = state.case === 'fault';
    const matched = fault
      ? readings.has('A|B') && readings.has('C|D')
      : readings.has('S+|S−') && ['A|B', 'D|E', 'C|D'].some(key => readings.has(key));
    let message = fault ? text.startFault : text.startWeak;
    if (matched) message = fault ? text.concludeFault : readings.has('A|B') || readings.has('D|E') ? text.weakLamps : text.weakTrace;
    setText($('#evidence-text'), L(message));
    setText($('#notebook-status'), L(text[state.status]));
    $('#evidence-badge').hidden = !matched;
    $('#clear').disabled = readings.size === 0;
  }

  function selectProbe(name) {
    state.active = name;
    probes.forEach(probe => probe.setAttribute('aria-pressed', String(probe.dataset.probe === name)));
  }

  function renderCase() {
    const test = cases[state.case];
    const upper = test.source === 6 ? 'lit' : 'dim';
    board.dataset.case = state.case;
    board.dataset.cover = state.coverUp ? 'up' : 'down';
    board.dataset.loop = test.open ? 'open' : 'closed';
    board.style.setProperty('--flow-strength', test.source === 6 ? '.92' : '.55');
    renderLamp('upper', upper);
    renderLamp('lower', test.open ? 'off' : upper);
    const trace = state.coverUp ? (test.open ? text.gap : text.joined) : text.covered;
    setText($('#trace-label'), L(trace));
    setText($('#cover-text'), L(state.coverUp ? text.replace : text.lift));
    setText($('#bench-hint'), L(state.case === 'fault' ? text.first : text.weak));
    $$('[data-case]', $('.scenarios')).forEach(button => button.setAttribute('aria-pressed', String(button.dataset.case === state.case)));
    renderMeasurement();
    renderNotebook();
  }

  pads.forEach(pad => {
    const [x, y] = contacts[pad.dataset.pad];
    pad.style.setProperty('--x', x / 6 + '%');
    pad.style.setProperty('--y', y / 378 * 100 + '%');
  });

  let drag = null;
  let skipClick = null;
  function addDrag(handle, probeAtHandle) {
    handle.addEventListener('click', event => {
      if (skipClick === handle && event.detail) {
        event.stopImmediatePropagation();
        skipClick = null;
      }
    }, true);
    handle.addEventListener('pointerdown', event => {
      if (event.button !== 0 || drag) return;
      const name = probeAtHandle();
      if (!name) return;
      skipClick = null;
      drag = { id: event.pointerId, name, x: event.clientX, y: event.clientY, moved: false, target: '' };
      handle.setPointerCapture(event.pointerId);
    });
    handle.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
      drag.moved = true;
      selectProbe(drag.name);
      const bounds = board.getBoundingClientRect();
      const within = event.clientX >= bounds.left && event.clientX <= bounds.right &&
        event.clientY >= bounds.top && event.clientY <= bounds.bottom;
      drag.target = within
        ? document.elementsFromPoint(event.clientX, event.clientY).find(el => el.matches('.pad'))?.dataset.pad || ''
        : '';
      const x = Math.min(600, Math.max(0, (event.clientX - bounds.left) * 600 / bounds.width));
      const y = Math.min(378, Math.max(0, (event.clientY - bounds.top) * 378 / bounds.height));
      renderMeasurement(drag.name, drag.target, [x, y]);
    });
    const finish = event => {
      if (drag?.id !== event.pointerId) return;
      const { moved, target, name } = drag;
      drag = null;
      if (!moved) return;
      skipClick = handle;
      setTimeout(() => { skipClick = null; }, 0);
      if (event.type === 'pointerup' && target) state[name] = target;
      renderMeasurement();
    };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => handle.addEventListener(type, finish));
  }

  probes.forEach(probe => {
    const { probe: name } = probe.dataset;
    addDrag(probe, () => name);
    probe.addEventListener('click', () => selectProbe(name));
  });
  pads.forEach(pad => {
    const id = pad.dataset.pad;
    addDrag(pad, () => {
      if (state[state.active] === id) return state.active;
      if (state.red === id) return 'red';
      if (state.black === id) return 'black';
      return '';
    });
    pad.addEventListener('click', () => {
      state[state.active] = id;
      renderMeasurement();
    });
  });

  $$('[data-case]', $('.scenarios')).forEach(button => button.addEventListener('click', () => {
    if (state.case === button.dataset.case) return;
    Object.assign(state, { case: button.dataset.case, red: 'A', black: 'B', coverUp: false, status: 'cases' });
    selectProbe('red');
    renderCase();
  }));
  cover.addEventListener('click', () => {
    state.coverUp = !state.coverUp;
    renderCase();
  });
  $('#swap').addEventListener('click', () => {
    [state.red, state.black] = [state.black, state.red];
    renderMeasurement();
  });
  $('#speak-reading').addEventListener('click', () => {
    const { red, black } = state;
    const volts = readVoltage(cases[state.case], red, black);
    Lab.speak(localizedReading(red, black, volts));
  });
  $('#pin').addEventListener('click', () => {
    const { red, black } = state;
    const test = cases[state.case];
    const key = keyOf(red, black);
    if (test.readings.has(key)) {
      state.status = 'repeated';
    } else {
      state.status = 'saved';
      test.readings.set(key, { red, black, volts: readVoltage(test, red, black) });
    }
    renderNotebook();
  });
  $('#clear').addEventListener('click', event => {
    cases[state.case].readings.clear();
    state.status = 'cleared';
    renderNotebook();
    if (!event.detail) $('#notebook-title').focus({ preventScroll: true });
  });
  const motion = $('#board-motion');
  const motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
  const repair = $('#repair');
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    entry.target.classList.toggle('in-view', entry.isIntersecting);
  }));
  observer.observe(board);
  observer.observe(repair);
  const renderMotion = () => {
    motion.hidden = motionQuery.matches;
    setText($('#motion-label'), L(board.classList.contains('motion-paused') ? text.resume : text.pause));
  };
  motion.addEventListener('click', () => {
    repair.classList.toggle('motion-paused', board.classList.toggle('motion-paused'));
    renderMotion();
  });
  motionQuery.addEventListener('change', renderMotion);

  const filamentButton = $('#filament-toggle');
  const filamentMarker = $('#filament-marker');
  const renderFilament = () => {
    filamentButton.setAttribute('aria-expanded', String(!filamentMarker.hidden));
    setText($('#filament-action'), L(filamentMarker.hidden ? text.showFilament : text.hideFilament));
  };
  filamentButton.addEventListener('click', () => {
    filamentMarker.hidden = !filamentMarker.hidden;
    renderFilament();
  });

  const source = $('#source-voltage');
  let gapOpen = true;
  function renderPotential() {
    const volts = Number(source.value);
    const result = branch(volts, gapOpen);
    const height = value => 198 - value * 24;
    const high = height(volts);
    const middle = height(result.lamp);
    const low = height(0);
    repair.dataset.gap = gapOpen ? 'open' : 'closed';
    repair.style.setProperty('--repair-glow', String(volts / 6));
    if (gapOpen) {
      $('#potential-line').setAttribute('d', `M92 ${high}H196 M196 ${middle}H515`);
      $('#gap-drop').setAttribute('d', `M196 ${high}V${middle}`);
    } else {
      $('#potential-line').setAttribute('d', `M92 ${high}H300L515 ${low}`);
      $('#gap-drop').removeAttribute('d');
    }
    [['c', high], ['d', middle], ['e', low]].forEach(([key, y]) => {
      $(`#point-${key}`).setAttribute('cy', y);
      $(`.potential-${key}`).style.setProperty('--label-y', y / 2.4 + '%');
    });
    $('#source-value').value = `${volts.toFixed(1)} V`;
    source.setAttribute('aria-valuetext', Lab.lang === 'zh' ? `${volts.toFixed(1)} 伏` : `${volts.toFixed(1)} volts`);
    $('#trace-volts').textContent = `${result.trace.toFixed(2)} V`;
    $('#lamp-volts').textContent = `${result.lamp.toFixed(2)} V`;
    $('#lamp-amps').textContent = `${Math.round(result.current * 1000)} mA`;
    setText($('#gap-action'), L(gapOpen ? text.bridgeGap : text.reopen));
    setText($('#gap-state'), L(gapOpen ? text.open : text.closed));
  }
  source.addEventListener('input', renderPotential);
  $('#toggle-gap').addEventListener('click', () => {
    gapOpen = !gapOpen;
    renderPotential();
  });

  const question = (q, options, explain) => ({
    q: pair(...q),
    options: options.map(words => pair(...words)),
    answer: 0,
    explain: pair(...explain)
  });
  const quiz = [
    question(
      ['One branch opens. What keeps the other lamp glowing?', '一条支路断开后，为什么另一盏灯还亮着？'],
      [['Its own loop is still complete.', '它所在的回路仍然闭合。'], ['Current jumps the gap.', '电流跳过了断点。'], ['The lamps store current.', '灯泡储存了电流。']],
      ['Parallel branches provide separate paths. The working lamp still has a path through the battery.', '并联支路各有自己的通路。亮灯所在的支路仍能与电池构成闭合回路。']),
    question(
      ['The meter reads +6.00 V across a gap. What can still be zero?', '电压表在断点两端读到 +6.00 伏。哪个量仍可以为零？'],
      [['Current through that gap', '经过断点的电流'], ['The gap’s voltage', '断点两端的电压'], ['The battery’s voltage', '电池两端的电压']],
      ['A voltage is a difference between points. Steady current through the gap requires a conducting path.', '电压是两点之间的电势差。要有持续电流，断点两端还需要有导电通路。']),
    question(
      ['The red probe is at 6 V and the black probe is at 0 V. What changes when you swap them?', '红表笔处电势为 6 伏，黑表笔处为 0 伏。交换两支表笔后，读数怎样变？'],
      [['The reading becomes −6 V.', '读数变为 −6 伏。'], ['The reading stays +6 V.', '读数仍为 +6 伏。'], ['The circuit opens.', '电路断开。']],
      ['The meter subtracts the black probe’s potential from the red probe’s potential. Swapping reverses the sign.', '电表用红表笔处的电势减去黑表笔处的电势。交换表笔后，读数变号。']),
    question(
      ['Which two readings locate the break under the cover on the one-dark-lamp board?', '在一盏灯不亮的电路板上，哪两组读数支持断点在盖板下？'],
      [['Lamp 1: 6.00 V. Covered trace: 6.00 V.', '灯 1：6.00 伏。盖板下的导线段：6.00 伏。'], ['Lamp 1: 6.00 V. Same reading again.', '灯 1：6.00 伏。再测一次，仍为 6.00 伏。'], ['Both probes on C: 0 V. Both on D: 0 V.', '两支表笔都接 C：0 伏。都接 D：0 伏。']],
      ['The working branch confirms normal supply. A voltage across the covered trace points to a break in the model.', '亮灯支路说明供电正常。模型中，盖板下这段导线两端有电压，说明这段导线断开了。']),
    question(
      ['Both lamps glow dimly. Which voltage readings show that the source voltage is low?', '两盏灯都微亮。哪组电压表读数表明电源电压偏低？'],
      [['Battery 1.50 V, each lamp 1.50 V.', '电池 1.50 伏，两盏灯各 1.50 伏。'], ['Battery 6.00 V, one lamp 6.00 V and the other 0 V.', '电池 6.00 伏，一盏灯 6.00 伏，另一盏灯 0 伏。'], ['Both probes touch the positive terminal and read 0 V.', '两支表笔都接电池正极，读数为 0 伏。']],
      ['A low source reading and matching lamp readings show that both complete branches share the low voltage.', '电源电压偏低，两盏灯的电压也与它相同，说明两条完整的并联支路都接在这个低电压电源上。']),
    question(
      ['D and E read 0 V with the trace open. How can two different contacts have zero volts between them?', '导线段断开时，D、E 之间的电压是 0 伏。为什么两个不同触点之间可以没有电压？'],
      [['They are at the same electric potential.', '两点的电势相同。'], ['The meter treats any two points as the same.', '电表会把任意两点视为同一点。'], ['The black probe always makes the reading zero.', '黑表笔总会让读数变为零。']],
      ['In this model, zero current through the lamp means zero voltage across it. Both ends have the same potential.', '模型中，灯泡没有电流，灯泡两端的电压就是零。因此两端电势相同。']),
    question(
      ['A 30-ohm model lamp has 6 V across it. What current does it carry?', '一个 30 欧的模型灯泡两端有 6 伏电压。通过它的电流多大？'],
      [['0.20 A', '0.20 安'], ['5.0 A', '5.0 安'], ['180 A', '180 安']],
      ['Divide the voltage by the resistance. Six volts divided by 30 ohms is 0.20 amps.', '电流等于电压除以电阻。6 伏除以 30 欧，结果是 0.20 安。']),
    question(
      ['When Lamp 1 glows, what happens to energy in the lamp?', '灯 1 发光时，能量在灯泡中怎样转化？'],
      [['Electrical energy becomes light and heat.', '电能转化为光能和内能。'], ['Light turns into stored chemical energy.', '光能转化为储存的化学能。'], ['The lamp uses up the electric charge.', '灯泡把流过的电荷用完了。']],
      ['The filament gets hot and emits light. The current carries energy to the lamp while charge continues around the loop.', '灯丝通电后升温并发光。灯泡获得电能，而电荷继续沿闭合回路移动。'])
  ];

  const clips = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  const quizHost = $('#quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length, pool: quiz });
  const quizControlsInPage = $$('.feedback, .qnext', quizHost);
  quizControlsInPage.forEach(element => element.classList.add('pline'));
  const quizQuestion = $('.qtext', quizHost);
  quizQuestion.tabIndex = -1;
  quizQuestion.setAttribute('role', 'heading');
  quizQuestion.setAttribute('aria-level', '3');
  const quizAnnouncement = document.createElement('span');
  quizAnnouncement.className = 'circuit-sr';
  quizAnnouncement.setAttribute('role', 'status');
  quizAnnouncement.dataset.noread = '';
  quizHost.append(quizAnnouncement);
  const announceQuiz = () => {
    quizAnnouncement.textContent = [$('.feedback', quizHost).textContent, $('.explain', quizHost).textContent].join(' ').trim();
    quizControlsInPage.forEach(element => {
      const label = plainQuizText(element.textContent);
      element.lang = Lab.lang;
      element.dataset.readPara = JSON.stringify(label ? [label] : []);
    });
  };
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      announceQuiz();
      if (!event.detail) $('.qnext', quizHost).focus();
    } else if (event.target.closest('.qnext')) {
      announceQuiz();
      if (!event.detail) quizQuestion.focus();
    }
  });

  const shortLabels = $$('main .pline[data-zh], #evidence-badge span[data-zh]');
  const diagramPoints = $$('.potential-label').map(element => ({
    element,
    label: pair(`Point ${element.textContent}`, `${element.textContent} 点`)
  }));
  const contactPoints = pads.map(pad => ({ element: $('span', pad), label: contacts[pad.dataset.pad][2] }));
  const labelPoints = [...contactPoints, ...diagramPoints];
  const images = $$('img[data-alt-zh]').map(element => ({ element, label: pair(element.alt, element.dataset.altZh) }));
  const description = $('meta[name="description"]');
  const pageDescription = pair(description.content, description.dataset.contentZh);
  const textbook = pair('Textbook: PEP Grade 9 Physics, Chapters 15–17', '对应教材：人教版九年级物理第 15–17 章');
  const plainQuizText = string => string.replace(/[✅❌▶↺]/gu, '').trim();
  const quizControls = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(label =>
    pair(plainQuizText(label.en), plainQuizText(label.zh))
  );
  Lab.readAll(() => {
    // The shared reader handles visible blocks. Also collect text inside closed details
    // and fixed messages that only appear after probing, saving, or lifting the cover.
    const details = $$('main details').flatMap(element => {
      const open = element.open;
      element.open = true;
      try { return Lab.blockTexts?.(element) || []; }
      finally { element.open = open; }
    });
    return [
      ...clips(Object.values(text)),
      ...clips(shortLabels.map(element => pair(element.dataset.en.trim(), element.dataset.zh))),
      ...clips([...labelPoints, ...images].map(item => item.label)),
      ...clips(quizControls),
      ...clips([textbook]),
      ...details
    ];
  });
  if (Lab.collectAll) {
    Lab.registerPool(clips(quiz.flatMap(item => {
      const answer = item.options[item.answer];
      const wrong = pair(plainQuizText(Lab.UI.wrong.en + answer.en), plainQuizText(Lab.UI.wrong.zh + answer.zh));
      return [item.q, ...item.options, item.explain, wrong];
    })));
  }
  Lab.onLang(() => {
    renderCase();
    renderPotential();
    renderMotion();
    renderFilament();
    announceQuiz();
    labelPoints.forEach(({ element, label }) => {
      element.lang = Lab.lang;
      element.dataset.readPara = JSON.stringify([L(label)]);
    });
    shortLabels.forEach(element => {
      element.lang = Lab.lang;
      element.dataset.readPara = JSON.stringify([element.textContent.trim()]);
    });
    images.forEach(({ element, label }) => { element.alt = L(label); });
    document.title = `${$('h1').textContent} · ${L(Lab.UI.home)}`;
    description.content = L(pageDescription);
    const footerStandard = $('.lab-footer > p');
    if (footerStandard) footerStandard.textContent = L(textbook);
    const navControls = [
      [$('.lab-theme'), Lab.UI.theme],
      [$('.lab-voice'), pair('Read-aloud voice', '朗读声音')]
    ];
    navControls.forEach(([element, label]) => {
      if (element) {
        element.title = L(label);
        element.setAttribute('aria-label', L(label));
      }
    });
    $('#phet-link').href = `https://phet.colorado.edu/${Lab.lang === 'zh' ? 'zh_CN' : 'en'}/simulations/circuit-construction-kit-dc`;
  });
})();
