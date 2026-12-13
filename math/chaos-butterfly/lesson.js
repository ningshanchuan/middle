(() => {
  'use strict';

  const { integrate, lorenzRates, nextPopulation, pendulum, SWING_END, SWING_HZ } = window.ChaosButterfly.models;
  const {
    drawBranch, drawCobweb, drawForecast, drawGap, drawLorenz, drawPond, drawPondSurface, drawSwing, tipGap
  } = window.ChaosButterfly.draw;
  const { Lab } = window;
  const el = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const words = (en, zh) => ({ en, zh });
  const seconds = n => words(n + ' s', n + ' 秒');
  const centimeters = n => words(n + ' cm', n + ' 厘米');
  const number = n => words(String(n), String(n));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const copy = {
    play: words('Play', '播放'),
    pause: words('Pause', '暂停'),
    replay: words('Replay', '重播'),
    forecastInvite: words('Visit all three times to earn a star.', '体验三个时刻，点亮一颗星。'),
    forecastStar: words('★ You compared all three times.', '★ 你已经比较了三个时刻。'),
    rateSlow: words('One height. Coverage settles near 64%.', '只有一个高度。覆盖率稳定在约 64%。'),
    rateFast: words('Two heights alternate, about 51% and 80%.', '在约 51% 和 80% 两个高度之间交替。'),
    rateFaster: words('Four heights. The pattern repeats every four weeks.', '出现了四个高度。每四周重复一次。'),
    rateWindow: words('Three heights repeat here, near chaotic patterns.', '这里有三个重复的高度，周围有混沌图案。'),
    rateFastest: words('Many heights. This setting produces chaotic changes.', '出现了许多高度。这个参数下会出现混沌变化。'),
    rateFree: words('Look for repeated heights in the late-week plot.', '在后期的图上找找重复的高度。'),
    branchOverview: words('Slide right to move past the splits in the branches.', '向右拖动，经过分支分开的地方。'),
    branchZoom: words('The lower branch splits again at a smaller scale.', '放大后能看到，下方的分支又分开了。'),
    branchLoop: words('At r = 3.830, the pond repeats three late-week values.', 'r = 3.830 时，后期覆盖率在三个值之间循环。'),
    footer: words('Math enrichment', '数学课外拓展'),
    voice: words('Read-aloud voice', '朗读声音')
  };

  function update(id, value) {
    const target = el(id);
    const text = Lab.L(value);
    // Compare the source value so pinyin added by the site can stay in place.
    if (target.dataset.readout === text) return;
    target.dataset.readout = text;
    target.textContent = text;
  }

  function range(id, value, reading) {
    const input = el(id);
    if (+input.value !== value) input.value = value;
    const label = Lab.L(reading);
    if (input.getAttribute('aria-valuetext') !== label) input.setAttribute('aria-valuetext', label);
    update(id + '-value', reading);
  }

  const resizeCallbacks = new Map();
  const resizes = new ResizeObserver(entries => {
    for (const render of new Set(entries.map(({ target }) => resizeCallbacks.get(target)))) render();
  });

  function observe(ids, render) {
    for (const id of ids) {
      const node = el(id);
      resizeCallbacks.set(node, render);
      resizes.observe(node);
    }
  }

  function playback(buttonId, initial, end, speed, render) {
    let time = initial;
    let request = 0;
    let used = false;
    const controls = () => update(buttonId, request ? copy.pause : time >= end ? copy.replay : copy.play);

    function pause() {
      cancelAnimationFrame(request);
      request = 0;
      controls();
    }

    function seek(value) {
      used = true;
      time = value;
      pause();
      render(time);
    }

    function play() {
      if (reducedMotion.matches) {
        seek(end);
        return;
      }
      if (time >= end) time = 0;
      let previous = performance.now();
      const tick = now => {
        time = Math.min(end, time + Math.min(.05, (now - previous) / 1000) * speed);
        previous = now;
        render(time);
        if (time < end) request = requestAnimationFrame(tick);
        else pause();
      };
      request = requestAnimationFrame(tick);
      controls();
    }

    el(buttonId).onclick = () => {
      used = true;
      if (request) pause();
      else play();
    };
    controls();

    return {
      get time() { return time; },
      get running() { return Boolean(request); },
      seek, pause, controls,
      redraw: () => render(time),
      preview() {
        if (used || reducedMotion.matches) return;
        used = true;
        play();
      }
    };
  }

  // Start previews only once the artwork is in view. Offscreen canvases stop animating.
  const activities = new Map();
  const visibility = new IntersectionObserver(entries => {
    for (const entry of entries) {
      const activity = activities.get(entry.target);
      if (entry.intersectionRatio >= .3) activity.preview();
      else if (!entry.isIntersecting) activity.pause();
    }
  }, { threshold: [0, .3] });

  function preview(id, activity) {
    const canvas = el(id);
    activities.set(canvas, activity);
    visibility.observe(canvas);
  }

  reducedMotion.addEventListener('change', event => {
    if (event.matches) for (const activity of activities.values()) activity.pause();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) for (const activity of activities.values()) activity.pause();
  });

  const LORENZ_END = 34, LORENZ_HZ = 100;
  const makeTrail = x => integrate(lorenzRates, [x, 1, 1], 1 / 200, 2, LORENZ_END * LORENZ_HZ + 1);
  const lorenzFirst = makeTrail(.506127), lorenzSecond = makeTrail(.506);
  const angleInDegrees = () => number(angle + '°');
  const progress = time => number(Math.round(time / LORENZ_END * 100) + '%');
  let angle = 0, heading = 0, turnFrame = 0;

  function paintLorenz(time) {
    drawLorenz(el('lorenz-canvas'), lorenzFirst, lorenzSecond, time * LORENZ_HZ, (heading - 11.5) * Math.PI / 180);
    range('lorenz-time', time, progress(time));
  }

  const lorenz = playback('lorenz-play', 11, LORENZ_END, 3.0, paintLorenz);

  function setAngle(value, ease = false) {
    cancelAnimationFrame(turnFrame);
    angle = value;
    range('lorenz-angle', angle, angleInDegrees());
    if (!ease || reducedMotion.matches) {
      heading = angle;
      lorenz.redraw();
      return;
    }
    const from = heading, start = performance.now();
    const turn = now => {
      const elapsed = Math.min(1, (now - start) / 360);
      const mix = reducedMotion.matches ? 1 : 1 - (1 - elapsed) ** 3;
      heading = from + (value - from) * mix;
      // The playback loop also reads the current heading.
      if (!lorenz.running) lorenz.redraw();
      if (mix < 1) turnFrame = requestAnimationFrame(turn);
    };
    turnFrame = requestAnimationFrame(turn);
  }

  el('lorenz-time').oninput = event => lorenz.seek(+event.target.value);
  el('lorenz-angle').oninput = event => setAngle(+event.target.value);
  el('lorenz-rotate').onclick = () => setAngle(angle >= 95 ? -110 : angle + 55, true);
  el('lorenz-skip').onclick = () => lorenz.seek(LORENZ_END);
  el('lorenz-reset').onclick = () => {
    setAngle(0);
    lorenz.seek(0);
  };
  preview('lorenz-canvas', lorenz);

  const base = pendulum(145, 145);
  const nudged = pendulum(145, 145.001);
  const gapLabel = value => value === 0 ? '0' : value.toFixed(value < .1 ? 4 : 1);
  const gapFor = path => base.map((state, i) => tipGap(state, path[i]));
  const initialGaps = gapFor(nudged);
  let offset = .001, lastOffset = offset, swingPath = nudged, gaps = initialGaps;

  function paintSwing(time) {
    const frame = Math.round(time * SWING_HZ);
    drawSwing(el('swing-canvas'), base, swingPath, frame);
    drawGap(el('gap-canvas'), gaps, frame, offset === 0, Lab.lang === 'zh' ? '秒' : 's');
    const reading = seconds(time.toFixed(1));
    range('swing-time', time, reading);
    update('swing-clock', reading);
    update('swing-gap', centimeters(gapLabel(offset ? gaps[frame] : 0)));
  }

  const swing = playback('swing-play', 0, SWING_END, 2, paintSwing);

  function setOffset(value) {
    offset = value;
    if (value) lastOffset = value;
    swingPath = value === 0 ? base : value === .001 ? nudged : pendulum(145, 145 + value);
    if (value) gaps = value === .001 ? initialGaps : gapFor(swingPath);
    range('swing-offset', value, number(value.toFixed(3) + '°'));
    el('swing-same').setAttribute('aria-pressed', String(value === 0));
    swing.redraw();
  }

  el('swing-offset').oninput = event => setOffset(+event.target.value);
  el('swing-same').onclick = () => setOffset(offset ? 0 : lastOffset);
  el('swing-time').oninput = event => swing.seek(+event.target.value);
  el('swing-skip').onclick = () => swing.seek(8);
  el('swing-reset').onclick = () => {
    setOffset(.001);
    swing.seek(0);
  };
  preview('swing-canvas', swing);

  const horizonButtons = all('[data-horizon]');
  const visited = new Set();
  const lanes = [words('Left', '左'), words('Middle', '中'), words('Right', '右')];
  const countIds = ['forecast-count-left', 'forecast-count-middle', 'forecast-count-right'];
  const ensemble = [base, nudged, ...Array.from({ length: 8 }, (_, i) => pendulum(145, 145 + (i + 2) * .001))];
  const laneFor = x => x < -.35 ? 0 : x > .35 ? 2 : 1;

  function countsAt(time) {
    const frame = Math.round(time * SWING_HZ);
    const counts = [0, 0, 0];
    for (const path of ensemble) counts[laneFor(path[frame][2])]++;
    return counts;
  }

  function paintForecast(time) {
    drawForecast(el('forecast-canvas'), ensemble, Math.round(time * SWING_HZ));
    range('forecast-time', time, seconds(time.toFixed(1)));
    countsAt(time).forEach((count, i) => update(countIds[i], number(count)));
    update('forecast-star', visited.size === horizonButtons.length ? copy.forecastStar : copy.forecastInvite);
    for (const button of horizonButtons) button.setAttribute('aria-pressed', String(time === +button.dataset.horizon));
  }

  const forecast = playback('forecast-play', 0, SWING_END, 2.8, paintForecast);
  el('forecast-time').oninput = event => forecast.seek(+event.target.value);
  for (const button of horizonButtons) {
    button.onclick = () => {
      const time = +button.dataset.horizon;
      visited.add(time);
      forecast.seek(time);
    };
  }
  el('forecast-reset').onclick = () => {
    visited.clear();
    forecast.seek(0);
  };
  preview('forecast-canvas', forecast);

  const rateNotes = new Map([
    [2.8, copy.rateSlow], [3.2, copy.rateFast], [3.5, copy.rateFaster],
    [3.83, copy.rateWindow], [3.9, copy.rateFastest]
  ]);
  const presets = [2.8, 3.2, 3.5, 3.9];
  const FIRST_WEEK = 101, LAST_WEEK = 112, WEB_STEPS = 18;
  let rate = 3.2, zoom = false, step = 0, series = [];
  let paintedWeek, paintedRate;

  const coverage = value => (value * 100).toFixed(1) + '%';
  const pondLabel = (week, value) => words(
    'Week ' + week + ' · ' + coverage(value) + ' covered',
    '第 ' + week + ' 周 · 覆盖率 ' + coverage(value)
  );

  function paintPond(time, resized = false) {
    const week = FIRST_WEEK + Math.floor(time);
    if (resized || week !== paintedWeek || rate !== paintedRate) {
      drawPondSurface(el('pond-preview'), series[week]);
      drawPond(el('pond-canvas'), series.slice(FIRST_WEEK), FIRST_WEEK, week);
      paintedWeek = week;
      paintedRate = rate;
    }
    range('pond-week', week, number(week));
    update('pond-meter', pondLabel(week, series[week]));
  }

  const pond = playback('pond-play', 0, LAST_WEEK - FIRST_WEEK, 1.65, paintPond);

  function paintCharts() {
    drawBranch(el('branch-canvas'), rate, zoom);
    drawCobweb(el('web-canvas'), rate, series, step);
  }

  function renderPond() {
    const reading = number(rate.toFixed(3));
    range('growth-rate', rate, reading);
    range('branch-rate', rate, reading);
    update('pond-feedback', rateNotes.get(rate) || copy.rateFree);
    update('branch-feedback', zoom ? copy.branchZoom : rate === 3.83 ? copy.branchLoop : copy.branchOverview);
    el('branch-zoom').setAttribute('aria-pressed', String(zoom));
    el('pond-lower').disabled = rate <= presets[0];
    el('pond-higher').disabled = rate >= presets.at(-1);
    update('web-feedback', pondLabel(step, series[step]));
    el('web-step').disabled = step >= WEB_STEPS;
    pond.redraw();
    paintCharts();
  }

  function setRate(value) {
    rate = value;
    if (rate < 3.44 || rate > 3.61) zoom = false;
    series = [.27];
    for (let week = 1; week <= LAST_WEEK; week++) series.push(nextPopulation(series[week - 1], rate));
    step = 0;
    renderPond();
  }

  el('growth-rate').oninput = el('branch-rate').oninput = event => setRate(+event.target.value);
  el('pond-week').oninput = event => pond.seek(+event.target.value - FIRST_WEEK);
  el('pond-lower').onclick = () => {
    setRate(presets.findLast(value => value < rate));
    if (el('pond-lower').disabled) el('pond-higher').focus({ preventScroll: true });
  };
  el('pond-higher').onclick = () => {
    setRate(presets.find(value => value > rate));
    if (el('pond-higher').disabled) el('pond-lower').focus({ preventScroll: true });
  };
  el('pond-reset').onclick = () => {
    setRate(3.2);
    pond.seek(0);
  };
  el('branch-zoom').onclick = () => {
    zoom = !zoom;
    if (zoom && (rate < 3.44 || rate > 3.61)) setRate(3.55);
    else renderPond();
  };
  el('branch-window').onclick = () => setRate(3.83);
  el('web-step').onclick = () => {
    step++;
    renderPond();
    if (el('web-step').disabled) el('web-reset').focus({ preventScroll: true });
  };
  el('web-reset').onclick = () => {
    step = 0;
    renderPond();
  };
  preview('pond-preview', pond);

  const quiz = [
    {
      q: words('Two simulated swings start with the same angles and speeds. What happens?', '两个模拟双摆的起始角度和速度完全相同。会发生什么？'),
      options: [words('They trace the same path again.', '它们再次走过同一条轨迹。'),
        words('They must split after a while.', '过一会儿必定分开。'), words('The model picks a random path.', '模型随机选一条轨迹。')],
      answer: 0,
      explain: words('The model follows fixed rules. Identical starts produce identical motion.', '模型遵循固定规则。起始状态完全相同，运动也完全相同。')
    }, {
      q: words('If two double pendulums start at slightly different angles, what can happen later?', '双摆的起始角度只差一点，后来可能怎样？'),
      options: [words('The small difference can grow.', '很小的差别可能被放大。'), words('The length of each arm changes.', '每根杆的长度变了。'),
        words('Gravity changes for one swing.', '其中一个双摆受到的重力变了。')],
      answer: 0,
      explain: words('The swings are sensitive to initial conditions. Even a tiny change can send them along different paths.', '双摆对初始条件敏感。微小的改变也可能让它们走上不同的轨迹。')
    }, {
      q: words('At a fixed r, how many outputs does one pond input have?', '固定 r 后，池塘模型的一个输入有几个输出？'),
      options: [words('One output', '一个输出'), words('Two outputs', '两个输出'), words('As many as you like', '想有几个就有几个')],
      answer: 0,
      explain: words('The logistic map is a function. It sends each coverage fraction to exactly one next-week fraction.', '逻辑斯蒂映射是函数。每个覆盖比例只对应一个下周的比例。')
    }, {
      q: words('A branch splits into two on the map. What are the two heights?', '分岔图上一条分支变成两条。这两个高度代表什么？'),
      options: [words('Two late-week coverage values that alternate', '后期交替出现的两个覆盖率'),
        words('Two measurements taken in the same week', '同一周测得的两个值'),
        words('Two different settings of r in one column', '同一列有两个不同的 r')],
      answer: 0,
      explain: words('One column uses one r. At a two-cycle, each week’s output leads to the other height.', '一列只有一个 r。两周循环中，本周的覆盖率会算出另一个高度。')
    }, {
      q: words('What changed when Lorenz typed values from his 1961 printout?', '1961 年，洛伦兹输入打印单上的值时，什么变了？'),
      options: [words('The starting values were slightly rounded.', '某些起始值被取了近似值。'),
        words('He switched to random numbers each step.', '他每一步都改用随机数。'),
        words('He changed how long a model day was.', '他改了模型中一天的长度。')],
      answer: 0,
      explain: words('The printout kept fewer digits. Restarting with those rounded values changed the later pattern.', '打印单保留的小数位更少。用这些近似值重跑，后来的变化就不同了。')
    }, {
      q: words('The tips spread across more lanes at 20 seconds than at 2. What does that show?', '比起第 2 秒，第 20 秒的摆锤散到了更多道里。这说明什么？'),
      options: [words('Small starting uncertainty can spread over time.', '起点的一点不确定性可能随时间放大。'),
        words('Every forecast stays equally precise.', '每次预测都一样精确。'), words('The target lanes moved apart.', '目标区域自己分开了。')],
      answer: 0,
      explain: words('Early predictions agreed. Later, almost identical starts gave different results.', '早期的结果一致。后来，几乎相同的起点得出了不同结果。')
    }, {
      q: words('Why run a weather model many times from slightly different starts?', '为什么要从略有不同的起点多次运行天气模型？'),
      options: [words('To see a range of plausible weather outcomes', '为了看到多种可能出现的天气'),
        words('To guarantee one perfect answer', '为了保证有一个完全准确的答案'),
        words('To cancel the need for observations', '为了以后不用观测')],
      answer: 0,
      explain: words('The spread helps forecasters judge uncertainty. Real ensembles use observations and may also vary the model.', '预报员用结果的分散程度估计不确定性。实际集合预报以观测为基础，有时也会调整模型。')
    }, {
      q: words('The pond looks chaotic at r = 3.9. What if you restart with the same coverage?', 'r = 3.9 时，池塘的变化看起来很乱。如果用同样的起始覆盖率重来呢？'),
      options: [words('The same sequence plays again.', '同一串结果会再次出现。'),
        words('The map flips a coin every week.', '模型每周都抛一次硬币。'), words('The pond must settle at one height.', '覆盖率一定会稳定在一个值。')],
      answer: 0,
      explain: words('Chaotic patterns can look random. Here the rule uses no dice or coin flips.', '混沌看起来像随机变化。这里的规则每一步都由输入决定。')
    }
  ];

  function readings(pairs) {
    return pairs.flatMap(pair => [[pair.en, 'en'], [pair.zh, 'zh']]);
  }

  function plain(markup) {
    return markup.replace(/<rt>.*?<\/rt>/gs, '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  }

  const lessonLabels = all('.chaos [data-zh], .chaos [data-zh-html], .chaos-skip')
    .filter(node => !node.closest('[data-noread]'))
    .map(node => {
      const { en, enHtml, zh, zhHtml } = node.dataset;
      return words(plain(en || enHtml || node.textContent), plain(zh || zhHtml));
    });
  const imageLabels = all('[data-alt-zh]').map(img => words(img.alt, img.dataset.altZh));
  const navLabels = all('[data-nav]').map(node => words(node.dataset.nav, node.dataset.navZh));
  Lab.readAll(() => readings([
    ...lessonLabels, ...imageLabels, ...navLabels, ...Object.values(copy), Lab.UI.theme,
    ...[0, 5, 10, 15, 20].map(seconds),
    ...['0', '1', '2', '3', '4', '6', '10', '0%', '25%', '30%', '40%', '50%', '60%', '75%', '100%',
      '100', '200', '101', '104', '108', '112', '2.6', '3.0', '3.4', '3.8', '4.0', '3.44', '3.50', '3.55', '3.60']
      .map(number)
  ]));
  Lab.readAll(() => Lab.blockTexts(el('chaos-main')));

  function meterReading(id, value) {
    const label = el(id).querySelector('[data-zh]').dataset;
    return words(label.en + ' ' + value.en, label.zh + ' ' + value.zh);
  }

  const countLabels = time => countsAt(time).map((count, i) =>
    words(lanes[i].en + ' ' + count, lanes[i].zh + ' ' + count));

  Lab.readAll(() => {
    const swingTime = seconds(swing.time.toFixed(1));
    const frame = Math.round(swing.time * SWING_HZ);
    const gap = centimeters(gapLabel(offset ? gaps[frame] : 0));
    const week = FIRST_WEEK + Math.floor(pond.time);
    return readings([
      meterReading('swing-clock-reading', swingTime), meterReading('swing-gap-reading', gap),
      swingTime, number(offset.toFixed(3) + '°'), seconds(forecast.time.toFixed(1)), ...countLabels(forecast.time),
      progress(lorenz.time), angleInDegrees(), pondLabel(week, series[week]), number(week),
      number(rate.toFixed(3)), pondLabel(step, series[step])
    ]);
  });

  if (Lab.collectAll) {
    const total = quiz.length;
    const counter = i => words(
      Lab.UI.q.en.replace('{n}', i).replace('{t}', total),
      Lab.UI.q.zh.replace('{n}', i).replace('{t}', total)
    );
    const score = n => words(
      Lab.UI.done.en.replace('{s}', n).replace('{t}', total),
      Lab.UI.done.zh.replace('{s}', n).replace('{t}', total)
    );
    const bank = quiz.flatMap((q, i) => [
      q.q, ...q.options, q.explain, counter(i + 1), score(i),
      words(Lab.UI.wrong.en + q.options[q.answer].en, Lab.UI.wrong.zh + q.options[q.answer].zh)
    ]);
    (Lab.registerPool || Lab.readAll)(() => readings([
      ...bank, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, score(total),
      ...[2, 5, 20].flatMap(countLabels)
    ]));
  }

  const quizHost = el('quiz');
  const quizRun = Lab.quiz(quizHost, quiz, { count: quiz.length });
  const quizReset = el('quiz-reset');
  const questionText = quizHost.querySelector('.qtext');
  questionText.tabIndex = -1;
  quizHost.querySelector('.feedback').setAttribute('role', 'status');
  quizHost.querySelector('.explain').id = 'quiz-explain';
  quizHost.querySelector('.qnext').setAttribute('aria-describedby', 'quiz-explain');
  quizHost.addEventListener('click', event => {
    if (event.target.matches('.qnext')) {
      if (!quizHost.querySelector('.opt')) quizReset.hidden = true;
      questionText.focus({ preventScroll: true });
    }
    if (event.target.matches('.opt')) {
      quizReset.hidden = false;
      if (event.detail === 0) quizHost.querySelector('.qnext').focus({ preventScroll: true });
    }
  });
  quizReset.onclick = () => {
    quizRun.restart();
    quizReset.hidden = true;
    questionText.focus({ preventScroll: true });
  };

  setRate(3.2);
  Lab.onLang(() => {
    for (const activity of [lorenz, swing, forecast, pond]) activity.controls();
    range('lorenz-angle', angle, angleInDegrees());
    lorenz.redraw();
    setOffset(offset);
    forecast.redraw();
    renderPond();

    for (const img of all('[data-alt-zh]')) {
      img.dataset.altEn ||= img.alt;
      img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
    }
    const footer = document.querySelector('.lab-footer > p');
    if (footer) footer.textContent = Lab.L(copy.footer);
    document.querySelector('.lab-nav .home')?.setAttribute('aria-label', Lab.L(Lab.UI.home));
    document.querySelector('.lab-nav .crumb a')?.setAttribute('aria-label', Lab.L(Lab.subject));
    for (const [selector, label] of [['.lab-voice', copy.voice], ['.lab-theme', Lab.UI.theme]]) {
      const control = document.querySelector(selector);
      if (!control) continue;
      control.title = Lab.L(label);
      control.setAttribute('aria-label', control.title);
    }
    for (const button of all('.lab-lang button')) {
      button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
    }
  });

  observe(['lorenz-canvas'], lorenz.redraw);
  observe(['swing-canvas', 'gap-canvas'], swing.redraw);
  observe(['forecast-canvas'], forecast.redraw);
  observe(['pond-preview', 'pond-canvas'], () => paintPond(pond.time, true));
  observe(['branch-canvas', 'web-canvas'], paintCharts);
})();
