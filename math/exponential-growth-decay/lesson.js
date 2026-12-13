(() => {
  'use strict';

  const byId = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const text = {
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    replay: pair('Replay', '重播'),
    time: pair('Step {n} / {limit}', '第 {n} 步 / 共 {limit} 步'),
    percent: pair('{rate}% each step', '每步 {rate}%'),
    scale: pair('One full tile = {unit} units. Totals are rounded.', '每个满格代表 {unit} 个单位。显示的总量已四舍五入。'),
    atStart: pair('Step zero is the shared start. The factor has been used zero times.', '第 0 步是共同起点，乘数还没有用过。'),
    gained: pair('The percent side added {amount} units this step.', '固定百分比这一边，本步增加了 {amount} 个单位。'),
    lost: pair('The percent side lost {amount} units this step.', '固定百分比这一边，本步减少了 {amount} 个单位。'),
    steady: pair('The factor is 1, so the percent side stays at its starting amount.', '乘数是 1，固定百分比这一边保持起始量。'),
    tie: pair('The mosaics are tied.', '两边的总量相同。'),
    fixedLeads: pair('Fixed add leads.', '固定加法领先。'),
    percentLeads: pair('Fixed percent leads.', '固定百分比领先。'),
    crossing: pair('Fixed percent takes the lead!', '固定百分比反超！'),
    pulledAhead: pair('First led at step {n}.', '第 {n} 步首次领先。'),
    sameStart: pair('Both start at {start}.', '两边都从 {start} 开始。'),
    gap: pair('Lead: {amount} units', '领先 {amount} 个单位'),
    factorUp: pair('Keep 100% and add {rate}%. The factor is {factor}.', '保留 100%，再加 {rate}%。每步乘 {factor}。'),
    factorDown: pair('Keep {keep}% after losing {rate}%. The factor is {factor}.', '减少 {rate}% 后剩下 {keep}%，所以每步乘 {factor}。'),
    factorSame: pair('Keep 100%. The factor is 1.00.', '保留 100%，所以每步乘 1.00。'),
    halfTime: pair('About {years} years elapsed', '约经过 {years} 年'),
    halfTimeZero: pair('0 years elapsed', '经过 0 年'),
    halfNarration: pair('After {n} half-lives, {left}% of the original carbon-14 remains.', '经过 {n} 个半衰期，碳十四剩下原有量的 {left}%。'),
    graphControl: pair('Select a step on the graph', '在图象上选择步数'),
    showTable: pair('Show the data table', '展开数据表'),
    hideTable: pair('Hide the data table', '收起数据表'),
    showQuiz: pair('Start the quiz', '开始小测'),
    hideQuiz: pair('Hide the quiz', '收起小测'),
    generalEquation: pair('y equals a times b to the power n.', 'y 等于 a 乘 b 的 n 次方。'),
    graph: pair('Step {n}. Fixed add: {fixed}. Fixed percent: {percent}.', '第 {n} 步。固定加法：{fixed}。固定百分比：{percent}。'),
    exponent: pair('Start at {start}. Multiply by {factor} a total of {n} times.', '从 {start} 开始，连续乘 {factor}，一共乘 {n} 次。'),
    row: pair('Select step {n}', '查看第 {n} 步'),
    libbyAlt: pair('Willard Libby at a laboratory bench', '在实验台旁的威拉德·利比'),
    treeAlt: pair('Concentric growth rings on a cut tree trunk', '树干截面上层层相套的年轮')
  };
  const fmt = (message, values = {}, lang = Lab.lang) =>
    message[lang].replace(/\{(\w+)\}/g, (_, key) => values[key]);
  const format = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
  const number = value => format.format(value);
  const signed = value => value === 0 ? '0' : (value < 0 ? '−' : '+') + number(Math.abs(value));

  const quiz = [
    {
      q: pair('A table gives 80, 95, 110, 125 at equal steps. What stays constant?', '等间隔记录得到 80、95、110、125。哪一项保持不变？'),
      options: [pair('The difference is 15.', '相邻两项的差是 15。'), pair('The multiplier is 1.15.', '每步乘 1.15。'), pair('The multiplier is 15.', '每步乘 15。')],
      answer: 0,
      explain: pair('Each total is 15 more than the previous one. That makes this a linear pattern.', '每一项都比前一项多 15，这是线性变化。')
    },
    {
      q: pair('A graph has a point at (0, 75). What does the 75 represent?', '图象经过点 (0, 75)。其中的 75 表示什么？'),
      options: [pair('The starting amount', '起始量'), pair('The change per step', '每步的变化量'), pair('The number of steps', '总步数')],
      answer: 0,
      explain: pair('At step 0 the rule has not been applied yet. The graph starts at 75.', '第 0 步还没有发生变化，所以起始量是 75。')
    },
    {
      q: pair('A quantity falls by 20% each step. Which factor repeats?', '一个量每步减少 20%。每步应乘哪个数？'),
      options: [pair('0.80', '0.80'), pair('0.20', '0.20'), pair('1.20', '1.20')],
      answer: 0,
      explain: pair('A 20% loss leaves 80% of the previous amount. As a decimal, 80% is 0.80.', '减少 20% 后，剩下前一步的 80%。80% 写成小数是 0.80。')
    },
    {
      q: pair('Start at 50 and gain 10% each step. Which rule gives the total at step n?', '起始量是 50，每步增长 10%。哪个算式表示第 n 步的总量？'),
      options: [pair('50 × 1.10ⁿ', '50 × 1.10ⁿ'), pair('50 × 0.10ⁿ', '50 × 0.10ⁿ'), pair('50 + 10n', '50 + 10n')],
      answer: 0,
      explain: pair('One step keeps the whole amount and adds 10%, so use a factor of 1.10.', '每步都在原有的 100% 上增加 10%，所以乘数是 1.10。')
    },
    {
      q: pair('At steps 0, 1, and 2, a graph shows 200, 160, and 128. Which factor fits?', '图象上第 0、1、2 步的值分别是 200、160、128。每步乘哪个数？'),
      options: [pair('0.80', '0.80'), pair('0.40', '0.40'), pair('1.25', '1.25')],
      answer: 0,
      explain: pair('Divide 160 by 200 or 128 by 160. Both give the same ratio, 0.80.', '160 ÷ 200 和 128 ÷ 160 都等于 0.80。')
    },
    {
      q: pair('A model records the start and six completed rounds. Which step numbers belong in the domain?', '模型记录起点及每轮结束时的值，一共 6 轮。定义域包括哪些步数？'),
      options: [pair('Whole numbers 0 through 6', '0 到 6 的整数'), pair('All numbers from 0 to 6, including halves', '0 到 6 之间的所有实数'), pair('Whole numbers 1 through 6', '1 到 6 的整数')],
      answer: 0,
      explain: pair('Zero is the starting point. The other inputs count whole rounds that have finished.', '0 表示尚未开始。其他输入表示已经完成的整轮数。')
    },
    {
      q: pair('From 100, adding 30 wins the first step over adding 20%. How does 20% catch up?', '从 100 出发，第一步加 30 比增加 20% 多。后来百分比增长为何能追上？'),
      options: [pair('Each 20% is taken from a growing total.', '每次都从更大的总量中算出 20%。'), pair('The percent rises above 20%.', '百分比会升到 20% 以上。'), pair('The 30 gets smaller at each step.', '每步加的 30 会越来越小。')],
      answer: 0,
      explain: pair('The rate stays at 20%. A larger total produces a larger gain, while the other side keeps adding 30.', '比例一直是 20%。总量越大，增加的量越大。另一边始终只加 30。')
    },
    {
      q: pair('A sample has a quarter of its original carbon-14 left. How many half-lives passed?', '样品中的碳十四剩下原有量的四分之一。经过了几个半衰期？'),
      options: [pair('2', '2'), pair('4', '4'), pair('1', '1')],
      answer: 0,
      explain: pair('One half-life leaves 50%. The next leaves half of that, or 25%.', '第一次减半剩 50%，第二次再减半就剩 25%。')
    },
    {
      q: pair('Plants cover 20% more ground each week. What could make that model fail later?', '一片植物的覆盖面积每周增加 20%。什么情况会让这个模型以后不再适用？'),
      options: [pair('The plants run out of room.', '植物没有更多空间可生长。'), pair('The count starts at week 0.', '记录从第 0 周开始。'), pair('The factor stays at 1.20.', '每周的乘数保持 1.20。')],
      answer: 0,
      explain: pair('The model assumes the same percent repeats. Limited space can slow or stop growth.', '模型假设每周增长的百分比相同。空间不足可能让增长减慢或停止。')
    }
  ];

  Lab.ready(() => {
    // The catalog withholds upcoming lessons from the breadcrumb until publication.
    const crumb = Lab.$('.lab-nav .crumb');
    const pendingTopic = Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    if (crumb && !Lab.topic && pendingTopic) {
      const label = document.createElement('span');
      label.className = 't';
      label.dataset.en = '/ ' + pendingTopic.en;
      label.dataset.zh = '/ ' + pendingTopic.zh;
      label.textContent = '/ ' + Lab.L(pendingTopic);
      crumb.append(label);
    }

    const start = byId('start');
    const rate = byId('rate');
    const limit = byId('limit');
    const step = byId('step');
    const graph = byId('race-graph');
    const tableBody = byId('step-rows');
    const play = byId('play-race');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const autoPlay = !reducedMotion.matches && !Lab.collectAll;
    const state = { current: 0, playing: autoPlay };
    const onscreen = new Set();
    const raceBoard = Lab.$('.mosaic-exhibit');
    const raceResult = Lab.$('.race-result');
    let model, timer, graphScale, graphFrame, pointerId, drawStep = 0;

    function makeTiles(host, count) {
      const frag = document.createDocumentFragment();
      for (let i = 0; i < count; i++) {
        const tile = document.createElement('i');
        tile.className = 'tile';
        tile.style.setProperty('--tile-delay', (i % 11) * 5 + 'ms');
        frag.append(tile);
      }
      host.append(frag);
      return Array.from(host.children);
    }
    const fixedTiles = makeTiles(byId('fixed-field'), 132);
    const percentTiles = makeTiles(byId('percent-field'), 132);
    const carbonTiles = makeTiles(byId('carbon-tiles'), 64);
    function lightTiles(tiles, fill, previous = fill) {
      tiles.forEach((tile, i) => {
        const fraction = Math.max(0, Math.min(1, fill - i));
        const value = fraction.toFixed(4);
        if (tile.style.getPropertyValue('--lit') !== value) tile.style.setProperty('--lit', value);
        tile.classList.toggle('tile-added', fraction > 0 && i + fraction > previous + 1e-6);
      });
    }

    function buildModel(a, pct, n) {
      const b = (100 + pct) / 100;
      const rows = Array.from({ length: n + 1 }, (_, i) => ({
        fixed: a + 30 * i,
        percent: a * b ** i,
        change: i ? a * b ** (i - 1) * pct / 100 : null
      }));
      const peak = Math.max(...rows.map(row => Math.max(row.fixed, row.percent)));
      const scale = 5 * Math.ceil(peak / (fixedTiles.length * 5));
      const firstLead = rows.findIndex(row => row.percent > row.fixed + 1e-5);
      const overtakes = firstLead > 1 && rows.slice(1, firstLead).some(row => row.fixed > row.percent + 1e-5);
      return { a, pct, b, n, rows, peak, scale, firstLead, overtakes };
    }

    function setModel() {
      model = buildModel(+start.value, +rate.value, +limit.value);
      step.max = model.n;
      state.current = Math.min(model.n, state.current);
      rebuildTable();
      rebuildFactors();
      render(true);
    }

    function rebuildTable() {
      tableBody.replaceChildren(...model.rows.map((row, i) => {
        const tr = document.createElement('tr');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'percent-button';
        btn.textContent = i;
        btn.addEventListener('click', () => moveTo(i));
        tr.insertCell().append(btn);
        tr.insertCell().textContent = number(row.fixed);
        tr.insertCell().textContent = number(row.percent);
        tr.insertCell().textContent = row.change === null ? '—' : signed(row.change);
        return tr;
      }));
    }

    function rebuildFactors() {
      const strip = byId('factor-strip');
      const labels = [number(model.a), ...Array(model.n).fill('× ' + model.b.toFixed(2))];
      strip.replaceChildren(...labels.map(label => {
        const chip = document.createElement('span');
        chip.textContent = label;
        return chip;
      }));
      strip.firstElementChild.className = 'factor-start';
    }

    function leadMessage(n, run, lang = Lab.lang) {
      const { fixed, percent } = run.rows[n];
      if (Math.abs(percent - fixed) < 1e-5) return text.tie[lang];
      if (percent < fixed) return text.fixedLeads[lang];
      return (run.overtakes && n === run.firstLead ? text.crossing : text.percentLeads)[lang];
    }

    function leadDetail(n, run, lang = Lab.lang) {
      if (!n) return fmt(text.sameStart, { start: run.a }, lang);
      if (run.overtakes && n >= run.firstLead) return fmt(text.pulledAhead, { n: run.firstLead }, lang);
      const { fixed, percent } = run.rows[n];
      const gap = Math.abs(fixed - percent);
      return gap < 1e-5 ? '' : fmt(text.gap, { amount: gap < 0.005 ? '< 0.01' : number(gap) }, lang);
    }

    function stepMessage(n, run, lang = Lab.lang) {
      if (!n) return text.atStart[lang];
      const { change } = run.rows[n];
      return change ? fmt(change > 0 ? text.gained : text.lost, { amount: number(Math.abs(change)) }, lang) : text.steady[lang];
    }

    function graphText(n, run, lang = Lab.lang) {
      const row = run.rows[n];
      return fmt(text.graph, { n, fixed: number(row.fixed), percent: number(row.percent) }, lang);
    }

    function stepNarration(n, run, lang = Lab.lang) {
      return [
        graphText(n, run, lang),
        fmt(text.exponent, { start: run.a, factor: run.b.toFixed(2), n }, lang),
        stepMessage(n, run, lang),
        leadMessage(n, run, lang),
        leadDetail(n, run, lang)
      ].join(' ');
    }

    function factorRule({ pct, b }, lang = Lab.lang) {
      return fmt(pct > 0 ? text.factorUp : pct < 0 ? text.factorDown : text.factorSame, {
        rate: Math.abs(pct), factor: b.toFixed(2), keep: 100 + pct
      }, lang);
    }

    function equation(n, run, superscript = false) {
      const value = run.rows[n].percent;
      const equals = Math.abs(value - Number(value.toFixed(2))) < 1e-9 ? '=' : '≈';
      const power = superscript ? '<sup>' + n + '</sup>' : '^' + n;
      return 'y = ' + run.a + ' × ' + run.b.toFixed(2) + power + ' ' + equals + ' ' + number(value);
    }

    function render(instant = false) {
      const { a, pct, b, n, rows, scale } = model;
      const i = state.current;
      const { fixed, percent } = rows[i];
      const time = fmt(text.time, { n: i, limit: n });
      byId('race-time').textContent = time;
      byId('fixed-total').value = number(fixed);
      byId('percent-total').value = number(percent);
      byId('percent-rule').textContent = fmt(text.percent, { rate: signed(pct) });
      byId('mosaic-scale').textContent = fmt(text.scale, { unit: scale });
      byId('race-lead').textContent = leadMessage(i, model);
      byId('race-lead-detail').textContent = leadDetail(i, model);
      raceResult.classList.toggle('is-crossing', model.overtakes && i === model.firstLead);
      byId('fixed-field').parentElement.classList.toggle('is-ahead', fixed > percent + 0.00001);
      byId('percent-field').parentElement.classList.toggle('is-ahead', percent > fixed + 0.00001);
      const previous = rows[Math.max(0, i - 1)];
      lightTiles(fixedTiles, fixed / scale, previous.fixed / scale);
      lightTiles(percentTiles, percent / scale, previous.percent / scale);
      byId('start-out').value = a;
      byId('rate-out').value = signed(pct) + '%';
      rate.setAttribute('aria-valuetext', signed(pct) + '%');
      byId('limit-out').value = n;
      step.value = i;
      step.setAttribute('aria-valuetext', time);
      play.textContent = Lab.L(state.playing ? text.pause : i === n ? text.replay : text.play);
      byId('next-step').setAttribute('aria-disabled', String(i === n));

      byId('factor-rule').textContent = factorRule(model);
      [...byId('factor-strip').children].forEach((chip, j) => chip.classList.toggle('factor-used', j > 0 && j <= i));
      byId('active-equation').innerHTML = equation(i, model, true);
      byId('active-equation').setAttribute('aria-label', fmt(text.exponent, { start: a, factor: b.toFixed(2), n: i }) + ' ' + graphText(i, model));
      byId('step-note').textContent = stepMessage(i, model);
      [...tableBody.rows].forEach((row, j) => {
        const btn = row.querySelector('button');
        row.classList.toggle('current', j === i);
        btn.setAttribute('aria-current', String(j === i));
        btn.setAttribute('aria-label', fmt(text.row, { n: j }));
      });
      graph.setAttribute('aria-label', Lab.L(text.graphControl));
      graph.setAttribute('aria-valuemax', n);
      graph.setAttribute('aria-valuenow', i);
      graph.setAttribute('aria-valuetext', graphText(i, model));
      animateGraph(instant);
    }

    function graphBounds(width, run = model) {
      const raw = run.peak / 4;
      const base = 10 ** Math.floor(Math.log10(raw));
      const unit = [1, 2, 2.5, 5, 10].find(value => value * base >= raw) * base;
      const top = unit * Math.ceil(run.peak / unit);
      return { unit, top, left: top >= 1000 ? 51 : 37, right: width - 15 };
    }

    function drawGraph() {
      const w = graph.clientWidth;
      const h = graph.clientHeight;
      if (!model || !w || !h) return;
      const dpr = Math.min(devicePixelRatio || 1, 2.5);
      const pixelWidth = Math.round(w * dpr);
      const pixelHeight = Math.round(h * dpr);
      if (graph.width !== pixelWidth || graph.height !== pixelHeight) {
        graph.width = pixelWidth;
        graph.height = pixelHeight;
      }
      const ctx = graph.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const { unit, top, left, right } = graphBounds(w);
      const y0 = h - 25;
      const dx = (right - left) / model.n;
      const x = i => left + dx * i;
      const y = value => y0 - (y0 - 13) * value / top;
      graphScale = { left, dx };
      const style = getComputedStyle(graph);
      const color = name => style.getPropertyValue(name).trim();
      ctx.font = '700 14px Nunito, system-ui, sans-serif';
      ctx.lineWidth = 1;
      ctx.textAlign = 'right';
      for (let v = 0; v <= top; v += unit) {
        ctx.strokeStyle = color('--line');
        ctx.beginPath();
        ctx.moveTo(left, y(v));
        ctx.lineTo(right, y(v));
        ctx.stroke();
        ctx.fillStyle = color('--ink-2');
        ctx.fillText(number(v), left - 7, y(v) + 5);
      }
      const stride = Math.ceil(24 / dx);
      ctx.textAlign = 'center';
      for (let i = 0; i <= model.n; i++) {
        if (i !== model.n && (i % stride || (model.n - i) * dx < 24)) continue;
        ctx.fillText(i, x(i), h - 5);
      }
      ctx.strokeStyle = color('--ink-2');
      ctx.beginPath();
      ctx.moveTo(left, y(top));
      ctx.lineTo(left, y0);
      ctx.lineTo(right, y0);
      ctx.stroke();

      ctx.globalAlpha = 0.4;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x(drawStep), 8);
      ctx.lineTo(x(drawStep), y0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      function series(key, seriesColor) {
        const active = state.current;
        ctx.strokeStyle = seriesColor;
        ctx.fillStyle = seriesColor;
        for (const visited of [false, true]) {
          ctx.globalAlpha = visited ? 1 : 0.42;
          ctx.setLineDash(key === 'fixed' ? [6, 4] : []);
          ctx.lineWidth = visited ? 2.5 : 1.5;
          ctx.beginPath();
          ctx.moveTo(x(0), y(model.rows[0][key]));
          model.rows.slice(1, visited ? active + 1 : undefined).forEach((row, j) => ctx.lineTo(x(j + 1), y(row[key])));
          ctx.stroke();
        }
        ctx.setLineDash([]);
        model.rows.forEach((row, i) => {
          const r = (i === active ? 6 : 3.5) + (key === 'fixed' ? 1 : 0);
          const px = x(i);
          const py = y(row[key]);
          ctx.globalAlpha = i <= active ? 1 : 0.56;
          ctx.lineWidth = i === active ? 2.5 : 1.6;
          ctx.beginPath();
          if (key === 'fixed') ctx.rect(px - r, py - r, r * 2, r * 2);
          else {
            ctx.moveTo(px, py - r);
            ctx.lineTo(px + r, py);
            ctx.lineTo(px, py + r);
            ctx.lineTo(px - r, py);
            ctx.closePath();
          }
          // Open linear markers leave the smaller diamond visible at shared points.
          if (key === 'percent') ctx.fill();
          else ctx.stroke();
        });
        ctx.globalAlpha = 1;
      }
      series('fixed', color('--ex-amber'));
      series('percent', color('--ex-teal'));
    }

    function animateGraph(instant) {
      cancelAnimationFrame(graphFrame);
      const target = state.current;
      if (instant || reducedMotion.matches || Math.abs(drawStep - target) < 0.01 || !onscreen.has(graph)) {
        drawStep = target;
        drawGraph();
        return;
      }
      const from = drawStep;
      const began = performance.now();
      const frame = now => {
        const phase = Math.min(1, (now - began) / 230);
        drawStep = from + (target - from) * (1 - (1 - phase) ** 3);
        drawGraph();
        if (phase < 1) graphFrame = requestAnimationFrame(frame);
      };
      graphFrame = requestAnimationFrame(frame);
    }

    function schedule() {
      clearTimeout(timer);
      if (!state.playing || !onscreen.size || document.hidden) return;
      timer = setTimeout(() => {
        state.current += 1;
        if (state.current >= model.n) state.playing = false;
        render();
        schedule();
      }, 690);
    }

    function moveTo(n) {
      if (n === state.current && !state.playing) return;
      state.current = Math.max(0, Math.min(model.n, n));
      state.playing = false;
      render();
      schedule();
    }

    function toggleRace() {
      if (state.current === model.n) state.current = 0;
      state.playing = !state.playing;
      render();
      schedule();
    }
    play.addEventListener('click', toggleRace);
    byId('next-step').onclick = () => {
      if (state.current < model.n) moveTo(state.current + 1);
    };
    byId('reset-race').onclick = () => moveTo(0);
    byId('listen-step').onclick = () => {
      moveTo(state.current);
      Lab.speak(stepNarration(state.current, model));
    };
    step.oninput = () => moveTo(+step.value);
    for (const slider of [start, rate, limit]) {
      slider.oninput = () => {
        state.playing = false;
        setModel();
        schedule();
      };
    }
    function preset(pct) {
      start.value = 100;
      rate.value = pct;
      limit.value = 10;
      state.current = reducedMotion.matches ? (pct < 0 ? 3 : 6) : 0;
      state.playing = !reducedMotion.matches;
      setModel();
      raceBoard.scrollIntoView({ block: 'start', behavior: 'instant' });
      play.focus({ preventScroll: true });
      schedule();
    }
    byId('growth-preset').onclick = () => preset(20);
    byId('decay-preset').onclick = () => preset(-20);
    function selectGraphStep(event) {
      if (graphScale) moveTo(Math.round((event.clientX - graph.getBoundingClientRect().left - graphScale.left) / graphScale.dx));
    }
    graph.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      pointerId = event.pointerId;
      graph.setPointerCapture(pointerId);
      if (event.pointerType === 'mouse') selectGraphStep(event);
    });
    graph.addEventListener('pointermove', event => {
      if (event.pointerId === pointerId) selectGraphStep(event);
    });
    graph.addEventListener('pointerup', event => {
      if (event.pointerId === pointerId) selectGraphStep(event);
    });
    graph.addEventListener('lostpointercapture', () => { pointerId = undefined; });
    graph.addEventListener('keydown', event => {
      const moves = {
        ArrowRight: state.current + 1, ArrowUp: state.current + 1,
        ArrowLeft: state.current - 1, ArrowDown: state.current - 1,
        Home: 0, End: model.n, PageUp: state.current + 3, PageDown: state.current - 3
      };
      if (!Object.hasOwn(moves, event.key)) return;
      event.preventDefault();
      moveTo(moves[event.key]);
    });
    const raceObserver = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) onscreen.add(entry.target);
        else onscreen.delete(entry.target);
      }
      schedule();
    }, { threshold: 0.15 });
    raceObserver.observe(raceBoard);
    raceObserver.observe(graph);
    new ResizeObserver(drawGraph).observe(graph);
    window.addEventListener('labtheme', drawGraph);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', drawGraph);
    document.addEventListener('visibilitychange', schedule);

    const carbonAge = byId('carbon-age');
    const carbonLeft = byId('carbon-left');
    const carbonPlay = byId('play-carbon');
    const halve = byId('halve');
    let carbonPlaying = autoPlay;
    let carbonVisible = false;
    let carbonTimer;

    function carbonSummary(n, lang = Lab.lang) {
      return fmt(text.halfNarration, { n, left: number(100 / 2 ** n) }, lang);
    }

    function carbonYears(n, lang = Lab.lang) {
      return n ? fmt(text.halfTime, { years: number(Math.round(n * 5730)) }, lang) : text.halfTimeZero[lang];
    }

    function renderCarbon() {
      const n = +carbonAge.value;
      byId('carbon-step').value = n;
      carbonLeft.value = number(100 / 2 ** n) + '%';
      carbonAge.setAttribute('aria-valuetext', carbonSummary(n) + ' ' + carbonYears(n));
      byId('carbon-years').textContent = carbonYears(n);
      carbonPlay.textContent = Lab.L(carbonPlaying ? text.pause : n === 6 ? text.replay : text.play);
      halve.setAttribute('aria-disabled', String(n > 5));
      lightTiles(carbonTiles, 64 / 2 ** n);
    }

    function scheduleCarbon() {
      clearTimeout(carbonTimer);
      if (!carbonPlaying || !carbonVisible || document.hidden) return;
      carbonTimer = setTimeout(() => {
        const next = +carbonAge.value + 0.25;
        carbonAge.value = next;
        if (next === 6) carbonPlaying = false;
        renderCarbon();
        scheduleCarbon();
      }, +carbonAge.value === 0 ? 550 : 280);
    }

    function setCarbon(n) {
      carbonAge.value = n;
      carbonPlaying = false;
      renderCarbon();
      scheduleCarbon();
    }

    const carbonObserver = new IntersectionObserver(entries => {
      carbonVisible = entries[0].isIntersecting;
      scheduleCarbon();
    }, { threshold: 0.25 });
    carbonObserver.observe(Lab.$('.carbon-visual'));
    document.addEventListener('visibilitychange', scheduleCarbon);
    carbonPlay.onclick = () => {
      if (+carbonAge.value === 6) carbonAge.value = 0;
      carbonPlaying = !carbonPlaying;
      renderCarbon();
      scheduleCarbon();
    };
    carbonAge.oninput = () => setCarbon(+carbonAge.value);
    halve.onclick = () => {
      if (+carbonAge.value <= 5) setCarbon(+carbonAge.value + 1);
    };
    byId('carbon-reset').onclick = () => setCarbon(0);
    byId('listen-carbon').onclick = () => {
      setCarbon(+carbonAge.value);
      Lab.speak(carbonSummary(+carbonAge.value) + ' ' + carbonYears(+carbonAge.value));
    };
    reducedMotion.addEventListener('change', event => {
      if (!event.matches) return;
      setCarbon(+carbonAge.value);
      moveTo(state.current);
    });

    const quizEl = byId('quiz');
    Lab.quiz(quizEl, quiz, { count: quiz.length });
    const question = Lab.$('.qtext', quizEl);
    const feedback = Lab.$('.feedback', quizEl);
    const explanation = Lab.$('.explain', quizEl);
    const quizNext = Lab.$('.qnext', quizEl);
    const quizStatus = document.createElement('div');
    quizStatus.setAttribute('role', 'status');
    quizStatus.setAttribute('aria-atomic', 'true');
    feedback.before(quizStatus);
    quizStatus.append(feedback, explanation);
    question.tabIndex = -1;
    quizEl.addEventListener('click', event => {
      if (event.target === quizNext) question.focus();
      if (event.target.matches('.opt')) quizNext.focus();
    });
    const disclosures = [
      [Lab.$('.table-card'), text.showTable, text.hideTable],
      [Lab.$('.quiz-disclosure'), text.showQuiz, text.hideQuiz]
    ];
    for (const [details, show, hide] of disclosures) {
      const update = () => { details.firstElementChild.textContent = Lab.L(details.open ? hide : show); };
      details.addEventListener('toggle', update);
      Lab.onLang(update);
    }

    const pageTitle = pair('Changing by the Same Percent Each Step', '每步按相同百分比变化');
    const voiceLabel = pair('Read-aloud voice', '朗读声音');
    Lab.onLang(() => {
      document.title = Lab.L(pageTitle) + ' · ' + Lab.L(Lab.UI.home);
      for (const [selector, label] of [['.lab-theme', Lab.UI.theme], ['.lab-voice', voiceLabel]]) {
        const button = Lab.$(selector);
        button.title = Lab.L(label);
        button.setAttribute('aria-label', Lab.L(label));
      }
      for (const button of Lab.$$('.lab-lang button')) {
        button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang));
      }
      byId('general-equation').setAttribute('aria-label', Lab.L(text.generalEquation));
      Lab.$('.portrait img').alt = Lab.L(text.libbyAlt);
      Lab.$('.tree-photo img').alt = Lab.L(text.treeAlt);
      renderCarbon();
      if (model) render(true);
    });
    setModel();

    const languages = ['en', 'zh'];
    const readPairs = pairs => pairs.flatMap(item => languages.map(lang => [item[lang], lang]));
    function raceClips(run, n, lang) {
      const row = run.rows[n];
      return [
        fmt(text.time, { n, limit: run.n }, lang), fmt(text.row, { n }, lang),
        number(row.fixed), number(row.percent), row.change === null ? '' : signed(row.change),
        run.a, signed(run.pct) + '%', run.n, n, '× ' + run.b.toFixed(2),
        graphText(n, run, lang), stepNarration(n, run, lang), stepMessage(n, run, lang),
        leadMessage(n, run, lang), leadDetail(n, run, lang), equation(n, run)
      ];
    }
    function modelClips(run, lang) {
      const { unit, top } = graphBounds(600, run);
      const ticks = Array.from({ length: Math.round(top / unit) + 1 }, (_, i) => number(i * unit));
      return [
        ...ticks, factorRule(run, lang),
        fmt(text.percent, { rate: signed(run.pct) }, lang),
        fmt(text.scale, { unit: run.scale }, lang),
        ...run.rows.flatMap((_, n) => raceClips(run, n, lang))
      ];
    }
    Lab.readAll(() => {
      // Add controls, closed disclosures and live values to the shared block reader.
      const labels = Lab.$$('.percent-hero [data-zh], main [data-zh], .lab-nav [data-zh]').map(el =>
        pair(el.dataset.en || el.textContent, el.dataset.zh)
      );
      const fixedLabels = [text.play, text.pause, text.replay, text.steady, text.graphControl, text.libbyAlt, text.treeAlt,
        text.showTable, text.hideTable, text.showQuiz, text.hideQuiz, text.generalEquation, voiceLabel, Lab.UI.theme];
      const clips = languages.flatMap(lang => {
        const presets = [20, -20].map(pct => buildModel(100, pct, 10));
        const lines = [model, ...presets].flatMap(run => modelClips(run, lang));
        for (let pct = +rate.min; pct <= +rate.max; pct += +rate.step) {
          lines.push(fmt(text.percent, { rate: signed(pct) }, lang),
            factorRule({ pct, b: (100 + pct) / 100 }, lang));
        }
        for (let quarters = 0; quarters <= 24; quarters++) {
          const n = quarters / 4;
          lines.push(n, number(100 / 2 ** n) + '%', carbonSummary(n, lang), carbonYears(n, lang),
            carbonSummary(n, lang) + ' ' + carbonYears(n, lang));
        }
        return Array.from(new Set(lines.map(String)), clip => [clip, lang]);
      });
      return [...readPairs([...labels, ...fixedLabels]), ...clips];
    });
    if (Lab.collectAll) {
      const ui = Lab.UI;
      const bank = quiz.flatMap(item => [item.q, ...item.options, item.explain, Object.fromEntries(languages.map(lang =>
        [lang, ui.wrong[lang] + item.options[item.answer][lang]]
      ))]);
      const progress = [];
      for (const lang of languages) {
        for (let n = 0; n <= quiz.length; n++) {
          progress.push([fmt(ui.done, { s: n, t: quiz.length }, lang), lang]);
          if (n) progress.push([fmt(ui.q, { n, t: quiz.length }, lang), lang]);
        }
      }
      Lab.registerPool([...readPairs([...bank, ui.right, ui.nextQ, ui.again]), ...progress]);
    }
  });
})();
