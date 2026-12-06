(() => {
  'use strict';
  const { el, pair, bank, say, clamp, reduced, random, canvas, watchCanvas, Network } = NeuralLesson;
  const t = bank({
    waiting: pair('Make a prediction', '先猜一猜'),
    lit: pair('✧ Target lit', '✧ 靶心亮了'),
    dim: pair('○ Target dark', '○ 靶心没亮'),
    hit: pair('You called it! This shot falls one point short.', '猜中了！这一球还差一分才能点亮靶心。'),
    miss: pair('Surprise! This shot falls one point short.', '出乎意料吧？这一球还差一分才能点亮靶心。'),
    score: pair('Target score in points', '靶心得分'),
    loop: pair('You picked a loop. Watch what happens when the bot can only draw straight.', '你选了围成一圈。先看看机器只能画直线时会怎样。'),
    straight: pair('Let’s try your straight line. Watch which shapes get caught on the wrong side.', '就试试你选的直线。看看哪些图形会被分错。'),
    dataOnly: pair('Look for diamonds in the middle and dots around the edge.', '找找中间的菱形和外围的圆点。'),
    border: pair('Stripes mark diamond guesses. The white border is where scores tie.', '斜线区是机器猜为菱形的地方。白线上的两类得分相等。'),
    train: pair('Train', '开始训练'),
    pause: pair('Pause training', '暂停训练'),
    resume: pair('Resume training', '继续训练'),
    again: pair('Train again', '再训练一次'),
    working: pair('Watch the border move as the network adjusts its weights.', '看，网络在调整权重，边界也跟着动。'),
    paused: pair('Training paused. You can keep the current border or resume.', '训练暂停了。可以观察现在的边界，也可以继续训练。'),
    linearRing: pair('A straight border cannot wrap around the center. Add a layer and compare.', '直线围不住中心。加一层神经元，再比一比。'),
    curved: pair('★ The curved border gets nearly every example. A layer is a group of neurons.', '★ 弯曲的边界分对了几乎所有样本。一组神经元组成一层。'),
    clusterFit: pair('★ The two clusters split cleanly. Try a ring for a harder pattern.', '★ 两团分得很清楚。换成内外两圈，再挑战一下。'),
    partial: pair('Some shapes still sit across the border. Try more neurons or a second hidden layer.', '还有图标落在边界的另一边。试着增加神经元或再加一层。'),
    ready: pair('Ready to train. The first border comes from the starting weights.', '准备好了。第一条边界由初始权重决定。'),
    adding: pair('Eight hidden neurons are working together. Watch their border take shape.', '八个隐藏神经元开始合作了。看看边界会变成什么形状。'),
    ringMap: pair('Diamonds are in the center. Dots form the outer ring.', '菱形在中心，圆点在外围围成一圈。'),
    clusterMap: pair('Diamonds cluster at lower left. Dots cluster at upper right.', '菱形集中在左下方，圆点集中在右上方。'),
    spiralMap: pair('Diamonds and dots follow two spirals that wind around each other.', '菱形和圆点沿着两条互相缠绕的螺旋分布。'),
    architecture: pair('Inputs → hidden layers → output', '输入 → 隐藏层 → 输出'),
    direct: pair('Inputs → output neuron', '输入 → 输出神经元'),
    closer: pair('Lower! Try a few more steps. Watch the gaps in the trail shrink.', '更低了！再走几步，看看轨迹上的间隔怎样缩短。'),
    farther: pair('It crossed the valley and climbed higher. Shorten the step and try again.', '它冲过谷底，爬得更高了。缩小步长再试试。'),
    bouncing: pair('It crossed the valley but still ended lower. Watch which side it lands on next.', '它跨过了谷底，但比上一步低。看看下一步落在哪边。'),
    tiny: pair('It went downhill a little. A small learning rate takes more steps.', '它下去了一点点。学习率太小，就要走更多步。'),
    valley: pair('★ You reached the valley! Try a much larger step size.', '★ 到谷底啦！再试试把步长调大很多。'),
    escaped: pair('The steps grew until the ball left the map. Start uphill and lower the rate.', '步子越迈越大，小球冲出了图。回到坡上，把学习率调小。'),
    predicted: pair('Your prediction matched the first step.', '第一步和你猜的一样。'),
    surprised: pair('The first step went differently from your guess.', '第一步和你猜的不一样。'),
    roll: pair('Walk several steps', '连续走几步'),
    hold: pair('Pause walk', '暂停下坡'),
    hillReady: pair('The ball is back uphill. Try the step size you picked.', '小球回到坡上了。试试你选的步长。'),
    hillChanged: pair('The dashed ring previews where your next step leads.', '虚线圈标出了下一步会落在哪里。'),
    warm: pair('Striped side: diamonds', '有斜线的区域：菱形'),
    cool: pair('Plain side: dots', '没有斜线的区域：圆点')
  });

  const separator = () => Lab.lang === 'zh' ? '。' : '. ';

  function initNeuron() {
    const controls = ['aim', 'power', 'weight-a', 'weight-b', 'bias'];
    const start = [6, 4, 1, .5, -9];
    const target = el('nn-target');
    let guess = null, changed = false;

    function bitMap() {
      const board = canvas('neuron-map');
      if (!board) return;
      const [aim, power, wa, wb, bias] = controls.map(id => Number(el(id).value));
      const { ctx, w, h } = board;
      const x = value => value * w / 10;
      const y = value => h - value * h / 10;
      const score = ([a, b]) => a * wa + b * wb + bias;
      const corners = [[0, 0], [10, 0], [10, 10], [0, 10]];
      const lit = [], border = [];
      corners.forEach((point, i) => {
        const next = corners[(i + 1) % corners.length];
        const a = score(point), b = score(next);
        if (a >= 0) lit.push(point);
        if ((a >= 0) !== (b >= 0)) {
          const fraction = a / (a - b);
          const cut = point.map((v, j) => v + (next[j] - v) * fraction);
          lit.push(cut);
          border.push(cut);
        }
      });
      ctx.fillStyle = '#543d34';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#1c5d53';
      if (lit.length > 2) {
        ctx.save();
        ctx.beginPath();
        lit.forEach(([a, b]) => ctx.lineTo(x(a), y(b)));
        ctx.closePath();
        ctx.fill();
        ctx.clip();
        ctx.lineWidth = 1.4;
        ctx.strokeStyle = '#d3fff15c';
        ctx.beginPath();
        for (let px = 9; px < w; px += 12) {
          for (let py = 8; py < h; py += 12) {
            ctx.moveTo(px - 2, py + 2); ctx.lineTo(px + 2, py - 2);
          }
        }
        ctx.stroke();
        ctx.restore();
      }
      ctx.lineWidth = 1;
      ctx.strokeStyle = '#d3fff126';
      ctx.beginPath();
      for (let p = 2; p < 10; p += 2) {
        ctx.moveTo(x(p), 0); ctx.lineTo(x(p), h);
        ctx.moveTo(0, y(p)); ctx.lineTo(w, y(p));
      }
      ctx.stroke();
      if (border.length === 2) {
        ctx.strokeStyle = '#f4fff9';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        border.forEach(([a, b]) => ctx.lineTo(x(a), y(b)));
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.beginPath();
      ctx.arc(clamp(x(aim), 8, w - 8), clamp(y(power), 8, h - 8), 6, 0, 2 * Math.PI);
      ctx.fillStyle = '#0b292c';
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    function render() {
      const [aim, power, wa, wb, bias] = controls.map(id => Number(el(id).value));
      const score = aim * wa + power * wb + bias;
      const state = score >= 0 ? 'lit' : 'dim';
      const answer = guess !== null;
      target.dataset.lit = answer ? state : 'waiting';
      target.style.setProperty('--nn-aim', 1.5 + aim * .55);
      target.style.setProperty('--nn-power', 1.5 + power * .55);
      say('neuron-state', answer ? t[state] : t.waiting);
      el('neuron-predict').hidden = answer;
      el('neuron-more').hidden = !answer;
      el('neuron-feedback').hidden = !answer;
      if (answer) {
        say('neuron-feedback', changed ? t[state] : (guess === state ? t.hit : t.miss));
      }
      el('neuron-prompt').hidden = answer;
      controls.forEach(id => say(id + '-value', ['aim', 'power'].includes(id) ? el(id).value + ' / 10' : el(id).value));
      const signedBias = bias < 0 ? ' − ' + -bias : ' + ' + bias;
      say('neuron-score', Lab.L(t.score) + ' = ' + aim + ' × ' + wa + ' + ' + power + ' × ' + wb + signedBias + ' = ' + score);
      bitMap();
    }

    controls.forEach(id => el(id).addEventListener('input', () => { changed = true; render(); }));
    el('neuron-predict').addEventListener('click', event => {
      const choice = event.target.closest('[data-predict]');
      if (!choice) return;
      guess = choice.dataset.predict;
      changed = false;
      render();
      el('aim').focus({ preventScroll: true });
    });
    el('neuron-reset').addEventListener('click', () => {
      controls.forEach((id, i) => { el(id).value = start[i]; });
      guess = null;
      el('neuron-rule').open = false;
      el('neuron-bias').open = false;
      render();
      el('neuron-predict').querySelector('button').focus({ preventScroll: true });
    });
    watchCanvas(['neuron-map'], bitMap);
    Lab.onLang(render);
  }

  function dotData(pattern) {
    const rng = random(94631);
    const jitter = spread => (rng() - .5) * spread;
    const dots = [];
    for (let y = 0; y <= 1; y++) {
      for (let i = 0; i < 40; i++) {
        let a, b;
        const theta = (i / 40) * Math.PI * 2 + jitter(.18);
        if (pattern === 'clusters') {
          const center = y ? .46 : -.46;
          a = center + jitter(.62);
          b = center + jitter(.62);
        } else if (pattern === 'spiral') {
          const turn = i / 39;
          const angle = turn * 2.45 * Math.PI + y * Math.PI;
          const radius = .12 + turn * .77 + jitter(.045);
          a = Math.cos(angle) * radius;
          b = Math.sin(angle) * radius;
        } else {
          const radius = y ? .73 + jitter(.20) : .31 * Math.sqrt(rng());
          a = Math.cos(theta) * radius;
          b = Math.sin(theta) * radius;
        }
        dots.push({ x: [a, b], y });
      }
    }
    return dots;
  }

  function initNetwork() {
    const pattern = el('net-data'), depth = el('net-depth'), width = el('net-width');
    const colors = [[123, 70, 50], [15, 108, 101]];
    const gridSize = 57;
    const fieldCanvas = document.createElement('canvas');
    fieldCanvas.width = fieldCanvas.height = gridSize;
    const field = fieldCanvas.getContext('2d');
    const pixels = field.createImageData(gridSize, gridSize);
    const probabilities = new Float64Array(gridSize * gridSize);
    let examples = dotData(pattern.value), model, history = [], report;
    let running = false, frame = 0, complete = false, choice = null, feedback = t.ready, lastPaint = 0;
    let baseline = null, advanced = false;
    let architectureKey = '';

    function architecture() {
      return [2, ...Array(Number(depth.value)).fill(Number(width.value)), 1];
    }
    function buildArchitecture() {
      const sizes = architecture();
      const key = sizes.join(',');
      if (architectureKey !== key) {
        architectureKey = key;
        const positions = sizes.map((size, i) => Array.from({ length: size }, (_, j) =>
          [28 + i * 274 / (sizes.length - 1), 48 + (j - (size - 1) / 2) * Math.min(19, 80 / Math.max(1, size - 1))]));
        const edges = positions.flatMap((nodes, i) => i ? nodes.flatMap(([x, y]) =>
          positions[i - 1].map(([u, v]) => '<line x1="' + u + '" y1="' + v + '" x2="' + x + '" y2="' + y + '"/>')) : []);
        const nodes = positions.flatMap(group => group.map(([x, y]) => '<circle cx="' + x + '" cy="' + y + '" r="' + (group.length > 8 ? 2 : 4) + '"/>'));
        el('net-architecture').innerHTML = edges.concat(nodes).join('');
      }
      const heading = sizes.length > 2 ? t.architecture : t.direct;
      say('net-layers', Lab.L(heading) + ' · ' + sizes.join(' → '));
    }
    function updateField() {
      if (!model) return;
      const input = [0, 0];
      for (let r = 0; r < gridSize; r++) {
        input[1] = 1 - 2 * r / (gridSize - 1);
        for (let c = 0; c < gridSize; c++) {
          input[0] = 2 * c / (gridSize - 1) - 1;
          probabilities[r * gridSize + c] = model.forward(input)[0];
        }
      }
      probabilities.forEach((p, i) => {
        for (let j = 0; j < 3; j++) pixels.data[4 * i + j] = colors[0][j] + (colors[1][j] - colors[0][j]) * p;
        pixels.data[4 * i + 3] = 255;
      });
      field.putImageData(pixels, 0, 0);
    }
    function contour(ctx, w, h, inset) {
      const dx = (w - 2 * inset) / (gridSize - 1), dy = (h - 2 * inset) / (gridSize - 1);
      ctx.beginPath();
      for (let r = 0; r < gridSize - 1; r++) {
        for (let c = 0; c < gridSize - 1; c++) {
          const k = r * gridSize + c;
          const vals = [probabilities[k], probabilities[k + 1], probabilities[k + gridSize + 1], probabilities[k + gridSize]];
          if (vals.every(p => p >= .5) || vals.every(p => p < .5)) continue;
          const left = inset + c * dx, top = inset + r * dy;
          const corners = [[left, top], [left + dx, top], [left + dx, top + dy], [left, top + dy]];
          const cuts = [];
          vals.forEach((p, i) => {
            const j = (i + 1) % 4;
            if ((p >= .5) === (vals[j] >= .5)) return;
            const ratio = (.5 - p) / (vals[j] - p);
            cuts.push(corners[i].map((v, axis) => v + ratio * (corners[j][axis] - v)));
          });
          if (cuts.length >= 2) { ctx.moveTo(...cuts[0]); ctx.lineTo(...cuts[1]); }
          if (cuts.length === 4) { ctx.moveTo(...cuts[2]); ctx.lineTo(...cuts[3]); }
        }
      }
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = '#eefff0';
      ctx.stroke();
    }
    function drawMap() {
      const surface = canvas('net-map');
      if (!surface) return;
      const { ctx, w, h } = surface;
      const inset = 12;
      ctx.fillStyle = '#0b292c';
      ctx.fillRect(0, 0, w, h);
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(inset, inset, w - 2 * inset, h - 2 * inset, 10);
      ctx.clip();
      ctx.fillStyle = '#173b3c';
      ctx.fillRect(0, 0, w, h);
      if (model) ctx.drawImage(fieldCanvas, inset, inset, w - 2 * inset, h - 2 * inset);
      ctx.fillStyle = '#d5f6ea48';
      ctx.strokeStyle = '#fff0d663';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      for (let px = inset + 12; px < w - inset; px += 15) {
        const c = Math.round((px - inset) / (w - 2 * inset) * (gridSize - 1));
        for (let py = inset + 12; py < h - inset; py += 15) {
          const r = Math.round((py - inset) / (h - 2 * inset) * (gridSize - 1));
          if (model && probabilities[r * gridSize + c] < .5) {
            ctx.moveTo(px - 2, py + 2); ctx.lineTo(px + 2, py - 2);
          } else ctx.fillRect(px, py, 1, 1);
        }
      }
      ctx.stroke();
      if (model) contour(ctx, w, h, inset);
      const radius = w < 400 ? 4 : 5;
      for (const { x: [a, b], y } of examples) {
        const px = inset + (w - 2 * inset) * (a + 1) / 2;
        const py = inset + (h - 2 * inset) * (1 - b) / 2;
        ctx.fillStyle = y ? '#70ebcc' : '#ffc087';
        ctx.strokeStyle = '#102b2b';
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        if (y) ctx.arc(px, py, radius, 0, Math.PI * 2);
        else {
          ctx.moveTo(px, py - radius * 1.22);
          ctx.lineTo(px + radius, py);
          ctx.lineTo(px, py + radius * 1.22);
          ctx.lineTo(px - radius, py);
          ctx.closePath();
        }
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
    function drawLoss() {
      const plot = canvas('net-loss');
      if (!plot) return;
      const { ctx, w, h } = plot;
      ctx.clearRect(0, 0, w, h);
      if (!history.length) return;
      const maxLoss = Math.max(1, ...history.map(entry => entry[1]));
      const maxStep = Math.max(history.at(-1)[0], 100);
      const px = step => 8 + (w - 16) * step / maxStep;
      const py = loss => h - 8 - (h - 16) * Math.min(1, loss / maxLoss);
      ctx.strokeStyle = getComputedStyle(document.body).getPropertyValue('--nn-accent').trim();
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      history.forEach(([step, loss]) => ctx.lineTo(px(step), py(loss)));
      ctx.stroke();
      const [step, loss] = history.at(-1);
      ctx.fillStyle = ctx.strokeStyle;
      ctx.beginPath();
      ctx.arc(px(step), py(loss), 3.5, 0, 2 * Math.PI);
      ctx.fill();
    }
    function record() {
      report = model.measure(examples);
      history.push([model.update, report.loss]);
      updateField();
      drawMap();
      drawLoss();
      renderText();
    }
    function renderText() {
      el('net-predict').hidden = choice !== null;
      el('net-prompt').hidden = choice !== null;
      el('net-tools').hidden = choice === null;
      el('net-feedback').hidden = choice === null;
      say('net-feedback', feedback);
      say('net-train', running ? t.pause : complete ? t.again : model?.update ? t.resume : t.train);
      const canBend = baseline !== null && depth.value === '0' && pattern.value === 'ring';
      el('net-bend').hidden = !canBend;
      el('net-train').classList.toggle('nn-primary', !canBend);
      el('net-more').hidden = !advanced;
      el('net-baseline').hidden = baseline === null || depth.value === '0' || pattern.value !== 'ring';
      el('net-width').disabled = depth.value === '0';
      const map = pattern.value === 'ring' ? t.ringMap : (pattern.value === 'clusters' ? t.clusterMap : t.spiralMap);
      say('net-description', Lab.L(map) + (model ? ' ' + Lab.L(t.warm) + separator() + Lab.L(t.cool) + separator().trim() : ''));
      say('net-caption', model ? t.border : t.dataOnly);
      say('net-before', baseline === null ? '' : baseline + ' / ' + examples.length);
      say('net-steps', model?.update ?? 0);
      say('net-cost', report ? report.loss.toFixed(3) : '—');
      say('net-accuracy', report ? report.matches + ' / ' + examples.length : '—');
      buildArchitecture();
    }
    function cancel() {
      running = false;
      cancelAnimationFrame(frame);
    }
    function prepare(message) {
      cancel();
      complete = false;
      feedback = message;
      examples = dotData(pattern.value);
      model = new Network(architecture(), 71267);
      history = [];
      record();
    }
    function loop(now) {
      const limit = depth.value === '0' ? 100 : pattern.value === 'spiral' ? 1350 : 300;
      const start = performance.now();
      const batch = pattern.value === 'spiral' ? 8 : 5;
      for (let i = 0; i < batch && model.update < limit && (i === 0 || performance.now() - start < 7); i++) {
        model.train(examples, .035);
      }
      complete = model.update >= limit;
      if (complete) {
        running = false;
        const fit = model.measure(examples).matches / examples.length >= .95;
        if (pattern.value === 'ring' && depth.value === '0') {
          baseline = model.measure(examples).matches;
          feedback = t.linearRing;
        }
        else if (fit && pattern.value === 'clusters' && depth.value === '0') feedback = t.clusterFit;
        else feedback = fit ? t.curved : t.partial;
        if (depth.value !== '0') advanced = true;
      }
      if (now - lastPaint >= (reduced.matches ? 240 : 62) || complete) {
        lastPaint = now;
        record();
      }
      if (running) frame = requestAnimationFrame(loop);
    }
    function startTraining(message) {
      running = true;
      lastPaint = 0;
      feedback = message;
      renderText();
      frame = requestAnimationFrame(loop);
    }
    el('net-predict').addEventListener('click', event => {
      const button = event.target.closest('[data-border]');
      if (!button) return;
      choice = button.dataset.border;
      prepare(t[choice]);
      startTraining(t[choice]);
      el('net-train').focus({ preventScroll: true });
    });
    el('net-train').addEventListener('click', () => {
      if (running) {
        cancel();
        feedback = t.paused;
        record();
      } else {
        if (complete) prepare(t.ready);
        startTraining(t.working);
      }
    });
    el('net-bend').addEventListener('click', () => {
      depth.value = '1';
      width.value = '8';
      prepare(t.adding);
      startTraining(t.adding);
      el('net-train').focus({ preventScroll: true });
    });
    el('net-reset').addEventListener('click', () => {
      cancel();
      pattern.value = 'ring';
      depth.value = '0';
      width.value = '8';
      complete = advanced = false;
      choice = model = report = baseline = null;
      feedback = t.ready;
      examples = dotData(pattern.value);
      history = [];
      el('net-more').open = false;
      renderText();
      drawMap();
      el('net-predict').querySelector('button').focus({ preventScroll: true });
    });
    [pattern, depth, width].forEach(select => select.addEventListener('change', () => prepare(t.ready)));
    watchCanvas(['net-map', 'net-loss'], () => { drawMap(); drawLoss(); });
    window.addEventListener('labtheme', drawLoss);
    Lab.onLang(() => { renderText(); drawMap(); drawLoss(); });
  }

  function initHill() {
    const rate = el('hill-rate');
    const start = { x: 1.62, z: .94 };
    const loss = ({ x, z }) => .5 * x * x + .32 * z * z;
    let ball = { ...start }, resting = { ...start }, trail = [{ ...start }], guess = null;
    let steps = 0, playing = false, timer = 0, move = 0, done = false, explored = false;
    let feedback = null, prediction = null;
    const floor = document.createElement('canvas');
    let cachedW = 0, cachedH = 0, cachedRatio = 0;

    function nextStep({ x, z }, speed) {
      return { x: x * (1 - speed), z: z * (1 - .64 * speed) };
    }

    function visiblePoint({ x, z }) {
      return { x: clamp(x, -2.35, 2.35), z: clamp(z, -1.55, 1.55) };
    }

    function drawHill() {
      const surface = canvas('hill-map');
      if (!surface) return;
      const { ctx, w, h } = surface;
      const u = Math.min(w / 7.4, h / 6.65);
      const project = (point, raised = 0) => [
        w / 2 + (point.x - point.z * .75) * u,
        h * .75 + (point.x * .24 + point.z * .29 - loss(point) - raised) * u
      ];
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      if (cachedW !== w || cachedH !== h || cachedRatio !== ratio) {
        cachedW = w; cachedH = h; cachedRatio = ratio;
        floor.width = Math.round(w * ratio); floor.height = Math.round(h * ratio);
        const base = floor.getContext('2d');
        base.scale(floor.width / w, floor.height / h);
        const bg = base.createRadialGradient(w * .53, h * .47, 0, w * .53, h * .47, w * .65);
        bg.addColorStop(0, '#16494b');
        bg.addColorStop(1, '#0a2529');
        base.fillStyle = bg;
        base.fillRect(0, 0, w, h);
        const tiles = [];
        for (let i = 0; i < 26; i++) {
          for (let j = 0; j < 22; j++) {
            const x = -2.35 + 4.7 * i / 26, z = -1.55 + 3.1 * j / 22;
            tiles.push({ x, z });
          }
        }
        tiles.sort((a, b) => a.x * .24 + a.z * .29 - b.x * .24 - b.z * .29);
        for (const point of tiles) {
          const { x, z } = point, dx = 4.7 / 26, dz = 3.1 / 22;
          const light = Math.round(23 + 5 * loss(point) + 3 * x + 2 * z);
          base.fillStyle = 'hsl(' + (171 + z * 6) + ' 44% ' + light + '%)';
          base.strokeStyle = '#a7efdb43';
          base.lineWidth = .65;
          base.beginPath();
          for (const [a, b] of [[x, z], [x + dx, z], [x + dx, z + dz], [x, z + dz]]) base.lineTo(...project({ x: a, z: b }));
          base.closePath(); base.fill(); base.stroke();
        }
        const [targetX, targetY] = project({ x: 0, z: 0 });
        base.strokeStyle = '#b2ffe2';
        base.lineWidth = 1.7;
        base.beginPath();
        base.ellipse(targetX, targetY, 9, 4, 0, 0, 2 * Math.PI);
        base.stroke();
      }
      ctx.drawImage(floor, 0, 0, w, h);
      if (explored && !playing && !done && feedback === t.hillChanged) {
        const [x, y] = project(visiblePoint(nextStep(resting, Number(rate.value))), .09);
        ctx.strokeStyle = '#f5fff3';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, 2 * Math.PI);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.strokeStyle = '#ffce93';
      ctx.lineWidth = 2.5;
      ctx.lineJoin = 'round';
      ctx.setLineDash([3, 4]);
      ctx.beginPath();
      trail.slice(0, -1).forEach(point => ctx.lineTo(...project(point, .09)));
      ctx.lineTo(...project(ball, .09));
      ctx.stroke();
      ctx.setLineDash([]);
      trail.slice(0, -1).forEach(point => {
        const [x, y] = project(point, .09);
        ctx.fillStyle = '#f9b87d';
        ctx.beginPath();
        ctx.arc(x, y, 2.6, 0, 2 * Math.PI);
        ctx.fill();
      });
      const [bx, by] = project(ball, .17);
      const r = w < 420 ? 8 : 11;
      const glow = ctx.createRadialGradient(bx - 2, by - 3, 1, bx, by, r);
      glow.addColorStop(0, '#fff4d7');
      glow.addColorStop(1, '#ffae60');
      ctx.shadowColor = '#fcba78';
      ctx.shadowBlur = 13;
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(bx, by, r, 0, 2 * Math.PI); ctx.fill();
      ctx.shadowBlur = 0;
    }

    function render() {
      say('hill-rate-value', Number(rate.value).toFixed(2) + '×');
      el('hill-predict').hidden = explored;
      el('hill-prompt').hidden = explored;
      el('hill-tools').hidden = !explored;
      el('hill-play').hidden = !explored;
      el('hill-step').disabled = done || playing;
      el('hill-play').disabled = done;
      el('hill-more').hidden = !explored;
      el('hill-feedback').hidden = feedback === null;
      say('hill-feedback', feedback ? [prediction && Lab.L(prediction), Lab.L(feedback)].filter(Boolean).join(' ') : '');
      say('hill-play', playing ? t.hold : t.roll);
      say('hill-steps', steps);
      say('hill-loss', loss(resting).toFixed(2));
    }
    function stop() {
      clearTimeout(timer);
      playing = false;
    }
    function animate(to) {
      cancelAnimationFrame(move);
      const from = ball;
      if (reduced.matches) {
        ball = to;
        drawHill();
        return;
      }
      const startTime = performance.now();
      function glide(now) {
        const p = 1 - (1 - clamp((now - startTime) / 380, 0, 1)) ** 3;
        ball = { x: from.x + (to.x - from.x) * p, z: from.z + (to.z - from.z) * p };
        drawHill();
        if (p < 1) move = requestAnimationFrame(glide);
      }
      move = requestAnimationFrame(glide);
    }
    function step() {
      if (done) return;
      const before = resting, speed = Number(rate.value);
      const next = nextStep(before, speed);
      const lower = loss(next) < loss(before);
      const out = Math.abs(next.x) > 2.35 || Math.abs(next.z) > 1.55;
      resting = next;
      steps++;
      prediction = steps === 1 && guess ? (guess === (lower ? 'lower' : 'higher') ? t.predicted : t.surprised) : null;
      done = out || loss(next) < .002;
      if (out) feedback = t.escaped;
      else if (done) feedback = t.valley;
      else if (!lower) feedback = t.farther;
      else if (before.x * next.x < 0) feedback = t.bouncing;
      else feedback = speed < .2 ? t.tiny : t.closer;
      const visible = visiblePoint(next);
      trail.push(visible);
      if (trail.length > 18) trail.shift();
      if (done) stop();
      animate(visible);
      render();
    }
    el('hill-predict').addEventListener('click', event => {
      const button = event.target.closest('[data-hill]');
      if (!button) return;
      guess = button.dataset.hill;
      explored = true;
      step();
      rate.focus({ preventScroll: true });
    });
    el('hill-step').addEventListener('click', step);
    el('hill-play').addEventListener('click', () => {
      if (playing) {
        stop();
        render();
        return;
      }
      playing = true;
      let remaining = 6;
      function walk() {
        step();
        if (playing && --remaining > 0) timer = setTimeout(walk, 500);
        else { stop(); render(); }
      }
      walk();
    });
    function backUphill() {
      stop();
      cancelAnimationFrame(move);
      ball = { ...start };
      resting = { ...start };
      trail = [{ ...start }];
      steps = 0;
      done = false;
      prediction = guess = null;
      feedback = t.hillReady;
      render();
      drawHill();
    }
    el('hill-reset').addEventListener('click', backUphill);
    rate.addEventListener('input', () => {
      if (done) backUphill();
      if (playing) stop();
      feedback = t.hillChanged;
      prediction = null;
      render();
      drawHill();
    });
    watchCanvas(['hill-map'], drawHill);
    Lab.onLang(() => { render(); drawHill(); });
  }

  const outcomes = {};
  for (const prediction of ['predicted', 'surprised']) {
    for (const result of ['closer', 'farther', 'bouncing', 'tiny', 'valley', 'escaped']) {
      outcomes[prediction + result] = pair(t[prediction].en + ' ' + t[result].en, t[prediction].zh + ' ' + t[result].zh);
    }
  }
  bank(outcomes);
  initNeuron();
  initNetwork();
  initHill();
})();
