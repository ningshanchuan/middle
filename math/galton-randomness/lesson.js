(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const words = (en, zh) => ({ en, zh });
  const labels = [];
  const writers = new Map();
  const phrase = (en, zh) => {
    const pair = words(en, zh);
    labels.push(pair);
    return pair;
  };
  const showText = (id, pair) => {
    writers.set(id, pair);
    const text = Lab.L(pair);
    if ($(id).textContent !== text) $(id).textContent = text;
  };
  const visible = (id, on) => { $(id).hidden = !on; };
  const pressed = (id, on) => { $(id).setAttribute('aria-pressed', String(on)); };
  const busyButton = (id, busy) => {
    if (busy) $(id).setAttribute('aria-disabled', 'true');
    else $(id).removeAttribute('aria-disabled');
  };
  const focus = id => $(id).focus({ preventScroll: true });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const on = (id, handler) => { $(id).addEventListener('click', handler); };
  const formats = { en: new Intl.NumberFormat('en-US'), zh: new Intl.NumberFormat('zh-CN') };
  const number = value => formats[Lab.lang].format(value);
  const signed = value => value < 0 ? `−${number(-value)}` : value > 0 ? `+${number(value)}` : '0';
  // Announce activity milestones through the feedback regions. Counts remain available on demand.
  for (const id of ['marble-total', 'coin-total', 'coin-share', 'coin-gap', 'walk-steps', 'grain-bumps', 'gas-crossed']) {
    $(id).setAttribute('aria-live', 'off');
  }
  const svg = (tag, attributes = {}) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };

  function predict(prefix, callback, next) {
    const status = $(`${prefix}-status`);
    status.tabIndex = -1;
    for (const button of all(`[data-${prefix}-guess]`)) {
      button.addEventListener('click', () => {
        callback(button.dataset[`${prefix}Guess`]);
        focus($(next).getClientRects().length ? next : status.id);
      });
    }
  }

  function advance(from, to) {
    if (document.activeElement === $(from)) focus(to);
  }

  // A finite animation. Reset can cancel the frame, and reduced motion jumps to the final state.
  function animator() {
    let frame = 0;
    return {
      stop() { cancelAnimationFrame(frame); },
      run(duration, draw, finish) {
        this.stop();
        const start = performance.now();
        function tick(now) {
          const progress = reduce.matches ? 1 : Math.min(1, (now - start) / duration);
          draw(Math.max(0, progress));
          if (progress < 1) frame = requestAnimationFrame(tick);
          else finish();
        }
        if (reduce.matches) tick(start);
        else frame = requestAnimationFrame(tick);
      }
    };
  }

  function pascal(rows) {
    const triangle = [[1]];
    for (let row = 1; row <= rows; row++) {
      const previous = triangle[row - 1];
      triangle.push(Array.from({ length: row + 1 }, (_, bin) => (previous[bin - 1] || 0) + (previous[bin] || 0)));
    }
    return triangle;
  }

  // Both the bouncing animation and the histogram use the same sampled route.
  const board = (() => {
    const copy = {
      match: phrase('It landed where you guessed. Now try a marble shower!', '它落在了你猜的区域。接下来试试弹珠雨！'),
      miss: phrase('It landed in the other zone. Now try a marble shower!', '它落在了另一个区域。接下来试试弹珠雨！'),
      another: phrase('Each marble gets a fresh route.', '每颗弹珠都重新选择路线。'),
      falling: phrase('Follow the falling marbles.', '跟着下落的弹珠看。'),
      batch: phrase('Gold bars show your pile. The dashed line shows the average of many runs.', '金色柱子是这次的珠堆。虚线表示重复多轮后的平均数量。'),
      batchHidden: phrase('Compare the piles across the bins.', '比一比各条槽里的珠堆。'),
      changed: phrase('New setting, fresh board. Drop a batch to compare.', '新设置，空板面。再落一批弹珠比比看。'),
      clear: words('', '')
    };
    const motion = animator();
    const layout = $('peg-layout');
    const balls = $('moving-marbles');
    const trail = $('marble-trail');
    let rows = 8, right = .5, speed = 1, triangle, counts, bins;
    let guess, status, total, hit, pathCount, batchSeen, collectedBatch, busy, model, paths, lastSingle;

    const pegDepth = () => paths ? Math.max(143, rows * 24) : 143;
    const point = (row, bin) => [180 + (bin - row / 2) * 360 / (rows + 1), 27 + row * pegDepth() / rows];

    function build() {
      layout.replaceChildren();
      $('peg-board').setAttribute('viewBox', `0 0 360 ${pegDepth() + 33}`);
      triangle = pascal(rows);
      for (let row = 0; row < rows; row++) {
        for (let bin = 0; bin <= row; bin++) {
          const [x, y] = point(row, bin);
          layout.append(svg('path', { class: 'gal-track', d: `M${point(row + 1, bin).join(' ')} L${x} ${y} L${point(row + 1, bin + 1).join(' ')}` }));
        }
      }
      for (let row = 0; row < rows; row++) {
        for (let bin = 0; bin <= row; bin++) {
          const [x, y] = point(row, bin);
          const peg = svg(paths ? 'text' : 'circle', paths ? { x, y, class: 'gal-peg-count' } : { cx: x, cy: y, r: 3.4, fill: 'url(#peg-glint)' });
          if (paths) {
            peg.textContent = triangle[row][bin];
            if (triangle[row][bin] >= 100) {
              peg.setAttribute('textLength', '27');
              peg.setAttribute('lengthAdjust', 'spacingAndGlyphs');
            }
          }
          layout.append(peg);
        }
      }
      const funnel = svg('path', { d: 'M165 4h30l-8 12h-14Z', fill: '#7bb2a0', stroke: '#b5e0ce', 'stroke-width': .8 });
      layout.append(funnel);
      $('histogram').style.setProperty('--bins', rows + 1);
      bins = counts.map((_, index) => {
        const bin = document.createElement('div');
        bin.className = 'gal-bin';
        bin.innerHTML = `<div class="gal-bin-well"><span class="gal-bin-fill"></span></div><span class="gal-bin-routes"></span><b>${index}</b>`;
        bin.querySelector('.gal-bin-routes').textContent = paths ? triangle[rows][index] : '';
        bin.classList.toggle('is-center', rows === 8 && Math.abs(index - 4) <= 2 && !guess);
        return bin;
      });
      $('histogram').replaceChildren(...bins);
      chart();
    }

    function expected(bin) {
      return total * triangle[rows][bin] * right ** bin * (1 - right) ** (rows - bin);
    }

    function chart(updateTable = true) {
      const predictions = counts.map((_, bin) => expected(bin));
      const compare = collectedBatch && model;
      const top = Math.max(1, ...counts, ...(compare ? predictions : [])) * 1.08;
      $('predicted-line').setAttribute('points', compare && total ? predictions.map((value, index) =>
        `${(index + .5) * 360 / counts.length},${100 * (1 - value / top)}`).join(' ') : '');
      bins.forEach((bin, index) => {
        bin.style.setProperty('--observed', `${100 * counts[index] / top}%`);
        bin.classList.toggle('is-hit', index === hit);
      });
      $('marble-total').textContent = number(total);
      if (updateTable) $('bin-data').innerHTML = counts.map((count, bin) =>
        `<tr><th scope="row">${bin}</th><td>${number(count)}</td><td>${predictions[bin].toFixed(1)}</td>${paths ? `<td>${triangle[rows][bin]}</td>` : ''}</tr>`).join('');
    }

    function ui() {
      visible('board-guess', !guess);
      visible('board-controls', !!guess);
      visible('board-notes', !!guess);
      visible('drop-many', pathCount > 0 || batchSeen);
      visible('drop-one', batchSeen);
      visible('board-why', batchSeen);
      visible('board-options', batchSeen);
      visible('board-key', collectedBatch);
      visible('prediction-key', model && collectedBatch);
      visible('board-data', total > 0 && !busy);
      busyButton('drop-one', busy);
      busyButton('drop-many', busy);
      busyButton('drop-settings', busy);
      for (const id of ['peg-rows', 'right-chance', 'fall-speed', 'show-paths']) $(id).disabled = busy;
      $('rows-value').textContent = rows;
      $('chance-value').textContent = `${Math.round(right * 100)}%`;
      $('speed-value').textContent = `${speed}×`;
      $('right-chance').setAttribute('aria-valuetext', $('chance-value').textContent);
      $('fall-speed').setAttribute('aria-valuetext', $('speed-value').textContent);
      pressed('show-model', model);
      pressed('show-paths', paths);
      visible('path-axis', paths);
      visible('path-table-head', paths);
      showText('board-status', status);
      visible('last-single', lastSingle !== null);
      $('last-bounce-count').textContent = lastSingle ?? '';
    }

    function clear(preserveControls = false) {
      motion.stop();
      total = 0; hit = -1; pathCount = 0; lastSingle = null; collectedBatch = false; busy = false;
      if (!preserveControls) {
        rows = 8; right = .5; speed = 1; guess = ''; batchSeen = false; model = true; paths = false;
        $('peg-rows').value = rows;
        $('right-chance').value = 50;
        $('fall-speed').value = speed;
        $('board-options').open = false;
        $('board-data').open = false;
      }
      status = preserveControls ? copy.changed : copy.clear;
      counts = Array(rows + 1).fill(0);
      balls.replaceChildren();
      balls.append(svg('circle', { cx: 180, cy: 9, r: 5.3, fill: 'url(#marble-glint)' }));
      trail.removeAttribute('d');
      build();
      ui();
    }

    function sample() {
      let bin = 0;
      const route = [[180, 8], point(0, 0)];
      for (let row = 1; row <= rows; row++) {
        if (Math.random() < right) bin++;
        route.push(point(row, bin));
      }
      return { route, bin };
    }

    function drop(size) {
      if (busy) return;
      busy = true;
      status = copy.falling;
      bins.forEach(bin => bin.classList.remove('is-center'));
      trail.removeAttribute('d');
      balls.replaceChildren();
      const drops = Array.from({ length: size }, sample);
      const onScreen = Math.min(size, 38);
      const marbles = drops.slice(0, onScreen).map((drop, index) => {
        const element = svg('circle', { r: size === 1 ? 5.2 : 3.6, fill: 'url(#marble-glint)', visibility: 'hidden' });
        balls.append(element);
        return { ...drop, element, start: size === 1 ? 0 : index / (onScreen - 1) * .58 };
      });
      const countThrough = (target, final = false) => {
        total += target - counted;
        for (; counted < target; counted++) counts[drops[counted].bin]++;
        chart(final);
      };
      let counted = 0;
      ui();
      motion.run((size === 1 ? 830 : 2720) / speed, progress => {
        for (const marble of marbles) {
          const life = (progress - marble.start) / (size === 1 ? 1 : .42);
          if (life < 0 || life >= 1) { marble.element.setAttribute('visibility', 'hidden'); continue; }
          const ticks = life * (marble.route.length - 1);
          const step = Math.floor(ticks), t = ticks - step;
          const [x, y] = marble.route[step], [nextX, nextY] = marble.route[step + 1];
          const px = x + (nextX - x) * t;
          const py = y + (nextY - y) * t * t - 1.5 * Math.sin(Math.PI * t);
          marble.element.setAttribute('cx', px);
          marble.element.setAttribute('cy', py);
          marble.element.setAttribute('visibility', 'visible');
          if (size === 1) trail.setAttribute('d', `M${marble.route.slice(0, step + 1).map(p => p.join(' ')).join(' L')} L${px} ${py}`);
        }
        const target = Math.floor(size * Math.max(0, (progress - .42) / .58));
        if (size > 1 && target > counted) countThrough(target);
      }, () => {
        busy = false;
        if (size === 1) {
          const { route, bin } = drops[0];
          hit = bin;
          lastSingle = bin;
          balls.append(svg('circle', { cx: route.at(-1)[0], cy: route.at(-1)[1], r: 4.8, fill: 'url(#marble-glint)' }));
          trail.setAttribute('d', `M${route.map(p => p.join(' ')).join(' L')}`);
          const inMiddle = Math.abs(bin - rows / 2) <= rows / 4;
          status = pathCount ? copy.another : (guess === 'middle') === inMiddle ? copy.match : copy.miss;
          pathCount++;
        } else {
          hit = -1;
          batchSeen = true;
          collectedBatch = true;
          status = model ? copy.batch : copy.batchHidden;
        }
        countThrough(size, true);
        ui();
        advance('board-status', 'drop-many');
      });
    }

    predict('board', key => { guess = key; drop(1); }, 'drop-many');
    on('drop-one', () => drop(1));
    on('drop-many', () => drop(200));
    on('drop-settings', () => {
      if (busy) return;
      // Return to the board so the new pile is visible even on a short screen.
      $('drop-many').focus();
      drop(200);
    });
    on('board-reset', () => { clear(); all('[data-board-guess]')[0].focus(); });
    $('peg-rows').addEventListener('input', event => { rows = +event.target.value; clear(true); });
    $('right-chance').addEventListener('input', event => { right = +event.target.value / 100; clear(true); });
    $('fall-speed').addEventListener('input', event => { speed = +event.target.value; ui(); });
    on('show-model', () => { model = !model; if (!busy && collectedBatch) status = model ? copy.batch : copy.batchHidden; ui(); chart(); });
    on('show-paths', () => { paths = !paths; build(); ui(); });
    $('board-data').addEventListener('toggle', () => { if ($('board-data').open) chart(); });
    clear();
    return { render: () => { ui(); chart(); } };
  })();

  const routes = (() => {
    const host = $('path-board');
    const copy = {
      routes: [phrase('Right, left, left. That’s one route.', '右、左、左。找到第一条路线。'),
        phrase('Left, right, left. That’s a second route to the same bin.', '左、右、左。第二条路线也到了同一槽。'),
        phrase('Left, left, right. All three routes reach the star.', '左、左、右。三条路线都到了星星所在的槽。')],
      match: phrase('★ You found all three, just as you guessed.', '★ 一共三条，和你猜的一样。'),
      reveal: phrase('★ You found all three. Moving the right bounce makes a new route.', '★ 找齐了三条。把向右的一步换个位置，就有一条新路线。'),
      next: phrase('Trace next route', '描下一条路线'),
      again: phrase('Trace them again', '再描一遍路线')
    };
    const directions = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const motion = animator();
    const point = (row, bin) => [180 + (bin - row / 2) * 90, 24 + row * 46];
    let count = 0, guess = '', status = words('', ''), complete = false;

    function draw(animate = false) {
      host.replaceChildren();
      const trace = [];
      for (let row = 0; row < 3; row++) {
        for (let bin = 0; bin <= row; bin++) {
          host.append(svg('path', { class: 'gal-track', d: `M${point(row + 1, bin).join(' ')} L${point(row, bin).join(' ')} L${point(row + 1, bin + 1).join(' ')}` }));
        }
      }
      for (const moves of directions.slice(0, count)) {
        let bin = 0;
        const route = [point(0, 0), ...moves.map((right, row) => point(row + 1, bin += right))];
        const node = svg('path', { d: `M${route.map(p => p.join(' ')).join(' L')}`, class: 'gal-past-route' });
        host.append(node);
        trace.push(node);
      }
      if (trace.length) trace.at(-1).setAttribute('class', 'gal-current-route');
      const triangle = pascal(3);
      for (let row = 0; row <= 3; row++) {
        for (let bin = 0; bin <= row; bin++) {
          const [x, y] = point(row, bin);
          host.append(svg('circle', { cx: x, cy: y, r: complete && row < 3 ? 12 : 5, fill: complete && row < 3 ? '#2d6458' : '#9fe0cf' }));
          if (complete && row < 3) {
            const label = svg('text', { x, y, class: 'gal-peg-count' });
            label.textContent = triangle[row][bin];
            host.append(label);
          }
        }
      }
      const star = svg('text', { x: 135, y: 183, fill: '#ffda82', 'text-anchor': 'middle', 'font-size': 21 });
      star.textContent = '★';
      host.append(star);
      all('#path-counts span').forEach((node, bin) => { node.textContent = complete ? triangle[3][bin] : bin === 1 && count ? count : '·'; });
      if (animate) {
        const line = trace.at(-1), length = line.getTotalLength();
        line.style.strokeDasharray = length;
        line.style.strokeDashoffset = length;
        motion.run(350, progress => { line.style.strokeDashoffset = (1 - progress) * length; }, () => {});
      }
    }

    function ui() {
      visible('path-guesses', !guess);
      visible('path-controls', !!guess);
      visible('path-why', complete);
      showText('path-next', count === 3 ? copy.again : copy.next);
      showText('path-status', status);
      showText('path-result', complete ? (guess === '3' ? copy.match : copy.reveal) : words('', ''));
    }

    function next() {
      count = count % 3 + 1;
      complete = count === 3;
      status = copy.routes[count - 1];
      draw(true);
      ui();
    }
    predict('path', key => { guess = key; next(); }, 'path-next');
    on('path-next', next);
    on('path-reset', () => {
      motion.stop();
      guess = ''; count = 0; complete = false; status = words('', '');
      draw(); ui(); all('[data-path-guess]')[0].focus();
    });
    draw();
    ui();
    return { render: ui };
  })();

  function canvasView(id, draw) {
    const canvas = $(id), context = canvas.getContext('2d');
    let width = 0, height = 0;
    function paint() {
      if (!width || !height) return;
      context.clearRect(0, 0, width, height);
      draw(context, width, height);
    }
    new ResizeObserver(([entry]) => {
      ({ width, height } = entry.contentRect);
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      paint();
    }).observe(canvas);
    return paint;
  }

  const coin = (() => {
    const copy = {
      ready: phrase('Ready to flip', '等待抛币'),
      heads: phrase('Heads', '正面'), tails: phrase('Tails', '反面'),
      flipping: phrase('Watch the coin’s trail jump with each flip.', '看曲线怎样随着每次抛币上下变化。'),
      short: phrase('That’s 12 flips. Keep flipping to test your guess.', '抛了 12 次。接着抛，验证一下你的猜测。'),
      long: phrase('This time 3,000 flips came closer to half.', '这次抛 3,000 次的结果更接近一半。'),
      matched: phrase('You picked it! The longer run came closer to half.', '猜中了！抛得更多的那一组更接近一半。'),
      shortWins: phrase('This time 12 flips came closer. Try again and compare.', '这次抛 12 次的结果更接近一半。再玩一轮比比看。'),
      shortMatched: phrase('You called this run. The 12 flips came closer this time.', '这次被你猜中了：抛 12 次的结果更接近一半。'),
      tied: phrase('Both runs came equally close. Try another run.', '这次两组和一半的差距相同。再试一轮看看。'),
      gap: phrase('The dashed guide marks zero. A positive gap means heads is ahead.', '虚线代表 0。次数差为正，表示正面次数更多。'),
      share: phrase('Watch the gold line. The dashed guide marks 50% heads.', '看金色曲线的起伏。虚线表示正面比例为 50%。'),
      showGap: phrase('Plot the count gap', '画出次数差'),
      showShare: phrase('Plot the heads share', '画出正面比例')
    };
    const motion = animator();
    let flips = [], heads = 0, count = 0, guess = '', last = null, gap = false, busy = false;
    let shortHeads = 0, limit = 5, status = words('', '');
    const percent = (part, whole) => `${(100 * part / whole).toFixed(1)}%`;
    const paint = canvasView('coin-chart', (ctx, width, height) => {
      const modelY = value => 7 + (1 - value) * (height - 14);
      ctx.strokeStyle = '#a0c2b985';
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(0, modelY(.5)); ctx.lineTo(width, modelY(.5)); ctx.stroke();
      ctx.setLineDash([]);
      if (!count) return;
      const span = count > 12 ? 3000 : 12;
      const y = sample => modelY(gap ? (.5 + sample.gap / (2 * limit)) : sample.share);
      const stride = Math.max(1, Math.floor(count / width));
      ctx.beginPath();
      for (let i = 0; i < count; i += stride) ctx.lineTo(i / (span - 1) * (width - 5), y(flips[i]));
      const x = (count - 1) / (span - 1) * (width - 5), lastY = y(flips[count - 1]);
      ctx.lineTo(x, lastY);
      ctx.strokeStyle = '#ffda82'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#ffda82'; ctx.beginPath(); ctx.arc(x, lastY, 3.5, 0, Math.PI * 2); ctx.fill();
    });

    function metrics() {
      $('coin-face').textContent = last === null ? '•' : last ? '●' : '✦';
      showText('coin-last', last === null ? copy.ready : last ? copy.heads : copy.tails);
      $('coin-total').textContent = number(count);
      $('coin-share').textContent = count ? percent(heads, count) : '—';
      $('coin-gap').textContent = count ? signed(2 * heads - count) : '—';
      $('coin-high').textContent = gap ? signed(limit) : '100%';
      $('coin-mid').textContent = gap ? '0' : '50%';
      $('coin-low').textContent = gap ? signed(-limit) : '0%';
    }

    function ui() {
      visible('coin-guesses', !guess);
      visible('coin-controls', !!guess);
      visible('coin-long', count >= 12 && count < 3000);
      visible('coin-toggle', count >= 3000 && !busy);
      visible('coin-why', count >= 3000 && !busy);
      visible('coin-gap-stat', count >= 3000);
      busyButton('coin-long', busy);
      showText('coin-toggle', gap ? copy.showShare : copy.showGap);
      showText('coin-status', status);
      showText('coin-caption', gap ? copy.gap : copy.share);
      metrics();
      if (count >= 3000) {
        $('coin-short-share').textContent = percent(shortHeads, 12);
        $('coin-long-share').textContent = percent(heads, count);
      }
    }

    function run(target) {
      if (busy || count >= target) return;
      const start = count;
      busy = true;
      status = copy.flipping;
      ui();
      function simulate(end) {
        if (end === count) return;
        for (; count < end; count++) {
          last = Math.random() < .5;
          heads += Number(last);
          const diff = 2 * heads - count - 1;
          limit = Math.max(limit, Math.ceil(Math.abs(diff) / 5) * 5);
          flips.push({ share: heads / (count + 1), gap: diff });
        }
        metrics(); paint();
      }
      motion.run(target === 12 ? 800 : 1850, progress => simulate(start + Math.floor(progress * (target - start))), () => {
        busy = false;
        if (target === 12) { shortHeads = heads; status = copy.short; }
        else {
          const shortGap = Math.abs(2 * shortHeads - 12) * (target / 12);
          const longGap = Math.abs(2 * heads - target);
          if (longGap < shortGap) status = guess === 'long' ? copy.matched : copy.long;
          else if (longGap > shortGap) status = guess === 'short' ? copy.shortMatched : copy.shortWins;
          else status = copy.tied;
        }
        const source = target === 12 ? 'coin-status' : 'coin-long';
        const hadFocus = document.activeElement === $(source);
        ui();
        if (hadFocus) focus(target === 12 ? 'coin-long' : 'coin-toggle');
      });
    }
    predict('coin', key => { guess = key; run(12); }, 'coin-long');
    on('coin-long', () => run(3000));
    on('coin-toggle', () => { gap = !gap; ui(); paint(); });
    on('coin-reset', () => {
      motion.stop();
      flips = []; heads = 0; count = 0; guess = ''; last = null; gap = false; limit = 5; busy = false; status = words('', '');
      ui(); paint(); all('[data-coin-guess]')[0].focus();
    });
    ui();
    return { render: ui };
  })();

  const tau = Math.PI * 2;
  const dot = (ctx, x, y, radius) => { ctx.beginPath(); ctx.arc(x, y, radius, 0, tau); ctx.fill(); };
  const line = (ctx, points) => {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.stroke();
  };

  const walk = (() => {
    const copy = {
      walking: phrase('Follow one dot as it picks a new direction each step.', '跟着一个小点看。它每一步都重新随机选方向。'),
      releasing: phrase('Here come 1,000 dots from the same spot.', '1,000 个小点从同一处出发了。'),
      one: phrase('One dot zigzagged. Release the crowd from the same spot.', '一个点走出了折线。现在从同一处放出一群点。'),
      spread: phrase('The dots spread in all directions. Each dot still takes random steps.', '小点向四周散开。每个小点仍在随机选方向。'),
      matched: phrase('Just as you guessed, the crowd spread around the starting point.', '和你猜的一样，小点从起点向四周散开。')
    };
    const motion = animator(), stepLimit = 64;
    const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    let guess = '', actors = [[0, 0]], history = [[0, 0]], count = 0, busy = false, tried = false, cloud = false;
    let reachX = 19, reachY = 17;
    let status = words('', '');
    const paint = canvasView('walk-canvas', (ctx, width, height) => {
      const unit = Math.min((width / 2 - 8) / reachX, (height * .47 - 8) / reachY);
      const centerX = width / 2, centerY = height * .53;
      const screen = ([x, y]) => [centerX + x * unit, centerY + y * unit];
      ctx.strokeStyle = '#8ab7aa40';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(centerX, centerY, 8 * unit, 0, tau); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#daf7ed';
      line(ctx, [[centerX - 7, centerY], [centerX + 7, centerY]]);
      line(ctx, [[centerX, centerY - 7], [centerX, centerY + 7]]);
      if (actors.length > 1) {
        ctx.fillStyle = '#a8e7d05c';
        for (const actor of actors) dot(ctx, ...screen(actor), 2.3);
      }
      ctx.strokeStyle = '#ffda82'; ctx.lineWidth = 1.6;
      line(ctx, history.map(screen)); ctx.lineWidth = 1;
      ctx.fillStyle = '#ffda82'; dot(ctx, ...screen(actors[0]), 4.2);
    });

    function ui() {
      visible('walk-guesses', !guess);
      visible('walk-controls', !!guess);
      visible('walk-many', tried);
      visible('walk-why', cloud);
      busyButton('walk-many', busy);
      $('walk-steps').textContent = count;
      showText('walk-status', status);
    }

    function run(size) {
      if (busy) return;
      actors = Array.from({ length: size }, () => [0, 0]);
      history = [[0, 0]]; count = 0; busy = true;
      reachX = 19; reachY = 17;
      status = size === 1 ? copy.walking : copy.releasing;
      ui(); paint();
      motion.run(size === 1 ? 2000 : 2750, progress => {
        const until = Math.floor(progress * stepLimit);
        if (count === until) return;
        for (; count < until; count++) {
          for (const actor of actors) {
            const [dx, dy] = directions[Math.floor(Math.random() * directions.length)];
            actor[0] += dx; actor[1] += dy;
            reachX = Math.max(reachX, Math.abs(actor[0]));
            reachY = Math.max(reachY, Math.abs(actor[1]));
          }
          history.push([...actors[0]]);
        }
        $('walk-steps').textContent = count;
        paint();
      }, () => {
        busy = false; tried = true;
        cloud ||= size > 1;
        if (cloud) $('walk-outside').textContent = number(actors.filter(([x, y]) => x * x + y * y > 64).length);
        status = size === 1 ? copy.one : guess === 'spread' ? copy.matched : copy.spread;
        ui();
        advance('walk-status', 'walk-many');
      });
    }

    predict('walk', key => { guess = key; run(1); }, 'walk-many');
    on('walk-many', () => run(1000));
    on('walk-reset', () => {
      motion.stop();
      guess = ''; actors = [[0, 0]]; history = [[0, 0]]; count = 0; busy = false; tried = false; cloud = false;
      reachX = 19; reachY = 17;
      status = words('', ''); ui(); paint(); all('[data-walk-guess]')[0].focus();
    });
    ui();
    return { render: ui };
  })();

  const grain = (() => {
    const copy = {
      bumping: phrase('Watch for the bright dot that bumps the speck.', '看哪个亮点会撞上小颗粒。'),
      one: phrase('One bump moved the speck. Try twelve more.', '撞一下，小颗粒就挪动了。再试十二下。'),
      jiggle: phrase('Bumps from different sides make the speck change direction.', '来自不同方向的撞击让小颗粒不断改变方向。'),
      matched: phrase('You guessed it! The speck jiggled in different directions.', '猜中了！小颗粒朝不同方向抖动。')
    };
    const motes = Array.from({ length: 34 }, (_, index) => [(index * .618) % 1, (index * .429 + .11) % 1]);
    const motion = animator();
    let guess = '', history = [[0, 0]], point = [0, 0], bumps = 0, impact = null, busy = false;
    let status = words('', '');
    const paint = canvasView('grain-canvas', (ctx, width, height) => {
      const scale = Math.min(width, height) * .34;
      const camera = point.map(value => Math.sign(value) * Math.max(0, Math.abs(value) - .53));
      const screen = ([x, y]) => [width / 2 + (x - camera[0]) * scale, height * .55 + (y - camera[1]) * scale];
      ctx.fillStyle = '#a4e6cf61';
      for (const [x, y] of motes) {
        const turn = bumps * .014;
        dot(ctx, ((x + turn) % 1) * width, 30 + ((y + turn * .7) % 1) * (height - 35), 1.7);
      }
      const [x, y] = screen(point);
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#ffda829c';
      ctx.setLineDash([3, 4]); line(ctx, [...history, point].map(screen)); ctx.setLineDash([]);
      if (impact) {
        ctx.fillStyle = '#c0ffec'; dot(ctx, ...screen(impact), 4.2);
      }
      const glow = ctx.createRadialGradient(x - 4, y - 5, 1, x, y, 19);
      glow.addColorStop(0, '#fff1ba'); glow.addColorStop(1, '#cb802d');
      ctx.fillStyle = glow; dot(ctx, x, y, 14);
      ctx.lineWidth = 1; ctx.strokeStyle = '#ffe099'; ctx.stroke();
    });

    function ui() {
      visible('grain-guesses', !guess);
      visible('grain-controls', !!guess);
      visible('grain-run', bumps > 0);
      visible('grain-why', bumps >= 13);
      busyButton('grain-run', busy);
      $('grain-bumps').textContent = number(bumps);
      showText('grain-status', status);
    }

    function run(size) {
      if (busy) return;
      busy = true;
      status = copy.bumping;
      ui();
      const start = [...point];
      const steps = Array.from({ length: size }, () => Math.random() * tau);
      const origin = bumps;
      let committed = 0;
      motion.run(size === 1 ? 450 : 2700, progress => {
        const index = Math.min(size - 1, Math.floor(progress * size));
        while (committed < index) {
          const angle = steps[committed++];
          start[0] += Math.cos(angle) * .2; start[1] += Math.sin(angle) * .2;
          history.push([...start]);
          if (history.length > 25) history.shift();
        }
        const phase = progress * size - index;
        const dx = Math.cos(steps[index]), dy = Math.sin(steps[index]);
        const push = Math.max(0, (phase - .5) * .4);
        point = [start[0] + dx * push, start[1] + dy * push];
        const offset = .72 - Math.min(1, phase * 2) * .49;
        impact = phase < .7 ? [start[0] - dx * offset, start[1] - dy * offset] : null;
        bumps = origin + index + Number(phase >= .5);
        $('grain-bumps').textContent = number(bumps);
        paint();
      }, () => {
        history.push([...point]);
        if (history.length > 25) history.shift();
        busy = false;
        status = bumps === 1 ? copy.one : guess === 'jitter' ? copy.matched : copy.jiggle;
        ui();
        advance('grain-status', 'grain-run');
      });
    }

    predict('grain', key => { guess = key; run(1); }, 'grain-run');
    on('grain-run', () => run(12));
    on('grain-reset', () => {
      motion.stop(); guess = ''; history = [[0, 0]]; point = [0, 0]; bumps = 0; impact = null; busy = false;
      status = words('', ''); ui(); paint(); all('[data-grain-guess]')[0].focus();
    });
    ui();
    return { render: ui };
  })();

  const gas = (() => {
    const copy = {
      opening: phrase('The divider is gone. Watch the two shapes cross.', '隔板已经抽走了。看看两种形状的粒子怎样穿过中线。'),
      mixed: phrase('Both shapes now cross the old boundary.', '现在，两种形状的粒子都越过了原来的分界线。'),
      matched: phrase('Just as you guessed, both gases spread into both halves.', '和你猜的一样，两种气体都扩散到了两边。'),
      longer: phrase('The particles keep moving. Compare this snapshot with the last.', '粒子还在动。把现在的分布和刚才比一比。')
    };
    const motion = animator();
    let particles = [], guess = '', barrier = true, busy = false, mixed = false, status = words('', '');
    let trials = 0, successes = 0;
    const homeTiles = Array.from({ length: 12 }, () => document.createElement('span'));
    $('gas-home-grid').append(...homeTiles);

    function resetSamples() {
      trials = 0;
      successes = 0;
      for (const tile of homeTiles) tile.textContent = '·';
      for (const id of ['gas-sample-many', 'gas-sample-reset', 'gas-sample-results', 'gas-odds']) visible(id, false);
      $('gas-odds').open = false;
    }

    function sampleGas(size) {
      let result;
      for (let i = 0; i < size; i++) {
        result = homeTiles.map(() => Math.random() < .5);
        successes += Number(result.every(Boolean));
      }
      trials += size;
      homeTiles.forEach((tile, index) => { tile.textContent = result[index] ? '✓' : '–'; });
      $('gas-sample-last').textContent = `${result.filter(Boolean).length} / 12`;
      $('gas-sample-hits').textContent = `${number(successes)} / ${number(trials)}`;
      for (const id of ['gas-sample-many', 'gas-sample-reset', 'gas-sample-results', 'gas-odds']) visible(id, true);
    }

    const paint = canvasView('gas-canvas', (ctx, width, height) => {
      const left = 10, top = 37, span = width - 20, depth = height - 49;
      ctx.fillStyle = '#75bfa212'; ctx.fillRect(left, top, span / 2, depth);
      ctx.fillStyle = '#efbf5211'; ctx.fillRect(width / 2, top, span / 2, depth);
      ctx.strokeStyle = '#9ac6b36f'; ctx.strokeRect(left, top, span, depth);
      ctx.strokeStyle = barrier ? '#e8fbef' : '#86b6a88a'; ctx.lineWidth = barrier ? 2 : 1;
      if (!barrier) ctx.setLineDash([4, 5]);
      line(ctx, [[width / 2, top], [width / 2, top + depth]]); ctx.setLineDash([]); ctx.lineWidth = 1;
      for (const { x, y, side } of particles) {
        const sx = left + x * span, sy = top + y * depth;
        ctx.fillStyle = side ? '#ffd57e' : '#a8ead3';
        if (side) {
          ctx.beginPath(); ctx.moveTo(sx, sy - 3.6); ctx.lineTo(sx + 3.6, sy); ctx.lineTo(sx, sy + 3.6); ctx.lineTo(sx - 3.6, sy); ctx.closePath(); ctx.fill();
        } else dot(ctx, sx, sy, 2.7);
      }
    });

    function metrics() {
      const crossed = particles.filter(({ x, side }) => Number(x >= .5) !== side).length;
      $('gas-crossed').textContent = `${Math.round(crossed / particles.length * 100)}%`;
    }

    function ui() {
      visible('gas-guesses', !guess);
      visible('gas-controls', !!guess);
      visible('gas-more', mixed);
      visible('gas-why', mixed);
      busyButton('gas-more', busy);
      showText('gas-status', status);
      metrics();
    }

    function run() {
      if (busy) return;
      barrier = false; busy = true;
      status = copy.opening;
      ui(); paint();
      let tick = 0;
      motion.run(2450, progress => {
        const end = Math.floor(progress * 120);
        if (end === tick) return;
        for (; tick < end; tick++) {
          for (const particle of particles) {
            const angle = Math.random() * tau;
            const x = particle.x + Math.cos(angle) * .064, y = particle.y + Math.sin(angle) * .09;
            particle.x = x < .012 ? .024 - x : x > .988 ? 1.976 - x : x;
            particle.y = y < .025 ? .05 - y : y > .975 ? 1.95 - y : y;
          }
        }
        metrics(); paint();
      }, () => {
        status = mixed ? copy.longer : guess === 'mix' ? copy.matched : copy.mixed;
        mixed = true; busy = false;
        ui();
        advance('gas-status', 'gas-more');
      });
    }

    function reset() {
      motion.stop();
      particles = Array.from({ length: 96 }, (_, index) => {
        const side = Number(index >= 48);
        return { side, x: .03 + side * .5 + Math.random() * .44, y: .04 + Math.random() * .92 };
      });
      guess = ''; barrier = true; busy = false; mixed = false; status = words('', '');
      $('gas-challenge').open = false;
      resetSamples();
      ui(); paint();
    }
    predict('gas', key => { guess = key; run(); }, 'gas-more');
    on('gas-more', run);
    on('gas-sample', () => sampleGas(1));
    on('gas-sample-many', () => sampleGas(100));
    on('gas-sample-reset', () => { resetSamples(); focus('gas-sample'); });
    on('gas-reset', () => { reset(); all('[data-gas-guess]')[0].focus(); });
    reset();
    return { render: ui };
  })();

  const tokens = (() => {
    const copy = {
      ready: phrase('Pick a guess to flip', '点一下猜测，抛出硬币'),
      heads: phrase('Heads', '正面'),
      tails: phrase('Tails', '反面'),
      batch: phrase('Last batch', '最近一批'),
      gain: phrase('Heads adds two tokens. Now try a hundred flips.', '正面加两枚代币。现在试试抛 100 次。'),
      lose: phrase('Tails costs three tokens. Now try a hundred flips.', '反面扣三枚代币。现在试试抛 100 次。'),
      long: phrase('You’re down overall. How close is your average to losing half a token?', '代币总数减少了。平均每次少多少？接近半枚吗？'),
      matched: phrase('You spotted the losing rule. How close is your average to losing half a token?', '你看出了规则里的劣势。平均每次少多少？接近半枚吗？'),
      rare: phrase('You held even or gained this time. Try another hundred and watch the average.', '这次持平或增加了。再抛 100 次，看看平均值怎么变。')
    };
    let guess = '', total = 0, count = 0, last = copy.ready, recent = [], batch = 0, status = words('', '');
    function ui() {
      visible('token-guesses', !guess);
      visible('token-controls', !!guess);
      visible('token-many', count > 0);
      visible('token-one', count >= 100);
      visible('token-why', count >= 100);
      $('token-balance').textContent = signed(total);
      $('token-average').textContent = count ? signed(Math.round(total / count * 100) / 100) : '—';
      $('token-change').textContent = count ? signed(batch) : '';
      const percent = count ? Math.abs(total / count) / 3 * 50 : 0;
      $('token-meter-fill').style.width = `${percent}%`;
      $('token-meter-fill').style.left = `${total < 0 ? 50 - percent : 50}%`;
      $('token-meter-fill').classList.toggle('is-loss', total < 0);
      showText('token-last', last);
      showText('token-status', status);
    }
    function flip(size) {
      const draws = Array.from({ length: size }, () => Math.random() < .5 ? 2 : -3);
      batch = draws.reduce((sum, value) => sum + value, 0);
      total += batch; count += size;
      recent = [...recent, ...draws].slice(-8);
      $('token-coins').replaceChildren(...recent.map(value => {
        const token = document.createElement('i');
        token.textContent = value > 0 ? '+' : '−';
        return token;
      }));
      last = size === 1 ? batch > 0 ? copy.heads : copy.tails : copy.batch;
      status = count === 1 ? batch > 0 ? copy.gain : copy.lose : total >= 0 ? copy.rare : guess === 'lose' ? copy.matched : copy.long;
      ui();
    }
    predict('token', key => { guess = key; flip(1); }, 'token-many');
    on('token-one', () => flip(1));
    on('token-many', () => flip(100));
    on('token-reset', () => {
      guess = ''; total = 0; count = 0; recent = []; last = copy.ready; status = words('', '');
      $('token-coins').replaceChildren();
      ui(); all('[data-token-guess]')[0].focus();
    });
    ui();
    return { render: ui };
  })();

  const question = (q, options, answer, explain) => ({ q, options, answer, explain });
  const quiz = [
    question(words('Which can you predict better on a fair Galton board?', '在左右机会相等的高尔顿板上，哪一个更容易预测？'),
      [words('The exact bin for the next marble', '下一颗弹珠落入哪条槽'), words('The overall shape after many drops', '落下许多弹珠后，珠堆的整体形状'), words('The next bounce of each marble', '每颗弹珠下一次向哪边弹')], 1,
      words('One route is uncertain. Many drops tend to build a taller pile near the center.', '单颗弹珠的路线难以预测。落下许多颗，中央附近通常堆得更高。')),
    question(words('What does a gold bar on the board show?', '高尔顿板上的金色柱子表示什么？'),
      [words('How many marbles landed there', '有多少颗弹珠落在这条槽里'), words('The speed of the last marble', '上一颗弹珠的速度'), words('The number of pegs above it', '这条槽上方的钉子数')], 0,
      words('Each bar counts marbles in one bin. Together, the bars show their distribution.', '每根柱子记录一条槽里的弹珠数量。所有柱子合起来显示落点分布。')),
    question(words('You turn the right-bounce chance up to 70%. Where should the pile shift?', '把向右弹的概率调到 70%，珠堆会向哪边移？'),
      [words('Left', '向左'), words('It should stay centered', '还在中央'), words('Right', '向右')], 2,
      words('With a higher right-bounce chance, more marbles make extra right turns.', '向右的概率越大，向右弹较多次的弹珠也越多。')),
    question(words('In three bounces, how many routes go right exactly once?', '弹跳三次，恰好向右一次的路线有几条？'),
      [words('One route', '一条'), words('Two routes', '两条'), words('Three routes', '三条')], 2,
      words('The right bounce can happen first, second, or third. All three reach the same bin.', '可以在第一、第二或第三次向右弹。三条路线通往同一条槽。')),
    question(words('What does the law of large numbers predict for fair coin flips?', '公平硬币抛很多次，大数定律告诉我们什么？'),
      [words('Heads and tails must alternate', '正面和反面一定交替出现'), words('The heads share tends toward half', '正面的比例趋近于一半'), words('The count gap must become zero', '正反面的次数差一定变成零')], 1,
      words('The share can settle near half even while the count gap wanders.', '即使次数差还在变化，正面比例也能稳定在一半附近。')),
    question(words('How do 1,000 random walkers usually move from a shared start?', '1,000 个点从同一处随机游走，整体通常会怎样？'),
      [words('They spread in many directions', '向不同方向散开'), words('They march in one direction', '一起朝同一个方向走'), words('They return together after every step', '每走一步都一起回到起点')], 0,
      words('Individual steps are random. The cloud spreads even without a preferred direction.', '每一步都是随机的。即使没有偏向，整群点也会向外散开。')),
    question(words('What causes a tiny grain to jiggle in Brownian motion?', '布朗运动中，小颗粒为什么会抖动？'),
      [words('Gravity pulls it sideways', '重力把它拉向两边'), words('It makes its own energy', '它自己产生能量'), words('Molecules bump it from different sides', '分子从不同方向撞击它')], 2,
      words('The bumps sometimes push harder from one side. The speck changes direction as the pushes change.', '有时一侧的撞击更强。哪个方向推得更强变了，小颗粒的运动方向也会变。')),
    question(words('Why do mixed gases rarely sort themselves back into two halves?', '两种气体混合后，为什么很少自己分回原来的两边？'),
      [words('The particles stop moving once mixed', '混合后，粒子就停止运动了'), words('There are many more mixed arrangements', '混在一起的排法多得多'), words('Each gas forgets which shape it had', '两种气体忘记了原先的形状')], 1,
      words('Random motion can keep rearranging particles. Very few arrangements put every particle back.', '粒子继续随机运动。能让每个粒子都回到原来一边的排法极少。')),
    question(words('Heads adds 2 tokens. Tails costs 3. What’s the expected change per fair flip?', '正面加 2 枚，反面扣 3 枚。公平硬币每抛一次，平均增减多少？'),
      [words('A loss of half a token', '减少半枚'), words('A gain of half a token', '增加半枚'), words('No change', '没有变化')], 0,
      words('Both results have equal chances. The average of +2 and −3 is −0.5 tokens.', '两种结果的机会相同。加 2 和减 3 的平均值是 −0.5 枚。'))
  ];

  const cleanSpeech = text => text.replace(/[★✓↗→▶↺🎉]/gu, '').replace(/\s+/g, ' ').trim();
  const rowsFor = pairs => pairs.flatMap(pair => ['en', 'zh'].map(lang => [cleanSpeech(pair[lang]), lang]));
  const flatten = markup => {
    const fragment = document.createElement('template');
    fragment.innerHTML = markup.replace(/<em>/g, ' <em>');
    return fragment.content.textContent;
  };
  const staticText = all('.gal-main [data-zh], .gal-hero [data-zh], .gal-hero [data-zh-html]').map(node => {
    if (node.hasAttribute('data-zh-html')) return words(flatten(node.dataset.enHtml ?? node.innerHTML), flatten(node.dataset.zhHtml));
    return words(node.dataset.en ?? node.textContent, node.dataset.zh);
  });
  staticText.push(...all('.gal-main [data-nav]').map(node => words(node.dataset.nav, node.dataset.navZh)));
  const listen = phrase('Read this part aloud', '朗读这一部分');
  const stop = phrase('Stop reading', '停止朗读');
  const photoAlt = phrase($('board-photo').alt, '透明高尔顿板的中间几条槽里，金属珠堆得最高。');
  const crumbTitle = phrase('Galton board', '高尔顿板');
  phrase('Full screen', '全屏');
  phrase('Exit full screen', '退出全屏');
  const quizHit = phrase('You got it!', '答对了！');
  const quizMiss = phrase('Here’s how to spot it next time.', '看看下面的解释，下次就知道怎么判断了。');
  const fillQuizText = (pair, key, value) => words(pair.en.replace(key, value), pair.zh.replace(key, value));
  const quizFrames = Array.from({ length: quiz.length }, (_, i) =>
    fillQuizText(fillQuizText(Lab.UI.q, '{n}', i + 1), '{t}', quiz.length));
  const quizScores = Array.from({ length: quiz.length + 1 }, (_, score) =>
    fillQuizText(fillQuizText(Lab.UI.done, '{s}', score), '{t}', quiz.length));
  const numberClips = Array.from({ length: 257 }, (_, value) => words(String(value), String(value)));
  Lab.readAll(() => rowsFor([...staticText, ...labels, Lab.UI.nextQ, Lab.UI.again, ...quizFrames, ...quizScores, ...numberClips]));
  if (Lab.collectAll) {
    Lab.registerPool(rowsFor(quiz.flatMap(({ q, options, explain }) => [q, ...options, explain])));
  }
  const quizHost = $('quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const quizQuestion = quizHost.querySelector('.qtext');
  const quizFeedback = quizHost.querySelector('.feedback');
  const quizExplain = quizHost.querySelector('.explain');
  const quizNext = quizHost.querySelector('.qnext');
  quizQuestion.tabIndex = -1;
  quizFeedback.id = 'quiz-feedback';
  quizExplain.id = 'quiz-explanation';
  quizNext.setAttribute('aria-describedby', 'quiz-feedback quiz-explanation');

  function updateQuizFeedback() {
    if (quizFeedback.textContent) {
      const match = !quizHost.querySelector('.opt.wrong');
      quizFeedback.textContent = Lab.L(match ? quizHit : quizMiss);
      // Keep the answer explicit even if the learner cannot see the highlight.
      const right = quizHost.querySelector('.opt.right');
      if (!match && right) quizFeedback.append(' ', right.textContent);
    }
  }

  quizHost.addEventListener('click', event => {
    if (event.target.closest('.opt')) {
      updateQuizFeedback();
      quizNext.focus();
    } else if (event.target.closest('.qnext')) quizQuestion.focus();
  });

  // Local read buttons include the currently revealed controls, feedback, and live readouts.
  const saySelector = '[data-zh], [data-zh-html], .gal-feedback, figcaption, output, [data-path-guess], #path-result, #coin-last, #token-last, .qtext, .opt, .feedback, .explain, .qnext, #bin-data th, #bin-data td, .gal-payout strong, .gal-bin b, .gal-bin-routes, #path-counts span, .gal-chart-labels span';
  const isReadable = node => node.getClientRects().length && !node.closest('[hidden], [aria-hidden="true"]') &&
    !node.closest('details:not([open]) :not(summary, summary *)');
  Lab.readAll(() => all('.gal-main :is(output, .gal-bin b, .gal-bin-routes, .gal-chart-labels span, #bin-data th, #bin-data td)')
    .filter(isReadable)
    .map(node => cleanSpeech(node.textContent))
    .filter(text => text && text !== '—')
    .map(text => [text, Lab.lang]));
  const readers = [];
  let active = null;

  function updateReaders() {
    for (const button of readers) {
      const speaking = active === button;
      const label = Lab.L(speaking ? stop : listen);
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-pressed', String(speaking));
      button.title = label;
      button.textContent = speaking ? '■' : '🔊';
    }
  }

  function stopRead() {
    if (!active) return;
    active = null;
    updateReaders();
    Lab.stopSpeech();
  }

  for (const heading of all('.gal-heading')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'gal-speech';
    const scope = heading.closest('#check, article, .gal-machine');
    button.addEventListener('click', () => {
      const wasReading = active === button;
      stopRead();
      if (wasReading) return;
      const nodes = all(saySelector, scope).filter(isReadable);
      const lines = nodes.filter(node => !nodes.some(other => other !== node && other.contains(node))).flatMap(node => {
        const copy = node.cloneNode(true);
        all('rt, rp, .py, [aria-hidden="true"]', copy).forEach(child => child.remove());
        if (node === quizFeedback && quizHost.querySelector('.opt.wrong')) {
          return [Lab.L(quizMiss), quizHost.querySelector('.opt.right').textContent];
        }
        const progress = copy.matches('.qtext') && copy.querySelector('small');
        if (!progress) return [copy.textContent];
        progress.remove();
        return [progress.textContent, copy.textContent];
      }).map(cleanSpeech).filter(text => text && !['—', '·'].includes(text));
      active = button;
      updateReaders();
      let index = 0;
      function next(ok) {
        if (active !== button) return;
        if (!ok || index >= lines.length) { active = null; updateReaders(); return; }
        Lab.speak(lines[index++], { inner: true, onend: next });
      }
      next(true);
    });
    readers.push(button);
    heading.append(button);
  }

  document.addEventListener('keydown', event => { if (event.key === 'Escape') stopRead(); });
  Lab.onLang(() => {
    stopRead();
    for (const [id, pair] of writers) showText(id, pair);
    for (const activity of [board, routes, coin, walk, grain, gas, tokens]) activity.render();
    updateQuizFeedback();
    $('board-photo').alt = Lab.L(photoAlt);
    updateReaders();

    const crumb = document.querySelector('.lab-nav .crumb');
    const topic = Lab.topic || Lab.subject?.all?.find(entry => entry.id === document.body.dataset.topic);
    if (crumb && topic) {
      let current = crumb.querySelector('.t');
      // Direct previews also have a breadcrumb while the catalog entry is scheduled.
      if (!current) {
        current = document.createElement('span');
        current.className = 't';
        crumb.append(current);
      }
      current.setAttribute('aria-current', 'page');
      current.textContent = `/ ${Lab.L(crumbTitle)}`;
      current.title = Lab.L(topic);
      if (!Lab.topic) {
        document.title = `${Lab.L(topic)} · ${Lab.L(Lab.UI.home)}`;
      }
      crumb.querySelector('a')?.setAttribute('aria-label', Lab.L(Lab.subject));
    }
    document.querySelector('.lab-nav .home')?.setAttribute('aria-label', Lab.L(Lab.UI.home));
  });
})();
