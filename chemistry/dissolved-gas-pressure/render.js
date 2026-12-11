/* Canvas artwork for the bottle, particle cutaway and linked timeline. Labels live in the HTML. */
window.FizzArt = (() => {
  'use strict';

  function surface(canvas) {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }

  function ellipse(ctx, x, y, rx, ry) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  }

  function line(ctx, color, width, points) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.stroke();
  }

  const glassOutline = new Path2D('M174 82 Q179 104 161 120 L124 144 Q104 157 105 185 L105 329 Q105 356 128 362 Q210 376 292 362 Q315 356 315 329 L315 185 Q316 157 296 144 L259 120 Q241 104 246 82 Z');
  const edgeShine = new Path2D('M170 113 Q157 132 132 146 Q112 160 114 185 L115 324 Q115 347 135 352');
  const baseEdge = new Path2D('M130 350 Q212 365 291 350');
  const bubbles = Array.from({ length: 105 }, (_, index) => ({
    phase: ((index * 79) % 107) / 107,
    offset: ((index * 43) % 101) / 101,
    radius: 1.1 + ((index * 47) % 89) / 89 * 3.8,
    strand: index % 3
  }));
  let lidOpen = 0;

  function backdrop(ctx) {
    ctx.save();
    ctx.translate(210, 209);
    ctx.strokeStyle = '#c5f1d526';
    ctx.lineWidth = 1;
    for (const radius of [133, 164, 189]) {
      ctx.beginPath();
      ctx.arc(0, 0, radius, .16, Math.PI * 1.94);
      ctx.stroke();
    }
    for (let angle = 0; angle < 32; angle++) {
      const a = angle / 32 * Math.PI * 2;
      const r = angle % 4 ? 184 : 179;
      line(ctx, '#d3f9df42', 1, [[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(a) * 189, Math.sin(a) * 189]]);
    }
    ctx.restore();
    const shadow = ctx.createRadialGradient(211, 365, 9, 211, 365, 137);
    shadow.addColorStop(0, '#041f1f');
    shadow.addColorStop(1, '#041f1f00');
    ctx.save();
    ctx.translate(0, 365);
    ctx.scale(1, .15);
    ctx.translate(0, -365);
    ctx.fillStyle = shadow;
    ellipse(ctx, 211, 365, 137, 137);
    ctx.fill();
    ctx.restore();
  }

  function liquid(ctx, temperature) {
    const warmth = (temperature - 5) / 30;
    const fill = ctx.createLinearGradient(0, 159, 0, 371);
    fill.addColorStop(0, `hsl(${42 - warmth * 17} 85% 63%)`);
    fill.addColorStop(.2, `hsl(${35 - warmth * 12} 80% 49%)`);
    fill.addColorStop(.67, `hsl(${28 - warmth * 7} 80% 30%)`);
    fill.addColorStop(1, '#6c3b23');
    ctx.fillStyle = fill;
    ctx.fillRect(104, 161, 212, 210);
    const sides = ctx.createLinearGradient(105, 0, 315, 0);
    sides.addColorStop(0, '#321a18aa');
    sides.addColorStop(.12, '#ffb76b33');
    sides.addColorStop(.56, '#fff0a117');
    sides.addColorStop(.81, '#702b2544');
    sides.addColorStop(1, '#1c181ab8');
    ctx.fillStyle = sides;
    ctx.fillRect(104, 161, 212, 210);
    ellipse(ctx, 210, 161, 106, 8);
    ctx.fillStyle = '#fff0ad73';
    ctx.fill();
    ctx.strokeStyle = '#ffd58d';
    ctx.lineWidth = 1.3;
    ctx.stroke();
  }

  function fizz(ctx, time, excess, temperature) {
    const strength = Math.min(1, Math.max(0, excess / 25));
    const speed = .22 + (temperature - 5) * .004;
    for (const [i, bead] of bubbles.entries()) {
      if (i >= strength * bubbles.length) break;
      const phase = (bead.phase + time * speed * (.85 + bead.offset * .34)) % 1;
      const turn = phase * Math.PI * 5.2 + bead.strand * 2.09;
      const x = 209 + Math.sin(turn) * (20 + 50 * phase) + (bead.offset - .5) * (20 + phase * 28);
      const y = 345 - phase * 186 + 5 * Math.cos(turn);
      const radius = bead.radius * (.48 + phase * .76);
      const depth = .66 + Math.cos(turn) * .28;
      ctx.globalAlpha = Math.min(1, (1 - phase) * 6) * depth;
      ellipse(ctx, x, y, radius, radius);
      ctx.fillStyle = '#fff3bf39';
      ctx.fill();
      ctx.strokeStyle = '#ffe9b5';
      ctx.lineWidth = .9;
      ctx.stroke();
      ellipse(ctx, x - radius * .29, y - radius * .32, radius * .26, radius * .22);
      ctx.fillStyle = '#fff8df';
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function cap(ctx) {
    ctx.save();
    ctx.translate(210 + 75 * lidOpen, 80 - 32 * lidOpen);
    ctx.rotate(.34 * lidOpen);
    const capFill = ctx.createLinearGradient(-41, 0, 41, 0);
    capFill.addColorStop(0, '#6da89a');
    capFill.addColorStop(.44, '#bde1c9');
    capFill.addColorStop(1, '#49746d');
    ctx.beginPath();
    ctx.roundRect(-41, -18, 82, 24, 6);
    ctx.fillStyle = capFill;
    ctx.fill();
    ctx.strokeStyle = '#d8f2e0';
    ctx.lineWidth = 1;
    ctx.stroke();
    for (let x = -35; x <= 35; x += 5) line(ctx, '#345d5755', 1.2, [[x, -12], [x, 3]]);
    ellipse(ctx, 0, -16, 38, 4);
    ctx.fillStyle = '#d7f2dd';
    ctx.fill();
    ctx.restore();
  }

  function bottle(canvas, model, excess, time, dt) {
    const area = surface(canvas);
    if (!area) return;
    const { ctx, w, h } = area;
    const scale = Math.min(w / 380, h / 395);
    ctx.translate((w - 420 * scale) / 2, (h - 395 * scale) / 2);
    ctx.scale(scale, scale);
    const lidTarget = Number(model.open);
    lidOpen += (lidTarget - lidOpen) * Math.min(1, dt * 7);
    backdrop(ctx);

    ctx.save();
    ctx.clip(glassOutline);
    const glass = ctx.createLinearGradient(106, 0, 316, 0);
    glass.addColorStop(0, '#c6f3e23f');
    glass.addColorStop(.2, '#bedfd619');
    glass.addColorStop(.76, '#78d6af27');
    glass.addColorStop(1, '#c6f3e27d');
    ctx.fillStyle = glass;
    ctx.fillRect(105, 82, 211, 285);
    liquid(ctx, model.temperature);
    fizz(ctx, time, excess, model.temperature);
    ctx.restore();

    ctx.strokeStyle = '#b9e9d8bb';
    ctx.lineWidth = 2.2;
    ctx.stroke(glassOutline);
    ctx.strokeStyle = '#e2fff0a0';
    ctx.lineWidth = 2.7;
    ctx.stroke(edgeShine);
    ctx.stroke(baseEdge);
    for (const y of [82, 91, 99]) {
      ellipse(ctx, 210, y, 37, 5);
      ctx.strokeStyle = '#d6f4e4b3';
      ctx.lineWidth = 1.55;
      ctx.stroke();
    }

    if (model.open && model.gas > 0) {
      const specks = Math.min(19, model.gas * 3);
      for (let i = 0; i < specks; i++) {
        const p = (time * .55 + i / 19) % 1;
        const x = 210 + Math.sin(i * 2.7) * (6 + 51 * p);
        ctx.globalAlpha = (1 - p) * .65;
        ellipse(ctx, x, 78 - p * 63, 1.3 + p, 1.1 + p * .55);
        ctx.fillStyle = '#ddffee';
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    cap(ctx);
  }

  const positions = Array.from({ length: 60 }, () => ({ x: null, y: null }));

  function particleMark(ctx, x, y, radius, region) {
    if (region === 'room') {
      ctx.beginPath();
      ctx.moveTo(x, y - radius);
      ctx.lineTo(x + radius, y);
      ctx.lineTo(x, y + radius);
      ctx.lineTo(x - radius, y);
      ctx.closePath();
      ctx.strokeStyle = '#f6e5a2';
      ctx.stroke();
    } else {
      ellipse(ctx, x, y, radius, radius);
      if (region === 'gas') {
        ctx.strokeStyle = '#c1e9ff';
        ctx.stroke();
      } else {
        ctx.fillStyle = '#91eed1';
        ctx.fill();
      }
    }
  }

  function particles(canvas, model, time, dt) {
    const area = surface(canvas);
    if (!area) return;
    const { ctx, w, h } = area;
    ctx.fillStyle = '#163c3a';
    ctx.fillRect(0, h * .33, w, h * .27);
    ctx.fillStyle = '#204d41';
    ctx.fillRect(0, h * .60, w, h * .4);
    ctx.setLineDash([5, 4]);
    line(ctx, '#9dc4b5', 1, [[0, h * .33], [w, h * .33]]);
    ctx.setLineDash([]);
    line(ctx, '#9dc4b5', 1, [[0, h * .60], [w, h * .60]]);
    const inside = model.dissolved + model.gas;
    const radius = Math.min(3.7, w / 64);
    const easing = Math.min(1, dt * 8);
    const columns = 12;
    const bands = { room: [0, .33], gas: [.33, .60], liquid: [.60, 1] };
    ctx.lineWidth = 1.35;
    positions.forEach((position, index) => {
      let region, rank;
      if (index < model.dissolved) {
        region = 'liquid';
        rank = index;
      } else if (index < inside) {
        region = 'gas';
        rank = index - model.dissolved;
      } else {
        region = 'room';
        rank = positions.length - 1 - index;
      }
      const [top, bottom] = bands[region];
      const first = top * h + 40;
      const spacing = (bottom * h - 10 - first) / 4;
      const nextX = .055 + .89 * (rank % columns) / (columns - 1);
      const nextY = (first + spacing * Math.floor(rank / columns)) / h;
      position.x ??= nextX;
      position.y ??= nextY;
      position.x += (nextX - position.x) * easing;
      position.y += (nextY - position.y) * easing;
      const speed = model.temperature / 35 + .45;
      const x = position.x * w + Math.sin(time * 3.8 * speed + index * 2.2) * 2;
      const y = position.y * h + Math.sin(time * 4.9 * speed + index * 3.8) * 1.25;
      particleMark(ctx, x, y, radius, region);
    });
  }

  const glassPath = new Path2D('M18 14 L27 100 Q65 117 103 100 L112 14');

  function glasses(canvas, traces, index, time) {
    const area = surface(canvas);
    if (!area) return;
    const { ctx, w, h } = area;
    const scale = Math.min(w / 320, (h - 42) / 116);
    for (const [side, key] of ['smooth', 'rough'].entries()) {
      const { rate } = traces[key][index];
      ctx.save();
      ctx.translate(w * (.25 + side * .5) - 65 * scale, h - 116 * scale);
      ctx.scale(scale, scale);
      ctx.save();
      ctx.clip(glassPath);
      const glow = ctx.createLinearGradient(0, 31, 0, 110);
      glow.addColorStop(0, '#e3ac5d');
      glow.addColorStop(.5, '#a4602a');
      glow.addColorStop(1, '#693625');
      ctx.fillStyle = glow;
      ctx.fillRect(15, 32, 100, 80);
      ellipse(ctx, 65, 32, 47, 6);
      ctx.fillStyle = '#ffdf966e';
      ctx.fill();
      const sites = side ? [36, 50, 65, 80, 94] : [55, 75];
      for (const site of sites) {
        ellipse(ctx, site, 96, 2, 2);
        ctx.fillStyle = '#ffd69a';
        ctx.fill();
      }
      for (let i = 0; i < rate * 2; i++) {
        const p = (i * .618 + time * (.55 + (i % 4) * .16)) % 1;
        const x = sites[i % sites.length] + Math.sin(p * 7 + i) * 5 * p;
        const y = 95 - p * 62;
        const r = 1.1 + p * 1.7;
        ellipse(ctx, x, y, r, r);
        ctx.strokeStyle = '#fff0cd';
        ctx.lineWidth = .9;
        ctx.stroke();
      }
      ctx.restore();
      ctx.strokeStyle = '#b5e3d6';
      ctx.lineWidth = 1.6;
      ctx.stroke(glassPath);
      ellipse(ctx, 65, 14, 47, 6);
      ctx.stroke();
      ctx.restore();
    }
  }

  function timeline(canvas, traces, index, chosen) {
    const area = surface(canvas);
    if (!area) return;
    const { ctx, w, h } = area;
    const css = getComputedStyle(canvas);
    const colors = {
      smooth: css.getPropertyValue('--fizz-graph-teal'),
      rough: css.getPropertyValue('--fizz-graph-copper')
    };
    const last = traces.smooth.length - 1;
    const plotX = step => 34 + (w - 45) * step / last;
    const lane = h / 2;
    const maxima = { amount: 44, rate: 20 };
    const plotY = (field, value) => (field === 'amount' ? lane : h) - 12
      - (lane - 59) * value / maxima[field];

    ctx.fillStyle = css.getPropertyValue('--surface');
    ctx.beginPath();
    ctx.roundRect(0, 0, w, lane - 4, 8);
    ctx.roundRect(0, lane, w, lane, 8);
    ctx.fill();
    ctx.setLineDash([3, 4]);
    for (const field of ['amount', 'rate']) {
      const max = maxima[field];
      for (const fraction of [0, .5, 1]) {
        const y = plotY(field, max * fraction);
        line(ctx, css.getPropertyValue('--line'), 1, [[plotX(0), y], [plotX(last), y]]);
      }
    }
    line(ctx, css.getPropertyValue('--ink-2'), 1, [[plotX(index), 43], [plotX(index), lane - 6]]);
    line(ctx, css.getPropertyValue('--ink-2'), 1, [[plotX(index), lane + 43], [plotX(index), h - 6]]);

    for (const [key, trace] of Object.entries(traces)) {
      ctx.setLineDash(key === 'rough' ? [5, 4] : []);
      for (const field of ['amount', 'rate']) {
        line(ctx, colors[key], key === chosen ? 2.8 : 1.6, trace.map((point, i) => [plotX(i), plotY(field, point[field])]));
      }
    }
    ctx.setLineDash([]);
    for (const field of ['amount', 'rate']) {
      const x = plotX(index);
      const y = plotY(field, traces[chosen][index][field]);
      ctx.fillStyle = colors[chosen];
      if (chosen === 'rough') ctx.fillRect(x - 3.5, y - 3.5, 7, 7);
      else {
        ellipse(ctx, x, y, 4, 4);
        ctx.fill();
      }
    }
  }

  return { bottle, particles, glasses, timeline, primeLid: () => { lidOpen = 0; } };
})();
