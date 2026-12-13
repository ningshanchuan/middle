(() => {
  'use strict';

  const B = (en, zh) => ({ en, zh });
  const title = B('Measuring a Pendulum’s Period', '用多次摆动测量单摆周期');
  const copy = {
    match: B('Match lengths', '设成相同摆长'),
    restore: B('Restore separate lengths', '恢复各自的摆长'),
    matched: B('With equal lengths, the bobs swing together.', '摆长相同时，各摆的步调一致。'),
    separate: B('Try matching the lengths. Shorter pendulums swing back and forth more often.',
      '试着把摆长调成一样。相同时间内，摆越短，来回摆动的次数越多。'),
    pause: B('Pause', '暂停'),
    play: B('Play', '播放'),
    angleSix: B('Set angle to 6°', '释放角调到 6°'),
    angleTwelve: B('Set angle to 12°', '释放角调到 12°'),
    mark: B('Mark next crossing', '标记下次过线'),
    restart: B('Start a new set', '开始新一组'),
    step: B('Step to crossing', '逐次过线'),
    stepStamp: B('Step to finish stamp', '前进到结束读数'),
    waiting: B('Waiting for the next rightward crossing.', '等待下一次向右过线。'),
    counting: B('The timer is counting full cycles.', '秒表正在记录完整摆动。'),
    oneDone: B('The one-cycle stamp is in. Keep watching for cycle five.', '一次摆动的读数已记下。继续观察，直到第五次。'),
    read: B('Subtract the start from each finish. Then divide by the cycle count.', '分别用结束读数减去开始读数，再除以周期数。'),
    saved: B('Trial recorded. Mark the next crossing to repeat.', '已记录。标记下一次过线，继续试测。'),
    complete: B('Three trials recorded. Compare the two spreads below.', '已记录三组。比较下方的两个极差。'),
    noStamps: B('No stopwatch stamps yet.', '还没有秒表读数。'),
    cancel: B('Trial canceled. Earlier records are still in the table.', '这次试测已取消。先前的记录仍在表中。'),
    photo: B('Glowing pendulums leave curved trails in the night', '发光摆球在夜色中留下弧形光迹')
  };

  const questions = [
    {
      q: B('Timing starts as the bob crosses the center toward the right. When is one cycle complete?',
        '摆球向右经过中央时开始计时。什么时候完成一次全振动？'),
      options: [B('At the next rightward crossing', '下一次向右过线时'), B('At the next leftward crossing', '下一次向左过线时'),
        B('At the right end of the arc', '到达弧线右端时')],
      answer: 0,
      explain: B('A full cycle ends at the same position with the same direction of motion.', '回到同一位置且运动方向相同，才完成一个周期。')
    },
    {
      q: B('A stopwatch reads 2.10 s at the start and 8.40 s after five cycles. What is the period estimate?',
        '秒表开始读数是 2.10 秒，五个周期后是 8.40 秒。周期估计值是多少？'),
      options: [B('1.68 s', '1.68 秒'), B('6.30 s', '6.30 秒'), B('1.26 s', '1.26 秒')],
      answer: 2,
      explain: B('The elapsed time is 6.30 seconds. Divide by five to get 1.26 seconds per cycle.', '经过了 6.30 秒。除以 5，得到周期 1.26 秒。')
    },
    {
      q: B('The start is on time and both finishes are 0.15 s late. What is the error per cycle when you time five?',
        '开始按表准确，两次结束都晚按了 0.15 秒。计五个周期时，每个周期偏差多少？'),
      options: [B('0.03 s too long', '偏大 0.03 秒'), B('0.15 s too long', '偏大 0.15 秒'),
        B('0.03 s too short', '偏小 0.03 秒')],
      answer: 0,
      explain: B('The total time is 0.15 seconds too long. Divide that error by five.', '总用时偏大 0.15 秒。把这段偏差除以 5。')
    },
    {
      q: B('Three estimates are 1.10 s, 1.25 s, and 1.15 s. What is their spread?',
        '三次估计值为 1.10 秒、1.25 秒和 1.15 秒。极差是多少？'),
      options: [B('0.05 s', '0.05 秒'), B('0.15 s', '0.15 秒'), B('1.25 s', '1.25 秒')],
      answer: 1,
      explain: B('Subtract the smallest estimate, 1.10 seconds, from the largest, 1.25 seconds.', '用最大值 1.25 秒减去最小值 1.10 秒。')
    },
    {
      q: B('Two pendulums have the same small release angle. Which has the longer period?',
        '两个摆的释放角相同，也都很小。哪个摆的周期更长？'),
      options: [B('The 20 cm pendulum', '摆长 20 厘米的摆'), B('Both take the same time', '两个摆的周期相同'),
        B('The 60 cm pendulum', '摆长 60 厘米的摆')],
      answer: 2,
      explain: B('At the same gravity and a small release angle, greater length gives a longer period.',
        '重力条件相同、释放角很小时，摆长越大，周期越长。')
    },
    {
      q: B('In this small-angle model, what changes when you lower the release angle from 12° to 6°?',
        '在这个小角度模型中，释放角从 12° 调到 6°，什么量会改变？'),
      options: [B('Both length and period', '摆长和周期'), B('Amplitude', '振幅'), B('Length only', '只有摆长')],
      answer: 1,
      explain: B('The bob swings through a smaller angle. The model keeps the period fixed at the same length.',
        '摆球摆动的角度变小。摆长不变时，模型中的周期保持不变。')
    },
    {
      q: B('Three measured periods are very close. What does their small spread show?',
        '三次测得的周期很接近。极差小说明什么？'),
      options: [B('The measurements agree with each other', '这几次测量的结果相互接近'),
        B('Every measurement is accurate', '每次测量都很准确'), B('The stopwatch has zero reaction delay', '按秒表没有延迟')],
      answer: 0,
      explain: B('A small spread shows good repeatability. A consistent timing or setup error can still affect every trial.',
        '极差小说明重复测量的结果接近。同一种误差仍可能影响每次测量。')
    }
  ];

  Lab.ready(() => {
    const $ = id => document.getElementById(id);
    const L = Lab.L;
    const crumb = document.querySelector('.lab-nav .crumb');
    if (!Lab.topic && crumb) {
      const topic = document.createElement('span');
      topic.className = 't';
      const label = document.createElement('span');
      label.dataset.zh = title.zh;
      label.textContent = title.en;
      topic.append('/ ', label);
      crumb.append(topic);
      Lab.translate(crumb);
      Lab.onLang(() => { document.title = L(title) + ' · ' + L(Lab.UI.home); });
    }
    const svg = (tag, attrs) => {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      setAttrs(node, attrs);
      return node;
    };
    function setAttrs(node, attrs) {
      for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, value);
      return node;
    }
    const written = new WeakMap();
    const put = (node, value) => {
      if (written.get(node) === value) return;
      if (node.textContent !== value) node.textContent = value;
      written.set(node, value);
    };
    const show = (node, value) => { if (node.hidden === value) node.hidden = !value; };
    function disable(node, value) {
      const state = String(value);
      if (node.getAttribute('aria-disabled') !== state) node.setAttribute('aria-disabled', state);
    }
    const ms = n => Math.round(n * 1000);
    const fromMs = n => (n / 1000).toFixed(3);
    const seconds = n => Lab.lang === 'zh' ? n + ' 秒' : n + ' s';
    const centimeters = n => Lab.lang === 'zh' ? n + ' 厘米' : n + ' cm';
    const smallMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const gravity = 9.81;
    const fullTurn = 2 * Math.PI;
    const defaults = Array.from({ length: 9 }, (_, i) => 100 * gravity * (18 / (12 + i) / fullTurn) ** 2);
    const cycle = length => fullTurn * Math.sqrt(length / 100 / gravity);
    const pairs = [[0.24, 0.10], [0.11, 0.28], [0.18, 0.21]];
    const measures = [0, 1, 5];
    const stampIds = ['stamp-start', 'stamp-one', 'stamp-five'];
    const eps = 1e-7;
    let lengths = defaults.slice();
    let bob = 4;
    let angle = 12;
    let time = 0;
    let lastFrame = null;
    let frame = 0;
    let playing = !smallMotion.matches;
    let matched = false;
    let delay = true;
    let records = [[], []];
    let trial = null;
    let trialCanceled = false;
    let scrubbing = null;
    const visible = new Set();
    const activeRecords = () => records[Number(delay)];
    const pendulumPeriod = () => cycle(lengths[bob]);
    const currentCycle = () => Math.max(0, Math.min(5, Math.floor((time - trial.start + eps) / trial.period)));
    const stage = $('wave-svg');
    const bounds = [42, 678];
    const yMid = 120;
    const lengthControl = $('length');
    const playButtons = ['wave-play', 'bench-play', 'sheet-play'].map($);
    const stepButtons = ['step', 'sheet-step'].map($);
    const stampLabels = stampIds.map(id => $(id).previousElementSibling);
    const localizedText = node => Lab.lang === 'zh' ? node.dataset.zh : node.dataset.en;
    const waveNodes = lengths.map((_, i) => {
      const x = bounds[0] + i * (bounds[1] - bounds[0]) / 8;
      const track = svg('line', { x1:x, x2:x, class:'wave-track' });
      const ticks = svg('path', { class:'wave-tick', fill:'none' });
      $('wave-tracks').append(track, ticks);
      const bobNode = svg('g', { class:'wave-point' });
      bobNode.append(svg('circle', { class:'halo', r:20 }), svg('circle', { class:'ring', r:14 }),
        svg('circle', { r:9, fill:'url(#brass)' }), svg('circle', { r:2.1, cx:-2.7, cy:-3, fill:'#fff7d6', opacity:.85 }));
      $('wave-bobs').append(bobNode);
      return { x, track, ticks, bobNode, reach: 0 };
    });
    const rulerTicks = Array.from({ length: 6 }, (_, i) => {
      const tick = document.createElement('div');
      tick.className = 'ruler-tick';
      const label = document.createElement('span');
      label.textContent = i;
      tick.append(label);
      $('ruler-grid').append(tick);
      return tick;
    });
    const rulerStamps = measures.map(() => {
      const mark = document.createElement('div');
      mark.className = 'ruler-stamp';
      mark.hidden = true;
      $('ruler-grid').append(mark);
      return mark;
    });
    let rulerPeriod;
    let rulerTrial;

    function drawMotion(shownTime, length) {
      const maxAngle = angle * Math.PI / 180;
      const points = waveNodes.map((node, i) => {
        const {x, track, ticks, bobNode} = node;
        const len = matched || bob === i ? length : lengths[i];
        const a = -maxAngle * Math.cos(fullTurn * shownTime / cycle(len));
        const radius = 405 * len / 72;
        const reach = radius * Math.sin(maxAngle);
        if (node.reach !== reach) {
          node.reach = reach;
          setAttrs(track, { y1:yMid - reach, y2:yMid + reach });
          ticks.setAttribute('d', `M${x - 6} ${yMid - reach}h12M${x - 6} ${yMid + reach}h12`);
        }
        const y = yMid + radius * Math.sin(a);
        bobNode.setAttribute('transform', `translate(${x} ${y})`);
        return [x, y];
      });
      let ribbon = 'M' + points[0].join(' ');
      for (let i = 1; i < points.length; i++) {
        const [x0, y0] = points[i - 1];
        const [x1, y1] = points[i];
        const mid = (x0 + x1) / 2;
        ribbon += ` C${mid} ${y0} ${mid} ${y1} ${x1} ${y1}`;
      }
      $('wave-ribbon').setAttribute('d', ribbon);
      $('wave-ribbon-shadow').setAttribute('d', ribbon);

      const p = cycle(length);
      const phase = fullTurn * shownTime / p;
      const a = -maxAngle * Math.cos(phase);
      const lengthPx = length * 2.08;
      const x = 160 + lengthPx * Math.sin(a);
      const y = 31 + lengthPx * Math.cos(a);
      const reach = lengthPx * Math.sin(maxAngle);
      const endY = 31 + lengthPx * Math.cos(maxAngle);
      setAttrs($('swing-length'), { x1:160, y1:31, x2:x, y2:y });
      setAttrs($('swing-bob'), { cx:x, cy:y });
      $('swing-arc').setAttribute('d', `M${160 - reach} ${endY}A${lengthPx} ${lengthPx} 0 0 0 ${160 + reach} ${endY}`);
      $('swing-angle').setAttribute('d', `M160 62A31 31 0 0 ${a <= 0 ? 1 : 0} ${160 + 31 * Math.sin(a)} ${31 + 31 * Math.cos(a)}`);
      const goingRight = Math.sin(phase) > 0;
      const direction = goingRight ? 1 : -1;
      const tip = x + direction * 32;
      $('swing-arrow').setAttribute('d', Math.abs(Math.sin(phase)) < .1 ? '' :
        `M${x + direction * 14} ${y}H${tip}l${-direction * 5} -4m${direction * 5} 4l${-direction * 5} 4`);
      $('swing-svg').classList.toggle('at-crossing', goingRight && Math.abs(a) < .24 * maxAngle);
    }

    function rulerScale() {
      const period = trial?.period ?? pendulumPeriod();
      const span = period * 5 + .40;
      const pct = elapsed => 100 * Math.min(1, Math.max(0, elapsed / span)) + '%';
      if (rulerPeriod !== period) {
        rulerPeriod = period;
        rulerTicks.forEach((tick, i) => { tick.style.left = pct(i * period); });
      }
      if (rulerTrial !== trial) {
        rulerTrial = trial;
        if (trial) rulerStamps.forEach((mark, i) => { mark.style.left = pct(trial.events[i] - trial.start); });
      }
      rulerStamps.forEach((mark, i) => {
        show(mark, Boolean(trial && time + eps >= trial.events[i]));
      });
      const started = trial && time + eps >= trial.start;
      const elapsed = started ? Math.min(time, trial.events[2]) - trial.start : 0;
      $('ruler-progress').style.width = pct(elapsed);
      $('ruler-cursor').style.left = pct(elapsed);
      show($('ruler-cursor'), Boolean(started));
    }

    function statusKey() {
      if (!trial) return trialCanceled ? 'cancel' : activeRecords().length === 3 ? 'complete' : null;
      if (trial.saved) return activeRecords().length === 3 ? 'complete' : 'saved';
      if (time + eps < trial.start) return 'waiting';
      if (time + eps < trial.events[1]) return 'counting';
      if (time + eps < trial.events[2]) return 'oneDone';
      return 'read';
    }

    function updateTiming() {
      const stampAvailable = Boolean(trial && time + eps >= trial.events[2]);
      const counting = Boolean(trial && time + eps >= trial.start);
      put($('cycle-count'), counting ? String(currentCycle()) + ' / 5' : '—');
      stampIds.forEach((id, i) => {
        const value = trial && time + eps >= trial.events[i] ? seconds(fromMs(trial.stamps[i])) : '—';
        put($(id), value);
      });
      disable($('record'), !stampAvailable || trial.saved);
      disable($('start'), Boolean(trial && !trial.saved));
      show($('cancel-trial'), Boolean(trial && !trial.saved));
      show($('repeat-trial'), !trial || trial.saved);
      show($('calculations'), Boolean(trial?.saved));
      const lastStamp = counting && currentCycle() === 5 && !stampAvailable;
      stepButtons.forEach(button => put(button, L(lastStamp ? copy.stepStamp : copy.step)));
      put($('status'), L(copy[statusKey()]));
      rulerScale();
    }

    function renderFrame() {
      drawMotion(time, scrubbing && !scrubbing.canceled ? Number(lengthControl.value) : lengths[bob]);
      if (scrubbing) return;
      const clock = seconds(time.toFixed(2));
      put($('wave-time'), clock);
      put($('bench-time'), clock);
      updateTiming();
    }

    function canAnimate() {
      return playing && !scrubbing && !document.hidden && visible.size > 0;
    }
    function queueFrame() {
      if (canAnimate() && !frame) frame = requestAnimationFrame(tick);
    }
    function tick(now) {
      frame = 0;
      if (!canAnimate()) { lastFrame = null; return; }
      if (lastFrame !== null) time += Math.min(.06, (now - lastFrame) / 1000);
      lastFrame = now;
      renderFrame();
      queueFrame();
    }
    function changePlayback(next) {
      playing = next;
      lastFrame = null;
      playButtons.forEach(button => put(button, L(playing ? copy.pause : copy.play)));
      updateTiming();
      queueFrame();
    }
    function lengthLabel(length) {
      const readable = centimeters(length.toFixed(1));
      put($('length-value'), readable);
      lengthControl.setAttribute('aria-valuetext', readable);
    }
    function syncLabels() {
      put($('match-lengths'), L(matched ? copy.restore : copy.match));
      $('match-lengths').setAttribute('aria-pressed', String(matched));
      put($('wave-reason'), L(matched ? copy.matched : copy.separate));
      put($('amplitude'), L(angle === 12 ? copy.angleSix : copy.angleTwelve));
      put($('angle'), angle + '°');
      put($('start'), L(activeRecords().length === 3 ? copy.restart : copy.mark));
      put($('repeat-trial'), L(activeRecords().length === 3 ? copy.restart : copy.mark));
      lengthLabel(scrubbing && !scrubbing.canceled ? Number(lengthControl.value) : lengths[bob]);
      $('wave-photo').alt = L(copy.photo);
      $('phet-link').href = Lab.lang === 'zh'
        ? 'https://phet.colorado.edu/zh_CN/simulations/pendulum-lab'
        : 'https://phet.colorado.edu/en/simulations/pendulum-lab/';
      changePlayback(playing);
      updateCalculation();
    }

    function plotRecords() {
      const rows = [...$('results-body').rows];
      const saved = activeRecords();
      const model = pendulumPeriod();
      for (const [column, plot, spread] of [[0, 'dots-one', 'spread-one'], [1, 'dots-five', 'spread-five']]) {
        const values = saved.map(row => row[column]);
        rows.forEach((row, i) => put(row.cells[column + 1], i < values.length ? fromMs(values[i]) : '—'));
        put($(spread), values.length >= 2 ? fromMs(Math.max(...values) - Math.min(...values)) : '—');
        $(plot).replaceChildren(...values.map((value, index) => {
          const dot = document.createElement('i');
          dot.style.left = (50 + (value / 1000 - model) * 250) + '%';
          dot.style.top = (7 + index * 10) + 'px';
          return dot;
        }));
      }
      put($('trial-count'), saved.length + ' / 3');
      show($('reference-line'), saved.length > 0);
      show($('plot-empty'), saved.length === 0);
      put($('model-period'), seconds(model.toFixed(3)));
    }
    function resetClock(to = 0) {
      time = to;
      trial = null;
      trialCanceled = false;
      lastFrame = null;
      renderFrame();
    }
    function newSetup(startTime = 0) {
      records = [[], []];
      if (scrubbing) scrubbing.canceled = true;
      lengthControl.value = lengths[bob].toFixed(1);
      waveNodes.forEach(({track, bobNode}, i) => {
        track.classList.toggle('selected', i === bob);
        bobNode.classList.toggle('selected', i === bob);
      });
      resetClock(startTime);
      syncLabels();
      plotRecords();
    }
    function nextCrossing() {
      const p = pendulumPeriod();
      return (Math.floor((time + eps) / p - .25) + 1.25) * p;
    }
    function startTrial() {
      if (trial && !trial.saved) return;
      const newSet = activeRecords().length === 3;
      const saved = activeRecords();
      const period = pendulumPeriod();
      const start = nextCrossing();
      const [startDelay, stopDelay] = delay ? pairs[newSet ? 0 : saved.length] : [0, 0];
      const events = measures.map(n => start + n * period + (n === 0 ? startDelay : stopDelay));
      trialCanceled = false;
      trial = { period, start, events, stamps:events.map(ms), newSet, saved:false };
      syncLabels();
      renderFrame();
    }
    function recordTrial() {
      if (!trial || trial.saved || time + eps < trial.events[2]) return;
      if (trial.newSet) records[Number(delay)] = [];
      activeRecords().push(calculate());
      trial.saved = true;
      plotRecords();
      syncLabels();
    }
    function calculate() {
      const [start, one, five] = trial.stamps;
      return [one - start, Math.round((five - start) / 5)];
    }
    function updateCalculation() {
      if (!trial?.saved) return;
      const [estimateOne, estimateFive] = calculate();
      const durationFive = trial.stamps[2] - trial.stamps[0];
      const symbol = durationFive % 5 === 0 ? ' = ' : ' ≈ ';
      put($('work-one'), seconds(fromMs(estimateOne)) + ' ÷ 1 = ' + seconds(fromMs(estimateOne)));
      put($('work-five'), seconds(fromMs(durationFive)) + ' ÷ 5' + symbol + seconds(fromMs(estimateFive)));
    }
    function stepForward() {
      changePlayback(false);
      if (trial && currentCycle() === 5 && time < trial.events[2]) {
        time = trial.events[2];
      } else {
        time = nextCrossing();
      }
      renderFrame();
    }
    function commitLength() {
      const length = Number($('length').value);
      if (length.toFixed(1) === lengths[bob].toFixed(1)) {
        lengthLabel(lengths[bob]);
        renderFrame();
        return;
      }
      lengths[bob] = length;
      newSetup();
    }
    lengthControl.addEventListener('pointerdown', event => {
      if (event.button !== 0 || scrubbing) return;
      scrubbing = { id:event.pointerId };
      lastFrame = null;
    });
    addEventListener('pointerup', event => {
      if (scrubbing?.id !== event.pointerId) return;
      const canceled = scrubbing.canceled;
      scrubbing = null;
      if (canceled) renderFrame();
      else commitLength();
      queueFrame();
    });
    function cancelLength(keepPointer = false) {
      if (!scrubbing) return;
      if (keepPointer) scrubbing.canceled = true;
      else scrubbing = null;
      lengthControl.value = lengths[bob].toFixed(1);
      lengthLabel(lengths[bob]);
      renderFrame();
      queueFrame();
    }
    addEventListener('pointercancel', event => {
      if (scrubbing?.id === event.pointerId) cancelLength();
    });
    lengthControl.addEventListener('lostpointercapture', event => {
      if (scrubbing?.id === event.pointerId) cancelLength();
    });
    addEventListener('blur', () => cancelLength());
    addEventListener('keydown', event => {
      if (event.key === 'Escape' && scrubbing) cancelLength(true);
    });
    lengthControl.addEventListener('input', () => {
      if (scrubbing) {
        if (scrubbing.canceled) {
          lengthControl.value = lengths[bob].toFixed(1);
          return;
        }
        lengthLabel(Number(lengthControl.value));
        renderFrame();
      } else {
        commitLength();
      }
    });
    $('bob-choice').addEventListener('change', () => {
      bob = Number($('bob-choice').value);
      newSetup();
    });
    $('match-lengths').onclick = () => {
      matched = !matched;
      resetClock();
      syncLabels();
    };
    $('wave-three').onclick = () => { changePlayback(false); resetClock(3); };
    playButtons.forEach(button => { button.onclick = () => changePlayback(!playing); });
    $('wave-replay').onclick = () => { resetClock(); changePlayback(!smallMotion.matches); };
    $('amplitude').onclick = () => {
      angle = angle === 12 ? 6 : 12;
      newSetup();
    };
    const delayInputs = ['delay', 'compare-delay'].map($);
    function setDelay(nextDelay) {
      delay = nextDelay;
      delayInputs.forEach(input => { input.checked = delay; });
      trialCanceled = Boolean(trial && !trial.saved);
      trial = null;
      syncLabels();
      plotRecords();
    }
    delayInputs.forEach(input => { input.onchange = () => setDelay(input.checked); });
    $('start').onclick = startTrial;
    $('repeat-trial').onclick = () => {
      const focused = document.activeElement === $('repeat-trial');
      startTrial();
      if (focused) $('sheet-step').focus();
    };
    $('record').onclick = recordTrial;
    stepButtons.forEach(button => { button.onclick = stepForward; });
    $('cancel-trial').onclick = () => {
      trial = null;
      trialCanceled = true;
      renderFrame();
      $('sheet-step').focus();
    };
    $('reset').onclick = () => {
      bob = 4;
      angle = 12;
      matched = false;
      delay = true;
      lengths = defaults.slice();
      $('bob-choice').value = String(bob);
      delayInputs.forEach(input => { input.checked = true; });
      changePlayback(!smallMotion.matches);
      newSetup(smallMotion.matches ? 3 : 0);
    };
    $('read-stamps').onclick = () => {
      const values = trial ? trial.stamps.map((n, i) => time + eps >= trial.events[i]
        ? localizedText(stampLabels[i]) + L(B(', ', '，')) + seconds(fromMs(n))
        : null).filter(Boolean) : [];
      Lab.speak(values.length ? values.join(L(B('. ', '。'))) : L(copy.noStamps));
    };

    const photo = $('wave-photo');
    function missingPhoto() {
      photo.hidden = true;
      $('photo-fallback').hidden = false;
    }
    photo.addEventListener('error', missingPhoto);
    if (photo.complete && !photo.naturalWidth) missingPhoto();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) visible.add(entry.target);
        else visible.delete(entry.target);
      }
      lastFrame = null;
      queueFrame();
    });
    observer.observe(stage);
    observer.observe($('bench-motion'));
    observer.observe($('timing-sheet'));
    smallMotion.addEventListener('change', event => { if (event.matches) changePlayback(false); });
    document.addEventListener('visibilitychange', () => { lastFrame = null; queueFrame(); });

    newSetup(smallMotion.matches ? 3 : 0);
    Lab.onLang(() => { syncLabels(); renderFrame(); plotRecords(); });
    const quiz = $('quiz');
    Lab.quiz(quiz, questions, { count:questions.length });
    if (Lab.collectAll) {
      Lab.registerPool(() => questions.flatMap(({q, options, explain}) =>
        [q, ...options, explain].map(pair => [L(pair), Lab.lang])));
    }
    const quizQuestion = quiz.querySelector('.qtext');
    quizQuestion.tabIndex = -1;
    const quizNext = quiz.querySelector('.qnext');
    quiz.querySelector('.feedback').id = 'quiz-feedback';
    quiz.querySelector('.explain').id = 'quiz-explanation';
    quizNext.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) quizNext.focus();
      if (event.target.closest('.qnext')) quizQuestion.focus();
    });

    const readoutGroups = [
      [$('bench-readings'), 'span[data-zh]'],
      [$('stopwatch-readings'), 'span[data-zh]'],
      [$('error-bars'), '[data-zh]'],
      [$('bob-field'), '[data-zh]']
    ];
    Lab.onLang(() => {
      for (const [container, selector] of readoutGroups) {
        const phrases = [...container.querySelectorAll(selector)].map(localizedText);
        container.dataset.readPara = JSON.stringify([phrases.join(L(B('. ', '。')))]);
      }
    });

    // Include the labels the shared block collector skips and content revealed by the controls.
    Lab.readAll(() => {
      const labels = document.querySelectorAll(
        'main :is(button, .pend-btn, #photo-fallback, summary, .diagram-label, label)[data-zh], ' +
        'main :is(.delay-toggle, .wave-clock, .calculations, .trial-chip, #reference-line) [data-zh]'
      );
      const strings = [...labels].map(localizedText);
      const explanations = [...document.querySelectorAll('.pend-deeper > p')].flatMap(el => Lab.readUnits(el)?.parts ?? []);
      const feedback = [Lab.UI.right, Lab.UI.wrong, Lab.UI.nextQ, Lab.UI.again];
      const {photo, ...spokenCopy} = copy;
      return [...Object.values(spokenCopy).map(L), ...strings, ...explanations, ...feedback.map(L)]
        .map(value => [value, Lab.lang]);
    });
  });
})();
