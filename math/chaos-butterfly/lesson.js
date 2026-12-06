(() => {
  'use strict';

  const { integrate, lorenzRates, nextPopulation, pendulum, SWING_HZ } = window.ChaosButterfly.models;
  const {
    drawBranch, drawCobweb, drawForecast, drawGap, drawLorenz, drawPond, drawPondSurface, drawSwing, tipGap
  } = window.ChaosButterfly.draw;

  const { Lab } = window;
  const el = id => document.getElementById(id);
  const all = selector => Array.from(document.querySelectorAll(selector));
  const words = (en, zh) => ({ en, zh });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

  const copy = {
    release: words('Release both', '同时放手'),
    pause: words('Pause', '暂停'),
    resume: words('Resume', '继续'),
    replay: words('Replay', '重播'),
    swingRunning: words('Watch the gap as the arms swing.', '观察摆动时的间距。'),
    swingSplit: words('They split! The gap reached 30 cm, about one long ruler.', '它们分开了！间距达到 30 厘米，约一把长尺的长度。'),
    swingSurprise: words('They started close, then split! The gap reached 30 cm.', '起初挨得很近，后来还是分开了！间距达到 30 厘米。'),
    swingSame: words('With identical starts, the tips stay together.', '起点完全相同，两枚摆锤就一直重合。'),
    swingApart: words('The lower arms start 0.001° apart.', '两根下杆的起始角度相差 0.001°。'),
    forecastStart: words('After 2 seconds, which lane will catch the tips?', '2 秒后，摆锤会在哪条道里？'),
    forecastMid: words('Try 5 seconds. Which lane will catch the most tips?', '这次看 5 秒后。哪条道里的摆锤最多？'),
    forecastFar: words('Try 20 seconds. Which lane will catch the most tips?', '再看 20 秒后。哪条道里的摆锤最多？'),
    forecastTravel: words('Watch the tips swing across the three lanes.', '看摆锤在三条道之间摆动。'),
    forecastOneLane: words('All ten tips ended in one lane.', '十枚摆锤都停在同一条道里。'),
    forecastTwoLanes: words('The tips spread across two lanes.', '摆锤分到了两条道。'),
    forecastThreeLanes: words('The tips spread across all three lanes.', '三条道里都有摆锤。'),
    forecastNextMid: words('Try 5 seconds', '试试 5 秒后'),
    forecastNextFar: words('Try 20 seconds', '试试 20 秒后'),
    forecastAgain: words('Replay this round', '重播这一轮'),
    pondCaption: words('The green leaves are duckweed. More leaves leave less open water.',
      '绿色小叶是浮萍。叶子越多，露出的水面越少。'),
    pondLateCaption: words('Each dot is one week. Higher dots mean more of the pond is covered.',
      '一个点代表一周。点越高，浮萍覆盖的水面越多。'),
    pondMove: words('You spotted it! Two heights alternate at this setting.', '猜对了！覆盖率在两个值之间交替。'),
    pondSteady: words('Good guess. Here, the dots bounce between two heights.', '这个猜测有道理。看这里，点在两个高度之间来回跳。'),
    rateSlow: words('One height. The coverage settles at about 64%.', '只有一个高度。覆盖率稳定在约 64%。'),
    rateFast: words('Two heights, alternating week by week.', '两个高度，每周交替出现。'),
    rateFaster: words('Four heights. Count four points before the pattern repeats.', '四个高度。数过四个点，图案又重复了。'),
    rateWindow: words('Three heights repeat. Nearby settings can create chaos.', '三个高度反复出现。附近有些参数会产生混沌。'),
    rateFastest: words('Lots of heights. The coverage changes chaotically at this setting.', '出现了许多高度。这个参数下，覆盖率呈现混沌变化。'),
    rateFree: words('Look for repeated heights in these late weeks.', '在这些靠后的周里，找找有没有重复的高度。'),
    branchOverview: words('Slide right to grow the map. Find one branch, then two, then four.', '向右拖动，展开分岔图。找找一条、两条和四条分支。'),
    branchZoom: words('The lower branch splits again. The pattern echoes at smaller scales.', '下面的分支又分开了。相似的分岔在更小的尺度上重现。'),
    branchLoop: words('At r = 3.830, a three-week loop appears inside the noisy region.', 'r = 3.830 时，密密麻麻的区域中出现了三周循环。'),
    webRise: words('It rose! Follow the gold step from one week to the next.', '猜对了，覆盖率上升了！沿着金色折线走到下一周。'),
    webSurprise: words('It rose this time. Follow the gold step to see how far.', '这次覆盖率上升了。沿着金色折线看看升了多少。'),
    showOverview: words('Return to full map', '回到完整分岔图'),
    showZoom: words('Zoom into a branch', '放大分支'),
    lorenzDrawing: words('Follow the tips. Will they turn together?', '跟着两个光点。它们会一起转弯吗？'),
    lorenzTwo: words('Two wings, just as you guessed! The tips can visit different wings.', '猜对了，真的有两翼！两个光点有时会飞到不同的翼上。'),
    lorenzOne: words('Surprise! The paths switch sides and draw two wings.', '看，光点转向另一侧，画出了两翼！'),
    drawPaths: words('Draw their paths', '画出轨迹'),
    footer: words('Math enrichment', '数学课外拓展'),
    voice: words('Read-aloud voice', '朗读声音')
  };

  function update(id, value) {
    const target = el(id);
    const text = typeof value === 'string' ? value : Lab.L(value);
    if (target.textContent !== text) target.textContent = text;
  }

  function select(selector, dataKey, value) {
    for (const button of all(selector)) button.setAttribute('aria-pressed', String(button.dataset[dataKey] === String(value)));
  }

  function observe(id, render) {
    new ResizeObserver(render).observe(el(id));
  }

  function animator(render, done) {
    let request = 0, value = 0;
    const stop = () => {
      cancelAnimationFrame(request);
      request = 0;
    };
    return {
      stop,
      get running() { return request !== 0; },
      get time() { return value; },
      seek(time) {
        stop();
        value = time;
        render(value, false);
      },
      play(target, speed, from = value) {
        stop();
        value = from;
        if (reducedMotion.matches) {
          value = target;
          render(value, true);
          done();
          return;
        }
        let previous = performance.now();
        const tick = now => {
          value = reducedMotion.matches ? target : Math.min(target, value + Math.min(.05, Math.max(0, (now - previous) / 1000)) * speed);
          previous = now;
          render(value, true);
          if (value < target) {
            request = requestAnimationFrame(tick);
          } else {
            request = 0;
            done();
          }
        };
        render(value, true);
        request = requestAnimationFrame(tick);
      }
    };
  }

  // A 0.001 degree step applies only to the lower rod; all releases have zero initial speed.
  const paths = [pendulum(145, 145), pendulum(145, 145.001)];
  const gaps = paths[0].map((a, i) => tipGap(a, paths[1][i]));
  const firstSplit = gaps.findIndex(gap => gap >= 30);
  const SHORT_SWING = 8;
  let swingGuess, matched = false, sawSplit = false;
  let swingMessage = '';

  function secondsLabel(n) {
    return Lab.L(seconds(n));
  }

  const seconds = n => words(n + ' s', n + ' 秒');
  const centimeters = n => words(n + ' cm', n + ' 厘米');
  const gapLabel = v => v === 0 ? '0' : v.toFixed(v < .1 ? 4 : 1);

  function paintSwing(time, announce = false) {
    const frame = Math.round(time * SWING_HZ);
    drawSwing(el('swing-canvas'), paths[0], paths[matched ? 0 : 1], frame);
    drawGap(el('gap-canvas'), gaps, frame, matched, Lab.lang === 'zh' ? '秒' : 's');
    const gap = matched ? 0 : gaps[frame];
    update('swing-clock', seconds(time.toFixed(1)));
    update('swing-time-value', secondsLabel(time.toFixed(1)));
    update('swing-gap', centimeters(gapLabel(gap)));
    el('swing-time').value = time;
    el('swing-time').setAttribute('aria-valuetext', secondsLabel(time.toFixed(1)));
    if (announce && !matched && !sawSplit && firstSplit >= 0 && frame >= firstSplit) {
      sawSplit = true;
      swingMessage = swingGuess === 'close' ? copy.swingSurprise : copy.swingSplit;
      update('swing-feedback', swingMessage);
    }
  }

  const swing = animator(paintSwing, () => {
    finishSwing();
  });

  function finishSwing() {
    if (matched) swingMessage = copy.swingSame;
    el('swing-details').hidden = false;
    renderSwingControls();
  }

  function renderSwingControls() {
    el('swing-prediction').hidden = Boolean(swingGuess);
    el('swing-transport').hidden = !swingGuess;
    el('swing-skip').hidden = swing.time >= SHORT_SWING;
    update('swing-play', swing.running ? copy.pause :
      swing.time === 0 ? copy.release : swing.time < SHORT_SWING ? copy.resume : copy.replay);
    update('swing-feedback', swingMessage);
    update('swing-compare', matched ? copy.swingSame : copy.swingApart);
  }

  all('[data-swing-guess]').forEach(button => button.addEventListener('click', () => {
    swingGuess = button.dataset.swingGuess;
    playSwing();
    el('swing-play').focus({ preventScroll: true });
  }));

  function playSwing() {
    if (swing.running) {
      swing.stop();
    } else {
      const start = swing.time < SHORT_SWING ? swing.time : 0;
      if (!start) sawSplit = false;
      swingMessage = matched ? copy.swingSame : (sawSplit ? swingMessage : copy.swingRunning);
      swing.play(SHORT_SWING, 2.2, start);
    }
    renderSwingControls();
  }
  el('swing-play').onclick = playSwing;
  el('swing-skip').onclick = () => {
    swing.seek(SHORT_SWING);
    paintSwing(swing.time, true);
    finishSwing();
    el('swing-play').focus({ preventScroll: true });
  };

  el('swing-reset').onclick = () => {
    swingGuess = null;
    matched = false;
    sawSplit = false;
    el('swing-same').setAttribute('aria-pressed', 'false');
    el('swing-details').open = false;
    el('swing-details').hidden = true;
    swingMessage = '';
    swing.seek(0);
    renderSwingControls();
    document.querySelector('[data-swing-guess]').focus({ preventScroll: true });
  };

  el('swing-time').oninput = e => {
    // Scrubbing shows the exact same trajectory and does not award a new prediction.
    swing.seek(+e.target.value);
    renderSwingControls();
  };

  el('swing-same').onclick = () => {
    matched = !matched;
    sawSplit = false;
    el('swing-same').setAttribute('aria-pressed', String(matched));
    swingMessage = matched ? copy.swingSame : copy.swingApart;
    swing.seek(swing.time);
    renderSwingControls();
  };

  const horizons = [2, 5, 20];
  const laneFor = x => x < -.35 ? 0 : x > .35 ? 2 : 1;
  let ensemble = paths;
  let round = 0, lane = null, forecastRevealed = false;
  const results = new Map();
  const lanes = [words('Left', '左'), words('Middle', '中'), words('Right', '右')];
  const countIds = ['forecast-count-left', 'forecast-count-middle', 'forecast-count-right'];
  const countLabel = (count, index) => words(lanes[index].en + ' · ' + count, lanes[index].zh + ' · ' + count + ' 枚');

  function forecastResult(time, choice) {
    const counts = results.get(time);
    const got = counts[choice];
    const hints = [copy.forecastOneLane, copy.forecastTwoLanes, copy.forecastThreeLanes];
    const hint = hints[counts.filter(Boolean).length - 1];
    return words(
      'Your pick caught ' + got + ' of 10. ' + hint.en,
      '你选的道有 ' + got + ' 枚摆锤，共有 10 枚。' + hint.zh
    );
  }

  function prepareEnsemble() {
    if (ensemble.length === 10) return;
    ensemble = paths.concat(Array.from({ length: 8 }, (_, i) => pendulum(145, 145 + (i + 2) * .001)));
    for (const t of horizons) {
      const counts = [0, 0, 0];
      for (const path of ensemble) counts[laneFor(path[t * SWING_HZ][2])]++;
      results.set(t, counts);
    }
  }

  function paintForecast(time) {
    drawForecast(el('forecast-canvas'), ensemble, Math.round(time * SWING_HZ), lane);
  }

  const forecast = animator(paintForecast, () => {
    forecastRevealed = true;
    renderForecast();
  });

  function renderForecast() {
    const time = horizons[round];
    const lastRound = round === horizons.length - 1;
    update('lane-label', [copy.forecastStart, copy.forecastMid, copy.forecastFar][round]);
    select('[data-lane]', 'lane', lane);
    el('forecast-options').hidden = lane === null;
    el('forecast-next').hidden = !forecastRevealed;
    el('forecast-results').hidden = !forecastRevealed;
    el('forecast-star').hidden = !forecastRevealed || !lastRound;
    el('forecast-why').hidden = !forecastRevealed || !lastRound;
    update('forecast-next', [copy.forecastNextMid, copy.forecastNextFar, copy.forecastAgain][round]);
    update('forecast-feedback', forecastRevealed ? forecastResult(time, lane) : lane === null ? '' : copy.forecastTravel);
    if (forecastRevealed) results.get(time).forEach((count, i) => update(countIds[i], countLabel(count, i)));
  }

  function playForecast(choice) {
    prepareEnsemble();
    lane = choice;
    forecastRevealed = false;
    renderForecast();
    const time = horizons[round];
    forecast.play(time, time / 1.2, 0);
  }

  function startRound() {
    lane = null;
    forecastRevealed = false;
    forecast.seek(0);
    renderForecast();
    document.querySelector('[data-lane]').focus({ preventScroll: true });
  }

  all('[data-lane]').forEach(button => button.onclick = () => playForecast(+button.dataset.lane));
  el('forecast-next').onclick = () => {
    if (round < horizons.length - 1) {
      round++;
      startRound();
    } else {
      document.querySelector('[data-lane="' + lane + '"]').focus({ preventScroll: true });
      playForecast(lane);
    }
  };
  el('forecast-reset').onclick = () => {
    round = 0;
    startRound();
  };

  const rateNotes = new Map([
    [2.8, copy.rateSlow], [3.2, copy.rateFast], [3.5, copy.rateFaster],
    [3.83, copy.rateWindow], [3.9, copy.rateFastest]
  ]);
  const WEB_STEPS = 18;
  const presets = [2.8, 3.2, 3.5, 3.9];
  let rate = 3.2, frontier = 3.2, zoom = false, step = 0, orbit = [], series = [];
  let pondUnlocked = false, pondMessage = '', webMessage = '';

  function pondOrbit(count) {
    const values = [.27];
    for (let i = 1; i <= count; i++) values.push(nextPopulation(values[i - 1], rate));
    return values;
  }

  const coverage = x => (x * 100).toFixed(1) + '%';
  const pondLabel = (week, value) => words('Week ' + week + ' · ' + coverage(value) + ' covered',
    '第 ' + week + ' 周 · 覆盖率 ' + coverage(value));

  function paintPond() {
    const week = pondUnlocked ? 112 : 0;
    drawPondSurface(el('pond-preview'), series[week]);
    drawPond(el('pond-canvas'), series.slice(101), 101);
    drawBranch(el('branch-canvas'), rate, frontier, zoom);
    drawCobweb(el('web-canvas'), rate, orbit, step);
  }

  function renderPond() {
    const week = pondUnlocked ? 112 : 0;
    paintPond();
    const readout = rate.toFixed(3);
    el('growth-rate').value = rate;
    el('growth-rate').setAttribute('aria-valuetext', readout);
    update('growth-value', readout);
    update('pond-meter', pondLabel(week, series[week]));
    update('pond-caption', pondUnlocked ? copy.pondLateCaption : copy.pondCaption);
    update('pond-feedback', pondMessage);
    update('branch-feedback', zoom ? copy.branchZoom : rate === 3.83 ? copy.branchLoop : copy.branchOverview);
    update('branch-zoom', zoom ? copy.showOverview : copy.showZoom);
    el('pond-lower').disabled = rate <= presets[0];
    el('pond-higher').disabled = rate >= presets.at(-1);
    renderWeek();
  }

  function renderWeek() {
    el('web-prediction').hidden = step > 0;
    el('web-transport').hidden = step === 0;
    update('web-feedback', pondLabel(step, orbit[step]));
    update('web-why', webMessage);
    el('web-step').disabled = step === WEB_STEPS;
    el('pond-rule').hidden = step === 0;
  }

  function changeRate(value, message = rateNotes.get(value) || copy.rateFree) {
    rate = value;
    frontier = Math.max(frontier, rate);
    pondMessage = message;
    if (rate < 3.44 || rate > 3.61) zoom = false;
    step = 0;
    webMessage = '';
    series = pondOrbit(112);
    orbit = series.slice(0, WEB_STEPS + 1);
    renderPond();
  }

  function showPondResults(show) {
    pondUnlocked = show;
    for (const id of ['pond-controls', 'pond-plot', 'pond-details', 'web-details']) el(id).hidden = !show;
    el('pond-prediction').hidden = show;
  }

  all('[data-pond-guess]').forEach(button => button.onclick = () => {
    showPondResults(true);
    changeRate(3.2, button.dataset.pondGuess === 'move' ? copy.pondMove : copy.pondSteady);
    el('pond-lower').focus({ preventScroll: true });
  });
  el('pond-lower').onclick = () => {
    changeRate(presets.findLast(value => value < rate));
    if (el('pond-lower').disabled) el('pond-higher').focus({ preventScroll: true });
  };
  el('pond-higher').onclick = () => {
    changeRate(presets.find(value => value > rate));
    if (el('pond-higher').disabled) el('pond-lower').focus({ preventScroll: true });
  };
  el('pond-reset').onclick = () => {
    showPondResults(false);
    el('pond-details').open = false;
    el('web-details').open = false;
    frontier = 3.2;
    zoom = false;
    changeRate(3.2, '');
    document.querySelector('[data-pond-guess]').focus({ preventScroll: true });
  };
  el('growth-rate').oninput = e => changeRate(+e.target.value);
  el('branch-zoom').onclick = () => {
    zoom = !zoom;
    if (zoom && (rate < 3.44 || rate > 3.61)) changeRate(3.55);
    else renderPond();
  };
  el('branch-window').onclick = () => changeRate(3.83);
  function stepWeek() {
    step++;
    drawCobweb(el('web-canvas'), rate, orbit, step);
    renderWeek();
    if (el('web-step').disabled) el('web-reset').focus({ preventScroll: true });
  }
  all('[data-web-guess]').forEach(button => button.onclick = () => {
    webMessage = button.dataset.webGuess === 'up' ? copy.webRise : copy.webSurprise;
    stepWeek();
    el('web-step').focus({ preventScroll: true });
  });
  el('web-step').onclick = () => {
    webMessage = '';
    stepWeek();
  };
  el('web-reset').onclick = () => {
    step = 0;
    webMessage = '';
    drawCobweb(el('web-canvas'), rate, orbit, step);
    renderWeek();
    document.querySelector('[data-web-guess]').focus({ preventScroll: true });
  };

  const LORENZ_END = 34, LORENZ_HZ = 100;
  let lorenzFirst, lorenzSecond;
  let lorenzGuess, view = 0, turnFrame = 0, heading = -.20;
  const views = [-.20, -.92, .40, 1.05];
  let lorenzMessage = '';
  const viewLabel = i => words('Turn · View ' + (i + 1) + ' of 4', '转个角度 · 视角 ' + (i + 1) + ' / 4');
  const progressLabel = time => Math.round(time / LORENZ_END * 100) + '%';

  function loadLorenz() {
    const make = x => integrate(lorenzRates, [x, 1, 1], 1 / 200, 2, LORENZ_END * LORENZ_HZ + 1);
    lorenzFirst ||= make(.506127);
    lorenzSecond ||= make(.506);
  }

  function paintLorenz(time) {
    drawLorenz(el('lorenz-canvas'), lorenzFirst || [[.506127, 1, 1]],
      lorenzSecond || [[.506, 1, 1]], Math.round(time * LORENZ_HZ), heading);
    el('lorenz-time').value = time;
    update('lorenz-time-value', progressLabel(time));
    el('lorenz-time').setAttribute('aria-valuetext', progressLabel(time));
  }

  function finishLorenz() {
    lorenzMessage = lorenzGuess === 'two' ? copy.lorenzTwo : copy.lorenzOne;
    el('lorenz-story').hidden = false;
    renderLorenzControls();
  }

  const lorenz = animator(paintLorenz, finishLorenz);

  function renderLorenzControls() {
    update('lorenz-play', lorenz.running ? copy.pause :
      lorenz.time >= LORENZ_END ? copy.replay : lorenz.time > 0 ? copy.resume : copy.drawPaths);
    update('lorenz-feedback', lorenzMessage);
    update('lorenz-rotate', viewLabel(view));
    el('lorenz-skip').hidden = lorenz.time >= LORENZ_END;
  }

  function playLorenz() {
    loadLorenz();
    if (lorenz.running) {
      lorenz.stop();
    } else {
      lorenzMessage = copy.lorenzDrawing;
      lorenz.play(LORENZ_END, 5.6, lorenz.time >= LORENZ_END ? 0 : lorenz.time);
    }
    renderLorenzControls();
  }

  all('[data-lorenz-guess]').forEach(button => button.onclick = () => {
    lorenzGuess = button.dataset.lorenzGuess;
    el('lorenz-prediction').hidden = true;
    el('lorenz-transport').hidden = false;
    playLorenz();
    el('lorenz-play').focus();
  });
  el('lorenz-play').onclick = playLorenz;
  el('lorenz-skip').onclick = () => {
    lorenz.seek(LORENZ_END);
    finishLorenz();
    el('lorenz-play').focus({ preventScroll: true });
  };
  el('lorenz-reset').onclick = () => {
    cancelAnimationFrame(turnFrame);
    view = 0;
    heading = views[0];
    lorenzMessage = '';
    el('lorenz-story').hidden = true;
    el('lorenz-story').open = false;
    el('lorenz-transport').hidden = true;
    el('lorenz-prediction').hidden = false;
    lorenz.seek(0);
    renderLorenzControls();
    document.querySelector('[data-lorenz-guess]').focus({ preventScroll: true });
  };
  el('lorenz-time').oninput = e => {
    lorenz.seek(+e.target.value);
    renderLorenzControls();
  };
  el('lorenz-rotate').onclick = () => {
    view = (view + 1) % views.length;
    update('lorenz-rotate', viewLabel(view));
    cancelAnimationFrame(turnFrame);
    const from = heading, to = views[view];
    const start = performance.now();
    const turn = now => {
      const mix = reducedMotion.matches ? 1 : Math.min(1, (now - start) / 360);
      heading = from + (to - from) * (1 - (1 - mix) ** 3);
      paintLorenz(lorenz.time);
      if (mix < 1) turnFrame = requestAnimationFrame(turn);
    };
    turn(start);
  };

  const quiz = [
    {
      q: words('Two simulated swings start with the same angles and speeds. What happens?', '两个模拟双摆的起始角度和速度完全相同。会发生什么？'),
      options: [words('They trace the same path again.', '它们再次走过同一条轨迹。'),
        words('They must split after a while.', '过一会儿必定分开。'), words('The model picks a random path.', '模型随机选一条轨迹。')],
      answer: 0,
      explain: words('The model follows fixed rules. Identical starts produce identical motion.', '模型遵循固定规则。起始状态完全相同，运动也完全相同。')
    }, {
      q: words('Why can a tiny starting nudge matter later?', '为什么起点的一点变化后来会有很大影响？'),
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

  function plain(text) {
    return text.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  }

  const lessonLabels = all('.chaos [data-zh], .chaos [data-zh-html], .chaos-skip').map(node => {
    const { en, enHtml, zh, zhHtml } = node.dataset;
    return words(plain(en || enHtml || node.textContent), plain(zh || zhHtml));
  });
  const imageLabels = all('[data-alt-zh]').map(img => words(img.alt, img.dataset.altZh));
  const navLabels = all('[data-nav]').map(node => words(node.dataset.nav, node.dataset.navZh));
  Lab.readAll(() => readings([
    ...lessonLabels,
    ...imageLabels,
    ...navLabels,
    ...Object.values(copy),
    Lab.UI.theme,
    ...views.map((_, i) => viewLabel(i)),
    ...[0, 5, 10, 15, 20].map(seconds),
    ...[0, 25, 30, 40, 50, 60, 75, 100].map(v => words(v + '%', v + '%')),
    ...['0', '100', '200', '101', '104', '108', '112', '2.6', '3.0', '3.4', '3.8', '4.0', '3.44', '3.50', '3.55', '3.60']
      .map(v => words(v, v))
  ]));
  Lab.readAll(() => Lab.blockTexts(el('chaos-main')));

  function meterReading(id, value) {
    const label = el(id).querySelector('[data-zh]').dataset;
    return words(label.en + ' ' + value.en, label.zh + ' ' + value.zh);
  }

  // Register the current measurement for a capture at any point in an activity.
  Lab.readAll(() => {
    const swingTime = swing.time.toFixed(1);
    const frame = Math.round(swing.time * SWING_HZ);
    const gap = matched ? 0 : gaps[frame];
    const progress = progressLabel(lorenz.time);
    const week = pondUnlocked ? 112 : 0;
    const reading = [
      meterReading('swing-clock-reading', seconds(swingTime)),
      meterReading('swing-gap-reading', centimeters(gapLabel(gap))), seconds(swingTime),
      pondLabel(week, series[week]),
      words(rate.toFixed(3), rate.toFixed(3)), pondLabel(step, orbit[step]), words(progress, progress)
    ];
    if (forecastRevealed) {
      const time = horizons[round];
      reading.push(forecastResult(time, lane), ...results.get(time).map(countLabel));
    }
    return readings(reading);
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
    (Lab.registerPool || Lab.readAll)(() => {
      prepareEnsemble();
      const forecastPool = horizons.flatMap(time => [
        ...lanes.map((_, i) => forecastResult(time, i)), ...results.get(time).map(countLabel)
      ]);
      return readings([...bank, Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, score(total), ...forecastPool]);
    });
  }

  const quizHost = el('quiz');
  const quizRun = Lab.quiz(quizHost, quiz, { count: quiz.length });
  const quizReset = el('quiz-reset');
  const questionText = quizHost.querySelector('.qtext');
  questionText.tabIndex = -1;
  quizHost.querySelector('.feedback').setAttribute('role', 'status');
  quizHost.querySelector('.explain').id = 'quiz-explain';
  quizHost.querySelector('.qnext').setAttribute('aria-describedby', 'quiz-explain');
  quizHost.addEventListener('click', e => {
    if (e.target.matches('.qnext')) {
      if (!quizHost.querySelector('.opt')) quizReset.hidden = true;
      questionText.focus({ preventScroll: true });
    }
    if (e.target.matches('.opt')) {
      quizReset.hidden = false;
      if (e.detail === 0) quizHost.querySelector('.qnext').focus({ preventScroll: true });
    }
  });
  quizReset.onclick = () => {
    quizRun.restart();
    quizReset.hidden = true;
    questionText.focus();
  };

  changeRate(3.2, '');
  Lab.onLang(() => {
    paintSwing(swing.time);
    renderSwingControls();
    paintForecast(forecast.time);
    renderForecast();
    renderPond();
    paintLorenz(lorenz.time);
    renderLorenzControls();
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

  observe('swing-canvas', () => paintSwing(swing.time));
  observe('gap-canvas', () => paintSwing(swing.time));
  observe('forecast-canvas', () => paintForecast(forecast.time));
  for (const id of ['pond-preview', 'pond-canvas', 'branch-canvas', 'web-canvas']) observe(id, paintPond);
  observe('lorenz-canvas', () => paintLorenz(lorenz.time));
})();
