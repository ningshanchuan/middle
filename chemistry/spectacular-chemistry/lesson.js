(() => {
  'use strict';

  const $ = Lab.$;
  const $$ = Lab.$$;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const words = [];
  function text(en, zh) {
    const pair = { en, zh };
    words.push(pair);
    return pair;
  }
  const glowCopy = {
    before: text('Look through the plastic. The narrow glass vial holds one of the liquids.', '透过外面的塑料管，找找装着其中一种液体的玻璃小管。'),
    after: text('Mixed. The inner glass vial has cracked. The outer tube stays sealed.', '已混合。里面的玻璃小管裂开了，外面的塑料管仍是密封的。'),
    yes: text('You found it! The two liquids mix and react. Some energy escapes as light.', '猜对啦！两种液体混合后发生反应，部分能量以光的形式释放。'),
    try: text('Bending cracks the vial. The glow starts when the two liquids mix and react.', '弯曲时，里面的小管裂开。两种液体混合、反应，才发出光。'),
    dim: text('Glow is faint.', '光很微弱。'),
    med: text('Glow is visible.', '还能看见光。'),
    bright: text('Glow is bright.', '光很亮。'),
    temperatures: [5, 10, 15, 20, 25, 30, 35].map(n => text(`${n} °C`, `${n} 摄氏度`)),
    hours: Array.from({ length: 7 }, (_, n) => text(`${n} ${n === 1 ? 'hour' : 'hours'}`, `${n} 小时`))
  };
  const foamCopy = {
    start: text('Watch the foam climb.', '看泡沫往上冲。'),
    yes: text('Your pick wins this run! The iodide group releases oxygen fastest here.', '你猜的这组赢啦！这个模型里，碘化钾组放出氧气最快。'),
    yeast: text('Yeast speeds things up. In this model, the iodide tower climbs even faster.', '酵母能让反应加快。这个模型里，碘化钾组的泡沫冲得更快。'),
    early: text('All three start with equal amounts of hydrogen peroxide.', '三组起初的过氧化氢用量相同。'),
    middle: text('The towers climb at different speeds. Actual speeds depend on the conditions.', '三座泡沫塔上升的快慢不同。实际速度取决于反应条件。'),
    late: text('★ Same total oxygen, different speeds. The model uses foam height to show oxygen released.', '★ 氧气总量相同，放出的速度不同。模型用泡沫高度表示已放出的氧气量。'),
    times: Array.from({ length: 41 }, (_, n) => text(`${n} ${n === 1 ? 'second' : 'seconds'}`, `${n} 秒`))
  };
  const crystalCopy = {
    start: text('Watch the center of each drop as it cools.', '降温时，留意两滴液体的中心。'),
    yes: text('Your pick grew first! Particles line up on the tiny crystal, called a seed.', '你猜的这滴长得快！粒子排列在小晶体上，这颗小晶体叫晶种。'),
    try: text('See the crystal on the left? That tiny starter, called a seed, gives it a head start.', '看到左边的晶体了吗？那颗小晶体叫晶种，让左边先长了起来。'),
    stages: [
      text('Warm · Saturated', '温热 · 已饱和'), text('Just cooled', '刚降温'),
      text('First growth', '开始生长'), text('Later', '过了一会儿')
    ],
    notes: [
      text('Both warm drops hold as much dissolved alum as they can at this temperature.', '在这个温度下，两滴液体里溶解的明矾都达到了上限。'),
      text('Cooling leaves extra alum dissolved for a while.', '降温后，多出来的明矾暂时还溶在水里。'),
      text('Particles join the existing crystal on the left.', '左边的粒子开始附着在晶种上。'),
      text('★ The right drop catches up. Its particles cluster into tiny crystals.', '★ 右边也开始生长了。粒子聚在一起，长出了小晶体。')
    ],
    grain: text('This speck is the grain before you zoom in.', '放大前，盐粒只是一个小亮点。'),
    cube: text('You spotted the shape! Salt particles fit together in a repeating pattern.', '猜对啦！盐里的粒子按重复的规律排列。'),
    branch: text('Six branches fit a snowflake. Zoomed in, this grain has flat faces like a die.', '六条枝像雪花。这粒盐放大后，有像骰子一样的平面。'),
    shapes: {
      salt: text('Look for three square faces, like the sides of a die.', '找找三个方形的面，像骰子朝向你的三面。'),
      sugar: text('Look for slanted faces. Their angles reflect how sugar molecules fit together.', '找找斜斜的晶面。角度和糖分子的排列有关。'),
      alum: text('Find the wide middle. Alum often looks like two pyramids joined at their bases.', '找找最宽的中间。明矾常长得像两个底面对接的四棱锥。'),
      snow: text('Count six arms. They grow as water vapor joins the ice.', '数数六条枝。水蒸气遇上冰晶，直接凝成冰，枝条就长长了。')
    }
  };
  const more = text('See the next step', '看下一步');
  const exhibits = {
    garden: {
      name: text('Chemical garden', '化学花园'),
      switchTo: text('Try the chemical garden', '试试化学花园'),
      caption: text('Watch the colored grains on the bottom, then follow the tube tips.', '先看看底部的彩色颗粒，再跟着管尖看。'),
      prompt: text('These grains can grow tubes like coral. What makes the tubes longer?', '这些颗粒能长出像珊瑚一样的细管。是什么让细管越长越长？'),
      options: [text('A root pushes up', '根往上顶'), text('The coating breaks and reforms', '薄膜破裂，又重新形成')],
      correct: 1,
      yes: text('Yes. The wall can break and grow again.', '猜对了。管壁会破开，再长出新的一截。'),
      try: text('It looks like a plant. The tube grows where its wall splits and reforms.', '看起来像植物。其实管壁破开又长好，细管就在这里变长。'),
      steps: [
        [text('The grains get a skin', '颗粒外裹上一层膜'), text('Two liquids meet. A solid forms where they touch. That solid is called a precipitate.', '两种液体在颗粒表面相遇，生成固体。这种固体叫沉淀。')],
        [text('Water pushes in', '水往里渗'), text('Water crosses the skin. Pressure builds inside and the skin can split.', '水穿过薄膜，里面的压力变大，薄膜可能破裂。')],
        [text('★ Tubes grow', '★ 细管变长'), text('Liquid escapes. It meets the outer liquid and forms more solid. The cycle repeats.', '里面的液体流出来，遇到外面的液体，又生成固体。接着再重复一遍。')]
      ]
    },
    silver: {
      name: text('Silver tree', '银树'),
      switchTo: text('Try the silver tree', '试试银树'),
      caption: text('Follow the branches on the copper. Watch for blue in the liquid.', '沿着铜丝看分枝，也留意液体有没有泛蓝。'),
      prompt: text('A copper wire sits in clear liquid. Where will the silver tree sprout?', '一根铜丝泡在透明液体里。银树会从哪儿冒出来？'),
      options: [text('On the copper', '铜丝表面'), text('Far from the copper', '远离铜丝的地方')],
      correct: 0,
      yes: text('Yes. The first silver appears right on the copper.', '猜对啦！银最先出现在铜丝上。'),
      try: text('Watch the copper surface. The silver starts there.', '盯住铜丝表面。银就从那里开始长出。'),
      steps: [
        [text('Silver appears on copper', '铜丝上出现银'), text('Silver ions are charged particles in the liquid. They turn into solid silver at the copper surface.', '银离子是液体里带电的粒子。它们在铜丝表面变成固态银。')],
        [text('The liquid turns blue', '溶液开始变蓝'), text('Copper atoms lose electrons. They enter the liquid as copper ions, giving it a blue tint.', '铜原子失去电子，变成铜离子进入液体，使液体泛蓝。')],
        [text('★ Silver branches out', '★ 银长出分枝'), text('Silver crystals grow into branches. Copper took silver’s place in the liquid. This is a displacement reaction.', '银晶体长出了分枝。铜取代了液体里的银。这叫置换反应。')]
      ]
    }
  };
  const shownText = new WeakMap();
  function fill(target, pair) {
    const node = typeof target === 'string' ? $(target) : target;
    const value = Lab.L(pair);
    if (shownText.get(node) !== value) {
      node.textContent = value;
      shownText.set(node, value);
    }
  }

  function reveal(key, answered) {
    $(`#${key}Predict`).hidden = answered;
    $(`#${key}Result`).hidden = !answered;
    $(`#${key}Reset`).hidden = !answered;
  }

  function focusQuietly(node) {
    node.focus({ preventScroll: true });
    const bounds = node.getBoundingClientRect();
    if (bounds.bottom > window.innerHeight || bounds.top < 60) {
      node.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  function answerFocus(key) {
    const feedback = $(`#${key}Feedback`);
    feedback.tabIndex = -1;
    focusQuietly(feedback);
  }

  function valueOf(id, pair) {
    fill(`#${id}Value`, pair);
    $(`#${id}`).setAttribute('aria-valuetext', Lab.L(pair));
  }

  function play(duration, draw) {
    let frame;
    const start = performance.now();
    function tick(now) {
      const fraction = reducedMotion.matches ? 1 : Math.min(1, (now - start) / duration);
      draw(fraction);
      if (fraction < 1) frame = requestAnimationFrame(tick);
    }
    tick(start);
    return () => cancelAnimationFrame(frame);
  }

  let glowGuess = '';
  let glowBent = false;
  const glow = $('#glowDisplay');
  function paintGlow() {
    const active = glowBent;
    const temp = Number($('#glowTemp').value);
    const hours = Number($('#glowTime').value);
    const rate = .38 * Math.pow(2, (temp - 20) / 10);
    const shine = active ? .93 * Math.sqrt(rate / 1.08 * Math.exp(-rate * hours)) : 0;
    glow.classList.toggle('active', active);
    glow.style.setProperty('--shine', shine.toFixed(3));
    fill('#glowCaption', active ? glowCopy.after : glowCopy.before);
    if (active) {
      fill('#glowFeedback', glowGuess === 'mix' ? glowCopy.yes : glowCopy.try);
      fill('#glowReading', shine > .49 ? glowCopy.bright : shine > .14 ? glowCopy.med : glowCopy.dim);
    }
    valueOf('glowTemp', glowCopy.temperatures[(temp - 5) / 5]);
    valueOf('glowTime', glowCopy.hours[hours]);
  }
  $$('[data-glow-guess]').forEach(button => button.addEventListener('click', () => {
    glowGuess = button.dataset.glowGuess;
    $$('[data-glow-guess]').forEach(option => option.setAttribute('aria-pressed', String(option === button)));
    $('#glowBend').hidden = false;
    focusQuietly($('#glowBend'));
  }));
  $('#glowBend').onclick = () => {
    glowBent = true;
    reveal('glow', true);
    paintGlow();
    answerFocus('glow');
  };
  $('#glowReset').onclick = () => {
    glowGuess = '';
    glowBent = false;
    $$('[data-glow-guess]').forEach(button => button.setAttribute('aria-pressed', 'false'));
    $('#glowBend').hidden = true;
    $('#glowTemp').value = 20;
    $('#glowTime').value = 0;
    $('#glowCompare').open = false;
    $('#glowTemperatureWhy').hidden = true;
    reveal('glow', false);
    paintGlow();
    focusQuietly($('[data-glow-guess]'));
  };
  $('#glowTemp').oninput = paintGlow;
  $('#glowTime').oninput = () => {
    paintGlow();
    $('#glowTemperatureWhy').hidden = Number($('#glowTime').value) === 0;
  };

  const foamTowers = $$('.foam-fill');
  const foamEnd = [38, 15, 5];
  let foamGuess = null;
  let foamRacing = false;
  let stopFoam = () => {};
  function paintFoam(seconds) {
    foamTowers.forEach((tower, i) => {
      const step = Math.min(1, seconds / foamEnd[i]);
      tower.style.setProperty('--fill', 1 - (1 - step) ** 2);
    });
  }
  function foamLabels() {
    const seconds = Number($('#foamTime').value);
    valueOf('foamTime', foamCopy.times[seconds]);
    fill('#foamReading', seconds >= 38 ? foamCopy.late : seconds > 0 ? foamCopy.middle : foamCopy.early);
    if (foamGuess) {
      fill('#foamFeedback', foamRacing ? foamCopy.start : foamGuess === '2' ? foamCopy.yes : foamCopy.yeast);
    }
  }
  $$('[data-foam-guess]').forEach(button => button.addEventListener('click', () => {
    foamGuess = button.dataset.foamGuess;
    foamRacing = true;
    reveal('foam', true);
    $('#foamTime').value = 10;
    foamLabels();
    answerFocus('foam');
    stopFoam = play(950, fraction => {
      paintFoam(10 * (1 - (1 - fraction) ** 2));
      if (fraction < 1) return;
      foamRacing = false;
      foamLabels();
      $('#foamFinish').hidden = false;
    });
  }));
  $('#foamFinish').onclick = () => {
    $('#foamTime').value = 40;
    $('#foamFinish').hidden = true;
    $('#foamTimeline').hidden = false;
    paintFoam(40);
    foamLabels();
    focusQuietly($('#foamTime'));
  };
  $('#foamTime').oninput = () => {
    stopFoam();
    paintFoam(Number($('#foamTime').value));
    foamLabels();
  };
  $('#foamReset').onclick = () => {
    stopFoam();
    foamGuess = null;
    foamRacing = false;
    $('#foamFinish').hidden = $('#foamTimeline').hidden = true;
    $('#foamTime').value = 0;
    $('#foamWhy').open = false;
    reveal('foam', false);
    paintFoam(0);
    focusQuietly($('[data-foam-guess]'));
  };

  const clamp = value => Math.max(0, Math.min(1, value));
  function sphere(ctx, x, y, r, edge, middle) {
    const fill = ctx.createRadialGradient(x - r * .24, y - r * .3, 0, x, y, r);
    fill.addColorStop(0, middle);
    fill.addColorStop(1, edge);
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * Math.PI);
    ctx.fill();
  }
  function polygon(ctx, points, color) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
    ctx.stroke();
  }
  function line(ctx, points) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(point => ctx.lineTo(...point));
    ctx.stroke();
  }
  function scene(id, paint) {
    const canvas = $(id);
    const ctx = canvas.getContext('2d');
    function render() {
      const { width, height } = canvas.getBoundingClientRect();
      if (!ctx || width < 1 || height < 1) return;
      const density = Math.min(2, window.devicePixelRatio || 1);
      const pixelsWide = Math.round(width * density);
      const pixelsHigh = Math.round(height * density);
      if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
        canvas.width = pixelsWide;
        canvas.height = pixelsHigh;
      }
      ctx.setTransform(density, 0, 0, density, 0, 0);
      const backdrop = ctx.createLinearGradient(0, 0, width, height);
      backdrop.addColorStop(0, '#1a1835');
      backdrop.addColorStop(1, '#30325b');
      ctx.fillStyle = backdrop;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = '#cbccff29';
      for (let x = 14; x < width; x += 19) {
        for (let y = 14; y < height; y += 19) ctx.fillRect(x, y, 1, 1);
      }
      paint(ctx, width, height);
    }
    new ResizeObserver(render).observe(canvas);
    return render;
  }
  function crystal(ctx, x, y, radius, kind) {
    if (radius < 1) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius, radius);
    ctx.strokeStyle = '#edfdffb8';
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.lineWidth = .018;
    if (kind === 'alum') {
      const top = [0, -1], left = [-.9, -.12], ridge = [.28, .13], right = [.88, -.22], bottom = [0, .93];
      polygon(ctx, [top, left, ridge], '#a5edde');
      polygon(ctx, [top, ridge, right], '#d4fff6');
      polygon(ctx, [left, ridge, bottom], '#458695');
      polygon(ctx, [ridge, bottom, right], '#67c9ca');
    } else if (kind === 'snow') {
      ctx.strokeStyle = '#c7f4ff';
      ctx.lineWidth = .045;
      for (let i = 0; i < 6; i++) {
        line(ctx, [[0, 0], [0, -1]]);
        for (const length of [.4, .65, .86]) {
          line(ctx, [[-.17, -length - .13], [0, -length], [.17, -length - .13]]);
        }
        ctx.rotate(Math.PI / 3);
      }
    } else {
      const shear = kind === 'sugar' ? .28 : 0;
      const height = kind === 'sugar' ? .88 : .61;
      const top = [[-.65 + shear,-height],[.33 + shear,-height-.2],[.77 + shear,-height+.19],[-.16 + shear,-height+.39]];
      const base = [[-.65,.63],[.33,.43],[.77,.82],[-.16,1.02]];
      polygon(ctx, [top[0], top[3], base[3], base[0]], '#747dcc');
      polygon(ctx, [top[3], top[2], base[2], base[3]], '#9da9f2');
      polygon(ctx, top, '#e2e8ff');
    }
    ctx.restore();
  }

  let crystalGuess = '';
  let crystalStage = 0;
  let crystalCooling = false;
  let stopCrystal = () => {};
  let shape = 'salt';
  let shapeGuess = '';
  let shapeRadius = 5;
  let stopShape = () => {};
  const shapeScene = scene('#shapeCanvas', (ctx, width, height) => {
    const x = width / 2;
    const y = height / 2;
    sphere(ctx, x, y, 70, '#43377200', '#8278bc8f');
    ctx.strokeStyle = '#c1b7ff58';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 5]);
    ctx.beginPath();
    ctx.arc(x, y, Math.min(height / 2 - 6, 65), 0, 2 * Math.PI);
    ctx.stroke();
    ctx.setLineDash([]);
    crystal(ctx, x, y, shapeRadius, shape);
  });

  const crystalScene = scene('#crystalCanvas', (ctx, width, height) => {
    const r = Math.min(width * .217, height * .41);
    const y = height * .5;
    for (const side of [0, 1]) {
      const x = width * (side ? .745 : .255);
      const growth = clamp((crystalStage - (side ? 2.15 : .85)) / (side ? .85 : 1.85));
      sphere(ctx, x, y, r, '#8b99deaa', '#443f70');
      sphere(ctx, x, y + 1, r - 3, '#29375f', '#597b9890');
      ctx.strokeStyle = '#b6e5fd9c';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(x, y, r - 5, Math.PI * 1.09, Math.PI * 1.63);
      ctx.stroke();
      for (let i = 0; i < 30; i++) {
        const angle = i * 2.39996;
        const distance = (.24 + .66 * Math.sqrt(i / 30)) * r;
        const towardCenter = i < 15 ? growth : growth * .13;
        const dx = Math.cos(angle) * distance * (1 - .7 * towardCenter);
        const dy = Math.sin(angle) * distance * (1 - .7 * towardCenter);
        ctx.globalAlpha = 1 - towardCenter * .88;
        sphere(ctx, x + dx, y + dy, 1.5 + i % 3 * .32, '#9bd5e355', '#d5f4ff');
      }
      ctx.globalAlpha = 1;
      if (side) {
        crystal(ctx, x - .31 * r, y + .14 * r, growth * r * .23, 'alum');
        crystal(ctx, x + .21 * r, y - .22 * r, growth * r * .19, 'alum');
      } else {
        crystal(ctx, x, y, (Math.max(.093, growth * .5)) * r, 'alum');
      }
    }
  });
  function crystalLabels() {
    const step = Number($('#crystalTime').value);
    valueOf('crystalTime', crystalCopy.stages[step]);
    fill('#crystalReading', crystalCopy.notes[step]);
    if (crystalGuess) {
      fill('#crystalFeedback', crystalCooling ? crystalCopy.start : crystalGuess === 'seed' ? crystalCopy.yes : crystalCopy.try);
    }
  }
  function growDrops(step, duration, done) {
    stopCrystal();
    const initial = crystalStage;
    stopCrystal = play(duration, fraction => {
      crystalStage = initial + (step - initial) * (1 - (1 - fraction) ** 2);
      crystalScene();
      if (fraction === 1) done();
    });
  }
  $$('[data-crystal-guess]').forEach(button => button.addEventListener('click', () => {
    crystalGuess = button.dataset.crystalGuess;
    crystalCooling = true;
    reveal('crystal', true);
    $('#crystalTime').value = 2;
    crystalLabels();
    answerFocus('crystal');
    growDrops(2, 950, () => {
      crystalCooling = false;
      crystalLabels();
      $('#crystalFinish').hidden = false;
    });
  }));
  $('#crystalFinish').onclick = () => {
    $('#crystalTime').value = 3;
    $('#crystalFinish').hidden = true;
    $('#crystalTimeline').hidden = false;
    focusQuietly($('#crystalTime'));
    growDrops(3, 430, crystalLabels);
  };
  $('#crystalTime').oninput = () => {
    stopCrystal();
    crystalStage = Number($('#crystalTime').value);
    crystalScene();
    crystalLabels();
  };
  $('#crystalReset').onclick = () => {
    stopCrystal();
    crystalGuess = '';
    crystalCooling = false;
    $('#crystalFinish').hidden = $('#crystalTimeline').hidden = true;
    crystalStage = 0;
    $('#crystalTime').value = 0;
    $('#crystalWhy').open = false;
    reveal('crystal', false);
    crystalScene();
    focusQuietly($('[data-crystal-guess]'));
  };
  function shapeLabels() {
    fill('#shapeCaption', shapeGuess ? crystalCopy.shapes[shape] : crystalCopy.grain);
    if (shapeGuess) fill('#shapeFeedback', crystalCopy[shapeGuess]);
  }
  function chooseShape(kind) {
    shape = kind;
    $$('[data-shape]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.shape === kind)));
    shapeLabels();
    stopShape();
    stopShape = play(290, fraction => {
      shapeRadius = 5 + 44 * (1 - (1 - fraction) ** 3);
      shapeScene();
    });
  }
  $$('[data-shape-guess]').forEach(button => button.addEventListener('click', () => {
    shapeGuess = button.dataset.shapeGuess;
    reveal('shape', true);
    chooseShape('salt');
    answerFocus('shape');
  }));
  $$('[data-shape]').forEach(button => button.addEventListener('click', () => chooseShape(button.dataset.shape)));
  $('#shapeReset').onclick = () => {
    shapeGuess = '';
    stopShape();
    shape = 'salt';
    shapeRadius = 5;
    $('#shapeMore').open = false;
    reveal('shape', false);
    shapeLabels();
    shapeScene();
    focusQuietly($('[data-shape-guess]'));
  };

  let exhibit = 'garden';
  let exhibitStep = 0;
  let exhibitGrowth = 0;
  let exhibitGuess = -1;
  let gardenUnlocked = false;
  let stopGarden = () => {};
  const gardenTubes = [
    { x: -.32, lean: -.15, rise: .62, phase: .8, light: '#a3e9ec', shade: '#388da4' },
    { x: -.17, lean: -.05, rise: .83, phase: 2, light: '#ecaee0', shade: '#8b519c' },
    { x: .015, lean: .13, rise: 1, phase: .3, light: '#a7eed0', shade: '#3c9994' },
    { x: .13, lean: .13, rise: .72, phase: 2.9, light: '#b5bdff', shade: '#685bad' },
    { x: .30, lean: .11, rise: .86, phase: .2, light: '#ffd4a7', shade: '#b27479' }
  ];
  function drawGarden(ctx, width, height, left, top, bottom) {
    const span = Math.min(width * .68, height * 1.12);
    gardenTubes.forEach((tube, index) => {
      const x = left + tube.x * span;
      const y = bottom - 9 + index % 2 * 3;
      const rise = (bottom - top - 24) * tube.rise;
      const progress = clamp((exhibitGrowth - 1.65) / 1.35);
      const points = Array.from({ length: 28 }, (_, i) => {
        const t = i / 27 * progress;
        return [x + t * tube.lean * span + Math.sin(t * 14 + tube.phase) * t * span * .08, y - t * rise];
      });
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = tube.shade;
      ctx.lineWidth = 12;
      line(ctx, points);
      ctx.strokeStyle = tube.light;
      ctx.globalAlpha = .85;
      ctx.lineWidth = 3;
      line(ctx, points.map(([px, py]) => [px - 2, py]));
      ctx.globalAlpha = 1;
      const [tipX, tipY] = points.at(-1);
      sphere(ctx, tipX, tipY, 5 + (1 - progress) * 3, tube.shade, tube.light);
      if (exhibitGrowth > .1 && exhibitGrowth < 2.75) {
        ctx.strokeStyle = exhibitGrowth < 1.2 ? tube.light : '#d7eaff8f';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.ellipse(tipX, tipY, 10, 6, 0, .1, Math.PI * 1.68);
        ctx.stroke();
      }
    });
  }
  function branch(ctx, x, y, length, angle, depth, progress) {
    if (progress <= 0 || depth < 0) return;
    const reach = length * clamp(progress);
    const endX = x + Math.cos(angle) * reach;
    const endY = y + Math.sin(angle) * reach;
    ctx.lineWidth = 1 + depth * .65;
    ctx.strokeStyle = depth > 1 ? '#dcf5ff' : '#bcd9ed';
    line(ctx, [[x, y], [endX, endY]]);
    branch(ctx, endX, endY, length * .57, angle - .49, depth - 1, (progress - .55) * 1.18);
    branch(ctx, endX, endY, length * .63, angle + .7, depth - 1, (progress - .62) * 1.1);
  }
  function drawSilver(ctx, width, height, left, top, bottom) {
    const span = Math.min(width * .64, height * 1.06);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#d48d79';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(left + span * .29, top + 3);
    ctx.bezierCurveTo(left - span * .55, height * .4, left + span * .4, height * .6, left - span * .24, bottom - 11);
    ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const p = (i + 1) / 14;
      const q = 1 - p;
      const x = left + span * (.29 * q ** 3 - .55 * 3 * q ** 2 * p + .4 * 3 * q * p ** 2 - .24 * p ** 3);
      const y = (top + 3) * q ** 3 + height * .4 * 3 * q ** 2 * p + height * .6 * 3 * q * p ** 2 + (bottom - 11) * p ** 3;
      const tilt = (i % 2 ? Math.PI : 0) + Math.sin(i * 7) * .55;
      const growth = exhibitGrowth < 2 ? exhibitGrowth * .41 : .82 + (exhibitGrowth - 2) * 2;
      branch(ctx, x, y, span * (.18 + .045 * (i % 3)), tilt, 3, growth - i * .02);
    }
  }
  const gardenScene = scene('#gardenCanvas', (ctx, width, height) => {
    const left = width / 2;
    const top = height * .13;
    const bottom = height * .88;
    const radius = Math.min(width * .44, height * .95);
    const liquid = ctx.createLinearGradient(0, top, 0, bottom);
    liquid.addColorStop(0, '#779bce15');
    liquid.addColorStop(1, exhibit === 'silver' ? `rgba(69,162,244,${.14 + .6 * clamp((exhibitGrowth - 1) / 2)})` : '#936ed254');
    ctx.beginPath();
    ctx.roundRect(left - radius, top, radius * 2, bottom - top, [8, 8, 24, 24]);
    ctx.fillStyle = liquid;
    ctx.fill();
    ctx.strokeStyle = '#c0c7fa80';
    ctx.lineWidth = 2;
    ctx.stroke();
    if (exhibit === 'garden') drawGarden(ctx, width, height, left, top, bottom);
    else drawSilver(ctx, width, height, left, top, bottom);
  });
  function gardenLabels() {
    const data = exhibits[exhibit];
    const answered = exhibitGuess >= 0;
    reveal('garden', answered);
    if (answered) {
      const showFeedback = exhibit === 'garden' ? exhibitStep === 3 : exhibitStep === 1;
      if (showFeedback) fill('#gardenFeedback', exhibitGuess === data.correct ? data.yes : data.try);
      $('#gardenFeedback').hidden = !showFeedback;
      fill('#gardenStep', data.steps[exhibitStep - 1][0]);
      fill('#gardenReading', data.steps[exhibitStep - 1][1]);
      $('#gardenNext').hidden = exhibitStep === 3;
      fill('#gardenNext', more);
    } else {
      fill('#gardenStep', data.name);
      fill('#gardenPrompt', data.prompt);
      $$('[data-garden-guess]').forEach((button, i) => fill(button, data.options[i]));
    }
    fill('#gardenCaption', data.caption);
    fill('#gardenSwitch', exhibits[exhibit === 'garden' ? 'silver' : 'garden'].switchTo);
    $('#gardenSwitch').hidden = !gardenUnlocked;
  }
  function resetGarden(returnFocus) {
    stopGarden();
    exhibitGuess = -1;
    exhibitStep = exhibitGrowth = 0;
    gardenLabels();
    gardenScene();
    if (returnFocus) focusQuietly($('[data-garden-guess]'));
  }
  function advanceGarden() {
    stopGarden();
    const initial = exhibitGrowth;
    exhibitStep++;
    gardenLabels();
    stopGarden = play(550, fraction => {
      exhibitGrowth = initial + (exhibitStep - initial) * (1 - (1 - fraction) ** 2);
      gardenScene();
    });
  }
  $('#gardenSwitch').onclick = () => {
    exhibit = exhibit === 'garden' ? 'silver' : 'garden';
    resetGarden(true);
  };
  $$('[data-garden-guess]').forEach(button => button.addEventListener('click', () => {
    exhibitGuess = Number(button.dataset.gardenGuess);
    gardenUnlocked = true;
    advanceGarden();
    focusGardenStep();
  }));
  function focusGardenStep() {
    const heading = $('#gardenStep');
    heading.tabIndex = -1;
    focusQuietly(heading);
  }
  $('#gardenNext').onclick = () => {
    advanceGarden();
    focusGardenStep();
  };
  $('#gardenReset').onclick = () => resetGarden(true);

  let heatGuess = '';
  const heatCopy = {
    start: text('Both start equally warm. The sleeve is like a coat for the pack.', '两个暖袋起初同样暖。保温套像给暖袋穿了一件外套。'),
    end: text('Compare the temperatures after ten minutes in air at 20 °C, about room temperature.', '比较在 20 摄氏度左右的室温下，放了十分钟的两个暖袋。'),
    yes: text('★ Your pick stays warmer. The sleeve keeps it 7 °C warmer in this model.', '★ 你猜的这组更暖。模型中，保温套让它的温度高了 7 摄氏度。'),
    try: text('The pack with a sleeve cools slower. Compare the two temperatures.', '有保温套的暖袋冷得更慢。比比两组的温度。'),
    temperatures: [42, 28, 35].map(n => text(`${n} °C`, `${n} 摄氏度`))
  };
  function paintHeat() {
    const tested = Boolean(heatGuess);
    reveal('heat', tested);
    fill('#heatCaption', tested ? heatCopy.end : heatCopy.start);
    fill('#packBare', heatCopy.temperatures[tested ? 1 : 0]);
    fill('#packCoat', heatCopy.temperatures[tested ? 2 : 0]);
    $$('.pack-lane').forEach((lane, i) => lane.style.setProperty('--warmth', tested ? [.36, .68][i] : .99));
    if (tested) fill('#heatFeedback', heatGuess === 'coat' ? heatCopy.yes : heatCopy.try);
  }
  $$('[data-heat-guess]').forEach(button => button.addEventListener('click', () => {
    heatGuess = button.dataset.heatGuess;
    paintHeat();
    answerFocus('heat');
  }));
  $('#heatReset').onclick = () => {
    heatGuess = '';
    paintHeat();
    focusQuietly($('[data-heat-guess]'));
  };

  const photoDescriptions = [
    text('Purple, green, orange, and blue glow sticks against black.', '黑色背景上，荧光棒发出紫、绿、橙、蓝四种颜色的光。'),
    text('A clear alum crystal with broad, flat faces.', '一颗透明的明矾晶体，有几块宽而平整的晶面。'),
    text('Thin blue-green tubes growing up inside a test tube.', '试管里，细细的蓝绿色小管向上生长。')
  ];

  const quiz = [
    {
      q: text('Where does the glow stick’s light come from?', '荧光棒发出的光来自哪里？'),
      options: [text('Energy from a chemical reaction', '化学反应释放的能量'), text('Hot plastic', '发烫的塑料'), text('Light stored inside the tube', '预先储存在管里的光')], answer: 0,
      explain: text('The reaction gives energy to a dye. The dye releases some energy as light.', '反应把能量传给染料，染料再以光的形式释放部分能量。')
    },
    {
      q: text('Which glow stick is likely brighter right after bending?', '刚弯折时，哪根荧光棒通常更亮？'),
      options: [text('The warmer one', '温度较高的那根'), text('The cooler one', '温度较低的那根'), text('Both are always equally bright', '两根始终一样亮')], answer: 0,
      explain: text('The warmer stick reacts faster. It shines brighter at first and fades sooner.', '温度较高，反应较快。它一开始更亮，也更快变暗。')
    },
    {
      q: text('Why does yeast speed up the foam race?', '为什么加了酵母，泡沫上升得更快？'),
      options: [text('Yeast supplies catalase', '酵母提供过氧化氢酶'), text('Yeast is the source of the oxygen', '氧气来自酵母'), text('The yeast makes more peroxide', '酵母生成了更多过氧化氢')], answer: 0,
      explain: text('Catalase speeds up peroxide breakdown. Oxygen comes from the peroxide.', '过氧化氢酶加快过氧化氢分解。氧气来自过氧化氢。')
    },
    {
      q: text('How did the winning foam tower reach the top first?', '最快的泡沫塔为什么先长到最高处？'),
      options: [text('Oxygen was released faster', '氧气放出得更快'), text('The catalyst became extra oxygen', '催化剂变成了额外的氧气'), text('It started with more peroxide', '它一开始有更多过氧化氢')], answer: 0,
      explain: text('Each starts with the same amount of peroxide. The catalyst changes the speed, so the oxygen totals match.', '三组的过氧化氢用量相同。催化剂改变反应速度，最终放出的氧气一样多。')
    },
    {
      q: text('Why can cooling a saturated alum drop lead to crystals?', '饱和明矾溶液冷却后，为什么能长出晶体？'),
      options: [text('Less alum can stay dissolved', '能留在溶液里的明矾变少了'), text('Alum changes into ice', '明矾变成了冰'), text('Cooling makes more alum', '降温生成了更多明矾')], answer: 0,
      explain: text('Extra dissolved alum can join a crystal. A seed gives it a place to start.', '多出来的明矾能进入晶体。晶种提供了一个生长起点。')
    },
    {
      q: text('What builds the wall of a chemical garden tube?', '化学花园里，细管的管壁是怎样长出来的？'),
      options: [text('A new solid forms where solutions meet', '两种溶液相遇，生成新的固体'), text('A living root grows', '活的植物长出了根'), text('The water freezes', '水结成了冰')], answer: 0,
      explain: text('When the wall breaks, escaping liquid meets the outer solution. More solid forms there.', '管壁破裂后，流出的液体遇到外面的溶液，又生成新的固体。')
    },
    {
      q: text('What gets displaced as the silver tree grows?', '银树生长时，哪种金属被置换出来？'),
      options: [text('Silver leaves the solution as a solid', '银从溶液里变成固体'), text('Copper leaves the solution as a solid', '铜从溶液里变成固体'), text('The copper wire turns into silver atoms', '铜丝变成了银原子')], answer: 0,
      explain: text('Silver ions become solid silver. Copper takes their place as dissolved copper ions.', '银离子变成固态银。铜变成铜离子进入溶液。')
    },
    {
      q: text('Which observation directly shows that energy left a reaction as heat?', '哪种现象能直接说明反应以热的形式向外传递能量？'),
      options: [text('The nearby water warmed up', '旁边的水变暖了'), text('A dye glowed', '染料发光了'), text('A crystal grew bigger', '晶体长大了')], answer: 0,
      explain: text('Energy transferred to nearby water can raise its temperature. Measure with a thermometer.', '附近的水得到热量，温度会上升。可以用温度计测量。')
    },
    {
      q: text('Which is suitable at home with an adult?', '哪项适合在大人陪同下在家做？'),
      options: [text('Use a sealed glow stick as directed', '按说明使用密封完好的荧光棒'), text('Open the glow stick', '剪开荧光棒'), text('Grow a silver tree', '做银树实验')], answer: 0,
      explain: text('Use intact glow sticks as directed. Silver trees belong in a supervised lab demonstration.', '按说明使用完好的荧光棒。银树应由专业人员在实验室演示。')
    }
  ];

  const languages = ['en', 'zh'];
  const asRows = pair => [[pair.en, 'en'], [pair.zh, 'zh']];
  function withSpokenVariants(rows) {
    return rows.flatMap(([value, lang]) => {
      const spoken = value.replace(/[\p{Extended_Pictographic}️‍☆★✓✔✗✘●○◆◇■□▶◀►◄]/gu, ' ').replace(/\s+/g, ' ').trim();
      return spoken === value ? [[value, lang]] : [[value, lang], [spoken, lang]];
    });
  }

  function staticReadAloud(snapshot) {
    return languages.flatMap(lang => {
      // Preserve whole captions and safety blocks as the shared reader speaks them.
      const copy = snapshot.cloneNode(true);
      $$('[data-zh]', copy).forEach(node => {
        node.textContent = node.dataset[lang] ?? node.textContent;
      });
      $$('[data-zh-html]', copy).forEach(node => {
        node.innerHTML = node.dataset[lang + 'Html'] ?? node.innerHTML;
      });
      copy.style.cssText = 'position:fixed;top:0;left:-10000px;pointer-events:none';
      copy.setAttribute('inert', '');
      document.body.append(copy);
      try {
        const labels = $$('[data-zh], [data-zh-html]', copy).map(node => [node.textContent, lang]);
        const blocks = $$('p,li,h1,h2,h3,figcaption,.pline', copy).flatMap(node => {
          const units = Lab.readUnits(node);
          return units ? units.parts.map(part => [part, units.lang]) : [];
        });
        return [...labels, ...blocks];
      } finally {
        copy.remove();
      }
    });
  }

  function setupQuiz() {
    const host = $('#quiz');
    Lab.quiz(host, quiz, { count: quiz.length });
    const question = $('.qtext', host);
    const feedback = $('.feedback', host);
    const explanation = $('.explain', host);
    const next = $('.qnext', host);
    question.tabIndex = feedback.tabIndex = -1;
    question.classList.add('pline');
    feedback.classList.add('pline');
    feedback.setAttribute('role', 'status');
    explanation.id = 'quizExplanation';
    feedback.setAttribute('aria-describedby', explanation.id);
    next.classList.add('pline');
    host.addEventListener('click', event => {
      if (event.target.closest('.opt')) focusQuietly(feedback);
      if (event.target === next) focusQuietly(question);
    });
  }

  const navigationNames = [
    ['.lab-nav', text('Lesson navigation', '本课导航')],
    ['.lab-nav .lab-voice', text('Read-aloud voice', '朗读声音')],
    ['.lab-nav .lab-theme', Lab.UI.theme],
    ['.lab-nav [data-lang="en"]', text('English', '英语')],
    ['.lab-nav [data-lang="zh"]', text('Chinese', '中文')]
  ];

  Lab.ready(() => {
    $$('.ex-btn, .ex-range span, .ex-range output, .media-line small, .safety a, .lp-credit a, .related a, .media-line a').forEach(node => node.classList.add('pline'));
    const snapshot = $('main').cloneNode(true);
    const quizText = quiz.flatMap(item => [item.q, ...item.options, item.explain]);
    const quizSet = new Set(quizText);
    const dynamicText = withSpokenVariants(words.filter(pair => !quizSet.has(pair)).flatMap(asRows));
    const { q, right, wrong, nextQ, done, again } = Lab.UI;
    const quizRows = withSpokenVariants(languages.flatMap(lang => [
      ...quizText.map(pair => [pair[lang], lang]),
      ...quiz.map(item => [wrong[lang] + item.options[item.answer][lang], lang]),
      ...[right, nextQ, again].map(pair => [pair[lang], lang]),
      ...quiz.map((_, i) => [q[lang].replace('{n}', i + 1).replace('{t}', quiz.length), lang]),
      ...Array.from({ length: quiz.length + 1 }, (_, score) =>
        [done[lang].replace('{s}', score).replace('{t}', quiz.length), lang])
    ]));
    let staticRows;
    Lab.readAll(() => {
      staticRows ??= staticReadAloud(snapshot);
      return [...staticRows, ...dynamicText];
    });
    if (Lab.collectAll && Lab.registerPool) Lab.registerPool(quizRows);
    else Lab.readAll(() => quizRows);
    // The catalog excludes upcoming topics from .topics until publication.
    const pendingTopic = !Lab.topic && Lab.subject?.all?.find(topic => topic.id === document.body.dataset.topic);
    if (pendingTopic && $('.lab-nav .crumb')) {
      const crumb = document.createElement('span');
      const title = document.createElement('span');
      crumb.className = 't';
      crumb.setAttribute('aria-current', 'page');
      crumb.append('/ ', title);
      $('.lab-nav .crumb').append(crumb);
      Lab.onLang(() => {
        title.textContent = Lab.L(pendingTopic);
        document.title = `${Lab.L(pendingTopic)} · ${Lab.L(Lab.UI.home)}`;
      });
    }
    // The publishing catalog prevents a request to a lesson that is still upcoming.
    const localPreview = location.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
    $('#oscillationLink').hidden = !localPreview && !Lab.subject?.topics.some(topic => topic.id === 'oscillating-reactions');
    setupQuiz();
    Lab.onLang(() => {
      $('.lab-vpanel')?.remove();
      navigationNames.forEach(([selector, pair]) => {
        const node = $(selector);
        if (!node) return;
        node.setAttribute('aria-label', Lab.L(pair));
        if (node.hasAttribute('title')) node.title = Lab.L(pair);
        if (node.dataset.lang) node.setAttribute('aria-pressed', String(node.dataset.lang === Lab.lang));
      });
      paintGlow();
      foamLabels();
      crystalLabels();
      shapeLabels();
      gardenLabels();
      paintHeat();
      $$('main img').forEach((image, i) => { image.alt = Lab.L(photoDescriptions[i]); });
      crystalScene();
      shapeScene();
      gardenScene();
    });
  });
})();
