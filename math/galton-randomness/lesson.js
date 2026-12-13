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
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const on = (id, handler) => { $(id).addEventListener('click', handler); };
  const formats = { en: new Intl.NumberFormat('en-US'), zh: new Intl.NumberFormat('zh-CN') };
  const number = value => formats[Lab.lang].format(value);
  const signed = value => value < 0 ? `−${number(-value)}` : value > 0 ? `+${number(value)}` : '0';
  // Announce activity milestones through the feedback regions. Counts remain available on demand.
  for (const id of ['marble-total', 'coin-total', 'coin-share', 'coin-gap', 'walk-steps', 'walk-time-value', 'walk-outside', 'grain-bumps', 'gas-crossed']) {
    $(id).setAttribute('aria-live', 'off');
  }
  const svg = (tag, attributes = {}) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    return node;
  };

  // A showpiece starts once, only if the learner has left it untouched.
  function preview(id, start) {
    const exhibit = $(id);
    const stop = () => observer.disconnect();
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      stop();
      if (!reduce.matches && !document.hidden) start();
    }, { threshold: .3 });
    observer.observe(exhibit);
    const card = exhibit.closest('article');
    card.addEventListener('pointerdown', stop, { once: true });
    card.addEventListener('keydown', stop, { once: true });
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
      another: phrase('The underlined bin shows where the marble landed.', '带下划线的槽就是这颗珠子的落点。'),
      falling: phrase('Follow the falling marbles.', '跟着下落的弹珠看。'),
      batch: phrase('Compare your pile with the dashed model line.', '把珠堆和虚线表示的理论形状比一比。'),
      batchHidden: phrase('Compare the piles across the bins.', '比一比各条槽里的珠堆。'),
      changed: phrase('New setting. The expected shape updates as you slide.', '设置已改变。拖动滑块时，理论形状也会改变。'),
      clear: words('', '')
    };
    const motion = animator();
    const layout = $('peg-layout');
    const balls = $('moving-marbles');
    const trail = $('marble-trail');
    let rows = 8, right = .5, speed = 1, triangle, counts, bins;
    let status, total, hit, busy, model, paths, intro = false, planned = 0;

    const point = (row, bin) => [180 + (bin - row / 2) * 360 / (rows + 1), 27 + row * 143 / rows];

    function build() {
      layout.replaceChildren();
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

        return bin;
      });
      $('histogram').replaceChildren(...bins);
      chart();
    }

    function expected(bin, amount) {
      return amount * triangle[rows][bin] * right ** bin * (1 - right) ** (rows - bin);
    }

    function chart(updateTable = true) {
      const predictions = counts.map((_, bin) => expected(bin, planned || total || 200));
      const top = Math.max(1, ...counts, ...(model ? predictions : [])) * 1.1;
      $('predicted-line').setAttribute('points', model ? predictions.map((value, index) =>
        `${(index + .5) * 360 / counts.length},${100 * (1 - value / top)}`).join(' ') : '');
      bins.forEach((bin, index) => {
        bin.style.setProperty('--observed', `${100 * counts[index] / top}%`);
        bin.classList.toggle('is-hit', index === hit);
      });
      $('marble-total').textContent = number(total);
      if (updateTable) $('bin-data').innerHTML = counts.map((count, bin) =>
        `<tr><th scope="row">${bin}</th><td>${number(count)}</td><td>${expected(bin, total).toFixed(1)}</td>${paths ? `<td>${triangle[rows][bin]}</td>` : ''}</tr>`).join('');
    }

    function ui() {
      visible('prediction-key', model);
      busyButton('drop-one', busy && !intro);
      busyButton('drop-many', busy && !intro);
      $('rows-value').textContent = rows;
      $('chance-value').textContent = `${Math.round(right * 100)}%`;
      $('speed-value').textContent = `${speed}×`;
      $('right-chance').setAttribute('aria-valuetext', $('chance-value').textContent);
      $('fall-speed').setAttribute('aria-valuetext', $('speed-value').textContent);
      pressed('show-model', model);
      pressed('show-paths', paths);
      visible('path-table-head', paths);
      showText('board-status', status);
    }

    function clear(preserveControls = false) {
      motion.stop();
      total = 0; hit = -1; busy = false; intro = false; planned = 0;
      if (!preserveControls) {
        rows = 8; right = .5; speed = 1; model = true; paths = false;
        $('peg-rows').value = rows;
        $('right-chance').value = 50;
        $('fall-speed').value = speed;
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
      planned = total + size;
      const marbles = drops.map((drop, index) => {
        const element = svg('circle', { r: size === 1 ? 5.2 : 2.8 + index % 5 * .19, fill: 'url(#marble-glint)', visibility: 'hidden' });
        if (size > 1 && index % 5 === 1) element.classList.add('gal-marble-mint');
        if (size > 1 && index % 5 === 3) element.classList.add('gal-marble-coral');
        balls.append(element);
        return { ...drop, element, start: size === 1 ? 0 : index / (size - 1) * .68 };
      });
      const countThrough = (target, final = false) => {
        total += target - counted;
        for (; counted < target; counted++) counts[drops[counted].bin]++;
        chart(final);
      };
      let counted = 0;
      chart(false);
      ui();
      motion.run((size === 1 ? 1080 : 3250) / speed, progress => {
        for (const marble of marbles) {
          const life = (progress - marble.start) / (size === 1 ? 1 : .32);
          if (life < 0) break;
          if (life >= 1) {
            if (marble.element.parentNode) marble.element.remove();
            continue;
          }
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
        const target = 1 + Math.floor((size - 1) * (progress - .32) / .68);
        if (size > 1 && target > counted) countThrough(target);
      }, () => {
        busy = false;
        intro = false;
        planned = 0;
        balls.replaceChildren();
        if (size === 1) {
          const { route, bin } = drops[0];
          hit = bin;
          balls.append(svg('circle', { cx: route.at(-1)[0], cy: route.at(-1)[1], r: 4.8, fill: 'url(#marble-glint)' }));
          trail.setAttribute('d', `M${route.map(p => p.join(' ')).join(' L')}`);
          status = copy.another;
        } else {
          hit = -1;
          status = model ? copy.batch : copy.batchHidden;
        }
        countThrough(size, true);
        ui();
      });
    }

    function userDrop(size) {
      if (intro) clear(true);
      drop(size);
    }
    on('drop-one', () => userDrop(1));
    on('drop-many', () => userDrop(200));
    on('board-reset', () => clear());
    $('peg-rows').addEventListener('input', event => { rows = +event.target.value; clear(true); });
    $('right-chance').addEventListener('input', event => { right = +event.target.value / 100; clear(true); });
    $('fall-speed').addEventListener('input', event => { speed = +event.target.value; ui(); });
    on('show-model', () => { model = !model; if (!busy && total > 1) status = model ? copy.batch : copy.batchHidden; ui(); chart(); });
    on('show-paths', () => { paths = !paths; build(); ui(); });
    $('board-data').addEventListener('toggle', () => { if ($('board-data').open) chart(); });
    clear();
    preview('peg-board', () => { if (!total && !busy) { intro = true; drop(200); } });
    return { render: () => { ui(); chart(); } };
  })();

  (() => {
    const host = $('path-board');
    const descriptions = [
      phrase('Right, left, left reaches bin 1.', '右、左、左，走到 1 号槽。'),
      phrase('Left, right, left reaches bin 1.', '左、右、左，还是走到 1 号槽。'),
      phrase('Left, left, right reaches bin 1.', '左、左、右，也走到 1 号槽。')
    ];
    const motion = animator();
    const triangle = pascal(3);
    const point = (row, bin) => [180 + (bin - row / 2) * 90, 22 + row * 45];
    let choice = 1;

    function draw(animate = false) {
      motion.stop();
      host.replaceChildren();
      for (let row = 0; row < 3; row++) {
        for (let bin = 0; bin <= row; bin++) {
          const [x, y] = point(row, bin);
          const left = point(row + 1, bin).join(" "), right = point(row + 1, bin + 1).join(" ");
          host.append(svg('path', { class: 'gal-track', d: 'M' + left + ' L' + x + ' ' + y + ' L' + right }));
        }
      }
      let selected;
      for (const turn of [1, 2, 3]) {
        const route = triangle.map((_, row) => point(row, Number(row >= turn)));
        const path = svg('path', { d: 'M' + route.map(p => p.join(' ')).join(' L'),
          class: turn === choice ? 'gal-current-route' : 'gal-past-route' });
        host.append(path);
        if (turn === choice) selected = path;
      }
      host.append(selected);
      for (let row = 0; row <= 3; row++) {
        for (let bin = 0; bin <= row; bin++) {
          const [x, y] = point(row, bin);
          host.append(svg('circle', { cx: x, cy: y, r: row < 3 ? 12 : 4, fill: row < 3 ? '#2d6458' : '#9fe0cf' }));
          if (row === 3) continue;
          const count = svg('text', { x, y, class: 'gal-peg-count' });
          count.textContent = triangle[row][bin];
          host.append(count);
        }
      }
      const star = svg('text', { x: 135, y: 184, fill: '#ffda82', 'text-anchor': 'middle', 'font-size': 23 });
      star.textContent = '★';
      host.append(star);
      if (animate && !reduce.matches) {
        const length = selected.getTotalLength();
        selected.style.strokeDasharray = length;
        selected.style.strokeDashoffset = length;
        motion.run(460, progress => { selected.style.strokeDashoffset = (1 - progress) ** 2 * length; }, () => {});
      }
    }

    function select(turn, animate) {
      choice = turn;
      $('path-choice').value = turn;
      $('path-choice-value').textContent = turn;
      showText('path-status', descriptions[turn - 1]);
      draw(animate);
    }
    $('path-choice').addEventListener('input', event => select(+event.target.value, false));
    on('path-next', () => select(choice % 3 + 1, true));
    on('path-reset', () => select(1, false));
    draw();
    showText('path-status', descriptions[0]);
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
      ready: phrase('Fair coin', '公平硬币'),
      heads: phrase('Heads', '正面'), tails: phrase('Tails', '反面'),
      flipping: phrase('Watch each flip move the trace.', '看曲线随每次抛币上下移动。'),
      short: phrase('The first 12 flips are saved for comparison.', '前 12 次的结果已记下，可以和整轮比较。'),
      long: phrase('This time 3,000 flips came closer to half.', '这次抛 3,000 次的结果更接近一半。'),
      shortWins: phrase('This time 12 flips came closer to half.', '这一轮的前 12 次反而更接近一半。'),
      tied: phrase('Both shares were equally close to half.', '两组比例离一半一样近。'),
      gap: phrase('The dashed line marks zero. Above it, heads is ahead.', '虚线表示零。在虚线上方，正面次数更多。'),
      share: phrase('The trace shows the heads share. The dashed line marks 50%.', '曲线表示正面比例。虚线标出 50%。'),
      showGap: phrase('Plot the count gap', '画出次数差'),
      showShare: phrase('Plot the heads share', '画出正面比例')
    };
    const motion = animator();
    let flips = [], heads = 0, count = 0, last = null, gap = false, busy = false, span = 12, intro = false;
    let shortHeads = 0, limit = 5, status = words('', '');
    const percent = (part, whole) => `${(100 * part / whole).toFixed(1)}%`;
    const paint = canvasView('coin-chart', (ctx, width, height) => {
      const modelY = value => 7 + (1 - value) * (height - 14);
      ctx.strokeStyle = '#a0c2b985';
      ctx.setLineDash([5, 5]);
      ctx.beginPath(); ctx.moveTo(0, modelY(.5)); ctx.lineTo(width, modelY(.5)); ctx.stroke();
      ctx.setLineDash([]);
      if (!count) return;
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
      busyButton('coin-one', (busy && !intro) || count >= 3000);
      busyButton('coin-short', (busy && !intro) || count >= 12);
      busyButton('coin-long', (busy && !intro) || count >= 3000);
      pressed('coin-toggle', gap);
      showText('coin-toggle', gap ? copy.showShare : copy.showGap);
      showText('coin-status', status);
      showText('coin-caption', gap ? copy.gap : copy.share);
      metrics();
      $('coin-short-share').textContent = count >= 12 ? percent(shortHeads, 12) : '—';
      $('coin-long-share').textContent = count >= 3000 ? percent(heads, count) : '—';
    }

    function run(target) {
      if (busy || count >= target) return;
      const start = count;
      span = target > 12 ? 3000 : 12;
      busy = true;
      status = copy.flipping;
      ui();
      function simulate(end) {
        if (end === count) return;
        for (; count < end; count++) {
          last = Math.random() < .5;
          heads += Number(last);
          if (count === 11) shortHeads = heads;
          const diff = 2 * heads - count - 1;
          limit = Math.max(limit, Math.ceil(Math.abs(diff) / 5) * 5);
          flips.push({ share: heads / (count + 1), gap: diff });
        }
        metrics(); paint();
      }
      const duration = target - start === 1 ? 180 : target === 12 ? 850 : 1850;
      motion.run(duration, progress => simulate(start + Math.floor(progress * (target - start))), () => {
        busy = false;
        intro = false;
        status = target === 12 ? copy.short : words('', '');
        if (target === 3000) {
          const shortGap = Math.abs(2 * shortHeads - 12) * (target / 12);
          const longGap = Math.abs(2 * heads - target);
          status = longGap < shortGap ? copy.long : longGap > shortGap ? copy.shortWins : copy.tied;
        }
        ui();
      });
    }
    function reset() {
      motion.stop();
      flips = []; heads = 0; count = 0; last = null; gap = false; limit = 5; span = 12;
      busy = false; intro = false; status = words('', '');
      ui(); paint();
    }
    function play(target) {
      if (intro) reset();
      run(target ?? Math.min(3000, count + 1));
    }
    on('coin-one', () => play());
    on('coin-short', () => play(12));
    on('coin-long', () => play(3000));
    on('coin-toggle', () => { gap = !gap; ui(); paint(); });
    on('coin-reset', reset);
    ui();
    preview('coin-chart', () => { if (!count && !busy) { intro = true; run(12); } });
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
      walking: phrase('Follow one dot as it picks a new direction each step.', '跟着一个小点看。每一步，它都重新随机选方向。'),
      releasing: phrase('Here come 1,000 dots from the same spot.', '1,000 个小点从同一处出发了。'),
      one: phrase('Trace the dot’s steps with the slider.', '拖动滑块，沿着小点走过的路看。'),
      spread: phrase('Drag back to see how the cloud spread.', '把滑块往回拖，看点云是怎样散开的。')
    };
    const motion = animator(), stepLimit = 64;
    const directions = [[1, 0], [0, 1], [-1, 0], [0, -1]];
    let snapshots, history, count, reachX, reachY, busy = false, intro = false;
    let status = words('', '');
    const paint = canvasView('walk-canvas', (ctx, width, height) => {
      const unit = Math.min((width / 2 - 8) / reachX, (height * .47 - 8) / reachY);
      const centerX = width / 2, centerY = height * .53;
      const screen = ([x, y]) => [centerX + x * unit, centerY + y * unit];
      ctx.strokeStyle = '#a0d5c7';
      ctx.setLineDash([4, 4]);
      ctx.beginPath(); ctx.arc(centerX, centerY, 8 * unit, 0, tau); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#daf7ed';
      line(ctx, [[centerX - 7, centerY], [centerX + 7, centerY]]);
      line(ctx, [[centerX, centerY - 7], [centerX, centerY + 7]]);
      const actors = snapshots[count];
      if (actors.length > 1) {
        ctx.fillStyle = '#a8e7d067';
        for (const actor of actors) dot(ctx, ...screen(actor), 2.3);
      }
      ctx.strokeStyle = '#ffda82'; ctx.lineWidth = 1.8;
      line(ctx, history.slice(0, count + 1).map(screen)); ctx.lineWidth = 1;
      ctx.fillStyle = '#ffda82'; dot(ctx, ...screen(actors[0]), 4.2);
    });

    function seek(step) {
      count = step;
      $('walk-steps').textContent = count;
      $('walk-time').value = count;
      $('walk-time-value').textContent = count;
      $('walk-outside').textContent = number(snapshots[count].filter(([x,y]) => x * x + y * y > 64).length);
      paint();
    }

    function ui() {
      busyButton('walk-one', busy && !intro);
      busyButton('walk-many', busy && !intro);
      showText('walk-status', status);
    }

    function run(size) {
      if (busy && !intro) return;
      reachX = 19; reachY = 17;
      const start = Array.from({ length: size }, () => [0, 0]);
      snapshots = [start];
      for (let step = 0; step < stepLimit; step++) {
        const next = snapshots.at(-1).map(([x, y]) => {
          const [dx, dy] = directions[Math.floor(Math.random() * directions.length)];
          reachX = Math.max(reachX, Math.abs(x + dx));
          reachY = Math.max(reachY, Math.abs(y + dy));
          return [x + dx, y + dy];
        });
        snapshots.push(next);
      }
      history = snapshots.map(actors => actors[0]);
      status = size === 1 ? copy.walking : copy.releasing;
      busy = true;
      seek(0); ui();
      motion.run(size === 1 ? 1700 : 2750, progress => {
        const step = Math.floor(progress * stepLimit);
        if (step !== count) seek(step);
      }, () => {
        busy = false; intro = false;
        status = size === 1 ? copy.one : copy.spread;
        ui();
      });
    }

    function play(size) {
      if (intro) { motion.stop(); busy = false; intro = false; }
      run(size);
    }
    function reset() {
      motion.stop();
      busy = false; intro = false;
      snapshots = [[[0, 0]]]; history = [[0, 0]];
      reachX = 19; reachY = 17;
      status = words('', ''); ui(); seek(0);
      $('walk-time').disabled = true;
    }
    $('walk-time').addEventListener('input', event => {
      motion.stop();
      busy = false; intro = false;
      status = snapshots[0].length === 1 ? copy.one : copy.spread;
      seek(+event.target.value); ui();
    });
    on('walk-one', () => { $('walk-time').disabled = false; play(1); });
    on('walk-many', () => { $('walk-time').disabled = false; play(1000); });
    on('walk-reset', reset);
    reset();
    preview('walk-canvas', () => { intro = true; $('walk-time').disabled = false; run(1000); });
    return { render: ui };
  })();

  const grain = (() => {
    const copy = {
      bumping: phrase('Watch for the bright dot that bumps the speck.', '看哪个亮点会撞上小颗粒。'),
      one: phrase('One bump moved the speck. Try twelve more.', '撞一下，小颗粒就挪动了。再试十二下。'),
      jiggle: phrase('Bumps from different sides make the speck change direction.', '来自不同方向的撞击让小颗粒不断改变方向。')
    };
    const motes = Array.from({ length: 34 }, (_, index) => [(index * .618) % 1, (index * .429 + .11) % 1]);
    const motion = animator();
    let history = [[0, 0]], point = [0, 0], bumps = 0, impact = null, busy = false, intro = false;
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
      busyButton('grain-one', busy && !intro);
      busyButton('grain-run', busy && !intro);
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
        intro = false;
        status = bumps === 1 ? copy.one : copy.jiggle;
        ui();
      });
    }

    function reset() {
      motion.stop(); history = [[0, 0]]; point = [0, 0]; bumps = 0; impact = null;
      busy = false; intro = false; status = words('', ''); ui(); paint();
    }
    function play(size) {
      if (intro) reset();
      run(size);
    }
    on('grain-one', () => play(1));
    on('grain-run', () => play(12));
    on('grain-reset', reset);
    ui();
    preview('grain-canvas', () => { intro = true; run(12); });
    return { render: ui };
  })();

  const gas = (() => {
    const copy = {
      opening: phrase('The divider is gone. Watch the two shapes cross.', '隔板已经抽走了。看看两种形状的粒子怎样穿过中线。'),
      mixed: phrase('Both shapes now cross the old boundary.', '现在，两种形状的粒子都越过了原来的分界线。'),
      longer: phrase('The particles keep moving. Compare this snapshot with the last.', '粒子还在动。把现在的分布和刚才比一比。')
    };
    const motion = animator();
    let particles = [], barrier = true, busy = false, status = words('', '');
    let trials = 0, successes = 0;
    const homeTiles = Array.from({ length: 12 }, () => document.createElement('span'));
    $('gas-home-grid').append(...homeTiles);

    function resetSamples() {
      trials = 0;
      successes = 0;
      for (const tile of homeTiles) tile.textContent = '·';
      $('gas-sample-last').textContent = '—';
      $('gas-sample-hits').textContent = '0 / 0';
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
      busyButton('gas-open', !barrier);
      busyButton('gas-more', barrier || busy);
      showText('gas-status', status);
      metrics();
    }

    function run(open = false) {
      if (busy && !barrier) return;
      if (!open && barrier) return;
      const first = barrier;
      barrier = false; busy = true;
      status = first ? copy.opening : copy.longer;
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
        status = first ? copy.mixed : copy.longer;
        busy = false;
        ui();
      });
    }

    function reset() {
      motion.stop();
      particles = Array.from({ length: 96 }, (_, index) => {
        const side = Number(index >= 48);
        return { side, x: .03 + side * .5 + Math.random() * .44, y: .04 + Math.random() * .92 };
      });
      barrier = true; busy = false; status = words('', '');
      resetSamples();
      ui(); paint();
    }
    on('gas-open', () => { if (barrier) run(true); });
    on('gas-more', () => run());
    on('gas-sample', () => sampleGas(1));
    on('gas-sample-many', () => sampleGas(100));
    on('gas-sample-reset', resetSamples);
    on('gas-reset', reset);
    reset();
    return { render: ui };
  })();

  const tokens = (() => {
    const copy = {
      ready: phrase('Ready to flip', '等待抛币'),
      heads: phrase('Heads', '正面'),
      tails: phrase('Tails', '反面'),
      batch: phrase('Last batch', '最近一批'),
      gain: phrase('Heads adds two tokens. Now try a hundred flips.', '正面加两枚代币。现在试试抛 100 次。'),
      lose: phrase('Tails costs three tokens. Now try a hundred flips.', '反面扣三枚代币。现在试试抛 100 次。'),
      star: phrase('★ 100 flips complete. Compare your average with −0.5.', '★ 已抛满 100 次。把你的平均值和 −0.5 比一比。'),
      long: phrase('Compare your running average with −0.5 tokens per flip.', '把目前的平均值和每次 −0.5 枚比一比。')
    };
    let total = 0, count = 0, last = copy.ready, recent = [], batch = 0, status = words('', '');
    function ui() {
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
      const previous = count;
      total += batch; count += size;
      recent = [...recent, ...draws].slice(-8);
      $('token-coins').replaceChildren(...recent.map(value => {
        const token = document.createElement('i');
        token.textContent = value > 0 ? '+' : '−';
        return token;
      }));
      last = size === 1 ? batch > 0 ? copy.heads : copy.tails : copy.batch;
      status = previous < 100 && count >= 100 ? copy.star : count >= 100 ? copy.long : batch > 0 ? copy.gain : copy.lose;
      ui();
    }
    on('token-one', () => flip(1));
    on('token-many', () => flip(100));
    on('token-reset', () => {
      total = 0; count = 0; recent = []; last = copy.ready; status = words('', '');
      $('token-coins').replaceChildren();
      ui();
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
      words('The share of heads can stay close to half even as the count gap keeps changing.', '即使次数差还在变化，正面比例也能稳定在一半附近。')),
    question(words('How do 1,000 random walkers usually move from a shared start?', '1,000 个点从同一处随机游走，整体通常会怎样？'),
      [words('They spread in many directions', '向不同方向散开'), words('They march in one direction', '一起朝同一个方向走'), words('They return together after every step', '每走一步都一起回到起点')], 0,
      words('Individual steps are random. The cloud spreads even without a preferred direction.', '每一步都是随机的。即使没有偏向，整群点也会向外散开。')),
    question(words('What causes a tiny grain to jiggle in Brownian motion?', '布朗运动中，小颗粒为什么会抖动？'),
      [words('Gravity pulls it sideways', '重力把它拉向两边'), words('It makes its own energy', '它自己产生能量'), words('Molecules bump it from different sides', '分子从不同方向撞击它')], 2,
      words('The bumps sometimes push harder from one side. The speck changes direction as the pushes change.', '有时一侧的撞击更强。哪个方向推得更强变了，小颗粒的运动方向也会变。')),
    question(words('Why do mixed gases rarely sort themselves back into two halves?', '两种气体混合后，为什么很少自己分回原来的两边？'),
      [words('The particles stop moving once mixed', '混合后，粒子就停止运动了'), words('There are many more mixed arrangements', '混在一起的排法多得多'), words('The gas particles lose their original shapes', '气体粒子失去原来的形状')], 1,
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
  const staticText = all('.gal-main [data-zh], .gal-hero [data-zh], .gal-hero [data-zh-html]').filter(node => !node.closest('[data-noread]')).map(node => {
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
  const saySelector = '[data-zh], [data-zh-html], .gal-feedback, figcaption, output, #coin-last, #token-last, .qtext, .opt, .feedback, .explain, .qnext, #bin-data th, #bin-data td, .gal-payout strong, .gal-bin b, .gal-bin-routes, #path-counts span, .gal-chart-labels span';
  const isReadable = node => node.getClientRects().length && !node.closest('[hidden], [aria-hidden="true"], .photo-credit, .gal-link [data-noread]') &&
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
    for (const activity of [board, coin, walk, grain, gas, tokens]) activity.render();
    updateQuizFeedback();
    $('board-photo').alt = Lab.L(photoAlt);
    updateReaders();
    window.LabPinyin?.refresh();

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
