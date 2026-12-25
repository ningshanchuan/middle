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

  // The butterfly. `wings` is a long run of the same model, already settled on the attractor.
  const lorenzCache = new WeakMap();
  const HUES = 9;
  let settle = 0, latest = null, loops = null;
  const blend = (stops, u) => {
    const at = Math.max(0, Math.min(.9999, u)) * (stops.length - 1), k = Math.floor(at);
    return stops[k].map((v, c) => Math.round(v + (stops[k + 1][c] - v) * (at - k))).join(',');
  };
  // violet hearts, a blue wing and a rose wing; mint and gold stay free for the two light points
  const WINGS = [
    [[142, 108, 255], [104, 128, 255], [70, 168, 255], [92, 214, 255]],
    [[176, 104, 250], [232, 102, 214], [255, 112, 168], [255, 164, 142]]
  ];

  // Cut the long path into single turns around one wing. Each turn keeps one colour, so the lines have no seams.
  function turns(wings) {
    const list = [];
    let from = 0, reach = 0;
    for (let i = 1; i < wings.length - 1; i++) {
      const x = wings[i][0], size = Math.abs(x);
      reach = Math.max(reach, size);
      const crossing = x * wings[i + 1][0] <= 0;
      const inmost = size < Math.abs(wings[i - 1][0]) && size <= Math.abs(wings[i + 1][0]);
      if (!crossing && !inmost && i < wings.length - 2) continue;
      list.push({ from, to: i + 1, hue: (x > 0 ? HUES : 0) + Math.max(0, Math.min(HUES - 1, Math.floor((reach - 9) / 9.5 * HUES))) });
      from = i + 1;
      reach = 0;
    }
    return list;
  }

  function sheet(old, width, height) {
    const canvas = old || document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(width));   // also clears it
    canvas.height = Math.max(1, Math.round(height));
    return canvas;
  }

  function paintNight(canvas, w, h, d) {
    const ctx = canvas.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, 0);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, '#0a1030');
    sky.addColorStop(.62, '#111a44');
    sky.addColorStop(1, '#0b1a30');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    for (const [x, y, r, colour] of [[.27, .5, .46, '52,120,235'], [.73, .4, .44, '214,84,160'], [.5, .98, .5, '40,130,150']]) {
      const haze = ctx.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * w);
      haze.addColorStop(0, `rgba(${colour},.2)`);
      haze.addColorStop(1, `rgba(${colour},0)`);
      ctx.fillStyle = haze;
      ctx.fillRect(0, 0, w, h);
    }
    for (let i = 1; i <= 120; i++) {
      const x = ((i * 127 + i * i * 3) % 937) / 937 * w, y = ((i * 197 + i * i * 5) % 743) / 743 * h;
      ctx.fillStyle = `rgba(214,232,255,${.14 + (i * 37 % 50) / 110})`;
      ctx.beginPath();
      ctx.arc(x, y, i % 11 === 0 ? 1.3 : .7, 0, TAU);
      ctx.fill();
    }
    return canvas;
  }

  function lorenzScene(canvas, s, paths, allWings, heading, draft) {
    const { w, h, d } = s;
    const cached = lorenzCache.get(canvas);
    if (cached?.w === w && cached.h === h && cached.d === d && cached.heading === heading && (draft || !cached.draft)) return cached;
    // fewer threads on a small screen, and fewer still while the butterfly is turning
    const wings = draft || h < 360 ? allWings.slice(0, draft ? 3200 : 5500) : allWings;

    const scale = Math.min((w - 28) / 52, (h - 40) / 53);
    const ca = Math.cos(heading), sa = Math.sin(heading);
    const project = ([x, y, z]) => {
      const depth = sa * x + ca * y;
      const near = 1 / (1 - depth / 210);
      return [w / 2 + (ca * x - sa * y) * scale * near, h / 2 + 6 + (25 - z + .2 * depth) * scale * near, depth];
    };
    const layer = sheet(cached?.layer, canvas.width, canvas.height);
    const silk = sheet(cached?.silk, canvas.width, canvas.height);
    const ctx = layer.getContext('2d'), thread = silk.getContext('2d');
    ctx.setTransform(d, 0, 0, d, 0, 0);
    thread.setTransform(d, 0, 0, d, 0, 0);

    const sameSize = cached?.w === w && cached.h === h && cached.d === d;
    const night = sameSize ? cached.night : paintNight(sheet(cached?.night, canvas.width, canvas.height), w, h, d);
    ctx.drawImage(night, 0, 0, w, h);

    // floor: a grid that fades with distance, and the shadow of the wings
    for (let i = -32; i <= 32; i += 8) for (let j = -32; j < 32; j += 4) {
      const fade = 1 - Math.hypot(i, j + 2) / 34;
      if (fade <= 0) continue;
      const colour = `rgba(150,190,255,${(.24 * fade).toFixed(3)})`;
      line(ctx, [project([i, j, 0]), project([i, j + 4, 0])], colour);
      line(ctx, [project([j, i, 0]), project([j + 4, i, 0])], colour);
    }
    if (!draft) line(ctx, wings.filter((_, i) => i < 5000 && i % 3 === 0).map(([x, y]) => project([x, y, 0])), 'rgba(120,130,235,.07)', 2);

    // wings
    loops ||= turns(allWings);
    const threads = Array.from({ length: HUES * 2 }, () => new Path2D());
    for (const { from, to, hue } of loops) {
      if (to >= wings.length) break;
      const path = threads[hue];
      let here = project(wings[from]);
      path.moveTo(here[0], here[1]);
      for (let i = from + 1; i <= to; i++) {
        const next = project(wings[i]);
        if (i === to) path.lineTo(next[0], next[1]);
        else path.quadraticCurveTo(here[0], here[1], (here[0] + next[0]) / 2, (here[1] + next[1]) / 2);
        here = next;
      }
    }
    thread.globalCompositeOperation = 'lighter';
    thread.lineJoin = 'round';
    threads.forEach((path, i) => {
      const u = (i % HUES + .5) / HUES;
      thread.strokeStyle = `rgba(${blend(WINGS[i < HUES ? 0 : 1], u)},${.27 + .2 * u})`;
      thread.lineWidth = .8 + .25 * u;
      thread.stroke(path);
    });

    // soft glow: the same threads, shrunk and stretched back
    const small = sheet(cached?.small, w / 5, h / 5), tiny = sheet(cached?.tiny, w / 16, h / 16);
    small.getContext('2d').drawImage(silk, 0, 0, small.width, small.height);
    tiny.getContext('2d').drawImage(small, 0, 0, tiny.width, tiny.height);
    ctx.imageSmoothingQuality = 'high';
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = .5;
    ctx.drawImage(tiny, 0, 0, w, h);
    ctx.globalAlpha = .3;
    ctx.drawImage(small, 0, 0, w, h);
    ctx.globalAlpha = 1;
    ctx.drawImage(silk, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';

    const edge = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .45, w / 2, h / 2, Math.hypot(w, h) * .56);
    edge.addColorStop(0, 'rgba(5,8,26,0)');
    edge.addColorStop(1, 'rgba(5,8,26,.62)');
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, w, h);

    const scene = { w, h, d, heading, draft, night, layer, silk, small, tiny, projected: paths.map(path => path.map(project)) };
    lorenzCache.set(canvas, scene);
    return scene;
  }

  // A light point with a tail that thins out behind it. The diamond's tail is dashed.
  function comet(ctx, path, frame, colour, diamond, size) {
    const LENGTH = 360, STEPS = 12;
    frame = Math.max(0, frame);   // the first animation frame can start a hair before time zero
    const index = Math.min(path.length - 1, Math.floor(frame)), next = path[index + 1] || path[index];
    const tip = [0, 1].map(axis => path[index][axis] + (next[axis] - path[index][axis]) * (frame - index));
    const tail = [...path.slice(Math.max(0, index - LENGTH), index + 1), tip];
    let run = 0;
    ctx.strokeStyle = colour;
    ctx.lineCap = diamond ? 'butt' : 'round';
    ctx.setLineDash(diamond ? [7 * size, 5 * size] : []);
    for (let part = 0; part < STEPS; part++) {
      const from = Math.floor(part / STEPS * (tail.length - 1)), to = Math.floor((part + 1) / STEPS * (tail.length - 1));
      if (to <= from) continue;
      const age = (part + 1) / STEPS;
      ctx.lineDashOffset = run;
      ctx.beginPath();
      ctx.moveTo(tail[from][0], tail[from][1]);
      for (let i = from + 1; i <= to; i++) {
        ctx.lineTo(tail[i][0], tail[i][1]);
        run += Math.hypot(tail[i][0] - tail[i - 1][0], tail[i][1] - tail[i - 1][1]);
      }
      ctx.globalAlpha = .16 * age * age;
      ctx.lineWidth = (3 + 7 * age) * size;
      ctx.stroke();
      ctx.globalAlpha = Math.min(1, .08 + age * age);
      ctx.lineWidth = (.8 + 2.4 * age) * size;
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.lineDashOffset = 0;
    ctx.lineCap = 'round';
    ctx.globalAlpha = 1;
    const halo = ctx.createRadialGradient(...tip, 0, ...tip, 26);
    halo.addColorStop(0, colour + 'aa');
    halo.addColorStop(.35, colour + '3c');
    halo.addColorStop(1, colour + '00');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(...tip, 26, 0, TAU);
    ctx.fill();
    marker(ctx, ...tip, (diamond ? 9 : 6.5) * size, colour, diamond);
    marker(ctx, ...tip, 2.6, '#fff');
  }

  function drawLorenz(canvas, first, second, frame, heading, wings) {
    const s = surface(canvas);
    if (!s) return;
    const { ctx, w, h } = s;
    const last = lorenzCache.get(canvas), turning = Boolean(last) && last.heading !== heading;
    const { layer, projected } = lorenzScene(canvas, s, [first, second], wings, heading, turning || Boolean(last?.draft && performance.now() - last.turned < 160));
    if (turning) {
      const scene = lorenzCache.get(canvas);
      scene.turned = performance.now();
      clearTimeout(settle);
      settle = setTimeout(() => latest?.(), 180);   // full detail once the turn has stopped
    }
    latest = () => drawLorenz(canvas, first, second, frame, heading, wings);
    ctx.drawImage(layer, 0, 0, w, h);
    projected.forEach((path, i) => comet(ctx, path, frame, i ? GOLD : MINT, i === 1, h < 360 ? .72 : 1));
  }

  window.ChaosButterfly.draw = Object.freeze({
    drawBranch, drawCobweb, drawForecast, drawGap, drawLorenz, drawPond, drawPondSurface, drawSwing, tipGap
  });
})();
