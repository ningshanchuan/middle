(() => {
  'use strict';
  const { duration, stormLength, delays } = UrbanRainModel;
  const W = 480, H = 315;
  const fract = x => x - Math.floor(x);
  const noise = n => fract(Math.sin(n * 127.1 + 73.7) * 43758.5453);
  const lerp = (a, b, f) => a + (b - a) * f;
  const mix = (a, b, f) => [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  const project = (u, v, z = 0) => [238 + 50 * (u - v), 63 + 24 * (u + v) - z];
  const blocks = Array.from({ length: 6 }, (_, i) => [i % 3 * 1.26, Math.floor(i / 3) * 1.34]);
  const markers = blocks.map(([u, v], i) => project(u + .37, v + .50, i < 3 ? 4 : 0));
  const creek = [[-20, 198], [55, 212], [105, 246], [162, 259], [224, 243],
    [290, 224], [346, 231], [401, 255], [490, 270]];
  const routes = blocks.map(([u, v], i) => [
    project(u + .77, v + .68), project(u + .77, v + 1.12),
    project(i < 3 ? 3.82 : 3.49, v + 1.12),
    ...(i < 3 ? [[376, 194], [357, 226], [382, 246]] : [[302, 216], [325, 226], [382, 246]]),
    [429, 262], [472, 268]
  ]);

  function poly(ctx, points, fill, stroke, width = 1) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke();
    }
  }

  function ellipse(ctx, x, y, rx, ry, fill, stroke, width = 1) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  }

  function gradient(ctx, x, y, a, b) {
    const g = ctx.createLinearGradient(0, x, 0, y);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    return g;
  }

  function curve(ctx, points, color, width) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (let i = 1; i < points.length - 1; i++) {
      ctx.quadraticCurveTo(...points[i], ...mix(points[i], points[i + 1], .5));
    }
    ctx.lineTo(...points.at(-1));
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  function measured(points) {
    let total = 0;
    const spans = points.slice(1).map(([x, y], j) => {
      const [u, v] = points[j];
      const length = Math.hypot(x - u, y - v);
      const span = { start: total, length, from: [u, v], to: [x, y] };
      total += length;
      return span;
    });
    return fraction => {
      const target = Math.max(0, Math.min(1, fraction)) * total;
      const part = spans.find(span => target <= span.start + span.length) || spans.at(-1);
      return mix(part.from, part.to, (target - part.start) / part.length);
    };
  }
  const travel = routes.map(measured);
  const river = measured(creek);

  function ground(ctx, u, v, w, d, fill, stroke) {
    poly(ctx, [project(u, v), project(u + w, v), project(u + w, v + d), project(u, v + d)], fill, stroke);
  }

  function tree(ctx, x, y, h, seed, pine = false) {
    ellipse(ctx, x + h * .2, y + 1, h * .55, h * .17, '#123c3a4d');
    poly(ctx, [[x, y + 1], [x, y - h * .66]], null, '#533f31', Math.max(1, h * .08));
    if (pine) {
      for (let j = 0; j < 3; j++) {
        const y0 = y - h * (.3 + j * .22), r = h * (.37 - j * .065);
        poly(ctx, [[x - r, y0], [x, y0 - h * .52], [x + r, y0]], ['#284f46', '#386556', '#4e8270'][j]);
        poly(ctx, [[x - r, y0], [x, y0 - h * .52], [x - r * .24, y0 - 2]], '#79a779');
      }
      return;
    }
    const palette = seed > .7 ? ['#647345', '#939853', '#c6bc6e'] : ['#335d4b', '#54805d', '#83a772'];
    ellipse(ctx, x + h * .15, y - h * .62, h * .39, h * .41, palette[0]);
    ellipse(ctx, x - h * .14, y - h * .73, h * .36, h * .42, palette[1]);
    ellipse(ctx, x - h * .22, y - h * .82, h * .18, h * .22, palette[2]);
  }

  function house(ctx, u, v, w, d, h, tone) {
    const p = (a, b, z) => project(u + w * a, v + d * b, z);
    ellipse(ctx, ...p(.67, .65, 0), 24, 9, '#1439364e');
    poly(ctx, [p(1, 0, 0), p(1, 1, 0), p(1, 1, h), p(1, 0, h)], '#af9b7c', '#422f2d59');
    poly(ctx, [p(0, 1, 0), p(1, 1, 0), p(1, 1, h), p(0, 1, h)], '#e6c9a1', '#422f2d59');
    poly(ctx, [p(0, 1, h), p(1, 1, h), p(1, .48, h + 10), p(0, .48, h + 10)], tone ? '#dfb077' : '#cf8065', '#513c35');
    poly(ctx, [p(0, .48, h + 10), p(1, .48, h + 10), p(1, 0, h), p(0, 0, h)], tone ? '#b58559' : '#955447', '#513c35');
    poly(ctx, [p(1, 1, h), p(1, .48, h + 10), p(1, 0, h)], '#8c735b', '#513c35');
    poly(ctx, [p(0, .48, h + 10), p(1, .48, h + 10)], null, '#f4d2a0', 1.6);
    for (let row = 0; row < 2; row++) {
      const z = 4 + row * 7;
      for (const a of [.15, .48, .76]) {
        poly(ctx, [p(a, 1, z), p(a + .13, 1, z), p(a + .13, 1, z + 4), p(a, 1, z + 4)],
          (a < .5 || row) ? '#fff1b7' : '#476784', '#695958', .65);
      }
    }
    poly(ctx, [p(1, .21, 5), p(1, .42, 5), p(1, .42, 13), p(1, .21, 13)], '#e7cd9a', '#695958', .7);
  }

  function parcel(ctx, type, i) {
    const [u, v] = blocks[i];
    const p = (a, b, z) => project(u + a, v + b, z);
    const fill = { roof: '#99988a', plant: '#69875e', porous: '#779c93', garden: '#71916c' }[type];
    ground(ctx, u, v, 1.06, 1.08, fill, '#adc3a1');
    if (type === 'roof') {
      ground(ctx, u + .68, v + .12, .32, .83, '#747e78');
      for (let k = 1; k < 5; k++) poly(ctx, [p(.70, k / 6), p(.97, k / 6)], null, '#ead7b182', .75);
      house(ctx, u + .11, v + .17, .55, .62, 22 + (i % 3) * 4, i % 2);
    }
    if (type === 'plant') {
      ground(ctx, u + .43, v + .02, .14, .98, '#c9bc8d');
      ground(ctx, u + .04, v + .58, .96, .12, '#c9bc8d');
      [[.25, .24, 17], [.76, .29, 24], [.28, .81, 25], [.77, .84, 15]].forEach(([a, b, h], j) => tree(ctx, ...p(a, b), h, noise(i + j)));
    }
    if (type === 'porous') {
      for (let a = .14; a < 1; a += .16) {
        for (let b = .11; b < 1; b += .18) ellipse(ctx, ...p(a, b), 2.0, 1.05, '#3e625d');
      }
      ground(ctx, u + .06, v + .52, .91, .12, '#adc4a2');
      tree(ctx, ...p(.78, .22), 14, .8);
    }
    if (type === 'garden') {
      const [x, y] = p(.56, .59);
      ellipse(ctx, x, y, 38, 17, '#465d49', '#afc287', 2);
      ellipse(ctx, x + 1, y + 2, 28, 11, '#437d75', '#264f4f', 2);
      ellipse(ctx, x + 2, y + 3, 19, 6, '#68aea0');
      poly(ctx, [p(.78, 1.08), p(.64, .81)], null, '#9bada0', 4);
      for (let j = 0; j < 8; j++) {
        const angle = j * Math.PI / 4;
        const a = x + 30 * Math.cos(angle), b = y + 13 * Math.sin(angle);
        ellipse(ctx, a, b - 4, 4, 6, j % 2 ? '#93af68' : '#52795e');
        ellipse(ctx, a - 1, b - 8, 1.8, 2, j % 2 ? '#eed48a' : '#d4b1b1');
      }
    }
    // The drain keeps its position when a parcel is repainted.
    const [gx, gy] = p(.77, 1.08);
    poly(ctx, [[gx - 5, gy], [gx, gy - 2.4], [gx + 5, gy], [gx, gy + 2.4]], '#263f43', '#c4d1ad', .7);
  }

  function mapBackdrop(ctx, types) {
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.fillStyle = gradient(ctx, 0, H, '#213e49', '#284745');
    ctx.fillRect(0, 0, W, H);
    // A field of ridgelines, from the far bank to the edge of the raised map.
    const contour = [[-8, 96], [44, 72], [91, 52], [151, 33], [207, 23],
      [255, 21], [327, 44], [384, 77], [434, 119], [488, 159]];
    poly(ctx, [[-10, 90], ...contour.slice(1), [492, 282], [407, 310], [297, 315],
      [162, 300], [19, 263], [-10, 240]], '#566b52');
    for (let j = 1; j < 10; j++) {
      curve(ctx, contour.map(([x, y], i) => [x + j * (i - 4) * 1.7, y + j * 5.3]), j % 3 ? '#9eb58b2c' : '#c6cca94a', 1.2);
    }
    for (let i = 0; i < 250; i++) {
      const x = noise(i + 300) * W, y = 35 + noise(i + 650) * 255;
      if (y > 50 + Math.abs(x - 213) * .30 && y < 292 - Math.max(0, 120 - x) * .25) {
        ellipse(ctx, x, y, 1.5 * noise(i + 37) + .4, .56, i % 4 ? '#b0bc8137' : '#243f362d');
      }
    }
    for (let i = 0; i < 32; i++) {
      const x = 14 + i * 14.5, y = 40 + Math.abs(x - 222) * .28 + 20 * noise(i + 4);
      tree(ctx, x, y, 11 + 13 * noise(i + 41), noise(i), true);
    }
    ctx.setLineDash([5, 4]);
    curve(ctx, contour.map(([x, y]) => [x, y + 4]), '#f0d991', 1.65);
    ctx.setLineDash([]);
    // The small flow arrow outside the divide leads away from the mapped stream.
    poly(ctx, [[137, 45], [127, 30], [127, 36]], null, '#a7c1cb', 1.3);
    poly(ctx, [[127, 30], [133, 33]], null, '#a7c1cb', 1.3);
    curve(ctx, creek, '#213f3a', 41);
    curve(ctx, creek.map(([x, y]) => [x, y - 2]), '#849571', 37);
    curve(ctx, creek, '#2b666d', 30);
    curve(ctx, creek.map(([x, y]) => [x, y + 3]), '#367e80', 22);
    curve(ctx, creek.map(([x, y]) => [x, y - 6]), '#9dcbb367', 1.7);
    curve(ctx, creek.map(([x, y]) => [x, y + 8]), '#b3d8bd54', 1.4);
    for (let i = 0; i < 43; i++) {
      const [x, y] = river(noise(i + 506));
      const side = i % 2 ? -1 : 1;
      ellipse(ctx, x, y + side * (17 + noise(i + 89) * 6), 1.5 + 3.3 * noise(i + 1), 1.1 + noise(i + 2), i % 4 ? '#a3a58a' : '#c4bda1');
    }
    const side = [project(-.27, -.24), project(3.79, -.24), project(3.79, 2.57), project(-.27, 2.57)];
    poly(ctx, [side[1], side[2], [side[2][0], side[2][1] + 11], [side[1][0], side[1][1] + 11]], '#3b4c45');
    poly(ctx, [side[3], side[2], [side[2][0], side[2][1] + 11], [side[3][0], side[3][1] + 11]], '#45584b');
    poly(ctx, side, '#888e7c', '#aebba3', 1);
    ground(ctx, -.15, 1.10, 3.88, .24, '#506666');
    ground(ctx, -.15, 2.43, 3.88, .13, '#526464');
    ground(ctx, 3.57, -.15, .16, 2.63, '#536767');
    ctx.setLineDash([4, 5]);
    poly(ctx, [project(-.12, 1.225), project(3.66, 1.225)], null, '#e3cd9e', 1);
    ctx.setLineDash([]);
    blocks.forEach((_, i) => parcel(ctx, types[i], i));
    for (const [index, u, v] of [[1, .01, 1.23], [2, 1.99, 1.25], [3, 3.71, .88], [4, 2.1, 2.51]]) {
      const [x, y] = project(u, v);
      poly(ctx, [[x, y], [x, y - 14], [x + 4, y - 16]], null, '#25464a', 1.25);
      ellipse(ctx, x + 4, y - 16, 2.5, 1.4, index % 2 ? '#ffe2a6' : '#deedbe');
    }
    for (const [x, y, h] of [[26, 261, 18], [59, 275, 26], [82, 284, 16], [115, 288, 26],
      [199, 292, 15], [250, 278, 22], [281, 261, 17], [324, 266, 20],
      [362, 275, 24], [401, 293, 20], [433, 300, 25], [464, 307, 16],
      [47, 149, 25], [70, 140, 20], [89, 120, 16], [416, 153, 22], [448, 179, 26], [459, 196, 18]]) {
      tree(ctx, x, y, h, noise(x), x % 3 === 0);
    }
    // Storm pipe mouths and the single watershed outlet.
    ellipse(ctx, 302, 216, 6, 3.7, '#1b383c', '#c2c8a3', 1);
    ellipse(ctx, 357, 226, 6, 3.7, '#1b383c', '#c2c8a3', 1);
    poly(ctx, [[447, 267], [466, 269], [460, 264]], null, '#def5df', 2);
    poly(ctx, [[466, 269], [458, 272]], null, '#def5df', 2);
    const atmosphere = ctx.createRadialGradient(238, 137, 30, 238, 137, 260);
    atmosphere.addColorStop(0, '#a8ddbf00');
    atmosphere.addColorStop(.67, '#102f3700');
    atmosphere.addColorStop(1, '#102f375f');
    ctx.fillStyle = atmosphere;
    ctx.fillRect(0, 0, W, H);
  }

  function fitted(canvas, width, height) {
    const cssWidth = canvas.clientWidth, cssHeight = canvas.clientHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    if (!cssWidth || !cssHeight) return null;
    const px = Math.round(cssWidth * dpr), py = Math.round(cssHeight * dpr);
    if (canvas.width !== px || canvas.height !== py) {
      canvas.width = px;
      canvas.height = py;
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(px / width, 0, 0, py / height, 0, 0);
    return ctx;
  }

  function makeMap(canvas) {
    const base = document.createElement('canvas');
    base.width = W * 2;
    base.height = H * 2;
    const bg = base.getContext('2d');
    bg.scale(2, 2);
    let coverKey = '';
    return (types, result, time, phase, selected, depth) => {
      const ctx = fitted(canvas, W, H);
      if (!ctx) return;
      const key = types.join();
      if (key !== coverKey) {
        coverKey = key;
        mapBackdrop(bg, types);
      }
      ctx.drawImage(base, 0, 0, W, H);
      const tick = Math.floor(time);
      const rain = time < stormLength ? Math.min(1, result.rain[tick + 1] / 1.5 + .15) : 0;
      const discharge = result.flow[tick];
      ctx.lineCap = 'round';
      for (let i = 0; i < 16; i++) {
        const u = fract(i / 16 + phase * (.028 + Math.min(8, discharge) * .004));
        const [x, y] = river(u);
        const offset = (i % 3 - 1) * 6;
        poly(ctx, [[x - 4, y + offset], [x + 6, y + offset + 1]], null, '#baf6eea0', 1.05 + Math.min(1.2, discharge * .09));
      }
      if (selected != null) {
        const [u, v] = blocks[selected];
        ground(ctx, u, v, 1.07, 1.08, '#c9f2a01c', '#e9f3b6');
        ctx.setLineDash([4, 4]);
        poly(ctx, routes[selected], null, '#d7f5ac', 2.2);
        ctx.setLineDash([]);
      }
      for (let i = 0; i < result.tiles.length; i++) {
        const { storage, soaking, outgoing } = result.tiles[i];
        const stored = storage[tick];
        if (stored > .08 && types[i] !== 'roof') {
          const [x, y] = project(blocks[i][0] + .59, blocks[i][1] + .65);
          const radius = 6 + Math.min(17, stored * 2.4);
          ellipse(ctx, x, y, radius, radius * .43, '#b6f1cb20', '#b4efceab', .95);
        }
        if (soaking[tick] > .01 && rain) {
          const [x, y] = project(blocks[i][0] + .51, blocks[i][1] + .63);
          const progress = fract(phase * 1.3 + i * .17);
          ellipse(ctx, x, y, 4 + progress * 13, 2 + progress * 6, null, `rgba(215,255,206,${.72 * (1 - progress)})`, 1.2);
        }
        for (let j = 0; j < 5; j++) {
          const f = fract(j / 5 + phase * .78 / delays[i] + i * .41);
          const entry = tick - Math.floor(f * delays[i]);
          if ((outgoing[entry] || 0) < .09 + j * .13) continue;
          const [x, y] = travel[i](f);
          const radius = 1.55 + Number(i === selected) * .6;
          ellipse(ctx, x, y, radius * 2, radius * 2, '#a3ffe046');
          ellipse(ctx, x, y, radius, radius, '#d9fff3');
        }
      }
      if (rain) {
        ctx.beginPath();
        for (let i = 0; i < 100; i++) {
          if (noise(i + 966) > rain) continue;
          const y = fract(noise(i + 5) + phase * (.42 + noise(i) * .4)) * 303;
          const x = fract(noise(i + 80) + phase * .035) * 505 - 10;
          if (y < 20) continue;
          ctx.moveTo(x, y);
          ctx.lineTo(x + 3.2, y + 8 + depth / 16);
        }
        ctx.strokeStyle = '#caf7ee70';
        ctx.lineWidth = 1.05;
        ctx.stroke();
      }
    };
  }

  function plot(canvas, a, b, time) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    const ctx = fitted(canvas, w, h);
    if (!ctx) return;
    const css = getComputedStyle(document.body);
    const ink = css.color, outline = css.getPropertyValue('--rain-line').trim();
    const left = 29, right = w - 13, top = 16, bottom = h - 28;
    const ceiling = Math.max(2, Math.ceil(Math.max(a.peak, b.peak) / 2) * 2);
    const x = t => left + (right - left) * t / duration;
    const y = rate => bottom - (bottom - top) * rate / ceiling;
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = css.getPropertyValue('--rain-paper').trim();
    ctx.fillRect(left, top, x(stormLength) - left, bottom - top);
    ctx.save();
    ctx.beginPath();
    ctx.rect(left, top, x(stormLength) - left, bottom - top);
    ctx.clip();
    ctx.globalAlpha = .55;
    for (let n = left - h; n < x(stormLength); n += 11) poly(ctx, [[n, bottom], [n + h, top]], null, outline);
    ctx.restore();
    ctx.font = '700 14px Nunito, system-ui, sans-serif';
    ctx.textAlign = 'end';
    ctx.textBaseline = 'middle';
    for (const rate of [0, ceiling / 2, ceiling]) {
      poly(ctx, [[left, y(rate)], [right, y(rate)]], null, outline);
      ctx.fillStyle = ink;
      ctx.fillText(rate, left - 5, y(rate));
    }
    ctx.textAlign = 'center';
    for (let t = 0; t <= duration; t += 20) {
      ctx.fillStyle = ink;
      ctx.fillText(t, x(t), bottom + 15);
    }
    const lines = [[a, css.getPropertyValue('--curve-a').trim(), []], [b, css.getPropertyValue('--curve-b').trim(), [5, 4]]];
    for (const [series, color, dash] of lines) {
      ctx.setLineDash(dash);
      ctx.globalAlpha = .43;
      poly(ctx, series.flow.map((rate, t) => [x(t), y(rate)]), null, color, 1.75);
      ctx.globalAlpha = 1;
      const done = Math.floor(time);
      const current = lerp(series.flow[done], series.flow[Math.min(duration, done + 1)], time - done);
      const shown = series.flow.slice(0, done + 1).map((rate, t) => [x(t), y(rate)]);
      shown.push([x(time), y(current)]);
      poly(ctx, shown, null, color, 2.8);
      ctx.setLineDash([]);
      ellipse(ctx, x(time), y(current), 3.6, 3.6, color, css.getPropertyValue('--surface').trim(), 1.2);
    }
    poly(ctx, [[x(time), top], [x(time), bottom]], null, ink + (ink.startsWith('#') ? '66' : ''), .8);
  }

  function stream(canvas, speed, progress) {
    const w = 600, h = 202;
    const ctx = fitted(canvas, w, h);
    if (!ctx) return;
    const waterline = [[-12, 85], [118, 82], [223, 91], [348, 83], [486, 85], [619, 76]];
    const bed = [[-12, 144], [98, 155], [224, 163], [342, 169], [476, 157], [619, 151]];
    const alongBed = measured(bed);
    ctx.fillStyle = gradient(ctx, 0, h, '#143239', '#254e4b');
    ctx.fillRect(0, 0, w, h);
    poly(ctx, [...bed, [608, 204], [-10, 204]], gradient(ctx, 142, h, '#a58e6a', '#605445'));
    poly(ctx, [...waterline, ...[...bed].reverse()], gradient(ctx, 80, 171, '#437f82', '#28626a'));
    curve(ctx, waterline, '#b6ebd5', 2.5);
    curve(ctx, bed, '#a9af83', 2);
    for (let i = 0; i < 64; i++) {
      const [x, y] = alongBed(noise(i + 36));
      ellipse(ctx, x, y + 4 + 27 * noise(i + 401), 1.8 + 4.7 * noise(i + 82), 1.5 + 1.5 * noise(i), i % 4 ? '#d7c09580' : '#594d42');
    }
    for (let i = 0; i < 12; i++) {
      const x = fract(i / 12 + progress * speed * .21) * w;
      const y = 93 + noise(i + 6) * 37;
      poly(ctx, [[x - 12, y], [x + 14, y]], null, '#9cdbcc7d', 1.1);
    }
    // Both start at 0 m. The diagram is 8 m long and sand reaches the bed in 2 s.
    const settle = 2 * speed / 8;
    const track = fraction => lerp(48, 552, fraction);
    const sandAt = fraction => {
      const x = track(Math.min(settle, fraction));
      const index = bed.findIndex(point => point[0] >= x);
      const [[x0, y0], [x1, y1]] = bed.slice(index - 1, index + 1);
      return [x, lerp(100, lerp(y0, y1, (x - x0) / (x1 - x0)) - 7, Math.min(1, fraction / settle) ** 1.38)];
    };
    const sand = sandAt(progress);
    const dissolved = [track(progress), 115];
    const markerScale = Math.max(1, 470 / canvas.clientWidth);
    const [targetX, targetY] = sandAt(settle);
    const size = 6 * markerScale;
    poly(ctx, [[targetX, targetY - size], [targetX + size, targetY], [targetX, targetY + size], [targetX - size, targetY], [targetX, targetY - size]], null, '#fff3bd', 2);
    ctx.setLineDash([5, 5]);
    poly(ctx, Array.from({ length: 12 }, (_, i) => sandAt(i * Math.min(progress, settle) / 11)), null, '#ffd593', 2);
    poly(ctx, [[48, 115], dissolved], null, '#c3f9e6', 2);
    ctx.setLineDash([]);
    poly(ctx, [[sand[0], sand[1] - 8 * markerScale], [sand[0] + 8 * markerScale, sand[1] + 6 * markerScale], [sand[0] - 8 * markerScale, sand[1] + 6 * markerScale]], '#ffd09a', '#3f4139', 1.8);
    for (const [dx, dy, radius] of [[-14, 6, 5.5], [0, -3, 7], [13, 5, 4.5]]) {
      ellipse(ctx, dissolved[0] + dx * markerScale, dissolved[1] + dy * markerScale, radius * markerScale, radius * markerScale, '#214f56', '#dbfff0', 2.2);
    }
  }

  const gardenCapacity = 8;
  function garden(canvas, volume) {
    const width = 520, height = 236;
    const ctx = fitted(canvas, width, height);
    if (!ctx) return;
    ctx.fillStyle = gradient(ctx, 0, height, '#16383e', '#2d5148');
    ctx.fillRect(0, 0, width, height);
    const soil = [[0, 80], [104, 80], [127, 105], [182, 165], [335, 165], [399, 111], [438, 89], [520, 89]];
    poly(ctx, [...soil, [520, 237], [0, 237]], gradient(ctx, 86, 221, '#9a805f', '#655543'));
    poly(ctx, [[0, 80], [104, 80], [128, 106], [114, 114], [95, 98], [0, 98]], '#4a625d', '#b2b9a3', 2);
    poly(ctx, [[398, 110], [438, 89], [520, 89], [520, 102], [442, 102], [400, 122]], '#646e5c', '#a1b39a', 2);
    poly(ctx, soil.slice(2, 6), null, '#adc782', 4);
    for (let i = 0; i < 110; i++) {
      const x = noise(i + 90) * width, y = 112 + noise(i + 774) * 123;
      if (y < 169 && x > 112 && x < 407) continue;
      ellipse(ctx, x, y, 1 + noise(i + 65) * 3, .7 + noise(i + 343), i % 3 ? '#d0b18a78' : '#453e39');
    }
    for (const [x, y, h] of [[142, 120, 43], [157, 136, 31], [370, 135, 42], [386, 120, 49]]) {
      for (const f of [-1, -.45, .4, 1]) {
        const stem = [[x, y], [x + f * 4, y - h * .55], [x + f * 15, y - h]];
        curve(ctx, stem, '#a9cb7d', 2.5);
        ellipse(ctx, ...stem[2], 2.4, 4.2, f > 0 ? '#e4d194' : '#8cae6c');
      }
    }
    const held = Math.min(gardenCapacity, volume);
    if (held > 0) {
      const surface = 165 - held / gardenCapacity * 54;
      const left = lerp(182, 127, (165 - surface) / 60);
      const right = lerp(335, 399, (165 - surface) / 54);
      poly(ctx, [[left, surface], [right, surface], [335, 165], [182, 165]], gradient(ctx, surface, 165, '#7adecb', '#328584'));
      poly(ctx, [[left, surface], [right, surface]], null, '#d5fff0', 2);
      for (let i = 0; i < 3; i++) {
        const x = 199 + i * 45;
        poly(ctx, [[x, surface + 5], [x + 25, surface + 5]], null, '#c9ffed76', 1);
      }
      for (const x of [213, 258, 303]) {
        ctx.setLineDash([4, 4]);
        poly(ctx, [[x, 173], [x, 208]], null, '#b5efdb', 2);
        ctx.setLineDash([]);
        poly(ctx, [[x - 5, 202], [x, 208], [x + 5, 202]], null, '#b5efdb', 2);
      }
      poly(ctx, [[36, 69], [98, 69], [133, 103]], null, '#b7f6e4', 3);
      poly(ctx, [[125, 101], [133, 103], [131, 95]], null, '#b7f6e4', 2);
    }
    if (volume > gardenCapacity) {
      poly(ctx, [[355, 113], [398, 111], [431, 113], [472, 129], [505, 131]], null, '#7adecb', 4);
      poly(ctx, [[497, 125], [505, 131], [497, 137]], null, '#b7f6e4', 2);
    }
  }
  window.UrbanRainScenes = { W, H, markers, makeMap, plot, stream, garden, gardenCapacity };
})();
