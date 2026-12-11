(() => {
  'use strict';

  const { $, $$, L, fmt } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const tanks = { a: { start: 12, rate: 4 }, b: { start: 28, rate: 2 } };
  const duration = 12;
  const capacity = 64;
  const meeting = (tanks.b.start - tanks.a.start) / (tanks.a.rate - tanks.b.rate);
  const volume = (tank, time, rate = tanks[tank].rate) => tanks[tank].start + rate * time;
  const clamp = (number, min, max) => Math.min(max, Math.max(min, number));
  const readout = (number, digits = 1) => Number(number.toFixed(digits)).toString();
  const stage = $('.glass-stage');
  const clock = $('#shared-clock');
  const runText = $('#run-text');
  const bPlot = $('#b-plot');
  const comparePlot = $('#compare-plot');
  const strip = $('#time-strip');
  const rows = $$('.log-row');
  const sampleTimes = rows.map(row => Number(row.dataset.time));
  const pointSliders = [$('#point-p'), $('#point-q')];
  const compareClock = $('#comparison-clock');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const colorScheme = matchMedia('(prefers-color-scheme: dark)');
  const ui = {
    play: pair('Play fill', '播放注水'),
    pause: pair('Pause fill', '暂停注水'),
    replay: pair('Replay fill', '重播注水'),
    samplePlay: pair('Play the sampling clock', '播放采样过程'),
    samplePause: pair('Pause the sampling clock', '暂停采样过程'),
    leadsB: pair('Tank B holds more.', '乙箱的水量更多。'),
    leadsA: pair('Tank A holds more.', '甲箱的水量更多。'),
    same: pair('Both tanks hold 44 liters at minute 8.', '第 8 分钟，两箱都有 44 升。'),
    trace: pair('Trace back to zero', '退回第 0 分钟'),
    hideTrace: pair('Hide the zero trace', '收起回推标记'),
    within: pair('The traces meet within this window.', '两条线在观测时段内相交。'),
    atCrossing: pair('At the crossing, both tanks hold 44 liters.', '在交点处，两箱都有 44 升水。'),
    outside: pair('This window ends before the traces meet.', '观测结束时，两条线还没有相交。'),
    parallel: pair('Equal rates keep the gap at 16 liters.', '进水速度相同，两箱始终相差 16 升。'),
    rising: pair('More water flows in than flows out. The level rises.', '进水比出水快，水位上升。'),
    falling: pair('More water flows out than flows in. The level falls.', '出水比进水快，水位下降。'),
    steady: pair('The flows balance. The level stays steady.', '进水和出水一样快，水位保持不变。'),
    speakA: pair('Tank A starts with 12 liters and fills at 4 liters per minute.', '甲箱起初有 12 升水，每分钟进水 4 升。'),
    speakB: pair('Tank B starts with 28 liters and fills at 2 liters per minute.', '乙箱起初有 28 升水，每分钟进水 2 升。'),
    interval: pair('{from} to {to} min', '第 {from} 至第 {to} 分钟'),
    minutes: pair('{t} minutes', '{t} 分钟'),
    flowRate: pair('{rate} liters per minute', '{rate} 升/分钟'),
    reading: pair('{t} minutes, {v} liters', '{t} 分钟，{v} 升'),
    waiting: pair('First sample at minute 2.', '第 2 分钟采集第一条。'),
    graphDescription: pair('P is at {p}. Q is at {q}. The water rises {rise} liters over {run} minutes.', '点 P 对应 {p}。点 Q 对应 {q}。在 {run} 分钟内，水量增加 {rise} 升。'),
    compareDescription: pair('At {t} minutes, A holds {a} liters and B holds {b} liters.', '第 {t} 分钟，甲箱有 {a} 升，乙箱有 {b} 升。')
  };

  let time = 0;
  let playing = false;
  const visible = new Set();
  let autoStarted = false;
  let animation = 0;
  let previousFrame = 0;
  let holdUntil = 0;
  let rewindShown = false;
  let compareTime = meeting;
  let tableTimes = [2, 5];
  let graphTimes = [2, 6];
  let colors;

  function write(element, text) {
    text = String(text);
    if (element.textContent !== text && element.dataset.waterText !== text) {
      element.dataset.waterText = text;
      element.textContent = text;
    }
  }

  function paintClock(next) {
    time = clamp(next, 0, duration);
    const displayedTime = (Math.floor(time * 10 + 1e-7) / 10).toFixed(1);
    const visualTime = motion.matches ? Number(displayedTime) : time;
    const match = time === meeting;
    const valueText = fmt(ui.minutes, { t: displayedTime });
    if (clock.getAttribute('aria-valuetext') !== valueText) {
      clock.value = displayedTime;
      clock.setAttribute('aria-valuetext', valueText);
      write($('#clock-value'), displayedTime);
      write($('#amount-a'), volume('a', Number(displayedTime)).toFixed(1));
      write($('#amount-b'), volume('b', Number(displayedTime)).toFixed(1));
      const latest = sampleTimes.findLast(minute => minute <= Number(displayedTime));
      write($('#latest-reading'), latest == null ? L(ui.waiting) : fmt(ui.reading, { t: latest, v: volume('a', latest) }));
      rows.forEach(row => row.closest('tr').classList.toggle('is-current', Number(row.dataset.time) === latest));
    }
    $('#water-a').style.setProperty('--level', `${volume('a', visualTime) / capacity * 100}%`);
    $('#water-b').style.setProperty('--level', `${volume('b', visualTime) / capacity * 100}%`);
    stage.toggleAttribute('data-match', match);
    write($('#tank-status'), L(match ? ui.same : time < meeting ? ui.leadsB : ui.leadsA));
    if (visible.has(bPlot)) drawTankB();
  }

  function updateRunButton() {
    write(runText, L(playing ? ui.pause : time === duration ? ui.replay : ui.play));
    $('#run-icon').textContent = playing ? 'Ⅱ' : time === duration ? '↻' : '▶';
    write($('#replay-samples-text'), L(playing ? ui.samplePause : ui.samplePlay));
    $('#replay-samples > [aria-hidden]').textContent = playing ? 'Ⅱ' : '▶';
    stage.toggleAttribute('data-playing', playing && !motion.matches);
  }

  function queueFrame() {
    if (playing && visible.size && !animation && !document.hidden) animation = requestAnimationFrame(advanceClock);
  }

  function advanceClock(timestamp) {
    animation = 0;
    if (!playing || !visible.size || document.hidden) return;
    const elapsed = previousFrame ? Math.min(timestamp - previousFrame, 50) : 0;
    previousFrame = timestamp;
    if (timestamp >= holdUntil) {
      const next = time + elapsed / 690;
      if (time < meeting && next >= meeting) {
        holdUntil = timestamp + 1100;
        paintClock(meeting);
      } else {
        paintClock(next);
      }
    }
    if (time >= duration) setPlaying(false);
    else queueFrame();
  }

  function setPlaying(on) {
    playing = on;
    previousFrame = 0;
    holdUntil = 0;
    if (!on) {
      cancelAnimationFrame(animation);
      animation = 0;
    }
    updateRunButton();
    queueFrame();
  }

  function setClock(next) {
    autoStarted = true;
    setPlaying(false);
    paintClock(next);
    updateRunButton();
  }

  function showRate(source, rise, run) {
    write($(`#${source}-rise`), rise);
    write($(`#${source}-run`), run);
    write($(`#${source}-rate`), readout(rise / run));
  }

  function renderTable() {
    const [from, to] = [...tableTimes].sort((a, b) => a - b);
    for (const row of rows) {
      const minute = Number(row.dataset.time);
      const selected = tableTimes.includes(minute);
      row.setAttribute('aria-pressed', selected);
      $(`#strip-pin-${minute}`).classList.toggle('is-selected', selected);
    }
    const span = $('#strip-span');
    span.style.left = `${from * 10}%`;
    span.style.width = `${(to - from) * 10}%`;
    write($('#table-interval'), fmt(ui.interval, { from, to }));
    showRate('table', volume('a', to) - volume('a', from), to - from);
  }

  function loadRow(row) {
    const minute = Number(row.dataset.time);
    if (minute !== tableTimes[1]) tableTimes = [tableTimes[1], minute];
    renderTable();
  }

  function setupRows() {
    let drag;
    let suppressClick;
    const targetIsStrip = event => {
      const box = strip.getBoundingClientRect();
      return event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    };
    for (const row of rows) {
      row.addEventListener('click', event => {
        if (event.detail && suppressClick === row) {
          suppressClick = null;
          return;
        }
        loadRow(row);
      });
      row.addEventListener('pointerdown', event => {
        if (event.button !== 0 || drag) return;
        suppressClick = null;
        drag = { id: event.pointerId, x: event.clientX, y: event.clientY, ghost: null };
        row.setPointerCapture(event.pointerId);
      });
      row.addEventListener('pointermove', event => {
        if (drag?.id !== event.pointerId) return;
        if (!drag.ghost) {
          if (Math.hypot(event.clientX - drag.x, event.clientY - drag.y) < 7) return;
          drag.ghost = document.createElement('div');
          drag.ghost.className = 'table-float';
          drag.ghost.setAttribute('aria-hidden', 'true');
          const t = Number(row.dataset.time);
          drag.ghost.textContent = fmt(ui.reading, { t, v: volume('a', t) });
          document.body.append(drag.ghost);
        }
        const width = drag.ghost.offsetWidth;
        const left = clamp(event.clientX - width / 2, 4, innerWidth - width - 4);
        drag.ghost.style.transform = `translate(${left}px, ${Math.max(4, event.clientY - 42)}px)`;
        strip.classList.toggle('is-drop', targetIsStrip(event));
      });
      const finish = event => {
        if (drag?.id !== event.pointerId) return;
        if (drag.ghost) {
          suppressClick = row;
          if (event.type === 'pointerup' && targetIsStrip(event)) loadRow(row);
          drag.ghost.remove();
        }
        drag = null;
        strip.classList.remove('is-drop');
      };
      row.addEventListener('pointerup', finish);
      row.addEventListener('pointercancel', finish);
      row.addEventListener('lostpointercapture', finish);
    }
  }

  function graphReadings() {
    const [p, q] = graphTimes;
    const rise = volume('b', q) - volume('b', p);
    const run = q - p;
    graphTimes.forEach((t, index) => {
      const slider = pointSliders[index];
      slider.min = index === 0 ? 0 : p + 2;
      slider.max = index === 0 ? q - 2 : duration;
      write($(`#${slider.id}-value`), `(${t}, ${volume('b', t)})`);
      slider.value = t;
      slider.setAttribute('aria-valuetext', fmt(ui.reading, { t, v: volume('b', t) }));
    });
    showRate('graph', rise, run);
    write($('#b-plot-description'), fmt(ui.graphDescription, {
      p: fmt(ui.reading, { t: p, v: volume('b', p) }), q: fmt(ui.reading, { t: q, v: volume('b', q) }), rise, run
    }));
    drawTankB();
  }

  function movePoint(index, minute) {
    const slider = pointSliders[index];
    graphTimes[index] = clamp(Math.round(minute / 2) * 2, Number(slider.min), Number(slider.max));
    graphReadings();
  }

  function plotScale(canvas) {
    const box = canvas.getBoundingClientRect();
    const left = 31, right = box.width - 15, top = 12, bottom = box.height - 26;
    return {
      box, left, right, top, bottom,
      x: t => left + (right - left) * t / duration,
      y: v => bottom - (bottom - top) * v / capacity,
      minuteAt: x => duration * (x - left) / (right - left)
    };
  }

  function setupGraph() {
    let drag;
    pointSliders.forEach((slider, i) => slider.addEventListener('input', () => movePoint(i, Number(slider.value))));
    bPlot.addEventListener('pointerdown', event => {
      if (event.button !== 0 || drag) return;
      const scale = plotScale(bPlot);
      const x = event.clientX - scale.box.left, y = event.clientY - scale.box.top;
      const distances = graphTimes.map(t => Math.hypot(x - scale.x(t), y - scale.y(volume('b', t))));
      const graphY = scale.y(volume('b', clamp(scale.minuteAt(x), 0, duration)));
      if (Math.min(...distances) > 24 && Math.abs(y - graphY) > 17) return;
      const index = distances[0] <= distances[1] ? 0 : 1;
      drag = { index, id: event.pointerId };
      bPlot.setPointerCapture(event.pointerId);
      movePoint(index, scale.minuteAt(x));
    });
    bPlot.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      const scale = plotScale(bPlot);
      movePoint(drag.index, scale.minuteAt(event.clientX - scale.box.left));
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      bPlot.addEventListener(event, e => { if (e.pointerId === drag?.id) drag = null; });
    }
  }

  function line(ctx, points, color, width = 1, dash = []) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function marker(ctx, x, y, radius, color, diamond = false) {
    ctx.beginPath();
    if (diamond) {
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x + radius, y);
      ctx.lineTo(x, y + radius);
      ctx.lineTo(x - radius, y);
      ctx.closePath();
    } else {
      ctx.arc(x, y, radius, 0, 2 * Math.PI);
    }
    ctx.fillStyle = colors.paper;
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  function chart(canvas, windowEnd = duration) {
    const layout = plotScale(canvas);
    const { box, x, y, left, right, top, bottom } = layout;
    if (!box.width || !colors) return null;
    const dpr = Math.min(devicePixelRatio || 1, 3);
    const width = Math.round(box.width * dpr), height = Math.round(box.height * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, box.width, box.height);
    ctx.lineJoin = 'round';
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillStyle = colors.muted;
    for (let v = 4; v <= capacity; v += 4) {
      const major = v % 8 === 0;
      line(ctx, [[left, y(v)], [right, y(v)]], major ? colors.grid : colors.minor);
      if (major) ctx.fillText(v, left - 7, y(v));
    }
    ctx.textAlign = 'center';
    for (let t = 0; t <= duration; t += 2) {
      line(ctx, [[x(t), top], [x(t), bottom]], colors.grid);
      ctx.fillText(t, x(t), bottom + 15);
    }
    ctx.textAlign = 'right';
    ctx.fillText('0', left - 7, bottom);
    if (windowEnd < duration) {
      ctx.save();
      ctx.globalAlpha = .67;
      ctx.fillStyle = colors.field;
      ctx.fillRect(x(windowEnd), top, right - x(windowEnd), bottom - top);
      ctx.restore();
      line(ctx, [[x(windowEnd), top], [x(windowEnd), bottom]], colors.muted, 1.4, [3, 4]);
    }
    line(ctx, [[left, top], [left, bottom], [right, bottom]], colors.muted, 1.25);
    return { ...layout, ctx };
  }

  function drawTankB() {
    const plot = chart(bPlot);
    if (!plot) return;
    const { ctx, x, y, bottom } = plot;
    const [p, q] = graphTimes;
    const pX = x(p), pY = y(volume('b', p)), qX = x(q), qY = y(volume('b', q));
    const traceTime = motion.matches ? Math.floor(time * 10 + 1e-7) / 10 : time;
    const clockX = x(traceTime), clockY = y(volume('b', traceTime));
    const origin = [x(0), y(volume('b', 0))];
    line(ctx, [origin, [x(duration), y(volume('b', duration))]], colors.b, 1.5, [4, 5]);
    line(ctx, [origin, [clockX, clockY]], colors.b, 2.8);
    line(ctx, [[clockX, bottom], [clockX, clockY]], colors.muted, 1, [2, 4]);
    marker(ctx, clockX, clockY, 3, colors.muted);
    ctx.beginPath();
    ctx.moveTo(pX, pY);
    ctx.lineTo(qX, pY);
    ctx.lineTo(qX, qY);
    ctx.closePath();
    ctx.save();
    ctx.globalAlpha = .13;
    ctx.fillStyle = colors.b;
    ctx.fill();
    ctx.restore();
    line(ctx, [[pX, pY], [qX, pY], [qX, qY]], colors.b, 2, [5, 4]);
    if (pY - qY >= 10) line(ctx, [[qX - 6, pY], [qX - 6, pY - 6], [qX, pY - 6]], colors.b);
    if (rewindShown) {
      const interceptY = y(volume('b', 0));
      marker(ctx, x(0), interceptY, 5, colors.gold);
      ctx.fillStyle = colors.gold;
      ctx.textAlign = 'left';
      ctx.fillText('28', x(0) + 10, interceptY + 13);
    }
    marker(ctx, pX, pY, 6, colors.b);
    marker(ctx, qX, qY, 6, colors.b, true);
    ctx.fillStyle = colors.b;
    ctx.textAlign = 'center';
    ctx.fillText('P', pX, pY - 15);
    ctx.fillText('Q', qX, qY - 15);
  }

  function drawComparison(windowEnd, aRate) {
    const plot = chart(comparePlot, windowEnd);
    if (!plot) return;
    const { ctx, x, y, top, bottom } = plot;
    const crossing = aRate !== tanks.b.rate && meeting <= windowEnd;
    const meetingX = x(meeting), meetingY = y(volume('b', meeting));
    if (crossing) {
      line(ctx, [[x(0), meetingY], [meetingX, meetingY], [meetingX, bottom]], colors.gold, 1.3, [3, 4]);
    }
    const trace = tank => [[x(0), y(volume(tank, 0))], [x(windowEnd), y(volume(tank, windowEnd, tank === 'a' ? aRate : tanks.b.rate))]];
    line(ctx, trace('a'), colors.a, 2.8);
    line(ctx, trace('b'), colors.b, 2.8, [7, 4]);
    const cursorX = x(compareTime);
    const amountA = volume('a', compareTime, aRate), amountB = volume('b', compareTime);
    line(ctx, [[cursorX, top], [cursorX, bottom]], colors.muted, 1, [3, 4]);
    if (crossing) marker(ctx, meetingX, meetingY, 8, colors.gold);
    if (amountA === amountB) {
      ctx.beginPath();
      ctx.arc(cursorX, y(amountA), 3.5, 0, 2 * Math.PI);
      ctx.fillStyle = colors.gold;
      ctx.fill();
    } else {
      marker(ctx, cursorX, y(amountA), 4.5, colors.a);
      marker(ctx, cursorX, y(amountB), 5, colors.b, true);
    }
  }

  function renderComparison() {
    const equalRates = $('input[name="pumps"]:checked').value === 'equal';
    const windowEnd = Number($('input[name="window"]:checked').value);
    const aRate = equalRates ? tanks.b.rate : tanks.a.rate;
    const selectedTime = Math.min(compareTime, windowEnd);
    compareTime = selectedTime;
    compareClock.max = windowEnd;
    compareClock.value = selectedTime;
    compareClock.setAttribute('aria-valuetext', fmt(ui.minutes, { t: selectedTime }));
    write($('#comparison-clock-value'), selectedTime);
    for (const tank of ['a', 'b']) {
      const amount = volume(tank, selectedTime, tank === 'a' ? aRate : tanks.b.rate);
      write($(`#compared-${tank}`), readout(amount));
      $(`#bar-${tank}`).style.width = `${amount / capacity * 100}%`;
    }
    let status = ui.within;
    if (equalRates) status = ui.parallel;
    else if (windowEnd < meeting) status = ui.outside;
    else if (selectedTime === meeting) status = ui.atCrossing;
    write($('#comparison-status'), L(status));
    write($('#compare-description'), fmt(ui.compareDescription, {
      t: selectedTime, a: readout(volume('a', selectedTime, aRate)), b: readout(volume('b', selectedTime))
    }));
    drawComparison(windowEnd, aRate);
  }

  function renderFlows() {
    const inflow = Number($('#flow-in').value), outflow = Number($('#flow-out').value);
    for (const [name, rate] of [['in', inflow], ['out', outflow]]) {
      write($(`#flow-${name}-value`), rate);
      $(`#flow-${name}`).setAttribute('aria-valuetext', fmt(ui.flowRate, { rate }));
    }
    const netRate = inflow - outflow;
    const amount = 20 + 5 * netRate;
    write($('#flow-total'), amount);
    $('#flow-level').style.width = `${amount / 40 * 100}%`;
    write($('#flow-status'), L(netRate > 0 ? ui.rising : netRate < 0 ? ui.falling : ui.steady));
  }

  function updatePalette() {
    const style = getComputedStyle(document.body);
    // Resolve light-dark() through color before handing CSS values to canvas.
    const probe = document.createElement('span');
    document.body.append(probe);
    colors = Object.fromEntries(['ink', 'paper', 'grid', 'minor', 'muted', 'field', 'a', 'b', 'gold'].map(name => {
      probe.style.color = style.getPropertyValue(`--water-${name}`);
      return [name, getComputedStyle(probe).color];
    }));
    probe.remove();
    drawTankB();
    renderComparison();
  }

  const quizzes = [
    {
      q: pair('Tank A has 20 L at minute 2 and 52 L at minute 10. What is its rate?', '甲箱第 2 分钟有 20 升水，第 10 分钟有 52 升。进水速度是多少？'),
      options: [pair('4 L/min', '4 升/分钟'), pair('3.2 L/min', '3.2 升/分钟'), pair('32 L/min', '32 升/分钟')],
      answer: 0, explain: pair('It gains 32 liters over 8 minutes. Calculate (52 − 20) ÷ (10 − 2) = 4 liters per minute.', '水量在 8 分钟内增加了 32 升。（52 − 20）÷（10 − 2）＝ 4 升/分钟。')
    },
    {
      q: pair('Tank B’s grid steps are 2 minutes across and 8 liters up. The triangle goes right 2 steps and up 1. What is the slope?', '乙箱图中，横轴每大格是 2 分钟，纵轴每大格是 8 升。三角形向右 2 格、向上 1 格，斜率是多少？'),
      options: [pair('0.5 L/min', '0.5 升/分钟'), pair('2 L/min', '2 升/分钟'), pair('8 L/min', '8 升/分钟')],
      answer: 1, explain: pair('The rise is 8 liters. The run is 4 minutes. Divide the axis values: 8 ÷ 4 = 2.', '纵向变化是 8 升，横向变化是 4 分钟。按坐标轴上的数值相除：8 ÷ 4 ＝ 2。')
    },
    {
      q: pair('A tank holds 32 liters at minute 5. It fills at 4 L/min. How much water did it start with?', '一只水箱在第 5 分钟有 32 升水，进水速度是 4 升/分钟。初始水量是多少？'),
      options: [pair('32 L', '32 升'), pair('52 L', '52 升'), pair('12 L', '12 升')],
      answer: 2, explain: pair('Going back 5 minutes removes 5 × 4 = 20 liters. That leaves 12 liters at minute 0.', '往回推 5 分钟要减去 5 × 4 ＝ 20 升。所以第 0 分钟有 12 升水。')
    },
    {
      q: pair('A starts with 12 L and adds 4 L/min. B starts with 28 L and adds 2 L/min. Which tank holds more at minute 5?', '甲箱起初有 12 升，每分钟增加 4 升。乙箱起初有 28 升，每分钟增加 2 升。第 5 分钟哪个水箱的水更多？'),
      options: [pair('Tank A', '甲箱'), pair('Tank B', '乙箱'), pair('They hold the same amount.', '两个水箱的水量相同。')],
      answer: 1, explain: pair('At minute 5, A holds 12 + 4 × 5 = 32 liters. B holds 28 + 2 × 5 = 38 liters. B leads by 6 liters.', '第 5 分钟，甲箱有 12 ＋ 4 × 5 ＝ 32 升，乙箱有 28 ＋ 2 × 5 ＝ 38 升。乙箱比甲箱多 6 升。')
    },
    {
      q: pair('A starts 16 liters behind B and closes the gap by 2 liters each minute. A recording stops at 6 minutes. What will it show?', '甲箱起初比乙箱少 16 升，此后每分钟缩小 2 升差距。记录在第 6 分钟结束。这段记录会显示什么？'),
      options: [pair('A catches B at minute 6.', '甲箱在第 6 分钟追平乙箱。'), pair('A passes B at minute 4.', '甲箱在第 4 分钟超过乙箱。'), pair('B still leads when the recording ends.', '记录结束时，乙箱的水量仍然更多。')],
      answer: 2, explain: pair('Closing the gap takes 16 ÷ 2 = 8 minutes. Eight minutes is outside this observation window.', '追平需要 16 ÷ 2 ＝ 8 分钟。第 8 分钟超出了观测时段。')
    },
    {
      q: pair('Both tanks now gain 2 liters per minute. Their starting amounts are 12 L and 28 L. What do their graphs show?', '两只水箱都改为每分钟进水 2 升，初始水量分别为 12 升和 28 升。它们的图象是什么样的？'),
      options: [pair('Parallel lines with a constant 16-liter gap', '两条平行线，水量一直相差 16 升'), pair('One line because the rates match', '两条线重合，因为进水速度相同'), pair('Lines that meet after 8 minutes', '两条线在第 8 分钟相交')],
      answer: 0, explain: pair('Both amounts grow by the same amount each minute. The different starting amounts keep the lines apart.', '每分钟两边增加的水量相同。初始水量不同，所以差一直存在，两条线平行。')
    },
    {
      q: pair('In the table, water rises from 20 L at minute 2 to 32 L at minute 5. On the graph, it rises from 32 L at minute 2 to 40 L at minute 6. Which tank fills faster?', '表中，水量从第 2 分钟的 20 升增到第 5 分钟的 32 升。图中，水量从第 2 分钟的 32 升增到第 6 分钟的 40 升。哪个水箱进水更快？'),
      options: [pair('The graphed tank, because 40 L is larger than 32 L', '用图象表示的水箱，因为 40 升大于 32 升'), pair('The rates are equal.', '两只水箱的进水速度相同。'), pair('The tank in the table, at 4 L/min against 2 L/min', '用表格表示的水箱，速度是 4 升/分钟，另一个是 2 升/分钟')],
      answer: 2, explain: pair('The table gives 12 ÷ 3. The graph gives 8 ÷ 4. Both rates are in liters per minute.', '表格给出 12 ÷ 3，图象给出 8 ÷ 4。两个变化率的单位都是升/分钟，可以直接比较。')
    },
    {
      q: pair('A supply graph has water volume on its vertical axis and time on its horizontal axis. What does the y-intercept tell you?', '供水图象的纵轴表示水量，横轴表示时间。纵截距告诉我们什么？'),
      options: [pair('How much water the tank starts with', '水箱的初始水量'), pair('How many liters arrive each minute', '每分钟流入多少升水'), pair('When the tank fills up', '水箱什么时候装满')],
      answer: 0, explain: pair('The y-intercept is the volume where time is zero. The slope gives the change per minute.', '纵截距是时间为 0 时的水量。斜率表示水量每分钟的变化。')
    }
  ];

  function registerSpeech() {
    const clean = value => Lab.speechNorm(value).replace(/[✅❌🎉▶↺]/gu, '').trim();
    Lab.readAll(() => {
      const labels = $$('main [data-zh], main [data-zh-html]').map(el => el.dataset[Lab.lang] ?? el.dataset[`${Lab.lang}Html`]);
      const blocks = $$('main :is(h1,h2,h3,p,li,td,th,figcaption,dt,dd,caption)')
        .filter(el => !el.closest('[data-noread], #water-quiz, #tank-caption'))
        .flatMap(el => Lab.readUnits(el)?.parts ?? []);
      const navigation = $$('main [data-nav]').map(section => Lab.lang === 'zh' ? section.dataset.navZh : section.dataset.nav);
      const constants = ['0', '2', '4', '5', '6', '8', '10', '12', '16', '20', '24', '28', '32', '40', '48', '52', '56', '64', 'P', 'Q'];
      const status = Object.values(ui).map(L).filter(value => !value.includes('{'));
      const tankCaption = $('#tank-caption > span').dataset[Lab.lang];
      const captions = tankCaption ? [ui.leadsB, ui.same, ui.leadsA].map(text => `${tankCaption} ${L(text)}`) : [];
      const quiz = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again].map(L);
      for (let n = 0; n <= quizzes.length; n++) {
        quiz.push(fmt(Lab.UI.done, { s: n, t: quizzes.length }));
        if (n) quiz.push(fmt(Lab.UI.q, { n, t: quizzes.length }));
      }
      const clips = [...labels, ...blocks, ...navigation, ...constants, ...status, ...captions, ...quiz, $('#field img').alt];
      return [...new Set(clips.map(clean).filter(Boolean))].map(value => [value, Lab.lang]);
    });
    if (Lab.collectAll) {
      Lab.registerPool(quizzes.flatMap(({ q, options, answer, explain }) => ['en', 'zh'].flatMap(lang => [
        ...[q, ...options, explain].map(text => [text[lang], lang]),
        [clean(Lab.UI.wrong[lang] + options[answer][lang]), lang]
      ])));
    }
  }

  Lab.ready(() => {
    const title = Lab.subject?.all?.find(entry => entry.id === document.body.dataset.topic);
    // Shared navigation filters out catalog entries awaiting publication.
    const crumb = $('.lab-nav .crumb');
    if (!Lab.topic && title && crumb) {
      const item = document.createElement('span');
      const label = document.createElement('span');
      item.className = 't';
      label.textContent = title.en;
      label.dataset.zh = title.zh;
      item.append('/ ', label);
      crumb.append(item);
    }
    $$('main output:not([aria-live])').forEach(output => output.setAttribute('aria-live', 'off'));
    rows.forEach(row => row.setAttribute('aria-describedby', 'row-hint'));
    updatePalette();
    setupRows();
    setupGraph();

    const quiz = $('#water-quiz');
    Lab.quiz(quiz, quizzes, { count: quizzes.length });
    $('.feedback', quiz).setAttribute('role', 'status');
    $('.qtext', quiz).tabIndex = -1;
    $('.explain', quiz).tabIndex = -1;
    quiz.addEventListener('click', event => {
      if (event.target.closest('.qnext')) $('.qtext', quiz).focus();
      else if (event.detail === 0 && event.target.closest('.opt')) $('.explain', quiz).focus();
    });
    registerSpeech();

    const photo = $('#field img');
    const englishAlt = photo.alt;
    Lab.onLang(() => {
      if (title) document.title = `${L(title)} · ${L(Lab.UI.home)}`;
      $('.lab-theme').setAttribute('aria-label', L(Lab.UI.theme));
      $('.lab-theme').title = L(Lab.UI.theme);
      const voiceLabel = L(pair('Read-aloud voice', '朗读声音'));
      $('.lab-voice').setAttribute('aria-label', voiceLabel);
      $('.lab-voice').title = voiceLabel;
      photo.alt = Lab.lang === 'zh' ? photo.dataset.zhAlt : englishAlt;
      updateRunButton();
      write($('#rewind-text'), L(rewindShown ? ui.hideTrace : ui.trace));
      paintClock(time);
      renderTable();
      graphReadings();
      renderComparison();
      renderFlows();
    });

    function toggleClock() {
      autoStarted = true;
      if (!playing && time >= duration) paintClock(0);
      setPlaying(!playing);
    }
    $('#run-clock').addEventListener('click', toggleClock);
    $('#replay-samples').addEventListener('click', toggleClock);
    $('#reset-clock').addEventListener('click', () => setClock(0));
    clock.addEventListener('input', () => setClock(Number(clock.value)));
    $('#rewind').addEventListener('click', () => {
      rewindShown = !rewindShown;
      if (rewindShown) setClock(0);
      $('#rewind').setAttribute('aria-expanded', rewindShown);
      $('#zero-result').hidden = !rewindShown;
      $('.strip-rail', strip).classList.toggle('is-rewound', rewindShown);
      write($('#rewind-text'), L(rewindShown ? ui.hideTrace : ui.trace));
      drawTankB();
    });
    $$('[data-speak-tank]').forEach(button => button.addEventListener('click', () => Lab.speak(L(button.dataset.speakTank === 'a' ? ui.speakA : ui.speakB))));
    compareClock.addEventListener('input', () => {
      compareTime = Number(compareClock.value);
      renderComparison();
    });
    $$('input[name="pumps"], input[name="window"]').forEach(input => input.addEventListener('change', renderComparison));
    for (const input of $$('.flow-controls input')) input.addEventListener('input', renderFlows);

    const stageObserver = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target);
        else visible.delete(target);
        if (isIntersecting && target === bPlot) drawTankB();
      }
      if (!visible.size) previousFrame = 0;
      if (visible.has(stage) && !autoStarted && !motion.matches) {
        autoStarted = true;
        setPlaying(true);
      }
      queueFrame();
    }, { threshold: .18 });
    stageObserver.observe(stage);
    stageObserver.observe($('.a-card'));
    stageObserver.observe(bPlot);
    motion.addEventListener('change', () => { if (motion.matches) setPlaying(false); });
    document.addEventListener('visibilitychange', () => {
      previousFrame = 0;
      queueFrame();
    });
    window.addEventListener('labtheme', updatePalette);
    colorScheme.addEventListener('change', updatePalette);
    const resize = new ResizeObserver(() => { drawTankB(); renderComparison(); });
    resize.observe(bPlot);
    resize.observe(comparePlot);
  });
})();
