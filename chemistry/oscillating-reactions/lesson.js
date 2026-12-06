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

  function setupClock() {
    const maker = byId('maker');
    const remover = byId('remover');
    const guesses = $$('[data-guess]');
    const note = byId('clock-note');
    const challenge = byId('clock-challenge');
    const text = {
      ready: say('B has more iodine-making reactant per drop. Pick a winner to start the race.', 'B 杯里能生成碘的反应物更浓。选一杯，马上开赛。'),
      racing: say('Watch the bars shrink. Which beaker runs out first?', '看看两条进度条怎样缩短。哪杯先用完消耗碘的物质？'),
      level: say('Iodine maker', '生成碘的反应物'),
      baseline: say('baseline concentration', '基准浓度'),
      done: say('✦ Tie made! B used its larger reserve faster.', '✦ 打平了！B 杯的储备虽多，却用得更快。'),
      challenge: say('Can you tie while B still makes iodine faster?', '让 B 杯继续更快地生成碘，还能打平吗？'),
      advanced: say('Set the sliders. Then pick the winner or call a tie.', '调好滑块，再猜哪杯先变蓝，或是同时变蓝。'),
      again: say('Pick a beaker to race again, or try the tie challenge.', '选一杯再赛一次，或者试试打平挑战。')
    };
    const clockResult = {
      match: {
        a: say('You called it! A ran out first and turned blue.', '猜中了！A 杯先用完消耗碘的物质，所以先变蓝。'),
        b: say('You called it! B ran out first and turned blue.', '猜中了！B 杯先用完消耗碘的物质，所以先变蓝。'),
        tie: say('You called it! Both beakers ran out together.', '猜中了！两杯同时用完消耗碘的物质。')
      },
      miss: {
        a: say('Watch the bars. A ran out first, so it turned blue first.', '看进度条：A 杯先用完消耗碘的物质，所以先变蓝。'),
        b: say('Watch the bars. B ran out first, so it turned blue first.', '看进度条：B 杯先用完消耗碘的物质，所以先变蓝。'),
        tie: say('It’s a tie. Both beakers ran out at the same time.', '打平了！两杯同时用完消耗碘的物质。')
      }
    };
    const state = { time: 0, phase: 'ready', frame: 0, tuning: false, guess: '' };
    const a = { maker: 1, remover: 1 };
    const getB = () => ({ maker: Number(maker.value) / 100, remover: Number(remover.value) / 100 });
    const delay = cup => 6 * cup.remover / cup.maker;
    const timingText = (aTime, bTime) => pair(
      `A took ${number(aTime)} seconds. B took ${number(bTime)} seconds.`,
      `A 杯 ${number(aTime)} 秒，B 杯 ${number(bTime)} 秒。`
    );
    const levelText = amount => pair(`${text.level.en} · ${number(amount)}×`, `${text.level.zh} · ${number(amount)} 倍`);
    const multiplier = amount => pair(`${number(amount)}×`, `${number(amount)} 倍`);
    const readout = time => pair(`${number(time)} s`, `${number(time)} 秒`);
    const readoutValues = new Set(Array.from({ length: 25 }, (_, i) => i));
    for (let amount = .5; amount <= 2.5; amount += .25) {
      readPairs.push(levelText(amount), multiplier(amount));
    }
    for (let make = .5; make <= 2.5; make += .25) {
      for (let remove = .5; remove <= 2; remove += .25) {
        const bTime = delay({ maker: make, remover: remove });
        readPairs.push(timingText(delay(a), bTime));
        readoutValues.add(Math.max(delay(a), bTime));
      }
    }
    readPairs.push(...[...readoutValues].map(readout));
    for (let tick = 6; tick <= 24; tick++) readPairs.push(pair(String(tick), String(tick)));

    function drawChart(b) {
      const end = Math.max(12, 2 * Math.ceil(Math.max(delay(a), delay(b)) / 2));
      write(byId('axis-middle'), number(end / 2));
      write(byId('axis-end'), number(end));
      for (const [letter, cup] of [['a', a], ['b', b]]) {
        const untilBlue = delay(cup);
        const x = t => 300 * t / end;
        const y = v => 106 - 52 * v;
        const t = Math.min(state.time, untilBlue);
        const left = cup.remover * (1 - t / untilBlue);
        const ending = state.time > untilBlue ? ` H${x(state.time)}` : '';
        byId(`chart-${letter}`).setAttribute('d', `M0 ${y(cup.remover)} L${x(t)} ${y(left)}${ending}`);
        const mark = byId(`mark-${letter}`);
        mark.setAttribute('cx', x(untilBlue));
        mark.style.visibility = state.time >= untilBlue ? 'visible' : 'hidden';
      }
    }

    function paint() {
      const b = getB();
      for (const [letter, cup] of [['a', a], ['b', b]]) {
        const untilBlue = delay(cup);
        const blue = state.time >= untilBlue;
        byId(`glass-${letter}`).dataset.color = blue ? 'blue' : 'clear';
        write(byId(`clock-${letter}-state`), blue ? colors.blue : colors.clear);
        byId(`reserve-${letter}`).style.transform = `scaleX(${cup.remover / 2 * Math.max(0, 1 - state.time / untilBlue)})`;
      }
      write(byId('clock-time'), readout(state.phase === 'done' ? state.time : Math.floor(state.time)));
      if (state.phase === 'done') drawChart(b);
    }

    function render() {
      const racing = state.phase === 'racing';
      const done = state.phase === 'done';
      const b = getB();
      write(byId('clock-prompt'), racing ? text.racing : state.tuning ? text.advanced : done ? text.again : text.ready);
      for (const [letter, cup] of [['a', a], ['b', b]]) {
        write(byId(`clock-${letter}-level`), levelText(cup.maker));
      }
      for (const [input, amount] of [[maker, b.maker], [remover, b.remover]]) {
        const label = multiplier(amount);
        write(byId(`${input.id}-value`), label);
        input.setAttribute('aria-valuetext', `${T(label)} ${T(text.baseline)}`);
        input.disabled = racing;
      }
      byId('clock-tie').hidden = !state.tuning;
      pressed(guesses, button => button.dataset.guess === state.guess);
      guesses.forEach(button => button.setAttribute('aria-disabled', String(racing)));
      byId('clock-actions').hidden = state.phase === 'ready' && !state.tuning;
      byId('clock-options').hidden = !done || state.tuning;
      byId('clock-options').setAttribute('aria-expanded', String(state.tuning));
      byId('clock-tuning').hidden = !state.tuning;
      byId('clock-reveal').hidden = !done;
      note.hidden = !done;
      const timing = byId('clock-timing');
      timing.hidden = !done;
      if (done) {
        const aTime = delay(a);
        const bTime = delay(b);
        const winner = Math.abs(aTime - bTime) < 1e-6 ? 'tie' : aTime < bTime ? 'a' : 'b';
        const tieWon = state.tuning && winner === 'tie' && b.maker > 1;
        write(note, tieWon ? text.done : clockResult[state.guess === winner ? 'match' : 'miss'][winner]);
        write(timing, timingText(aTime, bTime));
      }
      write(challenge, text.challenge);
      paint();
    }

    function resetTrial() {
      cancelAnimationFrame(state.frame);
      state.time = 0;
      state.phase = 'ready';
      state.guess = '';
      render();
    }

    function race(guess) {
      if (state.phase === 'racing') return;
      state.time = 0;
      state.guess = guess;
      state.phase = 'racing';
      const end = Math.max(delay(a), delay(getB()));
      const finish = () => {
        state.time = end;
        state.phase = 'done';
        render();
      };
      if (reduced.matches) { finish(); return; }
      render();
      const start = performance.now();
      const duration = Math.min(6000, end * 400);
      const animate = now => {
        state.time = Math.min(end, end * (now - start) / duration);
        if (state.time >= end || reduced.matches) { finish(); return; }
        paint();
        state.frame = requestAnimationFrame(animate);
      };
      state.frame = requestAnimationFrame(animate);
    }

    guesses.forEach(button => button.addEventListener('click', () => race(button.dataset.guess)));
    for (const input of [maker, remover]) input.addEventListener('input', resetTrial);
    byId('clock-reset').addEventListener('click', () => {
      maker.value = '200';
      remover.value = '100';
      state.tuning = false;
      resetTrial();
      guesses[0].focus();
    });
    byId('clock-options').addEventListener('click', () => {
      state.tuning = true;
      resetTrial();
      maker.focus();
    });
    return render;
  }

  // Two-substance Brusselator with a constant feed. Integrate to its repeating orbit,
  // then take one full period between successive upward crossings of the same level.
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
    const note = byId('loop-note');
    const text = {
      play: say('Play', '播放'),
      pause: say('Pause', '暂停'),
      right: say('You called it! The liquid turns clear again.', '猜中了！液体又变透明了。'),
      surprise: say('Blue fades to clear. Watch for blue to come back.', '蓝色褪去后变回透明。看看蓝色会不会回来。'),
      watch: say('Watch what happens to the blue.', '留意蓝色接下来会怎样。'),
      repeat: say('✦ Blue came back! A repeating change is called an oscillation.', '✦ 蓝色回来了！这种来回反复的变化叫振荡。')
    };
    const state = { index: 0, running: false, guess: '', sawClear: false, repeated: false, more: false, frame: 0, remaining: 0 };
    const firstClear = cycle.findIndex(([x]) => x < .84);
    const firstAmber = cycle.findIndex(([x], i) => i > firstClear && x >= .84);
    const nextBlue = cycle.findIndex(([x], i) => i > firstAmber && x >= 1.9);
    const meterText = amount => number(Math.round(amount * 10) / 10);
    const levels = new Set(cycle.flatMap(sample => sample.map(meterText)));
    readPairs.push(...[...levels].map(value => pair(value, value)));
    // Use the three observed Briggs–Rauscher colors to mark phases of this model's orbit.
    const colorAt = i => i < firstClear || i >= nextBlue ? 'blue' : i < firstAmber ? 'clear' : 'amber';

    function paint() {
      const [x, y] = cycle[state.index];
      const color = colorAt(state.index);
      byId('loop-glass').dataset.color = color;
      write(byId('loop-color'), colors[color]);
      byId('meter-x').style.transform = `scaleX(${Math.min(x / 6, 1)})`;
      byId('meter-y').style.transform = `scaleX(${Math.min(y / 6, 1)})`;
      write(byId('level-x'), meterText(x));
      write(byId('level-y'), meterText(y));
      if (state.guess && color === 'clear' && !state.sawClear) {
        state.sawClear = true;
        render();
      } else if (state.sawClear && color === 'blue' && !state.repeated) {
        state.repeated = true;
        render();
      }
    }

    function render() {
      const started = Boolean(state.guess);
      byId('loop-guesses').hidden = started;
      byId('loop-prompt').hidden = started;
      byId('loop-actions').hidden = !started;
      byId('loop-more').hidden = !state.sawClear;
      byId('loop-more').setAttribute('aria-expanded', String(state.more));
      byId('loop-pulse').hidden = byId('loop-reveal').hidden = !state.more;
      note.hidden = !started;
      play.hidden = reduced.matches;
      write(play, state.running ? text.pause : text.play);
      write(note, state.repeated ? text.repeat : state.sawClear ? (state.guess === 'cycle' ? text.right : text.surprise) : text.watch);
      paint();
    }

    function pause() {
      cancelAnimationFrame(state.frame);
      state.running = false;
      write(play, text.play);
    }

    function run() {
      if (reduced.matches) return;
      state.running = true;
      state.remaining = 2 * cycle.length;
      let previous = performance.now();
      let pending = 0;
      write(play, text.pause);
      const animate = now => {
        pending += (now - previous) * cycle.length / 5600;
        previous = now;
        const advance = Math.min(Math.floor(pending), state.remaining, Math.ceil(cycle.length / 30));
        if (advance > 0) {
          pending -= advance;
          state.index = (state.index + advance) % cycle.length;
          state.remaining -= advance;
          paint();
        }
        if (state.remaining && !reduced.matches) state.frame = requestAnimationFrame(animate);
        else pause();
      };
      state.frame = requestAnimationFrame(animate);
    }

    $$('#loop-guesses button').forEach(button => button.addEventListener('click', () => {
      state.guess = button.dataset.loopGuess;
      if (reduced.matches) state.index = firstClear;
      render();
      if (!reduced.matches) run();
      (reduced.matches ? byId('loop-step') : play).focus();
    }));
    play.addEventListener('click', () => state.running ? pause() : run());
    byId('loop-step').addEventListener('click', () => {
      pause();
      state.index = { blue: firstClear, clear: firstAmber, amber: nextBlue }[colorAt(state.index)];
      paint();
    });
    byId('loop-more').addEventListener('click', () => {
      state.more = !state.more;
      render();
    });
    byId('loop-reset').addEventListener('click', () => {
      pause();
      state.index = 0;
      state.guess = '';
      state.sawClear = state.repeated = state.more = false;
      render();
      $('#loop-guesses button').focus();
    });
    reduced.addEventListener('change', () => { if (reduced.matches) pause(); render(); });
    return render;
  }

  const dishSize = 128;
  const center = (dishSize - 1) / 2;
  const wavePalette = [[24, 15, 43], [88, 41, 106], [217, 106, 152], [255, 219, 158]];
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
      byId('dish-predict').hidden = byId('dish-guesses').hidden = true;
      byId('dish-action').hidden = byId('dish-keys').hidden = true;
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
    const guesses = $$('[data-dish-guess]');
    const curlGuesses = $$('[data-curl]');
    const caption = byId('dish-caption');
    const pause = byId('dish-pause');
    const note = byId('dish-note');
    const text = {
      waves: say('BZ waves', 'BZ 波纹'),
      play: say('Resume', '继续'),
      pause: say('Pause', '暂停'),
      ready: say('Place a drop and see what grows.', '滴入一滴，看看会出现什么。'),
      front: say('Watch the bright front move away from the drop.', '留意亮色波前怎样从落点向外移动。'),
      curl: say('Watch the free end of the wave curl as it travels.', '留意波前的断端怎样一边移动、一边卷起来。'),
      grow: say('Watch the edges of the pattern after you add a drop.', '滴入一滴后，看看花纹的边缘怎样变化。'),
      normal: say('A ring grows as each nearby patch reacts in turn.', '周围的液体接连起反应，波纹就一圈圈向外扩展。'),
      right: say('You predicted it! The change travels outward in a ring.', '猜中了！变化沿着一圈波纹向外传开。'),
      surprise: say('The center changes first. Then its neighbors light up.', '中心先变色，紧接着周围也亮了起来。'),
      curled: say('You called it! The free ends curl inward.', '猜中了！波纹的断端会向内卷。'),
      cut: say('Look at the gap. The free ends bend into curls.', '看看缺口。波纹的断端会慢慢卷起来。'),
      drop: say('Drop added. Watch where the pattern changes.', '已滴入一滴。看看花纹从哪里开始变化。'),
    };
    const state = {
      mode: 'waves', guess: '', curl: '', touched: false, running: false,
      added: false, paused: false, frame: 0, visible: false,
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
      byId('dish-cursor').style.left = `${state.x * 100 / (n - 1)}%`;
      byId('dish-cursor').style.top = `${state.y * 100 / (n - 1)}%`;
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

    function render() {
      const model = patterns[state.mode];
      write(byId('dish-mode'), model ? model.title : text.waves);
      byId('dish-mode').hidden = !state.touched;
      write(caption, model ? text.grow : state.curl ? text.curl : state.touched ? text.front : text.ready);
      write(pause, state.running ? text.pause : text.play);
      pressed(guesses, b => b.dataset.dishGuess === state.guess);
      pressed(curlGuesses, b => b.dataset.curl === state.curl);
      pressed(presets, b => b.dataset.preset === state.mode);
      byId('dish-actions').hidden = !state.touched;
      pause.hidden = reduced.matches;
      byId('dish-step').hidden = state.running;
      byId('dish-more').hidden = !state.touched;
      byId('dish-guesses').hidden = byId('dish-predict').hidden = state.touched;
      byId('wave-tools').hidden = !state.touched || Boolean(model);
      byId('dish-reveal').hidden = !state.touched;
      byId('wave-note').hidden = Boolean(model);
      byId('turing-note').hidden = byId('nature').hidden = !model;
      note.hidden = !state.touched;
      const observation = model ? (state.added ? text.drop : model.note) : state.curl ? (state.curl === 'curl' ? text.curled : text.cut)
        : state.guess === 'spread' ? text.right : state.guess === 'stay' ? text.surprise : text.normal;
      write(note, observation);
      draw();
    }

    function stopFrame() {
      cancelAnimationFrame(state.frame);
      state.frame = 0;
    }

    function stream(now) {
      state.frame = 0;
      if (!state.running || !state.visible || document.hidden || reduced.matches) return;
      if (now - state.lastTick > 15) {
        state.lastTick = now;
        solve(state.mode === 'waves' ? 3 : 8);
        draw();
      }
      state.frame = requestAnimationFrame(stream);
    }

    function resumeFrame() {
      if (!state.frame && state.visible && !document.hidden && state.running && !reduced.matches) {
        state.lastTick = 0;
        state.frame = requestAnimationFrame(stream);
      }
    }

    function run() {
      state.running = !reduced.matches && !state.paused;
      render();
      resumeFrame();
    }

    function drop() {
      state.touched = state.added = true;
      state.curl = '';
      hit.dataset.used = '';
      plant(state.x, state.y, state.mode === 'waves' ? 4 : 6);
      solve(state.mode === 'waves' ? (reduced.matches || state.paused ? 165 : 36) : 18);
      run();
    }

    function setPoint(x, y) {
      const dx = x - center;
      const dy = y - center;
      const factor = Math.min(1, 56 / (Math.hypot(dx, dy) || 1));
      state.x = center + dx * factor;
      state.y = center + dy * factor;
    }

    const direction = { ArrowLeft: [-7, 0], ArrowRight: [7, 0], ArrowUp: [0, -7], ArrowDown: [0, 7] };
    hit.addEventListener('keydown', event => {
      const offset = direction[event.key];
      if (!offset) return;
      event.preventDefault();
      setPoint(state.x + offset[0], state.y + offset[1]);
      draw();
    });
    hit.addEventListener('click', event => {
      if (event.detail) {
        const box = hit.getBoundingClientRect();
        setPoint((event.clientX - box.left) / box.width * n, (event.clientY - box.top) / box.height * n);
      }
      drop();
    });
    guesses.forEach(button => button.addEventListener('click', () => {
      state.guess = button.dataset.dishGuess;
      setPoint(center, center);
      drop();
      hit.focus();
    }));
    curlGuesses.forEach(button => button.addEventListener('click', () => {
      state.curl = button.dataset.curl;
      seed(null);
      plant(center, center, 4);
      solve(150);
      // Clear a wedge of the front and leave that patch briefly unable to react.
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
      solve(reduced.matches || state.paused ? 345 : 18);
      run();
    }));
    presets.forEach(button => button.addEventListener('click', () => {
      state.mode = button.dataset.preset;
      state.curl = '';
      state.added = false;
      seed(patterns[state.mode]);
      if (state.mode === 'waves') {
        plant(center, center, 4);
        solve(reduced.matches || state.paused ? 165 : 36);
      }
      run();
    }));
    pause.addEventListener('click', () => {
      state.paused = state.running;
      if (state.paused) stopFrame();
      run();
    });
    byId('dish-step').addEventListener('click', () => {
      solve(state.mode === 'waves' ? 14 : 38);
      draw();
    });
    byId('dish-reset').addEventListener('click', () => {
      stopFrame();
      state.running = state.touched = state.added = state.paused = false;
      state.mode = 'waves';
      state.guess = state.curl = '';
      byId('dish-more').open = false;
      state.x = state.y = center;
      delete hit.dataset.used;
      seed(null);
      render();
      hit.focus();
    });
    const observer = new IntersectionObserver(([entry]) => {
      state.visible = entry.isIntersecting;
      if (state.visible) resumeFrame();
      else stopFrame();
    });
    observer.observe(hit);
    document.addEventListener('visibilitychange', () => document.hidden ? stopFrame() : resumeFrame());
    reduced.addEventListener('change', () => {
      if (reduced.matches) stopFrame();
      if (state.touched) run();
      else render();
    });
    return render;
  }

  const videos = [
    {
      id: 'sEVk_tp_3Xc', start: 92, kind: 'clock',
      title: say('Iodine clock', '碘钟反应'),
      source: say('Royal Society of Chemistry', '英国皇家化学学会'),
      clue: say('Watch the clear beaker turn dark in one sudden step.', '留意透明液体怎样一下子变深。')
    },
    {
      id: 'tHJYA2yJQIA', start: 200, kind: 'osc',
      title: say('Briggs–Rauscher reaction', '布里格斯—劳舍尔反应'),
      source: say('Royal Society of Chemistry', '英国皇家化学学会'),
      clue: say('Look for the same colors to return in the stirred beaker.', '看搅拌中的烧杯怎样反复出现同样的颜色。')
    },
    {
      id: 'jRQAndvF4sM', start: 7, kind: 'waves',
      title: say('Belousov–Zhabotinsky reaction', '别洛乌索夫—扎博廷斯基反应'),
      source: say('Michael C. Rogers and Stephen Morris · University of Toronto', 'Michael C. Rogers 与 Stephen Morris · 多伦多大学'),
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
    let playerLanguage;
    const direct = clip => `https://www.youtube.com/watch?v=${clip.id}&t=${clip.start}s`;
    const playerSrc = (clip, autoplay) => {
      playerLanguage = Lab.lang;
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
        <div class="film-copy"><h3></h3><p class="fine"></p><p></p><div class="film-actions">
        <a target="_blank" rel="noopener noreferrer"></a></div></div>`;
      grid.append(card);
      $('a', card).href = direct(clip);
      const button = $('button', card);
      button.addEventListener('click', () => {
        current = clip;
        lastButton = button;
        stage.hidden = false;
        const iframe = document.createElement('iframe');
        iframe.src = playerSrc(clip, true);
        iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin';
        iframe.allowFullscreen = true;
        host.replaceChildren(iframe);
        render();
        byId('film-close').focus();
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
        if (playerLanguage !== Lab.lang) iframe.src = playerSrc(current, false);
        byId('film-backup').href = direct(current);
      }
    }
    function close() {
      stage.hidden = true;
      host.replaceChildren();
      current = null;
      render();
      lastButton?.focus();
    }
    byId('film-close').addEventListener('click', close);
    stage.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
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
    const note = byId('atom-result');
    const guesses = $$('[data-atom]');
    const reset = byId('atom-reset');
    const before = say('One iodine molecule', '一个碘分子');
    const after = say('Two iodide ions', '两个碘离子');
    const right = say('✦ You counted two! The same atoms are now in separate ions.', '✦ 数对了！还是那两颗碘原子，现在分在两个离子里。');
    const miss = say('Count the circles again. Both iodine atoms are still here.', '再数数这两个圆，两颗碘原子都还在。');
    let guess = '';
    function render() {
      const split = Boolean(guess);
      visual.classList.toggle('split', split);
      for (const label of $$('span', visual)) label.textContent = split ? 'I⁻' : 'I';
      write(byId('atom-count'), split ? after : before);
      write(note, guess === 'two' ? right : miss);
      note.hidden = byId('atom-why').hidden = reset.hidden = !split;
      pressed(guesses, button => button.dataset.atom === guess);
    }
    guesses.forEach(button => button.addEventListener('click', () => { guess = button.dataset.atom; render(); }));
    reset.addEventListener('click', () => { guess = ''; render(); guesses[0].focus(); });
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
      const staticText = $$('[data-zh],[data-zh-html],[data-alt-zh],[data-label-zh]', byId('reaction-lesson')).map(el => {
        if (el.dataset.altZh) return pair(el.dataset.originalAlt, el.dataset.altZh);
        if (el.dataset.labelZh) return pair(el.dataset.originalLabel, el.dataset.labelZh);
        if (el.dataset.zhHtml) {
          const plain = html => { const node = document.createElement('div'); node.innerHTML = html; return node.textContent; };
          return pair(plain(el.dataset.enHtml || el.innerHTML), plain(el.dataset.zhHtml));
        }
        return pair(el.dataset.en || el.textContent, el.dataset.zh);
      });
      const invariant = ['CC BY 4.0', 'CC BY-SA 3.0', 'CC BY-SA 2.0', '0', '1', '2', 'I', 'I⁻'].map(text => pair(text, text));
      const current = $$('[data-live-text]', byId('reaction-lesson')).map(el => [el.dataset.liveText, Lab.lang]);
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
    }
    Lab.onLang(render);
  });
})();
