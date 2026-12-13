(() => {
  'use strict';

  const get = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const initialSpeed = 1.2;
  const startTime = -0.3;
  const endTime = 1.3;
  const playbackRate = .38;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const positive = value => Math.max(0, value);
  const number = (value, digits = 2) => value.toFixed(digits).replace('-', '−');
  const roundTime = value => Math.round(value * 200) / 200;
  const timeNumber = value => number(value, Math.round(value * 1000) % 10 ? 3 : 2);

  // Each force profile integrates to 1 on [0, 1]. Speed and travel are its
  // first and second integrals with the same initial conditions on both tracks.
  function stateAt(trial, at) {
    const { duration, mass, sharp } = trial;
    if (at < 0) return { speed: initialSpeed, force: 0, distance: initialSpeed * at };
    if (at >= duration) return { speed: 0, force: 0, distance: initialSpeed * duration / 2 };
    const u = at / duration;
    const v = 1 - u;
    const fractionLost = sharp ? u ** 4 * (35 - u * (84 - u * (70 - 20 * u))) : u * u * (3 - 2 * u);
    const travel = sharp ? u - u ** 5 * (7 - u * (14 - u * (10 - 2.5 * u))) : u - u ** 3 + u ** 4 / 2;
    const profile = sharp ? 140 * (u * v) ** 3 : 6 * u * v;
    return {
      speed: initialSpeed * positive(1 - fractionLost),
      distance: initialSpeed * duration * travel,
      force: mass * initialSpeed / duration * profile
    };
  }

  const trialNodes = ['A', 'B'].map((name, index) => ({
    name, index, lane: get('lane' + name), slider: get('pad' + name),
    durationOutput: get('pad' + name + 'Value'), speedOutput: get('speed' + name),
    phase: get('phase' + name), live: get('live' + name)
  }));
  const presets = {
    normal: { times: [.30, .60], masses: [.60, .60], sharp: false, measure: 'duration' },
    mass: { times: [.60, .60], masses: [.60, 1.20], sharp: false, measure: 'mean' },
    peak: { times: [.60, .60], masses: [.60, .60], sharp: true, measure: 'peak' }
  };
  const phases = {
    coast: pair('Rolling in', '驶向缓冲垫'),
    crush: pair('Pad compressing', '缓冲垫在压缩'),
    stop: pair('At rest', '已停住')
  };
  const playWords = pair('Play slowly', '慢放');
  const pauseWords = pair('Pause replay', '暂停慢放');
  const noSpeech = pair('Read-aloud is unavailable in this browser. The values are shown on screen.', '当前浏览器无法朗读。读数已显示在屏幕上。');
  const caseWords = {
    normal: pair('Both carts start with the same mass and speed. Give them different stopping times to compare the pads.', '两车的质量和初速度相同。调出不同的停车时间，比较缓冲效果。'),
    mass: pair('B carries twice the mass. With matched times, B needs twice the mean force magnitude.', 'B 的质量加倍。当停车时间相同时，B 所需的平均合力大小是 A 的两倍。'),
    peak: pair('B has the sharper force curve. With matched times, both means are equal and B has the higher peak.', 'B 的力曲线更尖。当停车时间相同时，两车的平均合力相同，B 的峰值更高。')
  };
  const measureWords = {
    duration: pair('Follow each bracket from first contact to the stop.', '看图上的横括线。它从刚接触一直延伸到停车。'),
    change: pair('The vertical double arrow spans the drop from 1.20 m/s to zero.', '竖直双向箭头标出速度下降的范围：从 1.20 米/秒降到零。'),
    accel: pair('The guide lines join contact to rest. A steeper fall means a larger average acceleration in the leftward direction.', '直线连起接触点和停车点。直线越陡，向左的平均加速度就越大。'),
    mean: pair('Compare the dotted lines and the left-pointing arrows above the tracks. Longer arrows show larger means for the whole stop.', '比较图上的点线和轨道上方的向左箭头。箭头越长，整段停车过程的平均合力就越大。'),
    peak: pair('The diamonds mark the highest readings. Move the time marker to the time shown by either diamond and compare the forces on the two carts.', '菱形标出峰值。把时间标记移到任一菱形所对应的时刻，比较两辆小车当时的受力。')
  };
  const photoWords = {
    front: pair('The crumple zone is designed to fold during impact. Folding absorbs energy and can stretch out the car’s stop.', '吸能区在碰撞时会按设计发生变形。变形吸收能量，可以延长汽车停下所用的时间。'),
    cabin: pair('The passenger cabin is the space around the dummy. Engineers measure how far parts of that space move inward.', '乘员舱是试验假人所在的空间。工程师会测量碰撞时乘员舱的结构向内变形了多少。')
  };
  const liveWords = {
    time: pair('Time from contact', '相对接触时刻的时间'),
    A: pair('Cart A', '小车 A'),
    B: pair('Cart B', '小车 B'),
    speed: pair('Speed', '速度'),
    force: pair('Net force magnitude', '合力大小')
  };
  const spokenUnits = {
    'm/s': pair('meters per second', '米每秒'),
    'm/s²': pair('meters per second squared', '米每二次方秒'),
    s: pair('seconds', '秒'),
    N: pair('newtons', '牛顿')
  };
  const measurements = Array.from(document.querySelectorAll('[data-measure]'));
  const chartNodes = [get('speedPlot'), get('forcePlot')];
  const ranges = [get('trackTime'), get('plotTime')];
  const clockFields = [get('trackClock'), get('plotClock')];
  const photoButtons = Array.from(document.querySelectorAll('[data-photo]'));
  const theme = {};
  let trials = [];
  let time = reduced.matches ? .42 : startTime;
  let selected = 'duration';
  let currentCase = 'normal';
  let photo = 'front';
  let playing = false;
  let previousTick = null;
  let frame = 0;
  let forceCeiling = 6;
  let autoObserver;

  function write(node, text) {
    if (node.dataset.displayText === text) return;
    node.dataset.displayText = text;
    node.textContent = text;
    if (Lab.lang === 'zh') window.LabPinyin?.annotate(node);
  }

  function peak(trial) {
    return stateAt(trial, trial.duration / 2).force;
  }

  function measureValue(which, trial) {
    const acceleration = -initialSpeed / trial.duration;
    switch (which) {
      case 'duration': return number(trial.duration) + ' s';
      case 'change': return number(-initialSpeed) + ' m/s';
      case 'accel': return number(acceleration) + ' m/s²';
      case 'mean': return number(trial.mass * acceleration) + ' N';
      case 'peak': return number(peak(trial)) + ' N';
    }
    return '';
  }

  function updateText() {
    get('massReadout').textContent = trials.map(trial => trial.name + ' ' + number(trial.mass) + ' kg').join(' · ');
    for (const mode of ['mass', 'peak']) {
      get(mode + 'Preset').dataset.active = currentCase === mode &&
        trials.every((trial, index) => trial.duration === presets[mode].times[index]);
    }
    write(get('speechNotice'), Lab.L(noSpeech));
    write(get('caseNote'), Lab.L(caseWords[currentCase]));
    write(get('measureNote'), Lab.L(measureWords[selected]));
    for (const trial of trials) {
      trial.durationOutput.textContent = measureValue('duration', trial);
      trial.slider.setAttribute('aria-valuetext', number(trial.duration) + (Lab.lang === 'zh' ? ' 秒' : ' seconds'));
    }
    for (const button of measurements) {
      const which = button.dataset.measure;
      button.setAttribute('aria-pressed', selected === which);
      button.querySelectorAll('output').forEach((output, index) => {
        output.textContent = measureValue(which, trials[index]);
      });
    }
    renderPhoto();
    renderTime();
  }

  function localizeNavigation() {
    const home = document.querySelector('.lab-nav .home');
    home?.setAttribute('aria-label', Lab.L(Lab.UI.home));
    const voiceWords = pair('Read-aloud voice', '朗读声音');
    for (const [selector, words] of [['.lab-voice', voiceWords], ['.lab-theme', Lab.UI.theme]]) {
      const button = document.querySelector(selector);
      if (!button) continue;
      button.title = Lab.L(words);
      button.setAttribute('aria-label', button.title);
    }
    for (const button of document.querySelectorAll('.lab-lang button')) {
      button.setAttribute('aria-pressed', button.dataset.lang === Lab.lang);
    }
  }

  function renderPhoto() {
    get('crashPhoto').dataset.zone = photo;
    for (const button of photoButtons) button.setAttribute('aria-pressed', button.dataset.photo === photo);
    write(get('photoNote'), Lab.L(photoWords[photo]));
    const img = get('crashPhoto').querySelector('img');
    if (!img.dataset.altEn) img.dataset.altEn = img.alt;
    img.alt = Lab.lang === 'zh' ? img.dataset.altZh : img.dataset.altEn;
  }

  function setTrials(mode, jump) {
    const preset = presets[mode];
    currentCase = mode;
    if (preset) selected = preset.measure;
    const materials = preset || presets.normal;
    trials = trialNodes.map((node, index) => {
      if (preset) node.slider.value = preset.times[index];
      return { ...node, duration: +node.slider.value, mass: materials.masses[index], sharp: index === 1 && materials.sharp };
    });
    updateScale();
    if (jump) {
      autoObserver?.disconnect();
      stopPlayback();
      time = Math.max(...trials.map(trial => trial.duration)) / 2;
    }
    updateText();
  }

  function updateScale() {
    const maxPeak = Math.max(...trials.map(peak));
    forceCeiling = Math.max(3, Math.ceil(maxPeak / 3) * 3);
  }

  function modifyPads() {
    autoObserver?.disconnect();
    stopPlayback();
    for (const trial of trials) trial.duration = +trial.slider.value;
    updateScale();
    // A slider immediately reveals a change even when the replay was parked before contact.
    if (time <= 0) time = .22;
    updateText();
  }

  function renderTime() {
    const displayTime = roundTime(time);
    const clockText = timeNumber(displayTime) + ' s';
    const clockSpoken = timeNumber(displayTime) + (Lab.lang === 'zh' ? ' 秒' : ' seconds');
    for (const range of ranges) {
      if (+range.value !== displayTime) range.value = displayTime;
      if (range.getAttribute('aria-valuetext') !== clockSpoken) range.setAttribute('aria-valuetext', clockSpoken);
    }
    for (const clock of clockFields) updateValue(clock, clockText);
    write(get('playText'), Lab.L(playing ? pauseWords : playWords));
    updateValue(get('playIcon'), playing ? 'Ⅱ' : '▶');
    for (const trial of trials) {
      const state = stateAt(trial, time);
      const phase = time < 0 ? phases.coast : time < trial.duration ? phases.crush : phases.stop;
      const speedText = number(state.speed) + ' m/s';
      write(trial.phase, Lab.L(phase));
      updateValue(trial.speedOutput, speedText);
      updateValue(trial.live, speedText + ' · ' + number(state.force) + ' N');
      drawLane(trial, state);
    }
    drawPlot(chartNodes[0], false);
    drawPlot(chartNodes[1], true);
  }

  function updateValue(node, text) {
    if (node.textContent !== text) node.textContent = text;
  }

  function speakValues(button, text) {
    const notice = get('speechNotice');
    if ('speechSynthesis' in window && window.speechSynthesis) {
      notice.hidden = true;
      Lab.speak(text);
      return;
    }
    button.closest('.cart-transport, .cart-cursor, .cart-measure-actions').append(notice);
    notice.hidden = false;
  }

  function readCurrent(event) {
    seek(time);
    const separator = Lab.lang === 'zh' ? '，' : '. ';
    const end = Lab.lang === 'zh' ? '。' : '. ';
    const reading = (label, value, unit) => Lab.L(liveWords[label]) + ' ' + number(value) + ' ' + Lab.L(spokenUnits[unit]);
    const sentences = trials.map(trial => {
      const { speed, force } = stateAt(trial, time);
      return [Lab.L(liveWords[trial.name]), reading('speed', speed, 'm/s'), reading('force', force, 'N')].join(separator);
    });
    const timestamp = Lab.L(liveWords.time) + ' ' + timeNumber(time) + ' ' + Lab.L(spokenUnits.s);
    speakValues(event.currentTarget, [timestamp, ...sentences].join(end) + end.trim());
  }

  function readComparison(event) {
    const label = document.querySelector('[data-measure="' + selected + '"] .pline');
    const heading = Lab.lang === 'zh' ? label.dataset.zh : label.dataset.en;
    const sep = Lab.lang === 'zh' ? '。' : '. ';
    const readings = trials.map(trial => {
      const name = Lab.L(liveWords[trial.name]);
      const spoken = measureValue(selected, trial).split(' ').map(word => Lab.L(spokenUnits[word] || word)).join(' ');
      return name + ' ' + spoken;
    });
    speakValues(event.currentTarget, [heading, ...readings].join(sep));
  }

  function stopPlayback() {
    cancelAnimationFrame(frame);
    playing = false;
    previousTick = null;
  }

  function tick(timestamp) {
    if (previousTick !== null) time += Math.min(.05, (timestamp - previousTick) / 1000) * playbackRate;
    previousTick = timestamp;
    if (time >= Math.max(...trials.map(trial => trial.duration)) + .16) {
      stopPlayback();
    }
    renderTime();
    if (playing) frame = requestAnimationFrame(tick);
  }

  function play(fromStart = false) {
    stopPlayback();
    if (fromStart || time >= Math.max(...trials.map(trial => trial.duration)) + .15) time = startTime;
    playing = true;
    renderTime();
    frame = requestAnimationFrame(tick);
  }

  function seek(at) {
    autoObserver?.disconnect();
    stopPlayback();
    time = clamp(roundTime(at), startTime, endTime);
    renderTime();
  }

  function contextFor(canvas) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return null;
    const scale = Math.min(devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(w * scale), pixelHeight = Math.round(h * scale);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function line(ctx, points, color, width = 1, dash = []) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function disc(ctx, x, y, radius, color) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function rounded(ctx, x, y, w, h, r, fill) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function arrow(ctx, x, y, tip, color, both = false) {
    line(ctx, [[x, y], [tip, y]], color, 2);
    const direction = Math.sign(tip - x);
    for (const [end, face] of both ? [[tip, direction], [x, -direction]] : [[tip, direction]]) {
      line(ctx, [[end - face * 6, y - 4], [end, y], [end - face * 6, y + 4]], color, 2);
    }
  }

  function drawLane(trial, state) {
    const surface = contextFor(trial.lane);
    if (!surface) return;
    const { ctx, w, h } = surface;
    const color = trial.index === 0 ? '#ffc198' : '#92edda';
    const deep = trial.index === 0 ? '#b26547' : '#278981';
    const contact = w * .43;
    const scale = w * .40 / .66;
    const front = contact + state.distance * scale;
    const padStart = Math.max(contact, front);
    const wall = w * .92;
    const rail = h - 15;
    const mid = rail - 20;
    const cartWidth = clamp(w * .15, 49, 96);
    const backdrop = ctx.createLinearGradient(0, 0, 0, h);
    backdrop.addColorStop(0, '#10242a');
    backdrop.addColorStop(.66, '#23434a');
    backdrop.addColorStop(.67, '#172f36');
    backdrop.addColorStop(1, '#0f2126');
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, w, h);

    for (let x = 18; x < w; x += w < 450 ? 20 : 30) {
      line(ctx, [[x, 0], [x, rail]], '#b6dbd619');
      line(ctx, [[x, rail + 2], [x, rail + 7]], '#adc9c472');
    }
    line(ctx, [[0, rail], [w, rail]], '#819e9f', 2);
    line(ctx, [[0, rail + 8], [w, rail + 8]], '#6e8788', 1);
    line(ctx, [[contact, 5], [contact, rail + 8]], '#e1eeed', 1, [3, 4]);
    if (state.distance > 0) {
      ctx.fillStyle = color + '23';
      ctx.fillRect(contact, rail + 2, front - contact, 6);
    }

    const padWidth = wall - padStart;
    const padHeight = clamp(h * .40 + positive(state.distance) * 12, 27, 54);
    const top = mid - padHeight / 2;
    const padGradient = ctx.createLinearGradient(0, top, 0, top + padHeight);
    padGradient.addColorStop(0, deep);
    padGradient.addColorStop(.5, '#235058');
    padGradient.addColorStop(1, '#132b31');
    rounded(ctx, padStart, top, padWidth, padHeight, 7, padGradient);
    for (let i = 0; i < 8; i++) {
      const x = padStart + padWidth * (i + .26) / 8;
      const ridge = padWidth / 13;
      line(ctx, [[x + ridge, top + 4], [x, mid], [x + ridge, top + padHeight - 4]], color, 1.35);
    }
    if (state.force > .02) {
      const radius = 10 + 9 * Math.sqrt(state.force / forceCeiling);
      const halo = ctx.createRadialGradient(padStart, mid, 0, padStart, mid, radius);
      halo.addColorStop(0, color + 'b8');
      halo.addColorStop(1, color + '00');
      disc(ctx, padStart, mid, radius, halo);
    }
    rounded(ctx, wall, top - 5, 10, rail - top + 5, 3, '#9aafac');
    rounded(ctx, wall + 3, top - 4, 5, rail - top + 1, 2, '#486169');

    const left = front - cartWidth;
    const shell = ctx.createLinearGradient(0, mid - 14, 0, rail - 3);
    shell.addColorStop(0, color);
    shell.addColorStop(.52, deep);
    shell.addColorStop(1, '#263d43');
    rounded(ctx, left, mid - 12, cartWidth, 23, 6, shell);
    rounded(ctx, left + 8, mid - 19, cartWidth * .60, 8, 2, '#d8efea');
    rounded(ctx, left + 11, mid - 17, cartWidth * .48, 4, 2, '#354e52');
    if (trial.mass > .60) rounded(ctx, left + 13, mid - 25, cartWidth * .44, 6, 2, '#d8efea');
    rounded(ctx, front - 6, mid - 6, 6, 11, 2, color);
    for (const x of [left + cartWidth * .23, front - cartWidth * .22]) {
      disc(ctx, x, rail - 7, 8, '#080f14');
      disc(ctx, x, rail - 7, 5, '#5a757a');
      const angle = state.distance * scale / 8;
      line(ctx, [[x - 3 * Math.cos(angle), rail - 7 - 3 * Math.sin(angle)], [x + 3 * Math.cos(angle), rail - 7 + 3 * Math.sin(angle)]], '#d0dedf', 1.5);
    }

    if (selected === 'mean') {
      const mean = trial.mass * initialSpeed / trial.duration;
      const anchor = contact + w * .04;
      arrow(ctx, anchor, 13, anchor - w * .43 * mean / forceCeiling, color);
    } else if (state.speed > .04 && time < 0) {
      arrow(ctx, front + 4, mid - 2, front + 19, '#d0e7e5');
    }
  }

  const axes = (w, h) => ({ left: 40, top: 14, right: w - 13, bottom: h - 25 });
  const timeX = (at, box) => box.left + (at - startTime) / (endTime - startTime) * (box.right - box.left);
  const yFor = (value, max, box) => box.bottom - value / max * (box.bottom - box.top);

  function marker(ctx, x, y, type, color, size) {
    ctx.beginPath();
    if (type === 'circle') ctx.arc(x, y, size, 0, 2 * Math.PI);
    if (type === 'square') ctx.rect(x - size, y - size, size * 2, size * 2);
    if (type === 'diamond') {
      ctx.moveTo(x, y - size);
      ctx.lineTo(x + size, y);
      ctx.lineTo(x, y + size);
      ctx.lineTo(x - size, y);
      ctx.closePath();
    }
    ctx.fillStyle = theme.surface;
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function drawPlot(canvas, isForce) {
    const surface = contextFor(canvas);
    if (!surface) return;
    const { ctx, w, h } = surface;
    const box = axes(w, h);
    const chartMax = isForce ? forceCeiling : 1.5;
    const zero = timeX(0, box);
    const ticks = isForce ? [0, forceCeiling / 3, 2 * forceCeiling / 3, forceCeiling] : [0, .4, .8, 1.2];
    const xTicks = w < 430 ? [-.2, 0, .4, .8, 1.2] : [-.2, 0, .2, .4, .6, .8, 1, 1.2];

    ctx.font = '14px system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    ctx.fillStyle = theme.ink;
    for (const value of ticks) {
      const y = yFor(value, chartMax, box);
      line(ctx, [[box.left, y], [box.right, y]], theme.grid);
      ctx.fillText(String(value), box.left - 7, y);
    }
    ctx.textAlign = 'center';
    for (const value of xTicks) {
      const x = timeX(value, box);
      line(ctx, [[x, box.top], [x, box.bottom]], theme.grid);
      ctx.fillText(String(value).replace('-', '−'), x, box.bottom + 13);
    }
    line(ctx, [[zero, box.top], [zero, box.bottom]], theme.ink, 1, [3, 5]);
    line(ctx, [[box.left, box.top], [box.left, box.bottom], [box.right, box.bottom]], theme.ink);

    const curves = trials.map(trial => {
      const points = [];
      for (let i = 0; i <= 80; i++) {
        const t = trial.duration * i / 80;
        const point = stateAt(trial, t);
        points.push([timeX(t, box), yFor(isForce ? point.force : point.speed, chartMax, box)]);
      }
      return points;
    });

    if (isForce) {
      for (const trial of trials) {
        const points = curves[trial.index];
        ctx.beginPath();
        ctx.moveTo(zero, box.bottom);
        for (const [x, y] of points) ctx.lineTo(x, y);
        ctx.closePath();
        ctx.fillStyle = theme.colors[trial.index];
        ctx.globalAlpha = selected === 'peak' ? .18 : .09;
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }

    for (const trial of trials) {
      const points = curves[trial.index];
      const color = theme.colors[trial.index];
      const style = trial.index ? [6, 5] : [];
      const xStop = timeX(trial.duration, box);
      const yEntry = points[0][1];
      line(ctx, [[box.left, yEntry], ...points, [box.right, box.bottom]], color, 2.5, style);
      if (isForce) {
        const avg = trial.mass * initialSpeed / trial.duration;
        const yAvg = yFor(avg, chartMax, box);
        line(ctx, [[zero, yAvg], [xStop, yAvg]], color, selected === 'mean' ? 3 : 1.5, [2, 4]);
      } else if (selected === 'duration') {
        const y = box.top + 6 + trial.index * 13;
        line(ctx, [[zero, y - 4], [zero, y + 4], [zero, y], [xStop, y], [xStop, y - 4], [xStop, y + 4]], color, 2, style);
      } else if (selected === 'accel') {
        line(ctx, [[zero, yEntry], [xStop, box.bottom]], color, 1.8, [3, 4]);
      }
    }

    if (!isForce && selected === 'change') {
      ctx.save();
      ctx.translate(zero - 13, box.bottom);
      ctx.rotate(-Math.PI / 2);
      arrow(ctx, 2, 0, box.bottom - yFor(initialSpeed, chartMax, box), theme.cursor, true);
      ctx.restore();
    }

    const cursor = timeX(time, box);
    line(ctx, [[cursor, box.top], [cursor, box.bottom]], theme.cursor, 1.5);
    disc(ctx, cursor, box.top, 3, theme.cursor);
    for (const trial of trials) {
      const color = theme.colors[trial.index];
      const atTime = stateAt(trial, time);
      // The smaller B markers stay legible inside A when the two settings coincide.
      const size = trial.index ? 3 : 5;
      if (isForce) {
        const peakTime = timeX(trial.duration / 2, box);
        marker(ctx, peakTime, yFor(peak(trial), chartMax, box), 'diamond', color, size + (selected === 'peak' ? 2 : 0));
      } else {
        marker(ctx, zero, yFor(initialSpeed, chartMax, box), 'square', color, size);
        marker(ctx, timeX(trial.duration, box), box.bottom, 'circle', color, size);
      }
      const nowY = yFor(isForce ? atTime.force : atTime.speed, chartMax, box);
      disc(ctx, cursor, nowY, trial.index ? 2.5 : 4, color);
    }
  }

  function themeUpdate() {
    const styles = getComputedStyle(document.body);
    const val = name => styles.getPropertyValue(name).trim();
    theme.colors = [val('--cart-a'), val('--cart-b')];
    theme.ink = val('--ink-2');
    theme.cursor = val('--cart-cursor');
    theme.grid = val('--line');
    theme.surface = val('--surface');
    if (trials.length) renderTime();
  }

  function bindPlot(canvas) {
    let drag;
    const seekFrom = event => {
      const rect = canvas.getBoundingClientRect();
      const { left, right } = axes(rect.width, rect.height);
      seek(startTime + (event.clientX - rect.left - left) / (right - left) * (endTime - startTime));
    };
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, moving: event.pointerType === 'mouse' };
      if (drag.moving) seekFrom(event);
      canvas.setPointerCapture(event.pointerId);
    });
    canvas.addEventListener('pointermove', event => {
      if (drag?.id !== event.pointerId) return;
      if (Math.abs(event.clientX - drag.x) > 5) drag.moving = true;
      if (drag.moving) seekFrom(event);
    });
    canvas.addEventListener('pointerup', event => {
      if (drag?.id === event.pointerId) seekFrom(event);
      drag = null;
    });
    canvas.addEventListener('pointercancel', () => { drag = null; });
    canvas.addEventListener('lostpointercapture', () => { drag = null; });
  }

  const questions = [
    {
      q: pair('To compare two pads fairly, which things should match at contact?', '要公平比较两种缓冲垫，刚接触时哪些量应相同？'),
      options: [pair('Stopping time and peak force', '停车时间和峰值力'), pair('Cart mass and starting speed', '小车质量和初速度'), pair('Peak force and compression distance', '峰值力和压缩距离')],
      answer: 1,
      explain: pair('Keep mass and contact speed fixed. Here, only the pad settings change between stops.', '保持质量和接触时的速度不变。本组比较只改变缓冲垫的设置。')
    },
    {
      q: pair('A cart travels right and slows down. Which way is the horizontal net force?', '小车向右运动并减速。水平方向的合力指向哪里？'),
      options: [pair('To the right', '向右'), pair('Up from the track', '垂直轨道向上'), pair('To the left', '向左')],
      answer: 2,
      explain: pair('The pad pushes left. The change in velocity also points left, opposite the motion.', '缓冲垫向左推车。速度的变化也向左，与原来运动的方向相反。')
    },
    {
      q: pair('Two carts drop from the same speed to zero. A takes less time. Which cart has the greater average acceleration magnitude?', '两车从相同速度降到零。A 用时更短。哪辆车的平均加速度绝对值更大？'),
      options: [pair('Cart A', '小车 A'), pair('Cart B', '小车 B'), pair('Both have the same average acceleration magnitude', '两车的平均加速度绝对值相等')],
      answer: 0,
      explain: pair('The same drop takes less time for A. A’s start-to-stop guide line falls more steeply.', 'A 在更短时间内完成同样的速度变化。A 的起点到终点连线更陡。')
    },
    {
      q: pair('B doubles its stopping time. Its mass and starting speed stay the same. What happens to the mean force magnitude?', 'B 的停车时间加倍，质量和初速度不变。平均合力的大小怎样变？'),
      options: [pair('It stays the same', '保持不变'), pair('It doubles', '变成两倍'), pair('It falls to half', '变成一半')],
      answer: 2,
      explain: pair('The same velocity change takes twice as long. Average acceleration and mean force have half their original magnitude.', '相同的速度变化用时加倍。平均加速度和平均合力的大小都减半。')
    },
    {
      q: pair('Which mark shows the greatest force reached during a stop?', '图上哪个记号标出停车过程中最大的力？'),
      options: [pair('The dotted mean line', '表示平均力的点线'), pair('The diamond on the force curve', '力的曲线上的菱形'), pair('The circle at zero speed', '零速度处的圆点')],
      answer: 1,
      explain: pair('The diamond marks the peak. The dotted line summarizes the whole stopping interval.', '菱形标出峰值。点线表示整个停车过程中的平均力。')
    },
    {
      q: pair('Two identical carts start at the same speed and take the same time to stop. B has a higher peak. What is equal?', '两辆相同的小车以相同速度接触缓冲垫，用同样的时间停住。B 的力峰更高。哪个量相同？'),
      options: [pair('Mean net force', '平均合力'), pair('Peak net force', '合力峰值'), pair('Force at every instant', '每一刻的力')],
      answer: 0,
      explain: pair('The same velocity change over the same time gives the same mean force for equal masses. The force histories can differ.', '质量相等，速度变化和用时都相同，平均合力就相同。每一刻的力可以不同。')
    },
    {
      q: pair('B has twice A’s mass. Both hit their pads at the same speed and take the same time to stop. How do their mean forces compare?', 'B 的质量是 A 的两倍。两车接触时速度相同，停车用时也相同。平均合力大小如何比较？'),
      options: [pair('They have equal magnitudes', '两车的平均合力一样大'), pair('B needs half as much force', 'B 需要的力是 A 的一半'), pair('B needs twice as much force', 'B 需要的力是 A 的两倍')],
      answer: 2,
      explain: pair('The matched stops give equal average accelerations. Doubling mass doubles the mean force needed.', '停车过程的平均加速度相同。质量加倍，所需的平均合力也加倍。')
    },
    {
      q: pair('Which evidence can reveal how long a front structure took to crush?', '哪种证据能看出车头结构压溃用了多长时间？'),
      options: [pair('One photograph after the crash', '碰撞后的一张照片'), pair('A high-speed video with a time scale', '带时间刻度的高速录像'), pair('The car’s paint color', '车身颜色')],
      answer: 1,
      explain: pair('Timed frames show the first contact and the end of crushing. Their time difference gives the interval.', '有时间记录的画面能找出刚接触和压溃结束的时刻。两者相减就是用时。')
    }
  ];

  Lab.ready(() => {
    // The catalog hides planned topics from its live list. Keep the shared
    // breadcrumb complete when this lesson is opened directly for review.
    if (!Lab.topic) {
      const planned = Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
      const crumb = document.querySelector('.lab-nav .crumb');
      if (planned && crumb) {
        const item = document.createElement('span');
        const title = document.createElement('span');
        item.className = 't';
        title.textContent = planned.en;
        title.dataset.zh = planned.zh;
        item.append('/ ', title);
        crumb.append(item);
        Lab.translate(crumb);
        Lab.onLang(() => { document.title = Lab.L(planned) + ' · ' + Lab.L(Lab.UI.home); });
      }
    }
    themeUpdate();
    setTrials('normal', false);
    const quiz = get('cartQuiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const feedback = quiz.querySelector('.feedback');
    const next = quiz.querySelector('.qnext');
    const question = quiz.querySelector('.qtext');
    const explanation = quiz.querySelector('.explain');
    feedback.classList.add('pline');
    feedback.setAttribute('role', 'status');
    next.classList.add('pline');
    explanation.id = 'quizExplanation';
    next.setAttribute('aria-describedby', explanation.id);
    question.tabIndex = -1;
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) next.focus();
      if (event.target === next) question.focus();
    });
    for (const trial of trials) trial.slider.addEventListener('input', modifyPads);
    for (const range of ranges) range.addEventListener('input', () => seek(+range.value));
    for (const plot of chartNodes) bindPlot(plot);
    for (const button of measurements) button.addEventListener('click', () => {
      autoObserver?.disconnect();
      selected = button.dataset.measure;
      updateText();
    });
    for (const button of photoButtons) button.addEventListener('click', () => {
      photo = button.dataset.photo;
      renderPhoto();
    });

    get('cartPlay').addEventListener('click', () => {
      autoObserver?.disconnect();
      if (playing) seek(time);
      else play();
    });
    get('cartReplay').addEventListener('click', () => {
      autoObserver?.disconnect();
      play(true);
    });
    get('readTrack').addEventListener('click', readCurrent);
    get('readPlots').addEventListener('click', readCurrent);
    get('readComparison').addEventListener('click', readComparison);
    get('resetPads').addEventListener('click', () => setTrials('normal', true));
    get('massPreset').addEventListener('click', () => setTrials('mass', true));
    get('peakPreset').addEventListener('click', () => setTrials('peak', true));
    get('workedExample').addEventListener('click', () => {
      setTrials('normal', true);
      selected = 'mean';
      seek(.30);
      updateText();
      const title = get('trace-title');
      title.focus({ preventScroll: true });
      title.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'start' });
    });
    Lab.onLang(localizeNavigation);
    Lab.onLang(updateText);
    window.addEventListener('labtheme', themeUpdate);
    const themePreference = matchMedia('(prefers-color-scheme: dark)');
    themePreference.addEventListener('change', themeUpdate);
    reduced.addEventListener('change', event => {
      if (event.matches && playing) seek(time);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && playing) seek(time);
    });

    const resize = new ResizeObserver(renderTime);
    [...chartNodes, ...trialNodes.map(trial => trial.lane)].forEach(canvas => resize.observe(canvas));
    if (!reduced.matches) {
      autoObserver = new IntersectionObserver(entries => {
        const visible = entries.filter(entry => entry.isIntersecting && entry.intersectionRatio >= .20);
        for (const entry of visible) autoObserver.unobserve(entry.target);
        if (visible.length && !playing && !reduced.matches) play(true);
      }, { threshold: .20 });
      autoObserver.observe(document.querySelector('.cart-track-figure'));
      autoObserver.observe(document.querySelector('.cart-charts'));
    }

    // Register the fixed display states, including the closed details and the
    // shared quiz feedback. Numeric readings use on-demand browser speech.
    const stateText = [
      ...Object.values(phases), playWords, pauseWords, noSpeech, ...Object.values(caseWords),
      ...Object.values(measureWords), ...Object.values(photoWords),
      ...Object.values(liveWords), ...Object.values(spokenUnits),
      pair('Full screen', '全屏'), pair('Exit full screen', '退出全屏')
    ];
    const closed = document.querySelector('.cart-deeper');
    const staticText = [...document.querySelectorAll('.cart-hero [data-zh], .cart-hero [data-zh-html], main [data-zh]')]
      .map(({ dataset, textContent }) => pair(dataset.enHtml ?? dataset.en ?? textContent, dataset.zhHtml ?? dataset.zh));
    const narrationText = text => Lab.speechNorm(text.replace(/[\p{Extended_Pictographic}️‍▶]/gu, ' '));
    const rows = (items, languages) => items.flatMap(item => languages.map(lang => [narrationText(item[lang]), lang]));
    Lab.readAll(() => rows([...stateText, ...staticText], [Lab.lang]));
    if (Lab.collectAll) {
      const quizText = [Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...questions.flatMap(q => {
        const correct = q.options[q.answer];
        const wrong = pair(Lab.UI.wrong.en + correct.en, Lab.UI.wrong.zh + correct.zh);
        return [q.q, ...q.options, q.explain, wrong];
      })];
      Lab.registerPool(rows([...stateText, ...staticText, ...quizText], ['en', 'zh']));
      Lab.registerPool(() => {
        const wasOpen = closed.open;
        closed.open = true;
        try { return Lab.blockTexts(closed); } finally { closed.open = wasOpen; }
      });
    }
  });
})();

