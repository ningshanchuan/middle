(() => {
  'use strict';

  const el = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const defaults = { r: 2, R: 6, H: 12 };
  const fractions = [.25, .5, .75];
  const fractionSymbols = ['¼', '½', '¾'];
  const fractionNames = [pair('One quarter', '四分之一'), pair('One half', '二分之一'), pair('Three quarters', '四分之三')];
  const tolerance = .25;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const words = {
    pause: pair('Pause pour', '暂停注水'),
    resume: pair('Resume pour', '继续注水'),
    replay: pair('Replay equal pours', '重播等量注水'),
    showFull: pair('Show full vessels', '显示两只容器装满的样子'),
    showHalf: pair('Compare at half full', '比较两只容器各装一半时的水位'),
    step: pair('Pour one quarter', '再倒入四分之一'),
    topUp: pair('Pour to the rim', '加水至杯口'),
    empty: pair('Empty both vessels', '倒空两只容器'),
    outer: pair('This cone runs from the tip all the way up to the waterline.', '这个大圆锥从锥尖一直延伸到水面。'),
    missing: pair('This cone sits entirely below the vessel floor.', '这个小圆锥全部位于容器底面以下。'),
    water: pair('Cut away the small cone. The water occupies the part above the floor.', '减去底下的小圆锥，容器底面以上剩下的就是水。'),
    ready: pair('Pour the target volume to see its waterline. You can also slide to explore.', '按目标体积注水，就能看到对应的水位。也可以拖动滑块自由探索。'),
    shape: pair('The vessel changed shape. Place new marks for these dimensions.', '容器的尺寸变了。请按现在的尺寸重新刻线。'),
    saved: pair('Mark placed. Empty and refill to compare it with the new waterline.', '已刻线。倒空后按目标体积重新注水，对照水面和刻线。'),
    refilling: pair('Pouring the target volume from empty…', '正在从空容器开始，按目标体积注水……'),
    unmarked: pair('The target volume is in. Use this waterline to place the mark.', '已倒入目标体积的水。可以照着这条水线刻线。'),
    aligned: pair('The mark and waterline line up.', '刻线与水面对齐了。'),
    below: pair('The mark is below the waterline. Move it up and try another pour.', '刻线在水面下方。可以把刻线往上移，再倒一次。'),
    above: pair('The mark is above the waterline. Move it down and try another pour.', '刻线在水面上方。可以把刻线往下移，再倒一次。'),
    finished: pair('★ All three marks are calibrated.', '★ 三条刻线都已校准。'),
    gauge: pair('Tapered vessel', '圆台容器'),
    pointed: pair('Pointed cone', '尖底圆锥'),
    virtualTip: pair('Virtual tip', '补出的锥尖'),
    outerFormula: pair('One third times pi, times s squared, times the sum of a and d.', '三分之一乘圆周率，乘 s 的平方，再乘 a 与 d 的和。'),
    missingFormula: pair('One third times pi, times r squared, times a.', '三分之一乘圆周率，乘 r 的平方，再乘 a。'),
    waterFormula: pair('V of d, the water volume at depth d.', 'V 括号 d，表示水深为 d 时的水体积。'),
    tipFormula: pair('r divided by a equals capital R divided by the sum of a and H. So a equals H times r divided by the difference between capital R and lowercase r.', 'r 除以 a 等于大写 R 除以 a 与 H 的和。所以 a 等于 H 乘 r，再除以大写 R 与小写 r 的差。'),
    exampleFormula: pair('One third times pi, times the difference between four squared times twelve and two squared times six. The result is fifty-six pi cubic centimeters.', '四的平方乘十二，减去二的平方乘六，再乘三分之一和圆周率，得到五十六倍圆周率立方厘米。'),
    minus: pair('Minus', '减去'),
    equals: pair('Equals', '等于'),
    noSpeech: pair('A browser voice is unavailable. You can still see the depth and volume below.', '浏览器语音不可用。下方仍可查看水深和体积。'),
    home: pair('Genius Classroom', '天才课堂'),
    math: pair('Math', '数学'),
    voice: pair('Read-aloud voice', '朗读声音'),
    theme: pair('Toggle light and dark', '切换浅色或深色模式')
  };

  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
  const fixed = (n, digits = 1) => n.toFixed(digits);
  const cm = n => fixed(n) + ' cm';
  const ml = n => fixed(n) + ' mL';
  const numeric = (id, n) => { if (el(id).textContent !== n) el(id).textContent = n; };
  const valueText = (id, value) => {
    const input = el(id);
    if (input.getAttribute('aria-valuetext') !== value) input.setAttribute('aria-valuetext', value);
  };
  const depthText = n => Lab.lang === 'zh' ? fixed(n) + ' 厘米' : fixed(n) + ' centimeters';
  const volumeText = n => Lab.lang === 'zh' ? fixed(n) + ' 毫升' : fixed(n) + ' milliliters';
  function vessel({ r, R, H }) {
    const slope = (R - r) / H;
    const tip = r / slope;
    const radius = d => r + slope * d;
    const volume = d => {
      const s = radius(d);
      return Math.PI * d * (r * r + r * s + s * s) / 3;
    };
    const capacity = volume(H);
    const depthAt = fraction => (Math.cbrt(r ** 3 + fraction * (R ** 3 - r ** 3)) - r) / slope;
    return { r, R, H, tip, radius, volume, capacity, depthAt };
  }

  const intro = vessel(defaults);
  const cylinderRadius = Math.sqrt(intro.capacity / (Math.PI * intro.H));
  let model = intro;
  let coneDepth = 6;
  let part = 'water';
  let tipTrace = 0;
  let tipFrame = 0;

  const ink = {
    light: '#eefcfb', teal: '#a5f9e4', gold: '#ffda90', edge: '#a5cfd1',
    guide: '#a4d8df', muted: '#cae4e8', floor: '#ffffff48'
  };

  function scene(id, render) {
    const canvas = el(id);
    const ctx = canvas.getContext('2d');
    let width = 0;
    let height = 0;
    let ratio = 1;
    const draw = () => {
      if (!width || !height) return;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, width, height);
      render(ctx, width, height);
    };
    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      const nextRatio = Math.min(devicePixelRatio || 1, 2);
      if (width === bounds.width && height === bounds.height && ratio === nextRatio) return;
      width = bounds.width;
      height = bounds.height;
      ratio = nextRatio;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      draw();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    return draw;
  }

  function line(ctx, points, color, width = 1, dash = []) {
    ctx.beginPath();
    for (const [i, [x, y]] of points.entries()) {
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function polygon(ctx, points, fill) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function oval(ctx, x, y, rx, ry, fill, stroke) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(.01, rx), Math.max(.01, ry), 0, 0, Math.PI * 2);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }

  function label(ctx, content, x, y, color = ink.light, side = 'center') {
    ctx.font = '700 14px system-ui, sans-serif';
    ctx.textAlign = side;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.5;
    ctx.strokeStyle = '#092a34';
    ctx.strokeText(content, x, y);
    ctx.fillStyle = color;
    ctx.fillText(content, x, y);
  }

  function glass(ctx, x, floor, scale, shape, depth) {
    const { H, r, R, radius } = shape;
    const top = floor - H * scale;
    const base = r * scale;
    const rim = R * scale;
    const water = floor - depth * scale;
    const spread = radius(depth) * scale;
    const glassTint = ctx.createLinearGradient(x - rim, 0, x + rim, 0);
    glassTint.addColorStop(0, '#b3e6f147');
    glassTint.addColorStop(.14, '#8cc8da1f');
    glassTint.addColorStop(.56, '#356e7c10');
    glassTint.addColorStop(.9, '#a1dfec29');
    glassTint.addColorStop(1, '#b3e6f147');
    oval(ctx, x, floor + 9, Math.max(base + 9, rim * .65), Math.max(4, rim * .15), '#020e1660');
    polygon(ctx, [[x-rim,top], [x+rim,top], [x+base,floor], [x-base,floor]], glassTint);
    oval(ctx, x, floor, base, base * .16, '#5988916b', '#b5e4e26b');
    if (depth > .0001) {
      const waterTint = ctx.createLinearGradient(x - spread, water, x + spread, floor);
      waterTint.addColorStop(0, '#5de9dffa');
      waterTint.addColorStop(.38, '#189eaeef');
      waterTint.addColorStop(.78, '#116681ef');
      waterTint.addColorStop(1, '#309daaf3');
      polygon(ctx, [[x-spread,water], [x+spread,water], [x+base,floor], [x-base,floor]], waterTint);
      oval(ctx, x, floor, base, base * .16, '#158a9ac5', '#399fab');
      oval(ctx, x, water, spread, spread * .16, '#65e4d8', '#b3ffeb');
      oval(ctx, x + spread * .17, water - spread * .045, spread * .55, spread * .04, '#b2ffe98c');
    }
    line(ctx, [[x-rim,top], [x-base,floor]], '#d9ffffb0', 1.5);
    line(ctx, [[x+rim,top], [x+base,floor]], '#b6e8f1a8', 1.5);
    line(ctx, [[x-rim+4,top+9], [x-base+3,floor-5]], '#d4ffff40', 2);
    oval(ctx, x, top, rim, rim * .16, '#adf4ef17', '#d9ffffc9');
    return { top, water, spread };
  }

  function rulerTick(ctx, x, y, symbol, reached, begin, dotted = false) {
    const color = reached ? ink.gold : ink.muted;
    line(ctx, [[begin, y], [x, y]], color, reached ? 1.7 : 1, dotted ? [2, 4] : []);
    if (symbol) label(ctx, symbol, x + 5, y, color, 'left');
  }

  let pourFraction = reduced.matches ? .5 : 0;
  let pourMotion = reduced.matches ? null : { from: 0, to: 1, elapsed: 0, autoplay: true };
  let pourVisible = false;
  let pourPaused = false;
  let pourFrame = 0;
  let previousFrame = 0;
  let flow = false;
  const doseTime = 1060;
  const doseGap = 280;
  const cylinder = { r: cylinderRadius, R: cylinderRadius, H: intro.H, radius: () => cylinderRadius };

  const drawPour = scene('pour-canvas', (ctx, width, height) => {
    const floor = height - 19;
    const scale = Math.max(1, Math.min((height - 63) / intro.H, (width / 4 - 24) / intro.R));
    const stage = [
      { shape: intro, depth: intro.depthAt(pourFraction), at: f => intro.depthAt(f) },
      { shape: cylinder, depth: cylinder.H * pourFraction, at: f => cylinder.H * f }
    ];
    stage.forEach(({ shape, depth, at }, i) => {
      const x = width * (.25 + i * .5) - 9;
      const rim = shape.R * scale;
      const { top, water, spread } = glass(ctx, x, floor, scale, shape, depth);
      line(ctx, [[x-16, 13], [x+16, 13]], ink.teal, 2);
      line(ctx, [[x-8, 14], [x-8, 21], [x+8, 21], [x+8, 14]], '#b9eeedba');
      if (flow && water > 24) {
        const stream = ctx.createLinearGradient(0, 23, 0, water);
        stream.addColorStop(0, '#d9fff1');
        stream.addColorStop(1, '#61f5dba8');
        line(ctx, [[x,23], [x,water]], stream, 2.4);
        const time = pourMotion.elapsed;
        const dropY = 24 + (water - 24) * ((time % 190) / 190);
        oval(ctx, x, dropY, 1.7, 3.2, ink.light);
        if (spread > 1) oval(ctx, x, water, Math.min(spread, 5 + time % 12), 2.4, null, '#c8fff0');
      }
      const axis = x + rim + 12;
      line(ctx, [[axis,floor], [axis,top]], '#c8eeed50');
      fractions.forEach((fraction, k) => {
        const d = at(fraction);
        rulerTick(ctx, axis + 4, floor - d * scale, fractionSymbols[k],
          pourFraction >= fraction - .001, x + shape.radius(d) * scale + 2, true);
      });
    });
  });

  function updatePour() {
    drawPour();
    const pct = (pourFraction * 100).toFixed(0) + '%';
    numeric('pour-volume', pct + ' · ' + ml(intro.capacity * pourFraction));
    numeric('pour-taper-depth', cm(intro.depthAt(pourFraction)));
    numeric('pour-cylinder-depth', cm(intro.H * pourFraction));
    const sliderValue = String(Math.round(pourFraction * 100));
    if (el('pour-range').value !== sliderValue) el('pour-range').value = sliderValue;
    valueText('pour-range', pct + ', ' + volumeText(intro.capacity * pourFraction));
    const playLabel = reduced.matches ? (pourFraction >= 1 ? words.showHalf : words.showFull)
      : pourMotion ? (pourPaused ? words.resume : words.pause) : words.replay;
    numeric('pour-play', Lab.L(playLabel));
    numeric('pour-step', Lab.L(pourFraction >= 1 ? words.empty : pourFraction > .75 ? words.topUp : words.step));
  }

  function pourTick(now) {
    pourFrame = 0;
    const motion = pourMotion;
    if (!motion || pourPaused || !pourVisible) return;
    motion.elapsed += previousFrame ? Math.min(now - previousFrame, 45) : 0;
    previousFrame = now;
    if (motion.autoplay) {
      const period = doseTime + doseGap;
      const completed = Math.min(4, Math.floor(motion.elapsed / period));
      const within = (motion.elapsed % period) / doseTime;
      pourFraction = Math.min(1, (completed + Math.min(1, within)) / 4);
      flow = within < 1;
    } else {
      const t = Math.min(1, motion.elapsed / doseTime);
      pourFraction = motion.from + (motion.to - motion.from) * t;
      flow = t < 1;
    }
    if (pourFraction >= motion.to - 1e-8) {
      pourFraction = motion.to;
      flow = false;
      pourMotion = null;
    }
    updatePour();
    if (pourMotion) pourFrame = requestAnimationFrame(pourTick);
  }

  function startPourFrames() {
    if (!pourVisible || pourPaused || !pourMotion || pourFrame) return;
    previousFrame = 0;
    pourFrame = requestAnimationFrame(pourTick);
  }

  function stopPourFrames() {
    cancelAnimationFrame(pourFrame);
    pourFrame = 0;
    flow = false;
  }

  const pourObserver = new IntersectionObserver(([entry]) => {
    pourVisible = entry.isIntersecting;
    if (pourVisible) startPourFrames();
    else stopPourFrames();
  }, { threshold: .02 });
  pourObserver.observe(el('pour-canvas'));

  el('pour-play').addEventListener('click', () => {
    if (reduced.matches) {
      pourFraction = pourFraction >= 1 ? .5 : 1;
    } else if (pourMotion) {
      pourPaused = !pourPaused;
      if (pourPaused) stopPourFrames();
    } else {
      pourFraction = 0;
      pourPaused = false;
      pourMotion = { from: 0, to: 1, elapsed: 0, autoplay: true };
    }
    updatePour();
    startPourFrames();
  });

  el('pour-step').addEventListener('click', () => {
    const target = Math.min(1, pourFraction + .25);
    if (pourFraction >= 1) {
      pourFraction = 0;
    } else if (reduced.matches) {
      pourFraction = target;
    } else {
      pourPaused = false;
      pourMotion = { from: pourFraction, to: target, elapsed: 0, autoplay: false };
    }
    updatePour();
    startPourFrames();
  });

  el('pour-range').addEventListener('input', event => {
    stopPourFrames();
    pourMotion = null;
    pourFraction = Number(event.target.value) / 100;
    updatePour();
  });

  function bracket(ctx, x, y1, y2, text, color, side) {
    if (Math.abs(y2 - y1) < .1) {
      line(ctx, [[x-4,y1], [x+4,y1]], color, 1.4);
    } else {
      line(ctx, [[x-4,y1], [x+4,y1]], color, 1.4);
      line(ctx, [[x,y1], [x,y2]], color, 1.4);
      line(ctx, [[x-4,y2], [x+4,y2]], color, 1.4);
    }
    label(ctx, text, x + (side === 'left' ? 7 : -7), (y1 + y2) / 2, color, side);
  }

  const drawCone = scene('cone-canvas', (ctx, width, height) => {
    const { r, R, H, tip, radius } = model;
    const scale = Math.max(1, Math.min((height - 61) / (H + tip), (width / 2 - 66) / R));
    const x = width / 2 - 21;
    const top = 25 + (height - 61 - (H + tip) * scale) / 2;
    const floor = top + H * scale;
    const apex = floor + tip * scale;
    const wet = floor - coneDepth * scale;
    const rim = R * scale;
    const base = r * scale;
    const surface = radius(coneDepth) * scale;
    polygon(ctx, [[x-rim,top], [x+rim,top], [x+base,floor], [x-base,floor]], '#c8f7fb20');
    polygon(ctx, [[x-surface,wet], [x+surface,wet], [x+base,floor], [x-base,floor]], part === 'missing' ? '#62dbc540' : '#35b7a99e');
    polygon(ctx, [[x-base,floor], [x+base,floor], [x,apex]], part === 'water' ? '#ffd48d24' : '#ffd48d80');
    if (part === 'outer') line(ctx, [[x,apex], [x-surface,wet], [x+surface,wet], [x,apex]], ink.gold, 1.8);
    line(ctx, [[x-rim,top], [x-base,floor], [x+base,floor], [x+rim,top], [x-rim,top]], ink.edge, 1.6);
    line(ctx, [[x-base,floor], [x,apex], [x+base,floor]], ink.gold, 1.5, [5,4]);
    if (tipTrace > 0) {
      const lead = 1 - (1 - tipTrace) ** 2;
      const trail = Math.max(0, lead - .24);
      for (const side of [-1, 1]) {
        const point = progress => [x + side * base * (1 - progress), floor + (apex - floor) * progress];
        line(ctx, [point(trail), point(lead)], ink.gold, 2.5);
      }
    }
    line(ctx, [[x,top], [x,apex]], ink.muted, 1.1, [4,4]);
    if (coneDepth > 0) line(ctx, [[x-surface,wet], [x+surface,wet]], ink.teal, 2);
    label(ctx, 'R', x + rim * .54, top - 11);
    label(ctx, 'r', x + base * .5 + 3, floor + (apex - floor >= 18 ? 12 : -10));
    if (floor - wet >= 20 && wet - top >= 8) label(ctx, 's', x + surface * .5, wet - 10, ink.teal);
    const dx = rim + 15;
    bracket(ctx, x - dx, top, floor, 'H', ink.muted, 'right');
    bracket(ctx, x - dx, floor, apex, 'a', ink.gold, 'right');
    bracket(ctx, x + dx, wet, floor, 'd', ink.teal, 'left');
    bracket(ctx, x + dx + 25, wet, apex, 'a + d', ink.gold, 'left');
    oval(ctx, x, apex, 3.2, 3.2, ink.gold);
    label(ctx, Lab.L(words.virtualTip), x, apex + 16, ink.gold);
  });

  const tipObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    tipObserver.disconnect();
    if (reduced.matches) return;
    let start;
    function trace(now) {
      start ??= now;
      tipTrace = (now - start) / 740;
      if (tipTrace < 1) tipFrame = requestAnimationFrame(trace);
      else tipTrace = tipFrame = 0;
      drawCone();
    }
    tipFrame = requestAnimationFrame(trace);
  }, { threshold: .4 });
  tipObserver.observe(el('cone-canvas'));

  const drawTerms = scene('terms-canvas', (ctx, width, height) => {
    const { H, R, r, tip, radius } = model;
    const baseY = height - 8;
    const s = radius(coneDepth);
    const scale = Math.min((height - 16) / (H + tip), width / (9 * R));
    const top = baseY - (coneDepth + tip) * scale;
    const cut = baseY - tip * scale;
    const centers = [width / 6, width / 2, width * 5 / 6];
    ['outer', 'missing', 'water'].forEach((shape, i) => {
      const x = centers[i];
      const outer = [[x - s * scale,top], [x + s * scale,top], [x,baseY]];
      const lower = [[x - r * scale,cut], [x + r * scale,cut], [x,baseY]];
      const water = [outer[0], outer[1], lower[1], lower[0]];
      const selected = part === shape;
      const points = [outer, lower, water][i];
      const fill = ['#78e5d5', '#f1c373', '#46ccbd'][i];
      polygon(ctx, points, fill + (selected ? 'a8' : '55'));
      line(ctx, [...points, points[0]], selected ? ink.light : ink.edge, selected ? 1.8 : 1);
      if (i === 0) line(ctx, lower.slice(0, 2), ink.gold, 1.5, [3,3]);
      if (i === 2) line(ctx, [lower[0], lower[2], lower[1]], ink.gold, 1, [3,3]);
    });
  });

  const shapeInputs = { r: el('bottom-radius'), R: el('rim-radius'), H: el('vessel-height') };

  function setShape() {
    const r = Number(shapeInputs.r.value);
    const R = Number(shapeInputs.R.value);
    const H = Number(shapeInputs.H.value);
    if (r === model.r && R === model.R && H === model.H) return;
    model = vessel({ r, R, H });
    coneDepth = Math.min(coneDepth, H);
    cancelRefill();
    refilled = false;
    gaugeDepth = Math.min(gaugeDepth, H);
    marks.fill(null);
    verified.clear();
    difference = null;
    showGaugeNote('shape');
    renderCone();
    renderGauge();
  }

  function renderCone() {
    const { r, R, H, tip, radius, volume } = model;
    const s = radius(coneDepth);
    const missing = Math.PI * r * r * tip / 3;
    // Limit each radius without moving the other slider or hiding the virtual tip.
    shapeInputs.r.max = Math.min(4, R - 2);
    shapeInputs.R.min = Math.max(4, r + 2);
    shapeInputs.r.value = r;
    shapeInputs.R.value = R;
    shapeInputs.H.value = H;
    el('cone-depth').max = H;
    el('cone-depth').value = coneDepth;
    const measures = [
      ['bottom-radius','bottom-value',r], ['rim-radius','rim-value',R],
      ['vessel-height','height-value',H], ['cone-depth','cone-depth-value',coneDepth]
    ];
    for (const [input, out, value] of measures) {
      numeric(out, cm(value));
      valueText(input, depthText(value));
    }
    numeric('tip-distance', cm(tip));
    numeric('virtual-height', cm(tip + coneDepth));
    numeric('wet-radius', cm(s));
    numeric('outer-volume', ml(volume(coneDepth) + missing));
    numeric('missing-volume', ml(missing));
    numeric('cone-volume', ml(volume(coneDepth)));
    numeric('part-note', Lab.L(words[part]));
    drawCone();
    drawTerms();
  }

  let selected = 0;
  let gaugeDepth = 0;
  let gaugeNote = 'ready';
  let difference = null;
  let refillFrame = 0;
  let refilled = false;
  const marks = [null, null, null];
  const verified = new Set();
  const fractionButtons = [...document.querySelectorAll('[data-fraction]')];
  const partButtons = [...document.querySelectorAll('[data-part]')];
  const gaugeRange = el('gauge-depth');

  const drawGauge = scene('gauge-canvas', (ctx, width, height) => {
    const compare = el('compare-point').checked;
    const guide = el('show-guide').checked;
    const { H, R, radius, capacity, volume, depthAt } = model;
    const floor = height - 29;
    const scale = Math.max(1, Math.min((height - 65) / H, (width * (compare ? .235 : .42) - 26) / R));
    const x = width * (compare ? .245 : .48) - 10;
    const rightX = width * .765;
    const fraction = clamp(volume(gaugeDepth) / capacity, 0, 1);
    const current = glass(ctx, x, floor, scale, model, gaugeDepth);
    const rim = R * scale;
    const axis = x + rim + 12;
    line(ctx, [[axis, floor], [axis, current.top]], '#a5cfd162');
    for (let i = 0; i <= H; i++) {
      const y = floor - i * scale;
      line(ctx, [[axis - (i % 5 === 0 ? 6 : 3),y], [axis,y]], '#d6f0ed65');
    }
    if (guide) fractions.forEach((f, i) => {
      const d = depthAt(f);
      rulerTick(ctx, axis + 2, floor - d * scale, i === selected && marks[i] === null ? fractionSymbols[i] : '',
        i === selected, x + radius(d) * scale + 1, true);
    });
    // Only label the selected hand-placed mark on the canvas, since students can place marks at the same height.
    marks.forEach((d, i) => {
      if (d === null || i === selected) return;
      line(ctx, [[x + radius(d) * scale + 1, floor - d * scale], [axis + 4, floor - d * scale]], ink.edge, 1.3);
    });
    if (marks[selected] !== null) {
      const d = marks[selected];
      rulerTick(ctx, axis + 4, floor - d * scale, fractionSymbols[selected], true, x + radius(d) * scale + 1);
    }
    label(ctx, Lab.L(words.gauge), x, height - 8);
    if (compare) {
      const pointed = { r: 0, R, H, radius: d => R * d / H };
      const other = glass(ctx, rightX, floor, scale, pointed, H * Math.cbrt(fraction));
      const mid = width / 2 + 3;
      line(ctx, [[mid, current.water], [mid, other.water]], ink.gold, 1, [3,4]);
      oval(ctx, mid, current.water, 2.5, 2.5, ink.gold);
      oval(ctx, mid, other.water, 2.5, 2.5, ink.gold);
      label(ctx, Lab.L(words.pointed), rightX, height - 8);
    }
  });

  function showGaugeNote(key) {
    gaugeNote = key;
    numeric('gauge-note', Lab.L(words[key]));
  }

  function renderGauge() {
    const { capacity, H, volume } = model;
    const compare = el('compare-point').checked;
    const currentVolume = volume(gaugeDepth);
    gaugeRange.max = H;
    gaugeRange.value = gaugeDepth;
    valueText('gauge-depth', depthText(gaugeDepth));
    el('save-mark').disabled = Boolean(refillFrame);
    numeric('gauge-target', ml(capacity * fractions[selected]));
    numeric('gauge-capacity', ml(capacity));
    numeric('gauge-depth-value', cm(gaugeDepth));
    numeric('gauge-volume', ml(currentVolume));
    numeric('gauge-difference', difference === null ? '—' : (difference > 0 ? '+' : difference < 0 ? '−' : '') + fixed(Math.abs(difference), 2) + ' cm');
    el('point-depth-row').hidden = !compare;
    numeric('point-depth', cm(H * Math.cbrt(clamp(currentVolume / capacity, 0, 1))));
    for (const [i, button] of fractionButtons.entries()) {
      const pressed = String(i === selected);
      if (button.getAttribute('aria-pressed') !== pressed) button.setAttribute('aria-pressed', pressed);
      const readout = button.querySelector('output');
      const markText = marks[i] === null ? '—' : cm(marks[i]) + (verified.has(i) ? ' ✓' : '');
      if (readout.textContent !== markText) readout.textContent = markText;
      const name = Lab.L(fractionNames[i]);
      const description = marks[i] === null ? name : name + ' · ' + depthText(marks[i]) + (verified.has(i) ? ' · ' + Lab.L(words.aligned) : '');
      if (button.getAttribute('aria-label') !== description) button.setAttribute('aria-label', description);
    }
    drawGauge();
  }

  function cancelRefill() {
    cancelAnimationFrame(refillFrame);
    refillFrame = 0;
  }

  function finishRefill(target) {
    gaugeDepth = target;
    refillFrame = 0;
    refilled = true;
    const saved = marks[selected];
    difference = saved === null ? null : target - saved;
    if (difference === null) {
      showGaugeNote('unmarked');
    } else if (Math.abs(difference) <= tolerance) {
      verified.add(selected);
      showGaugeNote(verified.size === fractions.length ? 'finished' : 'aligned');
    } else {
      verified.delete(selected);
      showGaugeNote(difference > 0 ? 'below' : 'above');
    }
    renderGauge();
  }

  function refill() {
    cancelRefill();
    refilled = false;
    const fraction = fractions[selected];
    const target = model.depthAt(fraction);
    difference = null;
    if (reduced.matches) {
      finishRefill(target);
      return;
    }
    showGaugeNote('refilling');
    const initialVolume = model.volume(gaugeDepth) / model.capacity;
    const drain = initialVolume > .001 ? 320 : 0;
    const fill = 890;
    let start;
    function tick(now) {
      start ??= now;
      const elapsed = now - start;
      if (elapsed >= drain + fill) {
        finishRefill(target);
        return;
      }
      const current = elapsed < drain
        ? initialVolume * (1 - elapsed / drain)
        : fraction * (elapsed - drain) / fill;
      gaugeDepth = model.depthAt(current);
      refillFrame = requestAnimationFrame(tick);
      renderGauge();
    }
    refillFrame = requestAnimationFrame(tick);
    renderGauge();
  }

  const gaugeObserver = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    gaugeObserver.disconnect();
    if (gaugeDepth === 0 && ['ready', 'shape'].includes(gaugeNote) && selected === 0 && !refillFrame) refill();
  }, { threshold: .4 });
  gaugeObserver.observe(el('gauge-canvas'));

  for (const input of Object.values(shapeInputs)) input.addEventListener('input', setShape);
  el('restore-shape').addEventListener('click', () => {
    for (const [name, value] of Object.entries(defaults)) shapeInputs[name].value = value;
    setShape();
    coneDepth = 6;
    renderCone();
  });
  el('cone-depth').addEventListener('input', event => {
    coneDepth = Number(event.target.value);
    renderCone();
  });
  for (const button of partButtons) button.addEventListener('click', () => {
    part = button.dataset.part;
    for (const item of partButtons) item.setAttribute('aria-pressed', String(item === button));
    renderCone();
  });
  for (const [i, button] of fractionButtons.entries()) button.addEventListener('click', () => {
    if (i === selected) return;
    cancelRefill();
    refilled = false;
    selected = i;
    difference = null;
    if (marks[i] !== null) gaugeDepth = marks[i];
    showGaugeNote(marks[i] === null ? 'ready' : verified.has(i) ? 'aligned' : 'saved');
    renderGauge();
  });
  gaugeRange.addEventListener('input', () => {
    cancelRefill();
    refilled = false;
    gaugeDepth = Number(gaugeRange.value);
    difference = null;
    if (gaugeNote !== 'ready') showGaugeNote('ready');
    renderGauge();
  });
  el('save-mark').addEventListener('click', () => {
    const previousMark = marks[selected];
    if (previousMark !== gaugeDepth) verified.delete(selected);
    marks[selected] = gaugeDepth;
    if (refilled) {
      finishRefill(gaugeDepth);
      return;
    }
    difference = null;
    showGaugeNote('saved');
    renderGauge();
  });
  el('refill').addEventListener('click', refill);
  el('show-guide').addEventListener('change', renderGauge);
  el('compare-point').addEventListener('change', renderGauge);
  function showSpeechNote() {
    const note = el('speech-note');
    note.hidden = false;
    numeric('speech-note', Lab.L(words.noSpeech));
  }

  el('read-level').addEventListener('click', () => {
    el('speech-note').hidden = true;
    numeric('speech-note', '');
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      showSpeechNote();
      return;
    }
    const amount = model.volume(gaugeDepth);
    const share = fixed(100 * amount / model.capacity);
    const text = Lab.lang === 'zh'
      ? '当前水深 ' + fixed(gaugeDepth) + ' 厘米。当前注水量 ' + fixed(amount) + ' 毫升，占容器容量的百分之 ' + share + '。'
      : 'Current depth is ' + fixed(gaugeDepth) + ' centimeters. Current volume is ' + fixed(amount) + ' milliliters, ' + share + ' percent of capacity.';
    Lab.stopSpeech();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = Lab.lang === 'zh' ? 'zh-CN' : 'en-US';
    const voice = Lab.voiceFor(Lab.lang);
    if (voice) utterance.voice = voice;
    utterance.rate = Lab.speakRate();
    utterance.onerror = event => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') showSpeechNote();
    };
    speechSynthesis.speak(utterance);
  });

  reduced.addEventListener('change', () => {
    if (!reduced.matches) return;
    cancelAnimationFrame(tipFrame);
    tipTrace = tipFrame = 0;
    drawCone();
    stopPourFrames();
    if (pourMotion) pourFraction = pourMotion.autoplay ? .5 : pourMotion.to;
    pourMotion = null;
    updatePour();
    if (refillFrame) {
      cancelRefill();
      finishRefill(model.depthAt(fractions[selected]));
    }
  });

  const quiz = [
    {
      q: pair('Which part of a vessel helps explain how far the surface rises during a small pour?', '倒入少量水后，什么最能说明水面会升高多少？'),
      options: [pair('The area of the horizontal slice near the waterline', '水面附近的水平横截面积'), pair('The length of the side wall', '容器侧壁的长度'), pair('The thickness of the markings', '刻线的粗细'), pair('The total number of marks', '刻线的总数')],
      explain: pair('Water spreads across a horizontal slice. A wider slice takes more water for the same rise.', '水在水平面上铺开。横截面越大，升高同样的距离需要的水就越多。')
    }, {
      q: pair('A vessel is 12 cm tall. Its bottom radius is 2 cm and its rim radius is 6 cm. How far below the floor is the virtual tip?', '容器高 12 厘米，底半径 2 厘米，口半径 6 厘米。虚拟锥尖在底面下方多远？'),
      options: [pair('6 cm', '6 厘米'), pair('4 cm', '4 厘米'), pair('12 cm', '12 厘米'), pair('18 cm', '18 厘米')],
      explain: pair('The radii differ by 4 cm over a height of 12 cm. The radius grows 2 cm from the tip to the floor, so that height is 6 cm.', '半径每增加 4 厘米，高度就增加 12 厘米。从锥尖到底面，半径增加了 2 厘米，所以高度是 6 厘米。')
    }, {
      q: pair('The tip is 6 cm below the vessel floor. The water is 5 cm deep. What height should you use for the larger cone?', '锥尖在容器底面下方 6 厘米，水深 5 厘米。补到水面的大圆锥高多少？'),
      options: [pair('11 cm', '11 厘米'), pair('1 cm', '1 厘米'), pair('5 cm', '5 厘米'), pair('6 cm', '6 厘米')],
      explain: pair('Start at the shared tip. Go up 6 cm to the floor, then another 5 cm to the waterline.', '从锥尖向上量 6 厘米到底面，再向上量 5 厘米到水面，一共是 11 厘米。')
    }, {
      q: pair('The cone up to the waterline has volume 64 pi cubic centimeters. The missing cone has volume 8 pi cubic centimeters. How much water is in the vessel?', '补到水面的大圆锥体积是 64π 立方厘米，底下缺失的小圆锥是 8π 立方厘米。水的体积是多少？'),
      options: [pair('56 pi cubic centimeters', '56π 立方厘米'), pair('72 pi cubic centimeters', '72π 立方厘米'), pair('8 pi cubic centimeters', '8π 立方厘米'), pair('64 pi cubic centimeters', '64π 立方厘米')],
      explain: pair('Subtract the 8 pi cubic centimeters below the floor from the 64 pi cubic centimeters up to the waterline.', '从 64π 立方厘米中减去底面以下的 8π 立方厘米，得到 56π 立方厘米。')
    }, {
      q: pair('On a vessel that widens toward its rim, which quarter of the capacity takes the greatest height gain?', '容器越往上越宽。依次倒入四份等量的水，哪一份让水面升高的距离最大？'),
      options: [pair('The first quarter', '第一份'), pair('The second quarter', '第二份'), pair('The last quarter', '最后一份'), pair('Each takes the same height gain', '四份升高的距离一样')],
      explain: pair('The bottom quarter occupies the narrowest part. The same volume needs more height there.', '第一份水占据容器最窄的下部。同样的体积在那里需要更大的高度。')
    }, {
      q: pair('A fresh pour of exactly three quarters of capacity stops above your three-quarter mark. Where should that mark move?', '重新倒入正好占容量四分之三的水，水面在四分之三刻线上方。刻线该往哪里移？'),
      options: [pair('Up to the new waterline', '向上移到新的水面高度'), pair('Down toward the floor', '向下移，靠近底面'), pair('Leave it in place', '留在原处'), pair('Halfway from the floor to the rim', '移到容器高度的一半')],
      explain: pair('The measured pour shows the actual waterline for that volume. Move the mark up to meet it.', '已知体积的水显示了对应的实际水位。把刻线向上移到水面高度。')
    }, {
      q: pair('A pointed cone is filled to one eighth of capacity. What fraction of its full height is the water depth?', '尖底圆锥容器装入占容量八分之一的水。水深是容器高度的几分之几？'),
      options: [pair('One half', '二分之一'), pair('One eighth', '八分之一'), pair('One quarter', '四分之一'), pair('Three quarters', '四分之三')],
      explain: pair('The cone of water is similar to the full cone. Half the height gives one eighth of the volume, since one half cubed is one eighth.', '水形成的圆锥与整个圆锥相似。高度变为一半时，体积变为八分之一，因为二分之一的立方是八分之一。')
    }, {
      q: pair('The pointed cone and frustum have the same height and rim radius. Each is half full by volume. Which has the higher waterline?', '尖底圆锥和圆台一样高，口半径也相同。各自装到容量的一半，哪个容器的水面更高？'),
      options: [pair('The pointed cone', '尖底圆锥'), pair('The frustum', '圆台'), pair('Their waterlines match', '水面一样高'), pair('Only their wall thickness can tell us', '只有比较容器壁厚才能判断')],
      explain: pair('The pointed cone starts at zero width. More of its capacity is concentrated near the wide rim, so half full sits higher.', '尖底圆锥从一点向上逐渐变宽，容量更集中在靠近宽口的部分。因此，装到一半时，水面更高。')
    }
  ].map(question => ({ ...question, answer: 0 }));

  const cupPours = el('cup-pours');
  const cupMarker = el('cup-marker');
  // Endpoints where the five printed milliliter ticks meet the vertical scale in the credited photo.
  const cupTicks = [[30, 73.4], [29.6, 65.6], [29.2, 57.4], [29, 49], [28.5, 40.2]];
  function renderCup() {
    const count = Number(cupPours.value);
    const total = count * 50;
    const [left, top] = cupTicks[count - 1];
    cupMarker.style.left = left + '%';
    cupMarker.style.top = top + '%';
    numeric('cup-volume', count + ' × 50 mL = ' + total + ' mL');
    valueText('cup-pours', Lab.lang === 'zh' ? count + ' 份，共 ' + total + ' 毫升'
      : count + (count === 1 ? ' pour' : ' pours') + ', ' + total + ' milliliters');
  }
  cupPours.addEventListener('input', renderCup);

  // The shared runtime can translate the page before this deferred script runs.
  const readMarkup = html => {
    const fragment = document.createElement('template');
    fragment.innerHTML = html;
    return fragment.content.textContent.trim();
  };
  const staticText = [...document.querySelectorAll('main [data-zh], .vessel-hero [data-zh], main [data-zh-html], .vessel-hero [data-zh-html]')]
    .map(node => node.hasAttribute('data-zh-html')
      ? pair(readMarkup(node.dataset.enHtml ?? node.innerHTML), readMarkup(node.dataset.zhHtml))
      : pair((node.dataset.en ?? node.textContent).trim(), node.dataset.zh));
  for (const section of document.querySelectorAll('main [data-nav]')) {
    staticText.push(pair(section.dataset.nav, section.dataset.navZh));
  }
  const image = document.querySelector('.vessel-field img');
  const imageAlt = pair(image.alt, image.dataset.zhAlt);
  const languageRows = items => items.flatMap(item => [[item.en, 'en'], [item.zh, 'zh']]);
  Lab.readAll(() => languageRows([...staticText, ...Object.values(words), ...fractionNames, imageAlt]));
  const incorrect = answer => pair('Not quite. Answer: ' + answer.en, '不对，正确答案：' + answer.zh);
  Lab.registerPool(() => languageRows([
    pair('Correct!', '答对了！'), pair('Next question', '下一题'), pair('Play again', '再来一轮'),
    ...quiz.flatMap(item => [item.q, ...item.options, item.explain, incorrect(item.options[item.answer])])
  ]));

  const quizHost = el('quiz');
  Lab.quiz(quizHost, quiz, { count: quiz.length });
  const question = quizHost.querySelector('.qtext');
  const feedback = quizHost.querySelector('.feedback');
  const nextQuestion = quizHost.querySelector('.qnext');
  question.tabIndex = -1;
  feedback.setAttribute('role', 'status');
  feedback.classList.add('pline');
  quizHost.addEventListener('click', event => {
    if (event.target === nextQuestion) question.focus();
    else if (event.detail === 0 && event.target.closest('.opt')) nextQuestion.focus();
  });

  for (const output of document.querySelectorAll('main output[data-noread]')) output.setAttribute('aria-live', 'off');
  Lab.onLang(() => {
    image.alt = Lab.L(imageAlt);
    if (!Lab.topic) document.title = document.querySelector('.vessel-hero h1').textContent + ' · ' + Lab.L(words.home);
    for (const node of document.querySelectorAll('[data-formula]')) {
      node.setAttribute('aria-label', Lab.L(words[node.dataset.formula]));
    }
    for (const [selector, text] of [
      ['.lab-nav .home', words.home], ['.lab-nav .crumb a', words.math],
      ['.lab-voice', words.voice], ['.lab-theme', words.theme]
    ]) {
      const button = document.querySelector(selector);
      if (!button) continue;
      button.title = Lab.L(text);
      button.setAttribute('aria-label', button.title);
    }
    // The links stay in the shared footer. The corrected bilingual standards sit under the quiz.
    document.querySelector('footer.lab-footer > p')?.remove();
    updatePour();
    renderCone();
    renderGauge();
    renderCup();
    showGaugeNote(gaugeNote);
    if (!el('speech-note').hidden) showSpeechNote();
  });
})();
