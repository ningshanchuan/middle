(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const labels = {
    play: pair('Play trip', '播放旅程'),
    pause: pair('Pause trip', '暂停旅程'),
    replay: pair('Replay trip', '重开一圈'),
    polygonPlay: pair('Play doubling', '播放边数加倍'),
    polygonPause: pair('Pause doubling', '暂停加倍'),
    polygonReplay: pair('Replay doubling', '重播加倍过程'),
    polygonEnd: pair('★ 3,072 sides. The gap is now under 0.000003 cm².', '★ 3072 条边。空隙已小于 0.000003 平方厘米。'),
    sliceGoal: pair('★ At 6 cm, each cut covers 9 cm².', '★ 在 6 厘米高处，两个截面都是 9 平方厘米。'),
    sliceLean: pair('Lean the stack', '把纸叠挪斜'),
    sliceStraighten: pair('Straighten the stack', '把纸叠摆正'),
    zoomPresets: pair('Zoom presets', '常用放大倍数'),
    below: pair('On this uphill line, left-edge heights give a low estimate.', '图线在往上走，取左端的速率估算会偏小。'),
    above: pair('On this uphill line, right-edge heights give a high estimate.', '图线在往上走，取右端的速率估算会偏大。'),
    exact: pair('Either edge fits exactly when speed stays the same.', '速率不变时，取哪一端都能刚好填满。'),
    start: pair('At 0 seconds, there is no strip to add.', '在 0 秒时，还没有细条可加。'),
    photo: pair('A statue of Zu Chongzhi on a stone pedestal in Tinglin Park, Kunshan', '昆山亭林公园里立在石座上的祖冲之像'),
    fullscreen: pair('Full screen', '全屏'),
    exitFullscreen: pair('Exit full screen', '退出全屏'),
    pinyin: pair('Pinyin', '拼'),
    showPinyin: pair('Show pinyin for harder characters', '显示难字拼音'),
    hidePinyin: pair('Hide pinyin for harder characters', '隐藏难字拼音'),
    voice: pair('Read-aloud voice', '朗读声音'),
    lessThan: pair('less than ', '小于'),
    centimeters: pair('cm', '厘米'),
    seconds: pair('s', '秒')
  };

  const quiz = [
    {
      q: pair('A toy car goes 30 meters in 3 seconds. What is its average speed?', '一辆小车在 3 秒内走过了 30 米。这 3 秒内的平均速率是多少？'),
      options: [pair('10 m/s', '10 米/秒'), pair('90 m/s', '90 米/秒'), pair('27 m/s', '27 米/秒'), pair('0.1 m/s', '0.1 米/秒')],
      answer: 0,
      explain: pair('Divide the distance by the time. Thirty meters in three seconds gives ten meters per second.', '用路程除以时间。30 米除以 3 秒，得到 10 米/秒。')
    },
    {
      q: pair('Where can you read the car’s speed at one instant from its distance graph?', '在路程—时间图上，怎样求出小车在某一时刻的速率？'),
      options: [pair('Find the height of the point.', '读出这个点的纵坐标。'), pair('Find the slope of the tangent at the point.', '求这个点处切线的斜率。'), pair('Find the area under the distance graph.', '求路程图下方的面积。'), pair('Find the time shown below the point.', '读出这个点的横坐标。')],
      answer: 1,
      explain: pair('The tangent slope measures the rate of change at that instant. The height of the distance graph measures the distance already traveled.', '切线斜率表示路程在这个时刻的变化率。路程图上点的高度表示已经走过的路程。')
    },
    {
      q: pair('Zoom in around a point on the smooth distance curve. What do you see?', '在光滑的路程曲线上，围绕同一个点不断放大。你会看到什么？'),
      options: [pair('The curve becomes a circle.', '曲线变成一个圆。'), pair('The car slows down.', '小车变慢了。'), pair('The curve looks more like its tangent.', '曲线看起来越来越像它的切线。'), pair('The tangent slope gets bigger.', '切线的斜率越来越大。')],
      answer: 2,
      explain: pair('A smooth curve looks nearly straight close to the point. The speed reading stays the same.', '光滑曲线在这个点附近的一小段看起来接近直线。放大改变了观察范围，小车在该点的速率保持不变。')
    },
    {
      q: pair('A strip is 2 seconds wide and 7 meters per second high. What does its area estimate?', '速率图上一个长方形的宽是 2 秒，高是 7 米/秒。它的面积表示什么？'),
      options: [pair('An acceleration of 14 meters per second squared', '14 米/秒² 的加速度'), pair('A speed of 9 meters per second', '9 米/秒的速率'), pair('A time of 3.5 seconds', '3.5 秒的时间'), pair('A distance of 14 meters', '14 米的路程')],
      answer: 3,
      explain: pair('Multiply 7 meters per second by 2 seconds. The seconds cancel, giving 14 meters of distance.', '用 7 米/秒乘 2 秒。“秒”约掉后，得到 14 米的路程。')
    },
    {
      q: pair('The speed graph rises. Your strips use left-edge heights. How does the strip total compare?', '速率图一直在上升。每个长方形都取左端的速率作为高度。估算值与真实路程相比如何？'),
      options: [pair('The estimate is too low.', '估算值偏小。'), pair('The estimate is too high.', '估算值偏大。'), pair('The estimate is exactly right.', '估算值恰好相等。'), pair('The estimate is always zero.', '估算值总是零。')],
      answer: 0,
      explain: pair('On a rising graph, each left edge is the lowest point of its interval. The rectangles leave a little area above them. Thinner rectangles leave less area behind in this trip.', '图像上升时，每一小段的左端最低。长方形上方还留有一些面积。在这段旅程中，长方形越窄，漏掉的面积就越小。')
    },
    {
      q: pair('You have the speed graph. How can you find the distance traveled in the first 6 seconds?', '看速率图，怎样求出小车在前 6 秒内走过的路程？'),
      options: [pair('Use the slope of the speed graph at 6 seconds.', '求第 6 秒末速率图的斜率。'), pair('Find the area under the speed graph from 0 to 6 seconds.', '求 0 到 6 秒之间速率图下方的面积。'), pair('Use only the speed at 6 seconds.', '只读第 6 秒末的速率。'), pair('Add 6 to the starting speed.', '把 6 加在起步速率上。')],
      answer: 1,
      explain: pair('The area adds up the distance covered in each little time interval.', '图线下的面积把每一小段时间走过的路程加起来。')
    },
    {
      q: pair('In Liu Hui’s method, what happens when you double the sides of a regular polygon inscribed in a circle?', '按照刘徽割圆术，把圆内接正多边形的边数加倍，会发生什么？'),
      options: [pair('The circle gets larger.', '圆变大了。'), pair('The polygon’s area doubles.', '多边形的面积加倍了。'), pair('The polygon fills more of the same circle.', '多边形填满了同一个圆中更大的部分。'), pair('The circle’s area shrinks.', '圆的面积变小了。')],
      answer: 2,
      explain: pair('Doubling the sides adds pieces between the old polygon and the circle. The remaining gap gets smaller.', '边数加倍时，新添的角填进了原来的空隙。剩下的空隙变小了。')
    },
    {
      q: pair('Which close fraction for π did Zu Chongzhi give?', '祖冲之给出的圆周率密率是哪个分数？'),
      options: [pair('3/1', '3/1'), pair('7/22', '7/22'), pair('355/133', '355/133'), pair('355/113', '355/113')],
      answer: 3,
      explain: pair('Zu Chongzhi gave 355/113 as a close approximation and placed π between 3.1415926 and 3.1415927.', '祖冲之给出了近似分数 355/113，还把圆周率夹在 3.1415926 与 3.1415927 之间。')
    },
    {
      q: pair('Two stacks are equally tall. Their slices match in area at every height. What else is equal?', '两叠纸一样高。同一高度的截面积都相等。还有什么相等？'),
      options: [pair('The volumes are equal.', '体积相等。'), pair('Their surfaces have equal areas.', '表面积相等。'), pair('Their shapes must be the same.', '形状一定相同。'), pair('The leaning solid has less volume.', '倾斜的立体体积较小。')],
      answer: 0,
      explain: pair('Layers at the same height have the same area. Adding thin layers of equal thickness gives equal volumes.', '同一高度的薄层面积相等。按同样的厚度累加，两叠纸的体积相等。')
    }
  ];

  const duration = 12;
  const medium = 2;
  const state = {
    time: 4, pedal: medium, lensTime: 4, zoom: 1, areaTime: 6, strips: 4,
    sample: 'left', polygon: 0, height: 4, lean: .65
  };
  const speed = t => 4 + state.pedal * t;
  const distance = t => 4 * t + state.pedal * t * t / 2;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const decimals = (n, digits = 2) => n.toFixed(digits);
  const compact = (n, digits = 2) => Number(decimals(n, digits)).toString();
  const setText = (node, value) => {
    if (node.textContent !== String(value)) node.textContent = value;
  };
  const readout = (id, value) => setText(document.getElementById(id), value);
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const plots = {};
  let driving = false;
  let roadVisible = false;
  let autoplay = true;
  let previousFrame = null;
  let driveFrame = 0;
  let sliceFrame = 0;
  let polygonTimer = 0;
  let polygonFrame = 0;
  let polygonTween;
  let repaintFrame = 0;
  let backdrop;
  let colors;

  function rangeReadout(id, value, text) {
    const input = document.getElementById(id);
    if (Math.abs(Number(input.value) - value) > 1e-8) input.value = value;
    input.setAttribute('aria-valuetext', text);
    readout(id + '-value', text);
  }

  function updateTripReadouts() {
    const t = state.time;
    const sliderValue = Number(decimals(t));
    const text = compact(t) + ' ' + L(labels.seconds);
    rangeReadout('time', sliderValue, text);
    rangeReadout('graph-time', sliderValue, text);
    readout('tripTime', decimals(t, 1));
    readout('tripDistance', decimals(distance(t), 1));
    readout('tripSpeed', decimals(speed(t), 1));
    readout('acceleration', state.pedal);
  }

  function lensData() {
    const t = state.lensTime;
    const gap = 2 / state.zoom;
    const offset = t <= duration / 2 ? gap : -gap;
    const secant = speed(t) + state.pedal * offset / 2;
    rangeReadout('zoom-level', Math.log2(state.zoom), compact(state.zoom, 1) + '×');
    rangeReadout('lens-time', t, compact(t, 1) + ' ' + L(labels.seconds));
    readout('gap', decimals(gap, 5));
    readout('secant', decimals(secant, 3));
    readout('tangent', decimals(speed(t), 3));
    return { t, gap, offset, secant };
  }

  function areaData() {
    const t = state.areaTime;
    const width = t / state.strips;
    const fromLeft = state.sample === 'left';
    // The triangular slivers between the steps and line sum to a·t²/(2n).
    const error = state.pedal * t * width / 2;
    const estimate = distance(t) + (fromLeft ? -error : error);
    const sampleSpeed = t ? speed(fromLeft ? t - width : t) : 0;
    rangeReadout('area-time', t, compact(t) + ' ' + L(labels.seconds));
    readout('area-end', compact(t));
    readout('estimate', decimals(estimate, 3));
    readout('actual', decimals(distance(t), 3));
    readout('error', error > 0 && error < .001 ? '<0.001' : decimals(error, 3));
    readout('sample-speed', compact(sampleSpeed, 3));
    readout('strip-width', compact(width, 5));
    readout('sample-distance', compact(sampleSpeed * width, 5));
    readout('area-insight', L(t === 0 ? labels.start : !state.pedal ? labels.exact : fromLeft ? labels.below : labels.above));
    return { t, width };
  }

  function updateControls() {
    for (const key of ['pedal', 'zoom', 'strips', 'sample']) {
      $$('[data-' + key + ']').forEach(button => {
        button.setAttribute('aria-pressed', String(button.dataset[key] === String(state[key])));
      });
    }
    readout('trip-play', L(driving ? labels.pause : state.time >= duration ? labels.replay : labels.play));
    readout('polygon-play', L(polygonTimer ? labels.polygonPause : state.polygon === 9 ? labels.polygonReplay : labels.polygonPlay));
    $('#polygon-back').setAttribute('aria-disabled', String(state.polygon === 0));
    $('#polygon-next').setAttribute('aria-disabled', String(state.polygon === 9));
    readout('slice-slide', L(leanTarget >= 1 ? labels.sliceStraighten : labels.sliceLean));
  }

  function prepareCanvas(id) {
    const canvas = document.getElementById(id);
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return null;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(w * ratio);
    const pixelsHigh = Math.round(h * ratio);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(pixelsWide / w, 0, 0, pixelsHigh / h, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function line(ctx, points, stroke, width = 1, dash = []) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function shape(ctx, points, fill, stroke, width = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function dot(ctx, x, y, radius, color, outline) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = color;
    ctx.fill();
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  }

  function axes(id, colors, xDomain, yDomain, xTicks, yTicks) {
    const surface = prepareCanvas(id);
    if (!surface) return null;
    const { ctx, w, h } = surface;
    const left = id === 'zoom-plot' ? 59 : 42, top = 15, right = w - 18, bottom = h - 27;
    const x = t => left + (t - xDomain[0]) / (xDomain[1] - xDomain[0]) * (right - left);
    const y = v => bottom - (v - yDomain[0]) / (yDomain[1] - yDomain[0]) * (bottom - top);
    plots[id] = { left, right };
    ctx.font = '600 14px Nunito, system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (const v of yTicks) {
      line(ctx, [[left, y(v)], [right, y(v)]], colors.grid);
      ctx.fillStyle = colors.axis;
      ctx.fillText(compact(v, 3), left - 7, y(v));
    }
    ctx.textAlign = 'center';
    for (const t of xTicks) {
      line(ctx, [[x(t), top], [x(t), bottom]], colors.grid);
      ctx.fillStyle = colors.axis;
      ctx.fillText(compact(t, 3), x(t), bottom + 13);
    }
    line(ctx, [[left, top], [left, bottom], [right, bottom]], colors.axis);
    ctx.save();
    ctx.beginPath();
    ctx.rect(left - 7, top - 7, right - left + 14, bottom - top + 14);
    ctx.clip();
    return { ctx, x, y, top, bottom };
  }

  function curve(plot, fn, first, last, color, width = 2.8) {
    const points = Array.from({ length: 73 }, (_, index) => {
      const t = first + (last - first) * index / 72;
      return [plot.x(t), plot.y(fn(t))];
    });
    line(plot.ctx, points, color, width);
  }

  function drawTripPlots(colors) {
    const t = state.time;
    const distancePlot = axes('distance-plot', colors, [0, duration], [0, 280], [0, 3, 6, 9, 12], [0, 70, 140, 210, 280]);
    if (distancePlot) {
      const { ctx, x, y } = distancePlot;
      const s = distance(t);
      curve(distancePlot, distance, 0, duration, colors.curve);
      const left = Math.max(0, t - 2.2);
      const right = Math.min(duration, t + 2.2);
      line(ctx, [[x(left), y(s + speed(t) * (left - t))], [x(right), y(s + speed(t) * (right - t))]], colors.purple, 1.9, [5, 4]);
      line(ctx, [[x(t), y(0)], [x(t), y(s)]], colors.axis, 1.2, [3, 4]);
      dot(ctx, x(t), y(s), 6, colors.purple, colors.paper);
      ctx.restore();
    }
    const speedPlot = axes('speed-plot', colors, [0, duration], [0, 40], [0, 3, 6, 9, 12], [0, 10, 20, 30, 40]);
    if (speedPlot) {
      const { ctx, x, y } = speedPlot;
      const v = speed(t);
      shape(ctx, [[x(0), y(0)], [x(0), y(speed(0))], [x(t), y(v)], [x(t), y(0)]], colors.tealFill);
      curve(speedPlot, speed, 0, duration, colors.teal);
      line(ctx, [[x(t), y(0)], [x(t), y(v)]], colors.axis, 1.2, [3, 4]);
      dot(ctx, x(t), y(v), 6, colors.teal, colors.paper);
      ctx.restore();
    }

  }

  function drawLens(colors, { t, gap, offset, secant }) {
    // Both axes shrink with the window. Keep their scales proportional during zoom.
    const yExtent = gap * Math.max(8, speed(t) * 1.35);
    const first = Math.max(-gap * 1.1, -t);
    const last = Math.min(gap * 1.1, duration - t);
    const margin = gap * .12;
    const ticks = [-gap, 0, gap].filter(tick => tick >= first && tick <= last);
    const zoom = axes('zoom-plot', colors, [first - margin, last + margin], [-yExtent, yExtent],
      ticks, [-yExtent / 2, 0, yExtent / 2]);
    if (!zoom) return;
    const { ctx, x, y, top, bottom } = zoom;
    line(ctx, [[x(0), top], [x(0), bottom]], colors.axis, 1, [3, 3]);
    line(ctx, [[x(first - margin), y(0)], [x(last + margin), y(0)]], colors.grid);
    const local = dt => speed(t) * dt + state.pedal * dt * dt / 2;
    const scene = Array.from({ length: 49 }, (_, i) => first + (last - first) * i / 48);
    shape(ctx, [...scene.map(dt => [x(dt), y(local(dt))]),
      [x(last), y(speed(t) * last)], [x(first), y(speed(t) * first)]], colors.goldFill);
    curve(zoom, local, first, last, colors.curve, 3);
    const overlap = offset > 0 ? last : first;
    line(ctx, [[x(0), y(0)], [x(overlap), y(secant * overlap)]], colors.gold, 2);
    line(ctx, [[x(first), y(speed(t) * first)], [x(last), y(speed(t) * last)]], colors.purple, 2, [6, 5]);
    dot(ctx, x(offset), y(local(offset)), 5, colors.gold, colors.paper);
    dot(ctx, x(0), y(0), 5, colors.purple, colors.paper);
    ctx.restore();
  }

  function drawArea(colors, { t, width }) {
    const plot = axes('area-plot', colors, [0, duration], [0, 40], [0, 3, 6, 9, 12], [0, 10, 20, 30, 40]);
    if (!plot) return;
    const { ctx, x, y } = plot;
    const baseline = y(0);
    const exactRegion = [[x(0), baseline], [x(0), y(speed(0))], [x(t), y(speed(t))], [x(t), baseline]];
    shape(ctx, exactRegion, colors.goldFill);
    if (t > 0) {
      const pixelWidth = x(width) - x(0);
      // At subpixel widths, draw a continuous silhouette and keep all strips in the estimate.
      if (pixelWidth < 1) shape(ctx, exactRegion, colors.tealStrong);
      for (let i = 0; i < state.strips && pixelWidth >= 1; i++) {
        const start = x(i * width);
        const v = speed((i + Number(state.sample === 'right')) * width);
        const top = y(v);
        const last = i === state.strips - 1;
        ctx.fillStyle = last ? colors.goldStrong : colors.tealStrong;
        ctx.fillRect(start, top, pixelWidth + .02, baseline - top);
        if (pixelWidth >= 3) {
          line(ctx, [[start, baseline], [start, top], [start + pixelWidth, top]], last ? colors.gold : colors.teal, .75);
        }
      }
    }
    curve(plot, speed, 0, duration, colors.teal);
    line(ctx, [[x(t), baseline], [x(t), y(speed(t))]], colors.axis, 1.5, [4, 4]);
    dot(ctx, x(t), y(speed(t)), 5, colors.teal, colors.paper);
    ctx.restore();
  }

  function paintLandscape(ctx, w, h) {
    const sky = ctx.createLinearGradient(0, 0, w * .22, h);
    sky.addColorStop(0, '#151c3e');
    sky.addColorStop(.4, '#4d305e');
    sky.addColorStop(.78, '#a45268');
    sky.addColorStop(1, '#e99879');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const sunX = w * .75, sunY = h * .47, radius = h * .23;
    const glow = ctx.createRadialGradient(sunX, sunY, radius * .65, sunX, sunY, radius * 2.2);
    glow.addColorStop(0, '#ffad826e');
    glow.addColorStop(1, '#ffad8200');
    dot(ctx, sunX, sunY, radius * 2.2, glow);
    const sun = ctx.createLinearGradient(0, sunY - radius, 0, sunY + radius);
    sun.addColorStop(0, '#fff1bc');
    sun.addColorStop(1, '#f19570');
    dot(ctx, sunX, sunY, radius, sun);
    for (let i = 0; i < 7; i++) {
      const y = sunY + radius * (i + 1) / 9;
      const half = Math.sqrt(radius ** 2 - (y - sunY) ** 2);
      line(ctx, [[sunX - half, y], [sunX + half, y]], '#b5657466', 1 + i * .7);
    }
    for (let i = 0; i < 41; i++) {
      const x = (i * .371 + .022) % 1 * w;
      const y = h * (.045 + ((i * .123) % .27));
      if (Math.hypot(x - sunX, y - sunY) > radius + 8) {
        dot(ctx, x, y, i % 7 ? .7 : 1.25, i % 3 ? '#f6cbcb80' : '#ffebd4');
      }
    }

    const ridge = (points, fill) => shape(ctx, [...points.map(([x,y]) => [w*x,h*y]), [w,h], [0,h]], fill);
    ridge([[0,.66],[.09,.51],[.16,.47],[.24,.58],[.33,.39],[.39,.33],[.46,.42],
      [.50,.43],[.60,.57],[.69,.62],[.79,.55],[.85,.51],[1,.6]], '#62466e');
    ridge([[.25,.61],[.39,.33],[.46,.42],[.50,.43],[.59,.56],[.49,.51],[.43,.47],
      [.42,.52],[.36,.45],[.34,.51],[.31,.51]], '#795474');
    ridge([[0,.68],[.11,.66],[.19,.57],[.27,.55],[.31,.61],[.42,.62],[.47,.54],
      [.59,.64],[.68,.67],[.81,.63],[.92,.56],[1,.59]], '#3e355a');
    ridge([[0,.67],[.08,.62],[.18,.65],[.3,.72],[.56,.74],[.68,.7],
      [.8,.68],[.91,.63],[1,.66]], '#252641');

    const road = ctx.createLinearGradient(0,h*.76,0,h);
    road.addColorStop(0,'#303148');
    road.addColorStop(1,'#171e33');
    ctx.fillStyle = road;
    ctx.fillRect(0, h * .76, w, h * .24);
    line(ctx, [[0,h*.76],[w,h*.76]], '#c2a0ba80');
    line(ctx, [[0,h*.91],[w,h*.91]], '#e0c1d47a', 1.2, [11, 10]);
  }

  function drawRoad() {
    const surface = prepareCanvas('road');
    if (!surface) return;
    const { ctx, w, h } = surface;
    const { width, height } = ctx.canvas;
    if (!backdrop || backdrop.width !== width || backdrop.height !== height) {
      backdrop = document.createElement('canvas');
      backdrop.width = width;
      backdrop.height = height;
      const background = backdrop.getContext('2d');
      background.setTransform(width / w, 0, 0, height / h, 0, 0);
      paintLandscape(background, w, h);
    }
    ctx.drawImage(backdrop, 0, 0, w, h);

    const start = 32, end = w - 46;
    const roadX = t => start + (end - start) * distance(t) / 264;
    const finish = roadX(duration);
    const flagY = h * .66, lane = h * .84;
    line(ctx, [[finish + 15, flagY], [finish + 15, lane]], '#e4d8f0', 1.4);
    for (let row = 0; row < 3; row++) {
      for (let col = 0; col < 4; col++) {
        ctx.fillStyle = (row + col) % 2 ? '#312c48' : '#fff0d2';
        ctx.fillRect(finish + 16 + col * 4, flagY + row * 4, 4, 4);
      }
    }
    const carX = roadX(state.time);
    const trailY = h * .957;
    line(ctx, [[start, trailY], [carX, trailY]], '#9cf6dd44', 8);
    line(ctx, [[start, trailY], [carX, trailY]], '#9cf6dd', 2);
    for (let t = 0; t <= state.time; t += 2) dot(ctx, roadX(t), trailY, 4, '#d6fff0', '#243c47');

    ctx.save();
    ctx.translate(carX, lane);
    ctx.scale(1.13, 1.13);
    const beam = ctx.createLinearGradient(21, 0, 75, 0);
    beam.addColorStop(0, '#ffe4ae75');
    beam.addColorStop(1, '#ffe4ae00');
    shape(ctx, [[21,-8],[75,-12],[75,7],[21,-4]], beam);
    shape(ctx, [[-24,-4],[-21,-11],[-12,-13],[-6,-23],[9,-23],[17,-14],[23,-12],[26,-6],[24,0],[-24,0]],
      '#ffa58b', '#1c1c36', 1.5);
    shape(ctx, [[-9,-14],[-4,-20],[3,-20],[3,-14]], '#52476d');
    shape(ctx, [[6,-20],[8,-20],[15,-14],[6,-14]], '#52476d');
    line(ctx, [[-21,-5], [23,-5]], '#d57276', 2);
    line(ctx, [[19,-9], [24,-8]], '#fff8da', 2.5);
    line(ctx, [[-23,-6], [-19,-6]], '#ffd4c4', 2);
    for (const wheel of [-14, 15]) {
      dot(ctx, wheel, 0, 5.7, '#17162a');
      dot(ctx, wheel, 0, 2.6, '#b7a4bf');
    }
    ctx.restore();
  }

  function drawPolygon(colors, sides) {
    const surface = prepareCanvas('circle-plot');
    if (!surface) return;
    const { ctx, w, h } = surface;
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * .395;
    dot(ctx, cx + 1, cy + 4, r + 5, colors.goldFill);
    dot(ctx, cx, cy, r, colors.goldStrong, colors.gold);
    const count = polygonTween?.sides ?? Math.min(sides, 768);
    const oddRadius = polygonTween
      ? r * (Math.cos(2 * Math.PI / count) * (1 - polygonTween.mix) + polygonTween.mix)
      : r;
    const points = Array.from({ length: count }, (_, i) => {
      const angle = i * 2 * Math.PI / count - Math.PI / 2;
      const radius = i % 2 ? oddRadius : r;
      return [cx + radius * Math.cos(angle), cy + radius * Math.sin(angle)];
    });
    shape(ctx, points, colors.solid, colors.teal, 1.7);
    if (count <= 48) {
      for (const point of points) line(ctx, [[cx, cy], point], colors.tealStrong);
    }
    for (let i = 0; i < 7; i++) {
      const angle = i * Math.PI * 2 / 7;
      const x = cx + Math.cos(angle) * r * .56;
      const y = cy + Math.sin(angle) * r * .56;
      dot(ctx, x, y, r * .091, colors.goldFill, colors.gold);
      dot(ctx, x - 1, y - 1, r * .026, colors.gold);
    }
    line(ctx, [[cx,cy], [cx,cy-r]], colors.axis, 1.3, [3,4]);
    dot(ctx, cx, cy, 4, colors.teal);
    ctx.font = '700 14px Nunito, system-ui, sans-serif';
    ctx.fillStyle = colors.axis;
    ctx.fillText('1 cm', cx + 8, cy - r * .25);
  }

  function drawSlices(colors) {
    const surface = prepareCanvas('slice-plot');
    if (!surface) return;
    const { ctx, w, h } = surface;
    const scale = Math.min(w / 29, h / 15);
    const baseline = h * .78;
    const height = state.height;
    const sections = [w * .25, w * .69].map((center, i) => (level) => {
      const halfSide = (6 - .5 * level) / 2;
      const x = (a, b) => center + scale * (a + b * .55 + i * level * .53 * state.lean);
      const y = b => baseline + scale * (b * .35 - level * 1.05);
      return [[x(-halfSide, -halfSide), y(-halfSide)], [x(halfSide, -halfSide), y(-halfSide)],
        [x(halfSide, halfSide), y(halfSide)], [x(-halfSide, halfSide), y(halfSide)]];
    });
    const horizontal = baseline - scale * height * 1.05;
    line(ctx, [[w * .05, horizontal], [w * .96, horizontal]], colors.gold, 1.3, [4, 5]);
    for (const section of sections) {
      const base = section(0), top = section(8), cut = section(height);
      shape(ctx, base, colors.tealFill, colors.teal);
      shape(ctx, [base[0], base[3], top[3], top[0]], colors.tealFill, colors.teal);
      shape(ctx, [base[3], base[2], top[2], top[3]], colors.tealFill, colors.teal);
      shape(ctx, [base[2], base[1], top[1], top[2]], colors.tealStrong, colors.teal);
      shape(ctx, top, colors.tealFill, colors.teal);
      for (let level = .5; level < 8; level += .5) {
        const layer = section(level);
        line(ctx, [layer[3], layer[2], layer[1]], colors.tealStrong);
      }
      shape(ctx, cut, colors.goldStrong, colors.gold, 2);
      line(ctx, [cut[0], cut[2]], colors.gold, 1, [3, 3]);
    }
  }

  function drawTrip() {
    updateTripReadouts();
    drawRoad();
    drawTripPlots(colors);
  }

  function draw() {
    const style = getComputedStyle(document.body);
    const color = name => style.getPropertyValue('--calc-' + name).trim();
    const teal = color('teal'), gold = color('gold');
    colors = {
      purple: color('purple'), curve: color('curve'), teal, gold, grid: color('grid'), axis: color('axis'), paper: color('paper'),
      tealFill: teal + '21', tealStrong: teal + '59', goldFill: gold + '31', goldStrong: gold + '71', solid: color('mint')
    };
    drawTrip();
    drawLens(colors, lensData());
    drawArea(colors, areaData());
    const sides = 6 * 2 ** state.polygon;
    const area = sides * Math.sin(2 * Math.PI / sides) / 2;
    readout('sides', sides.toLocaleString(Lab.lang === 'zh' ? 'zh-CN' : 'en-US'));
    readout('polygon-area', decimals(area, 7));
    readout('polygon-gap', decimals(Math.PI - area, 7));
    const sliceArea = (6 - state.height * .5) ** 2;
    rangeReadout('height', state.height, compact(state.height, 1) + ' ' + L(labels.centimeters));
    const lean = Math.round(state.lean * 100);
    rangeReadout('lean', lean, lean + '%');
    readout('polygon-star', state.polygon === 9 ? L(labels.polygonEnd) : '');
    readout('slice-star', sliceStar ? L(labels.sliceGoal) : '');
    readout('left-area', decimals(sliceArea));
    readout('right-area', decimals(sliceArea));
    drawPolygon(colors, sides);
    drawSlices(colors);
  }

  function scheduleDraw() {
    if (repaintFrame) return;
    repaintFrame = requestAnimationFrame(() => {
      repaintFrame = 0;
      draw();
    });
  }

  function stopDrive() {
    driving = false;
    previousFrame = null;
    cancelAnimationFrame(driveFrame);
    updateControls();
  }

  function drive(timestamp) {
    if (!driving) return;
    if (previousFrame !== null) state.time = Math.min(duration, state.time + Math.min(.05, (timestamp - previousFrame) / 1000));
    previousFrame = timestamp;
    drawTrip();
    if (state.time >= duration) stopDrive();
    else driveFrame = requestAnimationFrame(drive);
  }

  function startDrive() {
    if (reduceMotion.matches) {
      seekTrip(state.time >= duration ? 0 : duration);
      return;
    }
    if (state.time >= duration) state.time = 0;
    driving = true;
    updateControls();
    driveFrame = requestAnimationFrame(drive);
  }

  function seekTrip(t) {
    autoplay = false;
    state.time = t;
    stopDrive();
    scheduleDraw();
  }

  function seekArea(t) {
    state.areaTime = t;
    scheduleDraw();
  }

  function bindGraph(id, seek) {
    const canvas = document.getElementById(id);
    let start;
    const move = event => {
      const { left, right } = plots[id];
      const x = event.clientX - canvas.getBoundingClientRect().left;
      seek(clamp(Math.round((x - left) * duration / (right - left) * 100) / 100, 0, duration));
    };
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !plots[id]) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY };
      canvas.setPointerCapture(event.pointerId);
      if (event.pointerType !== 'touch') move(event);
    });
    canvas.addEventListener('pointermove', event => {
      if (start?.id !== event.pointerId) return;
      if (event.pointerType === 'touch' &&
          Math.abs(event.clientX - start.x) < Math.max(5, Math.abs(event.clientY - start.y))) return;
      move(event);
    });
    canvas.addEventListener('pointerup', event => {
      if (start?.id === event.pointerId) move(event);
    });
    canvas.addEventListener('lostpointercapture', () => { start = undefined; });
  }

  function stopPolygon() {
    clearInterval(polygonTimer);
    polygonTimer = 0;
  }

  function setPolygon(step) {
    const previous = state.polygon;
    state.polygon = clamp(step, 0, 9);
    if (state.polygon === 9) stopPolygon();
    cancelAnimationFrame(polygonFrame);
    polygonTween = undefined;
    const sides = 6 * 2 ** Math.max(state.polygon, previous);
    if (!reduceMotion.matches && Math.abs(state.polygon - previous) === 1 && sides <= 768) {
      const start = performance.now();
      const forward = state.polygon > previous;
      polygonTween = { sides, mix: Number(!forward) };
      const animate = now => {
        const progress = clamp((now - start) / 320, 0, 1);
        const ease = 1 - (1 - progress) ** 3;
        polygonTween.mix = forward ? ease : 1 - ease;
        if (progress < 1) polygonFrame = requestAnimationFrame(animate);
        else polygonTween = undefined;
        drawPolygon(colors, 6 * 2 ** state.polygon);
      };
      polygonFrame = requestAnimationFrame(animate);
    }
    updateControls();
    scheduleDraw();
  }

  let leanTarget = state.lean;
  let sliceStar = false;
  function setLean(target, animate = false) {
    cancelAnimationFrame(sliceFrame);
    leanTarget = target;
    if (animate && !reduceMotion.matches) {
      const start = performance.now();
      const initial = state.lean;
      const slide = now => {
        const progress = clamp((now - start) / 450, 0, 1);
        state.lean = initial + (target - initial) * (1 - (1 - progress) ** 3);
        const percent = Math.round(state.lean * 100);
        rangeReadout('lean', percent, percent + '%');
        drawSlices(colors);
        if (progress < 1) sliceFrame = requestAnimationFrame(slide);
      };
      sliceFrame = requestAnimationFrame(slide);
    } else {
      state.lean = target;
      scheduleDraw();
    }
    updateControls();
  }

  const metricGroups = {
    trip: ['tripTime', 'tripDistance', 'tripSpeed'],
    lens: ['gap', 'secant', 'tangent'],
    area: ['area-end', 'estimate', 'actual', 'error'],
    polygon: ['sides', 'polygon-area', 'polygon-gap'],
    slice: ['left-area', 'right-area']
  };

  function measurementText(group, lang) {
    const separator = lang === 'zh' ? '。' : '. ';
    const values = metricGroups[group].map(id => {
      const output = document.getElementById(id);
      const label = $('dt', output.closest('div'));
      const name = lang === 'zh' ? label.dataset.zh : label.dataset.en || label.textContent;
      return name + (lang === 'zh' ? '，' : ', ') + output.textContent.replace('<', labels.lessThan[lang]);
    });
    if (group === 'trip') values.push(lang === 'zh' ? '每秒增加的速率，' + state.pedal + ' 米每秒' :
      'Speed gained each second, ' + state.pedal + ' meters per second');
    if (group === 'area' && state.areaTime) {
      const text = id => document.getElementById(id).textContent;
      values.push(lang === 'zh'
        ? '最后一条细条：' + text('sample-speed') + ' 米每秒乘 ' + text('strip-width') + ' 秒，约等于 ' + text('sample-distance') + ' 米'
        : 'Last strip. ' + text('sample-speed') + ' meters per second times ' + text('strip-width') +
          ' seconds gives about ' + text('sample-distance') + ' meters');
    }
    if (group === 'slice') values.unshift(lang === 'zh' ? '高度，' + compact(state.height, 1) + ' 厘米' :
      'Height, ' + compact(state.height, 1) + ' centimeters');
    return values.join(separator);
  }

  function setupQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: quiz.length, pool: quiz });
    $('.qtext', host).tabIndex = -1;
    $('.feedback', host).tabIndex = -1;
    $('.feedback', host).setAttribute('aria-describedby', 'quiz-explanation');
    $('.explain', host).id = 'quiz-explanation';
    host.addEventListener('click', event => {
      if (event.target.closest('.opts > button')) $('.feedback', host).focus({ preventScroll: true });
      if (event.target.closest('.qnext')) $('.qtext', host).focus({ preventScroll: true });
    });
  }

  Lab.ready(() => {
    // Keep the prerequisite link in previews while it waits for its public catalog entry.
    const infinity = Lab.subject?.all?.find(topic => topic.id === 'infinity');
    if (infinity?.soon && /(^|\.)shanchuan\.org$/.test(location.hostname)) $('#infinity-link').hidden = true;

    $('#trip-play').addEventListener('click', () => {
      autoplay = false;
      if (driving) stopDrive();
      else startDrive();
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        roadVisible = entry.isIntersecting;
        if (!roadVisible && driving) stopDrive();
        if (roadVisible && autoplay && !document.hidden && !reduceMotion.matches) {
          autoplay = false;
          startDrive();
        }
      });
      observer.observe($('.calc-cockpit'));
    } else if (!reduceMotion.matches) {
      autoplay = false;
      startDrive();
    }
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && driving) stopDrive();
      if (!document.hidden && roadVisible && autoplay && !reduceMotion.matches) {
        autoplay = false;
        startDrive();
      }
    });

    for (const key of ['pedal', 'zoom', 'strips', 'sample']) {
      $$('[data-' + key + ']').forEach(button => button.addEventListener('click', () => {
        state[key] = key === 'sample' ? button.dataset[key] : Number(button.dataset[key]);
        if (key === 'pedal' && state.time >= duration) seekTrip(4);
        updateControls();
        scheduleDraw();
      }));
    }
    for (const id of ['time', 'graph-time']) {
      $('#' + id).addEventListener('input', event => seekTrip(Number(event.target.value)));
    }
    $('#lens-time').addEventListener('input', event => {
      state.lensTime = Number(event.target.value);
      scheduleDraw();
    });
    $('#zoom-level').addEventListener('input', event => {
      state.zoom = 2 ** Number(event.target.value);
      updateControls();
      scheduleDraw();
    });
    $('#area-time').addEventListener('input', event => seekArea(Number(event.target.value)));
    bindGraph('distance-plot', seekTrip);
    bindGraph('area-plot', seekArea);

    for (const [id, limit, delta] of [['polygon-back', 0, -1], ['polygon-next', 9, 1]]) {
      $('#' + id).addEventListener('click', () => {
        if (state.polygon === limit) return;
        stopPolygon();
        setPolygon(state.polygon + delta);
      });
    }
    $('#polygon-play').addEventListener('click', () => {
      if (polygonTimer) stopPolygon();
      else if (reduceMotion.matches) setPolygon(state.polygon === 9 ? 0 : 9);
      else {
        if (state.polygon === 9) setPolygon(0);
        polygonTimer = setInterval(() => setPolygon(state.polygon + 1), 550);
      }
      updateControls();
    });
    $('#lean').addEventListener('input', event => setLean(Number(event.target.value) / 100));
    $('#slice-slide').addEventListener('click', () => setLean(leanTarget >= 1 ? 0 : 1, true));
    $('#height').addEventListener('input', event => {
      state.height = Number(event.target.value);
      if (state.height === 6) sliceStar = true;
      scheduleDraw();
    });
    $$('[data-read-metrics]').forEach(button => button.addEventListener('click', event => {
      draw();
      speakLiveValue(measurementText(button.dataset.readMetrics, Lab.lang));
    }));
    const resize = new ResizeObserver(scheduleDraw);
    $$('.calc-cockpit canvas, main canvas').forEach(canvas => resize.observe(canvas));
    window.addEventListener('labtheme', scheduleDraw);
    new MutationObserver(scheduleDraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', scheduleDraw);
    reduceMotion.addEventListener('change', () => {
      if (!reduceMotion.matches) return;
      autoplay = false;
      stopDrive();
      stopPolygon();
      cancelAnimationFrame(polygonFrame);
      polygonTween = undefined;
      setLean(leanTarget);
    });
    document.fonts?.ready.then(scheduleDraw);
    setupQuiz();
    Lab.onLang(() => {
      $('#zu-photo').alt = L(labels.photo);
      const voice = $('.lab-voice');
      voice.title = L(labels.voice);
      voice.setAttribute('aria-label', voice.title);
      $('.lab-theme').title = L(Lab.UI.theme);
      $('.lab-theme').setAttribute('aria-label', L(Lab.UI.theme));
      $$('.lab-lang button').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === Lab.lang)));
      $$('[data-calc-label]').forEach(node => node.setAttribute('aria-label', L(labels[node.dataset.calcLabel])));
      updateControls();
      scheduleDraw();
    });
    draw();
  });

  const readings = texts => texts.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
  // The block reader handles body copy. Register control labels and all closed or unrevealed copy too.
  Lab.readAll(() => {
    const staticText = $$('main [data-zh], header [data-zh], .lab-nav [data-zh], .lab-footer .pn [data-zh]')
      .filter(node => !node.closest('[data-noread]'))
      .map(node => pair(node.dataset.en || node.textContent, node.dataset.zh));
    const fixed = readings([...staticText, ...Object.values(labels), Lab.UI.theme]);
    const score = [];
    for (let i = 0; i <= quiz.length; i++) {
      for (const lang of ['en', 'zh']) {
        const n = quiz.length;
        if (i) score.push([Lab.UI.q[lang].replace('{n}', i).replace('{t}', n), lang]);
        score.push([Lab.UI.done[lang].replace('{s}', i).replace('{t}', n), lang]);
      }
    }
    const invariable = ['1 cm', ...$$('[data-zoom], [data-strips]').map(node => node.textContent.trim())]
      .flatMap(text => readings([pair(text, text)]));
    const numbers = [0, 3, 6, 9, 12, 10, 20, 30, 40, 70, 140, 210, 280]
      .flatMap(value => readings([pair(String(value), String(value))]));
    return [...fixed, ...score, ...invariable, ...numbers, ['EN', 'en'], ['中文', 'zh']];
  });
  if (Lab.collectAll) {
    Lab.registerPool(readings([Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...quiz.flatMap(question => [
      question.q, ...question.options, question.explain,
      pair(Lab.UI.wrong.en + question.options[question.answer].en, Lab.UI.wrong.zh + question.options[question.answer].zh)
    ])]));
  }
})();

// Live values use the browser voice and never enter the recording inventory.
function speakLiveValue(text, options = {}) {
  if (Lab.collectAll || window.__cap) { options.onend?.(true); return null; }
  const synth = window.speechSynthesis;
  if (!synth || !window.SpeechSynthesisUtterance) { options.onend?.(false); return null; }
  Lab.stopSpeech();
  const utterance = new SpeechSynthesisUtterance(text);
  const lang = options.lang || Lab.lang;
  const voice = Lab.voiceFor?.(lang);
  utterance.lang = voice?.lang || (lang === 'zh' ? 'zh-CN' : 'en-US');
  if (voice) utterance.voice = voice;
  utterance.rate = (options.rate || .95) * (Lab.speakRate?.() || 1);
  utterance.onend = () => options.onend?.(true);
  utterance.onerror = () => options.onend?.(false);
  const speak = window.SpeechSynthesis?.prototype.speak || synth.speak;
  speak.call(synth, utterance);
  return utterance;
}
