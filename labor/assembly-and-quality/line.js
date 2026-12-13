(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const windowSeconds = 60;
  const times = [6, 8, 10, 12];
  const kits = [
    { width: 49, guidedWidth: 49, secure: true },
    { width: 52, guidedWidth: 52, secure: true },
    { width: 53, guidedWidth: 51, secure: true },
    { width: 48, guidedWidth: 48, secure: true },
    { width: 50, guidedWidth: 50, secure: false },
    { width: 47, guidedWidth: 49, secure: true },
    { width: 51, guidedWidth: 51, secure: true },
    { width: 50, guidedWidth: 50, secure: true }
  ];
  const stationOrder = ['prepare', 'assemble', 'inspect'];
  const text = {
    flowStart: pair('Start with what the assembler needs in hand.', '先想想装配员开工前需要拿到什么。'),
    flowNext: pair('The kits are ready. What should happen to the pieces next?', '套件备好了。接下来怎样处理这些零件？'),
    flowInspect: pair('The boxes are assembled. What has to happen before they can ship?', '盒子装好了。放行之前还要做什么？'),
    flowDone: pair('In order: prepare the kits, assemble the boxes, then inspect them before shipping.', '工序排对了：先备料，再装配，最后检验，合格后才能放行。'),
    flowRetry: pair('That station still needs the previous step to happen. Try the one that supplies it.', '这道工序还缺上一步的成果。试试先做哪一步。'),
    firstRun: pair('Run the baseline batch', '运行对照批次'),
    trialRun: pair('Run a trial batch', '运行试验批次'),
    baseline: pair('Baseline batch', '对照批次'),
    trial: pair('Trial batch', '试验批次'),
    lineReady: pair('Run the first batch to see where time goes. Then inspect the boxes that made it through in time.', '先运行一批，看看时间花在哪里。然后复核在时限内完成检验的盒子。'),
    lineInspect: pair('The 60 seconds are up. Review the measurements for each box that finished inspection.', '60 秒到了。请逐个核对已完成检验的盒子。'),
    lineSaved: pair('Batch recorded. Change a setting and run a trial to compare.', '本批结果已记录。改变一个条件，再运行一批来比较。'),
    compareUpdated: pair('Trial recorded. Try another change to replace the trial result.', '试验结果已记录。可以再改一个条件，用新结果替换这次试验。'),
    resetDone: pair('Both results cleared and the starting settings restored.', '两批结果已清除，并已恢复起始设置。'),
    assemblySlow: pair('Assembly is the bottleneck. Inspection has gaps while it waits for assembled boxes.', '装配是瓶颈。检验员要等盒子装好，因此检验时间条上有空白。'),
    inspectionSlow: pair('Inspection is the bottleneck. Some assembled boxes have to wait for the inspector.', '检验是瓶颈。有些盒子装好后必须排队等待检验。'),
    balanced: pair('The station times match. After the first box arrives, inspection can keep up with assembly.', '两站用时相同。第一个盒子到达后，检验就能跟上装配。'),
    finishTime: pair('First inspection finished after {n} seconds.', '第一个盒子在第 {n} 秒完成检验。'),
    piece: pair('Box {n} of {t} to review', '复核第 {n} 个盒子，共 {t} 个'),
    width: pair('{n} mm', '{n} 毫米'),
    secure: pair('All secure', '全部牢固'),
    loose: pair('A tab is loose', '有插片松动'),
    inspectPrompt: pair('Compare both readings with the tolerance card.', '请对照质量要求，核对宽度和插片。'),
    passed: pair('Accept it. The width is within range and all tabs are secure.', '可以放行。宽度在允许范围内，插片也都牢固。'),
    widthDefect: pair('Hold it for rework. The width is outside the inclusive 48–52 mm range.', '留待返工。宽度超出了 48 到 52 毫米的允许范围。'),
    tabDefect: pair('Hold it for rework. Even with the right width, a loose tab can let the box come apart.', '留待返工。即使宽度合格，插片松动也可能使盒子散开。'),
    tryAgain: pair('Check again. Look at both the width and the tabs, then revise your decision.', '再检查一下。对照宽度和插片的要求，重新判断。'),
    nextBox: pair('Review next box', '复核下一个盒子'),
    record: pair('Record this batch', '记录本批结果'),
    waitForTrial: pair('The baseline is ready. Try changing one setting to see what changes in the results.', '对照批次已记录。试着只改一个条件，看看结果有什么变化。'),
    moreAccepted: pair('The trial yielded more usable boxes in one minute.', '试验批次在一分钟内做出了更多合格盒子。'),
    fewerAccepted: pair('The trial yielded fewer usable boxes in one minute.', '试验批次在一分钟内做出的合格盒子更少了。'),
    sameAccepted: pair('Both batches yielded the same number of usable boxes. Compare how many were inspected and how many needed rework.', '两批的合格数相同。再比较已检数和返工数。'),
    guided: pair('Assembly {a} s · inspection {i} s · with folding guide', '装配 {a} 秒 · 检验 {i} 秒 · 使用折叠定位板'),
    unguided: pair('Assembly {a} s · inspection {i} s · without folding guide', '装配 {a} 秒 · 检验 {i} 秒 · 未使用折叠定位板'),
    checked: pair('Inspected in 60 s', '60 秒内已检'),
    accepted: pair('Accepted', '合格'),
    rework: pair('Held for rework', '留待返工'),
    unfinished: pair('Unfinished at 60 s', '60 秒内未检完'),
    yield: pair('Inspection yield', '检验合格率'),
    percent: pair('{n}%', '{n}%'),
    footer: pair('Curriculum: labor education, industrial production', '对应课程：劳动教育，工业生产劳动'),
    voice: pair('Read-aloud voice', '朗读声音'),
    stopTolerance: pair('■ Stop reading', '■ 停止朗读')
  };
  const flowSteps = [text.flowStart, text.flowNext, text.flowInspect, text.flowDone];

  function question(q, options, explain) {
    return { q, options, answer: 0, explain };
  }

  const quiz = [
    question(pair('Which sequence can get a cardboard organizer ready to ship?', '怎样安排工序，才能把纸板收纳盒做好并放行？'), [
      pair('Prepare the kit, assemble it, then inspect the finished box.', '先备料，再装配，最后检验成品。'),
      pair('Inspect the finished box, then assemble it.', '先检验成品，再装配。'),
      pair('Assemble the box before gathering any parts.', '先装配，再准备零件。'),
      pair('Prepare the kit, then ship it as a finished box.', '备好套件就当成成品放行。')
    ], pair('The assembler needs a complete cardboard kit. Once the box is assembled, it must pass inspection before it can ship.', '装配员先拿到配好的纸板套件。盒子装好后先检验，合格才能放行。')),
    question(pair('Assembly takes 6 seconds per box. Inspection takes 10 seconds. Where can a queue form?', '装配一个盒子用 6 秒，检验用 10 秒。哪里可能排队？'), [
      pair('Before inspection', '检验前'), pair('After inspection', '检验后'),
      pair('Before assembly because inspection is faster', '装配前，因为检验更快'),
      pair('Nowhere, because there are two stations', '不会排队，因为有两个工位')
    ], pair('Assembly supplies boxes faster than inspection can check them. The queue forms in front of the slower station.', '装好的盒子到达得比检验完成得快，因此会在较慢的检验站前排队。')),
    question(pair('The opening must be 50 mm ± 2 mm. Which width is within tolerance?', '开口宽度要求是 50 毫米 ± 2 毫米。哪个宽度符合要求？'), [
      pair('52 millimeters', '52 毫米'), pair('53 millimeters', '53 毫米'),
      pair('47 millimeters', '47 毫米'), pair('55 millimeters', '55 毫米')
    ], pair('The allowed range is 48 to 52 mm. Both endpoints pass the width check.', '允许范围是 48 到 52 毫米，两个端点都符合宽度要求。')),
    question(pair('The width is 50 mm and one tab is loose. What should the inspector do?', '开口宽度是 50 毫米，但有一个插片松动。检验员该怎么做？'), [
      pair('Hold it for rework and check it again after repair.', '留待返工，修好后再检验。'),
      pair('Ship it because the width is exactly on target.', '宽度正好等于目标值，可以放行。'),
      pair('Record a pass and skip checking tabs on the next box.', '记为合格，下一盒也不检查插片。'),
      pair('Widen the tolerance to accept the loose tab.', '放宽尺寸公差，把松动的插片也判为合格。')
    ], pair('A box must meet both the width requirement and the tab requirement. Correct width alone is insufficient.', '盒子必须同时符合宽度和插片的要求。仅宽度合格还不够。')),
    question(pair('Eight kits entered the line. Five boxes finished inspection and four passed. What was the inspection yield?', '产线共有 8 个套件，5 个盒子完成检验，其中 4 个合格。检验合格率是多少？'), [
      pair('80%', '80%'), pair('50%', '50%'), pair('62.5%', '62.5%'), pair('125%', '125%')
    ], pair('Divide the number that passed by the number inspected. Four divided by five is 80%. The three unfinished kits are outside this calculation.', '合格数除以已完成检验数。4 除以 5 等于 80%。未完成检验的 3 个套件不计入这次合格率。')),
    question(pair('A film shows a crane carrying a part to a generator. Where should a visitor watch a lift in a modern shop?', '影片里，起重机把零件吊到发电机旁。参观现代车间时，应该站在哪里看吊装？'), [
      pair('In the designated viewing area, away from the load path.', '站在指定的参观区域内，远离吊物经过的路线。'),
      pair('Below the load for the best view.', '站在吊物正下方，那里看得最清楚。'),
      pair('Next to the machine’s moving parts.', '站在机器运动部件的旁边。'),
      pair('Across a barrier for a closer look.', '跨过护栏，走近看。')
    ], pair('Use the designated viewing area. A heavy suspended part or moving machine can injure someone in its path.', '留在指定的参观区域内。重物吊运和机器运动部件都可能伤到靠得太近的人。')),
    question(pair('How can a team test whether a folding guide reduces defects?', '怎样判断折叠定位板能不能减少不合格品？'), [
      pair('Keep station times and inspection rules the same. Compare runs with and without the guide.', '保持两站用时和检验要求相同，比较使用和未使用定位板的两批结果。'),
      pair('Add the guide and double inspection time in the same run.', '使用定位板，同时把检验时间加倍。'),
      pair('Use a different width limit in each run.', '两批采用不同的宽度范围。'),
      pair('Count every assembled box as accepted.', '把所有装好的盒子都算作合格品。')
    ], pair('Changing just the guide makes it easier to tell what caused differences in width defects.', '每次只改变是否使用定位板，就更容易判断宽度超差数量变化的原因。')),
    question(pair('Both runs last a minute. The first has 3 accepted out of 5 inspected. The second has 3 accepted out of 6 inspected. What changed?', '两批都运行 1 分钟。第一批检了 5 个、合格 3 个。第二批检了 6 个、合格 3 个。发生了什么变化？'), [
      pair('More boxes were inspected, but accepted output stayed at 3.', '已检数增加，合格产量仍是 3 个。'),
      pair('The second batch produced one more accepted box.', '第二批多做出了 1 个合格盒子。'),
      pair('Inspection yield rose from 50% to 60%.', '检验合格率从 50% 升到了 60%。'),
      pair('Both batches had the same inspection yield.', '两批的检验合格率相同。')
    ], pair('The accepted count stayed at three. Inspection yield fell from 3 ÷ 5 = 60% to 3 ÷ 6 = 50%.', '合格数仍是 3 个。检验合格率从 3 ÷ 5 = 60% 降到 3 ÷ 6 = 50%。'))
  ];

  function format(template, values, lang) {
    return template[lang].replace(/\{(\w+)\}/g, (token, key) => values[key] ?? token);
  }

  function fill(template, values) {
    return format(template, values, Lab.lang);
  }

  function post(selector, message, tone = '') {
    const node = $(selector);
    const translation = L(message);
    if (node.textContent !== translation) node.textContent = translation;
    node.dataset.tone = tone;
  }

  let flowIndex = 0;
  let flowMessage = text.flowStart;
  let flowTone = '';
  const flowButtons = $$('[data-station]');
  const flowReset = $('#flow-reset');

  function renderFlow() {
    $$('#flow-chart li').forEach((row, i) => row.classList.toggle('completed', i < flowIndex));
    flowButtons.forEach(button => {
      button.disabled = stationOrder.indexOf(button.dataset.station) < flowIndex;
    });
    flowReset.hidden = flowIndex === 0;
    post('#flow-feedback', flowMessage, flowTone);
  }

  flowButtons.forEach(button => button.addEventListener('click', () => {
    if (button.dataset.station !== stationOrder[flowIndex]) {
      flowMessage = text.flowRetry;
      flowTone = 'review';
      renderFlow();
      return;
    }
    flowIndex += 1;
    flowMessage = flowSteps[flowIndex];
    flowTone = 'good';
    renderFlow();
    (flowButtons.find(choice => !choice.disabled) || flowReset).focus();
  }));
  flowReset.addEventListener('click', () => {
    flowIndex = 0;
    flowMessage = text.flowStart;
    flowTone = '';
    renderFlow();
    flowButtons[0].focus();
  });

  const assemblyTime = $('#assembly-time');
  const inspectionTime = $('#inspection-time');
  const guide = $('#assembly-guide');
  const runButton = $('#assembly-run');
  const passButton = $('#piece-pass');
  const holdButton = $('#piece-hold');
  const nextButton = $('#piece-next');
  const resetButton = $('#assembly-reset');
  const readTolerance = $('#read-tolerance');
  let baseline = null;
  let trial = null;
  let active = null;
  let lineMessage = text.lineReady;
  let readingTolerance = false;

  function stopTolerance() {
    readingTolerance = false;
    readTolerance.textContent = L(pair(readTolerance.dataset.en, readTolerance.dataset.zh));
  }

  readTolerance.addEventListener('click', () => {
    if (readingTolerance) {
      Lab.stopSpeech();
      stopTolerance();
      return;
    }
    const lang = Lab.lang;
    const clips = $$('.assembly-tolerance :is(h3,p)').flatMap(el => Lab.readUnits(el)?.parts ?? []);
    readingTolerance = true;
    readTolerance.textContent = L(text.stopTolerance);
    function next(ok) {
      if (!ok || !readingTolerance || Lab.lang !== lang || !clips.length) {
        stopTolerance();
        return;
      }
      Lab.speak(clips.shift(), { lang, inner: true, onend: next });
    }
    next(true);
  });

  function simulate(assembly, inspection, guided) {
    let assemblyEnd = 0;
    let inspectionEnd = 0;
    const schedule = kits.map((kit, i) => {
      const start = assemblyEnd;
      assemblyEnd += assembly;
      const inspectAt = Math.max(assemblyEnd, inspectionEnd);
      inspectionEnd = inspectAt + inspection;
      const width = guided ? kit.guidedWidth : kit.width;
      return {
        id: i + 1, start, assemblyEnd, inspectAt, inspectionEnd, width, secure: kit.secure,
        verdict: width < 48 || width > 52 ? text.widthDefect : kit.secure ? text.passed : text.tabDefect
      };
    });
    const inspected = schedule.filter(piece => piece.inspectionEnd <= windowSeconds);
    return { assembly, inspection, guided, schedule, inspected, index: 0, locked: false, incorrect: false };
  }

  function renderTrack(selector, schedule, startKey, endKey) {
    const cells = schedule.filter(piece => piece[startKey] < windowSeconds).map(piece => {
      const segment = document.createElement('span');
      const remaining = Math.min(piece[endKey], windowSeconds) - piece[startKey];
      segment.style.left = (piece[startKey] / windowSeconds * 100) + '%';
      segment.style.width = (remaining / windowSeconds * 100) + '%';
      segment.classList.toggle('incomplete', piece[endKey] > windowSeconds);
      if (remaining >= 4) segment.textContent = piece.id;
      return segment;
    });
    $(selector).replaceChildren(...cells);
  }

  function renderPiece() {
    const piece = active.inspected[active.index];
    $('#assembly-piece').textContent = fill(text.piece, { n: piece.id, t: active.inspected.length });
    $('#piece-width').textContent = fill(text.width, { n: piece.width });
    $('#piece-tabs').textContent = L(piece.secure ? text.secure : text.loose);
    passButton.disabled = holdButton.disabled = active.locked;
    nextButton.hidden = !active.locked;
    nextButton.textContent = L(active.index + 1 === active.inspected.length ? text.record : text.nextBox);
    if (active.locked) post('#piece-feedback', piece.verdict, 'good');
    else if (active.incorrect) post('#piece-feedback', text.tryAgain, 'review');
    else post('#piece-feedback', text.inspectPrompt);
  }

  function batchCard(batch, title) {
    const inspected = batch.inspected.length;
    const accepted = batch.inspected.filter(piece => piece.verdict === text.passed).length;
    const metrics = [
      [text.checked, inspected], [text.accepted, accepted], [text.rework, inspected - accepted],
      [text.unfinished, kits.length - inspected], [text.yield, fill(text.percent, { n: Math.round(accepted / inspected * 100) })]
    ];
    return `<article class="assembly-record">
      <h4>${L(title)}</h4>
      <p class="assembly-batch-settings">${fill(batch.guided ? text.guided : text.unguided, { a: batch.assembly, i: batch.inspection })}</p>
      <dl class="assembly-metrics">${metrics.map(([label, value]) => `<div><dt>${L(label)}</dt><dd>${value}</dd></div>`).join('')}</dl>
    </article>`;
  }

  function render() {
    renderFlow();
    runButton.textContent = L(baseline ? text.trialRun : text.firstRun);
    runButton.disabled = assemblyTime.disabled = inspectionTime.disabled = guide.disabled = resetButton.disabled = Boolean(active);
    post('#line-feedback', lineMessage);
    const batch = active || trial || baseline;
    $('#assembly-timeline').hidden = !batch;
    $('#assembly-desk').hidden = !active;
    $('#assembly-results').hidden = !baseline;
    if (batch) {
      renderTrack('#assembly-lane', batch.schedule, 'start', 'assemblyEnd');
      renderTrack('#inspection-lane', batch.schedule, 'inspectAt', 'inspectionEnd');
      const bottleneck = batch.assembly === batch.inspection ? text.balanced :
        batch.assembly > batch.inspection ? text.assemblySlow : text.inspectionSlow;
      post('#assembly-bottleneck', bottleneck);
      $('#assembly-first-finish').textContent = fill(text.finishTime, { n: batch.assembly + batch.inspection });
    }
    if (active) renderPiece();
    if (baseline) {
      $('#assembly-batches').innerHTML = batchCard(baseline, text.baseline) + (trial ? batchCard(trial, text.trial) : '');
      if (trial) {
        const delta = trial.inspected.filter(piece => piece.verdict === text.passed).length -
          baseline.inspected.filter(piece => piece.verdict === text.passed).length;
        post('#compare-feedback', delta === 0 ? text.sameAccepted : delta > 0 ? text.moreAccepted : text.fewerAccepted);
      } else post('#compare-feedback', text.waitForTrial);
    }
  }

  runButton.addEventListener('click', () => {
    active = simulate(Number(assemblyTime.value), Number(inspectionTime.value), guide.checked);
    lineMessage = text.lineInspect;
    render();
    $('#assembly-piece').focus();
  });

  function decide(accept) {
    if (active.locked) return;
    const shouldAccept = active.inspected[active.index].verdict === text.passed;
    active.locked = accept === shouldAccept;
    active.incorrect = !active.locked;
    renderPiece();
    if (active.locked) nextButton.focus();
  }
  passButton.addEventListener('click', () => decide(true));
  holdButton.addEventListener('click', () => decide(false));
  nextButton.addEventListener('click', () => {
    if (active.index + 1 < active.inspected.length) {
      active.index += 1;
      active.locked = active.incorrect = false;
      renderPiece();
      $('#assembly-piece').focus();
      return;
    }
    if (baseline) {
      trial = active;
      lineMessage = text.compareUpdated;
    } else {
      baseline = active;
      lineMessage = text.lineSaved;
    }
    if (readingTolerance) {
      Lab.stopSpeech();
      stopTolerance();
    }
    active = null;
    render();
    $('#assembly-results-title').focus();
  });
  resetButton.addEventListener('click', () => {
    baseline = trial = null;
    assemblyTime.value = '10';
    inspectionTime.value = '6';
    guide.checked = false;
    lineMessage = text.resetDone;
    render();
    runButton.focus();
  });

  function speechRows(items) {
    return items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  }

  function collect(texts) {
    return texts.flatMap(([value, lang]) => {
      const node = document.createElement('p');
      node.textContent = value;
      node.lang = lang;
      const units = Lab.readUnits(node);
      return units ? units.parts.map(part => [part, lang]) : [[value, lang]];
    });
  }

  function variants(template, settings) {
    return settings.map(values => pair(format(template, values, 'en'), format(template, values, 'zh')));
  }

  const counts = Array.from({ length: kits.length + 1 }, (_, n) => n);
  const comparisons = times.flatMap(a => times.map(i => ({ a, i })));
  const denominator = counts.slice(1);
  const dynamicSpeech = [
    ...Object.values(text).filter(item => !item.en.includes('{')),
    ...variants(text.piece, denominator.flatMap(t => counts.slice(1, t + 1).map(n => ({ n, t })))),
    ...variants(text.width, [...new Set(kits.flatMap(kit => [kit.width, kit.guidedWidth]))].map(n => ({ n }))),
    ...variants(text.finishTime, [...new Set(comparisons.map(({ a, i }) => a + i))].map(n => ({ n }))),
    ...variants(text.guided, comparisons), ...variants(text.unguided, comparisons),
    ...variants(text.percent, denominator.flatMap(t => counts.slice(0, t + 1).map(n => ({ n: Math.round(n / t * 100) })))),
    ...[...counts, 15, 30, 45, 60].map(n => pair(String(n), String(n)))
  ];
  const quizSpeech = [
    ...quiz.flatMap(item => [item.q, ...item.options, item.explain,
      pair(Lab.UI.wrong.en + item.options[item.answer].en, Lab.UI.wrong.zh + item.options[item.answer].zh)]),
    Lab.UI.right, Lab.UI.nextQ, Lab.UI.again,
    ...variants(Lab.UI.q, denominator.map(n => ({ n, t: quiz.length }))),
    ...variants(Lab.UI.done, counts.map(s => ({ s, t: quiz.length })))
  ];

  Lab.ready(() => {
    // A pending catalog topic is excluded from shared navigation until it is published.
    const pending = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    if (!Lab.topic && pending) {
      Lab.topic = pending;
      $('.lab-nav .crumb').insertAdjacentHTML('beforeend',
        `<span class="t" aria-current="page">/ <span data-zh="${pending.zh}">${pending.en}</span></span>`);
      $('.lab-footer').insertAdjacentHTML('afterbegin',
        `<div class="pn"><a class="card prev" data-lab-link href="../index.html#labor"><b data-zh="${Lab.UI.all.zh}">${Lab.UI.all.en}</b></a></div>`);
      Lab.applyLang();
    }

    const quizHost = $('#assembly-quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const quizQuestion = $('.qtext', quizHost);
    const quizNext = $('.qnext', quizHost);
    quizQuestion.tabIndex = -1;
    $('.feedback', quizHost).setAttribute('role', 'status');
    $('.explain', quizHost).id = 'quiz-explanation';
    quizNext.setAttribute('aria-describedby', 'quiz-explanation');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizNext.focus();
      if (event.target === quizNext) quizQuestion.focus();
    });
    nextButton.setAttribute('aria-describedby', 'piece-feedback');

    const archiveStill = $('#westinghouse-still');
    const archiveAlt = pair(archiveStill.alt, archiveStill.dataset.altZh);
    const staticSpeech = $$('body [data-zh]').map(node => pair(node.dataset.en ?? node.textContent, node.dataset.zh));
    Lab.readAll(() => collect(speechRows([...staticSpeech, archiveAlt, ...dynamicSpeech])));
    const readQuizPool = () => collect(speechRows(quizSpeech));
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(readQuizPool);
    } else Lab.readAll(readQuizPool);

    Lab.onLang(() => {
      stopTolerance();
      archiveStill.alt = L(archiveAlt);
      const voice = $('.lab-voice');
      voice.title = L(text.voice);
      voice.setAttribute('aria-label', L(text.voice));
      const theme = $('.lab-theme');
      theme.title = L(Lab.UI.theme);
      theme.setAttribute('aria-label', L(Lab.UI.theme));
      if (pending) $('.lab-footer > p').textContent = L(text.footer);
      render();
    });
  });
})();
