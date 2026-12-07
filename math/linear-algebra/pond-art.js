/* Canvas geometry for the linear algebra lesson. Matrices use column order. */
window.LinearPond = (() => {
  const identity = [1, 0, 0, 1];
  const colors = { mint: '#a4f3d8', peach: '#ffad98', gold: '#ffdc92', foam: '#f8f5df' };
  const koiPaths = new Map();
  const apply = ([a, c, b, d], [x, y]) => [a * x + b * y, c * x + d * y];
  const multiply = (left, right) => [...apply(left, right.slice(0, 2)), ...apply(left, right.slice(2, 4))];
  const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
  const circle = (ctx, x, y, radius, fill, stroke, width = 1) => {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    if (fill) { ctx.fillStyle = fill; ctx.fill(); }
    if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = width; ctx.stroke(); }
  };

  function line(ctx, points, color, width = 1, dash = []) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.setLineDash(dash);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  function frame(canvas, span = 7.15, origin = [.5, .5]) {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    if (!width || !height) return null;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const pixelWidth = Math.round(width * dpr), pixelHeight = Math.round(height * dpr);
    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const unit = Math.min(width, height) / span;
    const center = [width * origin[0], height * origin[1]];
    const point = ([x, y]) => [center[0] + x * unit, center[1] - y * unit];
    const map = (p, m = identity) => point(apply(m, p));
    const water = ctx.createRadialGradient(width * .44, height * .41, 6, width * .51, height * .50, Math.max(width, height) * .64);
    water.addColorStop(0, '#254b52');
    water.addColorStop(.58, '#153441');
    water.addColorStop(1, '#0b1d2d');
    ctx.fillStyle = water;
    ctx.fillRect(0, 0, width, height);
    for (let i = 0; i < 64; i++) {
      const x = (i * 137.51 % 101) / 101 * width, y = (i * 61.79 % 103) / 103 * height;
      circle(ctx, x, y, i % 11 ? .75 : 1.55, i % 11 ? '#c2fff431' : '#bfe7e76b');
    }
    return { ctx, width, height, unit, map };
  }

  function grid(f, m = identity, kind = 'base') {
    const { ctx, map, width, height, unit } = f;
    const span = Math.max(8, Math.ceil(Math.max(width, height) / unit / 2) + 2);
    const opacity = kind === 'moved' ? '#89d9c778' : kind === 'ghost' ? '#74929b32' : '#9bc2bb43';
    ctx.beginPath();
    for (let i = -span; i <= span; i++) {
      if (!i) continue;
      ctx.moveTo(...map([i, -span], m)); ctx.lineTo(...map([i, span], m));
      ctx.moveTo(...map([-span, i], m)); ctx.lineTo(...map([span, i], m));
    }
    ctx.lineWidth = 1;
    ctx.strokeStyle = opacity;
    ctx.stroke();
    const axis = kind === 'moved' ? '#a4e6d5bb' : '#a1bfc374';
    line(ctx, [map([-span, 0], m), map([span, 0], m)], axis, 1.45);
    line(ctx, [map([0, -span], m), map([0, span], m)], axis, 1.45);
  }

  function arrow(ctx, from, to, color, width = 3, dash = []) {
    const dx = to[0] - from[0], dy = to[1] - from[1], length = Math.hypot(dx, dy);
    if (length < 3) { circle(ctx, ...to, 3.5, color); return; }
    line(ctx, [from, to], color, width, dash);
    const angle = Math.atan2(dy, dx), head = Math.min(11, length / 2);
    ctx.beginPath();
    ctx.moveTo(...to);
    ctx.lineTo(to[0] - head * Math.cos(angle - .55), to[1] - head * Math.sin(angle - .55));
    ctx.lineTo(to[0] - head * Math.cos(angle + .55), to[1] - head * Math.sin(angle + .55));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  function polygon(ctx, points, fill, stroke, width = 1.5) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  // Draw the koi in its own coordinates, then let the active matrix move every point.
  function koi(f, at, matrix = identity, size = 1, opacity = 1) {
    const { ctx, unit, map } = f;
    const [a, c, b, d] = matrix;
    const scale = unit * size;
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.transform(a * scale, -c * scale, -b * scale, d * scale, ...map(at, matrix));
    const fill = (path, color, edge = null) => {
      if (!koiPaths.has(path)) koiPaths.set(path, new Path2D(path));
      const shape = koiPaths.get(path);
      ctx.fillStyle = color;
      ctx.fill(shape);
      if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = .026; ctx.stroke(shape); }
      return shape;
    };
    fill('M-.51,.01 C-.76,-.35 -.93,-.34 -1.05,-.26 Q-.93,-.08 -.8,0 Q-.99,.14 -1.06,.31 C-.85,.35 -.68,.25 -.51,.09Z', '#f99b7b', '#ffc4a4');
    fill('M-.25,-.09 C-.35,-.45 -.53,-.46 -.55,-.36 Q-.41,-.28 -.48,-.09Z M.31,.14 Q.23,.51 -.21,.38 Q-.16,.22 .07,.06Z', '#ff9a77', '#ffcba9');
    const body = fill('M-.64,.04 C-.42,-.07 -.31,-.35 .13,-.32 C.54,-.32 .78,-.19 .79,.02 C.78,.25 .44,.34 .16,.32 C-.23,.29 -.43,.14 -.64,.12Z', '#fff0cd', '#fff8df');
    ctx.save();
    ctx.clip(body);
    fill('M.35,-.4 C.02,-.28 .2,-.1 .28,.05 C.34,.16 .27,.25 .19,.36 L.65,.38 Q.49,.13 .62,.05 Q.69,-.11 .59,-.4Z', '#fa815b');
    fill('M-.41,-.24 Q-.49,-.03 -.24,.01 Q-.12,.11 -.33,.2 L-.6,.15 L-.59,-.26Z', '#f38a60');
    fill('M.24,-.11 Q.37,-.2 .43,-.13 Q.46,-.02 .35,.00 Q.27,.01 .24,-.11Z M-.24,.11 Q-.11,.03 -.1,.18 Q-.13,.25 -.24,.23Z', '#994b45');
    ctx.restore();
    circle(ctx, .6, -.135, .038, '#15273b');
    circle(ctx, .608, -.146, .012, '#fff5dc');
    line(ctx, [[.65, .08], [.75, .055]], '#a86252', .022);
    ctx.restore();
    // On a collapsed grid, outline samples still show how far the fish spans the line.
    if (Math.abs(a * d - b * c) < .0001) {
      const outline = [[-1.05, -.26], [-1.06, .31], [.79, .02], [.13, -.32], [.16, .32], [-.55, -.36], [-.21, .38]];
      const axis = Math.abs(a) + Math.abs(b) >= Math.abs(c) + Math.abs(d) ? 0 : 1;
      const ends = outline.map(([x, y]) => map([at[0] + x * size, at[1] - y * size], matrix));
      ends.sort((p, q) => p[axis] - q[axis]);
      if (ends[0][axis] === ends.at(-1)[axis]) circle(ctx, ...ends[0], 3, '#ffc19b');
      else line(ctx, [ends[0], ends.at(-1)], '#ffc19b', 3);
    }
  }

  function lily(f, at, matrix = identity, size = 1) {
    const { ctx, map } = f;
    const rim = Array.from({ length: 23 }, (_, i) => {
      const angle = .65 + (Math.PI * 2 - .85) * i / 22;
      return map([at[0] + Math.cos(angle) * size, at[1] + Math.sin(angle) * size * .85], matrix);
    });
    const center = map(at, matrix);
    polygon(ctx, [...rim, center], '#69c2a072', '#8ed0a9a2');
    line(ctx, [center, rim[12]], '#c1e7a26e');
    line(ctx, [center, rim[6]], '#c1e7a26e');
  }

  function tile(f, matrix) {
    const { ctx, map } = f;
    const corners = [[0, 0], [1, 0], [1, 1], [0, 1]].map(p => map(p, matrix));
    polygon(ctx, corners, '#f9c16c45', colors.gold, 2.1);
    const mark = [[.69, .61], [.83, .61], [.83, .81]].map(p => map(p, matrix));
    polygon(ctx, mark, colors.gold, colors.gold, 1);
  }

  function ripples(f, matrix) {
    const { ctx, map } = f;
    const rings = [[[-1.6, .85], [.82, 1.14, 1.48]], [[.8, -1.25], [.68, .96]], [[1.88, 1.75], [.59, .83]]];
    for (const [[x, y], radii] of rings) {
      for (const radius of radii) {
        const arc = Array.from({ length: 31 }, (_, i) => {
          const angle = .3 + i * .169;
          return map([x + radius * Math.cos(angle), y + radius * .62 * Math.sin(angle)], matrix);
        });
        line(ctx, arc, '#8ae7c946', 1.1);
      }
    }
  }

  return { identity, colors, apply, multiply, mix, circle, line, frame, grid, arrow, polygon, koi, lily, tile, ripples };
})();
