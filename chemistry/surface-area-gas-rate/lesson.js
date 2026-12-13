(() => {
  'use strict';

  const $ = id => document.getElementById('gas-' + id);
  const pair = (en, zh) => ({ en, zh });
  const copy = {
    play: pair('Play', '播放'),
    pause: pair('Pause', '暂停'),
    graphPlay: pair('Play run', '播放曲线'),
    graphPause: pair('Pause run', '暂停曲线'),
    sealed: pair('The sealed tube carries the released gas to the syringe.', '导管密封，释放出的气体进入注射器。'),
    leaky: pair('Some gas escapes before the syringe. Its reading is too low for a fair rate comparison.', '有一部分气体在进入注射器前就漏掉了。读数偏低，无法公平比较反应速率。'),
    trialA: pair('Trial A is on the graph. Try Repeat B with the same settings.', '曲线显示试验 A。试试在相同条件下切换到重复试验 B。'),
    trialB: pair('Repeat B is on the graph. A small timing difference changes the early slope.', '曲线显示重复试验 B。反应时间略有不同，起始斜率也略有变化。'),
    overlay: pair('Dotted lines show the other trial.', '点线表示另一次试验。'),
    table: pair('Volume and rate readings', '体积与速率读数'),
    photoAlt: pair('A gray marble sample beside a centimeter ruler', '厘米刻度尺旁的一块灰色大理石'),
    videoTitle: pair('FuseSchool animation on measuring reaction rates', 'FuseSchool 动画：怎样测量反应速率'),
    videoShow: pair('Show FuseSchool video (English)', '展开 FuseSchool 视频（英语）'),
    videoHide: pair('Hide FuseSchool video', '收起 FuseSchool 视频'),
    fullScreen: pair('Full screen', '全屏'),
    exitFullScreen: pair('Exit full screen', '退出全屏'),
    next: pair('Next question', '下一题'),
    again: pair('Play again', '再来一轮'),
    right: pair('Correct!', '答对了！'),
    wrong: pair('Not quite. Answer: ', '不对，正确答案：')
  };
  const quiz = [
    {
      q: pair('What changes when the same marble chip is cut into smaller pieces and spread apart?', '同一块大理石切成小块并分开后，什么发生了变化？'),
      options: [pair('More surface is exposed', '外露表面积增大'), pair('The total mass increases', '总质量增大'), pair('The solid takes up more total volume', '固体总体积增大'), pair('It turns into a new substance', '生成了新物质')],
      answer: 0,
      explain: pair('Cuts expose faces that were inside the marble. The pieces still contain the same amount of solid.', '切开后，原来在石块里面的部分成了新的表面。石料总量没有改变。')
    },
    {
      q: pair('Why can smaller pieces produce gas faster when the solid mass stays the same?', '固体质量相同时，小碎块为什么能更快产生气体？'),
      options: [pair('The acid is more concentrated', '盐酸浓度更大'), pair('The gas is warmer', '气体温度更高'), pair('Acid can reach more marble surface at once', '酸能同时接触到更多石块表面'), pair('A cut adds more carbon atoms', '切分增加了碳原子')],
      answer: 2,
      explain: pair('Acid can reach more solid surfaces, so there can be more successful collisions each second.', '酸能接触到更多固体表面，单位时间内发生的有效碰撞更多。')
    },
    {
      q: pair('The gas reading rises from 6 mL at 2 s to 24 mL at 8 s. What is the average rate?', '气体读数在 2 秒时为 6 毫升，8 秒时为 24 毫升。这段时间的平均速率是多少？'),
      options: [pair('4 mL/s', '4 毫升每秒'), pair('3 mL/s', '3 毫升每秒'), pair('18 mL/s', '18 毫升每秒'), pair('24 mL/s', '24 毫升每秒')],
      answer: 1,
      explain: pair('The volume rose by 18 mL in 6 s. Divide 18 by 6 to get 3 mL/s.', '6 秒内气体体积增加了 18 毫升。18 除以 6，得到 3 毫升每秒。')
    },
    {
      q: pair('Which interval best compares how quickly the two reactions get started?', '用哪个区间最适合比较两组反应刚开始时的快慢？'),
      options: [pair('The last 8 s, after both curves are flat', '两条曲线都变平后的最后 8 秒'), pair('The first 8 s for one run and the last 8 s for the other', '一组选最初 8 秒，另一组选最后 8 秒'), pair('The whole run for one sample and its first half for the other', '一组取整个过程，另一组只取前半段'), pair('The first 8 s of both runs', '两组都取最初 8 秒')],
      answer: 3,
      explain: pair('Begin at the same event and use the same short interval near the start of both reactions.', '都从反应开始时计时，并选取同一个较短的起始区间。')
    },
    {
      q: pair('Both samples have the same mass of calcium carbonate and react fully. Neither joint leaks. How high are the plateaus?', '两组碳酸钙质量相同，都完全反应，接头也都不漏气。两个平台的高度怎样？'),
      options: [pair('The split sample finishes higher', '切分组更高'), pair('The whole chip finishes higher', '整块组更高'), pair('They finish at the same height', '两组一样高'), pair('Both finish at zero', '两组都降到零')],
      answer: 2,
      explain: pair('At the same temperature and pressure, both samples give the same final volume. The faster run gets there sooner.', '同温同压下，两组最终得到的气体体积相同。速率较快的一组先到平台。')
    },
    {
      q: pair('Gas escapes through a loose joint on the split side. What does the syringe show?', '切分组的接头松动，部分气体漏出。注射器会显示什么？'),
      options: [pair('Less gas collected than was made', '收集量小于产生量'), pair('More gas collected than was made', '收集量大于产生量'), pair('A higher temperature', '温度更高'), pair('A larger marble mass', '大理石质量更大')],
      answer: 0,
      explain: pair('Some of the product misses the syringe. Its volume cannot fairly measure the rate or the yield.', '一部分生成的气体没有进入注射器。用这个读数比较反应速率或产量会失真。')
    },
    {
      q: pair('Which pair of trials isolates the effect of splitting the marble?', '哪一对试验能单独比较切分大理石带来的影响？'),
      options: [pair('Different chip sizes and different temperatures', '碎块大小不同，温度也不同'), pair('Different chip sizes with matching mass, acid, temperature, and equipment', '碎块大小不同，质量、盐酸、温度和装置相同'), pair('Different chip sizes with one syringe leaking', '碎块大小不同，其中一支注射器漏气'), pair('Different chip sizes with more acid on the split side', '碎块大小不同，切分组用了更多盐酸')],
      answer: 1,
      explain: pair('Match the other conditions so the intended difference is the exposed area.', '让其他条件相同，才能把观察到的差异归因于外露面积。')
    },
    {
      q: pair('In a repeat, both early slopes shift slightly. The split sample still rises faster. What does that tell us?', '重复试验时，两组的起始斜率都略有变化。切分组曲线仍上升得更快。这说明什么？'),
      options: [pair('Every repeat must have identical numbers', '每次重复的数字必须完全相同'), pair('The split sample gained mass', '切分组质量变大了'), pair('The repeat supports the same rate pattern', '重复试验支持同样的速率规律'), pair('The final volumes must be different', '两组最终体积一定不同')],
      answer: 2,
      explain: pair('The split sample reacted faster in both trials. Small differences in readings can occur even under matched conditions.', '两次试验中，切分组的反应都更快。即使控制条件相同，读数也可能有小幅波动。')
    }
  ];

  const LIMIT = 100;
  const TOTAL = 60;
  const RETAINED = 0.68;
  const EARLY = 8;
  const PLATEAU = 96;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = {
    cut: 2, time: reduceMotion.matches ? EARLY : 2, gap: 65, spread: reduceMotion.matches ? 0.65 : 0.12,
    start: 0, end: EARLY, trial: 0, leak: false, overlay: false, playing: !reduceMotion.matches
  };
  const clamp = (x, low, high) => Math.max(low, Math.min(high, x));
  const num = (x, places = 1) => x.toFixed(places);
  const isZh = () => Lab.lang === 'zh';
  const value = (x, unit, zhUnit, places = 1) => num(x, places) + (isZh() ? zhUnit : ' ' + unit);
  const seconds = x => value(x, 's', ' 秒');
  const volume = x => value(x, 'mL', ' 毫升');
  const rate = x => value(x, 'mL/s', ' 毫升/秒', 2);
  const set = (id, value) => {
    const el = $(id);
    if (el.textContent !== value) el.textContent = value;
  };
  const pressed = (el, on) => el.setAttribute('aria-pressed', String(on));

  /* The same recession speed applies to every exposed face. Remaining volume scales as edge cubed. */
  function edgeFraction(t, side, trial = state.trial) {
    const piecesPerEdge = side === 0 ? 1 : state.cut;
    const timing = trial === 0 ? 1 : (side === 0 ? 1.04 : 0.96);
    const duration = 92 * timing / piecesPerEdge;
    return clamp(1 - t / duration, 0, 1);
  }
  function collected(t, side, trial = state.trial) {
    const retention = side === 1 && state.leak ? RETAINED : 1;
    return TOTAL * (1 - edgeFraction(t, side, trial) ** 3) * retention;
  }
  function intervalRate(side) {
    return (collected(state.end, side) - collected(state.start, side)) / (state.end - state.start);
  }

  const tube = [[90, 64], [90, 44], [94, 35], [104, 32], [137, 32], [146, 36], [150, 45],
    [150, 159], [155, 171], [167, 176], [216, 176], [225, 171], [228, 163], [228, 153]];
  let tubeLength = 0;
  const tubeSegments = tube.slice(1).map(([x, y], i) => {
    const [fromX, fromY] = tube[i];
    const length = Math.hypot(x - fromX, y - fromY);
    const start = tubeLength;
    tubeLength += length;
    return { fromX, fromY, x, y, start, length };
  });
  const shape = {
    flask: new Path2D('M79 67 L101 67 L101 98 L133 153 Q142 174 127 178 L52 178 Q37 173 46 153 L79 98 Z'),
    liquid: new Path2D('M64 130 Q86 127 116 130 L133 157 Q139 171 126 174 L53 174 Q40 170 47 155 Z'),
    meniscus: new Path2D('M64 130 Q83 125 116 130'),
    tube: new Path2D('M90 66 L90 45 Q90 32 104 32 L137 32 Q150 32 150 45 L150 159 Q150 176 167 176 L215 176 Q228 176 228 163 L228 154')
  };
  const apparatus = [$('flask-a'), $('flask-b')];
  const cubes = $('cubes');
  const plot = $('plot');
  const stripeTile = document.createElement('canvas');
  stripeTile.width = stripeTile.height = 8;
  const stripeInk = stripeTile.getContext('2d');
  line(stripeInk, [[-2, 8], [8, -2]], '#492b1859', 1.6);
  line(stripeInk, [[6, 8], [8, 6]], '#492b1859', 1.6);
  const cutStripes = cubes.getContext('2d').createPattern(stripeTile, 'repeat');
  let palette;
  let plotBounds;
  let frameId = 0;
  let dirty = true;
  let lastFrame = 0;
  let phase = state.time / 8;
  let heroVisible = true;
  let geometryVisible = true;
  let graphVisible = true;
  const graphPanel = $('graph-panel');
  let pointer = null;

  function canvasContext(canvas) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w < 2 || h < 2) return null;
    const resolution = Math.min(2, devicePixelRatio || 1);
    const pw = Math.round(w * resolution);
    const ph = Math.round(h * resolution);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(resolution, 0, 0, resolution, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function line(ctx, points, color, weight = 1, dash = []) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = weight;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  function polygon(ctx, points, fill, stroke, pattern) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (pattern) {
      ctx.fillStyle = pattern;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }
  function roundBox(ctx, x, y, w, h, radius, color, stroke) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = color;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  function circle(ctx, x, y, r, fill, outline, weight = 1) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (outline) {
      ctx.strokeStyle = outline;
      ctx.lineWidth = weight;
      ctx.stroke();
    }
  }

  function drawApparatus(canvas, side) {
    const scene = canvasContext(canvas);
    if (!scene) return;
    const { ctx, w, h } = scene;
    const scale = Math.min(w / 235, h / 171);
    ctx.translate((w - 235 * scale) / 2 - 25 * scale, (h - 171 * scale) / 2 - 19 * scale);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const tint = side === 0 ? '#d5bdff' : '#91f0d6';
    const soft = side === 0 ? '#d5bdff60' : '#91f0d660';
    const left = edgeFraction(state.time, side);
    const plunger = 141 - 84 * collected(state.time, side) / TOTAL;
    const leak = side === 1 && state.leak;

    ctx.fillStyle = '#081b25';
    ctx.beginPath();
    ctx.ellipse(91, 180, 55, 9, 0, 0, Math.PI * 2);
    ctx.ellipse(228, 180, 35, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    line(ctx, [[29, 183], [255, 183]], '#5b7a8755', 1);
    ctx.strokeStyle = '#6a97a3';
    ctx.lineWidth = 5;
    ctx.stroke(shape.tube);
    ctx.strokeStyle = '#14313d';
    ctx.lineWidth = 2.6;
    ctx.stroke(shape.tube);

    ctx.fillStyle = '#b9e4ec12';
    ctx.fill(shape.flask);
    ctx.fillStyle = side === 0 ? '#7d65b769' : '#398b816e';
    ctx.fill(shape.liquid);
    ctx.strokeStyle = soft;
    ctx.lineWidth = 1.5;
    ctx.stroke(shape.meniscus);
    ctx.strokeStyle = '#b4d9e4c9';
    ctx.lineWidth = 2;
    ctx.stroke(shape.flask);
    line(ctx, [[84, 75], [84, 98], [57, 147]], '#effbff88', 2.2);
    line(ctx, [[66, 170], [113, 170]], '#c8eef347', 1.5);
    roundBox(ctx, 76, 62, 28, 10, 3, '#a7bec6', '#d0e2e7');
    line(ctx, [[80, 66], [99, 66]], '#4d6876', 1.6);

    if (left > 0.025) {
      const count = side === 0 ? 1 : Math.min(20, state.cut ** 3);
      for (let i = 0; i < count; i++) {
        const x = count === 1 ? 89 : 61 + ((i * 19) % 59);
        const y = count === 1 ? 158 : 158 + ((i * 17) % 10) - Math.floor(i / 7) * 4;
        const r = (count === 1 ? 20 : 10 / Math.sqrt(state.cut)) * left;
        polygon(ctx, [[x-r,y+3*r/5],[x-r*.85,y-r*.22],[x-r*.27,y-r*.64],[x+r*.42,y-r*.61],[x+r,y+r*.19],[x+r*.52,y+r*.61]], '#a6b8b7', '#d4e7db');
        polygon(ctx, [[x-r*.85,y-r*.22],[x-r*.27,y-r*.64],[x+r*.42,y-r*.61],[x+r*.55,y-r*.05],[x-r*.13,y+r*.12]], '#e1e8dd');
      }
    }

    const bubbleCount = state.time > 0 && left > 0 ? Math.ceil(14 * left ** 2 * (side === 0 ? 1 : state.cut ** 0.75)) : 0;
    for (let i = 0; i < bubbleCount; i++) {
      const life = (phase * (0.44 + i % 4 * 0.09) + i * 0.618) % 1;
      const r = (2 + (i % 5) * 0.66) * (0.54 + life * 0.55);
      const x = 90 + ((i * 23 % 53) - 26) * (0.97 - life * 0.53) + Math.sin(i * 2.1 + life * 5) * 4;
      const y = 158 - life * 49;
      ctx.globalAlpha = 0.28 + Math.sin(life * Math.PI) * 0.68;
      circle(ctx, x, y, r, soft, tint, 1);
    }
    ctx.globalAlpha = 1;

    if (bubbleCount) {
      for (let i = 0; i < Math.min(5, bubbleCount); i++) {
        const distance = ((phase * 0.8 + i / 5) % 1) * tubeLength;
        if (leak && i % 2 === 0 && distance > 112) continue;
        const segment = tubeSegments.find(s => distance < s.start + s.length);
        const progress = (distance - segment.start) / segment.length;
        const x = segment.fromX + progress * (segment.x - segment.fromX);
        const y = segment.fromY + progress * (segment.y - segment.fromY);
        circle(ctx, x, y, 2, tint);
      }
    }

    roundBox(ctx, 212, 47, 32, 107, 5, '#81a6ab19', '#abcdd7');
    if (plunger < 140) roundBox(ctx, 215, plunger, 26, 151 - plunger, 3, soft);
    for (let i = 0; i <= 12; i++) {
      const y = 141 - i * 7;
      line(ctx, [[245, y], [i % 3 === 0 ? 255 : 251, y]], i % 3 === 0 ? '#c4dfe5' : '#7997a2', 1.3);
    }
    line(ctx, [[216, 52], [216, 148]], '#e7f9ff77', 1.2);
    line(ctx, [[228, plunger - 21], [228, plunger]], '#d6eef2', 4);
    roundBox(ctx, 215, plunger - 23, 26, 5, 2, '#c0d9de', '#f1fdff');
    roundBox(ctx, 215, plunger - 3, 26, 7, 2, tint);

    if (leak) {
      circle(ctx, 149, 65, 4, '#ffce74');
      line(ctx, [[157, 65], [171, 59], [184, 48]], '#ffce74', 1.7, [3, 4]);
      line(ctx, [[175, 48], [184, 48], [183, 57]], '#ffce74', 1.7);
      if (bubbleCount) {
        for (let i = 0; i < 3; i++) {
          const life = (phase * 1.25 + i / 3) % 1;
          circle(ctx, 153 + life * 30, 64 - life * 15, 1.8 + life * 2, null, '#ffce74');
        }
      }
    }
  }

  function drawCubes() {
    const scene = canvasContext(cubes);
    if (!scene) return;
    const { ctx, w, h } = scene;
    const n = state.cut;
    const fullSpread = 1 + 0.83 * (n - 1) / n;
    const cube = Math.min(w * 0.41 / 0.93, h * 0.44 / 0.96) / (n * fullSpread);
    const step = cube * (1 + state.spread * 0.83);
    const offset = ((n - 1) * step + cube) / 2;
    const project = (x, y, z) => [w / 2 + (x - y) * 0.93, h / 2 + (x + y) * 0.46 - z];
    ctx.beginPath();
    ctx.ellipse(w / 2, h * 0.78, Math.min(w * 0.37, offset * 1.68), 14, 0, 0, 2 * Math.PI);
    ctx.fillStyle = '#1c5a5820';
    ctx.fill();
    for (let z = 0; z < n; z++) {
      for (let y = 0; y < n; y++) {
        for (let x = 0; x < n; x++) {
          const a = x * step - offset;
          const b = y * step - offset;
          const c = z * step - offset;
          const endX = a + cube;
          const endY = b + cube;
          const top = c + cube;
          const frontCut = y < n - 1;
          const sideCut = x < n - 1;
          const topCut = z < n - 1;
          polygon(ctx, [project(a,endY,top),project(endX,endY,top),project(endX,endY,c),project(a,endY,c)], frontCut ? '#ba8237' : '#527a85', '#34535e', frontCut && cutStripes);
          polygon(ctx, [project(endX,b,top),project(endX,endY,top),project(endX,endY,c),project(endX,b,c)], sideCut ? '#d19a4c' : '#6b969c', '#34535e', sideCut && cutStripes);
          polygon(ctx, [project(a,b,top),project(endX,b,top),project(endX,endY,top),project(a,endY,top)], topCut ? '#ffda8b' : '#c3dfdd', '#34535e', topCut && cutStripes);
        }
      }
    }
  }

  function drawPlot() {
    const scene = canvasContext(plot);
    if (!scene) return;
    const { ctx, w, h } = scene;
    const left = 36;
    const right = w - 20;
    const top = 13;
    const bottom = h - 28;
    const x = t => left + t * (right - left) / LIMIT;
    const y = v => bottom - v * (bottom - top - 8) / TOTAL;
    const a = [x(state.start), y(collected(state.start, 1))];
    const b = [x(state.end), y(collected(state.end, 1))];
    const close = b[0] - a[0] < 16 && Math.abs(b[1] - a[1]) < 13;
    const handleA = close ? [a[0], a[1] + 8] : a;
    const handleB = close ? [b[0], b[1] - 8] : b;
    plotBounds = { left, right, handleA, handleB };
    ctx.fillStyle = palette.gold + '24';
    ctx.fillRect(x(state.start), top, x(state.end) - x(state.start), bottom - top);
    ctx.font = '600 14px system-ui, sans-serif';
    ctx.fillStyle = palette.dim;
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    for (let v = 0; v <= TOTAL; v += 15) {
      line(ctx, [[left, y(v)], [right, y(v)]], palette.grid);
      ctx.fillText(v, left - 8, y(v));
    }
    ctx.textAlign = 'center';
    for (let t = 0; t <= LIMIT; t += 20) {
      line(ctx, [[x(t), top], [x(t), bottom]], palette.grid);
      ctx.fillText(t, x(t), h - 11);
    }
    line(ctx, [[left, top], [left, bottom], [right, bottom]], palette.dim, 1);
    const corner = [b[0], a[1]];
    polygon(ctx, [a, corner, b], '#e3b54435');
    line(ctx, [a, corner, b], palette.gold, 1.8, [4, 4]);
    line(ctx, [a, b], palette.gold, 1.8);
    const drawCurve = (side, trial, color, weight, dash) => {
      const points = [];
      for (let i = 0; i <= LIMIT; i += 2) points.push([x(i), y(collected(i, side, trial))]);
      line(ctx, points, color, weight, dash);
    };
    if (state.overlay) {
      drawCurve(0, 1 - state.trial, palette.ghost, 5, [1, 5]);
      drawCurve(1, 1 - state.trial, palette.ghost, 5, [1, 5]);
    }
    drawCurve(0, state.trial, palette.whole, 2.8, []);
    drawCurve(1, state.trial, palette.split, 2.8, [8, 5]);
    const active = x(state.time);
    line(ctx, [[active, top], [active, bottom]], palette.ghost, 1.5, [3, 4]);
    circle(ctx, active, y(collected(state.time, 0)), 4.5, palette.whole, palette.card, 1.4);
    roundBox(ctx, active - 3.5, y(collected(state.time, 1)) - 3.5, 7, 7, 1, palette.split, palette.card);
    if (close) {
      line(ctx, [a, handleA], palette.gold, 1.5);
      line(ctx, [b, handleB], palette.gold, 1.5);
    }
    circle(ctx, handleA[0], handleA[1], 6, palette.card, palette.gold, 2);
    roundBox(ctx, handleB[0] - 5.5, handleB[1] - 5.5, 11, 11, 2, palette.card, palette.gold);
  }

  function loadPalette() {
    const style = getComputedStyle(document.body);
    const get = name => style.getPropertyValue('--gas-' + name).trim();
    palette = { dim: get('dim'), grid: get('grid'), whole: get('whole'), split: get('frag'), gold: get('gold'), ghost: get('ghost'), card: get('card') };
    redraw();
  }

  function refreshClock() {
    set('clock', seconds(state.time));
    set('time-value', seconds(state.time));
    const scrubValue = Math.round(state.time * 2) / 2;
    if (Number($('time').value) !== scrubValue || !state.playing) {
      $('time').value = scrubValue;
      $('time').setAttribute('aria-valuetext', seconds(scrubValue));
    }
    const a = volume(collected(state.time, 0));
    const b = volume(collected(state.time, 1));
    set('a', a);
    set('b', b);
    set('graph-a', a);
    set('graph-b', b);
  }

  function refreshPlayback() {
    set('play', Lab.L(state.playing ? copy.pause : copy.play));
    set('graph-play', Lab.L(state.playing ? copy.graphPause : copy.graphPlay));
  }

  function refreshSettings() {
    const pieces = state.cut ** 3;
    const fragmentText = pieces + (isZh() ? ' 块' : pieces === 1 ? ' piece' : ' pieces');
    $('splitter').value = state.cut;
    $('splitter').setAttribute('aria-valuetext', fragmentText);
    set('fragments', fragmentText);
    set('cube-count', String(pieces));
    set('area', value(24 * state.cut, 'cm²', ' 平方厘米', 0));
    set('gap', state.gap + '%');
    $('spread').setAttribute('aria-valuetext', isZh() ? '百分之' + state.gap : state.gap + ' percent');
    for (const button of document.querySelectorAll('[data-cut]')) pressed(button, Number(button.dataset.cut) === state.cut);
    for (const key of ['start', 'end']) {
      $(key).value = state[key];
      $(key).setAttribute('aria-valuetext', seconds(state[key]));
      set(key + '-value', seconds(state[key]));
    }
    set('final-a', volume(collected(LIMIT, 0)));
    set('final-b', volume(collected(LIMIT, 1)));
    set('rate-a', rate(intervalRate(0)));
    set('rate-b', rate(intervalRate(1)));
    const duration = state.end - state.start;
    const rise = collected(state.end, 1) - collected(state.start, 1);
    set('slope-equation', volume(rise) + ' ÷ ' + seconds(duration) + ' ≈ ' + rate(intervalRate(1)));
    set('made', volume(TOTAL));
    set('caught', volume(collected(LIMIT, 1)));
    set('escaped', volume(TOTAL - collected(LIMIT, 1)));
    $('meter-caught').style.width = (state.leak ? RETAINED * 100 : 100) + '%';
    $('ghost-key').hidden = !state.overlay;
    $('repeat-other').hidden = !state.overlay && state.trial === 0;
    set('repeat-a', rate(collected(EARLY, 1, 0) / EARLY));
    set('repeat-b', rate(collected(EARLY, 1, 1) / EARLY));
    pressed($('early'), state.start === 0 && state.end === EARLY);
    pressed($('late'), state.start === PLATEAU && state.end === LIMIT);
    pressed($('trial-a'), state.trial === 0);
    pressed($('trial-b'), state.trial === 1);
    pressed($('sealed'), !state.leak);
    pressed($('leaky'), state.leak);
    pressed($('overlay'), state.overlay);
    set('seal-note', Lab.L(state.leak ? copy.leaky : copy.sealed));
    set('trial-note', Lab.L(state.trial === 0 ? copy.trialA : copy.trialB));
    $('overlay-note').hidden = !state.overlay;
    set('overlay-note', Lab.L(copy.overlay));
    refreshPlayback();
    refreshClock();
    redraw();
  }

  function redraw() {
    dirty = true;
    schedule();
  }
  function schedule() {
    if (!frameId) frameId = requestAnimationFrame(frame);
  }
  function frame(now) {
    frameId = 0;
    const dt = lastFrame ? Math.min((now - lastFrame) / 1000, 0.05) : 1 / 60;
    lastFrame = now;
    const playingNow = state.playing && (heroVisible || graphVisible) && !document.hidden;
    const moving = !reduceMotion.matches && geometryVisible && Math.abs(state.spread - state.gap / 100) > 0.002;
    if (playingNow) {
      state.time = Math.min(LIMIT, state.time + dt * 8);
      if (!reduceMotion.matches) phase += dt;
      if (state.time === LIMIT) {
        state.playing = false;
        refreshPlayback();
      }
      refreshClock();
    }
    if (moving) state.spread += (state.gap / 100 - state.spread) * Math.min(1, dt * 12);
    if (dirty || playingNow && heroVisible) apparatus.forEach(drawApparatus);
    if (dirty || playingNow && graphVisible) drawPlot();
    if (dirty || moving) drawCubes();
    dirty = false;
    if (playingNow || moving) schedule();
    else lastFrame = 0;
  }

  function seek(t) {
    state.time = clamp(t, 0, LIMIT);
    state.playing = false;
    phase = state.time / 8;
    refreshPlayback();
    refreshClock();
    redraw();
  }
  function play(fromStart) {
    if (fromStart || state.time >= LIMIT) {
      state.time = 0;
      phase = 0;
    }
    state.playing = true;
    refreshPlayback();
    refreshClock();
    redraw();
  }
  function split(n, fromHero) {
    state.cut = n;
    // A new cut should show an active reaction even after the split sample finishes.
    if (fromHero && (state.time > EARLY || state.time === 0 && !state.playing)) {
      if (state.playing) {
        state.time = EARLY;
        phase = state.time / 8;
      } else {
        seek(EARLY);
      }
    }
    refreshSettings();
  }
  function changeInterval(which, time) {
    if (which === 'start') state.start = clamp(time, 0, state.end - 2);
    else state.end = clamp(time, state.start + 2, LIMIT);
    refreshSettings();
  }
  function useInterval(start, end) {
    state.start = start;
    state.end = end;
    seek(end);
    refreshSettings();
  }

  function pointerMove(event) {
    if (!pointer || event.pointerId !== pointer.id || !plotBounds) return;
    const rect = plot.getBoundingClientRect();
    const t = (event.clientX - rect.left - plotBounds.left) * LIMIT / (plotBounds.right - plotBounds.left);
    if (pointer.kind === 'time') seek(Math.round(t * 2) / 2);
    else changeInterval(pointer.kind, Math.round(t));
  }
  function pointerDown(event) {
    if (!plotBounds || !event.isPrimary || event.button !== 0) return;
    const rect = plot.getBoundingClientRect();
    const distance = ([x, y]) => Math.hypot(event.clientX - rect.left - x, event.clientY - rect.top - y);
    const startDistance = distance(plotBounds.handleA);
    const endDistance = distance(plotBounds.handleB);
    const kind = Math.min(startDistance, endDistance) > 24 ? 'time' : startDistance < endDistance ? 'start' : 'end';
    pointer = { id: event.pointerId, kind };
    plot.setPointerCapture(event.pointerId);
    pointerMove(event);
  }
  function releasePointer(event) {
    if (pointer?.id === event.pointerId) pointer = null;
  }

  function speakVolumes() {
    const a = collected(state.time, 0);
    const b = collected(state.time, 1);
    Lab.speak(isZh()
      ? '模拟时间 ' + num(state.time) + ' 秒。整块收集 ' + num(a) + ' 毫升，切分组收集 ' + num(b) + ' 毫升。'
      : 'At ' + num(state.time) + ' seconds, the whole chip collected ' + num(a) + ' milliliters. The split sample collected ' + num(b) + ' milliliters.');
  }
  function speakInterval() {
    const a = num(intervalRate(0), 2);
    const b = num(intervalRate(1), 2);
    const finalA = num(collected(LIMIT, 0));
    const finalB = num(collected(LIMIT, 1));
    Lab.speak(isZh()
      ? state.start + ' 到 ' + state.end + ' 秒，整块平均速率为 ' + a + ' 毫升每秒，切分组为 ' + b + ' 毫升每秒。最终体积分别是 ' + finalA + ' 和 ' + finalB + ' 毫升。'
      : 'From ' + state.start + ' to ' + state.end + ' seconds, average rates are ' + a + ' milliliters per second for the whole chip and ' + b + ' for the split sample. Final volumes are ' + finalA + ' and ' + finalB + ' milliliters.');
  }

  function translate() {
    $('photo').alt = Lab.L(copy.photoAlt);
    $('comparison').setAttribute('aria-label', Lab.L(copy.table));
    set('video-button', Lab.L($('video').hidden ? copy.videoShow : copy.videoHide));
    const iframe = $('video').querySelector('iframe');
    if (iframe) iframe.title = Lab.L(copy.videoTitle);
    refreshSettings();
  }

  Lab.ready(() => {
    document.querySelectorAll('main output[data-noread]').forEach(el => el.setAttribute('aria-live', 'off'));
    const quizHost = $('quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const question = quizHost.querySelector('.qtext');
    question.tabIndex = -1;
    quizHost.querySelector('.feedback').setAttribute('role', 'status');
    quizHost.addEventListener('click', event => {
      if (event.target.closest('.qnext')) question.focus();
      if (event.target.closest('.opt')) quizHost.querySelector('.qnext').focus();
    });

    const staticCopy = [...document.querySelectorAll('main [data-zh], header [data-zh]')].map(el => pair(el.dataset.en ?? el.textContent, el.dataset.zh));
    staticCopy.push(pair('How Does Piece Size Affect Reaction Rate?', '碎块大小怎样影响反应速率？'));
    for (const section of document.querySelectorAll('[data-nav]')) {
      staticCopy.push(pair(section.dataset.nav, section.dataset.navZh));
    }
    for (const tick of [0, 15, 20, 30, 40, 45, 60, 80, 100]) staticCopy.push(pair(String(tick), String(tick)));
    const rows = texts => texts.flatMap(t => [[t.en, 'en'], [t.zh, 'zh']]);
    // Use the shared block reader for compound captions, tables, and other text with inline markup.
    Lab.readAll(() => [
      ...rows([...staticCopy, ...Object.values(copy)]),
      ...[...document.querySelectorAll('header.gas-hero :is(h1,h2,p), main :is(h2,h3,h4,p,li,figcaption,dd,dt,th)')]
        .filter(el => !el.closest('[data-noread], .quiz'))
        .flatMap(el => {
          const unit = Lab.readUnits(el);
          return unit ? unit.parts.map(t => [t, unit.lang]) : [];
        })
    ]);
    if (Lab.collectAll) {
      const counter = quiz.map((_, i) => pair('Question ' + (i + 1) + ' of ' + quiz.length, '第 ' + (i + 1) + ' 题 / 共 ' + quiz.length + ' 题'));
      const results = Array.from({ length: quiz.length + 1 }, (_, i) => pair(
        'Finished! You got ' + i + ' of ' + quiz.length + ' right.', '完成！你答对了 ' + i + ' / ' + quiz.length + ' 题。'
      ));
      Lab.registerPool(rows([...counter, ...results, ...quiz.flatMap(q => [
        q.q, ...q.options, q.explain,
        pair(copy.wrong.en + q.options[q.answer].en, copy.wrong.zh + q.options[q.answer].zh)
      ])]));
    }

    $('play').onclick = $('graph-play').onclick = () => state.playing ? seek(state.time) : play(false);
    $('replay').onclick = () => play(true);
    $('read-volume').onclick = speakVolumes;
    $('read-slope').onclick = speakInterval;
    $('splitter').oninput = event => split(Number(event.target.value), true);
    $('geometry-split').onclick = event => {
      const button = event.target.closest('[data-cut]');
      if (button) split(Number(button.dataset.cut), false);
    };
    $('spread').oninput = event => {
      state.gap = Number(event.target.value);
      if (reduceMotion.matches) state.spread = state.gap / 100;
      refreshSettings();
    };
    $('time').oninput = event => seek(Number(event.target.value));
    $('start').oninput = event => changeInterval('start', Number(event.target.value));
    $('end').oninput = event => changeInterval('end', Number(event.target.value));
    $('early').onclick = () => useInterval(0, EARLY);
    $('late').onclick = () => useInterval(PLATEAU, LIMIT);
    $('sealed').onclick = () => { state.leak = false; refreshSettings(); };
    $('leaky').onclick = () => { state.leak = true; refreshSettings(); };
    $('trial-a').onclick = () => { state.trial = 0; refreshSettings(); };
    $('trial-b').onclick = () => { state.trial = 1; state.overlay = true; refreshSettings(); };
    $('overlay').onclick = () => { state.overlay = !state.overlay; refreshSettings(); };
    $('video-button').onclick = () => {
      const holder = $('video');
      holder.hidden = !holder.hidden;
      $('video-button').setAttribute('aria-expanded', String(!holder.hidden));
      set('video-button', Lab.L(holder.hidden ? copy.videoShow : copy.videoHide));
      if (holder.hidden) {
        holder.replaceChildren();
        return;
      }
      const iframe = document.createElement('iframe');
      iframe.src = 'https://www.youtube-nocookie.com/embed/NhdtqnEfa9w';
      iframe.title = Lab.L(copy.videoTitle);
      iframe.allow = 'encrypted-media; picture-in-picture';
      iframe.allowFullscreen = true;
      iframe.referrerPolicy = 'strict-origin-when-cross-origin';
      holder.append(iframe);
    };

    plot.addEventListener('pointerdown', pointerDown);
    plot.addEventListener('pointermove', pointerMove);
    for (const name of ['pointerup', 'pointercancel', 'lostpointercapture']) plot.addEventListener(name, releasePointer);
    const sizes = new ResizeObserver(redraw);
    for (const canvas of [...apparatus, plot, cubes]) sizes.observe(canvas);
    const visibility = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.target === cubes) geometryVisible = entry.isIntersecting;
        else if (entry.target === graphPanel) graphVisible = entry.isIntersecting;
        else heroVisible = entry.isIntersecting;
      }
      if (heroVisible || geometryVisible || graphVisible) redraw();
    });
    visibility.observe($('exhibit'));
    visibility.observe(cubes);
    visibility.observe(graphPanel);
    reduceMotion.addEventListener('change', () => {
      if (reduceMotion.matches) {
        state.spread = state.gap / 100;
        seek(state.time);
      }
      redraw();
    });
    document.addEventListener('visibilitychange', redraw);
    window.addEventListener('labtheme', loadPalette);
    matchMedia('(prefers-color-scheme: dark)').addEventListener('change', loadPalette);
    Lab.onLang(translate);
    loadPalette();
    translate();
  });
})();
