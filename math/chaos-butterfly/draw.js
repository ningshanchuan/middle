(() => {
  'use strict';

  const { L, nextPopulation, SWING_HZ } = window.ChaosButterfly.models;

  const MINT = '#64f0c2', GOLD = '#ffd28e', PALE = '#c3dce3';
  const GRID = '#b8e2ec2b';
  const FONT = '700 14px "Segoe UI", "Microsoft YaHei", sans-serif';
  const TAU = Math.PI * 2;

  function surface(canvas) {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return null;
    const d = Math.min(2, window.devicePixelRatio || 1);
    if (canvas.width !== Math.round(w * d) || canvas.height !== Math.round(h * d)) {
      canvas.width = Math.round(w * d);
      canvas.height = Math.round(h * d);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.font = FONT;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    return { ctx, w, h, d };
  }

  function line(ctx, points, color, width = 1, dash = []) {
    if (!points.length) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function marker(ctx, x, y, radius, color, diamond = false) {
    ctx.beginPath();
    if (diamond) {
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x + radius, y);
      ctx.lineTo(x, y + radius);
      ctx.lineTo(x - radius, y);
      ctx.closePath();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      ctx.arc(x, y, radius, 0, TAU);
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  function flecks(ctx, w, h, count = 50) {
    ctx.fillStyle = '#c2e9ed42';
    for (let i = 1; i <= count; i++) {
      const x = ((i * 127 + i * i * 3) % 937) / 937;
      const y = ((i * 197 + i * i * 5) % 743) / 743;
      ctx.fillRect(x * w, y * h, i % 7 === 0 ? 2 : 1, i % 7 === 0 ? 2 : 1);
    }
  }

  function drawSwing(canvas, first, second, frame) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx, w, h } = s;
    const cx = w / 2, cy = 37 + (h - 92) / 2;
    const scale = Math.min((w - 28) / (4 * L), (h - 96) / (4 * L));
    flecks(ctx, w, h, 86);
    ctx.strokeStyle = GRID;
    for (let i = 1; i <= 4; i++) {
      ctx.beginPath();
      ctx.arc(cx, cy, scale * L * i / 2, 0, TAU);
      ctx.stroke();
    }
    line(ctx, [[cx, 34], [cx, h - 52]], GRID, 1, [2, 6]);
    line(ctx, [[cx - 2 * L * scale, cy], [cx + 2 * L * scale, cy]], GRID, 1, [2, 6]);
    const project = (x, y) => [cx + x * scale, cy + y * scale];
    for (const [path, color, diamond] of [[first, MINT, false], [second, GOLD, true]]) {
      const begin = Math.max(0, frame - SWING_HZ * 3);
      const segments = 5;
      for (let part = 0; part < segments; part++) {
        const a = Math.round(begin + (frame - begin) * part / segments);
        const b = Math.round(begin + (frame - begin) * (part + 1) / segments);
        const points = [];
        for (let j = a; j < b; j += 3) points.push(project(path[j][2], path[j][3]));
        points.push(project(path[b][2], path[b][3]));
        ctx.globalAlpha = .14 + part * .14;
        ctx.shadowColor = color;
        ctx.shadowBlur = 5;
        line(ctx, points, color, 2, diamond ? [3, 4] : []);
      }
      ctx.globalAlpha = 1;
      ctx.shadowBlur = 0;
      const [x1, y1, x2, y2] = path[frame];
      const joint = project(x1, y1), tip = project(x2, y2);
      line(ctx, [[cx, cy], joint, tip], color, diamond ? 2 : 3, diamond ? [4, 4] : []);
      marker(ctx, ...joint, diamond ? 4 : 3, color, diamond);
      marker(ctx, ...tip, diamond ? 8 : 5, color, diamond);
    }
    marker(ctx, cx, cy, 5, PALE);
  }

  function axes(s, bounds, ticks, labels) {
    const { ctx, w, h } = s;
    const edge = ctx.measureText(labels[0](ticks[0].at(-1))).width / 2 + 6;
    const left = 51, right = w - Math.max(17, edge), top = 12, bottom = h - 28;
    const x = v => left + (v - bounds[0]) / (bounds[1] - bounds[0]) * (right - left);
    const y = v => bottom - (v - bounds[2]) / (bounds[3] - bounds[2]) * (bottom - top);
    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    ticks[1].forEach(v => {
      line(ctx, [[left, y(v)], [right, y(v)]], GRID);
      ctx.fillStyle = PALE;
      ctx.fillText(labels[1](v), left - 7, y(v));
    });
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ticks[0].forEach(v => {
      line(ctx, [[x(v), top], [x(v), bottom]], GRID);
      ctx.fillStyle = PALE;
      ctx.fillText(labels[0](v), x(v), bottom + 7);
    });
    line(ctx, [[left, top], [left, bottom], [right, bottom]], '#a9ced582');
    return { left, right, top, bottom, x, y };
  }

  function tipGap(a, b) {
    return Math.hypot(a[2] - b[2], a[3] - b[3]) * 100;
  }

  function drawGap(canvas, gaps, frame, same, seconds) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx } = s;
    const a = axes(s, [0, 20, 0, 260], [[0, 5, 10, 15, 20], [0, 100, 200]],
      [v => v + seconds, String]);
    const threshold = a.y(30);
    line(ctx, [[a.left, threshold], [a.right, threshold]], GOLD, 1.5, [5, 5]);
    const points = [];
    for (let k = 0; k <= frame; k += 4) points.push([a.x(k / SWING_HZ), a.y(same ? 0 : gaps[k])]);
    const tip = [a.x(frame / SWING_HZ), a.y(same ? 0 : gaps[frame])];
    points.push(tip);
    line(ctx, points, MINT, 2.5);
    marker(ctx, ...tip, 4, MINT);
  }

  function drawForecast(canvas, paths, frame) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx, w, h } = s;
    const left = 10, right = w - 10;
    const x = v => w / 2 + v / (2 * L) * (right - left) / 2;
    const y = v => h * .54 + v / (2 * L) * (h * .38);
    const edges = [left, x(-.35), x(.35), right];
    flecks(ctx, w, h);
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i % 2 ? '#183d51aa' : '#16394a64';
      ctx.fillRect(edges[i] + 2, 39, edges[i + 1] - edges[i] - 4, h - 51);
      line(ctx, [[edges[i] + 2, 39], [edges[i] + 2, h - 12]], GRID, 1, [4, 5]);
    }
    line(ctx, [[left, y(0)], [right, y(0)]], '#a9ced54a', 1, [3, 7]);
    paths.forEach((path, i) => {
      const points = [];
      for (let k = Math.max(0, frame - 155); k < frame; k += 4) points.push([x(path[k][2]), y(path[k][3])]);
      const tip = [x(path[frame][2]), y(path[frame][3])];
      points.push(tip);
      line(ctx, points, i === 0 ? '#ffd28ea0' : '#64f0c239', i === 0 ? 2 : 1.4);
      marker(ctx, ...tip, i === 0 ? 5 : 3.5, i === 0 ? GOLD : MINT);
    });

  }

  function drawPondSurface(canvas, coverage) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx, w, h } = s;
    const glow = ctx.createRadialGradient(w * .29, h * .42, 0, w * .46, h * .55, w * .65);
    glow.addColorStop(0, '#267e86');
    glow.addColorStop(1, '#102b42');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 10; i++) {
      const x = (i * .374 % 1) * w, y = (i * .261 % 1) * h;
      ctx.strokeStyle = '#b2f8e845';
      ctx.beginPath();
      ctx.ellipse(x, y, 24, 6, 0, .12, Math.PI - .12);
      ctx.stroke();
    }
    for (let i = 0; i < Math.round(coverage * 108); i++) {
      // Walk all 108 cells in a fixed, dispersed order so coverage is comparable.
      const cell = i * 59 % 108;
      const x = (cell % 18 + .5 + .22 * Math.sin(i * 6)) * w / 18;
      const y = (Math.floor(cell / 18) + .5 + .22 * Math.cos(i * 5)) * h / 6;
      const size = Math.min(w / 35, h / 11) * (.7 + (i % 5) / 11);
      const angle = i * 2.399;
      ctx.beginPath();
      ctx.ellipse(x, y, size, size * .56, angle, 0, TAU);
      ctx.fillStyle = ['#69d5a1', '#b0ec9f', '#45bc91'][i % 3];
      ctx.fill();
      line(ctx, [[x, y], [x + Math.cos(angle) * size * .8, y + Math.sin(angle) * size * .8]], '#194b40a0');
    }
  }

  function drawPond(canvas, values, firstWeek, selectedWeek) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx } = s;
    const a = axes(s, [1, 12, 0, 1], [[1, 4, 8, 12], [0, .25, .5, .75, 1]],
      [n => String(n + firstWeek - 1), v => (v * 100) + '%']);
    const water = ctx.createLinearGradient(0, a.top, 0, a.bottom);
    water.addColorStop(0, '#64f0c220');
    water.addColorStop(1, '#64f0c203');
    ctx.fillStyle = water;
    ctx.fillRect(a.left, a.top, a.right - a.left, a.bottom - a.top);
    const points = values.map((v, i) => [a.x(i + 1), a.y(v)]);
    line(ctx, points, MINT, 2.4);
    points.forEach(([x, y], i) => {
      ctx.strokeStyle = '#64f0c248';
      ctx.beginPath();
      ctx.ellipse(x, y, 9, 4.5, 0, 0, TAU);
      ctx.stroke();
      marker(ctx, x, y, 3.6, MINT);
      if (i + firstWeek === selectedWeek) {
        ctx.beginPath();
        ctx.arc(x, y, 7, 0, TAU);
        ctx.strokeStyle = GOLD;
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    });
  }

  const overview = [2.6, 4, 0, 1], closeup = [3.44, 3.61, .28, .65];
  const branchCache = new WeakMap();

  function branchDots(span) {
    const layers = [];
    const step = 560;
    for (let i = 0; i <= step; i++) {
      const r = span[0] + i / step * (span[1] - span[0]);
      let x = .27;
      for (let n = 0; n < 480; n++) x = nextPopulation(x, r);
      const points = [];
      for (let n = 0; n < 98; n++) {
        x = nextPopulation(x, r);
        if (x >= span[2] && x <= span[3]) points.push(x);
      }
      layers.push([r, points]);
    }
    return layers;
  }

  function drawBranch(canvas, rate, zoom) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx, w, h, d } = s, span = zoom ? closeup : overview;
    const a = axes(s, span,
      zoom ? [[3.44, 3.50, 3.55, 3.60], [.3, .4, .5, .6]] : [[2.6, 3, 3.4, 3.8, 4], [0, .25, .5, .75, 1]],
      [v => v.toFixed(zoom ? 2 : 1), v => Math.round(v * 100) + '%']);
    let cache = branchCache.get(canvas);
    if (!cache || cache.w !== w || cache.h !== h || cache.d !== d || cache.zoom !== zoom) {
      const layer = document.createElement('canvas');
      layer.width = canvas.width;
      layer.height = canvas.height;
      const ink = layer.getContext('2d');
      ink.scale(d, d);
      ink.fillStyle = '#7cf7cb61';
      branchDots(span).forEach(([r, points]) => {
        const x = a.x(r);
        points.forEach(v => ink.fillRect(x, a.y(v), 1.3, 1.25));
      });
      cache = { w, h, d, zoom, layer };
      branchCache.set(canvas, cache);
    }
    ctx.drawImage(cache.layer, 0, 0, w, h);
    line(ctx, [[a.x(rate), a.top], [a.x(rate), a.bottom]], GOLD, 1.6, [4, 4]);
  }

  function drawCobweb(canvas, rate, orbit, step) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx } = s;
    const a = axes(s, [0, 1, 0, 1], [[0, .5, 1], [0, .5, 1]],
      [v => (v * 100) + '%', v => (v * 100) + '%']);
    line(ctx, [[a.x(0), a.y(0)], [a.x(1), a.y(1)]], PALE, 1, [4, 5]);
    const curve = [];
    for (let i = 0; i <= 80; i++) curve.push([a.x(i / 80), a.y(nextPopulation(i / 80, rate))]);
    line(ctx, curve, MINT, 2.5);
    const web = [[a.x(orbit[0]), a.y(0)]];
    for (let i = 0; i < step; i++) {
      web.push([a.x(orbit[i]), a.y(orbit[i + 1])], [a.x(orbit[i + 1]), a.y(orbit[i + 1])]);
    }
    line(ctx, web, GOLD, 1.5);
    marker(ctx, ...web.at(-1), 4, GOLD);
  }

  const lorenzCache = new WeakMap();

  function lorenzScene(canvas, s, paths, heading) {
    const { w, h, d } = s;
    const cached = lorenzCache.get(canvas);
    if (cached?.w === w && cached.h === h && cached.d === d && cached.heading === heading) return cached;

    const scale = Math.min((w - 32) / 62, (h - 49) / 52);
    const ca = Math.cos(heading), sa = Math.sin(heading);
    const project = ([x, y, z]) => {
      const across = ca * x - sa * y;
      const depth = sa * x + ca * y;
      return [w / 2 + across * scale, h / 2 + 10 + (24 - z + .21 * depth) * scale];
    };
    const projected = paths.map(path => path.map(project));
    const layer = document.createElement('canvas');
    layer.width = canvas.width;
    layer.height = canvas.height;
    const ctx = layer.getContext('2d');
    ctx.scale(d, d);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    flecks(ctx, w, h, 130);

    for (let i = -24; i <= 24; i += 8) {
      line(ctx, [project([i, -24, 0]), project([i, 24, 0])], GRID);
      line(ctx, [project([-24, i, 0]), project([24, i, 0])], GRID);
    }
    const silk = ctx.createLinearGradient(w * .18, h * .73, w * .79, h * .25);
    silk.addColorStop(0, '#73caf540');
    silk.addColorStop(.58, '#72f5c244');
    silk.addColorStop(1, '#ffd69d58');
    for (const path of projected) {
      const threads = path.filter((_, i) => i % 3 === 0);
      line(ctx, threads, '#5ed6de14', 5);
      line(ctx, threads, silk, 1.1);
    }
    const scene = { w, h, d, heading, layer, projected };
    lorenzCache.set(canvas, scene);
    return scene;
  }

  function drawLorenz(canvas, first, second, frame, heading) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx, w, h } = s;
    const { layer, projected } = lorenzScene(canvas, s, [first, second], heading);
    ctx.drawImage(layer, 0, 0, w, h);
    const index = Math.floor(frame);
    const fraction = frame - index;
    projected.forEach((path, i) => {
      const diamond = i === 1;
      const color = diamond ? GOLD : MINT;
      const here = path[index], next = path[index + 1] || here;
      const tip = here.map((value, axis) => value + (next[axis] - value) * fraction);
      for (let segment = 0; segment < 4; segment++) {
        const start = Math.max(0, index - (4 - segment) * 72);
        const end = Math.max(0, index - (3 - segment) * 72);
        const tail = [];
        for (let j = start; j < end; j += 2) tail.push(path[j]);
        tail.push(segment === 3 ? tip : path[end]);
        ctx.globalAlpha = .19 + segment * .24;
        ctx.shadowColor = color;
        ctx.shadowBlur = segment === 3 ? 11 : 0;
        line(ctx, tail, color, segment === 3 ? 2.6 : 1.5, diamond ? [5, 4] : []);
      }
      ctx.globalAlpha = 1;
      marker(ctx, ...tip, diamond ? 7 : 5, color, diamond);
      ctx.shadowBlur = 0;
    });
  }

  window.ChaosButterfly.draw = Object.freeze({
    drawBranch, drawCobweb, drawForecast, drawGap, drawLorenz, drawPond, drawPondSurface, drawSwing, tipGap
  });
})();
