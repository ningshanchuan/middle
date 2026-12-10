/* Canvas artwork for the field notebook. Labels live in the accessible HTML. */
globalThis.ComplexScenes = (() => {
  'use strict';
  const M = ComplexModels;
  const { TAU, lerp, wrap, delta } = M;
  const W = M.worldW, H = M.worldH;

  function dot(ctx, x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TAU);
    ctx.fill();
  }

  function line(ctx, points, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
  }

  function shape(ctx, points, color) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function oval(ctx, x, y, rx, ry, fill, stroke) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, TAU);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  }

  function terrain(ctx, colors, seed, texture) {
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, colors[0]);
    g.addColorStop(1, colors[1]);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    const rng = M.random(seed);
    for (let i = 0; i < 175; i++) dot(ctx, rng() * W, rng() * H, .3 + rng() * 1.1, texture);
  }

  function banks(ctx) {
    terrain(ctx, ['#123843', '#0b2836'], 811, '#47727c');
    ctx.lineCap = 'round';
    for (let row = 0; row < 9; row++) {
      ctx.beginPath();
      for (let x = 0; x <= W; x += 6) {
        const y = 16 + row * 44 + 4.5 * Math.sin(x / 27 + row / 2) + 4 * Math.sin(x / 44);
        if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = row % 3 === 0 ? '#305663' : '#204652';
      ctx.lineWidth = 1.3;
      ctx.stroke();
    }
    const land = [
      [[-10, -10], [116, -10], [127, 31], [111, 68], [138, 133], [114, 190], [93, 223], [106, 277], [81, 345], [94, 400], [-10, 400]],
      [[W + 10, -10], [550, -10], [541, 42], [566, 84], [523, 138], [551, 184], [570, 245], [547, 307], [553, 355], [522, 400], [W + 10, 400]]
    ];
    land.forEach(path => {
      line(ctx, [...path, path[0]], '#2a6262', 17);
      line(ctx, [...path, path[0]], '#406d61', 7);
      shape(ctx, path, '#284948');
    });
    const rng = M.random(42);
    for (let i = 0; i < 70; i++) {
      const x = (i < 35 ? 0 : 579) + rng() * 82, y = rng() * H;
      dot(ctx, x, y, 2 + rng() * 5, i % 2 ? '#315651' : '#355c51');
      if (i % 3 === 0) line(ctx, [[x - 4, y + 2], [x, y - 7], [x + 4, y + 2]], '#648674', 1.4);
    }
    M.routes.forEach((path, route) => {
      line(ctx, path, '#061c29', 34);
      line(ctx, path, route === 0 ? '#789d8b' : '#a48a6c', 26);
      line(ctx, path, route === 0 ? '#3f665f' : '#745d4c', 20);
      ctx.setLineDash([2, 12]);
      line(ctx, path, route === 0 ? '#95b4a1' : '#b59574', 2);
      ctx.setLineDash([]);
    });
    nestIcon(ctx, 87, 135, 25);
    cookie(ctx, 575, 135, 20);
  }

  function nestIcon(ctx, x, y, radius) {
    dot(ctx, x, y, radius + 7, '#6d9f82');
    dot(ctx, x, y, radius, '#273e37');
    dot(ctx, x, y, radius * .64, '#48644b');
    dot(ctx, x, y, radius * .33, '#11292c');
    dot(ctx, x - radius * .57, y + radius * .41, 2.1, '#acbba0');
  }

  function cookie(ctx, x, y, radius) {
    dot(ctx, x + 2, y + 4, radius + 2, '#263a37');
    dot(ctx, x, y, radius, '#efbc71');
    dot(ctx, x - radius * .26, y - radius * .23, radius * .72, '#ffdb93');
    dot(ctx, x, y - radius * .46, radius * .14, '#755040');
    dot(ctx, x - radius * .44, y + radius * .28, radius * .13, '#755040');
    dot(ctx, x + radius * .40, y + radius * .31, radius * .15, '#755040');
  }

  function antIcon(ctx, x, y, angle, home, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale, scale);
    ctx.lineCap = 'round';
    line(ctx, [[-4, -6], [-1, -1], [3, -6]], '#eee3b9', 1.3);
    line(ctx, [[-4, 6], [-1, 1], [3, 6]], '#eee3b9', 1.3);
    oval(ctx, -4.5, 0, 4, 3.2, '#18343a');
    dot(ctx, 0, 0, 2.5, '#172c33');
    dot(ctx, 4, 0, 2.7, '#20323b');
    if (home) dot(ctx, 8, 0, 2.9, '#ffe0a0');
    ctx.restore();
  }

  function bridgeAnts(ctx, model, mix) {
    model.trails.forEach((trail, route) => {
      const path = M.routes[route];
      trail.forEach((scent, i) => {
        if (scent < .04) return;
        ctx.globalAlpha = Math.min(.94, .16 + scent * .025);
        const [x, y] = path[i];
        dot(ctx, x, y, Math.min(8, 2.6 + scent * .16), '#a3ffca');
      });
    });
    ctx.globalAlpha = 1;
    for (const ant of model.ants) {
      if (ant.idling && ant.previous === 0) {
        const radius = 16 + Math.abs(ant.lane);
        antIcon(ctx, 75 + radius * Math.cos(ant.angle), 136 + radius * Math.sin(ant.angle), ant.angle, false, .8);
        continue;
      }
      const path = M.routes[ant.route];
      const [lastX, lastY] = path[ant.previous];
      const [x, y] = path[ant.at];
      const heading = ant.at !== ant.previous ? Math.atan2(y - lastY, x - lastX) : 0;
      const dir = ant.home ? -1 : 1;
      antIcon(ctx, lerp(lastX, x, mix), lerp(lastY, y, mix) + (ant.lane + 2.5 * dir) * .53, heading, ant.home, .91);
    }
  }

  const cellW = W / M.gardenW, cellH = H / M.gardenH;
  const gardenPoint = i => [(i % M.gardenW + .5) * cellW, (Math.floor(i / M.gardenW) + .5) * cellH];

  function gardenGround(ctx) {
    terrain(ctx, ['#607d52', '#375d55'], 716, '#b2b78961');
    for (let i = 1; i < M.gardenW; i++) line(ctx, [[i * cellW, 0], [i * cellW, H]], '#c7e5af20', 1);
    for (let i = 1; i < M.gardenH; i++) line(ctx, [[0, i * cellH], [W, i * cellH]], '#c7e5af20', 1);
    const rng = M.random(400);
    for (let i = 0; i < 52; i++) {
      const x = rng() * W, y = rng() * H;
      line(ctx, [[x - 3, y - 4], [x, y], [x + 3, y - 5]], '#a0b88a73', 1.4);
    }
    nestIcon(ctx, ...gardenPoint(M.nest), 14);
  }

  function gardenAnts(ctx, model, mix, cursor) {
    model.trail.forEach((scent, i) => {
      if (scent < .11) return;
      ctx.globalAlpha = Math.min(.89, Math.sqrt(scent) * .37);
      dot(ctx, ...gardenPoint(i), Math.min(12, 2 + Math.sqrt(scent) * 3), '#abffbb');
    });
    ctx.globalAlpha = 1;
    for (const i of model.rocks) {
      const [x, y] = gardenPoint(i);
      shape(ctx, [[x - 9,y + 5],[x - 7,y - 6],[x + 2,y - 9],[x + 9,y - 3],[x + 8,y + 7]], '#223d45');
      shape(ctx, [[x - 8,y + 3],[x - 6,y - 6],[x + 2,y - 8],[x + 6,y - 2]], '#709091');
    }
    for (const i of model.food) cookie(ctx, ...gardenPoint(i), 8);
    for (const ant of model.ants) {
      const [lastX, lastY] = gardenPoint(ant.previous);
      const [x, y] = gardenPoint(ant.at);
      antIcon(ctx, lerp(lastX, x, mix), lerp(lastY, y, mix) + ant.offset, Math.atan2(y - lastY, x - lastX), ant.home, .73);
    }
    if (cursor !== null) {
      const [x, y] = gardenPoint(cursor);
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#fff';
      ctx.strokeRect(x - cellW / 2, y - cellH / 2, cellW, cellH);
    }
  }

  function sky(ctx, mode) {
    if (mode !== 'birds') {
      const colors = mode === 'fish' ? ['#18535c', '#0c2d48'] : ['#45445d', '#1f2b47'];
      terrain(ctx, colors, 593, '#e7f1ee44');
      return;
    }

    const dusk = ctx.createLinearGradient(0, 0, 60, H);
    dusk.addColorStop(0, '#101e37');
    dusk.addColorStop(.48, '#263b56');
    dusk.addColorStop(.76, '#685360');
    dusk.addColorStop(1, '#c38b72');
    ctx.fillStyle = dusk;
    ctx.fillRect(0, 0, W, H);

    const moon = ctx.createRadialGradient(506, 117, 17, 506, 117, 140);
    moon.addColorStop(0, '#ffe2b588');
    moon.addColorStop(.22, '#ffbc7b48');
    moon.addColorStop(1, '#ffbc7b00');
    ctx.fillStyle = moon;
    ctx.fillRect(0, 0, W, H);
    dot(ctx, 506, 117, 29, '#ffe8ba');
    oval(ctx, 501, 112, 9, 4, '#ebbc8a66');
    oval(ctx, 514, 126, 6, 3, '#ebbc8a66');

    const rng = M.random(593);
    for (let i = 0; i < 120; i++) {
      const x = rng() * W, y = rng() * 240;
      if (Math.hypot(x - 506, y - 117) > 35) dot(ctx, x, y, .3 + rng(), '#e7f1ee54');
    }
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(0, 290 + i * 17);
      ctx.bezierCurveTo(126, 294 + i * 16, 191, 354 + i * 19, 342, 326 + i * 14);
      ctx.bezierCurveTo(480, 302 + i * 9, 552, 269 + i * 20, W, 298 + i * 24);
      ctx.lineTo(W, H);
      ctx.lineTo(0, H);
      ctx.fillStyle = ['#4f495e', '#343d53', '#243347'][i];
      ctx.fill();
    }
  }

  function flock(ctx, model, mix) {
    const isFish = model.mode === 'fish', isSwarm = model.mode === 'swarm';
    const predator = model.predator;
    if (predator) {
      const x = wrap(predator.oldX + delta(predator.oldX, predator.x, W) * mix, W);
      const y = lerp(predator.oldY, predator.y, mix);
      ctx.setLineDash([5, 8]);
      ctx.lineWidth = 2;
      oval(ctx, x, y, 66, 66, '#f4b06e16', '#f2b789ae');
      ctx.setLineDash([]);
      shape(ctx, [[x + 17,y],[x - 10,y - 15],[x - 5,y],[x - 10,y + 15]], '#ffc584');
    }
    for (const a of model.agents) {
      const x = wrap(a.oldX + delta(a.oldX, a.x, W) * mix, W);
      const y = wrap(a.oldY + delta(a.oldY, a.y, H) * mix, H);
      let from = [x, y];
      if (!isSwarm) a.wake.forEach((to, i) => {
        if (Math.abs(to[0] - from[0]) > 60 || Math.abs(to[1] - from[1]) > 60) return;
        ctx.globalAlpha = .37 * (1 - i / a.wake.length);
        line(ctx, [from, to], a.index === 0 ? '#ffebb9' : '#98e7df', a.index === 0 ? 2.8 : 1.3);
        from = to;
      });
      ctx.globalAlpha = 1;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(a.vy, a.vx));
      const color = a.index % 5 === 0 ? '#ffdfab' : '#b9eee4';
      if (isFish) {
        oval(ctx, 1, 0, 8, 3.5, color);
        shape(ctx, [[-4, 0],[-12,-4],[-11,4]], color);
      } else if (isSwarm) {
        dot(ctx, 0, 0, 4.2, color);
        line(ctx, [[-7,0],[2,0]], color, 1.3);
      } else {
        const wing = 7 + 3 * Math.sin((model.ticks + mix + a.index) / 3);
        const points = [[11,0],[3,-1],[-3,-wing],[-10,-wing*.72],[-5,-1],[-9,0],
          [-5,1],[-10,wing*.72],[-3,wing],[3,1]];
        shape(ctx, points, color);
        ctx.strokeStyle = '#071427';
        ctx.lineWidth = 1;
        ctx.stroke();
        if (a.index === 0) {
          ctx.lineWidth = 1.5;
          oval(ctx, 0, 0, 17, 13, null, '#fff1c1');
        }
      }
      ctx.restore();
    }
  }

  const trackX = 330, trackY = 193, trackRX = 244, trackRY = 139;
  function trafficGround(ctx) {
    terrain(ctx, ['#224a49', '#162f41'], 1282, '#92b4a456');
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 7; i++) oval(ctx, trackX, trackY, 174 - i * 14, 94 - i * 10, null, '#80b2a638');
    ctx.lineWidth = 49;
    oval(ctx, trackX, trackY, trackRX, trackRY, null, '#102939');
    ctx.lineWidth = 36;
    oval(ctx, trackX, trackY, trackRX, trackRY, null, '#42616a');
    ctx.lineWidth = 1.7;
    ctx.setLineDash([6, 13]);
    oval(ctx, trackX, trackY, trackRX, trackRY, null, '#bac9ba97');
    ctx.setLineDash([]);
    for (const t of [0, TAU / 4, TAU / 2, TAU * 3 / 4]) {
      const x = trackX + (trackRX - 36) * Math.cos(t), y = trackY + (trackRY - 30) * Math.sin(t);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(t + TAU / 4);
      shape(ctx, [[9,0],[-5,-6],[-1,0],[-5,6]], '#b5decd');
      ctx.restore();
    }
  }

  function traffic(ctx, model, mix) {
    model.cars.forEach((car, i) => {
      const t = (car.old + wrap(car.pos - car.old, M.roadLength) * mix) / M.roadLength * TAU;
      const x = trackX + trackRX * Math.cos(t), y = trackY + trackRY * Math.sin(t);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(Math.atan2(trackRY * Math.cos(t), -trackRX * Math.sin(t)));
      const slow = car.speed < M.slowSpeed;
      ctx.fillStyle = slow ? '#ffbe87' : i === 0 ? '#e5ceff' : '#a0dfdf';
      ctx.beginPath();
      ctx.roundRect(-12, -6, 24, 12, 4);
      ctx.fill();
      ctx.fillStyle = '#315361';
      ctx.fillRect(1, -5, 5, 10);
      if (slow) {
        line(ctx, [[-18,-4],[-14,-4]], '#fff6e0', 2.5);
        line(ctx, [[-18, 4],[-14, 4]], '#fff6e0', 2.5);
      }
      if (i === 0 || i === model.firstFollower) {
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.7;
        if (i !== 0) ctx.setLineDash([4, 2]);
        ctx.strokeRect(-14, -8, 28, 16);
      }
      ctx.restore();
    });
  }

  function spread(ctx, model) {
    const n = M.gridSize, size = 280, cell = size / n;
    ctx.clearRect(0, 0, size, size);
    for (let i = 0; i < model.cells.length; i++) {
      const x = (i % n + .5) * cell, y = (Math.floor(i / n) + .5) * cell;
      const state = model.cells[i];
      ctx.fillStyle = '#244752';
      ctx.fillRect(x - cell / 2 + .7, y - cell / 2 + .7, cell - 1.4, cell - 1.4);
      if (state === M.infectious) {
        line(ctx, [[x - 5,y],[x + 5,y]], '#ffc88f', 3.1);
        line(ctx, [[x,y - 5],[x,y + 5]], '#ffc88f', 3.1);
      } else if (state === M.removed) {
        ctx.lineWidth = 2.1;
        oval(ctx, x, y, 4.2, 4.2, null, '#b6d4cd');
      } else if (state === M.vaccinated) {
        shape(ctx, [[x,y - 6],[x + 6,y],[x,y + 6],[x - 6,y]], '#9bd9fa');
      } else {
        dot(ctx, x, y, 1.8, '#7eaaa7');
      }
    }
  }

  function canvasView(canvas, width, height) {
    const ctx = canvas.getContext('2d', { alpha: false });
    const backdrop = document.createElement('canvas');
    backdrop.width = width;
    backdrop.height = height;
    const bg = backdrop.getContext('2d');
    let key;
    return (ground, actors, id) => {
      const dpr = Math.min(devicePixelRatio || 1, 3);
      const pixels = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const rows = Math.max(1, Math.round(pixels * height / width));
      if (canvas.width !== pixels || canvas.height !== rows) {
        canvas.width = pixels;
        canvas.height = rows;
      }
      ctx.setTransform(pixels / width, 0, 0, rows / height, 0, 0);
      if (ground) {
        if (id !== key) {
          bg.clearRect(0, 0, width, height);
          ground(bg, id);
          key = id;
        }
        ctx.drawImage(backdrop, 0, 0);
      }
      actors(ctx);
    };
  }

  return { banks, bridgeAnts, gardenGround, gardenAnts, sky, flock, trafficGround, traffic, spread, canvasView };
})();
