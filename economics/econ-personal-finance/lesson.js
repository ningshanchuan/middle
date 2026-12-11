(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const L = Lab.L;
  const fill = (value, fields) => value.replace(/\{(\w+)\}/g, (_, key) => fields[key]);
  const number = value => Math.round(value).toLocaleString('en-US');
  let symbol = '$';
  const money = (value, unit = symbol) => (value < 0 ? '−' : '') + unit + number(Math.abs(value));
  const updateText = (id, value) => {
    if ($(id).textContent !== value) $(id).textContent = value;
  };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const color = name => getComputedStyle($('finance')).getPropertyValue(name).trim();

  function press(button, on) {
    button.classList.toggle('on', on);
    button.setAttribute('aria-pressed', String(on));
  }

  function canvasSize(canvas) {
    const { width: w, height: h } = canvas.getBoundingClientRect();
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(w * scale));
    const height = Math.max(1, Math.round(h * scale));
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    const g = canvas.getContext('2d');
    g.setTransform(scale, 0, 0, scale, 0, 0);
    g.clearRect(0, 0, w, h);
    return { g, w, h };
  }

  function watchPlot(canvas, draw) {
    let frame = 0;
    const schedule = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        draw();
      });
    };
    new ResizeObserver(schedule).observe(canvas.parentElement);
    addEventListener('labtheme', schedule);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', schedule);
    document.fonts.ready.then(schedule);
    return schedule;
  }

  function trace(g, points, stroke, width, dash = []) {
    if (points.length < 2) return;
    g.beginPath();
    points.forEach(([x, y], i) => i === 0 ? g.moveTo(x, y) : g.lineTo(x, y));
    g.strokeStyle = stroke;
    g.lineWidth = width;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.setLineDash(dash);
    g.stroke();
    g.setLineDash([]);
  }

  function axes(plot, opts) {
    const { g, w, h } = plot;
    const { left = 62, right = 24, maxX, maxY, xs, ys, xText = String, yText = String, ink, grid } = opts;
    const top = 16;
    const bottom = h - 30;
    const x = value => left + value / maxX * (w - left - right);
    const y = value => bottom - value / maxY * (bottom - top);
    g.font = '700 14px Nunito, system-ui, sans-serif';
    g.textBaseline = 'middle';
    g.textAlign = 'right';
    ys.forEach(value => {
      trace(g, [[left, y(value)], [w - right, y(value)]], grid, 1);
      g.fillStyle = ink;
      g.fillText(yText(value), left - 7, y(value));
    });
    g.textAlign = 'center';
    g.fillStyle = ink;
    xs.forEach(value => g.fillText(xText(value), x(value), bottom + 17));
    return { x, y };
  }

  const ROCKET = {
    compare: o('Start at {age}', '{age} 岁起步'),
    example: o('At this rate and daily amount, starting at 12 gives {early}. Starting at 22 gives {late}.', '按当前的存款金额和利率，12 岁起步可存到 {early}，22 岁起步可存到 {late}。'),
    double: o('At {rate}%, 72 ÷ {rate} gives about {years} years.', '年利率为 {rate}% 时，72 ÷ {rate}，约 {years} 年翻倍。'),
    zero: o('At 0% there is no doubling from interest.', '利率为 0 时，利息不会让钱翻倍。'),
    pause: o('Pause animation', '暂停动画'),
    resume: o('Resume animation', '继续动画')
  };

  function savings() {
    const canvas = $('rkCv');
    let settings, series, comparison;
    let progress = 1, started = false, frame = 0, last = null, paused = false, playing = false;

    function rocket(g, x, y, angle) {
      g.save();
      g.translate(x, y);
      g.rotate(angle);
      const plume = g.createLinearGradient(-33, 0, -6, 0);
      plume.addColorStop(0, '#70ffd800');
      plume.addColorStop(1, '#9effda');
      g.fillStyle = plume;
      g.beginPath();
      g.moveTo(-33, 0);
      g.quadraticCurveTo(-18, -7, -7, -3);
      g.lineTo(-7, 3);
      g.quadraticCurveTo(-18, 7, -33, 0);
      g.fill();
      g.fillStyle = '#91f1c7';
      g.beginPath();
      g.moveTo(-9, -2);
      g.lineTo(-11, -11);
      g.lineTo(3, -5);
      g.lineTo(3, 5);
      g.lineTo(-11, 11);
      g.closePath();
      g.fill();
      g.fillStyle = '#f1fbff';
      g.beginPath();
      g.moveTo(-10, -4);
      g.quadraticCurveTo(5, -10, 16, 0);
      g.quadraticCurveTo(5, 10, -10, 4);
      g.closePath();
      g.fill();
      g.fillStyle = '#316b9b';
      g.beginPath();
      g.arc(5, 0, 3.1, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }

    function draw() {
      if (!series) return;
      const plot = canvasSize(canvas);
      const { g, w, h } = plot;
      if (w < 100 || h < 50) return;
      const end = series.at(-1);
      const largest = Math.max(end.bal, comparison.at(-1).bal);
      const step = largest > 700000 ? 500000 : largest > 300000 ? 200000 : largest > 140000 ? 100000 : largest > 60000 ? 50000 : largest > 25000 ? 20000 : 10000;
      const maxY = Math.ceil(largest * 1.09 / step) * step;
      const { x, y } = axes(plot, {
        left: 63, maxX: 53, maxY, xs: w < 430 ? [0, 23, 38, 53] : [0, 10, 23, 38, 53],
        ys: [0, ...Array.from({ length: maxY / step }, (_, i) => (i + 1) * step)],
        xText: value => value === 53 ? L(o('Age 65', '65 岁')) : String(value + 12),
        yText: value => value ? symbol + (value >= 1000000 ? value / 1000000 + 'M' : value / 1000 + 'k') : '0',
        ink: '#d5e7f6', grid: '#afcad848'
      });
      const points = key => series.map((data, i) => [x(i), y(data[key])]);
      const total = points('bal'), deposits = points('put');
      const simAge = settings.start - 12 + (65 - settings.start) * progress;
      const index = Math.floor(simAge);
      const frac = simAge - index;
      const at = pts => {
        const [px, py] = pts[index], next = pts[Math.min(index + 1, 53)];
        return [px + frac * (next[0] - px), py + frac * (next[1] - py)];
      };
      const area = (upper, lower, paint) => {
        g.beginPath();
        [...upper, ...lower.slice().reverse()].forEach(([px, py], i) => i ? g.lineTo(px, py) : g.moveTo(px, py));
        g.closePath();
        g.fillStyle = paint;
        g.fill();
      };
      const gradient = g.createLinearGradient(0, 12, 0, h - 30);
      gradient.addColorStop(0, '#5ef9bc91');
      gradient.addColorStop(1, '#30cba82c');
      const baseline = [[x(0), y(0)], [x(53), y(0)]];
      area(deposits, baseline, '#558ee94a');
      area(total, deposits, '#5df2b728');
      const active = total.slice(0, index + 1).concat([at(total)]);
      area(active, deposits.slice(0, index + 1).concat([at(deposits)]), gradient);
      trace(g, comparison.map((data, i) => [x(i), y(data.bal)]), '#e1caff', 1.8, [6, 5]);
      trace(g, deposits, '#8ec4ff', 2.2);
      trace(g, total, '#70b39e', 1.5);
      trace(g, active, '#91f1c7', 3);
      const [px, py] = at(total);
      const [ax, ay] = total[Math.max(0, index - 1)];
      rocket(g, px, py, Math.atan2(py - ay, px - ax));
    }

    const schedule = watchPlot(canvas, draw);

    function buttonState() {
      $('rkPause').disabled = !playing;
      updateText('rkPause', L(paused ? ROCKET.resume : ROCKET.pause));
    }

    function tick(time) {
      frame = 0;
      if (!playing || paused) return;
      const elapsed = last === null ? 0 : Math.min(time - last, 60);
      last = time;
      progress = Math.min(1, progress + elapsed / 3200);
      draw();
      if (progress < 1) frame = requestAnimationFrame(tick);
      else {
        playing = false;
        buttonState();
      }
    }

    function stop() {
      cancelAnimationFrame(frame);
      frame = 0;
      playing = false;
      paused = false;
      progress = 1;
      buttonState();
    }

    function play() {
      stop();
      if (!reduced.matches) {
        playing = true;
        last = null;
        progress = 0;
        frame = requestAnimationFrame(tick);
        buttonState();
      }
      schedule();
    }

    function togglePause() {
      paused = !paused;
      if (paused) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else {
        last = null;
        frame = requestAnimationFrame(tick);
      }
      buttonState();
    }

    function update() {
      const start = $('sAge').valueAsNumber, daily = $('sDay').valueAsNumber, rate = $('sRate').valueAsNumber;
      settings = { start, daily, rate };
      const other = start < 22 ? 22 : 12;
      series = rkSeries(start, daily, rate);
      comparison = rkSeries(other, daily, rate);
      const { bal, put } = series.at(-1);
      updateText('vAge', String(start));
      updateText('vDay', money(daily));
      updateText('vRate', rate + '%');
      updateText('rkTotal', money(bal));
      updateText('rkPut', money(put));
      updateText('rkInterest', money(bal - put));
      updateText('rkCompare', fill(L(ROCKET.compare), { age: other }));
      updateText('rkCmp', fill(L(ROCKET.example), {
        early: money(rkSeries(12, daily, rate).at(-1).bal),
        late: money(rkSeries(22, daily, rate).at(-1).bal)
      }));
      updateText('r72', rate ? fill(L(ROCKET.double), { rate, years: (72 / rate).toFixed(1) }) : L(ROCKET.zero));
      buttonState();
      schedule();
    }

    const controls = [$('sAge'), $('sDay'), $('sRate')];
    controls.forEach(input => input.addEventListener('input', () => {
      started = true;
      stop();
      update();
    }));
    $('rkReplay').addEventListener('click', () => {
      started = true;
      play();
    });
    $('rkPause').addEventListener('click', togglePause);
    reduced.addEventListener('change', () => {
      if (reduced.matches) { stop(); schedule(); }
    });
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      if (!started) {
        started = true;
        play();
      }
    }, { threshold: 0.25 });
    observer.observe(canvas);
    return update;
  }

  const BUDGET = {
    buckets: { need: o('Needs', '必需开支'), want: o('Wants', '可选开支'), save: o('Savings', '储蓄') },
    income: o('{allowance} allowance + {work} from walking dogs', '{allowance} 零花钱 + {work} 遛狗收入'),
    none: o('No surprise bill', '没有意外开支'),
    planned: o('The plan leaves {amount} unassigned.', '这份计划还剩 {amount} 没有分配。'),
    over: o('This plan needs {amount} more than the available income.', '这份计划比现有收入多用 {amount}。'),
    reserve: o('{amount} is set aside for emergencies.', '已留出 {amount} 应急。'),
    bill: o('The bill uses {used} from emergency savings. {rest} comes from the rest of the budget.', '这笔开支动用 {used} 应急储蓄，其余 {rest} 由预算中的余额承担。'),
    gift: o('The gift costs {cost} and counts as a want. Emergency savings stay set aside.', '礼物花费 {cost}，计入可选开支。应急储蓄仍然保留。'),
    short: o('After the emergency savings, the plan is {amount} short. Try freeing up money from a want.', '用过应急储蓄后，计划还差 {amount}。试试先不买一件可选商品。'),
    star: o('★ Your plan covered the surprise and kept all four needs.', '★ 这份计划付清了意外开支，也保住了四项必需开支。'),
    surprises: [
      { price: 12, name: o('Lost library book', '遗失图书赔偿') },
      { price: 25, name: o('Flat bike tire', '自行车爆胎') },
      { price: 40, name: o('Cracked phone screen', '手机屏幕维修') },
      { price: 15, name: o('Last-minute birthday gift', '临时添置生日礼物'), optional: true }
    ]
  };

  function budgeting() {
    const picked = new Set(['lunch', 'bus', 'phone', 'sup', 'movie', 'snack', 'emer', 'bike']);
    const host = $('bcards'), select = $('surSelect');
    const fields = Object.entries(BUDGET.buckets).map(([category, title]) => {
      const field = document.createElement('fieldset');
      const legend = document.createElement('legend');
      field.append(legend);
      const items = BUD.filter(card => card.cat === category).map(card => {
        const row = document.createElement('label');
        const input = document.createElement('input');
        const name = document.createElement('span');
        const price = document.createElement('span');
        input.type = 'checkbox';
        input.checked = picked.has(card.k);
        input.dataset.key = card.k;
        price.className = 'pf-choice-price';
        row.append(input, name, price);
        field.append(row);
        return { card, name, price };
      });
      host.append(field);
      return { legend, title, items };
    });
    select.add(new Option('', ''));
    BUDGET.surprises.forEach((_, i) => select.add(new Option('', String(i))));

    function update() {
      const sums = { need: 0, want: 0, save: 0 };
      BUD.forEach(card => { if (picked.has(card.k)) sums[card.cat] += card.a; });
      const fund = picked.has('emer') ? BUD.find(card => card.k === 'emer').a : 0;
      const event = select.value === '' ? null : BUDGET.surprises[Number(select.value)];
      const cost = event?.price ?? 0;
      const used = event?.optional ? 0 : Math.min(cost, fund);
      const unassigned = 100 - sums.need - sums.want - sums.save - (cost - used);
      const segments = [sums.need + (event?.optional ? 0 : cost), sums.want + (event?.optional ? cost : 0), sums.save - used, Math.max(0, unassigned)];
      const denominator = Math.max(100, segments.reduce((a, b) => a + b, 0));
      $('bStack').querySelectorAll('i').forEach((bar, i) => { bar.style.width = segments[i] / denominator * 100 + '%'; });

      updateText('bIn', money(100));
      updateText('bNeed', money(segments[0]));
      updateText('bWant', money(segments[1]));
      updateText('bSave', money(segments[2]));
      updateText('bLeft', money(unassigned));
      updateText('bIncome', fill(L(BUDGET.income), { allowance: money(40), work: money(60) }));
      updateText('bMsg', fill(L(unassigned < 0 ? BUDGET.over : BUDGET.planned), { amount: money(Math.abs(unassigned)) }));
      let message = fill(L(BUDGET.reserve), { amount: money(fund) });
      if (event) {
        message = event.optional ? fill(L(BUDGET.gift), { cost: money(cost) }) :
          fill(L(BUDGET.bill), { used: money(used), rest: money(cost - used) });
        if (!event.optional && unassigned < 0) message = fill(L(BUDGET.short), { amount: money(-unassigned) });
        else if (used > 0 && sums.need === 50) message += ' ' + L(BUDGET.star);
      }
      updateText('surMsg', message);
    }

    function localize() {
      fields.forEach(({ legend, title, items }) => {
        legend.textContent = L(title);
        items.forEach(({ card, name, price }) => {
          name.textContent = card.e + ' ' + L(card.n);
          price.textContent = money(card.a);
        });
      });
      select.options[0].textContent = L(BUDGET.none);
      BUDGET.surprises.forEach(({ price, name }, i) => {
        select.options[i + 1].textContent = L(name) + ' · ' + money(price);
      });
      update();
    }

    host.addEventListener('change', ({ target }) => {
      const key = target.dataset.key;
      if (target.checked) picked.add(key);
      else picked.delete(key);
      update();
    });
    select.addEventListener('change', update);
    return localize;
  }

  const MODES = [
    { id: 'min', name: o('Minimum', '最低还款'), className: '', pattern: [] },
    { id: '50', name: o('$50/mo', '每月 $50'), className: 'dash', pattern: [8, 5] },
    { id: '100', name: o('$100/mo', '每月 $100'), className: 'dot', pattern: [2, 5] },
    { id: '200', name: o('$200/mo', '每月 $200'), className: 'double', pattern: [9, 4, 2, 4] },
    { id: 'full', name: o('In full', '全额还款'), className: 'dash', pattern: [15, 4] }
  ];
  const CREDIT = {
    month: o('{m} mo', '{m} 个月'),
    year: o('{y} yr {m} mo', '{y} 年 {m} 个月'),
    unpaid: o('Unpaid', '无法还清'),
    full: o('This example assumes a purchase grace period and full payment by the due date.', '本例假设消费有免息期，并在到期前全额还款。'),
    stalled: o('The payment is too small to reduce this starting balance. Interest keeps adding to it if the payment falls below the interest charged.', '还款额太小，无法减少这笔欠款。还款低于利息时，欠款还会增加。'),
    horizon: o('This plan extends beyond the model’s 600-month calculation.', '这种还款方式超过模型计算的 600 个月。'),
    model: o('This model assumes a fixed rate, with no fees or new purchases.', '模型采用固定利率，不计手续费和新增消费。'),
    difference: o('Paying $100 monthly cuts the model’s interest by {amount}.', '在模型中，每月还 100 美元可少付 {amount} 利息。'),
    yearRate: o('August {year}: {rate}%', '{year} 年 8 月：{rate}%')
  };
  const usd = value => money(value, '$');
  const duration = months => {
    if (!Number.isFinite(months)) return L(CREDIT.unpaid);
    if (months < 12) return fill(L(CREDIT.month), { m: months });
    return fill(L(CREDIT.year), { y: Math.floor(months / 12), m: months % 12 });
  };

  function credit() {
    const canvas = $('ccCv'), balanceInput = $('sBal'), rateInput = $('sApr');
    const selectors = [...$('paySeg').querySelectorAll('button')];
    let mode = 'min', results = [];

    function draw() {
      if (!results.length) return;
      const plot = canvasSize(canvas);
      if (plot.w < 100 || plot.h < 60) return;
      const { g } = plot;
      const longest = Math.max(12, ...results.filter(({ result }) => !result.never).map(({ result }) => result.path.length - 1));
      const interval = longest <= 24 ? 6 : longest <= 72 ? 12 : longest <= 144 ? 24 : 48;
      const maxX = Math.min(240, Math.ceil(longest / interval) * interval);
      const maxY = Math.ceil(balanceInput.valueAsNumber * 1.08 / 100) * 100;
      const xs = Array.from({ length: maxX / interval + 1 }, (_, i) => i * interval);
      const { x, y } = axes(plot, {
        right: 38, maxX, maxY, xs,
        ys: [0, maxY / 4, maxY / 2, maxY * 3 / 4, maxY],
        xText: value => value === maxX ? fill(L(CREDIT.month), { m: value }) : String(value),
        yText: usd, ink: color('--ink-2'), grid: color('--pf-plot-grid')
      });

      const renderLine = ({ id, pattern, result }) => {
        const active = id === mode;
        const ink = color('--pf-credit-' + id);
        const points = result.path.slice(0, maxX + 1).map((value, index) => [x(index), y(value)]);
        if (result.never && result.path.length < maxX && points.length > 1) {
          const last = points.at(-1);
          g.fillStyle = ink;
          g.beginPath();
          g.arc(...last, 3.5, 0, Math.PI * 2);
          g.fill();
        }
        trace(g, points, ink, active ? 4 : 1.9, pattern);
      };
      results.filter(run => run.id !== mode).forEach(renderLine);
      renderLine(results.find(run => run.id === mode));
    }

    const schedule = watchPlot(canvas, draw);

    function update() {
      const balance = balanceInput.valueAsNumber, rate = rateInput.valueAsNumber;
      results = MODES.map(plan => ({ ...plan, result: payoff(balance, rate, plan.id) }));
      const { result } = results.find(plan => plan.id === mode);
      const finite = Number.isFinite(result.months);
      updateText('vBal', usd(balance));
      updateText('vApr', rate.toFixed(2) + '%');
      updateText('ccM', duration(result.months));
      updateText('ccI', finite ? usd(result.interest) : '—');
      updateText('ccCost', finite ? usd(balance + result.interest) : '—');
      const stalled = mode !== 'min' && mode !== 'full' && Number(mode) <= balance * rate / 1200;
      updateText('ccMsg', L(mode === 'full' ? CREDIT.full : stalled ? CREDIT.stalled : result.never ? CREDIT.horizon : CREDIT.model));
      selectors.forEach(button => press(button, button.dataset.p === mode));
      const legend = MODES.map(({ id, name, className }) => {
        const span = document.createElement('span');
        span.className = ['legend-line', className, mode === id ? 'active' : ''].join(' ');
        span.style.setProperty('--legend', 'var(--pf-credit-' + id + ')');
        span.textContent = L(name);
        return span;
      });
      $('ccLegend').replaceChildren(...legend);
      schedule();
    }

    function localize() {
      const plans = ['min', '100', 'full'].map(id => {
        const name = MODES.find(plan => plan.id === id).name;
        return { name, ...payoff(1000, 21.19, id) };
      });
      $('ccExample').replaceChildren(...plans.map(({ name, months, interest }) => {
        const row = document.createElement('tr');
        [L(name), duration(months), usd(interest)].forEach(value => { row.insertCell().textContent = value; });
        return row;
      }));
      updateText('ccDifference', fill(L(CREDIT.difference), { amount: usd(plans[0].interest - plans[1].interest) }));
      update();
    }

    selectors.forEach(button => button.addEventListener('click', () => {
      mode = button.dataset.p;
      update();
    }));
    [balanceInput, rateInput].forEach(input => input.addEventListener('input', update));
    return localize;
  }

  function rateHistory() {
    const canvas = $('aprCv'), input = $('sYear');
    function draw() {
      const plot = canvasSize(canvas), { g, w } = plot;
      if (w < 100) return;
      const last = G19.v.length - 1, index = input.valueAsNumber - G19.y0;
      const { x, y } = axes(plot, {
        left: 45, maxX: last, maxY: 25,
        xs: w < 400 ? [0, 10, 20, 31] : [0, 5, 10, 15, 20, 25, 31],
        xText: value => G19.y0 + value,
        ys: [0, 5, 10, 15, 20, 25], yText: value => value + '%',
        ink: color('--ink-2'), grid: color('--pf-plot-grid')
      });
      const pink = color('--pf-credit-min');
      trace(g, G19.v.map((value, i) => [x(i), y(value)]), pink, 3);
      trace(g, [[x(index), y(0)], [x(index), y(G19.v[index])]], color('--ink-2'), 1, [4, 4]);
      g.beginPath();
      g.arc(x(index), y(G19.v[index]), 6, 0, Math.PI * 2);
      g.fillStyle = pink;
      g.fill();
    }

    const schedule = watchPlot(canvas, draw);
    function update() {
      const year = input.valueAsNumber;
      updateText('vYear', String(year));
      updateText('aprPoint', fill(L(CREDIT.yearRate), { year, rate: G19.v[year - G19.y0].toFixed(2) }));
      schedule();
    }
    input.addEventListener('input', update);
    return update;
  }

  const SCAN = {
    example: o('Sample scam.', '诈骗示例。'),
    ordinary: o('Routine message in this example.', '本例是普通通知。'),
    noClues: o('This example has no marked warning signs.', '这条例子没有标出的警示信号。'),
    clue: o('Clue {n}', '线索 {n}'),
    found: o('★ All ten messages explored.', '★ 已看完十条消息。')
  };
  function inspectMessages() {
    const picker = $('scSelect'), message = $('scMsg'), clues = $('scClues');
    const seen = new Set();
    SCAM.forEach((_, i) => picker.add(new Option('', String(i))));
    picker.value = '1';
    let active = 0;
    let visited = false;

    function show() {
      const index = Number(picker.value), item = SCAM[index];
      if (visited) seen.add(index);
      updateText('scFrom', L(item.f));
      updateText('scRes', L(item.scam ? SCAN.example : SCAN.ordinary) + ' ' + L(item.x));
      $('scPrev').disabled = index === 0;
      $('scNext').disabled = index === SCAM.length - 1;
      const fragments = L(item.m).split(/\[\[|\]\]/);
      const marks = [], buttons = [];
      message.replaceChildren(...fragments.map((part, i) => {
        if (i % 2 === 0) return document.createTextNode(part);
        const node = document.createElement('mark');
        node.textContent = part;
        marks.push(node);
        return node;
      }));

      function spotlight(index) {
        active = index;
        marks.forEach((mark, i) => mark.classList.toggle('active', i === active));
        buttons.forEach((button, i) => press(button, i === active));
      }

      marks.forEach((mark, i) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'btn ghost';
        button.textContent = fill(L(SCAN.clue), { n: i + 1 });
        button.setAttribute('aria-label', button.textContent + ': ' + mark.textContent);
        button.addEventListener('click', () => spotlight(i));
        buttons.push(button);
      });
      clues.replaceChildren(...buttons);
      spotlight(active);
      const note = seen.size === SCAM.length ? SCAN.found : marks.length ? null : SCAN.noClues;
      if (note) {
        const p = document.createElement('p');
        p.textContent = L(note);
        clues.append(p);
      }
    }

    function navigate(value) {
      picker.value = value;
      visited = true;
      active = 0;
      show();
    }

    picker.addEventListener('change', () => navigate(picker.value));
    $('scPrev').addEventListener('click', () => navigate(Number(picker.value) - 1));
    $('scNext').addEventListener('click', () => navigate(Number(picker.value) + 1));
    return () => {
      SCAM.forEach(({ f }, i) => { picker.options[i].textContent = (i + 1) + ' · ' + L(f); });
      show();
    };
  }

  function registerReadAloud() {
    const pair = value => [[value.en, 'en'], [value.zh, 'zh']];
    const clean = html => {
      const element = document.createElement('template');
      element.innerHTML = html;
      return element.content.textContent.trim().replace(/\s+/g, ' ');
    };
    const blocks = [...$('finance').querySelectorAll('[data-zh], [data-zh-html]')].map(element =>
      o(element.textContent.trim().replace(/\s+/g, ' '), clean(element.dataset.zhHtml || element.dataset.zh)));
    const formatPair = (value, fields) => o(fill(value.en, fields), fill(value.zh, fields));
    const allMessages = SCAM.flatMap(item => [
      item.f, o(item.m.en.replaceAll(/\[\[|\]\]/g, ''), item.m.zh.replaceAll(/\[\[|\]\]/g, '')),
      o((item.scam ? SCAN.example.en : SCAN.ordinary.en) + ' ' + item.x.en,
        (item.scam ? SCAN.example.zh : SCAN.ordinary.zh) + ' ' + item.x.zh)
    ]);
    const budgetExamples = [10, 12, 25, 40].flatMap(amount =>
      [BUDGET.planned, BUDGET.over, BUDGET.reserve, BUDGET.short].map(value => formatPair(value, { amount: usd(amount) })));
    const at65 = start => usd(rkSeries(start, 5, 6).at(-1).bal);
    const interestSaved = usd(payoff(1000, 21.19, 'min').interest - payoff(1000, 21.19, '100').interest);
    const fixed = [
      ...blocks, ...allMessages, ...budgetExamples, ...PHOTOS,
      ...Object.values(BUDGET.buckets), ...BUD.map(card => card.n), ...BUDGET.surprises.map(item => item.name),
      BUDGET.none, BUDGET.star, formatPair(BUDGET.income, { allowance: '$40', work: '$60' }),
      formatPair(BUDGET.bill, { used: '$10', rest: '$2' }),
      formatPair(BUDGET.gift, { cost: '$15' }),
      ...MODES.map(plan => plan.name), CREDIT.full, CREDIT.model, CREDIT.stalled, CREDIT.horizon, CREDIT.unpaid,
      formatPair(CREDIT.difference, { amount: interestSaved }),
      ...G19.v.map((rate, i) => formatPair(CREDIT.yearRate, { year: G19.y0 + i, rate: rate.toFixed(2) })),
      SCAN.noClues, SCAN.found, ...[1, 2, 3].map(n => formatPair(SCAN.clue, { n })),
      ROCKET.pause, ROCKET.resume, ROCKET.zero, formatPair(ROCKET.double, { rate: 6, years: 12 }),
      ...[12, 22].map(age => formatPair(ROCKET.compare, { age })),
      formatPair(ROCKET.example, { early: at65(12), late: at65(22) }),
      GALLERY.title, GALLERY.sub
    ];
    Lab.readAll(() => fixed.flatMap(pair));
    Lab.readAll(() => Lab.blockTexts($('finance')));
  }

  const GALLERY = {
    title: o('Money in the real world', '看看生活中的钱'),
    sub: o('Open a photo for a closer look, or play a short video on YouTube.', '点开照片仔细看，也可以到 YouTube 观看短片。'),
    fold: false
  };
  const media = [PHOTOS[1], PHOTOS[5], PHOTOS[2], PHOTOS[3], PHOTOS[4], PHOTOS[6], PHOTOS[0], PHOTOS[7]];
  const updates = [savings(), budgeting(), credit(), rateHistory(), inspectMessages()];
  document.querySelectorAll('#curSeg button').forEach(button => {
    button.addEventListener('click', () => {
      symbol = button.dataset.c;
      document.querySelectorAll('#curSeg button').forEach(option => press(option, option === button));
      updates[0]();
      updates[1]();
    });
  });
  document.querySelectorAll('.pf-control input').forEach(input => {
    const label = input.closest('label').querySelector('span');
    label.id = input.id + 'Label';
    input.setAttribute('aria-labelledby', label.id);
  });

  const gallery = $('gallery');
  let opener = null;
  function prepareGallery() {
    gallery.querySelectorAll('.lp-card').forEach((card, index) => {
      card.querySelector('.lp-credit').setAttribute('data-noread', '');
      const tile = card.querySelector('.lp-imgwrap');
      if (tile.querySelector('button')) return;
      const button = document.createElement('button');
      button.className = 'pf-media-open';
      button.type = 'button';
      button.setAttribute('aria-label', L(media[index]));
      button.setAttribute('aria-haspopup', 'dialog');
      button.addEventListener('click', () => { opener = button; });
      tile.append(button);
    });
  }
  new MutationObserver(prepareGallery).observe(gallery, { childList: true });
  function prepareLightbox(view) {
    view.setAttribute('role', 'dialog');
    view.setAttribute('aria-label', L(GALLERY.title));
    view.querySelector('.cap small')?.setAttribute('data-noread', '');
    if (!view.contains(document.activeElement)) view.querySelector('.x')?.focus();
  }
  const lightboxChanges = new MutationObserver((_, observer) => {
    const view = document.querySelector('.lp-view');
    if (view) prepareLightbox(view);
    else observer.disconnect();
  });
  new MutationObserver(records => {
    for (const { addedNodes, removedNodes } of records) {
      for (const node of addedNodes) {
        if (!node.matches?.('.lp-view')) continue;
        prepareLightbox(node);
        lightboxChanges.disconnect();
        lightboxChanges.observe(node, { childList: true });
      }
      if ([...removedNodes].some(node => node.matches?.('.lp-view'))) {
        lightboxChanges.disconnect();
        opener?.focus();
        opener = null;
      }
    }
  }).observe(document.body, { childList: true });
  LabPhotos.render(gallery, media, GALLERY);
  Lab.quiz($('quiz'), QUIZ, { count: 12 });
  Lab.sort($('sort'), SORT);
  registerReadAloud();
  Lab.onLang(lang => {
    updates.forEach(update => update());
    document.querySelectorAll('[data-pf-zh-label]').forEach(element =>
      element.setAttribute('aria-label', lang === 'zh' ? element.dataset.pfZhLabel : 'Payment plan'));
  });
  updates.forEach(update => update());
})();
