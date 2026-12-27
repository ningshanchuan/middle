(() => {
  'use strict';

  const $ = id => document.getElementById(id);
  const readings = [];
  const pair = (en, zh) => { const words = { en, zh }; readings.push(words); return words; };
  const live = (en, zh) => ({ en, zh });   // numbers that change: browser voice only
  const L = words => Lab.L(words);
  const put = (el, words) => {
    const node = typeof el === 'string' ? $(el) : el, text = words ? L(words) : '';
    if (node.dataset.shown !== text) { node.dataset.shown = text; node.textContent = text; }
  };
  const same = text => live(text, text);
  const make = (tag, className) => { const el = document.createElement(tag); if (className) el.className = className; return el; };
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (x, lo, hi) => Math.max(lo, Math.min(hi, x));
  const TAU = 2 * Math.PI;

  // The horn from x = 1 to x = length: exact formulas from calculus
  const volume = length => Math.PI * (1 - 1 / length);
  const surface = length => Math.PI * (Math.asinh(length ** 2) - Math.sqrt(1 + length ** -4) - Math.asinh(1) + Math.SQRT2);

  // ---------- Pictures and animations ----------
  // A picture is redrawn when its size or language changes. It plays only while it can be seen.
  const pictures = [];
  function picture(id, draw, sharp = 1) {
    const canvas = $(id), g = canvas.getContext('2d');
    const item = { canvas, visible: false, draw() {
      const w = canvas.clientWidth, h = canvas.clientHeight, dense = Math.max(sharp, Math.min(2, devicePixelRatio || 1));
      if (!w || !h) return;
      const wide = Math.round(w * dense), high = Math.round(h * dense);
      if (canvas.width !== wide || canvas.height !== high) { canvas.width = wide; canvas.height = high; }
      g.setTransform(dense, 0, 0, dense, 0, 0);
      g.clearRect(0, 0, w, h);
      draw(g, w, h, dense);
    } };
    new ResizeObserver(item.draw).observe(canvas);
    new IntersectionObserver(([entry]) => { item.visible = entry.isIntersecting; }).observe(canvas);
    pictures.push(item);
    return item;
  }
  const PLAY = pair('▶ Play', '▶ 播放'), PAUSE = pair('Ⅱ Pause', 'Ⅱ 暂停');
  const players = [];
  function player(button, view, step) {
    const item = { running: !calm.matches, view, step, label: () => put(button, item.running ? PAUSE : PLAY),
      stop() { item.running = false; item.label(); } };
    $(button).onclick = () => { item.running = !item.running; item.label(); };
    players.push(item);
    return item;
  }
  let last = 0;
  function tick(now) {
    const dt = Math.min(60, now - last);
    last = now;
    for (const item of players) if (item.running && item.view.visible) item.step(dt);
    requestAnimationFrame(tick);
  }

  // ---------- The horn, seen a little from the front ----------
  const BRASS = [[0, '#5d3a10'], [.1, '#a8701f'], [.24, '#ffe7a8'], [.34, '#f0bd58'], [.6, '#b77a24'], [.82, '#6d430f'], [.94, '#8d5b1c'], [1, '#4a2d0b']];
  const TILT = .42;   // how round the mouth looks
  // Rings are painted from the thin end to the mouth, so nearer rings cover farther ones.
  function paintHorn(g, { left, middle, unit, to, radius = x => 1 / x, stops }) {
    const across = unit * Math.cos(Math.asin(TILT)), place = x => left + (x - 1) * across;
    const right = place(to), step = 1.2;
    for (let sx = right; sx > left - step; sx -= step) {
      const x = 1 + (Math.max(left, sx) - left) / across, r = radius(x) * unit;
      if (r < .2) continue;
      g.save();
      g.translate(place(x), middle);
      g.scale(r * TILT, r);
      g.fillStyle = stops(x);
      g.beginPath(); g.arc(0, 0, 1, 0, TAU); g.fill();
      g.restore();
    }
    return place;
  }
  function brass(g, colors = BRASS) {
    const gradient = g.createLinearGradient(0, -1, 0, 1);
    for (const [at, color] of colors) gradient.addColorStop(at, color);
    return gradient;
  }
  function mouth(g, x, y, r) {
    g.save();
    g.translate(x, y); g.scale(TILT, 1);
    const inside = g.createRadialGradient(r * .5, r * .1, r * .04, 0, 0, r);
    inside.addColorStop(0, '#120a03'); inside.addColorStop(.45, '#3a220a'); inside.addColorStop(.85, '#8a5a1d'); inside.addColorStop(1, '#c8903a');
    g.fillStyle = inside;
    g.beginPath(); g.arc(0, 0, r, 0, TAU); g.fill();
    g.restore();
    g.lineWidth = Math.max(2, r * .045); g.strokeStyle = '#ffe3a1';
    g.beginPath(); g.ellipse(x, y, r * TILT, r, 0, 0, TAU); g.stroke();
  }

  // ---------- The horn in 3D ----------
  // turned: { yaw, pitch }; the point x = center on the axis is in the middle of the picture; far: how far away the viewer stands
  function camera(w, h, { yaw, pitch }, { unit, center, far, left = w / 2, top = h / 2 }) {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const project = (x, y, z) => {
      const a = x - center, across = a * cy + z * sy, away = -a * sy + z * cy;
      const up = y * cp - away * sp, near = y * sp + away * cp, k = unit * far / (far - near);
      return [left + across * k, top - up * k, near];
    };
    return { project };
  }
  function trace(g, project, points, color, width) {
    g.strokeStyle = color; g.lineWidth = width; g.lineJoin = g.lineCap = 'round';
    g.beginPath(); points.forEach((p, i) => { const [sx, sy] = project(...p); if (i) g.lineTo(sx, sy); else g.moveTo(sx, sy); }); g.stroke();
  }
  // The wall as a net of small triangles with smooth shading. Every pixel keeps the nearest point (depth), so nothing has to be sorted.
  // along: the places on the axis, angle: how far the curve has been turned
  const sheet = make('canvas'), ink = sheet.getContext('2d', { willReadFrequently: true });
  // tints: one color for each stretch between two places on the axis
  const GOLD = [236, 176, 78];
  function wall(g, { project }, along, angle, around, tints = along.map(() => GOLD)) {
    const parts = Math.ceil(around * angle / TAU), rows = parts + 1, n = along.length; if (!parts) return;
    const dense = g.getTransform().a, wide = g.canvas.width, high = g.canvas.height, X = [], Y = [], Z = [], front = [], back = [];
    const light = [-.45, .75, .5];
    let x0 = wide, x1 = 0, y0 = high, y1 = 0;
    for (let j = 0; j < rows; j++) {
      const a = Math.min(angle, j * TAU / around), ca = Math.cos(a), sa = Math.sin(a);
      for (const x of along) {
        const r = 1 / x, slope = r * r, [sx, sy, near] = project(x, r * ca, r * sa), px = sx * dense, py = sy * dense;
        const lit = (slope * light[0] + ca * light[1] + sa * light[2]) / Math.hypot(1, slope);
        X.push(px); Y.push(py); Z.push(near); front.push(Math.max(0, lit)); back.push(Math.max(0, -lit));
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
    }
    x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(wide, Math.ceil(x1) + 1); y1 = Math.min(high, Math.ceil(y1) + 1);
    const W = x1 - x0, H = y1 - y0; if (W < 1 || H < 1) return;
    const picture = ink.createImageData(W, H), pixels = new Uint32Array(picture.data.buffer), depth = new Float32Array(W * H).fill(-1e9);
    const palettes = new Map([...new Set(tints)].map(tint => [tint, [0, 1].map(inner => Uint32Array.from({ length: 256 }, (_, i) => {
      const shine = i / 255, glow = inner ? .16 + .34 * shine : .3 + .7 * shine, spark = inner ? 0 : 90 * shine ** 8;
      const [red, green, blue] = tint.map(v => Math.min(255, Math.round(v * glow + spark)));
      return (255 << 24 | blue << 16 | green << 8 | red) >>> 0;
    }))]));
    const triangle = (i, j, k, lit, colors) => {
      const ax = X[i] - x0, ay = Y[i] - y0, bx = X[j] - x0, by = Y[j] - y0, cx = X[k] - x0, cy = Y[k] - y0, area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (Math.abs(area) < 1e-6) return;
      const l = Math.max(0, Math.floor(Math.min(ax, bx, cx))), r = Math.min(W - 1, Math.ceil(Math.max(ax, bx, cx))), t = Math.max(0, Math.floor(Math.min(ay, by, cy))), u = Math.min(H - 1, Math.ceil(Math.max(ay, by, cy)));
      const pj = (cy - ay) / area, qj = -(cx - ax) / area, pk = -(by - ay) / area, qk = (bx - ax) / area;
      for (let y = t; y <= u; y++) {
        let vj = (l + .5 - ax) * pj + (y + .5 - ay) * qj, vk = (l + .5 - ax) * pk + (y + .5 - ay) * qk;
        for (let x = l, at = y * W + l; x <= r; x++, at++, vj += pj, vk += pk) {
          if (vj < -1e-4 || vk < -1e-4 || vj + vk > 1.0001) continue;
          const vi = 1 - vj - vk, z = vi * Z[i] + vj * Z[j] + vk * Z[k]; if (z <= depth[at]) continue;
          depth[at] = z; pixels[at] = colors[Math.max(0, Math.min(255, (vi * lit[i] + vj * lit[j] + vk * lit[k]) * 255 | 0))];
        }
      }
    };
    for (let j = 0; j < parts; j++) for (let i = 0; i < n - 1; i++) {
      const a = j * n + i, b = a + 1, e = a + n, f = e + 1;
      const seen = (X[f] - X[a]) * (Y[e] - Y[b]) - (X[e] - X[b]) * (Y[f] - Y[a]) > 0, lit = seen ? front : back, colors = palettes.get(tints[i])[seen ? 0 : 1];   // outside or inside
      triangle(a, b, f, lit, colors); triangle(a, f, e, lit, colors);
    }
    if (sheet.width !== W || sheet.height !== H) { sheet.width = W; sheet.height = H; }
    ink.putImageData(picture, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(sheet, x0, y0); g.restore();
  }
  const stops = (to, count) => Array.from({ length: count + 1 }, (_, i) => to ** (i / count));   // closer together near the mouth
  const curveAt = (along, turn) => along.map(x => [x, Math.cos(turn) / x, Math.sin(turn) / x]);
  // The horn from x = 1 to x = to (and more points, if there are any) fills a box around the middle [cx, cy] from every side.
  function fitted(w, h, turned, to, more, { cx, cy, wide, tall, most }) {
    const lens = { unit: 1, center: (1 + to) / 2, far: 2 * to, left: 0, top: 0 }, plain = camera(w, h, turned, lens).project;
    const edge = [...more, ...[1, to].flatMap(x => Array.from({ length: 24 }, (_, i) => [x, Math.cos(i * TAU / 24) / x, Math.sin(i * TAU / 24) / x]))].map(point => plain(...point));
    const across = edge.map(q => q[0]), up = edge.map(q => q[1]), [x0, x1, y0, y1] = [Math.min(...across), Math.max(...across), Math.min(...up), Math.max(...up)];
    const unit = Math.min(wide / (x1 - x0), tall / (y1 - y0), most);
    return { ...camera(w, h, turned, { ...lens, unit, left: cx - unit * (x0 + x1) / 2, top: cy - unit * (y0 + y1) / 2 }), unit };
  }
  function draggable(canvas, view, render) {
    let from = null;
    const turn = (dx, dy) => { view.yaw = clamp(view.yaw + dx, -1.45, 1.45); view.pitch = clamp(view.pitch + dy, -1, 1); render(); };
    canvas.onpointerdown = event => { from = [event.clientX, event.clientY]; canvas.setPointerCapture(event.pointerId); };
    canvas.onpointermove = event => { if (!from) return; turn((event.clientX - from[0]) * .008, (event.clientY - from[1]) * .008); from = [event.clientX, event.clientY]; };
    canvas.onpointerup = canvas.onpointercancel = () => { from = null; };
    canvas.onkeydown = event => {
      const way = { ArrowLeft: [-.12, 0], ArrowRight: [.12, 0], ArrowUp: [0, -.12], ArrowDown: [0, .12] }[event.key];
      if (way) { event.preventDefault(); turn(...way); }
    };
  }

  // ---------- 1. A longer and longer horn ----------
  const FARTHEST = 26.643;   // 4.4 × 10²⁶ m, the edge of the observable universe
  const NOTES = [
    [1.1, pair('The tube is still wide enough to look through.', '管子还很宽，能从这头望到那头。')],
    [1.7, pair('Longer than a school bus. The far end is narrower than a dinner plate.', '比一辆校车还长。末端比餐盘还窄。')],
    [3, pair('At 100 meters, the tube is 2 centimeters wide, about as wide as your thumb.', '到 100 米处，管子宽 2 厘米，和拇指差不多。')],
    [3.947, pair('At 1 kilometer, the tube is 2 millimeters wide. A grain of rice would just about block it.', '到 1 千米处，管子宽 2 毫米，一粒米就能把它堵住。')],
    [5, pair('Now the horn is longer than Mount Qomolangma (Everest) is high. At 9 kilometers, the tube is about as wide as two or three hairs.', '号角的长度超过了珠穆朗玛峰的高度。到 9 千米处，管子只有两三根头发那么宽。')],
    [7.1, pair('A horn this long would reach space. The far end is thinner than one hair.', '这么长的号角能伸到太空。末端比一根头发还细。')],
    [8.585, pair('Longer than the distance through Earth. The far end is smaller than most bacteria.', '比地球的直径还长。末端比大多数细菌还小。')],
    [10.3, pair('Past the Moon. The far end is only about 20 atoms wide, or less.', '过了月球。末端最多只有大约 20 个原子那么宽。')],
    [11.176, pair('The tube is now narrower than an atom. A real horn would have to stop before this. The horn in math keeps going.', '管子已经比原子还细。真实的号角做不到这么长，数学里的号角还可以继续。')],
    [16.6, pair('Past the Sun. The volume has almost stopped changing, but the surface is still growing.', '过了太阳。容积几乎不再变化，表面积还在增加。')],
    [FARTHEST - .02, pair('Past Proxima Centauri, the nearest star beyond the Sun.', '过了比邻星，它是太阳以外离我们最近的恒星。')],
    [Infinity, pair('The horn reaches the edge of the observable universe. The surface still does not fill one basketball court.', '号角伸到了可观测宇宙的边缘。表面积还是盖不满一个篮球场。')]
  ];
  const long = { power: .3, wait: 0, yaw: .52, pitch: .2 };
  const UNITS = [
    [9.46e15, 'light-years', '光年'], [1000, 'km', '千米'], [1, 'm', '米'], [.01, 'cm', '厘米'], [.001, 'mm', '毫米'], [1e-6, 'µm', '微米'], [1e-9, 'nm', '纳米']
  ];
  const SUPER = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  function short(value) {
    if (value >= 1e6 || value < .001) {
      let power = Math.floor(Math.log10(value)), front = value / 10 ** power;
      if (front >= 9.95) { front = 1; power++; }
      return `${front.toFixed(1)} × 10${[...String(power)].map(c => SUPER[c]).join('')}`;
    }
    const digits = value >= 100 ? 0 : value >= 10 ? 1 : 2;
    return Number(value.toFixed(digits)).toLocaleString('en-US');
  }
  function distance(meters) {
    const [size, en, zh] = UNITS.find(([size]) => meters >= size * .9999) || UNITS.at(-1);
    return live(`${short(meters / size)} ${en}`, `${short(meters / size)} ${zh}`);
  }
  const longView = picture('long-canvas', (g, w, h) => {
    const to = clamp(w / h * 3.7, 6, 12.5), length = 10 ** long.power, end = Math.min(length, to), under = -1.22, big = w < 500 ? 13 : 15;
    // measure the horn and its ruler first, so that they fill the picture from every side
    const room = big + 12, view = fitted(w, h, long, to, [[1, under, 0], [to, under, 0]], { cx: w / 2, cy: (h + 4 - room) / 2, wide: w - 24, tall: h - 12 - room, most: h / 2.6 });
    const { project, unit } = view, along = stops(end, 48);
    // a ruler under the horn
    trace(g, project, [[1, under, 0], [to, under, 0]], '#7f95ad', 1.5);
    g.fillStyle = '#c9d7e6'; g.font = `700 ${big}px Nunito, system-ui, sans-serif`; g.textAlign = 'center';
    const mouth = project(1, 0, 0), tip = project(to, 0, 0), dx = tip[0] - mouth[0], dy = tip[1] - mouth[1];
    let last = [-99, -99];
    for (let x = 1; x <= to; x++) {
      trace(g, project, [[x, under - .05, 0], [x, under + .05, 0]], '#7f95ad', 1.5);
      const at = project(x, under - .05, 0), px = at[0], py = at[1] + big * .65 + 3;
      const t = clamp(((px - mouth[0]) * dx + (py - mouth[1]) * dy) / (dx * dx + dy * dy + 1), 0, 1);
      const gap = Math.hypot(px - mouth[0] - t * dx, py - mouth[1] - t * dy) - unit / (1 + t * (to - 1));
      if (gap < big * .6 || Math.hypot(px - last[0], py - last[1]) < big * 1.3) continue;   // no number behind the horn or on top of another
      last = [px, py]; g.fillText(x, px, at[1] + big + 3);
    }
    wall(g, view, along, TAU, 96);
    trace(g, project, curveAt(along, 0), '#7fe0ff', 3);
    if (length > to) {
      const at = project(to, 0, 0), thin = unit / to, said = L(live('the horn goes on', '号角还在延伸')), steep = Math.abs(dx) < 1.5 * Math.abs(dy);
      const words = steep ? said : dx > 0 ? `${said} →` : `← ${said}`;
      g.fillStyle = '#ffd98a'; g.font = `800 ${big}px Nunito, system-ui, sans-serif`; g.textAlign = 'left';
      const wide = g.measureText(words).width, y = clamp(steep ? at[1] + big * .4 : at[1] + thin + big + 8, big + 4, h - 6);
      const near = project(1, under, 0), far = project(to, under, 0), beside = near[0] + (at[1] - near[1]) * (far[0] - near[0]) / (far[1] - near[1] || 1);   // the ruler at the height of the words
      const x = steep ? (beside > at[0] ? at[0] - thin - 14 - wide : at[0] + thin + 14) : dx > 0 ? at[0] + 12 - wide : at[0] - 12;
      g.fillText(words, clamp(x, 6, w - wide - (y < 62 ? 50 : 6)), y);
    }
  }, 2);
  let shown = '';
  function renderLong(again) {
    const length = 10 ** long.power, inside = volume(length), outside = surface(length);
    const now = [Math.min(length, 14), long.yaw, long.pitch, Lab.lang].join();
    if (again || now !== shown) { shown = now; longView.draw(); }   // past the edge of the picture only the numbers change
    $('tank-fill').setAttribute('transform', `translate(0 ${116 - 82 * inside / Math.PI})`);
    $('tank-fill').firstElementChild.setAttribute('d', `M30 0 V${82 * inside / Math.PI} A70 18 0 0 0 170 ${82 * inside / Math.PI} V0 Z`);
    $('court-fill').setAttribute('width', 280 * outside / 420);
    const cut = Math.floor(inside * 1e4) / 1e4;   // never rounded up past π
    put('long-volume', live(`${cut.toFixed(4)} m³`, `${cut.toFixed(4)} 立方米`));
    put('long-area', live(`${outside.toFixed(1)} m²`, `${outside.toFixed(1)} 平方米`));
    put('long-value', distance(length));
    put('long-width', distance(2 / length));
    put('long-note', NOTES.find(([upTo]) => long.power < upTo)[1]);
    $('long-range').value = long.power;
    $('long-range').setAttribute('aria-valuetext', L(distance(length)));
  }
  const longPlayer = player('long-play', longView, dt => {
    if (long.power >= FARTHEST) {
      long.wait += dt;
      if (long.wait > 4000) { long.wait = 0; long.power = .02; }
    } else long.power = Math.min(FARTHEST, long.power + dt * (long.power < 1.3 ? .00035 : .0011));
    renderLong();
  });
  draggable(longView.canvas, long, renderLong);
  $('long-range').oninput = event => { long.power = event.target.valueAsNumber; long.wait = 0; longPlayer.stop(); renderLong(); };

  // ---------- 2. Spin the curve ----------
  const spin = { turn: 40, cut: 2, yaw: .6, pitch: .24, wait: 0, sway: 0 };
  const TO = 8, STEPS = 44, AROUND = 96;
  const along = stops(TO, STEPS);
  const spinView = picture('spin-canvas', (g, w, h) => {
    const angle = spin.turn * Math.PI / 180;
    const view = camera(w, h, { yaw: spin.yaw + .1 * Math.sin(spin.sway), pitch: spin.pitch }, { unit: Math.min(w / 8.2, h / 3.1), center: 4.1, far: 11 }), { project } = view;
    const line = (points, color, width) => trace(g, project, points, color, width);
    line([[-.2, 0, 0], [TO + .5, 0, 0]], '#8fa6bf', 1.5);
    line([[0, -1.1, 0], [0, 1.35, 0]], '#8fa6bf', 1.5);
    g.fillStyle = '#c9d7e6'; g.font = '800 16px Nunito, system-ui, sans-serif'; g.textAlign = 'center';
    let at = project(TO + .75, 0, 0); g.fillText('x', at[0], at[1] + 5);
    at = project(0, 1.55, 0); g.fillText('y', at[0], at[1] + 5);

    wall(g, view, along, angle, AROUND);
    const curve = turn => curveAt(along, turn);
    line(curve(0), '#7fe0ff', 3);
    if (spin.turn < 360) line(curve(angle), '#ffef9e', 3);
    const ring = Array.from({ length: 65 }, (_, i) => [spin.cut, Math.cos(i * TAU / 64) / spin.cut, Math.sin(i * TAU / 64) / spin.cut]);
    line(ring, '#ffffff', 3);
  }, 2);
  function renderSpin() {
    spinView.draw();
    const { cut, turn } = spin;
    put('spin-value', same(`${Math.round(turn)}°`));
    put('cut-value', same(cut.toFixed(1)));
    put('cut-radius', live(`${(1 / cut).toFixed(3)} m`, `${(1 / cut).toFixed(3)} 米`));
    put('cut-around', live(`${(TAU / cut).toFixed(3)} m`, `${(TAU / cut).toFixed(3)} 米`));
    put('cut-area', live(`${(Math.PI / cut ** 2).toFixed(3)} m²`, `${(Math.PI / cut ** 2).toFixed(3)} 平方米`));
    $('spin-range').value = turn;
  }
  const spinPlayer = player('spin-play', spinView, dt => {
    if (spin.turn < 360) spin.turn = Math.min(360, spin.turn + dt * .075);
    else {
      spin.sway += dt * .0007; spin.wait += dt;
      if (spin.wait > 9000) { spin.wait = 0; spin.turn = 0; }
    }
    renderSpin();
  });
  $('spin-range').oninput = event => { spin.turn = event.target.valueAsNumber; spinPlayer.stop(); renderSpin(); };
  $('cut-range').oninput = event => { spin.cut = event.target.valueAsNumber; renderSpin(); };
  draggable(spinView.canvas, spin, renderSpin);

  // ---------- 3. Piece by piece ----------
  const COLORS = ['#f2b441', '#ef7d57', '#d95d8a', '#9a6bd6', '#5b8def', '#37b6c9', '#46b98a', '#a5c84e'];
  const MOST = 16;
  const color = i => i < COLORS.length ? COLORS[i] : shade(COLORS[i % COLORS.length], .78);   // every piece has its own color
  const TINTS = COLORS.map(hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)));
  const pieces = { count: 1, clock: 0, grow: 1, yaw: .52, pitch: .2 };
  const VOLUME = pair('Volume', '容积'), AREA = pair('Surface', '表面积');
  const heading = (g, words, x, y) => { g.fillStyle = '#f4f7fb'; g.font = '800 16px Nunito, system-ui, sans-serif'; g.textAlign = 'left'; g.fillText(L(words), x, y); };
  const shade = (hex, by) => `rgb(${[1, 3, 5].map(i => clamp(Math.round(parseInt(hex.slice(i, i + 2), 16) * by), 0, 255)).join(' ')})`;
  const piecesView = picture('pieces-canvas', (g, w, h) => {
    const top = h * .4, to = clamp(w / top * 3.4, 8.5, 13), end = Math.min(to, 2 ** (pieces.count - 1 + pieces.grow));
    const view = fitted(w, h, pieces, to, [], { cx: w / 2, cy: top / 2, wide: w - 12, tall: top - 8, most: top / 2.1 });
    // twelve places in every piece, so that a color changes exactly at a cut
    const along = [], tints = [];
    for (let k = 0; 2 ** (k / 12) < end - 1e-9; k++) { along.push(2 ** (k / 12)); tints.push(TINTS[Math.floor(k / 12)]); }
    along.push(end);
    wall(g, view, along, TAU, 96, tints);
    trace(g, view.project, curveAt(along, 0), '#7fe0ff', 2);

    // volume: every piece takes half of the room that is left
    const barTop = top + 26, high = h * .15, full = w - 4;
    heading(g, VOLUME, 2, barTop - 8);
    g.fillStyle = '#ffffff14'; g.fillRect(2, barTop, full, high);
    let x = 2;
    for (let i = 0; i < pieces.count; i++) {
      const wide = full / 2 ** (i + 1) * (i === pieces.count - 1 ? pieces.grow : 1);
      g.fillStyle = color(i); g.fillRect(x, barTop, Math.max(.6, wide - (wide > 5 ? 1.5 : 0)), high);
      if (wide > 40) { g.fillStyle = '#1b1408'; g.textAlign = 'center'; g.font = '900 17px Nunito, system-ui, sans-serif'; g.fillText(`π/${2 ** (i + 1)}`, x + wide / 2, barTop + high / 2 + 6); }
      x += wide;
    }
    g.strokeStyle = '#ffe3a1'; g.lineWidth = 2; g.strokeRect(2, barTop, full, high);
    g.fillStyle = '#ffe3a1'; g.textAlign = 'right'; g.font = '900 16px Nunito, system-ui, sans-serif'; g.fillText('π', w - 4, barTop - 8);

    // surface: pieces of the same size, row after row
    const rowTop = barTop + high + 32, perRow = 4, rows = MOST / perRow, gap = 5, tall = (h - rowTop - 4) / rows - gap, wide = (w - 4 - gap * (perRow - 1)) / perRow;
    heading(g, AREA, 2, rowTop - 8);
    for (let i = 0; i < pieces.count; i++) {
      const part = surface(2 ** (i + 1)) - surface(2 ** i), size = wide * (i ? part / 4.42 : 1) * (i === pieces.count - 1 ? pieces.grow : 1);
      const bx = 2 + (i % perRow) * (wide + gap), by = rowTop + Math.floor(i / perRow) * (tall + gap);
      g.fillStyle = color(i); g.fillRect(bx, by, size, tall);
      if (wide > 52 && tall > 14 && (pieces.grow > .6 || i < pieces.count - 1)) { g.fillStyle = '#1b1408'; g.textAlign = 'center'; g.font = `900 ${Math.min(16, tall - 1)}px Nunito, system-ui, sans-serif`; g.fillText(part.toFixed(2), bx + wide / 2, by + tall / 2 + Math.min(16, tall) * .34); }
    }
  }, 2);
  function renderPieces() {
    piecesView.draw();
    const length = 2 ** pieces.count;
    put('pieces-count', same(String(pieces.count)));
    put('pieces-volume', same((Math.floor(volume(length) * 1e5) / 1e5).toFixed(5)));
    put('pieces-area', same(surface(length).toFixed(2)));
    $('pieces-add').disabled = pieces.count >= MOST;
  }
  draggable(piecesView.canvas, pieces, renderPieces);
  const addPiece = () => { pieces.count++; pieces.grow = calm.matches ? 1 : 0; pieces.clock = 0; };
  const piecesPlayer = player('pieces-play', piecesView, dt => {
    pieces.clock += dt;
    if (pieces.count < MOST && pieces.clock > 1300) addPiece();
    else if (pieces.count === MOST && pieces.clock > 5000) { pieces.count = 1; pieces.clock = 0; pieces.grow = 0; }
  });
  players.push({ running: true, view: piecesView, label() {}, step(dt) {   // a new piece slides in, also when added by hand
    if (pieces.grow < 1) { pieces.grow = Math.min(1, pieces.grow + dt / 450); renderPieces(); }
  } });
  $('pieces-add').onclick = () => { piecesPlayer.stop(); if (pieces.count < MOST) { addPiece(); renderPieces(); } };
  $('pieces-reset').onclick = () => { piecesPlayer.stop(); Object.assign(pieces, { count: 1, clock: 0, grow: 1 }); renderPieces(); };

  // ---------- 4. The paint puzzle ----------
  const coat = { power: -3, way: -1 };
  const PLACES = [0, 1, 2, 3, 4, 5].map(n => 10 ** n);
  const COAT_NOTES = [
    [-1.96, pair('A thick coat soon fills the whole tube. After that point there is no empty space left.', '颜料层很厚，很快就把整根管子填满了。再往后就没有空隙了。')],
    [-4.2, pair('A thinner coat reaches farther, but the tube becomes just as narrow. The paint always blocks it somewhere.', '颜料层薄一些，能刷得更远。可是管子也越来越细，总会在某个地方被堵住。')],
    [-6, pair('This coat is thinner than a hair. It reaches many kilometers and still comes to a place where it blocks the tube.', '这层颜料比头发还薄，能刷到许多千米以外，但还是会在某处堵住管子。')],
    [-Infinity, pair('This coat is less than a micrometer thick. Even this one cannot be the same thickness all the way along.', '这层颜料不到一微米厚。即使这样，也不可能一路保持同样的厚度。')]
  ];
  const HOLLOW = pair('open', '还空着'), BLOCKED = pair('blocked', '堵住了');
  const paintView = picture('paint-canvas', (g, w, h) => {
    const columns = 3, rows = 2, cw = w / columns, ch = h / rows, r = Math.min(cw * .36, ch * .32), thick = 10 ** coat.power;
    PLACES.forEach((x, i) => {
      const cx = (i % columns + .5) * cw, cy = Math.floor(i / columns) * ch + ch * .42, open = clamp(1 - thick * x, 0, 1);
      g.fillStyle = '#0a121d'; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
      g.fillStyle = '#e8623f';
      g.beginPath(); g.arc(cx, cy, r, 0, TAU); if (open) g.arc(cx, cy, r * open, 0, TAU, true); g.fill();
      g.strokeStyle = '#e8b04a'; g.lineWidth = Math.max(4, r * .09); g.beginPath(); g.arc(cx, cy, r + g.lineWidth / 2, 0, TAU); g.stroke();
      g.textAlign = 'center'; g.fillStyle = '#f4f7fb'; g.font = '800 16px Nunito, system-ui, sans-serif';
      g.fillText(L(distance(x)), cx, cy + r + 27);
      g.fillStyle = open ? '#b9c8da' : '#ff9a7c'; g.font = '700 14px Nunito, system-ui, sans-serif';
      g.fillText(L(open ? HOLLOW : BLOCKED), cx, cy + r + 45);
    });
  });
  function renderCoat() {
    paintView.draw();
    const thick = 10 ** coat.power;
    put('coat-value', distance(thick));
    put('coat-stop', distance(1 / thick));
    put('coat-note', COAT_NOTES.find(([over]) => coat.power > over)[1]);
    $('coat-range').value = coat.power;
    $('coat-range').setAttribute('aria-valuetext', L(distance(thick)));
  }
  const coatPlayer = player('coat-play', paintView, dt => {
    coat.power = clamp(coat.power + coat.way * dt * .00055, -9, -1);
    if (coat.power <= -6.2) coat.way = 1;
    if (coat.power >= -1.05) coat.way = -1;
    renderCoat();
  });
  $('coat-range').oninput = event => { coat.power = event.target.valueAsNumber; coatPlayer.stop(); renderCoat(); };

  // ---------- 5. Other curves ----------
  const NO_LIMIT = pair('No limit', '没有上限'), FINITE = pair('Finite', '有限');
  const CURVES = [
    { name: 'y = 1/√x', p: .5, volume: '1×', area: same('√2 ≈ 1.41×'), sums: [NO_LIMIT, NO_LIMIT], note: pair('This horn narrows too slowly. Every piece holds the same volume, so the total volume has no limit either.', '这只号角变细得太慢。每一段的容积都一样，所以总容积也没有上限。') },
    { name: 'y = 1/x', p: 1, volume: '½×', area: live('about 1×', '约 1×'), sums: [live('π', 'π'), NO_LIMIT], note: pair('This is Gabriel’s horn. The volumes shrink by half each time, but the surfaces stay almost the same.', '这就是加百列号角。容积每次减半，表面积却几乎不变。') },
    { name: 'y = 1/x²', p: 2, volume: '⅛×', area: live('about ½×', '约 ½×'), sums: [live('π/3', 'π/3'), FINITE], note: pair('This horn narrows quickly. Volumes and surfaces both shrink, so both totals are finite.', '这只号角变细得很快。容积和表面积都越来越小，两个总和都是有限的。') }
  ];
  for (const curve of CURVES) {
    const slices = 400, r = x => x ** -curve.p;
    curve.parts = Array.from({ length: 6 }, (_, i) => {
      let inside = 0, outside = 0;
      const from = 2 ** i, dx = from / slices;
      for (let k = 0; k < slices; k++) { const x = from + (k + .5) * dx; inside += Math.PI * r(x) ** 2 * dx; outside += TAU * r(x) * Math.sqrt(1 + (curve.p * x ** (-curve.p - 1)) ** 2) * dx; }
      return [inside, outside];
    });
  }
  let chosen = 1;
  const curvesView = picture('curves-canvas', (g, w, h) => {
    const curve = CURVES[chosen], top = h * .42, unit = Math.min(top * .43, w * .085), left = unit * TILT + 8;
    const across = unit * Math.cos(Math.asin(TILT)), to = 1 + (w - left) / across;
    const paints = COLORS.map(hex => brass(g, [[0, shade(hex, .4)], [.26, shade(hex, 1.45)], [.45, hex], [.85, shade(hex, .45)], [1, shade(hex, .35)]]));
    paintHorn(g, { left, middle: top * .5, unit, to, radius: x => x ** -curve.p, stops: x => paints[Math.floor(Math.log2(x) + 1e-9) % COLORS.length] });
    mouth(g, left, top * .5, unit);
    const half = w / 2, base = h - 6, high = h - top - 44;
    [VOLUME, AREA].forEach((words, k) => {
      const x0 = k * half + (k ? 14 : 2), wide = half - 16, step = wide / 6, most = Math.max(...curve.parts.map(part => part[k]));
      heading(g, words, x0, top + 22);
      g.strokeStyle = '#8fa6bf'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(x0, base); g.lineTo(x0 + wide, base); g.stroke();
      curve.parts.forEach((part, i) => { const tall = Math.max(1.5, high * part[k] / most); g.fillStyle = color(i); g.fillRect(x0 + i * step + 2, base - tall, step - 5, tall); });
    });
  });
  const curveButtons = CURVES.map((curve, i) => {
    const button = make('button', 'gh-button');
    button.type = 'button'; button.textContent = curve.name;
    button.onclick = () => { chosen = i; renderCurves(); };
    $('curves-choice').append(button);
    return button;
  });
  function renderCurves() {
    const curve = CURVES[chosen];
    curveButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === chosen)));
    put('curves-volume', same(curve.volume)); put('curves-area', curve.area);
    put('curves-volume-sum', curve.sums[0]); put('curves-area-sum', curve.sums[1]);
    put('curves-note', curve.note);
    curvesView.draw();
  }

  // ---------- Videos ----------
  const VIDEOS = [
    { id: 'yZOi9HH5ueU', title: pair('Gabriel’s Horn Paradox', '加百列号角悖论'), by: pair('Numberphile · In English', 'Numberphile · 英语') },
    { id: 'p-LbzWmm2zk', title: pair('Is This a Paradox? Resolving the Painter’s Paradox', '这算悖论吗？解开颜料难题'), by: pair('Mathologer · In English', 'Mathologer · 英语') }
  ];
  const cards = VIDEOS.map(video => {
    const card = make('button', 'card gh-video'), img = make('img'), title = make('span'), by = make('small');
    card.type = 'button';
    img.src = `gabriels-horn/${video.id}.jpg`; img.alt = ''; img.loading = 'lazy'; img.width = 480; img.height = 360;
    card.append(img, title, by);
    card.onclick = () => {
      put('video-title', video.title);
      $('video-watch').href = `https://www.youtube.com/watch?v=${video.id}`;
      if (location.protocol !== 'file:') {
        const frame = make('iframe');
        frame.src = `https://www.youtube-nocookie.com/embed/${video.id}?hl=${Lab.lang === 'zh' ? 'zh-CN' : 'en'}`;
        frame.title = L(video.title);
        frame.allow = 'encrypted-media; picture-in-picture; fullscreen';
        $('video-frame').replaceChildren(frame);
      }
      $('video-dialog').showModal();
    };
    $('videos').append(card);
    return () => { put(title, live(`▶ ${video.title.en}`, `▶ ${video.title.zh}`)); put(by, video.by); };
  });
  $('video-dialog').addEventListener('close', () => $('video-frame').replaceChildren());

  // ---------- Quiz ----------
  const ask = (q, right, a, b, c, explain) => ({ q, options: [right, a, b, c], answer: 0, explain });
  const QUIZ = [
    ask(pair('Which curve makes Gabriel’s horn when it spins around the x-axis?', '哪条曲线绕 x 轴转一圈，得到加百列号角？'),
      pair('y = 1/x, starting at x = 1', 'y = 1/x，从 x = 1 开始'), pair('y = x, starting at x = 1', 'y = x，从 x = 1 开始'), pair('y = x², starting at x = 0', 'y = x²，从 x = 0 开始'), pair('y = 1, starting at x = 0', 'y = 1，从 x = 0 开始'),
      pair('The radius at x is 1/x, so the tube keeps getting thinner but never closes.', 'x 处的半径是 1/x，所以管子越来越细，但不会合拢。')),
    ask(pair('What is the horn’s radius at x = 5?', '号角在 x = 5 处的半径是多少？'),
      pair('0.2 m', '0.2 米'), pair('5 m', '5 米'), pair('0.5 m', '0.5 米'), pair('0.04 m', '0.04 米'),
      pair('The radius is 1/x, and 1 ÷ 5 = 0.2.', '半径是 1/x，1 ÷ 5 = 0.2。')),
    ask(pair('You move from x = 3 to x = 6. What happens to the area of the circular cut?', '从 x = 3 移到 x = 6，圆形切口的面积怎样变化？'),
      pair('It becomes one fourth as large', '变成原来的四分之一'), pair('It becomes half as large', '变成原来的一半'), pair('It stays the same', '不变'), pair('It doubles', '变成原来的 2 倍'),
      pair('The radius is cut in half. Area depends on radius × radius, so it becomes ½ × ½ = ¼.', '半径变成一半。面积和半径的平方有关，½ × ½ = ¼。')),
    ask(pair('The first piece holds π/2, the next π/4, then π/8. What happens to the total?', '第一段容积是 π/2，下一段是 π/4，再下一段是 π/8。总和会怎样？'),
      pair('It gets closer to π but never passes it', '越来越接近 π，但不会超过 π'), pair('It passes any number', '能超过任何一个数'), pair('It stops at π/8', '停在 π/8'), pair('It becomes smaller', '越来越小'),
      pair('Each piece adds half of what is missing.', '每一段都补上还差的一半。')),
    ask(pair('Every piece has more than 4.35 square meters of surface. How many pieces are enough to pass 435 square meters?', '每一段的表面积都大于 4.35 平方米。多少段就足够超过 435 平方米？'),
      pair('100', '100 段'), pair('10', '10 段'), pair('4', '4 段'), pair('No number is enough', '多少段都不够'),
      pair('100 × 4.35 = 435, and each piece has a little more than 4.35.', '100 × 4.35 = 435，而每一段都比 4.35 多一点。')),
    ask(pair('How can a finite amount of paint touch the whole inside wall?', '有限的颜料为什么能碰到整个内壁？'),
      pair('The layer of paint gets thinner and thinner along the horn', '沿着号角往前，颜料层越来越薄'), pair('The wall has a finite area', '内壁的面积是有限的'), pair('The horn ends at 1 kilometer', '号角到 1 千米就结束了'), pair('Paint grows when it dries', '颜料干了会变多'),
      pair('The paint can never be thicker than the tube’s radius, and the radius is 1/x.', '颜料层的厚度不会超过管子的半径，而半径是 1/x。')),
    ask(pair('A coat of paint is 1 centimeter (0.01 m) thick. Where does it block the tube?', '颜料层厚 1 厘米（0.01 米）。它在哪里把管子堵住？'),
      pair('At x = 100 m', 'x = 100 米处'), pair('At x = 1 m', 'x = 1 米处'), pair('At x = 10 m', 'x = 10 米处'), pair('Nowhere', '哪里都不会'),
      pair('Solve 1/x = 0.01 to get x = 100.', '解 1/x = 0.01，得到 x = 100。')),
    ask(pair('Which horn has a finite volume and an infinite surface?', '哪只号角的容积有限、表面积无限？'),
      pair('y = 1/x', 'y = 1/x'), pair('y = 1/√x', 'y = 1/√x'), pair('y = 1/x²', 'y = 1/x²'), pair('All three', '三只都是'),
      pair('For 1/√x, both are infinite. For 1/x², both are finite.', '1/√x 的容积和表面积都无限，1/x² 的都有限。'))
  ];

  function registerReadings() {
    const plain = html => { const box = document.createElement('template'); box.innerHTML = html; return box.content.textContent; };
    const fixed = [...document.querySelectorAll('.gh-hero, main')].flatMap(root => [...root.querySelectorAll('[data-zh], [data-zh-html]')].map(el => ({
      en: el.dataset.enHtml ? plain(el.dataset.enHtml) : el.dataset.en || el.textContent,
      zh: el.dataset.zhHtml ? plain(el.dataset.zhHtml) : el.dataset.zh
    })));
    const list = texts => texts.flatMap(({ en, zh }) => [[en.trim(), 'en'], [zh.trim(), 'zh']]);
    Lab.readAll(() => list([...fixed, ...readings]));
    if (!Lab.collectAll) return;
    const ui = Lab.UI, count = QUIZ.length;
    const fill = (words, values) => ({ en: values(words.en), zh: values(words.zh) });
    Lab.registerPool(list([
      ...QUIZ.map(({ options }) => ({ en: ui.wrong.en + options[0].en, zh: ui.wrong.zh + options[0].zh })),
      ...QUIZ.map((_, i) => fill(ui.q, text => text.replace('{n}', i + 1).replace('{t}', count))),
      ...Array.from({ length: count + 1 }, (_, n) => fill(ui.done, text => text.replace('{s}', n).replace('{t}', count))),
      ui.right, ui.nextQ, ui.again
    ]));
  }

  Lab.ready(() => {
    registerReadings();
    Lab.quiz($('quiz'), QUIZ, { count: QUIZ.length });
    if (calm.matches) { long.power = 4.2; spin.turn = 360; pieces.count = 6; }   // still pictures worth looking at
    Lab.onLang(() => {
      renderLong(true); renderSpin(); renderPieces(); renderCoat(); renderCurves();
      players.forEach(item => item.label());
      cards.forEach(update => update());
    });
    requestAnimationFrame(tick);
  });
})();
