(() => {
  'use strict';

  const el = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const say = (en, zh) => ({ en, zh });
  const AIR_SPEED = 343;
  const TRACK_END = 14;
  const END = 46;
  const PHASES = [0, 0.65, 1.2, 1.75];
  const COLORS = ['#88efdb', '#ffcb83'];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const copy = {
    pause: say('Pause', '暂停'),
    resume: say('Resume', '继续播放'),
    stepPlayback: say('Step forward', '前进一段'),
    before: say('Waiting for the pulse', '声源即将发出声脉冲'),
    ready: say('Pulse in flight', '声脉冲正在传播'),
    firstA: say('A has received the pulse', 'A 已收到声脉冲'),
    firstB: say('B has received the pulse', 'B 已收到声脉冲'),
    bothA: say('Both received it. A was first.', '两个麦克风都已收到声脉冲，A 先收到。'),
    bothB: say('Both received it. B was first.', '两个麦克风都已收到声脉冲，B 先收到。'),
    fitFine: say('Both cursors are on the nearest marks.', '两个光标都在离前沿最近的刻度上。'),
    fitCoarse: say('Both cursors are on the nearest 2 ms marks.', '两个光标都在最近的 2 毫秒刻度上。'),
    off: say('A cursor is away from the nearest mark to its leading edge.', '有光标偏离了离波形前沿最近的刻度。'),
    wrongOrder: say('The cursor order disagrees with the pulse direction.', '光标顺序和声脉冲的传播方向不符。'),
    zero: say('The cursors show a zero delay. Use finer marks or increase the gap.', '光标读出的时差为零。可改用更细的刻度，或增大间距。'),
    zeroOff: say('Both cursors show the same time. Move them to their own leading edges.', '两个光标指向同一时刻。把它们移到各自波形的前沿。'),
    pending: say('Both microphones must receive the pulse before you can save a reading.', '等两个麦克风都收到声脉冲，就能记录读数。'),
    saveReady: say('Save this reading to compare it with another trial.', '记录这次读数，便于和下一次比较。'),
    saved: say('Reading saved.', '读数已记录。'),
    cleared: say('Saved readings cleared.', '试测记录已清空。'),
    clap1: say('A starts first. B starts after the clap crosses the gap.', 'A 先启动。拍手声传到 B 后，B 才启动。'),
    clap2: say('B stops first. A stops after the clap crosses the gap.', 'B 先停止。拍手声传到 A 后，A 才停止。'),
    voiceUnavailable: say('Read-aloud is unavailable in this browser.', '此浏览器暂时无法朗读。'),
    photo: say('Colladon’s metal listening tube, with a broad flared end and a narrow earpiece', '科拉东的金属听音管，一端有喇叭形扩口，另一端是细听口')
  };
  const L = entry => entry[Lab.lang];
  const renderedText = new WeakMap();
  function update(node, value) {
    if (renderedText.get(node) === value) return;
    renderedText.set(node, value);
    node.textContent = value;
  }
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const fixed = (n, digits = 1) => Number(n).toFixed(digits);
  const signed = n => (n < 0 ? '−' : n > 0 ? '+' : '') + fixed(Math.abs(n));
  const meters = n => String(Number(n.toFixed(1)));
  const quantize = (n, step) => Number((Math.round(n / step) * step).toFixed(1));
  const arrivals = s => s.positions.map(position =>
    PHASES[s.trial] + Math.abs((s.right ? TRACK_END : 0) - position) * 1000 / AIR_SPEED);
  const recordEnd = hits => Math.min(END, Math.max(31, Math.ceil((Math.max(...hits) + 7.3) * 10) / 10));
  const nearest = s => arrivals(s).map(t => quantize(t, s.step));
  const distance = s => Number((s.positions[1] - s.positions[0]).toFixed(1));
  const copyState = s => ({ ...s, positions: [...s.positions], cursors: [...s.cursors] });
  function estimate(s) {
    const dt = Number((s.cursors[1] - s.cursors[0]).toFixed(1));
    return { gap: distance(s), step: s.step, dt, speed: dt ? distance(s) * 1000 / Math.abs(dt) : null };
  }
  function settings() {
    const s = { positions: [2, 8], right: false, step: 0.1, trial: 0 };
    s.cursors = nearest(s);
    return s;
  }

  let state = settings();
  let history = [];
  let time = motion.matches ? recordEnd(arrivals(state)) : 0;
  let playing = !motion.matches;
  let begun = motion.matches;
  let visible = false;
  let frame = 0;
  let previous = null;
  let drag = null;
  let saveMessage = null;
  let logCleared = false;
  let clap = 1;

  function chart(id) {
    const canvas = el(id);
    const ctx = canvas.getContext('2d');
    return {
      ctx,
      size() {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(width * pixelRatio));
        const h = Math.max(1, Math.round(height * pixelRatio));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        if (width && height) ctx?.setTransform(w / width, 0, 0, h / height, 0, 0);
        return [width, height];
      }
    };
  }
  const flight = chart('wave');
  const scope = chart('trace');
  const spread = chart('spread-chart');
  const sensor = [el('sensor-a'), el('sensor-b')];
  const flags = [el('flag-a'), el('flag-b')];
  const cursors = [el('cursor-a'), el('cursor-b')];
  const scopeX = (pos, width) => 25 + pos / END * (width - 50);
  const trackX = (pos, width) => 28 + pos / TRACK_END * (width - 56);
  const rowY = [47, 107];
  const gapButtons = all('[data-gap]');
  const stepButtons = all('[data-step]');
  const clapButtons = all('button[data-clap]');
  const positionInputs = [el('position-a'), el('position-b')];

  function line(ctx, x1, y1, x2, y2, color, width = 1) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }
  function boxText(ctx, txt, x, y, color = '#b9cfdf') {
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = color;
    ctx.fillText(txt, x, y);
  }

  function drawFlight(s, hits) {
    const [w, h] = flight.size();
    const ctx = flight.ctx;
    const sourceX = trackX(s.right ? TRACK_END : 0, w);
    const x = s.positions.map(pos => trackX(pos, w));
    sensor.forEach((node, i) => {
      node.style.left = x[i] + 'px';
      node.toggleAttribute('data-hit', time >= hits[i]);
    });
    el('source').style.left = sourceX + 'px';
    el('source').toggleAttribute('data-right', s.right);
    el('source-label').toggleAttribute('data-right', s.right);
    el('track-gap').style.left = (x[0] + x[1]) / 2 + 'px';
    update(el('track-gap'), meters(distance(s)) + ' m');
    if (!ctx || !w || !h) return;

    ctx.clearRect(0, 0, w, h);
    const railY = h - 28;
    const beamY = h - 53;
    const scale = (w - 56) / TRACK_END;
    for (let i = 0; i <= TRACK_END; i += 2) {
      const tick = trackX(i, w);
      line(ctx, tick, railY - 4, tick, railY + 5, '#92b9c7');
      if (i > 0 && i < TRACK_END) boxText(ctx, String(i), tick, h - 8);
    }
    line(ctx, 12, beamY, w - 12, beamY, '#b8ecf048');
    line(ctx, trackX(0, w), railY, trackX(TRACK_END, w), railY, '#91b5c2');
    const bracketY = h - 36;
    line(ctx, x[0], bracketY, x[1], bracketY, '#c8e5ec', 1.25);
    for (const side of [0, 1]) {
      const inner = x[side] + (side ? -7 : 7);
      line(ctx, x[side], bracketY, inner, bracketY - 3.5, '#c8e5ec', 1.25);
      line(ctx, x[side], bracketY, inner, bracketY + 3.5, '#c8e5ec', 1.25);
    }
    const age = time - PHASES[s.trial];
    if (age <= 0) return;
    const radius = age * AIR_SPEED / 1000 * scale;
    const glow = ctx.createRadialGradient(sourceX, beamY, Math.max(0, radius - 14), sourceX, beamY, radius + 11);
    glow.addColorStop(0, '#8eeedb00');
    glow.addColorStop(.56, '#8eeedb36');
    glow.addColorStop(1, '#8eeedb00');
    ctx.strokeStyle = glow;
    ctx.lineWidth = 26;
    ctx.beginPath();
    ctx.arc(sourceX, beamY, radius, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 3; i >= 0; i--) {
      const r = radius - i * scale * 0.46;
      if (r <= 0) continue;
      ctx.beginPath();
      ctx.arc(sourceX, beamY, r, 0, Math.PI * 2);
      ctx.strokeStyle = ['#dbfffc', '#87ebdc8f', '#87ebdc4c', '#87ebdc29'][i];
      ctx.lineWidth = i ? Math.max(1, 5 - i) : 2.5;
      ctx.stroke();
    }
    const front = sourceX + (s.right ? -radius : radius);
    ctx.beginPath();
    ctx.arc(front, beamY, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#efffff';
    ctx.fill();
  }

  function signal(ms) {
    if (ms < 0 || ms > 7.2) return 0;
    const envelope = (1 - Math.exp(-ms * 8)) * Math.exp(-ms * 0.51);
    return envelope * Math.sin(ms * 4.8);
  }

  const pulseLength = 7.2;
  const samples = Array.from({ length: 73 }, (_, i) => signal(i / 10));

  function drawScope(s, hits) {
    const [w, h] = scope.size();
    const ctx = scope.ctx;
    const marks = s.cursors.map(t => scopeX(t, w));
    flags.forEach((node, i) => {
      node.style.left = marks[i] + 'px';
      node.style.top = rowY[i] - 34 + 'px';
    });
    if (!ctx || !w || !h) return;

    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#b2e6f020';
    ctx.fillRect(Math.min(...marks), 15, Math.abs(marks[1] - marks[0]), h - 43);
    if (s.step === 2) {
      for (let t = 0; t <= END; t += 2) {
        const x = scopeX(t, w);
        line(ctx, x, 15, x, h - 25, '#accce332');
      }
    }
    for (let t = 0; t <= 40; t += 10) {
      const x = scopeX(t, w);
      line(ctx, x, 14, x, h - 23, '#7fa0b952');
      boxText(ctx, String(t), x, h - 7);
    }
    for (const i of [0, 1]) {
      const y = rowY[i];
      line(ctx, scopeX(0, w), y, scopeX(END, w), y, '#7793a24d');
      if (time >= hits[i]) {
        const hitX = scopeX(hits[i], w);
        ctx.beginPath();
        ctx.moveTo(hitX, y - 3.5);
        ctx.lineTo(hitX + 3.5, y);
        ctx.lineTo(hitX, y + 3.5);
        ctx.lineTo(hitX - 3.5, y);
        ctx.fillStyle = '#edf7ff';
        ctx.fill();
      }
      ctx.setLineDash([4, 3]);
      line(ctx, marks[i], y - 17, marks[i], y + 20, COLORS[i]);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(scopeX(0, w), y);
      if (time >= hits[i]) {
        ctx.lineTo(scopeX(hits[i], w), y);
        for (let j = 1; j < samples.length && hits[i] + j / 10 < time; j++) {
          ctx.lineTo(scopeX(hits[i] + j / 10, w), y - 22 * samples[j]);
        }
        if (time > hits[i] + pulseLength) ctx.lineTo(scopeX(hits[i] + pulseLength, w), y);
      }
      ctx.lineTo(scopeX(time, w), y - 22 * signal(time - hits[i]));
      ctx.lineWidth = 2;
      ctx.strokeStyle = COLORS[i];
      ctx.stroke();
    }
    if (time < END) {
      const x = scopeX(time, w);
      line(ctx, x, 10, x, h - 26, '#e2f6ffaa');
    }
  }

  function drawSpread() {
    const [w, h] = spread.size();
    const ctx = spread.ctx;
    const rows = [2, 10].map(gap => PHASES.map((_, trial) => {
      const s = { positions: [2, 2 + gap], right: false, step: state.step, trial };
      s.cursors = nearest(s);
      return estimate(s).speed;
    }));
    rows.forEach((row, i) => update(el(i ? 'long-range' : 'short-range'),
      fixed(Math.min(...row)) + '–' + fixed(Math.max(...row)) + ' m/s'));
    if (!ctx || !w || !h) return;
    ctx.clearRect(0, 0, w, h);
    const x = value => 57 + (value - 300) / 220 * (w - 77);
    ctx.setLineDash([5, 5]);
    line(ctx, x(AIR_SPEED), 9, x(AIR_SPEED), h - 27, '#efffff', 1.5);
    ctx.setLineDash([]);
    rows.forEach((row, i) => {
      const y = i ? 86 : 41;
      boxText(ctx, i ? '10 m' : '2 m', 25, y + 4, '#e0eff6');
      line(ctx, x(300), y, x(520), y, '#91b7ce48');
      row.forEach((v, j) => {
        ctx.beginPath();
        const yy = y + (j - 1.5) * 9;
        const xx = x(v);
        if (i) ctx.rect(xx - 4, yy - 4, 8, 8);
        else ctx.arc(xx, yy, 4.5, 0, Math.PI * 2);
        ctx.fillStyle = COLORS[i];
        ctx.fill();
      });
    });
    const axis = h - 25;
    line(ctx, x(300), axis, x(520), axis, '#91b7ce');
    for (const v of [300, 400, 500]) {
      line(ctx, x(v), axis - 4, x(v), axis + 3, '#91b7ce');
      boxText(ctx, String(v), x(v), h - 7);
    }
    boxText(ctx, 'm/s', 24, h - 7);
  }

  function note(s, dt) {
    const fitted = nearest(s).every((value, i) => value === s.cursors[i]);
    if (!dt) return fitted ? copy.zero : copy.zeroOff;
    if ((dt < 0) !== s.right) return copy.wrongOrder;
    if (!fitted) return copy.off;
    return s.step === 2 ? copy.fitCoarse : copy.fitFine;
  }

  function renderData(s) {
    const result = estimate(s);
    const dash = '—';
    update(el('delay'), signed(result.dt) + ' ms');
    update(el('speed'), result.speed === null ? dash : fixed(result.speed) + ' m/s');
    update(el('equation'), result.dt ? meters(result.gap) + ' m ÷ ' + fixed(Math.abs(result.dt) / 1000, 4) + ' s' : dash);
    cursors.forEach((input, i) => {
      input.step = s.step;
      if (+input.value !== s.cursors[i]) input.value = s.cursors[i];
      const v = fixed(s.cursors[i]) + ' ms';
      input.setAttribute('aria-valuetext', Lab.lang === 'zh' ? fixed(s.cursors[i]) + ' 毫秒' : v);
      update(el(i ? 'value-b' : 'value-a'), v);
    });
    sensor.forEach((node, i) => {
      const id = i ? 'B' : 'A';
      const pos = meters(s.positions[i]);
      const value = Lab.lang === 'zh' ? pos + ' 米' : pos + ' m';
      positionInputs[i].min = i ? Number((s.positions[0] + 1).toFixed(1)) : 1;
      positionInputs[i].max = i ? TRACK_END - 1 : Number((s.positions[1] - 1).toFixed(1));
      if (+positionInputs[i].value !== s.positions[i]) positionInputs[i].value = s.positions[i];
      node.setAttribute('aria-label', (Lab.lang === 'zh' ? '移动麦克风 ' : 'Move microphone ') + id);
      node.setAttribute('aria-valuemin', positionInputs[i].min);
      node.setAttribute('aria-valuemax', positionInputs[i].max);
      node.setAttribute('aria-valuenow', pos);
      node.setAttribute('aria-valuetext', value);
      positionInputs[i].setAttribute('aria-valuetext', value);
      update(el(i ? 'position-value-b' : 'position-value-a'), pos + ' m');
    });
    gapButtons.forEach(button => button.setAttribute('aria-pressed', String(+button.dataset.gap === result.gap)));
    stepButtons.forEach(button => button.setAttribute('aria-pressed', String(+button.dataset.step === s.step)));
  }

  function renderFrame(s) {
    const hits = arrivals(s);
    const first = s.right ? copy.firstB : copy.firstA;
    const both = time >= Math.max(...hits);
    const status = both ? (s.right ? copy.bothB : copy.bothA)
      : time >= Math.min(...hits) ? first : time < PHASES[s.trial] ? copy.before : copy.ready;
    update(el('order'), L(status));
    const label = motion.matches ? copy.stepPlayback : playing ? copy.pause : copy.resume;
    const buttonText = el('pause').firstElementChild;
    update(buttonText, L(label));
    el('pause').setAttribute('aria-pressed', String(!motion.matches && !playing && time < recordEnd(hits)));
    const end = recordEnd(hits);
    el('pause').setAttribute('aria-disabled', String(time >= end));
    const result = estimate(s);
    const fit = note(s, result.dt);
    const valid = result.speed !== null && fit !== copy.wrongOrder;
    el('save').disabled = !both || !valid || Boolean(drag);
    update(el('measurement-note'), L(fit));
    update(el('save-status'), saveMessage ? L(saveMessage) : !both ? L(copy.pending) : valid ? L(copy.saveReady) : '');
    const timeValue = fixed(time) + ' ms';
    update(el('clock'), timeValue);
    update(el('scrub-value'), timeValue);
    const scrubber = el('time');
    if (+scrubber.max !== end) scrubber.max = end;
    if (+scrubber.value !== Number(fixed(time))) scrubber.value = fixed(time);
    scrubber.setAttribute('aria-valuetext', Lab.lang === 'zh' ? fixed(time) + ' 毫秒' : timeValue);
    drawFlight(s, hits);
    drawScope(s, hits);
  }

  function redraw() {
    const shown = drag?.preview || state;
    renderData(shown);
    renderFrame(shown);
  }

  function tick(now) {
    frame = 0;
    if (!playing || !visible || drag || document.hidden) {
      previous = null;
      return;
    }
    const stop = recordEnd(arrivals(state));
    if (previous !== null) time = Math.min(stop, time + Math.min(now - previous, 50) * 0.026);
    previous = now;
    if (time >= stop) playing = false;
    renderFrame(state);
    schedule();
  }

  function schedule() {
    if (!frame && visible && playing && !drag && !document.hidden) frame = requestAnimationFrame(tick);
  }

  function launch(replay = false) {
    begun = true;
    playing = !motion.matches;
    time = playing || replay ? 0 : recordEnd(arrivals(state));
    previous = null;
    saveMessage = null;
    redraw();
    schedule();
  }

  function newGeometry() {
    state.cursors = nearest(state);
    launch();
  }

  function shiftCursor(i, timeMark, target) {
    target.cursors[i] = quantize(clamp(timeMark, 0, END), target.step);
  }

  function moveSensor(i, position, target) {
    const min = i ? target.positions[0] + 1 : 1;
    const max = i ? TRACK_END - 1 : target.positions[1] - 1;
    target.positions[i] = quantize(clamp(position, min, max), 0.1);
    target.cursors = nearest(target);
  }

  function dragOn(node, panel, toValue, change, commit) {
    node.addEventListener('pointerdown', e => {
      if (!e.isPrimary || e.button !== 0 || drag) return;
      e.preventDefault();
      if (node.tabIndex >= 0) node.focus({ preventScroll: true });
      node.setPointerCapture(e.pointerId);
      const handleOffset = e.clientX - node.getBoundingClientRect().left - node.offsetWidth / 2;
      drag = { pointer: e.pointerId, start: e.clientX, handleOffset, preview: null };
      previous = null;
      renderFrame(state);
    });
    node.addEventListener('pointermove', e => {
      if (drag?.pointer !== e.pointerId || (!drag.preview && Math.abs(e.clientX - drag.start) < 3)) return;
      const box = panel.getBoundingClientRect();
      const pos = e.clientX - drag.handleOffset - box.left - panel.clientLeft;
      const preview = copyState(state);
      change(toValue(pos, panel.clientWidth), preview);
      drag.preview = preview;
      redraw();
    });
    const end = (e, keep) => {
      if (drag?.pointer !== e.pointerId) return;
      const preview = drag.preview;
      drag = null;
      if (keep && preview) {
        state = preview;
        saveMessage = null;
        commit();
      } else {
        redraw();
        schedule();
      }
    };
    node.addEventListener('pointerup', e => end(e, true));
    node.addEventListener('pointercancel', e => end(e, false));
    node.addEventListener('lostpointercapture', e => end(e, false));
  }

  function rangeOn(input, apply, finish = redraw) {
    input.addEventListener('pointerdown', e => {
      if (drag) {
        e.preventDefault();
        return;
      }
      if (!e.isPrimary || e.button !== 0) return;
      drag = { pointer: e.pointerId, input, time, playing, begun, preview: copyState(state) };
      previous = null;
      renderFrame(state);
    });
    input.oninput = () => {
      if (drag && drag.input !== input) return;
      apply(+input.value, drag ? drag.preview : state);
      if (drag) {
        drag.changed = true;
        redraw();
      } else {
        saveMessage = null;
        finish();
      }
    };
    const end = (e, keep) => {
      if (drag?.input !== input || drag.pointer !== e.pointerId) return;
      const edit = drag;
      drag = null;
      if (keep && edit.changed) {
        state = edit.preview;
        saveMessage = null;
        finish();
      } else {
        time = edit.time;
        playing = edit.playing;
        begun = edit.begun;
        redraw();
      }
      schedule();
    };
    window.addEventListener('pointerup', e => end(e, true));
    window.addEventListener('pointercancel', e => end(e, false));
  }

  function listReadings() {
    const table = el('log');
    table.hidden = !history.length;
    el('empty-log').hidden = Boolean(history.length);
    el('clear').disabled = !history.length;
    table.tBodies[0].replaceChildren(...history.map(r => {
      const tr = document.createElement('tr');
      [meters(r.gap), String(r.step), signed(r.dt), fixed(r.speed)].forEach(value => {
        tr.insertCell().textContent = value;
      });
      return tr;
    }));
  }

  const q = (en, zh, options, answer, explain) =>
    ({ q: say(en, zh), options: options.map(pair => say(...pair)), answer, explain: say(...explain) });
  const quiz = [
    q('Where should both cursors go to read the arrivals?', '要读出到达时刻，两个光标应该放在哪里？',
      [['At each trace’s first departure from its flat line', '各自波形第一次偏离水平线的地方'], ['On the highest peaks', '各自波形的最高点'], ['At the end of both traces', '两条波形的末尾']], 0,
      ['The leading edge marks the first arrival of the same pulse.', '波形的前沿标出同一声脉冲刚到达的时刻。']),
    q('The source is to the left of both sensors. Which distance goes into the speed calculation?', '声源在两个传感器的左侧。算声速时用哪段距离？',
      [['The full length of the ruler', '整条标尺的长度'], ['The gap between the microphones', '两个麦克风的间距'], ['The distance from the source to A', '声源到 A 的距离']], 1,
      ['The sound travels one extra sensor gap to reach B.', '声波到达 B 前，比到达 A 多走一个传感器间距。']),
    q('What does tB − tA < 0 tell you?', '若 tB − tA < 0，可以知道什么？',
      [['The pulse travels at negative speed', '声速为负'], ['A detects the pulse first', 'A 先收到声脉冲'], ['B detects the pulse first', 'B 先收到声脉冲']], 2,
      ['B’s arrival time is smaller. Speed uses the size of the delay.', 'B 的到达时刻较早。声速用时差的绝对值来算。']),
    q('How many seconds is 20 ms?', '20 毫秒等于多少秒？',
      [['0.020 s', '0.020 秒'], ['0.20 s', '0.20 秒'], ['2 s', '2 秒']], 0,
      ['Divide milliseconds by 1,000 to get seconds.', '把毫秒数除以 1000，得到秒数。']),
    q('A 7 m gap gives a delay of 0.020 s. What speed does this give?', '间距为 7 米，时差为 0.020 秒，算出的声速是多少？',
      [['140 m/s', '140 米/秒'], ['350 m/s', '350 米/秒'], ['3,500 m/s', '3500 米/秒']], 1,
      ['Divide 7 m by 0.020 s to get 350 m/s.', '7 米除以 0.020 秒，等于 350 米/秒。']),
    q('The timing error is the same at both gaps. At which gap is that error a smaller fraction of the travel time?', '两种间距的计时误差相同。哪种情况下，误差占传播时间的比例更小？',
      [['A 2 m gap', '间距为 2 米'], ['The fractions match', '两种情况下的比例相同'], ['A 10 m gap', '间距为 10 米']], 2,
      ['The pulse takes longer to cross 10 m, so the same error is a smaller fraction.', '声波传播 10 米用时更长，同样的误差所占比例更小。']),
    q('Both cursors land on the same time mark. What can you do?', '两个光标落在同一刻度上。可以怎样改进测量？',
      [['Try a wider gap or finer time marks', '增大间距或改用更细的时间刻度'], ['Record the speed as zero', '把声速记为零'], ['Divide the gap by zero', '用间距除以零']], 0,
      ['A wider gap increases the delay. Finer marks help separate close arrival times.', '增大间距会增大时差。更细的刻度有助于分辨相近的到达时刻。']),
    q('In the two-clap demo, the claps come from opposite ends. Which distance do you divide by the stopwatch difference?', '双手机演示中，两次拍手分别在两端。用哪个距离除以秒表的时长差？',
      [['Half the phone gap', '手机间距的一半'], ['Twice the phone gap', '手机间距的两倍'], ['The phone gap', '手机间距']], 1,
      ['The delayed start at B and the delayed stop at A each add one crossing.', 'B 启动晚了一个单程时间，A 停止也晚了一个单程时间。'])
  ];

  Lab.ready(() => {
    const crumb = document.querySelector('.lab-nav .crumb');
    if (!Lab.topic && crumb) {
      const topic = document.createElement('span');
      topic.className = 't';
      topic.innerHTML = '/ <span data-zh="用两个传感器测量声速">Measuring Sound Speed With Two Sensors</span>';
      crumb.append(topic);
      Lab.translate(crumb);
    }
    Lab.quiz(el('quiz'), quiz, { count: quiz.length, pool: quiz });
    const quizBox = el('quiz');
    quizBox.querySelector('.feedback').setAttribute('role', 'status');
    quizBox.querySelector('.qtext').tabIndex = -1;
    quizBox.addEventListener('click', e => {
      if (e.detail !== 0) return;
      if (e.target.matches('.opt')) quizBox.querySelector('.qnext').focus();
      if (e.target.matches('.qnext')) quizBox.querySelector('.qtext').focus();
    });
    const extraRead = [
      'main button:not(#quiz button, #pause)', 'main summary', 'main label',
      '.control-label', '.source-label', '.equation', '.field-number', '.credit a', '.field-copy > a',
      '.video-link span[data-zh]', '.source-links a', '.sound-details p', '#photo-fallback', '#empty-log', '#log caption', '#log th'
    ].join(',');
    const units = node => {
      const parts = Lab.readUnits?.(node);
      if (parts) return parts.parts.map(text => [text, parts.lang]);
      const plain = node.cloneNode(true);
      plain.querySelectorAll('rt,rp,[aria-hidden="true"]').forEach(annotation => annotation.remove());
      return [[plain.textContent.trim(), Lab.lang]];
    };
    const canvasScales = [
      say('Ruler in meters. 2, 4, 6, 8, 10, 12.', '标尺以米为单位。2、4、6、8、10、12。'),
      say('Time in milliseconds. 0, 10, 20, 30, 40.', '时间以毫秒为单位。0、10、20、30、40。'),
      say('Speed in meters per second. 300, 400, 500.', '声速以米每秒为单位。300、400、500。')
    ];
    const dynamic = [...Object.values(copy), ...canvasScales];
    const quizUI = [Lab.UI.right, Lab.UI.wrong, Lab.UI.nextQ, Lab.UI.again];
    Lab.readAll(() => [...all(extraRead).flatMap(units), ...dynamic.map(pair => [L(pair), Lab.lang])]);
    if (window.Lab && Lab.collectAll && Lab.registerPool) {
      Lab.registerPool(() => quizUI.map(pair => [L(pair), Lab.lang]));
    }
    Lab.onLang(() => {
      el('hydrophone').alt = L(copy.photo);
      gapButtons.forEach(button => button.setAttribute('aria-label', button.dataset.gap + (Lab.lang === 'zh' ? ' 米间距' : ' meter gap')));
      stepButtons.forEach(button => button.setAttribute('aria-label', button.dataset.step + (Lab.lang === 'zh' ? ' 毫秒刻度' : ' millisecond marks')));
      update(el('log-status'), logCleared ? L(copy.cleared) : '');
      update(el('clap-status'), L(clap === 1 ? copy.clap1 : copy.clap2));
      redraw();
    });
    const actionClick = (node, action) => node.onclick = () => { if (!drag) action(); };
    const click = (id, action) => actionClick(el(id), action);
    click('replay', () => launch(true));
    click('pause', () => {
      const hits = arrivals(state);
      const end = recordEnd(hits);
      if (time >= end) return;
      begun = true;
      if (motion.matches) {
        const stops = [...hits].sort((a, b) => a - b).map(t => Math.ceil(t * 10) / 10);
        time = stops.find(t => t > time) ?? end;
      } else playing = !playing;
      previous = null;
      renderFrame(state);
      schedule();
    });
    click('reverse', () => {
      state.right = !state.right;
      newGeometry();
    });
    rangeOn(el('time'), value => {
      begun = true;
      playing = false;
      previous = null;
      time = value;
    });
    click('next', () => {
      state.trial = (state.trial + 1) % PHASES.length;
      newGeometry();
    });
    click('reset', () => {
      state = settings();
      drawSpread();
      launch();
    });
    click('align', () => {
      state.cursors = nearest(state);
      saveMessage = null;
      redraw();
    });
    click('save', () => {
      history = [estimate(state), ...history].slice(0, 6);
      logCleared = false;
      el('log-status').hidden = true;
      listReadings();
      saveMessage = copy.saved;
      update(el('save-status'), L(saveMessage));
    });
    click('read-measurement', () => {
      if (!window.speechSynthesis) {
        saveMessage = copy.voiceUnavailable;
        update(el('save-status'), L(saveMessage));
        return;
      }
      const { gap, dt, speed } = estimate(state);
      const amount = fixed(Math.abs(dt));
      const dtEN = (dt < 0 ? 'minus ' : dt > 0 ? 'plus ' : '') + amount;
      const dtZH = (dt < 0 ? '负' : dt > 0 ? '正' : '') + amount;
      const speedEN = speed === null ? '' : ' Estimated speed, ' + fixed(speed) + ' meters per second.';
      const speedZH = speed === null ? '' : '声速估计值为每秒 ' + fixed(speed) + ' 米。';
      Lab.speak(L(say('Gap, ' + gap + ' meters. Delay, ' + dtEN + ' milliseconds.' + speedEN,
        '间距为 ' + gap + ' 米。时差为' + dtZH + '毫秒。' + speedZH)), { onend: ok => {
        if (!ok && !Lab.voices(Lab.lang).length) {
          saveMessage = copy.voiceUnavailable;
          update(el('save-status'), L(saveMessage));
        }
      }});
    });
    click('clear', () => {
      history = [];
      listReadings();
      logCleared = true;
      el('log-status').hidden = false;
      update(el('log-status'), L(copy.cleared));
    });
    gapButtons.forEach(button => actionClick(button, () => {
      state.positions = [2, 2 + +button.dataset.gap];
      newGeometry();
    }));
    stepButtons.forEach(button => button.onclick = () => {
      const step = +button.dataset.step;
      if (drag || state.step === step) return;
      state.step = step;
      state.cursors = nearest(state);
      saveMessage = null;
      redraw();
      drawSpread();
    });
    clapButtons.forEach(button => button.onclick = () => {
      clap = +button.dataset.clap;
      el('phone-sketch').dataset.clap = clap;
      clapButtons.forEach(option => option.setAttribute('aria-pressed', String(button === option)));
      update(el('clap-status'), L(clap === 1 ? copy.clap1 : copy.clap2));
    });
    cursors.forEach((input, i) => rangeOn(input, (value, s) => shiftCursor(i, value, s)));
    positionInputs.forEach((input, i) => rangeOn(input, (value, s) => moveSensor(i, value, s), launch));
    sensor.forEach((node, i) => {
      node.addEventListener('keydown', e => {
        const direction = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[e.key];
        if (!direction && e.key !== 'Home' && e.key !== 'End') return;
        e.preventDefault();
        if (drag) return;
        const amount = e.shiftKey ? 1 : 0.5;
        const target = e.key === 'Home' ? 0 : e.key === 'End' ? TRACK_END : state.positions[i] + direction * amount;
        moveSensor(i, target, state);
        newGeometry();
      });
      dragOn(node, el('flight'), (x, w) => (x - 28) / (w - 56) * TRACK_END,
        (x, preview) => moveSensor(i, x, preview), launch);
    });
    flags.forEach((node, i) => dragOn(node, el('trace-plot'), (x, w) => (x - 25) / (w - 50) * END,
      (x, preview) => shiftCursor(i, x, preview), () => {
        redraw();
        schedule();
      }));
    motion.addEventListener('change', () => {
      if (motion.matches) {
        playing = false;
        time = recordEnd(arrivals(state));
        previous = null;
        renderFrame(state);
      }
    });
    document.addEventListener('visibilitychange', () => {
      previous = null;
      schedule();
    });
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = null;
      if (visible && !begun) {
        begun = true;
        time = 0;
      }
      schedule();
    }, { threshold: 0.05 }).observe(document.querySelector('.scope-shell'));
    const layout = new ResizeObserver(() => {
      redraw();
      drawSpread();
    });
    [el('flight'), el('trace-plot'), el('spread-dots')].forEach(node => layout.observe(node));
    const photo = el('hydrophone');
    const fallback = () => {
      photo.hidden = true;
      el('photo-fallback').hidden = false;
    };
    photo.addEventListener('error', fallback);
    if (photo.complete && !photo.naturalWidth) fallback();
    listReadings();
    redraw();
    drawSpread();
  });
})();
