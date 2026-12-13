(() => {
  'use strict';

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const pair = (en, zh) => ({ en, zh });
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const clip = text => Lab.paragraphClips(text, Lab.lang);
  const preRecorded = [];
  const markReadable = (el, text) => { el.dataset.readPara = JSON.stringify(clip(text)); };
  const setText = (el, copy) => {
    const text = Lab.L(copy);
    if (Lab.mixText(el) !== text) el.textContent = text;
    markReadable(el, text);
  };
  function place(el, x, y) { el.setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)})`); }
  const wrap = value => ((value % 1) + 1) % 1;
  const mix = (a, b, f) => a + (b - a) * f;

  const scene = $('#cross-scene');
  const diagramLabels = $('.cross-diagram-labels');
  const scenePart = id => document.getElementById(id);
  const cut = $('#cut-position');
  const viewButton = $('#turn-view');
  const pauseButton = $('#pause-cross');
  const traceButtons = $$('[data-tracer]');
  const cutButtons = $$('[data-cut]');
  const crossCopy = {
    plan: pair('Plan view', '俯视图'), section: pair('Cutaway', '剖面图'), angled: pair('Angled view', '斜视图'),
    showPlan: pair('Show the plan', '查看俯视图'), showSection: pair('Show the cutaway', '查看剖面'),
    pause: pair('Pause', '暂停'), play: pair('Play', '播放')
  };
  const sections = [
    { start: 0, title: pair('Dongping Lake', '东平湖'), detail: pair('Water leaves the lake through a gate on its way to the south canal.', '湖水经出湖闸流向南干渠。') },
    { start: 7, title: pair('South canal', '南干渠'), detail: pair('Water leaves Dongping Lake and flows in a canal open to the air.', '调水离开东平湖，流入露天的南干渠。') },
    { start: 27, title: pair('Pipe inlet', '管道入口'), detail: pair('At the inlet, the canal feeds a buried pipe. The pipe leads to the tunnel’s south shaft.', '明渠里的水进入埋管，再流向隧洞南岸的竖井。') },
    { start: 45, title: pair('Beneath the riverbed', '黄河河床下'), detail: pair('Transfer water flows in the enclosed tunnel. The Yellow River flows overhead.', '调水在封闭隧洞里流动，黄河水从上方流过。') },
    { start: 60, title: pair('North shaft', '北岸斜井'), detail: pair('Water rises inside the sloping shaft and passes through more enclosed sections.', '水沿北岸的斜井上升，再经过其他封闭的输水段。') },
    { start: 80, title: pair('North open canal', '北岸明渠'), detail: pair('Beyond the buried conduit and its outlet, the water surface is open to the air again.', '调水离开封闭管道后回到明渠，水面重新与空气相接。') }
  ];
  preRecorded.push(...Object.values(crossCopy), ...sections.flatMap(({title, detail}) => [title, detail]));

  // Shared coordinates are [south to north, distance across the route, elevation].
  const south = [[48, 0, 21], [99, 12, 19], [143, 15, 17], [188, 12, 16], [226, 8, 15]];
  const buried = [[226, 8, 15], [267, 6, 9], [292, 4, 6], [303, 3, -1], [309, 2, -14],
    [310, 2, -63], [314, 2, -80], [326, 2, -91], [343, 2, -94], [413, -1, -97],
    [432, -2, -94], [446, -3, -84], [512, -5, -17], [525, -5, -9], [543, -5, -2], [574, -5, 7]];
  const north = [[574, -5, 7], [617, -10, 7], [659, -14, 6], [712, -25, 5]];
  const fullRoute = [...south, ...buried.slice(1), ...north.slice(1)];
  const lake = [[10, -48, 23], [39, -58, 23], [63, -48, 23], [75, -45, 23], [85, -21, 23], [81, -6, 23],
    [93, 10, 23], [78, 30, 23], [52, 38, 23], [31, 31, 23], [15, 42, 23], [0, 29, 23], [0, -22, 23]];
  const ripple = [[14, -12, 24], [27, -17, 24], [43, -16, 24], [53, -11, 24], [69, -11, 24]];
  const riverX = lateral => 390 + lateral * .16 + 19 * Math.sin(lateral / 64);
  const river = Array.from({ length: 25 }, (_, i) => (i - 12) * 15);
  const midstream = river.map(lateral => [riverX(lateral), lateral, 36]);
  const bank = side => river.map(lateral => [riverX(lateral) + side * (46 + 5 * Math.cos(lateral / 50)), lateral, 36]);
  const riverSurface = [...bank(-1), ...bank(1).reverse()];
  let project = null;
  const path = (points, close = false) => points.map((point, i) => {
    const [x, y] = project(point);
    return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
  }).join('') + (close ? 'Z' : '');
  const routeLengths = fullRoute.reduce((lengths, point, i) => {
    if (!i) return [0];
    const previous = fullRoute[i - 1];
    return [...lengths, lengths[i - 1] + Math.hypot(...point.map((value, axis) => value - previous[axis]))];
  }, []);
  function transferPoint(fraction) {
    const at = fraction * routeLengths.at(-1);
    const i = Math.max(1, routeLengths.findIndex(length => length >= at));
    const step = (at - routeLengths[i - 1]) / (routeLengths[i] - routeLengths[i - 1]);
    return fullRoute[i].map((value, axis) => mix(fullRoute[i - 1][axis], value, step));
  }
  function riverPoint(fraction, offset = 0) {
    const lateral = mix(173, -173, fraction);
    return [riverX(lateral) + offset, lateral, 37];
  }

  const initial = play => ({ tilt: play && !reduceMotion.matches ? .35 : 1, target: 1,
    elapsed: 0, playing: play && !reduceMotion.matches, tracer: 'transfer', cut: 50 });
  let state = initial(true);
  let geometryTilt = -1;
  let labelView = null;
  let viewInFrame = false;
  let headInFrame = false;

  function setPath(id, points, close = false) { scenePart(id).setAttribute('d', path(points, close)); }
  function setOpacity(id, value) { scenePart(id).setAttribute('opacity', value.toFixed(3)); }
  function drawGeometry() {
    if (geometryTilt === state.tilt) return;
    geometryTilt = state.tilt;
    const angle = state.tilt * Math.PI / 2;
    const across = Math.cos(angle);
    const elevation = Math.sin(angle);
    project = ([x, lateral, height]) => [x, 160 + lateral * across - height * elevation];
    setOpacity('plan-land', across * .7);
    setOpacity('section-rock', elevation);
    setOpacity('river-bed', elevation);
    setOpacity('lake-section', elevation);
    setOpacity('closed-map', across);
    for (const id of ['closed-wall', 'closed-water', 'closed-edge']) setOpacity(id, elevation);
    setPath('river-area', riverSurface, true);
    setPath('river-bed', [[339, 0, 36], [443, 0, 36], [431, 0, 16], [414, 0, 0], [370, 0, 0], [351, 0, 16]], true);
    setPath('river-guide', midstream);
    setPath('lake-area', lake, true);
    setPath('lake-ripple', ripple);
    const openPath = path(south) + path(north);
    for (const id of ['open-edge', 'open-water']) scenePart(id).setAttribute('d', openPath);
    const buriedPath = path(buried);
    for (const id of ['closed-edge', 'closed-water', 'closed-wall', 'closed-map']) {
      scenePart(id).setAttribute('d', buriedPath);
    }
    [...scenePart('part-marks').children].forEach((mark, i) => place(mark, ...project([south.at(-1), buried[9], north[0]][i])));
  }

  const riverParticles = [...scenePart('river-particles').children];
  const transferParticles = [...scenePart('transfer-particles').children];
  const trace = scenePart('main-trace');
  function drawCrossing() {
    drawGeometry();
    const view = state.tilt === 1 ? 'section' : state.tilt === 0 ? 'plan' : 'angled';
    if (view !== labelView) {
      labelView = view;
      setText($('#view-caption'), crossCopy[view]);
      diagramLabels.hidden = view !== 'section';
    }
    riverParticles.forEach((dot, i) => place(dot, ...project(riverPoint(wrap(state.elapsed / 7.3 + i / 4), 10 * (i - 1.5)))));
    transferParticles.forEach((dot, i) => place(dot, ...project(transferPoint(wrap(state.elapsed / 10 + i / 5 + .1)))));
    const isRiver = state.tracer === 'river';
    const point = isRiver ? riverPoint(wrap(state.elapsed / 7.3 + .08)) : transferPoint(wrap(state.elapsed / 10 + .15));
    place(trace, ...project(point));
  }

  function renderView() {
    setText(viewButton, state.target ? crossCopy.showPlan : crossCopy.showSection);
  }
  function renderPause() { setText(pauseButton, state.playing ? crossCopy.pause : crossCopy.play); }
  function renderTrace() {
    traceButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.tracer === state.tracer)));
    trace.setAttribute('fill', state.tracer === 'river' ? '#ffbe62' : '#77ffec');
  }
  function renderCut() {
    const inspected = sections.findLast(item => state.cut >= item.start);
    setText($('#cut-title'), inspected.title);
    setText($('#cut-detail'), inspected.detail);
    cut.value = state.cut;
    cut.setAttribute('aria-valuetext', Lab.L(inspected.title));
    cutButtons.forEach(b => b.setAttribute('aria-pressed', String(sections.findLast(item => +b.dataset.cut >= item.start) === inspected)));
    place(scenePart('cut-marker'), mix(48, 712, state.cut / 100), 0);
  }
  function updateView(target) {
    state.target = target;
    if (reduceMotion.matches || !state.playing) state.tilt = target;
    renderView();
    drawCrossing();
    scheduleFrame();
  }
  function setCut(value) {
    state.cut = value;
    if (state.target !== 1 || (!state.playing && state.tilt !== 1)) updateView(1);
    else drawCrossing();
    renderCut();
  }
  viewButton.addEventListener('click', () => updateView(1 - state.target));
  traceButtons.forEach(button => button.addEventListener('click', () => {
    state.tracer = button.dataset.tracer;
    renderTrace();
    drawCrossing();
  }));
  cutButtons.forEach(button => button.addEventListener('click', () => setCut(+button.dataset.cut)));
  const saveCut = () => ({ cut: state.cut, tilt: state.tilt, target: state.target });
  function restoreCut(snapshot) {
    Object.assign(state, snapshot);
    renderCut();
    renderView();
    drawCrossing();
  }
  // A pointer edit is provisional until release. Keyboard input commits immediately.
  function trackDrag(control, save, restore, edit) {
    let gesture = null;
    let cancelled = false;
    control.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      cancelled = false;
      gesture = { id: event.pointerId, snapshot: save() };
      if (edit) control.setPointerCapture(event.pointerId);
    });
    if (edit) control.addEventListener('pointermove', event => {
      if (gesture?.id === event.pointerId) edit(event);
    });
    function cancel() {
      if (!gesture) return;
      const { snapshot } = gesture;
      gesture = null;
      cancelled = true;
      restore(snapshot);
    }
    for (const name of ['pointercancel', 'lostpointercapture']) {
      control.addEventListener(name, event => { if (gesture?.id === event.pointerId) cancel(); });
    }
    window.addEventListener('pointerup', event => { if (gesture?.id === event.pointerId) gesture = null; }, true);
    window.addEventListener('blur', cancel);
    window.addEventListener('keydown', event => { if (event.key === 'Escape') cancel(); });
    control.addEventListener('keydown', event => { if (event.key !== 'Escape') cancelled = false; });
    return () => !cancelled;
  }
  function setCutFromPointer(event) {
    const x = new DOMPoint(event.clientX, event.clientY).matrixTransform(scene.getScreenCTM().inverse()).x;
    setCut(Math.round(Math.max(0, Math.min(100, (x - 48) / (712 - 48) * 100))));
  }
  trackDrag(scenePart('cut-marker'), saveCut, restoreCut, setCutFromPointer);
  const acceptCutInput = trackDrag(cut, saveCut, restoreCut);
  cut.addEventListener('input', () => {
    if (acceptCutInput()) setCut(+cut.value);
    else cut.value = state.cut;
  });
  pauseButton.addEventListener('click', () => {
    state.playing = !state.playing;
    renderPause();
    scheduleFrame();
  });
  function restart(play) {
    state = initial(play);
    renderView();
    renderPause();
    renderCut();
    renderTrace();
    drawCrossing();
    scheduleFrame();
  }
  $('#replay-cross').addEventListener('click', () => restart(true));
  $('#reset-cross').addEventListener('click', () => restart(false));

  const level = $('#left-level');
  let leftLevel = +level.defaultValue;
  const rightLevel = 2;
  const feedbackCopy = [
    pair('The right surface is higher. Water flows through the pipe toward the left.', '右槽水位较高，水沿管流向左槽。'),
    pair('The surfaces are level. The flow rate is zero.', '两槽水位相同，流量为零。'),
    pair('The left surface is higher. Water flows through the pipe toward the right.', '左槽水位较高，水沿管流向右槽。')
  ];
  const matchCopy = [pair('Match levels', '调成同一水位'), pair('Restore previous level', '恢复原水位')];
  preRecorded.push(...feedbackCopy, ...matchCopy);
  const tankPath = $('#tank-flow-path');
  const tankLength = tankPath.getTotalLength();
  const tankDots = $$('#tank-particles circle');
  const arrow = $('#flow-arrow');
  let savedLevel = null;
  let flow = 2;
  let flowTime = .1;
  let headPlaying = !reduceMotion.matches;
  const pauseHead = $('#pause-head');
  const rate = difference => 2 * Math.sqrt(Math.abs(difference));
  const plotX = difference => 99 + difference * 67;
  const plotY = value => 106 - value * 22;
  const curve = Array.from({length: 161}, (_, i) => {
    const difference = -1 + i / 40;
    return `${i ? 'L' : 'M'}${plotX(difference).toFixed(2)},${plotY(rate(difference)).toFixed(2)}`;
  });
  $('#chart-curve').setAttribute('d', curve.join(''));

  function drawTankDots() {
    if (flow === 0) return;
    tankDots.forEach((dot, i) => {
      const point = tankPath.getPointAtLength(tankLength * wrap(flowTime + i / tankDots.length));
      place(dot, point.x, point.y);
    });
  }
  function renderLevels() {
    const left = leftLevel;
    level.value = left;
    const difference = left - rightLevel;
    const direction = Math.sign(difference);
    flow = direction * rate(difference);
    const meters = value => `${value.toFixed(2).replace(/0$/, '')} ${Lab.lang === 'zh' ? '米' : 'm'}`;
    const readings = {
      'left-value': meters(left), 'table-left': meters(left), 'table-right': meters(rightLevel),
      'table-difference': (difference > 0 ? '+' : difference < 0 ? '−' : '') + meters(Math.abs(difference)),
      'table-rate': `${Math.abs(flow).toFixed(2).replace(/0$/, '')} ${Lab.lang === 'zh' ? '立方米/秒' : 'm³/s'}`
    };
    for (const [id, text] of Object.entries(readings)) {
      const readout = scenePart(id);
      readout.textContent = text;
      markReadable(readout, text);
    }
    level.setAttribute('aria-valuetext', meters(left));
    const y = 150 - left * 26;
    $('#left-water').setAttribute('y', y);
    $('#left-water').setAttribute('height', 149 - y);
    $('#head-surface').setAttribute('d', `M49 ${y}H157M343 98H451`);
    $('#tank-particles').setAttribute('visibility', direction ? 'visible' : 'hidden');
    arrow.setAttribute('visibility', direction ? 'visible' : 'hidden');
    arrow.setAttribute('transform', `translate(250 194) scale(${direction || 1} 1)`);
    const xPlot = plotX(difference);
    const yPlot = plotY(Math.abs(flow));
    $('#chart-guide').setAttribute('d', `M${xPlot} 106V${yPlot}H32`);
    $('#chart-dot').setAttribute('cx', xPlot);
    $('#chart-dot').setAttribute('cy', yPlot);
    setText($('#head-feedback'), feedbackCopy[direction + 1]);
    $('#equal-level').setAttribute('aria-pressed', String(direction === 0));
    $('#equal-level').disabled = direction === 0 && savedLevel === null;
    setText($('#equal-level'), matchCopy[Number(savedLevel !== null)]);
    drawTankDots();
    scheduleFrame();
  }
  const acceptLevelInput = trackDrag(level, () => ({ leftLevel, savedLevel, flowTime }), snapshot => {
    leftLevel = snapshot.leftLevel;
    savedLevel = snapshot.savedLevel;
    flowTime = snapshot.flowTime;
    renderLevels();
  });
  level.addEventListener('input', () => {
    if (!acceptLevelInput()) {
      level.value = leftLevel;
      return;
    }
    leftLevel = +level.value;
    savedLevel = null;
    renderLevels();
  });
  $('#equal-level').addEventListener('click', () => {
    if (savedLevel === null) {
      if (leftLevel === rightLevel) return;
      savedLevel = leftLevel;
      leftLevel = rightLevel;
    } else {
      leftLevel = savedLevel;
      savedLevel = null;
    }
    renderLevels();
  });
  function renderHeadPause() { setText(pauseHead, headPlaying ? crossCopy.pause : crossCopy.play); }
  pauseHead.addEventListener('click', () => {
    headPlaying = !headPlaying;
    renderHeadPause();
    scheduleFrame();
  });
  function restartHead(play) {
    headPlaying = play && !reduceMotion.matches;
    savedLevel = null;
    leftLevel = +level.defaultValue;
    flowTime = .1;
    renderHeadPause();
    renderLevels();
  }
  $('#reset-head').addEventListener('click', () => restartHead(false));
  $('#replay-head').addEventListener('click', () => restartHead(true));

  let frame = 0;
  let lastTime = null;
  function scheduleFrame() {
    if (frame || document.hidden) return;
    if ((viewInFrame && state.playing) || (headInFrame && flow && headPlaying)) {
      frame = requestAnimationFrame(tick);
    } else {
      lastTime = null;
    }
  }
  function tick(now) {
    frame = 0;
    const dt = lastTime === null ? 0 : Math.min(.045, (now - lastTime) / 1000);
    lastTime = now;
    if (viewInFrame && state.playing) {
      state.elapsed += dt;
      state.tilt = reduceMotion.matches ? state.target : mix(state.tilt, state.target, 1 - Math.exp(-4.1 * dt));
      if (Math.abs(state.tilt - state.target) < .002) state.tilt = state.target;
      drawCrossing();
    }
    if (headInFrame && flow && headPlaying) {
      flowTime = wrap(flowTime + flow * dt * .12);
      drawTankDots();
    }
    scheduleFrame();
  }
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.target === scene) viewInFrame = entry.isIntersecting;
      else headInFrame = entry.isIntersecting;
    }
    scheduleFrame();
  });
  observer.observe(scene);
  observer.observe($('#head-scene'));
  document.addEventListener('visibilitychange', () => { lastTime = null; scheduleFrame(); });
  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) {
      state.playing = false;
      headPlaying = false;
      state.tilt = state.target;
      renderPause();
      renderHeadPause();
      drawCrossing();
    }
    scheduleFrame();
  });

  const stops = {
    yangtze: pair('The route draws water from the lower Yangtze near Jiangdu, Jiangsu. Pumps lift it in stages.', '东线在江苏江都附近从长江下游取水，再由沿线泵站逐级提水。'),
    lake: pair('Dongping Lake is south of the Yellow River. Water leaves through a gate into the south canal.', '东平湖位于黄河南侧。湖水经出湖闸进入南干渠。'),
    crossing: pair('The buried route passes beneath the river between Dongping and Dong’e counties in Shandong.', '工程连接山东省东平县和东阿县。调水从黄河河床下方通过。'),
    north: pair('On the north bank, water returns to an open canal and continues into northern Shandong.', '调水在北岸回到明渠，继续沿输水干渠进入鲁北地区。')
  };
  const stopButtons = $$('[data-stop]');
  let selectedStop = 'lake';
  preRecorded.push(...Object.values(stops));
  function renderStop() {
    stopButtons.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.stop === selectedStop)));
    setText($('#route-detail'), stops[selectedStop]);
  }
  stopButtons.forEach(button => button.addEventListener('click', () => {
    selectedStop = button.dataset.stop;
    renderStop();
  }));

  const question = (q, options, explain) => ({ q: pair(...q), options: options.map(o => pair(...o)), answer: 0, explain: pair(...explain) });
  const quiz = [
    question(['Which place feeds the approach to the crossing?', '哪一处给穿黄工程南干渠供水？'],
      [['Dongping Lake', '东平湖'], ['The Yellow River channel', '黄河河道'], ['The north canal', '北岸输水渠']],
      ['Water leaves Dongping Lake through a gate and enters the south canal.', '湖水经出湖闸进入南干渠。']),
    question(['Where is the transfer water directly below the Yellow River?', '调水经过黄河正下方时，在哪种设施里？'],
      [['Inside an enclosed tunnel', '封闭的隧洞'], ['In an open canal', '露天的明渠'], ['In the river channel', '黄河河道']],
      ['The tunnel carries transfer water below the riverbed, while river water flows overhead.', '隧洞在河床下面输水，黄河水沿上方河道流过。']),
    question(['Which sequence follows transfer water toward the north?', '哪项顺序符合调水北上的路线？'],
      [['South open canal → enclosed conduit → north open canal', '南岸明渠 → 封闭管道 → 北岸明渠'], ['Enclosed conduit → Yellow River channel → south open canal', '封闭管道 → 黄河河道 → 南岸明渠'], ['North open canal → enclosed conduit → south open canal', '北岸明渠 → 封闭管道 → 南岸明渠']],
      ['The water enters a buried pipe on the south bank. It returns to an open canal on the north bank.', '调水在南岸进入封闭管道，到北岸又回到明渠。']),
    question(['Which view best shows that the tunnel lies below the riverbed?', '哪种图最能说明隧洞在黄河河床下方？'],
      [['The cutaway', '剖面图'], ['The plan view', '俯视图'], ['The route schematic', '线路示意图']],
      ['The cutaway shows the heights of the riverbed and tunnel in the same picture.', '剖面图把河床和隧洞的高低位置画在同一幅图里。']),
    question(['The left tank is at 3 m and the right at 2 m. Which way does water flow?', '左槽水位 3 米，右槽 2 米。水向哪边流？'],
      [['Toward the right tank', '流向右槽'], ['Toward the left tank', '流向左槽'], ['The flow rate is zero', '流量为零']],
      ['The left surface is 1 m higher. That difference drives the flow toward the right.', '左槽水面高出 1 米。这一水位差推动水流向右槽。']),
    question(['What happens in the tank model when the water surfaces are level?', '模型中两槽水位相同时，水流怎样变化？'],
      [['The flow rate drops to zero.', '流量降为零。'], ['Flow speeds up toward the right.', '向右的水流加快。'], ['Flow speeds up toward the left.', '向左的水流加快。']],
      ['The height difference is zero, so the water levels no longer drive flow.', '两端水位相同，水位差为零，水就停止流动。']),
    question(['Which source gives the real tunnel’s inside diameter?', '哪份资料给出了实际隧洞的内径？'],
      [['Appendix A of the Shandong engineering standard', '山东地方标准附录 A'], ['The moving dots in the cutaway', '剖面图里的移动亮点'], ['The left tank’s water level', '模型中左槽的水位']],
      ['The appendix gives a diameter of 7.50 m. The model drawings use illustrative dimensions.', '附录记载内径为 7.50 米。模型里的尺寸只用于示意。']),
    question(['What does the figure 7.87 km measure?', '7.87 千米指的是什么？'],
      [['The length of the crossing works, including the approaches', '包括两岸连接段在内的穿黄工程全长'], ['The tunnel’s diameter', '穿黄隧洞的内径'], ['The length of the entire Eastern Route', '南水北调东线全长']],
      ['The crossing works run for 7.87 km. The tunnel is one part of that length.', '穿黄工程全长 7.87 千米，隧洞只是其中一段。'])
  ];
  const quizHost = $('#cross-quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const quizQuestion = $('.qtext');
  const quizFeedback = $('.feedback');
  const quizExplanation = $('.explain');
  const quizNext = $('.qnext');
  quizQuestion.tabIndex = -1;
  quizExplanation.id = 'quiz-explanation';
  quizFeedback.setAttribute('role', 'status');
  quizFeedback.setAttribute('aria-describedby', quizExplanation.id);
  quizFeedback.tabIndex = -1;
  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) quizFeedback.focus();
    if (event.target === quizNext) quizQuestion.focus();
  });
  function bindQuizRead() {
    const counter = quizQuestion.querySelector('small');
    if (counter) {
      const progress = Lab.mixText(counter);
      const questionText = Lab.mixText(quizQuestion).slice(progress.length).trim();
      quizQuestion.dataset.readPara = JSON.stringify([...clip(progress), ...clip(questionText)]);
    } else markReadable(quizQuestion, Lab.mixText(quizQuestion));
    for (const el of [...quizHost.querySelectorAll('.opt'), quizExplanation, quizNext]) {
      markReadable(el, Lab.mixText(el));
    }
    const feedback = Lab.mixText(quizFeedback);
    const wrong = Lab.L(Lab.UI.wrong).trim();
    if (feedback.startsWith(wrong)) {
      quizFeedback.dataset.readPara = JSON.stringify([wrong, ...clip(feedback.slice(wrong.length).trim())]);
    } else markReadable(quizFeedback, feedback);
  }
  quizHost.addEventListener('click', bindQuizRead);
  preRecorded.push(Lab.UI.right, pair(Lab.UI.wrong.en.trim(), Lab.UI.wrong.zh.trim()), Lab.UI.nextQ, Lab.UI.again);
  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    Lab.registerPool(() => {
      const total = quiz.length;
      const progress = quiz.map((_, i) => Lab.L(Lab.UI.q).replace('{n}', i + 1).replace('{t}', total));
      const scores = Array.from({ length: total + 1 }, (_, i) => Lab.L(Lab.UI.done).replace('{s}', i).replace('{t}', total));
      const questions = quiz.flatMap(item => [item.q, ...item.options, item.explain].map(Lab.L));
      return [...progress, ...scores, ...questions].flatMap(text => clip(text).map(part => [part, Lab.lang]));
    });
  }

  const staticText = $$('.cross-hero [data-zh], .cross-main [data-zh]')
    .filter(el => !el.classList.contains('cross-sr') &&
      !['turn-view', 'view-caption', 'pause-cross', 'cut-title', 'cut-detail', 'head-feedback', 'equal-level', 'pause-head', 'route-detail'].includes(el.id))
    .map(el => ({ el, copy: pair(el.textContent.trim(), el.dataset.zh) }));
  const license = $('.route-photo a');
  const axisTicks = [...new Set($$('.chart-ticks text').map(el => el.textContent))];
  Lab.readAll(() => [...staticText.map(item => item.copy), ...preRecorded, pair(license.textContent, license.textContent),
    ...axisTicks.map(tick => pair(tick, tick))]
    .flatMap(copy => clip(Lab.L(copy)).map(text => [text, Lab.lang])));
  Lab.onLang(() => {
    staticText.forEach(({ el, copy }) => markReadable(el, Lab.L(copy)));
    markReadable(license, license.textContent);
    const img = $('.route-photo img');
    img.alt = Lab.lang === 'zh' ? img.dataset.altZh : 'Water and homes along Dongping Lake’s south shore';
    document.title = `${Lab.mixText($('.cross-hero h1'))} · ${Lab.L(Lab.UI.home)}`;
    $('meta[name=description]').content = Lab.mixText($('.cross-hero .lead'));
    // The closing panel already provides the bilingual curriculum reference.
    $('.lab-footer > p')?.remove();
    renderView();
    labelView = null;
    drawCrossing();
    renderPause();
    renderHeadPause();
    renderTrace();
    renderCut();
    renderLevels();
    renderStop();
    bindQuizRead();
  });
  drawCrossing();
  scheduleFrame();
})();
