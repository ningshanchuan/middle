(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const pair = (en, zh) => ({ en, zh });
  const copy = {
    pause: pair('Pause lanterns', '暂停灯笼动画'), play: pair('Play lanterns', '播放灯笼动画'),
    endA: pair('Endpoint A', '端点 A'), endB: pair('Endpoint B', '端点 B'),
    meet: pair('Meeting point P', '会合点 P'), corner: pair('Corner D', '顶点 D'),
    move: pair('Use the arrow keys to move it.', '用方向键移动。'),
    together: pair('★ The midpoints coincide. The diagonals bisect each other.', '★ 两个中点重合。两条对角线互相平分。'),
    apart: pair('The midpoints are separate.', '两个中点在不同位置。'),
    twoThirds: pair('Two-thirds of the way from A.', '从 A 出发走全程的三分之二。'),
    oneThird: pair('One-third of the way from A.', '从 A 出发走全程的三分之一。'),
    halfway: pair('Halfway from A.', '从 A 出发走全程的一半。'),
    avgFormula: pair('The midpoint coordinates are the average of the two x-values and the average of the two y-values.', '中点的横坐标是两个横坐标的平均数，纵坐标是两个纵坐标的平均数。'),
    deriveFormula: pair('The starting x plus half the change in x equals the average of the two x-values.', '起点的横坐标加上横向变化量的一半，等于两个横坐标的平均数。'),
    splitFormula: pair('One part to two parts puts P one-third of the way from A.', '按照一比二分，P 在从 A 出发走全程三分之一的位置。'),
    pointFormula: pair('Add t times the change from A to B to the coordinates of A.', '从 A 出发，横向和纵向各走相应变化量的 t 倍。')
  };

  const original = { a: [-5, -3], b: [4, 3] };
  const routes = {
    reset: original,
    vertical: { a: [2, -4], b: [2, 4] },
    crossing: { a: [-6, 4], b: [6, -4] }
  };
  const corners = { a: [-5, -3], b: [2, -3], c: [5, 3] };
  const looseCorner = [-4, 4];
  const alignedCorner = [-2, 3];
  const ranges = [$('fraction'), $('strip-fraction')];
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const state = { ...original, step: 6, guides: false, playing: !motion.matches, d: looseCorner };
  const shades = { a: '#95eacb', b: '#ffad9d', p: '#ffe092', ink: '#eefdf5' };
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const difference = (a, b) => [b[0] - a[0], b[1] - a[1]];
  const tween = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  const samePoint = (a, b) => a[0] === b[0] && a[1] === b[1];
  const pretty = n => String(n).replace(/^-/, '−');
  const tuple = (x, y) => `(${pretty(x)}, ${pretty(y)})`;
  const signed = n => n > 0 ? `+${n}` : pretty(n);
  const grouped = n => n < 0 ? `(${pretty(n)})` : n;
  const ease = t => t * t * (3 - 2 * t);

  function gcd(a, b) {
    while (b) [a, b] = [b, a % b];
    return Math.abs(a);
  }

  function fraction(n, d, decimal = false) {
    const factor = gcd(n, d);
    const denominator = d / factor;
    if (denominator === 1 || (decimal && [2, 4].includes(denominator))) return pretty(n / d);
    return `${pretty(n / factor)}/${denominator}`;
  }

  function currentRoute() {
    const { a, b, step } = state;
    const delta = difference(a, b);
    const t = step / 12;
    const p = tween(a, b, t);
    const m = tween(a, b, .5);
    const exact = a.map((n, axis) => fraction(n * 12 + step * delta[axis], 12, true));
    const divisor = gcd(step, 12 - step);
    return { a, b, p, m, exact, delta, t, portion: fraction(step, 12), ratio: `${step / divisor} ∶ ${(12 - step) / divisor}` };
  }

  const currentText = new WeakMap();
  function text(id, value) {
    const el = $(id);
    if (currentText.get(el) !== value) {
      el.textContent = value;
      currentText.set(el, value);
    }
  }

  function reading(el, value) {
    el.lang = Lab.lang;
    el.dataset.readPara = JSON.stringify([value]);
  }

  const pressed = (id, value) => $(id).setAttribute('aria-pressed', value);

  function makeStrip(id, radius) {
    const rail = document.createElement('div');
    rail.className = 'mid-rail';
    $(id).append(rail);
    const locate = (el, value) => { el.style.left = `${50 * (1 + value / radius)}%`; };
    const tickGap = radius === 8 ? 2 : 1;
    for (let n = -radius; n <= radius; n += tickGap) {
      const tick = document.createElement('span');
      tick.className = 'mid-tick';
      tick.textContent = pretty(n);
      locate(tick, n);
      rail.append(tick);
    }
    const markers = ['A', 'B', 'M', 'P'].map(name => {
      const marker = document.createElement('span');
      const stem = document.createElement('span');
      marker.className = `mid-rail-marker mid-marker-${name}`;
      stem.className = `mid-rail-stem mid-stem-${name}`;
      marker.textContent = name;
      rail.append(stem, marker);
      return [stem, marker];
    });
    return values => markers.forEach((parts, i) => parts.forEach(el => locate(el, values[i])));
  }

  const strips = [makeStrip('x-strip', 8), makeStrip('y-strip', 5)];
  function describePin(id, name, point) {
    const stop = Lab.lang === 'zh' ? '。' : '. ';
    $(id).setAttribute('aria-label', `${Lab.L(name)} ${tuple(...point)}${stop}${Lab.L(copy.move)}`);
  }

  function numberForSpeech(s) {
    const [n, denominator] = pretty(s).split('/');
    const chinese = Lab.lang === 'zh';
    const negative = n.startsWith('−');
    const numeral = n.replace(/^−/, '');
    const unsigned = denominator ? `${numeral} over ${denominator}` : numeral;
    if (chinese) return `${negative ? '负' : ''}${denominator ? `${denominator} 分之 ${numeral}` : numeral}`;
    return `${negative ? 'negative ' : ''}${unsigned}`;
  }

  function mathForSpeech(value) {
    return value.replace(/−?\d+(?:\/\d+|\.\d+)?/g, numberForSpeech)
      .replace(' ∶ ', Lab.lang === 'zh' ? ' 比 ' : ' to ');
  }

  function mapNarration(route) {
    const { a, b, m, exact, portion, delta, ratio, t } = route;
    const point = p => p.map(numberForSpeech).join(Lab.lang === 'zh' ? '，' : ', ');
    const split = ratio.replace(' ∶ ', Lab.lang === 'zh' ? ' 比 ' : ' to ');
    const [ap, pb] = splitLengths(delta, t).map(n => numberForSpeech(Number(n.toFixed(2))));
    return Lab.lang === 'zh' ? [
      `端点 A（${point(a)}），端点 B（${point(b)}）。`,
      `横向变化量为 ${numberForSpeech(delta[0])}，纵向变化量为 ${numberForSpeech(delta[1])}。`,
      `中点 M（${point(m)}）。`,
      `分别算出两个端点的横坐标平均数和纵坐标平均数，就得到中点坐标。`,
      `从 A 走过全程的 ${numberForSpeech(portion)}，到会合点 P（${point(exact)}）。两段长度之比为 ${split}。`,
      `直线距离 AP 约为 ${ap}，PB 约为 ${pb}。`
    ] : [
      `Endpoint A is (${point(a)}). Endpoint B is (${point(b)}).`,
      `The horizontal change is ${numberForSpeech(delta[0])}. The vertical change is ${numberForSpeech(delta[1])}.`,
      `Midpoint M is (${point(m)}).`,
      `Average the two x-values and the two y-values separately to find M.`,
      `Travel ${numberForSpeech(portion)} of the way from A to reach P at (${point(exact)}). The split is ${split}.`,
      `The straight-line distances AP and PB are about ${ap} and ${pb}.`
    ];
  }

  function diagonalNarration() {
    const midpoint = tween(corners.b, state.d, .5);
    const spoken = p => p.map(numberForSpeech).join(Lab.lang === 'zh' ? '，' : ', ');
    const status = Lab.L(samePoint(midpoint, [0, 0]) ? copy.together : copy.apart).replace(/^★ /, '');
    return Lab.lang === 'zh' ? [
      `顶点 D（${spoken(state.d)}）。AC 的中点是原点，BD 的中点是（${spoken(midpoint)}）。`, status
    ] : [
      `Corner D is (${spoken(state.d)}). AC has midpoint at the origin. BD has midpoint (${spoken(midpoint)}).`, status
    ];
  }

  function splitLengths(delta, t) {
    const length = Math.hypot(...delta);
    return [t * length, (1 - t) * length];
  }

  function renderNumbers() {
    const route = currentRoute();
    const { a, b, p, exact, delta, m, t, portion, ratio } = route;
    text('coord-a', tuple(...a));
    text('coord-b', tuple(...b));
    text('coord-p', tuple(...exact));
    text('ratio-value', ratio);
    const phrase = { 4: copy.oneThird, 6: copy.halfway, 8: copy.twoThirds }[state.step];
    for (const range of ranges) {
      text(`${range.id}-value`, portion);
      range.value = state.step;
      range.setAttribute('aria-valuetext', phrase ? Lab.L(phrase) : `${numberForSpeech(portion)} ${Lab.lang === 'zh' ? '（从 A 出发）' : 'of the way from A'}`);
    }
    pressed('half', state.step === 6);
    pressed('third', state.step === 4);
    pressed('guides', state.guides);
    for (const id of ['vertical', 'crossing']) pressed(id, samePoint(a, routes[id].a) && samePoint(b, routes[id].b));
    describePin('pin-a', copy.endA, a);
    describePin('pin-b', copy.endB, b);
    describePin('pin-p', copy.meet, exact);
    ['x', 'y'].forEach((axis, i) => {
      strips[i]([a[i], b[i], m[i], p[i]]);
      text(`${axis}-change`, `${pretty(b[i])} − ${grouped(a[i])} = ${signed(delta[i])}`);
      text(`${axis}-average`, `(${pretty(a[i])} + ${grouped(b[i])})/2 = ${pretty(m[i])}`);
      text(`${axis}-project`, `${pretty(a[i])} + ${portion} × ${grouped(delta[i])} = ${exact[i]}`);
    });
    const [ap, pb] = splitLengths(delta, t);
    const measure = (label, n) => Number.isInteger(n) ? `${label} = ${n}` : `${label} ≈ ${n.toFixed(2)}`;
    text('length-check', `${measure('AP', ap)} · ${measure('PB', pb)}`);
    mapNarration(route).forEach((value, i) => {
      const ids = [['coord-a', 'coord-b'], ['x-change', 'y-change'], ['x-average', 'y-average'], [],
        ['coord-p', 'x-project', 'y-project', 'ratio-value', 'fraction-value', 'strip-fraction-value'], ['length-check']];
      ids[i].forEach(id => reading($(id), value));
    });
  }

  function renderDiagonals() {
    const ac = tween(corners.a, corners.c, .5);
    const bd = tween(corners.b, state.d, .5);
    text('coord-d', tuple(...state.d));
    text('mid-ac', tuple(...ac));
    text('mid-bd', tuple(...bd));
    text('diagonal-status', Lab.L(samePoint(ac, bd) ? copy.together : copy.apart));
    describePin('pin-d', copy.corner, state.d);
    const [points, status] = diagonalNarration();
    for (const id of ['coord-d', 'mid-ac', 'mid-bd']) reading($(id), points);
    reading($('diagonal-status'), status);
  }

  function surface(canvas, config) {
    const view = { canvas, ctx: canvas.getContext('2d'), ...config };
    view.project = ([x, y]) => [view.cx + x * view.unit, view.cy - y * view.unit];
    view.resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      view.w = rect.width;
      view.h = rect.height;
      view.dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(view.w * view.dpr);
      canvas.height = Math.round(view.h * view.dpr);
      view.cx = view.w / 2;
      view.cy = (view.h + view.top - 28) / 2;
      view.unit = Math.min((view.w - 58) / (view.x * 2), (view.h - view.top - 28) / (view.y * 2));
      view.ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
    };
    return view;
  }

  const park = surface($('park-map'), { x: 7, y: 5, top: 61 });
  const board = surface($('diagonal-map'), { x: 6, y: 5, top: 30 });
  const pathBoard = surface($('lake-path'), { x: 4, y: 4, top: 20 });
  const pathRise = $('path-rise');

  function line(ctx, a, b, color, width = 1, dash = []) {
    ctx.beginPath();
    ctx.moveTo(...a);
    ctx.lineTo(...b);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function circle(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function symbol(ctx, [x, y], shape, r, fill, outline = '#0a231e') {
    ctx.beginPath();
    if (shape === 'circle') ctx.arc(x, y, r, 0, Math.PI * 2);
    if (shape === 'square') ctx.roundRect(x - r, y - r, r * 2, r * 2, 2.5);
    if (shape === 'diamond') {
      ctx.moveTo(x, y - r);
      ctx.lineTo(x + r, y);
      ctx.lineTo(x, y + r);
      ctx.lineTo(x - r, y);
      ctx.closePath();
    }
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function lettering(ctx, value, x, y, align = 'center', color = shades.ink) {
    ctx.font = '800 14px Nunito, system-ui, sans-serif';
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 3.5;
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#102a26';
    ctx.strokeText(value, x, y);
    ctx.fillStyle = color;
    ctx.fillText(value, x, y);
  }

  function grid(view) {
    const { ctx, x, y, project } = view;
    for (let i = -x; i <= x; i++) {
      line(ctx, project([i, -y]), project([i, y]), i ? '#b2efd025' : '#c5f2dd8a', i ? 1 : 1.4);
      if (i % 2 === 0) {
        const [px, py] = project([i, -y]);
        lettering(ctx, pretty(i), px, py + 14);
      }
    }
    for (let i = -y; i <= y; i++) {
      line(ctx, project([-x, i]), project([x, i]), i ? '#b2efd025' : '#c5f2dd8a', i ? 1 : 1.4);
      if (i && i % 2 === 0) {
        const [px, py] = project([-x, i]);
        lettering(ctx, pretty(i), px - 9, py, 'right');
      }
    }
    const [right, centerY] = project([x, 0]);
    const [centerX, top] = project([0, y]);
    lettering(ctx, 'x', right + 13, centerY);
    lettering(ctx, 'y', centerX, top - 15);
  }

  const parkArtwork = document.createElement('canvas');
  const landscape = [
    'M-40 55 Q65 22 132 71 T294 82 Q369 65 387 111 T343 182 Q301 198 253 173 T130 189 Q51 212 -34 162Z',
    'M713 383 Q752 300 800 325 T931 331 L945 568 L595 581 Q615 507 655 482T713 383Z',
    'M40 437 Q135 304 247 359 T359 473 Q341 567 103 564 L-40 564Z'
  ].map(shape => new Path2D(shape));
  const paths = [
    'M-20 315 C163 218 253 388 429 296 S615 141 695 185 S810 322 925 254',
    'M176 -15 C233 46 397 20 450 107 S474 177 517 193 S575 284 542 369 Q505 453 562 560',
    'M-20 472 C118 483 198 538 314 477 S436 401 542 369'
  ].map(shape => new Path2D(shape));

  function paintPark() {
    const { w, h, dpr } = park;
    parkArtwork.width = Math.round(w * dpr);
    parkArtwork.height = Math.round(h * dpr);
    const ctx = parkArtwork.getContext('2d');
    ctx.setTransform(parkArtwork.width / 900, 0, 0, parkArtwork.height / 540, 0, 0);
    const meadow = ctx.createLinearGradient(0, 0, 900, 540);
    meadow.addColorStop(0, '#1e473c');
    meadow.addColorStop(.58, '#163b30');
    meadow.addColorStop(1, '#112d28');
    ctx.fillStyle = meadow;
    ctx.fillRect(0, 0, 900, 540);

    landscape.forEach((shape, i) => {
      ctx.fillStyle = i === 2 ? '#244c39' : '#12353c';
      ctx.strokeStyle = i === 2 ? '#355942' : '#4b6e62';
      ctx.lineWidth = 2;
      ctx.stroke(shape);
      ctx.fill(shape);
      if (i === 2) return;
      ctx.save();
      ctx.clip(shape);
      for (let j = 0; j < 42; j++) {
        const x = (j * 167) % 900;
        const y = (j * 117) % 228 + (i ? 320 : 0);
        line(ctx, [x, y], [x + 20 + (j % 4) * 6, y], '#91c6b442', 1.1);
      }
      ctx.restore();
    });

    ctx.lineCap = 'round';
    for (const shape of paths) {
      ctx.strokeStyle = '#a69465';
      ctx.lineWidth = 13;
      ctx.globalAlpha = .27;
      ctx.stroke(shape);
      ctx.strokeStyle = '#bec28a';
      ctx.lineWidth = 2;
      ctx.setLineDash([2, 6]);
      ctx.stroke(shape);
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;
    }

    const groves = [[45, 250], [160, 235], [330, 244], [740, 60], [808, 139], [666, 256], [394, 400], [138, 407], [247, 460], [517, 55], [603, 455]];
    groves.forEach(([x, y], group) => {
      for (let i = 0; i < 9; i++) {
        const angle = i * 2.4 + group;
        const radius = 11 * Math.sqrt(i);
        const tx = x + Math.cos(angle) * radius;
        const ty = y + Math.sin(angle) * radius;
        const size = 5 + (i + group) % 6;
        circle(ctx, tx + 2, ty + 5, size + 2, '#0b251ed0');
        circle(ctx, tx, ty, size, i % 2 ? '#3b634b' : '#305b45');
        circle(ctx, tx - 1.5, ty - 2, size * .54, i % 2 ? '#4b7557' : '#40694e');
      }
    });
    const vignette = ctx.createRadialGradient(450, 240, 125, 450, 270, 585);
    vignette.addColorStop(0, '#081f1b00');
    vignette.addColorStop(1, '#081f1b84');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, 900, 540);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    grid({ ...park, ctx });
  }

  function glow(ctx, [x, y], hue, radius, opacity = 1) {
    const bloom = ctx.createRadialGradient(x, y, 0, x, y, radius);
    bloom.addColorStop(0, hue + 'dc');
    bloom.addColorStop(.25, hue + '6b');
    bloom.addColorStop(1, hue + '00');
    ctx.globalAlpha = opacity;
    circle(ctx, x, y, radius, bloom);
    ctx.globalAlpha = 1;
  }

  function labelPins(view, items) {
    const marked = [];
    items.forEach(({ point, name }) => {
      const offsets = [[0, -19], [0, 20], [19, 0], [-19, 0], [18, -18], [-18, 18]];
      const flags = offsets.map(([dx, dy]) => [point[0] + dx, point[1] + dy]);
      const penalty = ([x, y]) => marked.filter(([mx, my]) => Math.hypot(x - mx, y - my) < 16).length * 3 +
        items.filter(({ point: [px, py] }) => Math.hypot(x - px, y - py) < 14).length +
        (x < 10 || x > view.w - 10 || y < 12 || y > view.h - 12 ? 10 : 0);
      flags.sort((a, b) => penalty(a) - penalty(b));
      lettering(view.ctx, name, ...flags[0]);
      marked.push(flags[0]);
    });
  }

  function pathReport(rise) {
    const total = 8 + rise;
    if (!rise) return pair('The path is straight. The two halfway points meet at 4 units.', '步道是直的。走 4 格就到了中点，M 和 P 重合。');
    return pair(`The path is 8 + ${rise} = ${total} units long. Square P is ${total / 2} units from A along the path.`,
      `步道全长 8 + ${rise} = ${total} 格。从 A 沿步道走 ${total / 2} 格，就到达方块 P。`);
  }

  function drawPath() {
    const { ctx, w, h, project, unit } = pathBoard;
    if (!w) return;
    const rise = Number(pathRise.value);
    const [a, bend, b] = [[-4, -3], [4, -3], [4, rise - 3]].map(project);
    const m = tween(a, b, .5);
    const p = project([rise / 2, -3]);
    ctx.fillStyle = '#102e2b';
    ctx.fillRect(0, 0, w, h);
    if (rise) {
      const center = project([.6, rise * .37 - 3]);
      ctx.beginPath();
      ctx.ellipse(...center, 2.85 * unit, rise * .28 * unit, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#21434d';
      ctx.fill();
      ctx.strokeStyle = '#48706c';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.lineCap = 'round';
    line(ctx, a, bend, shades.a, 3);
    line(ctx, bend, b, shades.a, 3);
    line(ctx, a, b, shades.p, 2, [5, 6]);
    for (const end of [a, b]) symbol(ctx, end, 'circle', 5, shades.ink);
    symbol(ctx, m, 'diamond', 7, shades.p);
    if (rise) symbol(ctx, p, 'square', 6, shades.a);
    const labels = [{ point: a, name: 'A' }, { point: b, name: 'B' }, { point: m, name: rise ? 'M' : 'M = P' }];
    if (rise) labels.push({ point: p, name: 'P' });
    labelPins(pathBoard, labels);
  }

  function renderPath() {
    const rise = Number(pathRise.value);
    const message = Lab.L(pathReport(rise));
    const count = Lab.L(pair(`${rise} units`, `${rise} 格`));
    text('path-rise-value', rise);
    text('path-result', message);
    pathRise.setAttribute('aria-valuetext', `${count}${Lab.lang === 'zh' ? '。' : '. '}${message}`);
    reading($('path-rise-value'), count);
    reading($('path-result'), message);
    drawPath();
  }

  function positionPin(id, [x, y]) {
    const button = $(id);
    button.style.left = `${x}px`;
    button.style.top = `${y}px`;
  }

  function tickMark(ctx, point, a, b) {
    const [dx, dy] = difference(a, b);
    const size = Math.hypot(dx, dy);
    const offset = [(-dy / size) * 6, (dx / size) * 6];
    line(ctx, [point[0] - offset[0], point[1] - offset[1]], [point[0] + offset[0], point[1] + offset[1]], '#fff1b3', 2.2);
  }

  function drawGuides(view, route) {
    const { ctx, project } = view;
    const { a, b, delta } = route;
    const elbow = [b[0], a[1]];
    line(ctx, project(a), project(elbow), shades.a, 2, [3, 5]);
    line(ctx, project(elbow), project(b), shades.b, 2, [3, 5]);
    const [ex, ey] = project(elbow);
    if (delta[0]) {
      const [mx] = project(tween(a, elbow, .5));
      lettering(ctx, `Δx ${signed(delta[0])}`, mx, ey + (a[1] <= b[1] ? 12 : -12), 'center', shades.a);
    }
    if (delta[1]) {
      const [, my] = project(tween(elbow, b, .5));
      const left = ex > view.w - 74;
      lettering(ctx, `Δy ${signed(delta[1])}`, ex + (left ? -10 : 10), my, left ? 'right' : 'left', shades.b);
    }
  }

  let phase = motion.matches ? null : 280;
  function drawPark() {
    const { ctx, w, h, project } = park;
    if (!w) return;
    ctx.drawImage(parkArtwork, 0, 0, w, h);
    const route = currentRoute();
    const a = project(route.a), b = project(route.b), p = project(route.p);
    ctx.lineCap = 'round';
    if (state.guides) drawGuides(park, route);
    line(ctx, a, b, '#071d27a8', 9);
    line(ctx, a, p, '#95eacb9c', 3.5);
    line(ctx, p, b, '#ffbbaca8', 3.5, [7, 7]);
    if (state.step === 6 && Math.hypot(...difference(a, b)) >= 68) {
      tickMark(ctx, tween(a, p, .5), a, b);
      tickMark(ctx, tween(p, b, .5), a, b);
    }
    glow(ctx, p, '#ffd36e', 37, .58);
    if (phase !== null) {
      const travel = clamp(phase / 3100, 0, 1);
      const opacity = 1 - ease(clamp((phase - 3380) / 340, 0, 1));
      for (const [start, color] of [[a, '#7fffe0'], [b, '#ffab91']]) {
        ctx.globalAlpha = opacity;
        for (let i = 7; i >= 1; i--) {
          const tail = tween(start, p, Math.max(0, travel - .017 * i));
          circle(ctx, ...tail, 1 + (7 - i) * .3, color + '65');
        }
        ctx.globalAlpha = 1;
        const head = tween(start, p, travel);
        glow(ctx, head, color, 27, opacity);
        if (travel < 1) circle(ctx, ...head, 4, `rgba(255,247,219,${opacity})`);
      }
      if (phase >= 2990 && phase < 4200) {
        const bloom = (phase - 2990) / 1210;
        ctx.strokeStyle = `rgba(255,225,153,${(1 - bloom) * .75})`;
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(...p, 11 + 42 * ease(bloom), 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    symbol(ctx, a, 'circle', 6.8, shades.a);
    symbol(ctx, b, 'square', 6.8, shades.b);
    symbol(ctx, p, 'diamond', 8.5, shades.p);
    const labels = [];
    for (const [i, [point, name, shape, color]] of [[a, 'A', 'circle', shades.a], [b, 'B', 'square', shades.b], [p, 'P', 'diamond', shades.p]].entries()) {
      const handle = park.handles[i];
      if (Math.hypot(...difference(point, handle)) > 1) {
        line(ctx, point, handle, '#e5f4d3c9', 1.2, [2, 4]);
        symbol(ctx, handle, shape, 8, color);
      }
      labels.push({ point: handle, name });
    }
    labelPins(park, labels);
  }

  const handleOffsets = [[0, 0]];
  for (const radius of [30, 46, 64, 84, 108]) {
    for (let i = 0; i < 16; i++) {
      const angle = i * Math.PI / 8;
      handleOffsets.push([radius * Math.cos(angle), radius * Math.sin(angle)]);
    }
  }

  function positionPark() {
    if (!park.w) return;
    const { a, b, p } = currentRoute();
    const anchors = [a, b, p].map(park.project);
    const handles = [];
    // Keep each 44 px control clear. Leaders tie displaced handles back to the exact grid points.
    anchors.forEach(([x, y], i) => {
      const candidates = handleOffsets.map(([dx, dy]) => [clamp(x + dx, 22, park.w - 22), clamp(y + dy, 71, park.h - 22)]);
      const handle = candidates.find(([hx, hy]) => handles.every(([px, py]) => Math.hypot(hx - px, hy - py) >= 46)) ?? candidates[0];
      handles.push(handle);
      positionPin(`pin-${'abp'[i]}`, handle);
    });
    park.handles = handles;
  }

  let diagonalStart = null;
  let diagonalEntered = false;
  function drawDiagonals(now = performance.now()) {
    const { ctx, w, h, project } = board;
    if (!w) return;
    const backdrop = ctx.createLinearGradient(0, 0, w, h);
    backdrop.addColorStop(0, '#204338');
    backdrop.addColorStop(1, '#102a28');
    ctx.fillStyle = backdrop;
    ctx.fillRect(0, 0, w, h);
    grid(board);
    const [a, b, c, d] = [corners.a, corners.b, corners.c, state.d].map(project);
    const ac = tween(a, c, .5), bd = tween(b, d, .5);
    ctx.beginPath();
    ctx.moveTo(...a);
    [b, c, d].forEach(point => ctx.lineTo(...point));
    ctx.closePath();
    ctx.fillStyle = '#98e9c820';
    ctx.fill();
    ctx.strokeStyle = '#9bc2a9';
    ctx.lineWidth = 2;
    ctx.stroke();
    line(ctx, a, c, shades.a, 2.6);
    line(ctx, b, d, shades.b, 2.6, [7, 6]);
    if (diagonalStart !== null) {
      const progress = ease(clamp((now - diagonalStart) / 1100, 0, 1));
      for (const [start, middle, color] of [[a, ac, shades.a], [c, ac, shades.a], [b, bd, shades.b], [d, bd, shades.b]]) {
        glow(ctx, tween(start, middle, progress), color, 23);
      }
    }
    if (samePoint(ac, bd)) glow(ctx, ac, shades.p, 35);
    symbol(ctx, ac, 'circle', 9, shades.a);
    symbol(ctx, bd, 'diamond', 6.6, shades.p);
    [a, b, c].forEach(point => symbol(ctx, point, 'circle', 4.5, '#c8e9d8'));
    symbol(ctx, d, 'square', 7, shades.b);
    labelPins(board, [a, b, c, d].map((point, i) => ({ point, name: 'ABCD'[i] })));
  }

  let parkVisible = false;
  let frame = 0;
  let lastFrame = null;
  function requestFrame() {
    if (!frame && ((state.playing && parkVisible) || diagonalStart !== null)) frame = requestAnimationFrame(animate);
  }

  function animate(now) {
    frame = 0;
    if (state.playing && parkVisible) {
      if (lastFrame !== null) phase = (phase + Math.min(50, now - lastFrame)) % 4380;
      lastFrame = now;
      drawPark();
    } else {
      lastFrame = null;
    }
    if (diagonalStart !== null) {
      if (now - diagonalStart >= 1100) diagonalStart = null;
      drawDiagonals(now);
    }
    requestFrame();
  }

  function updateRoute() {
    renderNumbers();
    positionPark();
    drawPark();
  }

  function updateCorner() {
    renderDiagonals();
    if (board.w) positionPin('pin-d', board.project(state.d));
    drawDiagonals();
  }

  function setStep(step) {
    const next = clamp(Math.round(step), 0, 12);
    if (next === state.step) return;
    state.step = next;
    updateRoute();
  }

  function setEndpoint(name, point) {
    const other = state[name === 'a' ? 'b' : 'a'];
    const next = [clamp(Math.round(point[0]), -7, 7), clamp(Math.round(point[1]), -5, 5)];
    if (samePoint(next, other) || samePoint(next, state[name])) return;
    state[name] = next;
    updateRoute();
  }

  function setCorner(point) {
    const next = [clamp(Math.round(point[0]), -5, -1), clamp(Math.round(point[1]), 1, 5)];
    if (samePoint(next, state.d)) return;
    state.d = next;
    updateCorner();
  }

  function bindPin(id, onMove, onKey) {
    const button = $(id);
    let drag = null;
    button.addEventListener('pointerdown', event => {
      if (event.button !== 0 || drag) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, move: onMove() };
      button.focus({ preventScroll: true });
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('pointermove', event => {
      if (drag?.id === event.pointerId) drag.move(event.clientX - drag.x, event.clientY - drag.y);
    });
    button.addEventListener('lostpointercapture', () => { drag = null; });
    button.addEventListener('click', () => text('map-status', button.getAttribute('aria-label')));
    button.addEventListener('keydown', event => {
      const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[event.key];
      if (!move || event.altKey || event.ctrlKey || event.metaKey) return;
      event.preventDefault();
      onKey(...move);
      text('map-status', button.getAttribute('aria-label'));
    });
  }

  function dragPoint(view, origin, update) {
    return (x, y) => update([origin[0] + x / view.unit, origin[1] - y / view.unit]);
  }

  ['a', 'b'].forEach(name => bindPin(`pin-${name}`,
    () => dragPoint(park, state[name], point => setEndpoint(name, point)),
    (dx, dy) => {
      const [x, y] = state[name];
      const next = [x + dx, y + dy];
      const other = state[name === 'a' ? 'b' : 'a'];
      setEndpoint(name, samePoint(next, other) ? [x + 2 * dx, y + 2 * dy] : next);
    }
  ));
  bindPin('pin-p', () => {
    const first = state.step;
    const [dx, dy] = difference(park.project(state.a), park.project(state.b));
    return (x, y) => setStep(first + 12 * (x * dx + y * dy) / (dx * dx + dy * dy));
  }, (dx, dy) => setStep(state.step + (dx || dy)));
  bindPin('pin-d', () => dragPoint(board, state.d, setCorner), (dx, dy) => setCorner([state.d[0] + dx, state.d[1] + dy]));

  ranges.forEach(range => range.addEventListener('input', () => setStep(+range.value)));
  pathRise.addEventListener('input', renderPath);
  $('half').addEventListener('click', () => setStep(6));
  $('third').addEventListener('click', () => setStep(4));
  $('swap').addEventListener('click', () => {
    [state.a, state.b] = [state.b, state.a];
    updateRoute();
  });
  $('guides').addEventListener('click', () => {
    state.guides = !state.guides;
    updateRoute();
  });
  Object.entries(routes).forEach(([id, route]) => $(id).addEventListener('click', () => {
    Object.assign(state, route, { step: 6 });
    if (phase !== null) phase = 280;
    updateRoute();
  }));
  $('align').addEventListener('click', () => setCorner(alignedCorner));
  $('unalign').addEventListener('click', () => setCorner(looseCorner));
  const fullMapNarration = () => mapNarration(currentRoute()).join(' ');
  const fullDiagonalNarration = () => diagonalNarration().join(' ');
  $('read-map').addEventListener('click', () => Lab.speak(fullMapNarration()));
  $('read-diagonals').addEventListener('click', () => Lab.speak(fullDiagonalNarration()));

  function paintMotionButton() {
    text('motion', Lab.L(state.playing ? copy.pause : copy.play));
  }

  $('motion').addEventListener('click', () => {
    state.playing = !state.playing;
    if (state.playing && phase === null) phase = 280;
    lastFrame = null;
    paintMotionButton();
    drawPark();
    requestFrame();
  });
  motion.addEventListener('change', event => {
    state.playing = !event.matches;
    phase = event.matches ? null : 280;
    if (event.matches) diagonalStart = null;
    lastFrame = null;
    paintMotionButton();
    drawPark();
    drawDiagonals();
    requestFrame();
  });

  new ResizeObserver(() => {
    park.resize();
    paintPark();
    positionPark();
    drawPark();
  }).observe($('park-stage'));
  new ResizeObserver(() => {
    board.resize();
    positionPin('pin-d', board.project(state.d));
    drawDiagonals();
  }).observe($('diagonal-stage'));
  new ResizeObserver(() => {
    pathBoard.resize();
    drawPath();
  }).observe($('lake-path'));
  const visibility = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.target === $('park-stage')) {
        parkVisible = entry.isIntersecting;
        if (!parkVisible) lastFrame = null;
      } else if (entry.isIntersecting && !diagonalEntered) {
        diagonalEntered = true;
        if (!motion.matches) diagonalStart = performance.now();
      }
    });
    requestFrame();
  }, { threshold: .2 });
  visibility.observe($('park-stage'));
  visibility.observe($('diagonal-stage'));

  const neutral = value => pair(value, value);
  const quiz = [
    {
      q: pair('From (4, 3) to (−5, −3), what are the signed changes (Δx, Δy)?', '从 (4, 3) 到 (−5, −3)，变化量 (Δx, Δy) 是多少？'),
      options: ['(−9, −6)', '(9, 6)', '(−1, 0)', '(−6, −9)'].map(neutral), answer: 0,
      explain: pair('Subtract the starting values from the ending values. Moving left and down makes both changes negative.', '用终点坐标减起点坐标。向左、向下移动，两个变化量都是负数。')
    },
    {
      q: pair('Find the midpoint of the vertical segment from (2, −4) to (2, 4).', '竖直线段的两端是 (2, −4) 和 (2, 4)。中点在哪里？'),
      options: ['(2, 0)', '(0, 2)', '(2, 4)', '(0, 0)'].map(neutral), answer: 0,
      explain: pair('Both x-values are 2, so their average stays 2. The opposite y-values average to 0.', '两个横坐标都是 2，平均数仍为 2。两个纵坐标互为相反数，平均数是 0。')
    },
    {
      q: pair('Find the midpoint of A(−5, −3) and B(4, 3).', '求 A(−5, −3) 和 B(4, 3) 所在线段的中点。'),
      options: ['(−0.5, 0)', '(0.5, 0)', '(−1, 0)', '(4.5, 3)'].map(neutral), answer: 0,
      explain: pair('The x-values add to −1, so their average is −0.5. The y-values add to 0.', '横坐标之和是 −1，平均数是 −0.5。纵坐标之和是 0，平均数也是 0。')
    },
    {
      q: pair('Which statement verifies that M is the midpoint of AB?', '下列哪项能确定 M 是线段 AB 的中点？'),
      options: [pair('M lies on segment AB and AM = MB.', 'M 在线段 AB 上，且 AM = MB。'), pair('M has two positive coordinates.', 'M 的两个坐标都是正数。'), pair('M lies anywhere on segment AB.', 'M 在线段 AB 上。'), pair('Triangle AMB has two equal sides.', '三角形 AMB 有两条边相等。')], answer: 0,
      explain: pair('The point must be on the segment and the two lengths must match. Equal distances alone can describe points off the segment.', '点要在线段上，而且两段长度要相等。线段外也有到两个端点距离相等的点。')
    },
    {
      q: pair('P divides AB so that AP ∶ PB = 2 ∶ 3. What fraction of AB is AP?', 'P 把 AB 分成两段，AP∶PB = 2∶3。AP 占 AB 的几分之几？'),
      options: ['2/5', '2/3', '3/5', '1/2'].map(neutral), answer: 0,
      explain: pair('The whole has 2 + 3 = 5 equal parts. AP covers 2 of those 5 parts.', '全程有 2 + 3 = 5 个等份。AP 占其中 2 份。')
    },
    {
      q: pair('Start at A(4, 3) and go one-third of the way to B(−5, −3). Where is P?', '从 A(4, 3) 向 B(−5, −3) 走全程的三分之一。P 在哪里？'),
      options: ['(1, 1)', '(−2, −1)', '(−3, −2)', '(3, 2)'].map(neutral), answer: 0,
      explain: pair('One-third of the changes (−9, −6) is (−3, −2). Add those changes to (4, 3).', '变化量 (−9, −6) 的三分之一是 (−3, −2)。把它加到起点 (4, 3) 上。')
    },
    {
      q: pair('P is one-third of the way from A to B. Swap the endpoints. Which fraction keeps P in place?', 'P 在从 A 到 B 的三分之一处。交换 A 和 B 后，怎样调整所走的比例，才能到达原来的 P？'),
      options: ['2/3', '1/3', '1/2', '1/6'].map(neutral), answer: 0,
      explain: pair('From the other end, the same point is 1 − 1/3 = 2/3 of the way along the segment.', '从另一端出发，要走全程的 1 − 1/3 = 2/3，才会到达同一个点。')
    },
    {
      q: pair('AC and BD are the diagonals of a quadrilateral. Which midpoint result proves it is a parallelogram?', 'AC 和 BD 是一个四边形的对角线。哪组中点坐标能证明它是平行四边形？'),
      options: [pair('AC at (0, 1), BD at (0, 1)', 'AC 在 (0, 1)，BD 在 (0, 1)'), pair('AC at (0, 1), BD at (0, 2)', 'AC 在 (0, 1)，BD 在 (0, 2)'), pair('AC at (1, 0), BD at (0, 1)', 'AC 在 (1, 0)，BD 在 (0, 1)'), pair('AC at (1, 0), BD at (−1, 0)', 'AC 在 (1, 0)，BD 在 (−1, 0)')], answer: 0,
      explain: pair('The same midpoint means each diagonal cuts the other in half. That is enough to establish a parallelogram.', '两个中点相同，说明两条对角线互相平分。据此可判定它是平行四边形。')
    }
  ];

  const formulaBlocks = [...document.querySelectorAll('[data-math-reading]')];
  const images = [...document.querySelectorAll('img[data-alt-zh]')].map(el => ({ el, copy: pair(el.alt, el.dataset.altZh) }));
  Lab.readAll(() => [fullMapNarration(), fullDiagonalNarration(), ...mapNarration(currentRoute()), ...diagonalNarration()].map(value => [value, Lab.lang]));

  if (window.Lab && Lab.collectAll && Lab.registerPool) {
    const plain = markup => {
      const template = document.createElement('template');
      template.innerHTML = markup;
      return template.content.textContent.trim();
    };
    const staticText = [...document.querySelectorAll('.mid-lesson [data-zh], .mid-lesson [data-zh-html]')].map(el => {
      if (el.dataset.zh !== undefined) return pair(el.dataset.en ?? el.textContent.trim(), el.dataset.zh);
      return pair(plain(el.dataset.enHtml ?? el.innerHTML), plain(el.dataset.zhHtml));
    });
    const { right, wrong, nextQ, again } = Lab.UI;
    const quizText = quiz.flatMap(({ q, options, answer, explain }) => [q, ...options, explain,
      pair(wrong.en + options[answer].en, wrong.zh + options[answer].zh)]);
    const quizProgress = Array.from({ length: quiz.length }, (_, i) =>
      pair(...['en', 'zh'].map(lang => Lab.UI.q[lang].replace('{t}', quiz.length).replace('{n}', i + 1))));
    const quizScores = Array.from({ length: quiz.length + 1 }, (_, score) =>
      pair(...['en', 'zh'].map(lang => Lab.UI.done[lang].replace('{t}', quiz.length).replace('{s}', score))));
    const pathTexts = Array.from({ length: Number(pathRise.max) + 1 }, (_, rise) => pathReport(rise));
    Lab.registerPool([...Object.values(copy), ...staticText, ...quizText, ...quizProgress, ...quizScores, ...pathTexts, right, nextQ, again,
      ...images.map(img => img.copy)].flatMap(({ en, zh }) => [[en, 'en'], [zh, 'zh']]));
    Lab.registerPool(() => quiz.flatMap(({ options, answer }) => [
      ...options.map(option => [mathForSpeech(Lab.L(option)), Lab.lang]),
      [mathForSpeech(Lab.L(wrong) + Lab.L(options[answer])), Lab.lang]
    ]));
  }

  Lab.ready(() => {
    // Upcoming catalog entries are excluded from the shared breadcrumb lookup.
    const catalogEntry = Lab.subject?.soon?.find(topic => topic.id === document.body.dataset.topic);
    const crumb = document.querySelector('.lab-nav .crumb');
    if (!Lab.topic && catalogEntry && crumb) {
      const trail = document.createElement('span');
      trail.className = 't';
      const name = document.createElement('span');
      name.dataset.en = catalogEntry.en;
      name.dataset.zh = catalogEntry.zh;
      name.textContent = Lab.L(catalogEntry);
      trail.append('/ ', name);
      crumb.append(trail);
      Lab.onLang(() => { document.title = `${Lab.L(catalogEntry)} · ${Lab.L(pair('Genius Classroom', '天才课堂'))}`; });
    }
    const quizHost = $('quiz');
    Lab.quiz(quizHost, quiz, { count: quiz.length });
    const quizQuestion = quizHost.querySelector('.qtext');
    const feedback = quizHost.querySelector('.feedback');
    const next = quizHost.querySelector('.qnext');
    quizQuestion.tabIndex = -1;
    feedback.setAttribute('role', 'status');
    function readQuizOptions() {
      quizHost.querySelectorAll('.opts button').forEach(el => reading(el, mathForSpeech(el.textContent)));
      const message = feedback.textContent;
      if (message) reading(feedback, mathForSpeech(message));
      else feedback.removeAttribute('data-read-para');
    }
    quizHost.addEventListener('click', event => {
      if (event.target === next) quizQuestion.focus();
      if (event.target.closest('.opt') && event.detail === 0) next.focus({ preventScroll: true });
      readQuizOptions();
    });
    Lab.onLang(() => {
      renderNumbers();
      renderDiagonals();
      renderPath();
      paintMotionButton();
      text('map-status', '');
      images.forEach(img => { img.el.alt = Lab.L(img.copy); });
      formulaBlocks.forEach(el => reading(el, Lab.L(copy[el.dataset.mathReading])));
      readQuizOptions();
      const nav = document.querySelector('.lab-nav');
      for (const [selector, title] of [['.lab-voice', pair('Read-aloud voice', '朗读声音')], ['.lab-theme', Lab.UI.theme]]) {
        const el = nav.querySelector(selector);
        el.title = Lab.L(title);
        el.setAttribute('aria-label', el.title);
      }
      document.querySelector('.lab-vpanel')?.remove();
    });
  });
})();
