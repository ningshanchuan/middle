(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const byId = id => document.getElementById(id);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const pair = (en, zh) => ({ en, zh });
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const readPairs = [];
  const say = (en, zh) => {
    const text = pair(en, zh);
    readPairs.push(text);
    return text;
  };
  const T = text => text[Lab.lang] || text.en;
  const write = (element, value) => {
    const text = typeof value === 'string' ? value : T(value);
    // Avoid announcing or re-annotating an unchanged live region.
    if (element.dataset.liveText === text) return;
    element.dataset.liveText = text;
    element.textContent = text;
    if (Lab.lang === 'zh' && /\p{Script=Han}/u.test(text)) window.LabPinyin?.annotate(element);
  };
  const pressed = (buttons, matches) => buttons.forEach(button => {
    button.setAttribute('aria-pressed', String(matches(button)));
  });
  const number = value => String(Math.round(value * 100) / 100);
  const colors = {
    clear: say('Clear', '透明'),
    amber: say('Amber', '琥珀色'),
    blue: say('Blue-black', '蓝黑色')
  };

  const playback = {
    play: say('Play', '播放'),
    pause: say('Pause', '暂停'),
    resume: say('Resume', '继续'),
    result: say('Show the result', '查看结果')
  };

  function animateInView(stage, canRun, update) {
    let visible = false;
    let frame = 0;
    let previous = 0;
    function tick(now) {
      frame = 0;
      if (!visible || document.hidden || !canRun()) return;
      update(previous ? Math.min(now - previous, 40) : 0);
      previous = now;
      if (canRun()) frame = requestAnimationFrame(tick);
      else previous = 0;
    }
    function sync() {
      if (visible && !document.hidden && canRun()) {
        if (!frame) frame = requestAnimationFrame(tick);
      } else {
        cancelAnimationFrame(frame);
        frame = 0;
        previous = 0;
      }
    }
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(stage);
    document.addEventListener('visibilitychange', sync);
    return sync;
  }

  function setupClock() {
    const maker = byId('maker');
    const remover = byId('remover');
    const timeLabel = byId('clock-time');
    const play = byId('clock-play');
    const reset = byId('clock-reset');
    const timing = byId('clock-timing');
    const challenge = byId('clock-challenge');
    const stage = byId('clock-bench');
    const readouts = ['a', 'b'].map(letter => ({
      glass: byId('glass-' + letter),
      state: byId('clock-' + letter + '-state'),
      level: byId('clock-' + letter + '-level'),
      reserve: byId('reserve-' + letter),
      chart: byId('chart-' + letter),
      marker: byId('mark-' + letter)
    }));
    const tie = say('★ Tie found. Extra remover balanced faster iodine production.', '★ 打平了！更多的硫代硫酸根抵消了碘生成加快的影响。');
    const tieHint = say('Leave A at its baseline. Match its time with the two settings for B.', 'A 杯保持不变。调一调 B 杯的两个滑块，让两杯用时相同。');
    const replay = say('Run again', '再跑一次');
    const timingText = seconds => pair(
      `Time to blue in the model · A: 6 s · B: ${number(seconds)} s`,
      `模型中的变蓝时间 · A 杯 6 秒 · B 杯 ${number(seconds)} 秒`
    );
    const multiplier = amount => pair(`${number(amount)}×`, `${number(amount)} 倍`);
    const elapsed = seconds => pair(`${number(seconds)} s`, `${number(seconds)} 秒`);
    const a = { maker: 1, remover: 1, delay: 6 };
    let b;
    let end;
    let time = 0;
    let running = !reduced.matches;
    let star = false;
    const knownTimes = new Set(Array.from({ length: 25 }, (_, i) => i));
    for (let make = .5; make <= 2.5; make += .25) {
      readPairs.push(multiplier(make));
      for (let remove = .5; remove <= 2; remove += .25) {
        const seconds = 6 * remove / make;
        readPairs.push(timingText(seconds));
        knownTimes.add(seconds);
      }
    }
    readPairs.push(...[...knownTimes].map(elapsed));

    function updateSettings() {
      b = { maker: Number(maker.value) / 100, remover: Number(remover.value) / 100 };
      b.delay = 6 * b.remover / b.maker;
      end = Math.max(a.delay, b.delay);
      const axisEnd = Math.max(12, 2 * Math.ceil(end / 2));
      byId('axis-middle').textContent = axisEnd / 2;
      byId('axis-end').textContent = axisEnd;
      [a, b].forEach((cup, i) => {
        const endX = 300 * cup.delay / axisEnd;
        readouts[i].chart.setAttribute('d', `M0 ${106 - 52 * cup.remover} L${endX} 106 H300`);
        readouts[i].marker.setAttribute('cx', endX);
      });
    }

    function paint() {
      [a, b].forEach((cup, i) => {
        const view = readouts[i];
        const blue = time >= cup.delay;
        view.glass.dataset.color = blue ? 'blue' : 'clear';
        write(view.state, blue ? colors.blue : colors.clear);
        view.reserve.style.transform = `scaleX(${cup.remover / 2 * Math.max(0, 1 - time / cup.delay)})`;
        view.marker.style.visibility = blue ? 'visible' : 'hidden';
      });
      write(timeLabel, elapsed(time === end ? end : Math.floor(time)));
    }

    function render() {
      readouts.forEach((view, i) => write(view.level, multiplier(i === 0 ? 1 : b.maker)));
      for (const [input, value] of [[maker, b.maker], [remover, b.remover]]) {
        const label = multiplier(value);
        write(byId(input.id + '-value'), label);
        input.setAttribute('aria-valuetext', T(label));
      }
      write(timing, timingText(b.delay));
      write(challenge, star ? tie : tieHint);
      write(play, running ? playback.pause : reduced.matches ? playback.result : time >= end ? replay : playback.play);
      paint();
    }

    updateSettings();
    const sync = animateInView(stage, () => running, delta => {
      time = Math.min(end, time + delta / 1000);
      if (time === end) {
        running = false;
        render();
      } else {
        paint();
      }
    });
    for (const input of [maker, remover]) {
      input.addEventListener('input', () => {
        updateSettings();
        time = Math.min(time, end);
        star ||= b.maker > 1 && b.maker === b.remover;
        render();
      });
    }
    play.addEventListener('click', () => {
      if (reduced.matches) {
        time = end;
      } else {
        if (time >= end) time = 0;
        running = !running;
      }
      render();
      sync();
    });
    reset.addEventListener('click', () => {
      time = 0;
      running = !reduced.matches;
      render();
      sync();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) running = false;
      render();
      sync();
    });
    return render;
  }


  function brusselatorCycle() {
    const feed = 3.2;
    const dt = 0.0125;
    const slope = (x, y) => [1 - (feed + 1) * x + x * x * y, feed * x - x * x * y];
    let x = 0.75;
    let y = 2.8;
    let cycle = [];
    for (let step = 0; step < 9000; step++) {
      const [dx, dy] = slope(x, y);
      const [mx, my] = slope(x + dx * dt / 2, y + dy * dt / 2);
      const nextX = x + mx * dt;
      y += my * dt;
      if (step > 4500 && x < 1.9 && nextX >= 1.9) {
        if (cycle.length) break;
        cycle.push([nextX, y]);
      } else if (cycle.length) {
        cycle.push([nextX, y]);
      }
      x = nextX;
    }
    const peak = cycle.reduce((best, sample, i) => sample[0] > cycle[best][0] ? i : best, 0);
    return cycle.slice(peak).concat(cycle.slice(0, peak));
  }

  function setupLoop() {
    const cycle = brusselatorCycle();
    const play = byId('loop-play');
    const slider = byId('loop-phase');
    const phaseValue = byId('loop-phase-value');
    const glass = byId('loop-glass');
    const label = byId('loop-color');
    const levelX = byId('level-x');
    const levelY = byId('level-y');
    const meterX = byId('meter-x');
    const meterY = byId('meter-y');
    const phases = $$('[data-phase]');
    const clear = cycle.findIndex(([x]) => x < .84);
    const amber = cycle.findIndex(([x], i) => i > clear && x >= .84);
    const blue = cycle.findIndex(([x], i) => i > amber && x >= 1.9);
    let position = 0;
    let running = !reduced.matches;
    let lastColor;
    const colorAt = i => i < clear || i >= blue ? 'blue' : i < amber ? 'clear' : 'amber';
    const colorAtPosition = p => colorAt((Math.floor(p) + clear) % cycle.length);
    const percentText = percent => pair(`${percent}%`, `${percent}%`);
    readPairs.push(...Array.from({ length: 101 }, (_, i) => percentText(i)));
    const meterText = amount => amount.toFixed(1);
    readPairs.push(...[...new Set(cycle.flatMap(sample => sample.map(meterText)))].map(value => pair(value, value)));

    function paint() {
      const [x, y] = cycle[(Math.floor(position) + clear) % cycle.length];
      const color = colorAtPosition(position);
      glass.dataset.color = color;
      write(label, colors[color]);
      meterX.style.transform = `scaleX(${Math.min(x / 6, 1)})`;
      meterY.style.transform = `scaleX(${Math.min(y / 6, 1)})`;
      write(levelX, meterText(x));
      write(levelY, meterText(y));
      const percent = Math.round(100 * position / cycle.length);
      slider.value = percent;
      write(phaseValue, percentText(percent));
      if (color !== lastColor) {
        phases.forEach(phase => phase.setAttribute('aria-current', String(phase.dataset.phase === color)));
        lastColor = color;
      }
    }

    const step = say('Step cycle', '推进循环');
    function render() {
      write(play, running ? playback.pause : reduced.matches ? step : playback.play);
      paint();
    }

    const sync = animateInView(byId('loop-glass'), () => running, delta => {
      position = (position + delta * cycle.length / 5600) % cycle.length;
      paint();
    });
    function nextColor() {
      running = false;
      const current = colorAtPosition(position);
      do {
        position = (Math.floor(position) + 1) % cycle.length;
      } while (colorAtPosition(position) === current);
      render();
      sync();
    }

    slider.addEventListener('input', () => {
      running = false;
      position = Number(slider.value) * cycle.length / 100;
      render();
      sync();
    });
    play.addEventListener('click', () => {
      if (reduced.matches) return nextColor();
      running = !running;
      render();
      sync();
    });
    byId('loop-step').addEventListener('click', nextColor);
    byId('loop-reset').addEventListener('click', () => {
      position = 0;
      render();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) running = false;
      render();
      sync();
    });
    return render;
  }


  const dishSize = 128;
  const center = (dishSize - 1) / 2;
  const wavePalette = [[19, 12, 35], [93, 38, 113], [230, 104, 157], [255, 228, 178]];
  const patterns = {
    leopard: { title: say('Leopard', '豹斑'), feed: .0367, loss: .0649, seed: 'dots', warm: 420,
      palette: [[40, 24, 48], [110, 53, 72], [223, 119, 78], [255, 220, 155]],
      note: say('Look for spots splitting into pairs.', '留意有些斑点怎样一分为二。') },
    zebra: { title: say('Zebra', '斑马纹'), feed: .025, loss: .055, seed: 'strips', warm: 265,
      palette: [[28, 21, 53], [71, 57, 113], [166, 145, 220], [250, 238, 255]],
      note: say('Trace a stripe to a fork.', '沿着一条纹路，找找它的分岔。') },
    coral: { title: say('Coral', '珊瑚纹'), feed: .0545, loss: .062, seed: 'cluster', warm: 420,
      palette: [[29, 19, 47], [102, 37, 94], [205, 73, 131], [255, 197, 173]],
      note: say('Watch branches grow at their tips.', '留意枝条的尖端怎样继续生长。') },
    fingerprint: { title: say('Fingerprint', '指纹'), feed: .055, loss: .062, seed: 'arc', warm: 310,
      palette: [[23, 21, 56], [58, 60, 133], [130, 120, 230], [231, 220, 255]],
      note: say('Follow the ridges around the center.', '沿着纹路，看看它们怎样绕过中心。') }
  };

  function setupDish() {
    const n = dishSize;
    const hit = byId('dish-hit');
    const canvas = byId('dish-canvas');
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) {
      const unavailable = say('This browser cannot draw the dish. Watch the real spiral below.', '此浏览器无法绘制培养皿。可以到下方观看真实的螺旋波。');
      hit.disabled = true;
      byId('dish-presets').disabled = true;
      for (const button of $$('.hero-actions button')) button.disabled = true;
      return () => write(byId('dish-caption'), unavailable);
    }
    const image = ctx.createImageData(n, n);
    const neighbors = new Int16Array(n * n * 4);
    const palettes = new Map();
    let u = new Float32Array(n * n);
    let v = new Float32Array(n * n);
    let nextU = new Float32Array(n * n);
    let nextV = new Float32Array(n * n);
    const presets = $$('[data-preset]');
    const caption = byId('dish-caption');
    const pause = byId('dish-pause');
    const modeAction = byId('dish-action');
    const cursor = byId('dish-cursor');
    const text = {
      addWave: say('Tap the dish to start a new wave.', '点一下培养皿，掀起一道新波。'),
      addPattern: say('Tap the dish to plant a new spot.', '点一下培养皿，种下一块新斑点。'),
      spiral: say('In the model, bright fronts sweep around the spiral centers.', '模型中的亮边绕着螺旋中心转动。'),
      front: say('Watch the bright front move away from the drop.', '留意亮色波前怎样从落点向外移动。'),
      curl: say('Watch the broken ends curl as they travel.', '留意波前的断端怎样一边移动、一边卷起来。'),
      step: say('Step the dish', '推进波纹')
    };
    const state = {
      mode: 'waves', scene: 'spiral', running: !reduced.matches,
      x: center, y: center
    };

    // A no-flux boundary repeats the boundary cell just beyond the square grid.
    for (let y = 0; y < n; y++) {
      for (let x = 0; x < n; x++) {
        const i = y * n + x;
        neighbors.set([i - (x > 0), i + (x < n - 1), i - (y > 0 ? n : 0), i + (y < n - 1 ? n : 0)], 4 * i);
      }
    }

    function palette(key, stops) {
      const table = new Uint8Array(256 * 3);
      for (let i = 0; i < 256; i++) {
        const t = i * 3 / 255;
        const k = Math.min(2, Math.floor(t));
        for (let channel = 0; channel < 3; channel++) {
          table[3 * i + channel] = stops[k][channel] + (stops[k + 1][channel] - stops[k][channel]) * (t - k);
        }
      }
      palettes.set(key, table);
    }
    palette('waves', wavePalette);
    Object.entries(patterns).forEach(([key, pattern]) => palette(key, pattern.palette));

    function solve(steps) {
      const model = patterns[state.mode];
      for (let step = 0; step < steps; step++) {
        for (let i = 0, j = 0; i < u.length; i++, j += 4) {
          const a = u[i];
          const b = v[i];
          const left = neighbors[j], right = neighbors[j + 1], up = neighbors[j + 2], down = neighbors[j + 3];
          const lapA = u[left] + u[right] + u[up] + u[down] - 4 * a;
          if (model) {
            // Gray–Scott, five-point Laplacian, explicit Euler with model step 1.
            const lapB = v[left] + v[right] + v[up] + v[down] - 4 * b;
            const react = a * b * b;
            nextU[i] = clamp(a + .16 * lapA - react + model.feed * (1 - a), 0, 1);
            nextV[i] = clamp(b + .08 * lapB + react - (model.feed + model.loss) * b, 0, 1);
          } else {
            // Barkley excitable medium. U diffuses and V is the slow recovery variable.
            const tendency = a * (1 - a) * (a - (b + .02) / .75);
            nextU[i] = clamp(a + .014 * (4 * lapA + tendency / .02), 0, 1);
            nextV[i] = b + .014 * (a - b);
          }
        }
        [u, nextU] = [nextU, u];
        [v, nextV] = [nextV, v];
      }
    }

    function draw() {
      const table = palettes.get(state.mode);
      const wave = state.mode === 'waves';
      for (let i = 0, pixel = 0; i < u.length; i++, pixel += 4) {
        const signal = wave ? .89 * u[i] + .34 * v[i] : v[i] * 2.3;
        const color = Math.floor(Math.min(1, signal) * 255) * 3;
        image.data[pixel] = table[color];
        image.data[pixel + 1] = table[color + 1];
        image.data[pixel + 2] = table[color + 2];
        image.data[pixel + 3] = 255;
      }
      ctx.putImageData(image, 0, 0);
    }

    function plant(x, y, radius) {
      const wave = state.mode === 'waves';
      for (let row = Math.max(0, Math.floor(y - radius)); row <= Math.min(n - 1, Math.ceil(y + radius)); row++) {
        for (let col = Math.max(0, Math.floor(x - radius)); col <= Math.min(n - 1, Math.ceil(x + radius)); col++) {
          if ((col - x) ** 2 + (row - y) ** 2 > radius ** 2) continue;
          u[row * n + col] = wave ? .95 : .48;
          v[row * n + col] = wave ? 0 : .29 + .015 * Math.sin(row * 17 + col * 13);
        }
      }
    }

    function seed(model) {
      u.fill(model ? 1 : 0);
      v.fill(0);
      if (!model) return;
      if (model.seed === 'dots') {
        for (let i = 0; i < 17; i++) {
          const angle = 2.399963 * i;
          const r = 52 * Math.sqrt(i / 17);
          plant(center + Math.cos(angle) * r, center + Math.sin(angle) * r, 3.8 + i % 3);
        }
      } else if (model.seed === 'strips') {
        for (let row = 20; row < 106; row += 16) {
          for (let x = 16; x < 116; x += 5) {
            if (Math.sin(x * .08 + row) < -.7) continue;
            plant(x, row + 5 * Math.sin(x * .042 + row * .1), 3.7);
          }
        }
      } else if (model.seed === 'cluster') {
        [[0, 0], [10, 3], [-7, -6], [1, -10], [-12, 3], [1, 9]].forEach(([x, y]) => plant(center + x, center + y, 4.5));
      } else {
        for (let radius = 16; radius <= 58; radius += 10) {
          for (let angle = .12; angle < 5.5; angle += 4 / radius) {
            plant(center + Math.cos(angle) * radius * .8, center + Math.sin(angle) * radius, 2.5);
          }
        }
      }
      solve(model.warm);
    }

    function cutFront() {
      state.mode = 'waves';
      seed(null);
      plant(center, center, 4);
      solve(150);
      // Clear one sector of the front and leave that patch briefly unable to react.
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const dx = x - center;
          const dy = y - center;
          if (dx > 0 && Math.abs(dy) < dx * .8 && dx * dx + dy * dy < 27 ** 2) {
            const i = y * n + x;
            u[i] = 0;
            v[i] = Math.max(v[i], .8);
          }
        }
      }
    }

    function showSpirals() {
      cutFront();
      solve(960);
      state.scene = 'spiral';
    }

    function render() {
      const model = patterns[state.mode];
      write(caption, model ? model.note : text[state.scene]);
      write(modeAction, model ? text.addPattern : text.addWave);
      write(pause, reduced.matches ? text.step : state.running ? playback.pause : playback.resume);
      pressed(presets, button => button.dataset.preset === state.mode);
      draw();
    }

    let pending = 0;
    const sync = animateInView(hit, () => state.running, delta => {
      pending += delta;
      if (pending < 16) return;
      const steps = Math.floor(pending / 16);
      pending -= steps * 16;
      solve(steps * (state.mode === 'waves' ? 3 : 8));
      draw();
    });

    function drop() {
      state.scene = 'front';
      plant(state.x, state.y, state.mode === 'waves' ? 4 : 6);
      solve(state.mode === 'waves' ? (state.running ? 24 : 135) : 18);
      render();
    }

    function setPoint(x, y) {
      const dx = x - center;
      const dy = y - center;
      const factor = Math.min(56 / (Math.hypot(dx, dy) || 1), 1);
      state.x = center + dx * factor;
      state.y = center + dy * factor;
      cursor.style.left = `${state.x * 100 / (n - 1)}%`;
      cursor.style.top = `${state.y * 100 / (n - 1)}%`;
    }

    const direction = { ArrowLeft: [-7, 0], ArrowRight: [7, 0], ArrowUp: [0, -7], ArrowDown: [0, 7] };
    hit.addEventListener('keydown', event => {
      const offset = direction[event.key];
      if (!offset) return;
      event.preventDefault();
      setPoint(state.x + offset[0], state.y + offset[1]);
    });
    hit.addEventListener('click', event => {
      if (event.detail) {
        const box = hit.getBoundingClientRect();
        setPoint((event.clientX - box.left) / box.width * n, (event.clientY - box.top) / box.height * n);
      }
      drop();
    });
    byId('dish-cut').addEventListener('click', () => {
      cutFront();
      state.scene = 'curl';
      solve(state.running ? 18 : 345);
      render();
    });
    presets.forEach(button => button.addEventListener('click', () => {
      state.mode = button.dataset.preset;
      if (state.mode === 'waves') showSpirals();
      else seed(patterns[state.mode]);
      render();
    }));
    function step() {
      state.running = false;
      solve(state.mode === 'waves' ? 16 : 38);
      render();
      sync();
    }
    pause.addEventListener('click', () => {
      if (reduced.matches) return step();
      state.running = !state.running;
      render();
      sync();
    });
    byId('dish-step').addEventListener('click', step);
    byId('dish-reset').addEventListener('click', () => {
      setPoint(center, center);
      showSpirals();
      render();
    });
    reduced.addEventListener('change', () => {
      if (reduced.matches) state.running = false;
      render();
      sync();
    });
    showSpirals();
    return render;
  }


  const videos = [
    {
      id: 'sEVk_tp_3Xc', start: 92, kind: 'clock',
      title: say('Iodine clock', '碘钟反应'),
      source: pair('Royal Society of Chemistry', '英国皇家化学学会'),
      clue: say('Watch the clear beaker turn dark in one sudden step.', '留意透明液体怎样一下子变深。')
    },
    {
      id: 'tHJYA2yJQIA', start: 200, kind: 'osc',
      title: say('Briggs–Rauscher reaction', '布里格斯—劳舍尔反应'),
      source: pair('Royal Society of Chemistry', '英国皇家化学学会'),
      clue: say('Look for the same colors to return in the stirred beaker.', '看搅拌中的烧杯怎样反复出现同样的颜色。')
    },
    {
      id: 'jRQAndvF4sM', start: 7, kind: 'waves',
      title: say('Belousov–Zhabotinsky reaction', '别洛乌索夫—扎博廷斯基反应'),
      source: pair('Michael C. Rogers and Stephen Morris · University of Toronto', 'Michael C. Rogers 与 Stephen Morris · 多伦多大学'),
      clue: say('Follow the rings, then look for curls. The footage runs at 8× speed.', '先追着圆环看，再找卷起的螺旋。这段视频以 8 倍速播放。')
    }
  ];

  function setupFilms() {
    const grid = byId('film-grid');
    const stage = byId('film-stage');
    const host = byId('film-frame');
    const marker = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    const stamp = clip => pair(`Play from ${marker(clip.start)}`, `从 ${marker(clip.start)} 播放`);
    const external = say('Open on YouTube ↗', '在 YouTube 打开 ↗');
    let current = null;
    let lastButton = null;
    const direct = clip => `https://www.youtube.com/watch?v=${clip.id}&t=${clip.start}s`;
    const playerSrc = (clip, autoplay) => {
      return `https://www.youtube-nocookie.com/embed/${clip.id}?start=${clip.start}&autoplay=${Number(autoplay)}&hl=${Lab.lang === 'zh' ? 'zh-CN' : 'en'}`;
    };
    const cards = videos.map(clip => {
      const label = stamp(clip);
      readPairs.push(label);
      const art = clip.kind === 'waves'
        ? '<img src="oscillating-reactions/bz-waves.jpg" width="130" height="130" loading="lazy" alt="">'
        : `<span class="glass" data-color="${clip.kind === 'clock' ? 'blue' : 'amber'}"><span class="liquid"></span><i></i></span>`;
      const card = document.createElement('article');
      card.className = 'card film-card';
      card.innerHTML = `<button class="film-poster" type="button" data-kind="${clip.kind}" aria-controls="film-stage" aria-expanded="false">
        <span class="poster-art" aria-hidden="true">${art}</span><span class="play-mark"><span aria-hidden="true">▶</span> <span class="film-time"></span></span></button>
        <div class="film-copy"><h3></h3><p class="fine media-credit" data-noread></p><p></p><div class="film-actions">
        <a target="_blank" rel="noopener noreferrer"></a></div></div>`;
      grid.append(card);
      $('a', card).href = direct(clip);
      const button = $('button', card);
      button.addEventListener('click', () => {
        current = clip;
        lastButton = button;
        const iframe = document.createElement('iframe');
        iframe.src = playerSrc(clip, true);
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.allowFullscreen = true;
        host.replaceChildren(iframe);
        render();
        stage.showModal();
      });
      return { card, button, clip, label };
    });
    function render() {
      cards.forEach(({ card, button, clip, label }) => {
        const [source, clue] = $$('p', card);
        const link = $('a', card);
        write($('h3', card), clip.title);
        write(source, clip.source);
        write(clue, clip.clue);
        write($('.film-time', button), label);
        button.setAttribute('aria-label', `${T(clip.title)} · ${T(label)}`);
        button.setAttribute('aria-expanded', String(current === clip));
        write(link, external);
        link.setAttribute('aria-label', `${T(clip.title)} · ${T(external)}`);
      });
      if (current) {
        write(byId('film-title'), current.title);
        write(byId('film-caption'), current.clue);
        const iframe = $('iframe', host);
        iframe.title = T(current.title);
        byId('film-backup').href = direct(current);
      }
    }
    function close() {
      host.replaceChildren();
      current = null;
      render();
      lastButton?.focus();
    }
    byId('film-close').addEventListener('click', () => stage.close());
    stage.addEventListener('close', close);
    return render;
  }

  const question = (q, options, explain) => ({
    q: pair(...q), options: options.map(option => pair(...option)), answer: 0, explain: pair(...explain)
  });
  const questions = [
    question(['What is already happening while the iodine clock looks clear?', '碘钟还透明时，里面已经发生了什么？'], [
      ['Iodine is made and quickly used up.', '碘一边生成，一边被迅速消耗。'],
      ['The liquids are waiting to react.', '液体还在等着开始反应。'],
      ['The liquid is boiling.', '液体已经沸腾。'],
      ['The starch is making blue bubbles.', '淀粉正在产生蓝色气泡。']
    ], ['The remover uses up new iodine as soon as it forms.', '生成的碘立刻被消耗了。']),
    question(['Both beakers start with equal iodine remover. What if B makes iodine faster?', '两杯消耗碘的物质一样多。如果 B 杯生成碘更快，会怎样？'], [
      ['B turns blue first.', 'B 杯先变蓝。'], ['A turns blue first.', 'A 杯先变蓝。'],
      ['They always tie.', '两杯总是同时变蓝。'], ['Both stay clear forever.', '两杯一直透明。']
    ], ['New iodine uses up B’s remover sooner. The blue appears sooner, too.', 'B 杯先用完消耗碘的物质，所以更早变蓝。']),
    question(['Why can extra remover make the blue appear later?', '为什么多加一些消耗碘的物质，会让蓝色出现得更晚？'], [
      ['It takes longer to use up the remover.', '要花更长时间才能把它用完。'],
      ['It turns starch blue sooner.', '它让淀粉更早变蓝。'], ['It stops time.', '它让时间停下来。'],
      ['It adds blue dye.', '它给溶液加了蓝色染料。']
    ], ['The starch gives a dark color when iodine can build up.', '等碘能积累起来时，遇到淀粉才会显出深色。']),
    question(['Which observation shows a chemical oscillation?', '哪种观察结果表明发生了化学振荡？'], [
      ['Clear, amber, and blue-black keep returning.', '透明、琥珀色、蓝黑色反复出现。'],
      ['The liquid changes once and stays blue.', '液体变蓝一次，就一直是蓝色。'],
      ['The beaker is moved to another bench.', '烧杯被挪到另一张桌子上。'],
      ['A clear liquid is split into two cups.', '透明液体被分装到两个杯子里。']
    ], ['An oscillation repeats. The Briggs–Rauscher reaction goes through its color cycle several times.', '振荡是反复出现的变化。布里格斯—劳舍尔反应会循环变色多次。']),
    question(['How does the reserve Y help the feedback loop repeat?', '储备物质 Y 怎样让反馈循环继续？'], [
      ['X can grow again after Y refills.', 'Y 补回来后，X 又能增加。'],
      ['Y is gone forever after the first surge.', '第一次猛增后，Y 就永远消失了。'],
      ['X and Y never affect each other.', 'X 和 Y 从来不会互相影响。'],
      ['Y turns into a timer that rings.', 'Y 变成会响的计时器。']
    ], ['High X uses up Y. When X falls, Y builds up again.', 'X 多时会消耗 Y。X 减少后，Y 又积累起来。']),
    question(['Why can a color front move through still liquid?', '为什么液体静止时，变色波前仍能向外移动？'], [
      ['Diffusion lets one patch trigger the next.', '扩散使一个区域接着触发附近的反应。'],
      ['The whole liquid travels out of the dish.', '整皿液体都流出去了。'],
      ['The dish spins under the camera.', '培养皿在镜头下旋转。'],
      ['All patches change at the same instant.', '所有区域在同一瞬间变色。']
    ], ['A substance spreads to nearby spots. Those spots then react and change color.', '物质向附近扩散，附近的液体接着反应、变色。']),
    question(['Which feature looks more like a lasting Turing pattern?', '哪一种更像位置固定的图灵斑纹？'], [
      ['A row of spots that stays in place.', '留在原地的一排斑点。'],
      ['A single expanding ring racing outward.', '一个不断向外扩张的圆环。'],
      ['A whole beaker turning blue together.', '整杯液体同时变蓝。'],
      ['A drop splashing out of the dish.', '一滴液体溅出培养皿。']
    ], ['Some spots and stripes hold their position. A BZ wave travels across the dish.', '有些斑点和条纹会留在原处，BZ 波则会在培养皿里移动。']),
    question(['What happens to the iodine atoms when iodine becomes iodide?', '碘变成碘离子时，碘原子发生了什么？'], [
      ['The same iodine atoms are still present.', '原来的碘原子都还在。'],
      ['The iodine atoms disappear.', '碘原子消失了。'],
      ['The iodine atoms become oxygen atoms.', '碘原子变成了氧原子。'],
      ['New iodine atoms appear from the blue color.', '蓝色产生了新的碘原子。']
    ], ['A chemical reaction rearranges atoms. The number of iodine atoms stays the same.', '化学反应会改变原子的组合方式。碘原子的数目不变。'])
  ];

  function setupAtoms() {
    const visual = byId('atom-pair');
    const toggle = byId('atom-toggle');
    const count = byId('atom-count');
    const before = say('One iodine molecule · two iodine atoms', '一个碘分子 · 两颗碘原子');
    const after = say('Two iodide ions · two iodine atoms', '两个碘离子 · 两颗碘原子');
    const splitLabel = say('Turn into iodide ions', '变成碘离子');
    const joinLabel = say('Show the original molecule', '看看原来的碘分子');
    let split = false;
    function render() {
      visual.classList.toggle('split', split);
      for (const label of $$('span', visual)) label.textContent = split ? 'I⁻' : 'I';
      write(count, split ? after : before);
      write(toggle, split ? joinLabel : splitLabel);
    }
    toggle.addEventListener('click', () => { split = !split; render(); });
    return render;
  }


  function setupQuiz() {
    const quiz = byId('quiz');
    Lab.quiz(quiz, questions, { count: questions.length });
    const feedback = $('.feedback', quiz);
    const next = $('.qnext', quiz);
    const questionText = $('.qtext', quiz);
    questionText.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    feedback.classList.add('job');
    const success = say('✓ Correct. Here’s why.', '✓ 答对了。看看为什么。');
    const review = pair('Here’s the answer: ', '正确答案是：');
    const reviewAnswer = q => pair(review.en + q.options[q.answer].en, review.zh + q.options[q.answer].zh);
    const explain = (intro, q) => pair(`${intro.en} ${q.explain.en}`, `${intro.zh} ${q.explain.zh}`);
    function render() {
      const right = $('.opt.right', quiz);
      if (!right) return;
      const selected = questions.find(q => q.options[q.answer] && T(q.options[q.answer]) === right.textContent);
      if (!selected) return;
      const explanation = $('.explain', quiz);
      delete feedback.dataset.liveText;
      write(feedback, explain($('.opt.wrong', quiz) ? reviewAnswer(selected) : success, selected));
      explanation.hidden = true;
    }
    quiz.addEventListener('click', event => {
      if (event.target.closest('.opt')) {
        render();
        next.focus();
      } else if (event.target.closest('.qnext')) {
        delete feedback.dataset.liveText;
        questionText.focus();
      }
    });
    const quizButtons = [say('Next question ▶', '下一题 ▶'), say('Play again ↺', '再来一轮 ↺')];
    const quizPool = questions.flatMap(q => [q.q, ...q.options, q.explain,
      explain(success, q), explain(reviewAnswer(q), q)]).concat(quizButtons);
    for (let i = 0; i <= questions.length; i++) {
      if (i) quizPool.push(pair(`Question ${i} of ${questions.length}`, `第 ${i} 题 / 共 ${questions.length} 题`));
      quizPool.push(pair(`🎉 Finished! You got ${i} of ${questions.length} right.`, `🎉 完成！你答对了 ${i} / ${questions.length} 题。`));
    }
    if (Lab.collectAll) Lab.registerPool?.(rows(quizPool));
    return render;
  }

  const rows = pairs => pairs.flatMap(p => [[p.en, 'en'], [p.zh, 'zh']]);
  Lab.ready(() => {
    const renderers = [setupClock(), setupLoop(), setupDish(), setupFilms(), setupAtoms(), setupQuiz()];
    const theme = $('.lab-theme');
    const voice = $('.lab-voice');
    const themeLabel = say('Toggle dark mode', '切换深色模式');
    const voiceLabel = say('Read-aloud settings', '朗读设置');
    const footer = $('.lab-footer > p');
    // The preview catalog entry already supplies the enrichment label.
    if (footer?.children.length === 2) {
      footer.firstElementChild.remove();
      if (footer.lastChild.nodeType === Node.TEXT_NODE) footer.lastChild.remove();
    }

    // Include closed details, model steps, control labels, and all possible feedback.
    // Live measurements are rendered in place rather than enumerating every numeric value.
    if (Lab.readAll) Lab.readAll(() => {
      const staticText = $$('[data-zh],[data-zh-html],[data-alt-zh],[data-label-zh]', byId('reaction-lesson')).filter(el => !el.closest('[data-noread]')).map(el => {
        if (el.dataset.altZh) return pair(el.dataset.originalAlt, el.dataset.altZh);
        if (el.dataset.labelZh) return pair(el.dataset.originalLabel, el.dataset.labelZh);
        if (el.dataset.zhHtml) {
          const plain = html => { const node = document.createElement('div'); node.innerHTML = html; return node.textContent; };
          return pair(plain(el.dataset.enHtml || el.innerHTML), plain(el.dataset.zhHtml));
        }
        return pair(el.dataset.en || el.textContent, el.dataset.zh);
      });
      const invariant = ['I', 'I⁻', ...Array.from({ length: 25 }, (_, i) => String(i))].map(text => pair(text, text));
      const current = $$('[data-live-text]', byId('reaction-lesson')).filter(el => !el.closest('[data-noread]')).map(el => [el.dataset.liveText, Lab.lang]);
      return rows(staticText.concat(invariant, readPairs)).concat(current, Lab.blockTexts?.(byId('reaction-lesson')) || []);
    });

    const alt = $$('[data-alt-zh]');
    const labels = $$('[data-label-zh]');
    alt.forEach(el => { el.dataset.originalAlt = el.alt; });
    labels.forEach(el => { el.dataset.originalLabel = el.getAttribute('aria-label'); });
    function render() {
      alt.forEach(el => { el.alt = Lab.lang === 'zh' ? el.dataset.altZh : el.dataset.originalAlt; });
      labels.forEach(el => { el.setAttribute('aria-label', Lab.lang === 'zh' ? el.dataset.labelZh : el.dataset.originalLabel); });
      for (const [button, label] of [[theme, themeLabel], [voice, voiceLabel]]) {
        if (!button) continue;
        button.title = T(label);
        button.setAttribute('aria-label', T(label));
      }
      renderers.forEach(fn => fn());
      window.LabPinyin?.refresh();
    }
    Lab.onLang(render);
    document.documentElement.classList.remove('reaction-initializing');
  });
})();
