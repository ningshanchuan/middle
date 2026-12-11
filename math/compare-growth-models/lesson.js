(() => {
  'use strict';

  const bilingual = (en, zh) => ({ en, zh });
  const t = Lab.L;
  const get = id => document.getElementById(id);
  const all = selector => [...document.querySelectorAll(selector)];
  const lastRound = 12;
  const initialFit = 4;
  const observations = [17, 19, 26, 29, 36, 43, 50, 55, 65, 73, 82, 89, 101];
  const models = [
    {
      name: bilingual('Linear', '线性'),
      key: 'l',
      defaults: { start: 16, rate: 5 },
      rateLabel: bilingual('Add each round', '每轮增加多少'),
      rateRange: [2, 8, .25],
      predict: ({ start, rate }, round) => start + rate * round,
      formula: ({ start, rate }) => `y = ${start} + ${rate}t`
    },
    {
      name: bilingual('Quadratic', '二次'),
      key: 'q',
      defaults: { start: 16, rate: 4, bend: .25 },
      rateLabel: bilingual('Coefficient of t', '一次项系数'),
      rateRange: [2, 6, .25],
      predict: ({ start, rate, bend }, round) => start + rate * round + bend * round ** 2,
      formula: ({ start, rate, bend }) => `y = ${start} + ${rate}t + ${bend}t²`
    },
    {
      name: bilingual('Exponential', '指数'),
      key: 'e',
      defaults: { start: 16, rate: 1.23 },
      rateLabel: bilingual('Multiply each round', '每轮乘多少倍'),
      rateRange: [1.15, 1.27, .01],
      predict: ({ start, rate }, round) => start * rate ** round,
      formula: ({ start, rate }) => `y = ${start} × ${rate}ᵗ`
    }
  ];
  const words = {
    pause: bilingual('Pause sweep', '暂停动画'),
    resume: bilingual('Resume sweep', '继续动画'),
    replay: bilingual('Replay sweep', '重播动画'),
    pauseTiles: bilingual('Pause tiles', '暂停铺砖'),
    playTiles: bilingual('Play tiles', '播放铺砖'),
    resumeTiles: bilingual('Resume tiles', '继续铺砖'),
    replayTiles: bilingual('Replay tiles', '重播铺砖'),
    round: bilingual('Round', '轮次'),
    hidden: bilingual('Hidden', '已隐藏'),
    fit: bilingual('Fit point', '拟合点'),
    test: bilingual('Test point', '检验点'),
    reveal: bilingual('Reveal later points', '揭开后续观测'),
    hide: bilingual('Hide later points', '隐藏后续观测'),
    showReading: bilingual('Reveal the reading', '揭开观测值'),
    hideReading: bilingual('Cover the reading', '盖住观测值'),
    blocked: bilingual('This reading is held back. Reveal the later points to see its residual.', '这条观测留作检验。揭开后续观测，就能看到残差。'),
    exact: bilingual('The curve meets the dot at this round.', '这一轮，曲线正好经过观测点。'),
    low: bilingual('The dot is above the curve. The prediction is too low.', '观测点在曲线上方，模型估低了。'),
    high: bilingual('The dot is below the curve. The prediction is too high.', '观测点在曲线下方，模型估高了。'),
    forecastOnly: bilingual('Uncover the reading to mark the same observed area on all three bars.', '揭开观测值，三根条形上会标出同一个观测面积。'),
    forecastRevealed: bilingual(
      'The vertical tick marks the reading. Each equation shows a residual. The quadratic comes closest at all three test rounds.',
      '竖线标出观测值，每个算式算出残差。这三轮中，二次模型都最接近观测值。'
    ),
    readObserved: bilingual('Observed area', '观测面积'),
    readPredicted: bilingual('Predicted area', '预测面积'),
    readResidual: bilingual('Residual', '残差')
  };

  const nist = [
    {
      file: 'nist-quadratic.gif',
      limit: 5,
      pixelsPerUnit: 36,
      // Vertical dot positions digitized from the source figures. Both have zero at pixel 193.
      dots: [50, 85, 115, 143, 162, 187, 204, 221, 233, 244, 255, 256, 263, 264, 266, 261, 262, 258, 250, 247, 238, 232, 225, 214, 205, 196, 186, 178, 169, 158, 148, 139, 136, 129, 124, 119, 117, 115, 120, 124, 130, 138, 146, 159, 177, 196, 218, 243, 274, 308, 347],
      note: bilingual(
        'NIST used simulated temperature sensor readings. The quadratic residuals trace a wave. The model misses some of the shape.',
        '美国国家标准与技术研究院使用了模拟传感器数据。二次模型的残差呈波浪形，说明曲线没能贴合某些变化。'
      )
    },
    {
      file: 'nist-local-fit.gif',
      limit: .1,
      pixelsPerUnit: 1650,
      dots: [119, 220, 254, 305, 88, 243, 184, 205, 180, 162, 310, 98, 228, 188, 243, 81, 240, 232, 126, 238, 147, 199, 259, 172, 159, 186, 160, 230, 284, 178, 133, 97, 259, 234, 244, 161, 174, 92, 216, 237, 236, 250, 122, 141, 235, 181, 152, 96, 126, 183, 276],
      note: bilingual(
        'A local fit uses nearby data to shape each part of the curve. Its residuals cluster around zero without a clear wave.',
        '局部拟合用附近的数据决定每一小段曲线的形状。残差散布在零线周围，波浪不明显了。'
      )
    }
  ];

  function question(en, zh, answer, options, explanation) {
    return { q: bilingual(en, zh), options: options.map(pair => bilingual(...pair)), answer, explain: bilingual(...explanation) };
  }

  const quiz = [
    question('A path gains 5 square tiles each round. Which model follows this rule?', '一条小路每轮增加 5 块砖的面积。哪种模型符合这个规律？', 0,
      [['Linear', '线性模型'], ['Quadratic', '二次模型'], ['Exponential', '指数模型']],
      ['A constant addition over equal steps gives a linear model.', '轮次每增加一步，面积都增加同一个数，所以是线性增长。']),
    question('At equal steps the values are 2, 5, 10, 17. What is the second difference?', '等步长下，数值依次为 2、5、10、17。二阶差分是多少？', 1,
      [['3', '3'], ['2', '2'], ['5', '5']],
      ['The first differences are 3, 5, and 7. The differences between those are both 2.', '一阶差分依次是 3、5、7。再用后一项减前一项，两次都得到 2。']),
    question('An amount goes 8 → 12 → 18 → 27. Which rule stays the same?', '一个量依次变为 8 → 12 → 18 → 27。哪条规律始终成立？', 2,
      [['Add 4', '加 4'], ['Add 6', '加 6'], ['Multiply by 1.5', '乘 1.5']],
      ['Each term divided by the preceding term is 1.5. This is exponential growth.', '每一项除以前一项都得 1.5，所以这是指数增长。']),
    question('The area is 55. The model predicted 56.25. What is the residual?', '观测面积为 55，模型预测为 56.25。残差是多少？', 1,
      [['+1.25', '+1.25'], ['−1.25', '−1.25'], ['0', '0']],
      ['Subtract the prediction from the observation. 55 − 56.25 = −1.25. The model predicted too high.', '用观测值减预测值，得到 55 − 56.25 = −1.25。模型估高了。']),
    question('A model’s last four residuals are +5, +9, +14, +20. What does this show?', '模型最后四个残差是 +5、+9、+14、+20。这说明了什么？', 0,
      [['It predicts too low, by more each round.', '模型估低了，偏差越来越大。'], ['It predicts too high each round.', '模型每轮都估高了。'], ['It matches all four readings.', '模型与四个观测值完全吻合。']],
      ['A positive residual means the observation is higher than the prediction. These gaps are growing.', '正残差表示观测值高于预测值。这里的差距还在增大。']),
    question('You tune curves on rounds 0–4. How can you compare their forecasts fairly?', '你用第 0 到第 4 轮的数据调整曲线。怎样公平地比较预测效果？', 2,
      [['Test each curve at a different round.', '每条曲线用不同的轮次检验。'], ['Test on rounds 0–4 only.', '只用第 0 到第 4 轮检验。'], ['Test every curve on the same held-back readings.', '用同一组留出的观测值检验所有曲线。']],
      ['Use the same fresh readings for every model. Keep them out of the tuning step.', '每个模型都用同一组新观测值检验。调整模型时先留出这些点。']),
    question('A curve fits rounds 0–4 closely. You use it to forecast round 20. What is that called?', '一条曲线贴近第 0 到第 4 轮的数据。用它预测第 20 轮，属于什么操作？', 1,
      [['Reading a residual', '读出残差'], ['Extrapolating', '外推'], ['Finding a second difference', '求二阶差分']],
      ['Round 20 lies beyond the fit range. The rule might change before then.', '第 20 轮超出了拟合范围。到那时，增长规律可能已经变了。']),
    question('A square gets half a tile wider each round. Which model has a reason to fit its area?', '一个正方形的边长每轮增加半个砖宽。哪种模型能解释它的面积变化？', 2,
      [['Exponential, because any rising curve is exponential.', '指数模型，因为曲线上升就是指数增长。'], ['Linear, because the area adds a fixed amount.', '线性模型，因为面积每轮增加固定值。'], ['Quadratic, because area is the square of the side length.', '二次模型，因为面积是边长的平方。']],
      ['The side length grows by a fixed amount. Squaring that linear length makes the area quadratic.', '边长每轮增加固定值。把这个线性变化的边长平方，就得到二次函数。'])
  ];

  const defaults = () => models.map(model => ({ ...model.defaults }));
  const state = { values: defaults(), active: 1, fit: initialFit, inspect: 3, revealed: false, tiles: 2, worked: 12, workedOpen: false, nist: 0 };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const sweep = { progress: motion.matches ? 1 : 0, running: !motion.matches, frame: 0, lastTime: null };
  const tilePlayback = { timer: null, explored: false };
  const modelButtons = all('[data-model]');
  const workedButtons = all('[data-round]');
  const forecastRows = all('.forecast-row');
  const nistButtons = all('[data-nist]');
  const chart = get('curve-chart');
  const chartContext = chart.getContext('2d');
  const residualChart = get('residual-chart');
  const residualContext = residualChart.getContext('2d');
  const nistChart = get('nist-chart');
  const nistContext = nistChart.getContext('2d');
  const grip = get('boundary-grip');
  const predicted = (index, round) => models[index].predict(state.values[index], round);
  const seen = round => round <= state.fit || state.revealed;
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
  const format = number => String(Number(number.toFixed(2))).replace('-', '−');
  const signed = number => Number(number.toFixed(2)) > 0 ? '+' + format(number) : format(number);
  const residualText = number => number !== 0 && format(number) === '0' ? (number > 0 ? '+<0.01' : '−<0.01') : signed(number);
  const roundTitle = round => bilingual(`Round ${round}`, `第 ${round} 轮`);
  const inspectTitle = (model, round) => bilingual(`${model.name.en} · Round ${round}`, `${model.name.zh}模型 · 第 ${round} 轮`);
  const put = (id, value) => { get(id).textContent = value; };
  const pressed = (button, value) => button.setAttribute('aria-pressed', String(value));
  const modelName = model => `<span class="model-${model.key}"><i class="stroke" aria-hidden="true"></i>${t(model.name)}</span>`;

  let plot;
  let palette;
  let residualScale = 5;
  const patterns = [[], [9, 5], [2, 6]];
  const extensions = [[14, 6], [8, 5, 2, 5], [2, 8]];

  function readPalette() {
    const css = getComputedStyle(document.body);
    const color = name => css.getPropertyValue(name).trim();
    palette = {
      screen: color('--screen'),
      label: color('--screen-muted'),
      dot: color('--screen-text'),
      screenCurves: models.map(model => color('--screen-' + model.key)),
      curves: ['--linear', '--quadratic', '--exponential'].map(color),
      muted: color('--growth-muted'),
      line: color('--growth-line'),
      card: color('--panel')
    };
  }

  function fitCanvas(canvas, context) {
    const bounds = canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return null;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const width = Math.round(bounds.width * dpr);
    const height = Math.round(bounds.height * dpr);
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.clearRect(0, 0, bounds.width, bounds.height);
    context.font = '500 14px "DM Sans", "Microsoft YaHei", sans-serif';
    context.lineCap = 'round';
    context.lineJoin = 'round';
    return { width: bounds.width, height: bounds.height };
  }

  function line(context, x1, y1, x2, y2, color, width = 1) {
    context.strokeStyle = color;
    context.lineWidth = width;
    context.beginPath();
    context.moveTo(x1, y1);
    context.lineTo(x2, y2);
    context.stroke();
  }

  function dot(context, x, y, radius, color, fill = true, shape = -1) {
    context.beginPath();
    if (shape === -1) context.arc(x, y, radius, 0, Math.PI * 2);
    if (shape === 0) context.rect(x - radius, y - radius, 2 * radius, 2 * radius);
    if (shape > 0) {
      context.moveTo(x, y - radius * 1.3);
      context.lineTo(x + radius * 1.15, shape === 1 ? y : y + radius);
      if (shape === 1) context.lineTo(x, y + radius * 1.3);
      context.lineTo(x - radius * 1.15, shape === 1 ? y : y + radius);
      context.closePath();
    }
    context.fillStyle = fill ? color : palette.screen;
    context.fill();
    if (!fill) {
      context.strokeStyle = color;
      context.lineWidth = 1.7;
      context.stroke();
    }
  }

  function graphGrid(context, geometry, ceiling, step) {
    const { width, right, top, bottom, split, x, y } = geometry;
    context.fillStyle = '#c4a6ff0e';
    context.fillRect(split, top, right - split, bottom - top);
    context.save();
    context.beginPath();
    context.rect(split, top, right - split, bottom - top);
    context.clip();
    context.strokeStyle = '#c4a6ff14';
    context.lineWidth = 1;
    context.beginPath();
    for (let dx = split - (bottom - top); dx <= right; dx += 17) {
      context.moveTo(dx, bottom);
      context.lineTo(dx + (bottom - top), top);
    }
    context.stroke();
    context.restore();
    context.fillStyle = palette.label;
    context.textAlign = 'right';
    context.textBaseline = 'middle';
    for (let tick = 0; tick <= ceiling; tick += step) {
      line(context, x(0), y(tick), right, y(tick), '#ceccfc26');
      context.fillText(String(tick), x(0) - 8, y(tick));
    }
    context.textAlign = 'center';
    context.textBaseline = 'top';
    const interval = width < 500 ? 2 : 1;
    for (let round = 0; round <= lastRound; round += interval) {
      line(context, x(round), top, x(round), bottom, '#ceccfc20');
      context.fillText(String(round), x(round), bottom + 9);
    }
    context.fillText(t(words.round), (x(0) + right) / 2, bottom + 31);
    context.setLineDash([4, 5]);
    line(context, split, top, split, bottom, '#cbb8f3b5', 1.2);
    context.setLineDash([]);
    line(context, x(state.inspect), top, x(state.inspect), bottom, '#f7f2ff87');
  }

  function drawCurve(context, index, from, to, dash, alpha) {
    if (to <= from) return;
    context.save();
    context.globalAlpha = alpha;
    context.strokeStyle = palette.screenCurves[index];
    context.lineWidth = index === state.active ? 3 : 2.35;
    context.setLineDash(dash);
    context.beginPath();
    context.moveTo(plot.x(from), plot.y(predicted(index, from)));
    for (let round = from + .25; round < to; round += .25) {
      context.lineTo(plot.x(round), plot.y(predicted(index, round)));
    }
    context.lineTo(plot.x(to), plot.y(predicted(index, to)));
    context.stroke();
    context.restore();
  }

  function drawTerminalLabels(context) {
    const terminals = models.map((_, index) => {
      const value = predicted(index, lastRound);
      return { index, value, y: plot.y(value) };
    }).sort((a, b) => a.y - b.y);
    const spacing = 18;
    let nextY = plot.bottom + 4;
    for (const terminal of terminals.slice().reverse()) {
      terminal.labelY = Math.min(terminal.y, nextY);
      nextY = terminal.labelY - spacing;
    }
    nextY = plot.top;
    for (const { index, value, y, labelY } of terminals) {
      const color = palette.screenCurves[index];
      const label = Math.max(labelY, nextY);
      nextY = label + spacing;
      line(context, plot.right + 3, y, plot.right + 9, label, color);
      context.fillStyle = color;
      context.textAlign = 'left';
      context.textBaseline = 'middle';
      context.fillText(format(value), plot.right + 12, label);
    }
  }

  function drawMain() {
    const context = chartContext;
    const size = fitCanvas(chart, context);
    if (!size) return;
    const { width, height } = size;
    const left = 37;
    const right = width - 66;
    const top = 30;
    const bottom = height - 56;
    const max = Math.max(...models.map((_, index) => predicted(index, lastRound)), ...observations.filter((_, round) => seen(round)));
    const step = max < 150 ? 30 : max < 235 ? 40 : 60;
    const ceiling = Math.ceil((max + 8) / step) * step;
    const x = round => left + round * (right - left) / lastRound;
    const y = value => bottom - value * (bottom - top) / ceiling;
    const boundary = state.fit + .5;
    plot = { width, right, top, bottom, x, y, split: x(boundary), ceiling, step };
    const gripPosition = `${plot.split}px`;
    if (grip.style.left !== gripPosition) grip.style.left = gripPosition;
    graphGrid(context, plot, ceiling, step);

    const active = state.active;
    const color = palette.screenCurves[active];
    const eased = sweep.progress * (2 - sweep.progress);
    const end = boundary + (lastRound - boundary) * eased;
    const order = models.map((_, index) => index).filter(index => index !== active).concat(active);
    for (const index of order) {
      drawCurve(context, index, 0, boundary, patterns[index], index === active ? 1 : .82);
      drawCurve(context, index, boundary, end, extensions[index], index === active ? .83 : .7);
      dot(context, x(end), y(predicted(index, end)), 4, palette.screenCurves[index], true, index);
    }

    for (let round = 0; round <= lastRound; round++) {
      if (!seen(round)) continue;
      const at = x(round);
      const reading = y(observations[round]);
      const guess = y(predicted(active, round));
      if (Math.abs(reading - guess) > 1) {
        line(context, at, guess, at, reading, color, round === state.inspect ? 3 : 1.5);
        line(context, at - 3, guess, at + 3, guess, color, 1.4);
      }
      if (round === state.inspect) dot(context, at, reading, 8, color, false);
      dot(context, at, reading, round === state.inspect ? 4.6 : 3.6, palette.dot, round <= state.fit);
    }
    if (!seen(state.inspect)) dot(context, x(state.inspect), y(predicted(active, state.inspect)), 6, color, false, active);
    if (sweep.progress === 1) drawTerminalLabels(context);
  }

  function drawResiduals() {
    const context = residualContext;
    const size = fitCanvas(residualChart, context);
    if (!size) return;
    const { width, height } = size;
    const top = 13;
    const bottom = height - 28;
    const center = (top + bottom) / 2;
    const visible = observations.map((_, round) => round).filter(seen);
    const biggest = Math.max(2, ...visible.flatMap(round => models.map((_, index) => Math.abs(observations[round] - predicted(index, round)))));
    const scale = Math.ceil(biggest / 5) * 5;
    residualScale = scale;
    const x = round => 42 + (width - 52) * round / lastRound;
    const y = error => center - (center - top) * error / scale;
    const end = width - 10;
    const color = palette.curves[state.active];
    context.fillStyle = palette.line;
    context.globalAlpha = .5;
    context.fillRect(x(state.fit + .5), top, end - x(state.fit + .5), bottom - top);
    context.globalAlpha = 1;
    context.textAlign = 'right';
    context.textBaseline = 'middle';
    for (const tick of [scale, 0, -scale]) {
      line(context, x(0), y(tick), end, y(tick), tick ? palette.line : palette.muted);
      context.fillStyle = palette.muted;
      context.fillText(signed(tick), x(0) - 7, y(tick));
    }
    line(context, x(state.inspect), top, x(state.inspect), bottom, palette.muted);
    for (const round of visible) {
      const at = x(round);
      const tip = y(observations[round] - predicted(state.active, round));
      line(context, at, center, at, tip, color, round === state.inspect ? 5 : 3);
      if (round <= state.fit) {
        dot(context, at, tip, 2.6, color);
      } else {
        context.fillStyle = palette.card;
        context.strokeStyle = color;
        context.lineWidth = 1.5;
        context.beginPath();
        context.arc(at, tip, 3, 0, Math.PI * 2);
        context.fill();
        context.stroke();
      }
    }
    context.fillStyle = palette.muted;
    context.textAlign = 'center';
    context.textBaseline = 'top';
    for (let round = 0; round <= lastRound; round += 2) {
      context.fillText(String(round), x(round), bottom + 9);
    }
  }

  function drawNist() {
    const context = nistContext;
    const size = fitCanvas(nistChart, context);
    if (!size) return;
    const { width, height } = size;
    const { limit, pixelsPerUnit, dots } = nist[state.nist];
    const left = 46;
    const right = width - 18;
    const top = 12;
    const bottom = height - 28;
    const center = (top + bottom) / 2;
    const x = temperature => left + (right - left) * (temperature - 100) / 500;
    const y = residual => center - (center - top) * residual / limit;
    context.textAlign = 'right';
    context.textBaseline = 'middle';
    for (const tick of [limit, 0, -limit]) {
      line(context, left, y(tick), right, y(tick), palette.muted, tick ? .5 : 1);
      context.fillStyle = palette.muted;
      context.fillText(signed(tick), left - 6, y(tick));
    }
    context.textAlign = 'center';
    context.textBaseline = 'top';
    for (let temperature = 100; temperature <= 600; temperature += 100) {
      line(context, x(temperature), top, x(temperature), bottom, palette.line);
      context.fillStyle = palette.muted;
      context.fillText(temperature, x(temperature), bottom + 9);
    }
    const color = palette.curves[state.nist === 0 ? 1 : 0];
    dots.forEach((pixel, index) => dot(context, x(100 + 10 * index), y((193 - pixel) / pixelsPerUnit), 2.25, color));
  }

  function renderSweepButton() {
    put('sweep-label', t(sweep.running ? words.pause : sweep.progress < 1 ? words.resume : words.replay));
    put('sweep-icon', sweep.running ? 'Ⅱ' : '▶');
  }

  function stopSweep(finish = false) {
    cancelAnimationFrame(sweep.frame);
    sweep.running = false;
    sweep.lastTime = null;
    if (finish) sweep.progress = 1;
    renderSweepButton();
  }

  function sweepFrame(time) {
    const elapsed = sweep.lastTime === null ? 0 : Math.min(50, time - sweep.lastTime);
    sweep.lastTime = time;
    sweep.progress = Math.min(1, sweep.progress + elapsed / 2850);
    drawMain();
    if (sweep.progress < 1) {
      sweep.frame = requestAnimationFrame(sweepFrame);
    } else {
      stopSweep();
    }
  }

  function startSweep() {
    if (motion.matches) return;
    if (sweep.progress === 1) sweep.progress = 0;
    sweep.running = true;
    sweep.lastTime = null;
    renderSweepButton();
    sweep.frame = requestAnimationFrame(sweepFrame);
  }

  function meanMiss(index, first, last) {
    let total = 0;
    for (let round = first; round <= last; round++) {
      total += Math.abs(observations[round] - predicted(index, round));
    }
    return format(total / (last - first + 1));
  }

  function renderReadings() {
    const round = state.inspect;
    const hasReading = seen(round);
    const guess = predicted(state.active, round);
    const residual = observations[round] - guess;
    put('inspect-value', round);
    put('inspection-title', t(inspectTitle(models[state.active], round)));
    put('observed-value', hasReading ? observations[round] : t(words.hidden));
    put('predicted-value', format(guess));
    put('residual-value', hasReading ? residualText(residual) : '—');
    const note = t(hasReading ? (residual === 0 ? words.exact : residual > 0 ? words.low : words.high) : words.blocked);
    if (get('point-note').textContent !== note) put('point-note', note);
    get('model-report').innerHTML = models.map((model, index) => `
      <tr><th scope="row">${modelName(model)}</th><td>${meanMiss(index, 0, state.fit)}</td>
      <td>${state.revealed ? meanMiss(index, state.fit + 1, lastRound) : '—'}</td>
      <td>${format(predicted(index, lastRound))}</td></tr>`).join('');
    get('observation-log').innerHTML = observations.map((reading, index) => `
      <tr><th scope="row">${index}</th><td>${seen(index) ? reading : '—'}</td>
      <td>${t(index <= state.fit ? words.fit : words.test)}</td></tr>`).join('');
  }

  function renderControls() {
    const model = models[state.active];
    const values = state.values[state.active];
    modelButtons.forEach((button, index) => pressed(button, index === state.active));
    get('live-formula').className = 'live-formula model-' + model.key;
    put('live-formula', model.formula(values));
    const rate = get('rate');
    [rate.min, rate.max, rate.step] = model.rateRange;
    rate.value = values.rate;
    get('start').value = values.start;
    get('bend-control').hidden = state.active !== 1;
    get('bend').value = values.bend ?? models[1].defaults.bend;
    put('start-value', format(values.start));
    put('rate-label', t(model.rateLabel));
    put('rate-value', format(values.rate));
    put('bend-value', format(+get('bend').value));
    get('fit').value = state.fit;
    grip.setAttribute('aria-valuenow', state.fit);
    grip.setAttribute('aria-valuetext', t(roundTitle(state.fit)));
    put('fit-value', state.fit);
    get('inspect').value = state.inspect;
    put('reveal', t(state.revealed ? words.hide : words.reveal));
    pressed(get('reveal'), state.revealed);
  }

  function renderLab() {
    renderControls();
    renderReadings();
    drawMain();
    drawResiduals();
  }

  function updateLab() {
    stopSweep(true);
    renderLab();
  }

  const tileLines = [
    {
      key: 'linear',
      count: step => 1 + 2 * step,
      base: 9,
      included: (index, step) => index < 1 + 2 * step
    },
    {
      key: 'quadratic',
      count: step => (1 + step) ** 2,
      base: 25,
      included: (index, step) => Math.floor(index / 5) <= step && index % 5 <= step
    },
    {
      key: 'exponential',
      count: step => 2 ** step,
      base: 20,
      included: (index, step) => {
        const columns = 2 ** Math.ceil(step / 2);
        const rows = 2 ** Math.floor(step / 2);
        return Math.floor(index / 5) < rows && index % 5 < columns;
      }
    }
  ];

  function tileReadout(row, step) {
    const count = row.count(step);
    const added = step ? count - row.count(step - 1) : 0;
    return step ? bilingual(`${count} tiles · ${added} new`, `${count} 块砖 · 新增 ${added} 块`)
      : bilingual('1 tile to start', '从 1 块砖开始');
  }

  function renderTiles() {
    const step = state.tiles;
    put('tile-step-value', step);
    for (const row of tileLines) {
      const squares = Array.from({ length: row.base }, (_, index) => {
        const present = row.included(index, step);
        const added = present && step > 0 && !row.included(index, step - 1);
        return `<i class="growth-tile${present ? added ? ' new' : '' : ' empty'}"></i>`;
      });
      get('tile-' + row.key).innerHTML = `<div class="tile-board${row.key === 'linear' ? ' nine' : ''}">${squares.join('')}</div>`;
      put('count-' + row.key, t(tileReadout(row, step)));
    }
  }

  function renderTileButton() {
    const label = tilePlayback.timer !== null ? words.pauseTiles : !tilePlayback.explored ? words.playTiles
      : state.tiles < 4 ? words.resumeTiles : words.replayTiles;
    put('tile-play', t(label));
  }

  function stopTiles() {
    clearTimeout(tilePlayback.timer);
    tilePlayback.timer = null;
    renderTileButton();
  }

  function playTiles(restart = false) {
    if (motion.matches) return;
    if (restart || state.tiles === 4) state.tiles = 0;
    tilePlayback.explored = true;
    renderTiles();
    const advance = () => {
      state.tiles++;
      renderTiles();
      if (state.tiles < 4) tilePlayback.timer = setTimeout(advance, 590);
      else stopTiles();
    };
    tilePlayback.timer = setTimeout(advance, 590);
    renderTileButton();
  }

  function forecastMath(round, model, revealed) {
    const observed = observations[round];
    const estimate = model.predict(model.defaults, round);
    return revealed ? `${observed} − ${format(estimate)} = ${signed(observed - estimate)}` : format(estimate);
  }

  function renderWorked() {
    const round = state.worked;
    const revealed = state.workedOpen;
    const observed = observations[round];
    workedButtons.forEach(button => pressed(button, +button.dataset.round === round));
    put('worked-title', t(roundTitle(round)));
    pressed(get('worked-reveal'), revealed);
    put('worked-reveal', t(revealed ? words.hideReading : words.showReading));
    put('worked-observed', revealed ? observed : t(words.hidden));
    put('worked-reading', t(revealed ? words.forecastRevealed : words.forecastOnly));
    forecastRows.forEach((row, index) => {
      const model = models[index];
      const estimate = model.predict(model.defaults, round);
      row.style.setProperty('--predicted', `${estimate / 2.1}%`);
      row.style.setProperty('--observed', `${observed / 2.1}%`);
      row.querySelector('.forecast-mark').hidden = !revealed;
      row.querySelector('.forecast-number').textContent = forecastMath(round, model, revealed);
    });
  }

  function renderNist() {
    nistButtons.forEach((button, index) => pressed(button, index === state.nist));
    const view = nist[state.nist];
    get('nist-original').href = 'compare-growth-models/' + view.file;
    put('nist-note', t(view.note));
    drawNist();
  }

  function localize() {
    all('[data-alt-en]').forEach(image => {
      image.alt = Lab.lang === 'zh' ? image.dataset.altZh : image.dataset.altEn;
    });
    renderSweepButton();
    renderLab();
    renderTiles();
    renderTileButton();
    renderWorked();
    renderNist();
  }

  function setFit(round) {
    const fit = clamp(round, +get('fit').min, +get('fit').max);
    if (state.fit !== fit) { state.fit = fit; updateLab(); }
  }

  function setInspect(round) {
    state.inspect = clamp(round, 0, lastRound);
    updateLab();
  }

  function spokenReading(lang) {
    const round = state.inspect;
    const guess = predicted(state.active, round);
    const residual = observations[round] - guess;
    const caption = seen(round) ? (residual === 0 ? words.exact : residual > 0 ? words.low : words.high) : words.blocked;
    const values = [
      inspectTitle(models[state.active], round)[lang],
      `${words.readObserved[lang]} ${seen(round) ? observations[round] : words.hidden[lang]}`,
      `${words.readPredicted[lang]} ${format(guess)}`
    ];
    if (seen(round)) values.push(`${words.readResidual[lang]} ${residualText(residual)}`);
    values.push(caption[lang]);
    return values.join(lang === 'zh' ? '。' : '. ');
  }

  function addHandlers() {
    modelButtons.forEach((button, index) => button.addEventListener('click', () => {
      state.active = index;
      updateLab();
    }));
    for (const key of ['start', 'rate', 'bend']) {
      get(key).addEventListener('input', event => {
        state.values[state.active][key] = +event.target.value;
        updateLab();
      });
    }
    get('fit').addEventListener('input', event => setFit(+event.target.value));
    get('inspect').addEventListener('input', event => setInspect(+event.target.value));
    get('reveal').addEventListener('click', () => {
      state.revealed = !state.revealed;
      if (state.revealed && state.inspect <= state.fit) state.inspect = lastRound;
      updateLab();
    });
    get('reset').addEventListener('click', () => {
      Object.assign(state, { values: defaults(), active: 1, fit: initialFit, inspect: 3, revealed: false });
      updateLab();
    });
    get('read-chart').addEventListener('click', () => Lab.speak(spokenReading(Lab.lang)));
    get('sweep').addEventListener('click', () => {
      if (sweep.running) stopSweep();
      else startSweep();
    });
    motion.addEventListener('change', () => {
      if (motion.matches) {
        stopSweep(true);
        stopTiles();
      }
      drawMain();
    });

    let drag = null;
    grip.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      const pixelsPerRound = (plot.right - plot.x(0)) / lastRound;
      drag = { id: event.pointerId, x: event.clientX, fit: state.fit, pixelsPerRound };
      grip.setPointerCapture(event.pointerId);
      stopSweep(true);
      drawMain();
    });
    grip.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.id) return;
      setFit(drag.fit + Math.round((event.clientX - drag.x) / drag.pixelsPerRound));
    });
    grip.addEventListener('lostpointercapture', () => { drag = null; });
    grip.addEventListener('keydown', event => {
      const keys = {
        ArrowLeft: state.fit - 1, ArrowDown: state.fit - 1,
        ArrowRight: state.fit + 1, ArrowUp: state.fit + 1,
        Home: +get('fit').min, End: +get('fit').max
      };
      if (!(event.key in keys)) return;
      event.preventDefault();
      setFit(keys[event.key]);
    });
    chart.addEventListener('click', event => {
      const local = event.clientX - chart.getBoundingClientRect().left;
      setInspect(Math.round((local - plot.x(0)) * lastRound / (plot.right - plot.x(0))));
    });
    get('tile-step').addEventListener('input', event => {
      tilePlayback.explored = true;
      state.tiles = +event.target.value;
      stopTiles();
      renderTiles();
    });
    get('tile-play').addEventListener('click', () => {
      if (tilePlayback.timer === null) playTiles(!tilePlayback.explored);
      else stopTiles();
    });
    const tileObserver = new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!tilePlayback.explored) playTiles(true);
    }, { threshold: .35 });
    tileObserver.observe(document.querySelector('.tile-exhibit'));
    workedButtons.forEach(button => button.addEventListener('click', () => {
      state.worked = +button.dataset.round;
      renderWorked();
    }));
    get('worked-reveal').addEventListener('click', () => {
      state.workedOpen = !state.workedOpen;
      renderWorked();
    });
    nistButtons.forEach((button, index) => button.addEventListener('click', () => {
      state.nist = index;
      renderNist();
    }));
  }

  const spokenRows = entries => entries.flatMap(entry => [[entry.en, 'en'], [entry.zh, 'zh']]);

  function registerReading() {
    const ui = Lab.UI;
    const fill = (phrase, values) => {
      const inLanguage = lang => phrase[lang].replace(/\{([nst])\}/g, (_, key) => values[key]);
      return bilingual(inLanguage('en'), inLanguage('zh'));
    };
    const pool = quiz.flatMap(item => {
      const answer = item.options[item.answer];
      const wrong = bilingual(ui.wrong.en + answer.en, ui.wrong.zh + answer.zh);
      return [item.q, ...item.options, item.explain, wrong];
    });
    if (Lab.collectAll) {
      Lab.registerPool(spokenRows([
        ...pool, ui.right, ui.nextQ, ui.again,
        ...quiz.map((_, i) => fill(ui.q, { n: i + 1, t: quiz.length })),
        ...Array.from({ length: quiz.length + 1 }, (_, s) => fill(ui.done, { s, t: quiz.length }))
      ]));
    }
    Lab.readAll(() => {
      const html = document.createElement('template');
      const plain = value => {
        html.innerHTML = value;
        return html.content.textContent.trim();
      };
      const staticText = all('.growth-hero [data-zh], .growth-hero [data-zh-html], .growth-section [data-zh], .growth-section [data-zh-html]').map(element => (
        element.hasAttribute('data-zh-html') ?
          bilingual(plain(element.dataset.enHtml), plain(element.dataset.zhHtml)) :
          bilingual(element.dataset.en, element.dataset.zh)
      ));
      const modelText = models.flatMap(model => [model.name, model.rateLabel, bilingual(model.formula(model.defaults), model.formula(model.defaults))]);
      const tileText = tileLines.flatMap(row => [0, 1, 2, 3, 4].map(step => tileReadout(row, step)));
      const laterText = [8, 10, 12].flatMap(round => models.flatMap(model => [false, true].map(revealed => {
        const value = forecastMath(round, model, revealed);
        return bilingual(value, value);
      })));
      const descriptions = nist.map(view => view.note).concat(all('[data-alt-en]').map(image => bilingual(image.dataset.altEn, image.dataset.altZh)));
      const rounds = observations.flatMap((_, round) => [roundTitle(round), ...models.map(model => inspectTitle(model, round))]);
      const sectionLabels = all('.growth-section[data-nav]').map(section => bilingual(section.dataset.nav, section.dataset.navZh));
      const axes = [
        ...observations.map((_, round) => round),
        ...(plot ? Array.from({ length: plot.ceiling / plot.step + 1 }, (_, i) => i * plot.step) : []),
        100, 200, 300, 400, 500, 600
      ].map(String).concat([-residualScale, -5, -.1, .1, 5, residualScale].map(signed));
      const mathText = [
        ...all('.growth-section output, #chart-readout dd, .square-figure span, .number-sequence, #model-report td, #observation-log th, #observation-log td:nth-child(2), [data-round]')
          .map(el => el.textContent),
        ...models.map((model, index) => model.formula(state.values[index])),
        ...observations.map(String),
        ...axes
      ].filter(value => value && value !== words.hidden.en && value !== words.hidden.zh);
      return spokenRows([
        ...staticText, ...sectionLabels, ...Object.values(words), ...modelText, ...tileText, ...laterText, ...descriptions, ...rounds,
        ...mathText.map(value => bilingual(value, value)),
        bilingual(spokenReading('en'), spokenReading('zh')),
        bilingual('121 Unbiunium', '121 Unbiunium'),
        bilingual('CC BY-SA 4.0', 'CC BY-SA 4.0')
      ]).filter(([value]) => value);
    });
  }

  function setupQuiz() {
    const host = get('quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const prompt = host.querySelector('.qtext');
    const feedback = host.querySelector('.feedback');
    const explanation = host.querySelector('.explain');
    prompt.tabIndex = feedback.tabIndex = -1;
    explanation.id = 'quiz-explanation';
    feedback.setAttribute('aria-describedby', explanation.id);
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) feedback.focus();
      if (event.target.closest('.qnext')) prompt.focus();
    });
  }

  Lab.ready(() => {
    get('start').min = 12;
    get('start').max = 20;
    get('start').step = .5;
    readPalette();
    addHandlers();
    registerReading();
    setupQuiz();
    // The shared catalog supplies a Chinese-only curriculum string. The bilingual
    // curriculum references above the footer already cover the same topic.
    document.querySelector('.lab-footer > p')?.remove();
    const crumbTitle = document.querySelector('.lab-nav .crumb .t [data-zh]');
    if (crumbTitle) {
      crumbTitle.dataset.zh = '三条曲线，同一组数据';
      Lab.translate(crumbTitle.parentElement);
    }
    Lab.onLang(localize);
    const drawCharts = () => {
      drawMain();
      drawResiduals();
      drawNist();
    };
    const resize = new ResizeObserver(drawCharts);
    resize.observe(chart);
    resize.observe(residualChart);
    resize.observe(nistChart);
    document.fonts.ready.then(drawCharts);
    const themeChanged = () => {
      readPalette();
      drawCharts();
    };
    window.addEventListener('labtheme', themeChanged);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', themeChanged);
    if (sweep.running) startSweep();
  });
})();
