(() => {
  'use strict';

  const TAU = 2 * Math.PI;
  const GOLD = '#ffd284';
  const MINT = '#80e8ce';
  const SKY = '#111f2f';
  const SWING_F0 = 0.55;
  const SWING_DAMPING = 0.14;
  const TOWER_F0 = 0.40;

  function line(ctx, points, color, width = 1, dash = []) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function dot(ctx, x, y, r, color) {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function polygon(ctx, points, color) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function rounded(ctx, x, y, w, h, r, color) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function gradient(ctx, x, y, radius, inner, outer) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
    g.addColorStop(0, inner);
    g.addColorStop(1, outer);
    return g;
  }

  function makeLayer(width, height, paint) {
    const layer = document.createElement('canvas');
    layer.width = width;
    layer.height = height;
    paint(layer.getContext('2d'));
    return layer;
  }

  function swingResponse(f) {
    const r = f / SWING_F0;
    return 10 / Math.hypot(1 - r * r, 2 * SWING_DAMPING * r);
  }

  function swingMotion(f, phase, t = 0, angle, velocity) {
    const omega = TAU * SWING_F0;
    const drive = TAU * f;
    const decay = omega * SWING_DAMPING;
    const damped = Math.sqrt(omega * omega - decay * decay);
    const ratio = f / SWING_F0;
    const lag = Math.atan2(2 * SWING_DAMPING * ratio, 1 - ratio * ratio);
    const amplitude = swingResponse(f);
    const steadyAngle = at => amplitude * Math.sin(at - lag);
    const steadySpeed = at => amplitude * drive * Math.cos(at - lag);
    const next = (phase + drive * t) % TAU;
    const a = (angle ?? steadyAngle(phase)) - steadyAngle(phase);
    const b = ((velocity ?? steadySpeed(phase)) - steadySpeed(phase) + decay * a) / damped;
    const cos = Math.cos(damped * t), sin = Math.sin(damped * t);
    const envelope = Math.exp(-decay * t);
    const offset = a * cos + b * sin;
    return {
      phase: next,
      angle: steadyAngle(next) + envelope * offset,
      velocity: steadySpeed(next) + envelope * (damped * (-a * sin + b * cos) - decay * offset)
    };
  }

  function park(ctx) {
    const sky = ctx.createLinearGradient(0, 0, 0, 360);
    sky.addColorStop(0, '#132639');
    sky.addColorStop(1, '#315051');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 640, 360);
    ctx.fillStyle = gradient(ctx, 505, 88, 180, '#86807970', '#86807900');
    ctx.fillRect(0, 0, 640, 360);
    dot(ctx, 510, 80, 32, '#f8ca85');
    dot(ctx, 503, 89, 3, '#e4ab7457');
    dot(ctx, 524, 67, 5, '#e4ab7457');
    for (let i = 0; i < 25; i++) {
      dot(ctx, (i * 113 + 26) % 630, (i * 43 + 13) % 155, i % 4 ? 1 : 1.7, '#f5e5b473');
    }
    polygon(ctx, [[0,213],[60,188],[116,185],[169,204],[221,190],[300,175],[355,194],[435,188],[496,208],[562,189],[640,215],[640,360],[0,360]], '#254449');
    polygon(ctx, [[0,246],[65,226],[140,236],[194,224],[254,238],[327,213],[403,220],[467,237],[542,219],[640,237],[640,360],[0,360]], '#213b40');
    ctx.fillStyle = '#172e35';
    ctx.fillRect(0, 294, 640, 66);
    for (const [x, y, scale] of [[62, 277, 1], [26, 292, .68], [567, 290, .72], [607, 285, 1]]) {
      line(ctx, [[x, y - 69 * scale], [x, y + 14]], '#36584f', 5 * scale);
      for (let i = 0; i < 3; i++) {
        const yy = y - (83 - 20 * i) * scale;
        const w = (15 + i * 5) * scale;
        polygon(ctx, [[x, yy - 15 * scale], [x + w, yy + 19 * scale], [x - w, yy + 19 * scale]], '#2c5250');
      }
    }
    ctx.save();
    ctx.scale(1, .23);
    dot(ctx, 320, 1410, 172, '#13262d');
    ctx.restore();
    ctx.lineCap = 'round';
    line(ctx, [[131, 296], [177, 82], [219, 296]], '#0b1d29', 12);
    line(ctx, [[420, 296], [462, 82], [508, 296]], '#0b1d29', 12);
    line(ctx, [[137, 296], [177, 82], [215, 296]], '#82add0', 6);
    line(ctx, [[425, 296], [462, 82], [503, 296]], '#6999b3', 6);
    line(ctx, [[177, 82], [462, 82]], '#a6c6db', 9);
    line(ctx, [[320, 102], [320, 285]], '#b1cfc67d', 1.5, [4, 8]);
    ctx.beginPath();
    ctx.arc(320, 86, 172, Math.PI * .30, Math.PI * .70);
    ctx.strokeStyle = '#7bafa566';
    ctx.setLineDash([4, 8]);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);
  }

  let parkLayer;
  function drawSwing(ctx, angle, bound, push) {
    parkLayer ||= makeLayer(640, 360, park);
    ctx.drawImage(parkLayer, 0, 0);
    const radians = angle * Math.PI / 180;
    const x = 320 + Math.sin(radians) * 168;
    const y = 86 + Math.cos(radians) * 168;
    if (bound) {
      const edge = bound * Math.PI / 180;
      ctx.beginPath();
      ctx.arc(320, 86, 172, Math.PI / 2 - edge, Math.PI / 2 + edge);
      ctx.strokeStyle = '#80e8ce9d';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      for (const side of [-1, 1]) {
        dot(ctx, 320 + side * Math.sin(edge) * 172, 86 + Math.cos(edge) * 172, 4, MINT);
      }
    }
    line(ctx, [[294, 87], [x - 30, y]], '#e4f3e9', 3);
    line(ctx, [[346, 87], [x + 30, y]], '#e4f3e9', 3);
    dot(ctx, 294, 82, 5, '#243e52');
    dot(ctx, 346, 82, 5, '#243e52');
    rounded(ctx, x - 35, y - 2, 70, 13, 5, '#553a36');
    rounded(ctx, x - 37, y - 5, 74, 9, 5, GOLD);
    if (Math.abs(push) > 0.08) {
      const dir = Math.sign(push);
      const tail = x - dir * (48 + 37 * Math.abs(push));
      const head = x - dir * 43;
      line(ctx, [[tail, y - 16], [head, y - 16]], GOLD, 2.5);
      polygon(ctx, [[head + dir * 5, y - 16], [head - dir * 7, y - 23], [head - dir * 7, y - 9]], GOLD);
    }
  }

  function drawResponse(ctx, current) {
    const w = 520, h = 180;
    ctx.clearRect(0, 0, w, h);
    const px = f => 12 + (f - .25) / .7 * (w - 24);
    const py = a => h - 9 - a / 40 * (h - 18);
    for (const a of [0, 20, 40]) line(ctx, [[12, py(a)], [w - 12, py(a)]], '#89a8b452', 1.4);
    const curve = Array.from({ length:141 }, (_, i) => {
      const f = .25 + i * .005;
      return [px(f), py(swingResponse(f))];
    });
    const fade = ctx.createLinearGradient(0, 10, 0, h);
    fade.addColorStop(0, '#80e8ce6b');
    fade.addColorStop(1, '#80e8ce0b');
    polygon(ctx, [[12, py(0)], ...curve, [px(.95), py(0)]], fade);
    line(ctx, curve, MINT, 3);
    dot(ctx, px(current), py(swingResponse(current)), 7, GOLD);
  }

  function waveStage(ctx) {
    ctx.fillStyle = gradient(ctx, 325, 140, 400, '#21434e', SKY);
    ctx.fillRect(0, 0, 640, 310);
    for (let x = 24; x < 640; x += 24) {
      for (let y = 22; y < 310; y += 22) dot(ctx, x, y, 1, '#a2d8dc3a');
    }
  }

  let waveLayer;
  function drawWave(ctx, mode, tube, phase) {
    waveLayer ||= makeLayer(640, 310, waveStage);
    ctx.drawImage(waveLayer, 0, 0);
    const x0 = 54, width = 526, center = 155, amp = 77;
    const shape = s => Math.sin(mode * Math.PI * s / (tube ? 2 : 1));
    line(ctx, [[x0, center], [x0 + width, center]], '#b9d8df77', 1.5, [5, 8]);
    if (tube) {
      line(ctx, [[x0 + width, 72], [x0, 72], [x0, 238], [x0 + width, 238]], '#a6bccf', 5);
      for (let i = 0; i <= 30; i++) {
        const s = i / 30;
        for (let j = 0; j < 4; j++) {
          const x = x0 + width * s + 6 + 13 * shape(s) * phase;
          dot(ctx, x, 100 + 29 * j + 2 * Math.sin(i * 6 + j), 2.6, '#b3f4e7aa');
        }
      }
    } else {
      rounded(ctx, x0 - 12, center - 32, 14, 64, 5, '#9badbe');
      rounded(ctx, x0 + width - 2, center - 32, 14, 64, 5, '#9badbe');
    }
    const signal = [];
    const envelopes = [[], []];
    for (let i = 0; i <= 150; i++) {
      const s = i / 150;
      const x = x0 + s * width, y = amp * shape(s);
      signal.push([x, center - y * phase]);
      envelopes[0].push([x, center - Math.abs(y)]);
      envelopes[1].push([x, center + Math.abs(y)]);
    }
    for (const envelope of envelopes) line(ctx, envelope, '#aeefd05c', 1.6, [5, 7]);
    if (!tube) {
      line(ctx, signal, '#80e8ce33', 10);
      line(ctx, signal, MINT, 4);
    }
    const loops = tube ? mode / 2 : mode;
    for (let j = 0; j <= loops; j++) {
      const nx = x0 + j / loops * width;
      dot(ctx, nx, center, 6.5, GOLD);
      dot(ctx, nx, center, 3.5, SKY);
      if (j + .5 <= loops) {
        const ax = x0 + (j + .5) / loops * width;
        polygon(ctx, [[ax,center-8],[ax+7,center],[ax,center+8],[ax-7,center]], MINT);
      }
    }
  }

  const PLATE_WIDTH = 500, PLATE_HEIGHT = 430;
  const PLATE_RADIUS = 186;
  const PLATE_CENTER = [250, 216];
  const PLATE_FIELDS = [
    (x, y) => Math.cos(Math.PI * x) - Math.cos(Math.PI * y),
    (x, y) => Math.cos(2 * Math.PI * x) - Math.cos(2 * Math.PI * y),
    (x, y) => Math.cos(Math.PI * x) * Math.cos(3 * Math.PI * y) -
      Math.cos(3 * Math.PI * x) * Math.cos(Math.PI * y),
    (x, y) => Math.cos(2 * Math.PI * x) * Math.cos(4 * Math.PI * y) -
      Math.cos(4 * Math.PI * x) * Math.cos(2 * Math.PI * y)
  ];

  function plateField(circle, mode, x, y) {
    if (!circle) return PLATE_FIELDS[mode](x * .5 + .5, y * .5 + .5);
    const r = Math.hypot(x, y), a = Math.atan2(y, x);
    if (mode === 0) return r - .61;
    if (mode === 1) return r ** 3 * Math.sin(3 * a);
    if (mode === 2) return (r - .55) * r ** 2 * Math.cos(2 * a);
    return (r - .36) * (r - .73) * r ** 3 * Math.cos(3 * a);
  }

  function scatter(circle, count) {
    return Array.from({ length: count }, () => {
      if (!circle) return [1.96 * Math.random() - .98, 1.96 * Math.random() - .98];
      const a = TAU * Math.random(), r = .98 * Math.sqrt(Math.random());
      return [r * Math.cos(a), r * Math.sin(a)];
    });
  }

  const contours = new Map();
  function nodalPoints(circle, mode) {
    const key = [circle, mode].join('-');
    if (contours.has(key)) return contours.get(key);
    const points = [];
    const step = 2 / 190;
    for (let i = 0; i < 190; i++) {
      for (let j = 0; j < 190; j++) {
        const x = -1 + i * step, y = -1 + j * step;
        const z = plateField(circle, mode, x, y);
        // Neighboring cells must use the same edge coordinates, including on the plate axes.
        for (const [nx, ny] of [[-1 + (i + 1) * step, y], [x, -1 + (j + 1) * step]]) {
          const next = plateField(circle, mode, nx, ny);
          if ((z <= 0) !== (next <= 0)) {
            const a = z / (z - next);
            const point = [x + a * (nx - x), y + a * (ny - y)];
            if (!circle || Math.hypot(...point) < .99) points.push(point);
          }
        }
      }
    }
    contours.set(key, points);
    return points;
  }

  function settle(circle, mode, starts) {
    const nodes = nodalPoints(circle, mode);
    return starts.map(([x, y]) => {
      let best = nodes[0], nearest = Infinity;
      for (const node of nodes) {
        const [nx, ny] = node;
        const distance = (x - nx) ** 2 + (y - ny) ** 2;
        if (distance < nearest) {
          best = node;
          nearest = distance;
        }
      }
      const [tx, ty] = best.map(value => value * .984 + (Math.random() - .5) * .023);
      return [tx, ty];
    });
  }

  function plateStage(ctx, circle) {
    const [x, y] = PLATE_CENTER, r = PLATE_RADIUS;
    ctx.fillStyle = gradient(ctx, x, y, 310, '#283845', '#0d1722');
    ctx.fillRect(0, 0, PLATE_WIDTH, PLATE_HEIGHT);
    for (const radius of [202, 209]) {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, TAU);
      ctx.strokeStyle = '#c3d0cc26';
      ctx.stroke();
    }
    for (let i = 0; i < 48; i++) {
      const angle = i * TAU / 48;
      const point = r => [x + r * Math.cos(angle), y + r * Math.sin(angle)];
      line(ctx, [point(i % 4 ? 202 : 197), point(209)], '#c3d0cc3b');
    }
    const rim = ctx.createLinearGradient(x-r, y-r, x+r, y+r);
    rim.addColorStop(0, '#bdb89d');
    rim.addColorStop(.5, '#5c6564');
    rim.addColorStop(1, '#aab9b2');
    const face = gradient(ctx, x-55, y-65, 340, '#34414b', '#161d2c');
    ctx.shadowColor = '#080b16';
    ctx.shadowBlur = 21;
    ctx.shadowOffsetY = 8;
    if (circle) dot(ctx, x, y, r + 6, rim);
    else rounded(ctx, x-r-6, y-r-6, 2*r+12, 2*r+12, 15, rim);
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    if (circle) dot(ctx, x, y, r, face);
    else rounded(ctx, x-r, y-r, 2*r, 2*r, 10, face);
    for (const [dx,dy] of [[-1,-1],[1,-1],[1,1],[-1,1]]) {
      const offset = r * (circle ? .665 : .91);
      dot(ctx, x + dx * offset, y + dy * offset, 4, '#202639');
      dot(ctx, x + dx * offset, y + dy * offset - 1, 2, '#ad9fb8');
    }
  }

  const plateLayers = new Map();
  const guideLayers = new Map();
  function drawPlate(ctx, circle, mode, starts, targets, progress, elapsed, guides) {
    if (!plateLayers.has(circle)) {
      plateLayers.set(circle, makeLayer(PLATE_WIDTH, PLATE_HEIGHT, c => plateStage(c, circle)));
    }
    ctx.drawImage(plateLayers.get(circle), 0, 0);
    const [cx, cy] = PLATE_CENTER;
    const r = PLATE_RADIUS;
    ctx.save();
    ctx.beginPath();
    if (circle) ctx.arc(cx, cy, r, 0, TAU);
    else ctx.roundRect(cx-r, cy-r, r*2, r*2, 10);
    ctx.clip();
    if (guides) {
      const key = [circle, mode].join('-');
      if (!guideLayers.has(key)) {
        guideLayers.set(key, makeLayer(PLATE_WIDTH, PLATE_HEIGHT, layer => {
          for (const [x, y] of nodalPoints(circle, mode)) {
            dot(layer, cx + x * r, cy + y * r, 2.2, '#80e8cea8');
          }
        }));
      }
      ctx.drawImage(guideLayers.get(key), 0, 0);
    }
    for (const [shade, color] of ['#c99464', '#ffd284', '#ffebb9'].entries()) {
      ctx.beginPath();
      for (let i = shade; i < starts.length; i += 3) {
        const t = Math.min(1, progress * (1.30 - (i % 13) * .022));
        const ease = 1 - (1 - t) ** 3;
        const [x, y] = starts[i], [tx, ty] = targets?.[i] || starts[i];
        const jitter = (1 - t) * Math.sin(i * 17 + elapsed * 19) * (progress ? 1.9 : 0);
        const px = cx + (x + (tx - x) * ease) * r + jitter;
        const py = cy + (y + (ty - y) * ease) * r - jitter;
        const size = 0.85 + (i % 5) * 0.19;
        ctx.moveTo(px + size, py);
        ctx.arc(px, py, size, 0, TAU);
      }
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
    dot(ctx, cx, cy, 6, '#171b2a');
    dot(ctx, cx, cy - 1, 3.5, '#d2bbd4');
  }

  function multiply([a,b], [c,d]) { return [a*c - b*d, a*d + b*c]; }
  function divide([a,b], [c,d]) {
    const norm = c*c + d*d;
    return [(a*c + b*d) / norm, (b*c - a*d) / norm];
  }

  function towerResponse(f, attached) {
    const left = [0, -12];
    if (!attached) return { left, right:left, ball:left };
    // Steady-state solution of a wind-driven tower coupled to a damped moving mass.
    // Units are scaled so the tower alone has a 12 cm response at its own natural frequency.
    const massRatio = 0.10;
    const damping = 0.13;
    const ratio = f / TOWER_F0;
    const coupling = [massRatio * ratio ** 2, 2 * massRatio * damping * ratio];
    const movingMass = [coupling[0] - massRatio, coupling[1]];
    const correction = divide(multiply(coupling, coupling), movingMass);
    const right = divide([.96, 0], [coupling[0] - correction[0], .08 + coupling[1] - correction[1]]);
    return { left, right, ball: multiply(right, divide(coupling, movingMass)) };
  }

  function city(ctx) {
    ctx.fillStyle = gradient(ctx, 330, 115, 440, '#315868', '#162838');
    ctx.fillRect(0, 0, 640, 350);
    for (let i = 0; i < 28; i++) {
      const x = i * 27 - 14, h = 28 + (i * 19 % 58);
      ctx.fillStyle = i % 2 ? '#203b4a' : '#294653';
      ctx.fillRect(x, 319 - h, 23, h);
      for (let y = 326 - h; y < 311; y += 12) {
        ctx.fillStyle = '#c8c58e52';
        ctx.fillRect(x + 5, y, 3, 4);
        ctx.fillRect(x + 14, y, 3, 4);
      }
    }
    ctx.fillStyle = '#111f2f';
    ctx.fillRect(0, 319, 640, 31);
    line(ctx, [[320, 24], [320, 315]], '#b4c4d15a', 1.5, [5, 8]);
    for (let i = 0; i < 8; i++) {
      const x = 44 + i * 77, y = 40 + (i * 21 % 61);
      line(ctx, [[x, y], [x + 37, y]], '#b2d7de66', 1.5);
    }
  }

  function drawBuilding(ctx, x, offset, ball, attached, color) {
    const base = 318;
    const move = y => x + offset * ((base - y) / 240) ** 1.5;
    const widths = [114, 111, 105, 99, 93, 85, 76, 61];
    line(ctx, [[x, 39], [x, base]], '#e2edf17a', 1, [5, 7]);
    for (const [i, w] of widths.entries()) {
      const y = base - 18 - i * 28;
      const top = move(y - 18), bottom = move(y + 18);
      polygon(ctx, [[top-w/2,y-18],[top+w/2,y-18],[bottom+w*.48,y+18],[bottom-w*.48,y+18]], '#203643');
      line(ctx, [[top-w/2,y-18],[top+w/2,y-18],[bottom+w*.48,y+18]], color, 2);
      line(ctx, [[top-w/2,y-18],[bottom-w*.48,y+18]], color, 2);
      for (let j = -2; j <= 2; j++) {
        const wx = move(y) + j * w / 7;
        if (i !== 6 || Math.abs(j) > 1) rounded(ctx, wx-2, y-6, 4, 12, 1, '#b7d5d789');
      }
    }
    const tip = move(83);
    line(ctx, [[tip, 101], [tip + 0.12 * offset, 54]], color, 4);
    dot(ctx, tip + .12 * offset, 54, 3.8, GOLD);
    if (attached) {
      const y = 132;
      const center = move(y);
      const px = center + Math.max(-21, Math.min(21, ball - (center - x)));
      rounded(ctx, center - 30, y - 20, 60, 42, 5, '#132332');
      line(ctx, [[center - 13, y - 19], [px, y + 3], [center + 13, y - 19]], '#ffd284b0', 1.5);
      dot(ctx, px, y + 3, 9.5, GOLD);
      dot(ctx, px - 2, y + 1, 2, '#fff0c4');
    }
    rounded(ctx, x-70, 318, 140, 5, 2, '#719ca9');
  }

  let cityLayer;
  const steady = ([real, imag], phase) => real * Math.cos(phase) - imag * Math.sin(phase);
  function drawTowers(ctx, response, attached, phase, still) {
    cityLayer ||= makeLayer(640, 350, city);
    ctx.drawImage(cityLayer, 0, 0);
    const displacement = z => (still ? Math.hypot(...z) : steady(z, phase)) * 2.8;
    drawBuilding(ctx, 160, displacement(response.left), 0, false, '#a6b9dc');
    drawBuilding(ctx, 480, displacement(response.right), displacement(response.ball), attached, MINT);
  }

  window.ResonanceModels = { swingResponse, swingMotion, drawSwing, drawResponse, drawWave, scatter, settle, drawPlate, towerResponse, drawTowers };
})();
