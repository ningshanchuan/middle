(() => {
  'use strict';

  const { $, $$, L } = Lab;
  const pair = (en, zh) => ({ en, zh });
  const labels = {
    play: pair('Drive!', '开车！'),
    pause: pair('Pause', '暂停'),
    resume: pair('Keep driving', '继续开'),
    replay: pair('Drive again', '再开一次'),
    polygonPlay: pair('Animate doubling', '播放边数加倍'),
    polygonPause: pair('Pause doubling', '暂停加倍'),
    polygonReplay: pair('Replay doubling', '重播加倍过程'),
    areaZero: pair('Move the end time past zero to compare the strips.', '把终点时刻调到 0 秒以后，就能比较细条。'),
    areaCompare: pair('Four wider strips leave a larger gap when speed changes.', '速率变化时，四条较宽的细条留下的空隙更大。'),
    areaBack: pair('Compare with 4', '换回 4 条对比'),
    polygonNext: pair('Double again', '再加倍'),
    zoomNext: pair('Zoom closer', '再放大'),
    zoomOut: pair('Zoom back out', '缩回全景'),
    sliceAgain: pair('Slide them again', '再挪一次'),
    go: pair('Watch the speedometer as the car moves.', '小车开动了，留意速率表。'),
    paused: pair('Paused. Keep driving to see the last reading.', '已暂停。继续开，看看终点的读数。'),
    tripWin: pair('★ You spotted it! The speed climbed all the way to the finish.', '★ 你猜中了！直到终点，速率一直在增加。'),
    tripTry: pair('Look at the finish reading. The car gained speed every second.', '看看终点的读数。小车每秒都在加快。'),
    tripCoast: pair('Coast holds the same speed from start to finish.', '匀速档让小车从起点到终点都保持同一速率。'),
    lensWin: pair('★ Nice eye! The bend almost disappears in the close-up.', '★ 好眼力！放大后，弯曲的部分几乎看不出来了。'),
    lensTry: pair('Look again. The smaller patch lines up more closely with the dashed line.', '再看一眼。放大后，这一小段曲线更贴近虚线了。'),
    lensCoast: pair('The car is coasting. Its distance graph is straight at every scale.', '小车在匀速行驶。路程图怎么放大都是直线。'),
    lensWide: pair('The wider view makes it easier to see the bend.', '视野拉远后，更容易看出弯曲。'),
    areaWin: pair('★ Good fit! Eight thin strips cut the gap in half.', '★ 贴得更紧了！换成八条细条，误差减半。'),
    areaTry: pair('Compare the steps with the line. Eight strips cut the gap in half here.', '对比台阶和斜线。在这里，八条细条能让误差减半。'),
    areaCoast: pair('Coast makes a flat speed graph. Both sets of strips fit it exactly.', '匀速时，速率图是一条水平线。两种分法都能刚好填满。'),
    polygonWin: pair('★ You found it! The new corners fill more of the same pizza.', '★ 你猜中了！新添的角填上了更多比萨。'),
    polygonTry: pair('Look at the rim. Each new corner fills part of an old gap.', '看看比萨边。每个新添的角都填上了一部分旧空隙。'),
    polygonEnd: pair('★ You reached 3,072 sides! The gap is too thin to see here.', '★ 你加到了 3072 条边！这里已经看不见空隙了。'),
    sliceWin: pair('★ Same amount! Each layer slides sideways and keeps its size.', '★ 一样多！每一层只是往旁边挪，大小没变。'),
    sliceTry: pair('Compare the cuts. Sliding a layer leaves its area unchanged.', '比较一下截面。纸层横着挪，面积保持不变。'),
    sliceGoal: pair('★ Found it! At 6 cm, each cut covers 9 square centimeters.', '★ 找到了！在 6 厘米高处，两个截面都是 9 平方厘米。'),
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
      q: pair('Double the sides of a regular polygon inside Liu Hui’s circle. What happens?', '按照刘徽割圆术，把圆内接正多边形的边数加倍，会发生什么？'),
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
    time: 0, pedal: medium, zoom: 1, areaTime: 6, strips: 4,
    sample: 'left', polygon: 0, height: 4, lean: 0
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
  const feedback = (id, key) => {
    const note = document.getElementById(id + '-feedback');
    note.dataset.message = key;
    setText(note, L(labels[key]));
  };
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const puzzles = {};
  const plots = {};
  let driving = false;
  let previousFrame = null;
  let driveFrame = 0;
  let sliceFrame = 0;
  let polygonTimer = 0;
  let repaintFrame = 0;
  let colors;

  function rangeReadout(id, value, unit) {
    const input = document.getElementById(id);
    if (Number(input.value) !== Number(value)) input.value = value;
    const text = value + ' ' + L(labels[unit]);
    input.setAttribute('aria-valuetext', text);
    readout(id + '-value', text);
  }

  function updateTripReadouts() {
    const t = state.time;
    rangeReadout('time', compact(t), 'seconds');
    readout('tripTime', compact(t));
    readout('tripDistance', compact(distance(t), 1));
    readout('tripSpeed', compact(speed(t), 1));
    readout('acceleration', state.pedal);
  }

  function lensData() {
    const t = state.time;
    const gap = 2 / state.zoom;
    const offset = t <= duration / 2 ? gap : -gap;
    const secant = speed(t) + state.pedal * offset / 2;
    readout('gap', compact(gap, 5));
    readout('secant', compact(secant, 5));
    readout('tangent', compact(speed(t), 5));
    return { t, gap, offset, secant };
  }

  function areaData() {
    const t = state.areaTime;
    const width = t / state.strips;
    const fromLeft = state.sample === 'left';
    // The triangular slivers between the steps and line sum to a·t²/(2n).
    const error = state.pedal * t * width / 2;
    const estimate = distance(t) + (fromLeft ? -error : error);
    const sampleSpeed = speed(fromLeft ? t - width : t);
    rangeReadout('area-time', compact(t), 'seconds');
    readout('area-end', compact(t));
    readout('estimate', decimals(estimate, 3));
    readout('actual', decimals(distance(t), 3));
    readout('error', error > 0 && error < .001 ? '<0.001' : decimals(error, 3));
    $('#area-example').hidden = t === 0;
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
    setText(puzzles.trip.test, L(driving ? labels.pause : state.time >= duration ? labels.replay : state.time ? labels.resume : labels.play));
    setText(puzzles.lens.test, L(state.zoom === 64 ? labels.zoomOut : state.zoom > 1 ? labels.zoomNext : puzzles.lens.tryLabel));
    setText(puzzles.area.test, L(state.strips === 4 ? puzzles.area.tryLabel : labels.areaBack));
    setText(puzzles.slice.test, L(puzzles.slice.tested ? labels.sliceAgain : puzzles.slice.tryLabel));
    setText(puzzles.polygon.test, L(state.polygon === 9 ? labels.polygonReplay : state.polygon ? labels.polygonNext : puzzles.polygon.tryLabel));
    readout('polygon-play', L(polygonTimer ? labels.polygonPause : state.polygon === 9 ? labels.polygonReplay : labels.polygonPlay));
    $('#polygon-back').setAttribute('aria-disabled', String(state.polygon === 0));
    $('#polygon-next').setAttribute('aria-disabled', String(state.polygon === 9));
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
    const left = 42, top = 15, right = w - 18, bottom = h - 27;
    const x = t => left + (t - xDomain[0]) / (xDomain[1] - xDomain[0]) * (right - left);
    const y = v => bottom - (v - yDomain[0]) / (yDomain[1] - yDomain[0]) * (bottom - top);
    plots[id] = { left, right };
    ctx.font = '600 14px Nunito, system-ui, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'right';
    for (const v of yTicks) {
      line(ctx, [[left, y(v)], [right, y(v)]], colors.grid);
      ctx.fillStyle = colors.axis;
      ctx.fillText(String(v), left - 7, y(v));
    }
    ctx.textAlign = 'center';
    for (const t of xTicks) {
      line(ctx, [[x(t), top], [x(t), bottom]], colors.grid);
      ctx.fillStyle = colors.axis;
      ctx.fillText(String(t), x(t), bottom + 13);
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
    const zoom = axes('zoom-plot', colors, [first - margin, last + margin], [-yExtent, yExtent], [], []);
    if (!zoom) return;
    const { ctx, x, y, top, bottom } = zoom;
    line(ctx, [[x(0), top], [x(0), bottom]], colors.axis, 1, [3, 3]);
    line(ctx, [[x(first - margin), y(0)], [x(last + margin), y(0)]], colors.grid);
    const local = dt => speed(t) * dt + state.pedal * dt * dt / 2;
    const scene = Array.from({ length: 49 }, (_, i) => first + (last - first) * i / 48);
    if (puzzles.lens.tested) {
      shape(ctx, [...scene.map(dt => [x(dt), y(local(dt))]),
        [x(last), y(speed(t) * last)], [x(first), y(speed(t) * first)]], colors.goldFill);
      line(ctx, [[x(first), y(speed(t) * first)], [x(last), y(speed(t) * last)]], colors.purple, 2, [6, 5]);
    }
    curve(zoom, local, first, last, colors.curve, 3);
    line(ctx, [[x(0), y(0)], [x(offset), y(secant * offset)]], colors.gold, 2);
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

  function drawRoad() {
    const surface = prepareCanvas('road');
    if (!surface) return;
    const { ctx, w, h } = surface;
    const sky = ctx.createLinearGradient(0, 0, w * .65, h);
    sky.addColorStop(0, '#27264d');
    sky.addColorStop(.61, '#634675');
    sky.addColorStop(1, '#bc6d86');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    dot(ctx, w * .79, h * .34, h * .23, '#f4a68124');
    dot(ctx, w * .79, h * .34, h * .18, '#f4a6814d');
    dot(ctx, w * .79, h * .34, h * .13, '#fed1a1');
    for (let i = 0; i < 25; i++) {
      dot(ctx, (i * 61 + 13) % w, h * (.09 + (i % 5) * .073), i % 7 ? .8 : 1.35, '#c4aad9');
    }
    shape(ctx, [[0, h * .63], [w * .13, h * .3], [w * .19, h * .37], [w * .28, h * .28], [w * .44, h * .57],
      [w * .55, h * .49], [w * .70, h * .67], [w, h * .39], [w, h], [0, h]], '#4f4675');
    shape(ctx, [[0, h * .69], [w * .22, h * .58], [w * .39, h * .67], [w * .61, h * .51], [w * .74, h * .65],
      [w, h * .5], [w, h], [0, h]], '#383758');
    const lane = h * .82;
    ctx.fillStyle = '#24243b';
    ctx.fillRect(0, h * .73, w, h * .27);
    line(ctx, [[0, h * .73], [w, h * .73]], '#82709c');
    line(ctx, [[0, lane + 8], [w, lane + 8]], '#8f82b4', 1.4, [9, 8]);
    const start = 37;
    const end = w - 43;
    const finish = start + (end - start) * distance(duration) / 264;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#e4d8f0' : '#716583';
      ctx.fillRect(finish + 19, h * .58 + i * 5, 5, 5);
      ctx.fillStyle = i % 2 ? '#716583' : '#e4d8f0';
      ctx.fillRect(finish + 24, h * .58 + i * 5, 5, 5);
    }
    const traveled = distance(state.time);
    const carX = start + (end - start) * traveled / 264;
    const carY = lane - 2;
    line(ctx, [[start, lane + 8], [carX, lane + 8]], '#70d7c4', 2);
    for (let i = 0; i <= 6; i++) {
      const marker = start + (end - start) * i / 6;
      line(ctx, [[marker, lane + 9], [marker, lane + 13]], '#b3a5cf');
    }
    ctx.save();
    ctx.translate(carX, carY);
    shape(ctx, [[-21, -5], [-19, -11], [-11, -12], [-5, -21], [10, -21], [17, -13], [23, -10], [24, -3],
      [19, 0], [-19, 0]], '#fdb78d', '#211f3c', 1.5);
    shape(ctx, [[-7, -13], [-3, -18], [8, -18], [13, -13]], '#66567f');
    line(ctx, [[18, -8], [22, -8]], '#fff4d9', 2);
    for (const wheel of [-12, 14]) {
      dot(ctx, wheel, 0, 5.1, '#17162a');
      dot(ctx, wheel, 0, 2.2, '#a796b9');
    }
    ctx.restore();
  }

  function drawPolygon(colors, sides) {
    const surface = prepareCanvas('circle-plot');
    if (!surface) return;
    const { ctx, w, h } = surface;
    const cx = w / 2, cy = h / 2, r = Math.min(w, h) * .405;
    dot(ctx, cx, cy, r + 6, colors.goldFill);
    dot(ctx, cx, cy, r, colors.goldStrong, colors.gold);
    const points = Array.from({ length: sides }, (_, i) => {
      const angle = i * 2 * Math.PI / sides - Math.PI / 2;
      return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
    });
    shape(ctx, points, colors.solid, colors.teal, 1.4);
    if (sides < 49) {
      for (const point of points) line(ctx, [[cx, cy], point], colors.tealStrong);
    }
    for (let i = 0; i < 7; i++) {
      const angle = i * Math.PI * 2 / 7;
      dot(ctx, cx + Math.cos(angle) * r * .55, cy + Math.sin(angle) * r * .55, Math.max(4, r * .075), colors.goldFill, colors.gold);
    }
    dot(ctx, cx, cy, 3, colors.teal);
  }

  function drawSlices(colors) {
    const surface = prepareCanvas('slice-plot');
    if (!surface) return;
    const { ctx, w, h } = surface;
    const scale = Math.min(w / 29, h / 15);
    const baseline = h * .79;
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
    drawLens(colors, lensData());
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
    drawArea(colors, areaData());
    const sides = 6 * 2 ** state.polygon;
    const area = sides * Math.sin(2 * Math.PI / sides) / 2;
    readout('sides', sides.toLocaleString(Lab.lang === 'zh' ? 'zh-CN' : 'en-US'));
    readout('polygon-area', decimals(area, 7));
    readout('polygon-gap', decimals(Math.PI - area, 7));
    const sliceArea = (6 - state.height * .5) ** 2;
    rangeReadout('height', compact(state.height, 1), 'centimeters');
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
  }

  function finishDrive() {
    stopDrive();
    state.time = duration;
    feedback('trip', state.pedal ? puzzles.trip.guess === 1 ? 'tripWin' : 'tripTry' : 'tripCoast');
    updateControls();
    scheduleDraw();
  }

  function drive(timestamp) {
    if (!driving) return;
    if (previousFrame !== null) state.time = Math.min(duration, state.time + Math.min(.085, (timestamp - previousFrame) / 500));
    previousFrame = timestamp;
    if (state.time >= duration) finishDrive();
    else {
      drawTrip();
      driveFrame = requestAnimationFrame(drive);
    }
  }

  function toggleDrive() {
    if (driving) {
      stopDrive();
      feedback('trip', 'paused');
    } else if (reduceMotion.matches) {
      finishDrive();
    } else {
      if (state.time >= duration) state.time = 0;
      driving = true;
      feedback('trip', 'go');
      driveFrame = requestAnimationFrame(drive);
    }
  }

  function seekTrip(t) {
    if (driving) {
      stopDrive();
      feedback('trip', 'paused');
    }
    state.time = t;
    updateControls();
    scheduleDraw();
  }

  function seekArea(t) {
    state.areaTime = t;
    if (puzzles.area.tested) updateAreaFeedback();
    scheduleDraw();
  }

  function bindGraph(id, seek, enabled) {
    const canvas = document.getElementById(id);
    let start;
    const move = event => {
      const { left, right } = plots[id];
      const x = event.clientX - canvas.getBoundingClientRect().left;
      seek(clamp(Math.round((x - left) * duration / (right - left) * 100) / 100, 0, duration));
    };
    canvas.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0 || !plots[id] || !enabled()) return;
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
    state.polygon = clamp(step, 0, 9);
    if (state.polygon === 9) stopPolygon();
    feedback('polygon', state.polygon === 9 ? 'polygonEnd' : puzzles.polygon.guess === 0 ? 'polygonWin' : 'polygonTry');
    updateControls();
    scheduleDraw();
  }

  function leanStack() {
    cancelAnimationFrame(sliceFrame);
    const first = performance.now();
    state.lean = reduceMotion.matches ? 1 : 0;
    if (!reduceMotion.matches) {
      const animate = now => {
        const progress = clamp((now - first) / 450, 0, 1);
        state.lean = 1 - (1 - progress) ** 3;
        drawSlices(colors);
        if (progress < 1) sliceFrame = requestAnimationFrame(animate);
      };
      sliceFrame = requestAnimationFrame(animate);
    }
    feedback('slice', puzzles.slice.guess === 1 ? 'sliceWin' : 'sliceTry');
  }

  const play = {
    trip: toggleDrive,
    lens() {
      state.zoom = state.zoom === 64 ? 1 : state.zoom === 16 ? 64 : 16;
      refreshLens();
    },
    area() {
      const toEight = state.strips === 4;
      state.strips = toEight ? 8 : 4;
      feedback('area', !state.areaTime ? 'start' : !state.pedal ? 'areaCoast' :
        toEight ? puzzles.area.guess === 0 ? 'areaWin' : 'areaTry' : 'areaCompare');
    },
    polygon() {
      stopPolygon();
      setPolygon(state.polygon === 9 ? 1 : state.polygon + 1);
    },
    slice: leanStack
  };

  const reset = {
    trip() {
      stopDrive();
      Object.assign(state, { time: 0, pedal: medium });
      refreshLens();
      updateAreaFeedback();
    },
    lens() { state.zoom = 1; },
    area() { Object.assign(state, { areaTime: 6, strips: 4, sample: 'left' }); },
    polygon() { stopPolygon(); state.polygon = 0; },
    slice() { cancelAnimationFrame(sliceFrame); Object.assign(state, { height: 4, lean: 0 }); }
  };

  function refreshLens() {
    if (puzzles.lens.tested) {
      feedback('lens', !state.pedal ? 'lensCoast' : state.zoom === 1 ? 'lensWide' :
        puzzles.lens.guess === 1 ? 'lensWin' : 'lensTry');
    }
  }

  function updateAreaFeedback() {
    if (!puzzles.area.tested) return;
    const outcome = state.areaTime === 0 ? 'areaZero' : !state.pedal ? 'areaCoast' :
      state.sample === 'left' ? 'below' : 'above';
    feedback('area', outcome);
  }

  function setupPuzzles() {
    for (const box of $$('[data-prediction]')) {
      const id = box.dataset.prediction;
      const options = $$('[data-guess]', box);
      const test = $('[data-test]', box);
      const restart = $('[data-reset]', box);
      const question = $('.prediction-question', box);
      const choices = $('.choices', box);
      const more = document.getElementById(id + '-more');
      const extras = [more, ...$$(`[data-after="${id}"]`)].filter(Boolean);
      const current = puzzles[id] = {
        guess: null, test, tested: false, tryLabel: pair(test.textContent, test.dataset.zh)
      };
      test.removeAttribute('data-zh');
      options.forEach(button => button.addEventListener('click', () => {
        current.guess = Number(button.dataset.guess);
        options.forEach(option => option.setAttribute('aria-pressed', String(option === button)));
        test.hidden = false;
        restart.hidden = false;
      }));
      test.addEventListener('click', () => {
        current.tested = true;
        question.hidden = choices.hidden = true;
        extras.forEach(node => { node.hidden = false; });
        play[id]();
        updateControls();
        scheduleDraw();
      });
      restart.addEventListener('click', () => {
        current.guess = null;
        current.tested = false;
        question.hidden = choices.hidden = false;
        test.hidden = restart.hidden = true;
        if (more) more.open = false;
        extras.forEach(node => { node.hidden = true; });
        const note = document.getElementById(id + '-feedback');
        delete note.dataset.message;
        setText(note, '');
        options.forEach(option => option.setAttribute('aria-pressed', 'false'));
        reset[id]();
        updateControls();
        scheduleDraw();
        options[0].focus();
      });
    }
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
    setupPuzzles();
    // Leave the prerequisite available in previews and on the public site once its catalog entry is live.
    const infinity = Lab.subject?.all?.find(topic => topic.id === 'infinity');
    if (infinity?.soon && /(^|\.)shanchuan\.org$/.test(location.hostname)) $('#infinity-link').hidden = true;
    for (const key of ['pedal', 'zoom', 'strips', 'sample']) {
      $$('[data-' + key + ']').forEach(button => button.addEventListener('click', () => {
        state[key] = key === 'sample' ? button.dataset[key] : Number(button.dataset[key]);
        if (key === 'zoom' || key === 'pedal') refreshLens();
        if (key === 'pedal' && !driving && state.time === duration) finishDrive();
        if (key === 'strips' || key === 'sample' || key === 'pedal') updateAreaFeedback();
        updateControls();
        scheduleDraw();
      }));
    }
    $('#time').addEventListener('input', event => seekTrip(Number(event.target.value)));
    $('#area-time').addEventListener('input', event => seekArea(Number(event.target.value)));
    bindGraph('distance-plot', seekTrip, () => true);
    bindGraph('area-plot', seekArea, () => $('#area-more').open);
    $('#polygon-back').addEventListener('click', () => {
      if (state.polygon === 0) return;
      stopPolygon();
      setPolygon(state.polygon - 1);
    });
    $('#polygon-next').addEventListener('click', () => {
      if (state.polygon === 9) return;
      stopPolygon();
      setPolygon(state.polygon + 1);
    });
    $('#polygon-play').addEventListener('click', () => {
      if (polygonTimer) stopPolygon();
      else if (reduceMotion.matches) setPolygon(9);
      else {
        if (state.polygon === 9) setPolygon(0);
        polygonTimer = setInterval(() => setPolygon(state.polygon + 1), 480);
      }
      updateControls();
    });
    $('#height').addEventListener('input', event => {
      state.height = Number(event.target.value);
      feedback('slice', state.height === 6 ? 'sliceGoal' : puzzles.slice.guess === 1 ? 'sliceWin' : 'sliceTry');
      scheduleDraw();
    });
    $$('[data-read-metrics]').forEach(button => button.addEventListener('click', () => {
      draw();
      Lab.speak(measurementText(button.dataset.readMetrics, Lab.lang));
    }));
    const resize = new ResizeObserver(scheduleDraw);
    $$('main canvas').forEach(canvas => resize.observe(canvas));
    window.addEventListener('labtheme', scheduleDraw);
    new MutationObserver(scheduleDraw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', scheduleDraw);
    reduceMotion.addEventListener('change', () => {
      if (!reduceMotion.matches) return;
      if (driving) finishDrive();
      if (polygonTimer) setPolygon(9);
      if (puzzles.slice.tested) {
        cancelAnimationFrame(sliceFrame);
        state.lean = 1;
        scheduleDraw();
      }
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
      $$('[data-message]').forEach(note => setText(note, L(labels[note.dataset.message])));
      updateControls();
      scheduleDraw();
    });
    draw();
  });

  const readings = texts => texts.flatMap(text => [[text.en, 'en'], [text.zh, 'zh']]);
  // The block reader handles body copy. Register control labels and all closed or unrevealed copy too.
  Lab.readAll(() => {
    const staticText = $$('main [data-zh], header [data-zh], .lab-nav [data-zh], .lab-footer .pn [data-zh]')
      .map(node => pair(node.dataset.en || node.textContent, node.dataset.zh));
    const hero = $('h1[data-zh-html]');
    if (hero) {
      const plain = html => html.replace(/<\/?em>/g, ' ').trim();
      staticText.push(pair(plain(hero.dataset.enHtml || hero.innerHTML), plain(hero.dataset.zhHtml)));
    }
    const fixed = readings([...staticText, ...Object.values(labels), ...Object.values(puzzles).map(puzzle => puzzle.tryLabel), Lab.UI.theme]);
    const live = Object.keys(metricGroups).flatMap(group => ['en', 'zh'].map(lang => [measurementText(group, lang), lang]));
    const score = [];
    for (let i = 0; i <= quiz.length; i++) {
      for (const lang of ['en', 'zh']) {
        const n = quiz.length;
        if (i) score.push([Lab.UI.q[lang].replace('{n}', i).replace('{t}', n), lang]);
        score.push([Lab.UI.done[lang].replace('{s}', i).replace('{t}', n), lang]);
      }
    }
    const invariable = $$('[data-zoom], [data-strips], .calc-photo a').flatMap(node =>
      node.textContent.trim() ? readings([pair(node.textContent.trim(), node.textContent.trim())]) : []);
    const numbers = [0, 3, 6, 9, 12, 10, 20, 30, 40, 70, 140, 210, 280]
      .flatMap(value => readings([pair(String(value), String(value))]));
    return [...fixed, ...live, ...score, ...invariable, ...numbers, ['EN', 'en'], ['中文', 'zh']];
  });
  if (Lab.collectAll) {
    Lab.registerPool(readings([Lab.UI.right, Lab.UI.nextQ, Lab.UI.again, ...quiz.flatMap(question => [
      question.q, ...question.options, question.explain,
      pair(Lab.UI.wrong.en + question.options[question.answer].en, Lab.UI.wrong.zh + question.options[question.answer].zh)
    ])]));
  }
})();
