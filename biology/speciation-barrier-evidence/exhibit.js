(() => {
  const { size, limit, initial, next, replay, stripedCrossers } = RiverModel;
  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const labelOf = element => pair(element.dataset.en ?? element.textContent.trim(), element.dataset.zh);
  const words = {
    title: pair('What happens when a river separates beetles?', '甲虫被河流隔开后会怎样？'),
    pause: pair('Pause', '暂停'),
    play: pair('Play generations', '播放世代变化'),
    replay: pair('Replay generations', '重播世代变化'),
    bridgeIn: pair('Bridge in place', '已搭桥'),
    bridgeOut: pair('River blocks crossing', '河流阻隔两岸'),
    mapLabel: pair('Island model', '岛屿模型'),
    records: pair('Breeding records after contact', '重新接触后的繁殖记录'),
    steps: pair('Stages in the record', '记录中的三个阶段'),
    field: pair('Daphne Major timeline', '达夫尼岛研究时间线'),
    fullscreen: pair('Full screen', '全屏'),
    exitFullscreen: pair('Exit full screen', '退出全屏'),
    photo: pair('A medium ground finch perched among green leaves', '一只中地雀栖在绿叶间'),
    speechUnavailable: pair('Audio is unavailable. The readings are shown here.', '暂时无法朗读，可以在这里查看读数。')
  };
  const live = {
    generation: pair('Generation {generation}', '第 {generation} 代'),
    share: pair('{count} of {size}', '{size} 只中有 {count} 只'),
    island: pair(
      'Generation {generation}. {crossing}. The west has {west} striped beetles. The east has {east}. The gap is {gap}.',
      '第 {generation} 代。{crossing}。西岸有 {west} 只条纹甲虫。东岸有 {east} 只。相差 {gap} 只。'
    ),
    comparison: pair(
      'Generation {generation}. Without a bridge, the west has {apartWest} striped beetles and the east has {apartEast}. The gap is {apartGap}. With a bridge throughout, the counts are {linkedWest} west and {linkedEast} east. The gap is {linkedGap}.',
      '第 {generation} 代。始终无桥时，西岸有 {apartWest} 只条纹甲虫，东岸有 {apartEast} 只，相差 {apartGap} 只。始终有桥时，西岸有 {linkedWest} 只，东岸有 {linkedEast} 只，相差 {linkedGap} 只。'
    ),
    evidence: pair(
      '{record}. {stage}. {mixed} of ten opposite-bank pairs and {same} of ten same-bank pairs on each bank. {caption}',
      '{record}。{stage}。不同岸配对有 {mixed} 对。每一岸的同岸配对有 {same} 对。各组原有 10 对。{caption}'
    )
  };
  const controlCounts = [9, 9, 8];
  const records = [
    [
      [8, pair('Most pairs from opposite banks mated.', '不同岸的配对中，大多数能交配。')],
      [7, pair('Most pairs from opposite banks had offspring that reached adulthood.', '不同岸的配对中，大多数有后代长成了成虫。')],
      [6, pair('Some offspring from opposite-bank pairs could reproduce. Gene flow is still possible.', '不同岸配对的部分后代能繁殖。两个种群仍有机会交换基因。')]
    ],
    [
      [8, pair('As in Record A, most pairs from opposite banks mated.', '与记录甲一样，不同岸的配对中，大多数能交配。')],
      [7, pair('Both records show the same number of pairs with offspring that reached adulthood.', '到这一步，两份记录仍相同。有后代长成成虫的对数一样。')],
      [0, pair('Only young from same-bank pairs could reproduce. The barrier appeared after mating.', '只有同岸配对的后代能继续繁殖。这说明繁殖在交配后受阻。')]
    ]
  ];
  const quiz = [
    {
      q: pair('Beetles from opposite banks regularly mate and have fertile young. How can we describe them?', '两岸甲虫经常能交配，并产生可育后代。怎样描述它们？'),
      options: [pair('Two populations of one species', '同一物种的两个种群'), pair('Two species because they live apart', '两个物种，因为它们分开生活'), pair('One beetle population with no variation', '一个没有变异的种群')],
      answer: 0,
      explain: pair('A population is a local group. Regularly producing fertile offspring supports treating these groups as one species.', '种群是同种生物在一定区域内的所有个体。两岸的甲虫经常能产生可育后代，因此可以把它们归为同一物种。')
    },
    {
      q: pair('Which event actually moves genes into the east-bank population?', '哪件事真正把基因带入了东岸种群？'),
      options: [pair('A beetle crosses and returns right away', '一只甲虫过河后马上返回'), pair('A west-bank beetle has offspring on the east bank', '一只西岸甲虫在东岸留下后代'), pair('The bridge stays in place through winter', '小桥整个冬天都在河上')],
      answer: 1,
      explain: pair('Migrants contribute to gene flow when they pass genes to offspring in the other population.', '迁入的个体把基因传给另一个种群中的后代，才实现了基因交流。')
    },
    {
      q: pair('Why do stripes become more common in the west in the model?', '在模型中，为什么西岸的条纹甲虫越来越常见？'),
      options: [pair('Spots turn into stripes as adults age', '成虫变老时，斑点变成了条纹'), pair('Striped beetles leave the east bank in every generation', '每一代都有条纹甲虫从东岸迁走'), pair('Striped beetles are better hidden and leave more offspring', '条纹甲虫更难被发现，留下的后代更多')],
      answer: 2,
      explain: pair('When inherited traits affect reproduction, their frequency can change across generations. This is natural selection.', '可遗传的性状影响繁殖时，这些性状在种群中的比例会随世代变化。这就是自然选择。')
    },
    {
      q: pair('At generation four the striped counts are 16 and 0 without a crossing. What is the gap?', '始终无桥时，第 4 代的两岸分别有 16 只和 0 只条纹甲虫。相差几只？'),
      options: [pair('Zero', '0 只'), pair('Eight', '8 只'), pair('Sixteen', '16 只')],
      answer: 2,
      explain: pair('Both counts refer to the same generation. Subtract zero from sixteen to compare the two banks.', '两个数字来自同一代。用 16 减去 0，就得到两岸的数量差。')
    },
    {
      q: pair('At generation four the banks have 16 and 0 striped beetles. Restore the bridge. What happens next?', '第 4 代两岸分别有 16 只和 0 只条纹甲虫。此时搭桥，下一代会怎样？'),
      options: [pair('The gap shrinks as the model exchanges offspring', '模型交换部分后代，数量差缩小'), pair('The gap grows immediately', '数量差立即增大'), pair('There are two species as soon as the bridge opens', '通桥时立刻形成两个物种')],
      answer: 0,
      explain: pair('Four offspring from each bank switch sides. The stripe counts change from 16 and 0 to 12 and 4.', '每岸各有 4 只后代到对岸。条纹甲虫的数量从 16 和 0 变为 12 和 4。')
    },
    {
      q: pair('Which evidence best supports reproductive isolation after the river recedes?', '河水退去后，哪项证据最能支持存在生殖隔离？'),
      options: [pair('The adults still have different patterns', '两岸成虫的花纹仍然不同'), pair('Mixed-bank young cannot reproduce, while same-bank young can', '不同岸配对的后代无法繁殖，同岸配对的后代可以繁殖'), pair('Both groups find a place to live', '两群甲虫都找到了栖息地')],
      answer: 1,
      explain: pair('Only same-bank young can reproduce. The difference points to a breeding barrier between banks after mating.', '只有同岸配对的后代能继续繁殖。这一差异表明，不同岸的甲虫交配后，繁殖过程受阻。')
    },
    {
      q: pair('Why do both replays start with eight striped beetles on each bank?', '为什么两条回放路线都从每岸 8 只条纹甲虫开始？'),
      options: [pair('To keep the same starting point when comparing the bridge', '比较有桥和无桥时，让两次模拟的起点相同'), pair('Because wild beetles always come in equal groups', '因为野生甲虫的两种花纹总是各占一半'), pair('To stop natural selection from taking place', '为了让自然选择停止')],
      answer: 0,
      explain: pair('The two runs share the same starting traits and selection rules. Changing only the crossing lets you compare its effect.', '两次模拟的起始性状和选择规则都相同。只改变是否通桥，才能比较小桥对结果的影响。')
    },
    {
      q: pair('Two groups meet again and regularly have fertile young together. What does this show?', '两个种群重新接触后，经常产生能繁殖的后代。这说明什么？'),
      options: [pair('The river never limited movement', '河流从未阻碍过迁移'), pair('Their offspring all look the same', '它们的后代看起来都一样'), pair('Gene flow is possible after contact', '重新接触后可以发生基因交流')],
      answer: 2,
      explain: pair('A geographic barrier can reduce gene flow long before reproductive isolation evolves. If reproductive isolation has not developed, the populations can exchange genes when they meet again.', '地理屏障可以先减少基因交流。若生殖隔离还未形成，两个种群重新接触后，基因仍可交流。')
    }
  ];

  const historyInput = $('generation');
  const compareInput = $('compareGen');
  const map = $('riverMap');
  const bridge = $('bridge');
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const replays = { apart: replay(false), linked: replay(true) };
  const meters = new Map();
  let history = [{ counts: initial, connected: false }];
  let generation = 0;
  let running = false;
  let inView = false;
  let untouched = true;
  let timer = 0;
  let stopAt = limit;
  let record = 0;
  let drag = null;
  let ignorePointerClick = false;

  const gap = ([west, east]) => Math.abs(west - east);
  const current = () => history[generation];
  const crossing = () => current().connected ? words.bridgeIn : words.bridgeOut;

  function meter(id, count) {
    const host = $(id);
    if (!meters.has(host)) {
      const dots = Array.from({ length: size }, () => document.createElement('i'));
      host.append(...dots);
      meters.set(host, dots);
    }
    meters.get(host).forEach((segment, index) => {
      segment.className = index < count ? 'striped' : 'spotted';
    });
  }

  function render(travelers = null) {
    const state = current();
    const [west, east] = state.counts;
    const gapCount = gap(state.counts);
    map.dataset.connected = String(state.connected);
    bridge.setAttribute('aria-pressed', String(state.connected));
    $('run').textContent = Lab.L(running ? words.pause : generation === limit ? words.replay : words.play);
    $('next').setAttribute('aria-disabled', String(generation === limit));
    $('genNumber').value = generation;
    historyInput.max = history.length - 1;
    historyInput.value = generation;
    historyInput.setAttribute('aria-valuetext', Lab.fmt(live.generation, { generation }));
    const status = Lab.L(crossing());
    if ($('crossingStatus').textContent !== status) $('crossingStatus').textContent = status;
    $('westReading').textContent = Lab.fmt(live.share, { count: west, size });
    $('eastReading').textContent = Lab.fmt(live.share, { count: east, size });
    $('gapReading').textContent = gapCount;
    meter('westMeter', west);
    meter('eastMeter', east);
    RiverIsland.show(state.counts, state.connected, running && inView, travelers);
  }

  function advance() {
    if (generation === limit) return;
    const { counts, connected } = current();
    if (generation === history.length - 1) {
      history.push({ counts: next(counts, connected), connected });
    }
    const travelers = connected ? next(counts, false).map(count => stripedCrossers(count) >= 2) : null;
    generation++;
    if (generation >= stopAt) running = false;
    render(travelers);
  }

  function schedule() {
    clearTimeout(timer);
    if (!running || !inView || document.hidden) return;
    timer = setTimeout(() => {
      advance();
      schedule();
    }, 2150);
  }

  function setRunning(value) {
    running = value;
    render();
    schedule();
  }

  function takeControl() {
    untouched = false;
    stopAt = limit;
    setRunning(false);
  }

  function islandReading() {
    const [west, east] = current().counts;
    return Lab.fmt(live.island, { generation, crossing: Lab.L(crossing()), west, east, gap: gap(current().counts) });
  }

  function speakReading(button, reading) {
    const notice = button.closest('.river-console,.compare-card,.contact-console').querySelector('.speech-notice');
    notice.textContent = '';
    if (window.speechSynthesis && window.SpeechSynthesisUtterance) {
      Lab.speak(reading, { inner: true });
    } else {
      notice.textContent = Lab.L(words.speechUnavailable);
    }
  }

  function setCrossing(connected) {
    takeControl();
    if (connected !== current().connected) {
      history.length = generation + 1;
      current().connected = connected;
    }
    render();
  }

  function targetPosition(event) {
    const box = map.getBoundingClientRect();
    return {
      x: (event.clientX - box.left) / box.width,
      y: (event.clientY - box.top) / box.height
    };
  }

  const atCrossing = ({ x, y }) => Math.abs(x - .5) < .12 && Math.abs(y - .54) < .13;

  bridge.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    ignorePointerClick = false;
    takeControl();
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false };
    bridge.setPointerCapture(event.pointerId);
  });
  bridge.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved && Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
    drag.moved = true;
    const { x, y } = targetPosition(event);
    const insetX = bridge.offsetWidth / (2 * map.clientWidth);
    const insetY = bridge.offsetHeight / (2 * map.clientHeight);
    bridge.classList.add('dragging');
    map.dataset.drop = String(atCrossing({ x, y }));
    bridge.style.left = Math.min(1 - insetX, Math.max(insetX, x)) * 100 + '%';
    bridge.style.top = Math.min(1 - insetY, Math.max(insetY, y)) * 100 + '%';
  });
  function finishDrag(event, drop) {
    if (drag?.id !== event.pointerId) return;
    ignorePointerClick = drag.moved || !drop;
    if (drag.moved && drop) {
      const { x, y } = targetPosition(event);
      if (x >= 0 && x <= 1 && y >= 0 && y <= 1) setCrossing(atCrossing({ x, y }));
    }
    drag = null;
    bridge.classList.remove('dragging');
    delete map.dataset.drop;
    bridge.style.removeProperty('left');
    bridge.style.removeProperty('top');
  }
  bridge.addEventListener('pointerup', event => finishDrag(event, true));
  bridge.addEventListener('pointercancel', event => finishDrag(event, false));
  bridge.addEventListener('lostpointercapture', event => finishDrag(event, false));
  bridge.addEventListener('click', event => {
    if (!ignorePointerClick || event.detail === 0) setCrossing(!current().connected);
    ignorePointerClick = false;
  });
  $('run').addEventListener('click', () => {
    untouched = false;
    stopAt = limit;
    if (generation === limit) generation = 0;
    setRunning(!running);
  });
  $('next').addEventListener('click', () => {
    if (generation === limit) return;
    takeControl();
    advance();
    $('generationAnnouncement').textContent = islandReading();
  });
  $('reset').addEventListener('click', () => {
    takeControl();
    history = [{ counts: initial, connected: false }];
    generation = 0;
    render();
    $('generationAnnouncement').textContent = islandReading();
  });
  $('loadExample').addEventListener('click', () => {
    takeControl();
    generation = 4;
    history = replays.apart.slice(0, generation + 1).map(counts => ({ counts, connected: false }));
    render();
    bridge.focus();
  });
  historyInput.addEventListener('input', () => {
    generation = Number(historyInput.value);
    takeControl();
  });
  $('listen').addEventListener('click', event => {
    takeControl();
    speakReading(event.currentTarget, islandReading());
  });
  document.addEventListener('visibilitychange', schedule);
  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches) setRunning(false);
  });

  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    RiverIsland.visible(inView);
    if (inView && untouched && !motionPreference.matches) {
      untouched = false;
      stopAt = 6;
      setRunning(true);
    } else {
      render();
      schedule();
    }
  }, { threshold: .2 }).observe(map);

  function renderComparison() {
    const selected = Number(compareInput.value);
    $('compareNumber').value = selected;
    compareInput.setAttribute('aria-valuetext', Lab.fmt(live.generation, { generation: selected }));
    for (const [name, frames] of Object.entries(replays)) {
      const [west, east] = frames[selected];
      meter(name + 'West', west);
      meter(name + 'East', east);
      $(name + 'WestText').textContent = Lab.fmt(live.share, { count: west, size });
      $(name + 'EastText').textContent = Lab.fmt(live.share, { count: east, size });
      $(name + 'Gap').textContent = gap(frames[selected]);
    }
  }
  compareInput.addEventListener('input', renderComparison);
  $('hearComparison').addEventListener('click', event => {
    const generation = Number(compareInput.value);
    const apart = replays.apart[generation];
    const linked = replays.linked[generation];
    speakReading(event.currentTarget, Lab.fmt(live.comparison, {
      generation, apartWest: apart[0], apartEast: apart[1], apartGap: gap(apart),
      linkedWest: linked[0], linkedEast: linked[1], linkedGap: gap(linked)
    }));
  });

  const stageButtons = ['stepMating', 'stepYoung', 'stepFertile'].map($);
  const recordButtons = ['recordA', 'recordB'].map($);
  const evidenceGroups = ['mixed', 'same'].map(name => {
    const dots = Array.from({ length: 10 }, () => document.createElement('i'));
    $(name + 'Dots').append(...dots);
    return { dots, count: $(name + 'Count') };
  });
  let selectedStage = 0;
  function renderEvidence() {
    recordButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === record)));
    stageButtons.forEach((button, index) => button.setAttribute('aria-pressed', String(index === selectedStage)));
    const [mixed, caption] = records[record][selectedStage];
    [mixed, controlCounts[selectedStage]].forEach((count, index) => {
      const group = evidenceGroups[index];
      group.dots.forEach((dot, pairIndex) => dot.classList.toggle('filled', pairIndex < count));
      group.count.textContent = Lab.fmt(live.share, { count, size: group.dots.length });
    });
    $('evidenceOutcome').textContent = Lab.L(caption);
  }
  recordButtons.forEach((button, index) => button.addEventListener('click', () => {
    record = index;
    renderEvidence();
  }));
  stageButtons.forEach((button, index) => button.addEventListener('click', () => {
    selectedStage = index;
    renderEvidence();
  }));
  $('hearEvidence').addEventListener('click', event => {
    const [mixed, caption] = records[record][selectedStage];
    speakReading(event.currentTarget, Lab.fmt(live.evidence, {
      record: Lab.L(labelOf(recordButtons[record])),
      stage: Lab.L(labelOf(stageButtons[selectedStage])),
      mixed, same: controlCounts[selectedStage], caption: Lab.L(caption)
    }));
  });

  const contactShowcase = $('contactShowcase');
  const contactObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    contactShowcase.classList.add('arrive');
    contactObserver.disconnect();
  }, { threshold: .3 });
  contactObserver.observe(contactShowcase);

  const timelineButtons = [...$('fieldTimeline').querySelectorAll('button')];
  const timelineEntries = [...document.querySelectorAll('.field-entry p')];
  timelineButtons.forEach((button, index) => button.addEventListener('click', () => {
    timelineButtons.forEach((stop, stopIndex) => {
      stop.setAttribute('aria-pressed', String(stopIndex === index));
      timelineEntries[stopIndex].hidden = stopIndex !== index;
    });
  }));

  function textRows(items) {
    return items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  }

  const staticText = Array.from(document.querySelectorAll('.river-hero [data-zh], #riverLesson [data-zh]'), labelOf);
  const { right, wrong, nextQ, again } = Lab.UI;
  const quizText = quiz.flatMap(({ q, options, answer, explain }) => [
    q, ...options, explain, pair(wrong.en + options[answer].en, wrong.zh + options[answer].zh)
  ]);
  Lab.readAll(() => textRows([
    ...staticText,
    ...Object.values(words),
    ...records.flatMap(steps => steps.map(([, caption]) => caption)),
    right, nextQ, again
  ]));
  Lab.readAll(() => {
    const caption = Lab.readUnits(document.querySelector('.finch-card figcaption'));
    return caption ? caption.parts.map(text => [text, caption.lang]) : [];
  });
  if (Lab.collectAll) Lab.registerPool(textRows(quizText));

  Lab.ready(() => {
    // Direct visits can use the topic's breadcrumb before the hub publishes its card.
    const crumb = document.querySelector('.lab-nav .crumb');
    const topic = Lab.subject?.all?.find(item => item.id === document.body.dataset.topic);
    if (crumb && !Lab.topic && topic) {
      const item = document.createElement('span');
      const label = document.createElement('span');
      item.className = 't';
      label.textContent = Lab.L(words.title);
      label.dataset.en = words.title.en;
      label.dataset.zh = words.title.zh;
      item.append('/ ', label);
      crumb.append(item);
    }
    const quizHost = $('riverQuiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = quizHost.querySelector('.qtext');
    const feedback = quizHost.querySelector('.feedback');
    const explanation = quizHost.querySelector('.explain');
    explanation.id = 'riverQuizExplanation';
    question.tabIndex = feedback.tabIndex = -1;
    feedback.setAttribute('aria-describedby', explanation.id);
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus({ preventScroll: true });
      if (event.target.closest('.qnext')) question.focus();
    });
  });
  Lab.onLang(() => {
    document.title = Lab.L(words.title) + ' · ' + Lab.L(Lab.UI.home);
    $('records').setAttribute('aria-label', Lab.L(words.records));
    $('evidenceSteps').setAttribute('aria-label', Lab.L(words.steps));
    $('fieldTimeline').setAttribute('aria-label', Lab.L(words.field));
    map.setAttribute('aria-label', Lab.L(words.mapLabel));
    $('finchPhoto').alt = Lab.L(words.photo);
    $('generationAnnouncement').textContent = '';
    document.querySelectorAll('.speech-notice').forEach(notice => {
      if (notice.textContent) notice.textContent = Lab.L(words.speechUnavailable);
    });
    render();
    renderComparison();
    renderEvidence();
  });
})();
